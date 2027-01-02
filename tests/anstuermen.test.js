// Anstürmen: Baustein anlaufen mit Vorabprüfung, Abbruch unterwegs, Zielmodus, KI, Bedingung feinde_daneben und das
// Braupaddel des Probeinhalts
import { test } from "node:test";
import assert from "node:assert/strict";
import { miniSpiel, wesen, spielerinSetzen, allesSichtbar, gegenstandTragen, meldungenMitschneiden } from "./hilfen.js";
import { datenLaden, befehlGeben } from "../src/kern/spiel.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { modifiziert, bedingungenErfuellt } from "../src/kern/werte.js";
import { positionSetzen } from "../src/kern/zustand.js";
import { rohdaten, texteDe as texte } from "../src/inhalt.js";
import { zustandSetzen } from "../src/systeme/zustaende.js";
import { faehigkeitPruefen, faehigkeitenVon } from "../src/systeme/faehigkeiten.js";
import { zielmodusBeginnen, zielmodusBestaetigen, zielmodusVorschau, cursorSetzen } from "../src/eingabe/zielmodus.js";
import { taktikbefehl } from "../src/ki/taktik.js";

const DATEN = datenLaden(rohdaten, { texte });
const KARTE = ["###########", "#.........#", "#.........#", "#.........#", "###########"];

// Ninkasi mit dem Braupaddel auf (1, 2), trifft immer
function aufstellen({ karte = KARTE, gelaende = {}, zustaende = {}, effekte = {} } = {}) {
  const spiel = miniSpiel(karte, {
    gelaende, zustaende: { ...DATEN.zustaende, ...zustaende }, effekte: { ...DATEN.effekte, ...effekte }, faehigkeiten: DATEN.faehigkeiten, gegenstaende: DATEN.gegenstaende, skills: DATEN.skills,
  });
  const ninkasi = spielerinSetzen(spiel, 1, 2);
  Object.assign(ninkasi, { inventar: [], plaetze: { hand: 2 } });
  const paddel = gegenstandTragen(spiel, ninkasi, { typ: "braupaddel", ...structuredClone(DATEN.gegenstaende.braupaddel) });
  paddel.ausruestung.angriffe[0].genauigkeit = 1000;
  ninkasi.ausgeruestet = [paddel.id];
  allesSichtbar(spiel);
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  return { spiel, ninkasi, paddel };
}

const pruefen = (spiel, wer, ziel) => faehigkeitPruefen(spiel, wer, "anstuermen", { id: ziel.id });
const anstuermen = (spiel, ziel) => befehlGeben(spiel, { art: "faehigkeit", faehigkeit: "anstuermen", ziel: { id: ziel.id } });

test("Anstürmen: das Braupaddel gewährt es, Ninkasi läuft bis neben das Ziel und schlägt in derselben Aktion zu", () => {
  const { spiel, ninkasi } = aufstellen();
  assert.deepEqual(faehigkeitenVon(spiel, ninkasi).filter((name) => ["rundumschlag", "anstuermen"].includes(name)).sort(), ["anstuermen", "rundumschlag"]);
  const feind = wesen(spiel, 6, 2, "feinde", 1000);
  const meldungen = meldungenMitschneiden(spiel);
  assert.equal(anstuermen(spiel, feind).ok, true);
  assert.deepEqual(ninkasi.position, { x: 5, y: 2 });
  assert.ok(feind.werte.lp.aktuell < 1000);
  assert.equal(meldungen.filter((meldung) => meldung.art === "schaden").length, 1);
  assert.equal(pruefen(spiel, ninkasi, feind), "abklingend");
});

test("Anstürmen: abgelehnt daneben, zu weit, festgehalten und bei verstellter Bahn; Ungesehenes verrät die Prüfung nicht", () => {
  const { spiel, ninkasi } = aufstellen();
  const feind = wesen(spiel, 2, 2, "feinde", 1000);
  assert.equal(pruefen(spiel, ninkasi, feind), "zu_nah");
  positionSetzen(spiel.zustand, feind, { x: 7, y: 2 });
  assert.equal(pruefen(spiel, ninkasi, feind), "zu_weit");
  positionSetzen(spiel.zustand, feind, { x: 5, y: 2 });
  assert.equal(pruefen(spiel, ninkasi, feind), null);
  const imWeg = wesen(spiel, 3, 2, "feinde", 1000);
  assert.equal(pruefen(spiel, ninkasi, feind), "keine_sichtlinie");
  const feldImWeg = 2 * spiel.zustand.ebene.breite + 3;
  spiel.zustand.sichtbareFelder = spiel.zustand.sichtbareFelder.filter((feld) => feld !== feldImWeg);
  assert.equal(pruefen(spiel, ninkasi, feind), null, "das Ungesehene im Weg bleibt verborgen");
  assert.equal(anstuermen(spiel, feind).ok, true);
  assert.deepEqual(ninkasi.position, { x: 2, y: 2 }, "es hält sie unterwegs auf");
  assert.equal(feind.werte.lp.aktuell, 1000, "ohne Hieb");
  assert.equal(imWeg.werte.lp.aktuell, 1000);
});

