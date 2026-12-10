// Bestreichen (siehe docs/Gegenstaende.md, Bestreichen): einen Absud auf eine Waffe oder Munition streichen; er wirkt bei
// jedem Treffer auf das getroffene Wesen und reicht für einige Treffer (Vorbilder die Öle in The Witcher 3 und die Gifte
// in Skyrim). Elixier wie Gift: ein Elixier hilft dem Getroffenen, dafür gibt es das Abwischen.
// Befehle: { art: "bestreichen", gegenstandId, zielId } (gegenstandId der Absud, zielId das Stück) und
//   { art: "abwischen", gegenstandId }; Ablehnungen nicht_im_gepaeck, kein_absud, nicht_bestreichbar, nicht_bestrichen;
//   Zeitkosten aktionen.bestreichen bzw. aktionen.abwischen; Meldungen bestrichen, abgewischt, anstrich_verbraucht;
//   Haken gegenstand_benutzt mit art "bestreichen" am Absud
// Am Stück: bestrichen: { richtung, pol, grad, rezept?, treffer } (die Angaben des Absuds und die übrigen Treffer)
//   Waffe (ausruestung.angriffe, nicht stapelbar): treffer nach anstrichTreffer
//   Stück (stapelbar mit geschoss oder einer Wurfwaffe, wurf.genauigkeit): jedes trägt treffer 1, ein Fläschchen
//     bestreicht so viele Stück, wie anstrichTreffer sagt; sie spalten sich als eigener Stapel ab; ein Fehlschuss
//     verbraucht nichts, das Stück landet bestrichen
//   anstrichTreffer: regeln.bestreichen.treffer mit Modifikatoren auf "anstrichTreffer", Tag "nahkampf" bei einer
//     Waffe, "munition" bei Munition und Wurfwaffen; mindestens 1
// Treffer: ein bestrichenes Stück gibt dem Angriff den Tag "anstrich" (vor dem Trefferwurf); nach dem Effekt des
//   Treffers wirkt der Absud auf das Ziel (Baustein absud_wirken) und verbraucht einen Treffer
// Krit: der Anstrich wirkt mit der Stärke mal dem Faktor aus Modifikatoren auf "anstrichKritfaktor" (Basis 100, Tags des
//   Angriffs), kaufmännisch gerundet und mindestens eine Stärke mehr, wenn der Faktor über 100 liegt; die Abstufung des
//   Zustands bleibt die des Grads
// Magazin (systeme/fernkampf.js): geladen.bestrichen trägt den Anstrich der geladenen Munition

import { anmelden, holen } from "../kern/register.js";
import { entitaetMitId, entitaetErzeugen, ausDemInventarNehmen } from "../kern/zustand.js";
import { melden, bezugAuf, hakenAusloesen } from "../kern/ereignisse.js";
import { modifiziert } from "../kern/werte.js";
import { anzahlVon, insInventar, einStueckVerbrauchen } from "./inventar.js";
import { istAngelegt } from "./ausruestung.js";
import { erkennen } from "./kennen.js";

// Wie sich ein Gegenstand bestreichen lässt: "stueck" (Munition, Wurfwaffe, je Stück ein Treffer), "waffe" (eine
// Nahkampfwaffe, mehrere Treffer) oder null
export function bestreichbarAls(gegenstand) {
  if (!gegenstand) return null;
  if (gegenstand.stapelbar && (gegenstand.geschoss || gegenstand.wurf?.genauigkeit !== undefined)) return "stueck";
  if (!gegenstand.stapelbar && gegenstand.ausruestung && gegenstand.ausruestung.angriffe?.length) return "waffe";
  return null;
}

const TAG_DER_ART = { stueck: "munition", waffe: "nahkampf" };

// Treffer je Anstrich bzw. Stück je Fläschchen für dieses Wesen und dieses Stück, mindestens 1
export function anstrichTreffer(spiel, wesen, gegenstand) {
  const grundwert = spiel.daten.regeln.bestreichen?.treffer ?? 1;
  return Math.max(1, modifiziert(spiel, wesen, "anstrichTreffer", grundwert, { tags: [TAG_DER_ART[bestreichbarAls(gegenstand)]] }));
}

// Zwei Anstriche gleich (auch beide keiner)? Für das Magazin
export const gleicherAnstrich = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

// Tags, die ein bestrichener Träger einem Angriff gibt
export const anstrichTags = (traeger) => (traeger?.bestrichen ? ["anstrich"] : []);

// Stärke des Anstrichs bei diesem Treffer: der Grad, bei einem Krit mal anstrichKritfaktor
export function anstrichStaerke(spiel, quelle, anstrich, kontext) {
  if (!kontext.kritisch || !quelle) return anstrich.grad;
  const faktor = modifiziert(spiel, quelle, "anstrichKritfaktor", 100, { tags: kontext.tags || [] });
  if (faktor <= 100) return anstrich.grad;
  return Math.max(anstrich.grad + 1, Math.round((anstrich.grad * faktor) / 100));
}

