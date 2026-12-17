// Gespür für Schätze (siehe docs/Welt.md, Sicht und Erinnerung; Spieldesign in docs/Skills.md, Gespür für Schätze):
// Ninkasi spürt aufhebbare Gegenstände auf Feldern, die sie nicht sieht, wie das Spüren der Wesen (spuerkarte in
// systeme/sinne.js: offene Felder kosten 1, feste regeln.wahrnehmung.spuerkostenFest, ohne Licht, gedämpft durch Festes).
//   reichweiteSchaetze:  Modifikatorziel, Vorgabe 0 (ohne Skill spürt sie keine Gegenstände); bis zu diesen Kosten spürt
//                        sie, dass dort etwas liegt
//   reichweiteSchatzart: Modifikatorziel, Vorgabe 0; bis zu diesen Kosten (und nie weiter als reichweiteSchaetze) spürt
//                        sie dazu die Art des Stücks (schatzartVon: Waffe, Getränk usw.), nie seinen Typ
// Nach jeder Aktualisierung des Sichtfelds (Register nachSicht) schreibt sie das Gespürte in die Erinnerung der Karte
// (erinnerteDinge[feldindex].gespuerteGegenstaende: [{ art }], art null ohne Art), auch auf unbekannte Felder; ein
// Feld, auf das sie Gesehenes erinnert, bleibt beim Gesehenen. Liegt auf einem gespürten Feld nichts mehr, verschwindet
// der Eintrag; sieht sie das Feld, ersetzt das Gesehene ihn (systeme/erinnerung.js). Kein Wurf, keine Meldung.

import { anmelden } from "../kern/register.js";
import { modifiziert } from "../kern/werte.js";
import { gesteuerteEntitaet, entitaetenImUmkreis } from "../kern/zustand.js";
import { feldIndex } from "../welt/karte.js";
import { feldVonIndex } from "../welt/schichten.js";
import { spuerkarte } from "./sinne.js";
import { istSichtbar } from "./sicht.js";

// Arten der Gegenstände nach ihren Komponenten, in dieser Reihenfolge; die erste, die passt, gilt (ein Schleuderstein
// ist Munition, auch wenn er sich werfen lässt; eine Fackel ist eine Waffe, auch wenn sie leuchtet)
export const SCHATZARTEN = [
  ["munition", (gegenstand) => Boolean(gegenstand.geschoss)],
  ["waffe", (gegenstand) => Boolean(gegenstand.wurf || (gegenstand.ausruestung && (gegenstand.ausruestung.angriffe?.length || gegenstand.ausruestung.schuss)))],
  ["ausruestung", (gegenstand) => Boolean(gegenstand.ausruestung)],
  ["getraenk", (gegenstand) => Boolean(gegenstand.trinkbar)],
  ["zutat", (gegenstand) => Boolean(gegenstand.zutat || gegenstand.kultur)],
  ["schrift", (gegenstand) => Boolean(gegenstand.lesbar)],
  ["kessel", (gegenstand) => Boolean(gegenstand.kessel)],
];

// Die Art eines Gegenstands (SCHATZARTEN), sonst "gegenstand"
export function schatzartVon(gegenstand) {
  return SCHATZARTEN.find(([, passt]) => passt(gegenstand))?.[0] ?? "gegenstand";
}

export function reichweiteSchaetze(spiel, wesen) {
  return Math.max(0, modifiziert(spiel, wesen, "reichweiteSchaetze", 0));
}

export function reichweiteSchatzart(spiel, wesen) {
  return Math.max(0, modifiziert(spiel, wesen, "reichweiteSchatzart", 0));
}

// Die gespürten Gegenstände auf einem Feld der Erinnerung setzen (liste leer: entfernen); ein Feld ohne alles fällt weg
function gespuerteSetzen(ebene, index, liste) {
  const dinge = ebene.erinnerteDinge[index];
  if (liste.length) {
    ebene.erinnerteDinge[index] = { ...dinge, gespuerteGegenstaende: liste };
    return;
  }
  if (!dinge?.gespuerteGegenstaende) return;
  const { gespuerteGegenstaende, ...rest } = dinge;
  if (Object.keys(rest).length) ebene.erinnerteDinge[index] = rest;
  else delete ebene.erinnerteDinge[index];
}

anmelden("nachSicht", "schatzgespuer", (spiel) => {
  const zustand = spiel.zustand;
  const gesteuerte = gesteuerteEntitaet(zustand);
  if (!gesteuerte?.position) return;
  const weite = reichweiteSchaetze(spiel, gesteuerte);
  if (weite === 0) return;
  const weiteArt = reichweiteSchatzart(spiel, gesteuerte);
  const ebene = zustand.ebene;
  ebene.erinnerteDinge ??= {};
  // die Spürkarte kann weiter reichen, als dieses Gespür spürt (sinne.js): nur Felder bis weite zählen
  const felder = spuerkarte(spiel, gesteuerte.position, weite);
  // je Feld die gespürten Stücke, nach ID (entitaetenImUmkreis liefert getragene nicht, sie haben keine Position)
  const gespuert = new Map();
  for (const gegenstand of entitaetenImUmkreis(zustand, gesteuerte.position, weite)) {
    if (!gegenstand.aufhebbar) continue;
    const index = feldIndex(ebene, gegenstand.position.x, gegenstand.position.y);
    const kosten = felder.get(index);
    if (kosten === undefined || kosten > weite) continue;
    const art = kosten <= weiteArt ? schatzartVon(gegenstand) : null;
    if (!gespuert.has(index)) gespuert.set(index, []);
    gespuert.get(index).push({ art });
  }
  for (const [index, kosten] of felder) {
    if (kosten > weite) continue;
    const { x, y } = feldVonIndex(ebene, index);
    if (istSichtbar(zustand, x, y) || ebene.erinnerteDinge[index]?.gegenstaende) continue;
    gespuerteSetzen(ebene, index, gespuert.get(index) ?? []);
  }
});
