// Bierbauch (src/systeme/bierbauch.js): Anteil, Abrundung, Kosten, Deckel durch den Pegel, Krits, Reihenfolge nach
// den Ersatzwirkungen, Meldung
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine und Systeme an
import { miniSpiel, wesen, meldungenMitschneiden } from "./hilfen.js";
import { effektAnwenden } from "../src/kern/effekte.js";
import { werteAusDaten, modifikatorHinzufuegen } from "../src/kern/werte.js";
import { zustandSetzen, hatZustand } from "../src/systeme/zustaende.js";
import { bierbauchAnteil, pegelJeSchaden } from "../src/systeme/bierbauch.js";

const KARTE = ["######", "#....#", "######"];
const EFFEKTE = { hieb: { schritte: [{ baustein: "schaden", art: "stumpf", menge: 10 }] } };
const ZUSTAENDE = { barriere: { text: "zustand.barriere", ersatz: [{ bei: "vor_schaden", verbrauchen: true }] } };

// Ninkasi mit Pegel und Modifikatoren des Bierbauchs; pegelJeSchaden gilt nach regeln.kampf (10)
function aufstellen({ pegel = 600, anteil = 50, kritAnteil = 0 } = {}) {
  const spiel = miniSpiel(KARTE, { effekte: EFFEKTE, zustaende: ZUSTAENDE });
  const ninkasi = wesen(spiel, 1, 1, "ninkasi", 100, { werte: werteAusDaten({ lp: { grundwert: 100 }, pegel: { anfangswert: pegel } }) });
  spiel.zustand.spielerinId = ninkasi.id;
  const feind = wesen(spiel, 2, 1, "feinde", 30);
  if (anteil) modifikatorHinzufuegen(ninkasi, { ziel: "schadenAufPegel", art: "plus", betrag: anteil, quelle: "test" });
  if (kritAnteil) modifikatorHinzufuegen(ninkasi, { ziel: "schadenAufPegelKrit", art: "plus", betrag: kritAnteil, quelle: "test" });
  return { spiel, ninkasi, feind };
}

const treffen = (spiel, quelle, ziel, kritisch = false) => effektAnwenden(spiel, "hieb", { quelleId: quelle.id, zielId: ziel.id, kritisch });

test("Bierbauch: der Anteil geht abgerundet auf den Pegel, je LP zu den Kosten aus regeln.kampf", () => {
  const { spiel, ninkasi, feind } = aufstellen({ anteil: 25 });
  const kosten = spiel.daten.regeln.kampf.pegelJeSchaden;
  assert.equal(pegelJeSchaden(spiel, ninkasi), kosten);
  const meldungen = meldungenMitschneiden(spiel);
  treffen(spiel, feind, ninkasi);
  assert.equal(ninkasi.werte.lp.aktuell, 92, "25 % von 10 sind 2,5, abgerundet 2 zugunsten der LP");
  assert.equal(ninkasi.werte.pegel.aktuell, 600 - 2 * kosten);
  const schaden = meldungen.find((meldung) => meldung.art === "schaden");
  assert.deepEqual([schaden.menge, schaden.aufPegel], [8, 2]);
});

test("Bierbauch: ohne Pegel wirkt er nicht, der Pegel deckelt, was abgefangen wird", () => {
  const ohne = aufstellen({ pegel: 0 });
  treffen(ohne.spiel, ohne.feind, ohne.ninkasi);
  assert.equal(ohne.ninkasi.werte.lp.aktuell, 90);
  const knapp = aufstellen({ pegel: 25 });
  treffen(knapp.spiel, knapp.feind, knapp.ninkasi);
  assert.equal(knapp.ninkasi.werte.lp.aktuell, 92, "25 Pegel bezahlen bei 10 je LP nur 2 statt 5 LP");
  assert.equal(knapp.ninkasi.werte.pegel.aktuell, 5);
});

test("Bierbauch: pegelJeSchaden senkt die Kosten", () => {
  const { spiel, ninkasi, feind } = aufstellen();
  modifikatorHinzufuegen(ninkasi, { ziel: "pegelJeSchaden", art: "mal", betrag: 50, quelle: "test" });
  treffen(spiel, feind, ninkasi);
  assert.equal(ninkasi.werte.lp.aktuell, 95);
  assert.equal(ninkasi.werte.pegel.aktuell, 600 - 5 * 5);
});

test("Bierbauch: Krits nur mit schadenAufPegelKrit, als Anteil des Anteils", () => {
  const streng = aufstellen();
  treffen(streng.spiel, streng.feind, streng.ninkasi, true);
  assert.equal(streng.ninkasi.werte.lp.aktuell, 85, "ohne schadenAufPegelKrit geht der ganze Krit (15) auf die LP");
  assert.equal(streng.ninkasi.werte.pegel.aktuell, 600);
  const halb = aufstellen({ kritAnteil: 60 });
  assert.equal(bierbauchAnteil(halb.spiel, halb.ninkasi, {}, true), 30);
  treffen(halb.spiel, halb.feind, halb.ninkasi, true);
  assert.equal(halb.ninkasi.werte.lp.aktuell, 89, "30 % von 15 sind 4,5, abgerundet 4");
  const voll = aufstellen({ kritAnteil: 100 });
  treffen(voll.spiel, voll.feind, voll.ninkasi, true);
  assert.equal(voll.ninkasi.werte.lp.aktuell, 92, "voll wie ein gewöhnlicher Treffer: 7 von 15 abgefangen");
});

test("Bierbauch: nach einer Ersatzwirkung, die den Treffer ganz abfängt, kostet er keinen Pegel", () => {
  const { spiel, ninkasi, feind } = aufstellen();
  zustandSetzen(spiel, ninkasi, "barriere");
  treffen(spiel, feind, ninkasi);
  assert.equal(hatZustand(ninkasi, "barriere"), false);
  assert.deepEqual([ninkasi.werte.lp.aktuell, ninkasi.werte.pegel.aktuell], [100, 600]);
});
