// Vorrat aus Widerstand (src/systeme/abwehr.js): nur der abgewehrte Teil zählt, abgerundet, nach den Tags der
// Modifikatoren, Immunität zählt mit, nur Wesen mit dem Vorrat; Pegel (Abwehr), PP (Willenskraft) und MP (Magieabwehr)
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine und Systeme an
import { miniSpiel, wesen, meldungenMitschneiden } from "./hilfen.js";
import { effektAnwenden } from "../src/kern/effekte.js";
import { werteAusDaten, modifikatorHinzufuegen } from "../src/kern/werte.js";
import { anteilAusWiderstand } from "../src/systeme/abwehr.js";

const KARTE = ["######", "#....#", "######"];
const EFFEKTE = {
  gifthauch: { schritte: [{ baustein: "schaden", art: "gift", menge: 23 }] },
  hieb: { schritte: [{ baustein: "schaden", art: "stumpf", menge: 21 }] },
  gedankenhieb: { schritte: [{ baustein: "schaden", art: "psi", menge: 23 }] },
  zauberhieb: { schritte: [{ baustein: "schaden", art: "magie", menge: 23 }] },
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
  assert.equal(anteilAusWiderstand(ohne.spiel, ohne.ninkasi, "pegel", { tags: ["gift"] }), 0);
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

// Ninkasi mit Pegel und PP, 100 Widerstand gegen Psi und ppAusWiderstand mit Tag psi
function aufstellenPsi({ anteil = 100 } = {}) {
  const spiel = miniSpiel(KARTE, { effekte: EFFEKTE });
  const werte = werteAusDaten({ lp: { grundwert: 100 }, pegel: { anfangswert: 200 }, pp: { grundwert: 100, anfangswert: 10 } });
  const ninkasi = wesen(spiel, 1, 1, "ninkasi", 100, { werte });
  spiel.zustand.spielerinId = ninkasi.id;
  const feind = wesen(spiel, 2, 1, "feinde", 30);
  modifikatorHinzufuegen(ninkasi, { ziel: "widerstand", tag: "psi", art: "plus", betrag: 100, quelle: "test" });
  modifikatorHinzufuegen(ninkasi, { ziel: "ppAusWiderstand", tag: "psi", art: "plus", betrag: anteil, quelle: "test" });
  return { spiel, ninkasi, feind };
}

test("PP aus Widerstand: abgewehrter Psi-Schaden füllt die PP, je LP zu regeln.kampf.ppJeSchaden, der Pegel bleibt", () => {
  const { spiel, ninkasi, feind } = aufstellenPsi();
  const meldungen = meldungenMitschneiden(spiel);
  treffen(spiel, "gedankenhieb", feind, ninkasi);
  const { widerstanden } = meldungen.find((meldung) => meldung.art === "schaden");
  assert.ok(widerstanden > 0);
  assert.equal(ninkasi.werte.pp.aktuell, 10 + widerstanden * spiel.daten.regeln.kampf.ppJeSchaden);
  assert.equal(ninkasi.werte.pegel.aktuell, 200, "ohne pegelAusWiderstand kein Pegel");
  assert.equal(anteilAusWiderstand(spiel, ninkasi, "pp", { tags: ["psi"] }), 100);
  assert.equal(anteilAusWiderstand(spiel, ninkasi, "pp", { tags: ["gift"] }), 0);
});

test("PP aus Widerstand: abgerundet, und nicht über den Höchstwert", () => {
  const halb = aufstellenPsi({ anteil: 50 });
  const meldungen = meldungenMitschneiden(halb.spiel);
  treffen(halb.spiel, "gedankenhieb", halb.feind, halb.ninkasi);
  const { widerstanden } = meldungen.find((meldung) => meldung.art === "schaden");
  assert.equal(widerstanden % 2, 1, "eine ungerade Menge prüft das Abrunden");
  assert.equal(halb.ninkasi.werte.pp.aktuell, 10 + Math.floor(widerstanden / 2) * halb.spiel.daten.regeln.kampf.ppJeSchaden);
  const voll = aufstellenPsi();
  voll.ninkasi.werte.pp.aktuell = 99;
  treffen(voll.spiel, "gedankenhieb", voll.feind, voll.ninkasi);
  assert.equal(voll.ninkasi.werte.pp.aktuell, 100);
});

test("MP aus Widerstand: abgewehrter Magieschaden füllt die MP, je LP zu regeln.kampf.mpJeSchaden, PP und Pegel bleiben", () => {
  const spiel = miniSpiel(KARTE, { effekte: EFFEKTE });
  const werte = werteAusDaten({ lp: { grundwert: 100 }, pegel: { anfangswert: 200 }, pp: { grundwert: 100, anfangswert: 10 }, mp: { grundwert: 100, anfangswert: 10 } });
  const ninkasi = wesen(spiel, 1, 1, "ninkasi", 100, { werte });
  spiel.zustand.spielerinId = ninkasi.id;
  const feind = wesen(spiel, 2, 1, "feinde", 30);
  modifikatorHinzufuegen(ninkasi, { ziel: "widerstand", tag: "magie", art: "plus", betrag: 100, quelle: "test" });
  modifikatorHinzufuegen(ninkasi, { ziel: "mpAusWiderstand", tag: "magie", art: "plus", betrag: 50, quelle: "test" });
  const meldungen = meldungenMitschneiden(spiel);
  treffen(spiel, "zauberhieb", feind, ninkasi);
  const { widerstanden } = meldungen.find((meldung) => meldung.art === "schaden");
  assert.equal(widerstanden % 2, 1, "eine ungerade Menge prüft das Abrunden");
  assert.equal(ninkasi.werte.mp.aktuell, 10 + Math.floor(widerstanden / 2) * spiel.daten.regeln.kampf.mpJeSchaden);
  assert.equal(ninkasi.werte.pp.aktuell, 10);
  assert.equal(ninkasi.werte.pegel.aktuell, 200);
  assert.equal(anteilAusWiderstand(spiel, ninkasi, "mp", { tags: ["psi"] }), 0);
});