// Nach einem Treffer mit einem bestrichenen Träger (Waffe, fliegendes Stück oder { bestrichen } aus dem Magazin): der
// Absud wirkt auf das Ziel, dann ist ein Treffer verbraucht; kontext ist der Effektkontext des Treffers
export function anstrichNachTreffer(spiel, kontext, traeger) {
  const anstrich = traeger?.bestrichen;
  if (!anstrich) return;
  if (entitaetMitId(spiel.zustand, kontext.zielId)) {
    const { treffer, ...absud } = anstrich;
    const staerke = anstrichStaerke(spiel, entitaetMitId(spiel.zustand, kontext.quelleId), anstrich, kontext);
    holen("bausteine", "absud_wirken")(spiel, { ...kontext, werte: { ...(kontext.werte || {}), absud: { ...structuredClone(absud), staerke } } }, {});
  }
  if (!traeger.bestrichen) return;
  traeger.bestrichen.treffer -= 1;
  if (traeger.bestrichen.treffer > 0) return;
  delete traeger.bestrichen;
  if (traeger.id !== undefined && !traeger.stapelbar) melden(spiel, "anstrich_verbraucht", { was: bezugAuf(traeger) });
}

const imGepaeck = (wesen, gegenstandId) => Number.isInteger(gegenstandId) && Boolean(wesen.inventar?.includes(gegenstandId));

// Ein Stapel, dessen Anstrich sich geändert hat, fließt in einen gleichen im Gepäck; angelegt bleibt er, wo er ist
function neuEinordnen(spiel, wesen, stapel) {
  if (!stapel.stapelbar || istAngelegt(wesen, stapel.id)) return stapel;
  ausDemInventarNehmen(wesen, stapel.id);
  delete stapel.getragenVon;
  return insInventar(spiel, wesen, stapel);
}

anmelden("befehle", "bestreichen", {
  pruefen(spiel, akteur, befehl) {
    if (!imGepaeck(akteur, befehl.gegenstandId) || !imGepaeck(akteur, befehl.zielId)) return "nicht_im_gepaeck";
    if (!entitaetMitId(spiel.zustand, befehl.gegenstandId)?.absud) return "kein_absud";
    return bestreichbarAls(entitaetMitId(spiel.zustand, befehl.zielId)) ? null : "nicht_bestreichbar";
  },
  ausfuehren(spiel, akteur, befehl) {
    const absud = entitaetMitId(spiel.zustand, befehl.gegenstandId), ziel = entitaetMitId(spiel.zustand, befehl.zielId);
    const anstrich = structuredClone(absud.absud), treffer = anstrichTreffer(spiel, akteur, ziel);
    const womit = bezugAuf(absud), typ = absud.typ;
    hakenAusloesen(spiel, "gegenstand_benutzt", { quelleId: akteur.id, zielId: akteur.id, gegenstandId: absud.id, art: "bestreichen", kettentiefe: 0 });
    einStueckVerbrauchen(spiel, akteur, absud);
    erkennen(spiel, akteur, typ);
    let bestrichen = ziel, anzahl = 1;
    if (bestreichbarAls(ziel) === "waffe") ziel.bestrichen = { ...anstrich, treffer };
    else {
      anzahl = Math.min(treffer, anzahlVon(ziel));
      if (anzahl < anzahlVon(ziel)) {
        // so viele Stück spalten sich ab, der Rest bleibt, wie er war
        ziel.anzahl = anzahlVon(ziel) - anzahl;
        const { id, anzahl: weg, getragenVon, ...rest } = ziel;
        bestrichen = entitaetErzeugen(spiel.zustand, { ...structuredClone(rest), anzahl });
      }
      bestrichen.bestrichen = { ...anstrich, treffer: 1 };
      bestrichen = bestrichen === ziel ? neuEinordnen(spiel, akteur, ziel) : insInventar(spiel, akteur, bestrichen);
    }
    melden(spiel, "bestrichen", { wer: bezugAuf(akteur), was: bezugAuf(bestrichen), womit, anzahl });
    return "bestreichen";
  },
});

anmelden("befehle", "abwischen", {
  pruefen(spiel, akteur, befehl) {
    if (!imGepaeck(akteur, befehl.gegenstandId)) return "nicht_im_gepaeck";
    return entitaetMitId(spiel.zustand, befehl.gegenstandId)?.bestrichen ? null : "nicht_bestrichen";
  },
  ausfuehren(spiel, akteur, befehl) {
    const gegenstand = entitaetMitId(spiel.zustand, befehl.gegenstandId);
    delete gegenstand.bestrichen;
    melden(spiel, "abgewischt", { wer: bezugAuf(akteur), was: bezugAuf(gegenstand) });
    neuEinordnen(spiel, akteur, gegenstand);
    return "abwischen";
  },
});
