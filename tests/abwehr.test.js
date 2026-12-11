// Pegel aus Widerstand (src/systeme/abwehr.js): nur der abgewehrte Teil zählt, abgerundet, nach den Tags der
// Modifikatoren, Immunität zählt mit, nur Wesen mit Pegel
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine und Systeme an
import { miniSpiel, wesen, meldungenMitschneiden } from "./hilfen.js";
import { effektAnwenden } from "../src/kern/effekte.js";
import { werteAusDaten, modifikatorHinzufuegen } from "../src/kern/werte.js";
import { pegelAusWiderstandAnteil } from "../src/systeme/abwehr.js";

const KARTE = ["######", "#....#", "######"];
const EFFEKTE = {
  gifthauch: { schritte: [{ baustein: "schaden", art: "gift", menge: 23 }] },
  hieb: { schritte: [{ baustein: "schaden", art: "stumpf", menge: 21 }] },
};

// Ninkasi mit Pegel, 100 Widerstand gegen Gift (halber Schaden) und pegelAusWiderstand mit Tag gift
function aufstellen({ pegel = 200, anteil = 100, mitPegel = true } = {}) {
  const spiel = miniSpiel(KARTE, { effekte: EFFEKTE });
  const werte = werteAusDaten({ lp: { grundwert: 100 }, ...(mitPegel && { pegel: { anfangswert: pegel } }) });
  const ninkasi = wesen(spiel, 1, 1, "ninkasi", 100, { werte });
  spiel.zustand.spielerinId = ninkasi.id;
  const feind = wesen(spiel, 2, 1, "feinde", 30);
  for (const ziel of ["widerstand", "pegelAusWiderstand"]) {
    const betrag = ziel === "widerstand" ? 100 : anteil;
    modifikatorHinzufuegen(ninkasi, { ziel, tag: "gift", art: "plus", betrag, quelle: "test" });
  }
  return { spiel, ninkasi, feind };
}

const treffen = (spiel, effekt, quelle, ziel) => effektAnwenden(spiel, effekt, { quelleId: quelle.id, zielId: ziel.id });

test("Pegel aus Widerstand: der abgewehrte Teil hebt den Pegel, je LP zu regeln.kampf.pegelJeSchaden", () => {
  const { spiel, ninkasi, feind } = aufstellen();
  const kosten = spiel.daten.regeln.kampf.pegelJeSchaden;
  const meldungen = meldungenMitschneiden(spiel);
  treffen(spiel, "gifthauch", feind, ninkasi);
  const schaden = meldungen.find((meldung) => meldung.art === "schaden");
  assert.equal(schaden.menge + schaden.widerstanden, 23);
  assert.equal(ninkasi.werte.pegel.aktuell, 200 + schaden.widerstanden * kosten);
});

test("Pegel aus Widerstand: ein Teil davon abgerundet, nichts ohne Anteil", () => {
  const halb = aufstellen({ anteil: 50 });
  const meldungen = meldungenMitschneiden(halb.spiel);
  treffen(halb.spiel, "gifthauch", halb.feind, halb.ninkasi);
  const { widerstanden } = meldungen.find((meldung) => meldung.art === "schaden");
  assert.equal(widerstanden % 2, 1, "eine ungerade Menge prüft das Abrunden");
  assert.equal(halb.ninkasi.werte.pegel.aktuell, 200 + Math.floor(widerstanden / 2) * halb.spiel.daten.regeln.kampf.pegelJeSchaden);
  const ohne = aufstellen({ anteil: 0 });
  treffen(ohne.spiel, "gifthauch", ohne.feind, ohne.ninkasi);
  assert.equal(ohne.ninkasi.werte.pegel.aktuell, 200);
  assert.equal(pegelAusWiderstandAnteil(ohne.spiel, ohne.ninkasi, { tags: ["gift"] }), 0);
});

test("Pegel aus Widerstand: nur mit dem Tag des Modifikators, Immunität zählt ganz", () => {
  const { spiel, ninkasi, feind } = aufstellen();
  modifikatorHinzufuegen(ninkasi, { ziel: "widerstand", tag: "stumpf", art: "plus", betrag: 100, quelle: "test" });
  treffen(spiel, "hieb", feind, ninkasi);
  assert.equal(ninkasi.werte.lp.aktuell, 100 - 11, "stumpf wird halbiert");
  assert.equal(ninkasi.werte.pegel.aktuell, 200, "aber der Modifikator gilt nur für Gift");
  const immun = aufstellen({ pegel: 0 });
  modifikatorHinzufuegen(immun.ninkasi, { ziel: "immunitaet", tag: "gift", art: "plus", betrag: 1, quelle: "test" });
  treffen(immun.spiel, "gifthauch", immun.feind, immun.ninkasi);
  assert.equal(immun.ninkasi.werte.lp.aktuell, 100);
  assert.equal(immun.ninkasi.werte.pegel.aktuell, 23 * immun.spiel.daten.regeln.kampf.pegelJeSchaden);
});

test("Pegel aus Widerstand: Wesen ohne Pegel bleiben unberührt", () => {
  const { spiel, ninkasi, feind } = aufstellen({ mitPegel: false });
  treffen(spiel, "gifthauch", feind, ninkasi);
  assert.equal(ninkasi.werte.pegel, undefined);
  assert.ok(ninkasi.werte.lp.aktuell < 100);
});