test("Anstürmen: nicht über Gelände, das sie nicht betreten kann, und nicht festgenagelt", () => {
  const { spiel, ninkasi } = aufstellen({ karte: ["#######", "#..._.#", "#..._.#", "#..._.#", "#######"], gelaende: { abgrund: { kennung: "_", passierbarFuer: ["fliegend"], durchsichtig: true } } });
  const feind = wesen(spiel, 5, 2, "feinde", 1000);
  assert.equal(pruefen(spiel, ninkasi, feind), "keine_sichtlinie");
  positionSetzen(spiel.zustand, feind, { x: 3, y: 2 });
  assert.equal(pruefen(spiel, ninkasi, feind), null);
  zustandSetzen(spiel, ninkasi, "festgenagelt", {});
  assert.equal(pruefen(spiel, ninkasi, feind), "unbeweglich");
});

test("Anstürmen: stirbt sie unterwegs oder wird festgehalten, bleibt sie stehen und schlägt nicht", () => {
  for (const was of ["tod", "fest"]) {
    const { spiel, ninkasi } = aufstellen();
    const feind = wesen(spiel, 6, 2, "feinde", 1000);
    // auf dem Feld (3, 2) geschieht es, wie durch eine Falle
    let position = ninkasi.position;
    Object.defineProperty(ninkasi, "position", {
      configurable: true, enumerable: true, get: () => position,
      set: (neu) => { position = neu; if (neu.x === 3) { if (was === "tod") ninkasi.werte.lp.aktuell = 0; else ninkasi.bewegung = "unbeweglich"; } },
    });
    anstuermen(spiel, feind);
    assert.equal(position.x, 3, was);
    assert.equal(feind.werte.lp.aktuell, 1000, was);
  }
});

test("Zielmodus: Anstürmen beginnt auch, wenn der nächste Feind daneben steht, und nennt den Grund", () => {
  const { spiel } = aufstellen();
  const nah = wesen(spiel, 1, 1, "feinde", 1000), fern = wesen(spiel, 5, 2, "feinde", 1000);
  const { modus } = zielmodusBeginnen(spiel, { zweck: "faehigkeit", faehigkeit: "anstuermen" });
  assert.ok(modus);
  assert.equal(zielmodusVorschau(spiel, cursorSetzen(spiel, modus, nah.position)).grund, "zu_nah");
  const ergebnis = zielmodusBestaetigen(spiel, cursorSetzen(spiel, modus, fern.position));
  assert.equal(befehlGeben(spiel, ergebnis.befehl).ok, true);
  assert.ok(fern.werte.lp.aktuell < 1000);
});

test("Taktik nahkampf: stürmt aus der Ferne an, schlägt erst ab zwei Feinden daneben rundum", () => {
  const { spiel, ninkasi } = aufstellen();
  const taktik = rohdaten.taktiken.nahkampf;
  const erster = wesen(spiel, 5, 2, "feinde", 1000);
  assert.deepEqual(taktikbefehl(spiel, taktik), { art: "faehigkeit", faehigkeit: "anstuermen", ziel: { id: erster.id } });
  positionSetzen(spiel.zustand, erster, { x: 2, y: 2 });
  const abZwei = [{ bedingung: "feinde_daneben", anzahl: 2 }];
  assert.equal(bedingungenErfuellt(spiel, ninkasi, abZwei, {}), false);
  assert.notEqual(taktikbefehl(spiel, taktik).art, "faehigkeit", "ein Feind allein: gewöhnlicher Angriff");
  wesen(spiel, 1, 1, "ninkasi", 10);
  assert.equal(bedingungenErfuellt(spiel, ninkasi, abZwei, {}), false, "Verbündete zählen nicht");
  wesen(spiel, 2, 3, "feinde", 1000);
  assert.equal(bedingungenErfuellt(spiel, ninkasi, abZwei, {}), true);
  assert.equal(taktikbefehl(spiel, taktik).faehigkeit, "rundumschlag");
});

test("Zweihand (Meister) stärkt auch das Anstürmen", () => {
  const { spiel, ninkasi } = aufstellen();
  const umstaende = { tags: ["anstuermen"] };
  assert.equal(modifiziert(spiel, ninkasi, "schaden", 100, umstaende), 100);
  ninkasi.skills = { zweihand_meister: { lernpunkte: 1000000, rest: 0 } };
  assert.equal(modifiziert(spiel, ninkasi, "schaden", 100, umstaende), 150);
  assert.equal(modifiziert(spiel, ninkasi, "abklingzeit", 500, umstaende), 250);
});
