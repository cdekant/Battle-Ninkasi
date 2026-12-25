// Fallen (siehe docs/Welt.md, Gelände): Entitäten auf einem Feld mit der Komponente falle.
// Daten (datenproben/fallen.js): { text, falle: { tarnung, effekt, ausloesenFuer? }, verborgen? }
//   tarnung:       Punkte gegen das Entdecken, die Qualität der Falle (z.B. 20 plump, 80 meisterhaft)
//   effekt:        wirkt auf das Wesen, das hineintritt (Quelle die Falle, Ursache "falle", Tag "falle"), eine Kettenstufe tiefer
//   ausloesenFuer: Bewegungsarten, die sie auslösen (Vorgabe ["laufend"]; Fliegende und Schwebende gehen darüber)
//   verborgen:     Vorgabe true; die Anzeige zeigt sie erst, wenn sie entdeckt ist (entdeckt: true an der Falle)
// Auslösen am Haken betritt_feld; die Falle gilt danach als entdeckt (Meldung "falle_ausgeloest"). Vor der Wirkung
// kann sie verpuffen (entfernt, Meldung "falle_verpufft") oder das Wesen ihr im Rettungswurf entgehen (Meldung
// "falle_reagiert"), beides aus systeme/reaktion.js.
// Entdecken am Haken zug_ende, nur für Ninkasi, in dieser Reihenfolge je verborgene Falle, nach ID:
//   Tasten:    auf Nachbarfeldern sicher, ohne Licht und ohne Wurf, wenn die Tarnung höchstens tastsinn ist
//              (Modifikatorziel, Vorgabe 0: ohne Skill nie)
//   Entdecken: in Sicht und höchstens reichweiteEntdecken (Modifikatorziel auf regeln.fallen.reichweite) entfernt
//              ein Wurf mit der Chance
//                E / (E + tarnung), E = entdecken × 2 / (1 + Abstand)   (daneben voll, auf 3 Felder die Hälfte)
//              entdecken ist ein Kampfwert (Vorgabe regeln.fallen.entdeckenVorgabe), Skills ändern ihn über Modifikatoren
//   Ahnung:    eine noch unentdeckte Falle mit höchstens reichweiteWarnung (Modifikatorziel, Vorgabe 0) Kosten des
//              Spürens entfernt (spuerwegVon in systeme/sinne.js: offene Felder 1, feste mehr), ohne Licht: einmal je
//              Falle die Meldung "falle_geahnt" ohne Ort, die Falle bekommt geahnt: true (Gefahrenprüfung "falle")
// Die Tarnung reicht von 0 bis 100 (Datenprüfung), damit das Tasten sie ganz erreichen kann.
// Wesen mit KI meiden alle Fallen (sie kennen ihre Ebene), Ninkasi meidet auf Reisen die entdeckten.

import { anmelden } from "../kern/register.js";
import { modifiziert } from "../kern/werte.js";
import { effektAnwenden } from "../kern/effekte.js";
import { melden, bezugAuf } from "../kern/ereignisse.js";
import { wurfAnteil } from "../kern/wurf.js";
import { entitaetenAuf, bewegungVon, gesteuerteEntitaet, entitaetEntfernen } from "../kern/zustand.js";
import { fallenIds } from "../kern/raumindex.js";
import { abstand } from "../welt/karte.js";
import { istSelbstSichtbar } from "./sicht.js";
import { spuerwegVon } from "./sinne.js";
import { rettungswurf, falleVerpufft } from "./reaktion.js";

export function istBekannt(falle) {
  return falle.verborgen === false || Boolean(falle.entdeckt);
}

// Prüffunktion für die Wegfindung (welt/wege.js meiden): Felder mit Fallen, auf Wunsch nur bekannten; null ohne Fallen
export function fallenMeiden(spiel, { nurBekannte = false } = {}) {
  const felder = new Set();
  for (const id of fallenIds(spiel.zustand)) {
    const falle = spiel.zustand.entitaeten[id];
    if (!nurBekannte || istBekannt(falle)) felder.add(falle.position.y * 65536 + falle.position.x);
  }
  return felder.size ? (x, y) => felder.has(y * 65536 + x) : null;
}

export function entdeckenVon(spiel, wesen) {
  const vorgabe = wesen.kampfwerte?.entdecken ?? spiel.daten.regeln.fallen.entdeckenVorgabe;
  return Math.max(0, modifiziert(spiel, wesen, "entdecken", vorgabe));
}

// Chance als Bruch { zaehler, nenner }: E / (E + tarnung) mit E = entdecken × 2 / (1 + Abstand), ganzzahlig erweitert
export function entdeckenChance(entdecken, tarnung, entfernung) {
  return { zaehler: 2 * entdecken, nenner: 2 * entdecken + tarnung * (1 + entfernung) };
}

anmelden("haken", "betritt_feld", (spiel, kontext) => {
  const entitaeten = spiel.zustand.entitaeten;
  const wesen = entitaeten[kontext.zielId];
  if (!wesen) return;
  const kettentiefe = kontext.kettentiefe ?? 0;
  if (kettentiefe >= spiel.daten.regeln.ausloeser.hoechsteKettentiefe) return;
  for (const falle of entitaetenAuf(spiel.zustand, kontext.position.x, kontext.position.y)) {
    if (!falle.falle || !entitaeten[falle.id] || !entitaeten[wesen.id]) continue;
    if (!(falle.falle.ausloesenFuer ?? ["laufend"]).includes(bewegungVon(wesen))) continue;
    falle.entdeckt = true;
    melden(spiel, "falle_ausgeloest", { wer: bezugAuf(wesen), was: bezugAuf(falle) });
    if (falleVerpufft(spiel, wesen)) {
      melden(spiel, "falle_verpufft", { wer: bezugAuf(wesen), was: bezugAuf(falle) });
      entitaetEntfernen(spiel.zustand, falle.id);
      continue;
    }
    if (rettungswurf(spiel, wesen, "falle")) {
      melden(spiel, "falle_reagiert", { wer: bezugAuf(wesen), was: bezugAuf(falle) });
      continue;
    }
    const feld = { x: kontext.position.x, y: kontext.position.y };
    effektAnwenden(spiel, falle.falle.effekt, {
      quelleId: falle.id, zielId: wesen.id, ursprung: feld, zielfeld: feld,
      ursache: "falle", mittel: { art: "falle", name: falle.typ }, tags: ["falle"], kettentiefe: kettentiefe + 1,
    });
  }
});

// Reichweiten des Fallengespürs (Spieldesign in docs/Skills.md, Fallengespür), nie unter 0
export function reichweiteEntdecken(spiel, wesen) {
  return Math.max(0, modifiziert(spiel, wesen, "reichweiteEntdecken", spiel.daten.regeln.fallen.reichweite));
}

export function reichweiteWarnung(spiel, wesen) {
  return Math.max(0, modifiziert(spiel, wesen, "reichweiteWarnung", 0));
}

// Bis zu dieser Tarnung ertastet das Wesen Fallen auf Nachbarfeldern sicher; 0 heißt gar nicht
export function tastsinnVon(spiel, wesen) {
  return Math.max(0, modifiziert(spiel, wesen, "tastsinn", 0));
}

function entdeckt(spiel, gesteuerte, falle) {
  falle.entdeckt = true;
  melden(spiel, "falle_entdeckt", { wer: bezugAuf(gesteuerte), was: bezugAuf(falle) });
}

anmelden("haken", "zug_ende", (spiel, kontext) => {
  const zustand = spiel.zustand;
  if (kontext.akteurId !== gesteuerteEntitaet(zustand)?.id || zustand.vorbei) return;
  const gesteuerte = gesteuerteEntitaet(zustand);
  if (!gesteuerte?.position) return;
  const unbekannte = fallenIds(zustand).map((id) => zustand.entitaeten[id]).filter((falle) => !istBekannt(falle));
  if (!unbekannte.length) return;
  const reichweite = reichweiteEntdecken(spiel, gesteuerte);
  const tastsinn = tastsinnVon(spiel, gesteuerte);
  let entdecken = null;
  for (const falle of unbekannte) {
    const entfernung = abstand(gesteuerte.position, falle.position);
    if (tastsinn > 0 && entfernung <= 1 && falle.falle.tarnung <= tastsinn) {
      entdeckt(spiel, gesteuerte, falle);
      continue;
    }
    if (entfernung > reichweite || !istSelbstSichtbar(zustand, falle.position.x, falle.position.y)) continue;
    entdecken ??= entdeckenVon(spiel, gesteuerte);
    const { zaehler, nenner } = entdeckenChance(entdecken, falle.falle.tarnung, entfernung);
    if (wurfAnteil(spiel, "falle_entdecken", zaehler, nenner)) entdeckt(spiel, gesteuerte, falle);
  }
  const warnung = reichweiteWarnung(spiel, gesteuerte);
  if (warnung === 0) return;
  for (const falle of unbekannte) {
    if (falle.entdeckt || falle.geahnt || !spuerwegVon(spiel, gesteuerte, falle.position, warnung)) continue;
    falle.geahnt = true;
    melden(spiel, "falle_geahnt", { wer: bezugAuf(gesteuerte) });
  }
});
