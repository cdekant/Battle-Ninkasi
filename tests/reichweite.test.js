// Reichweite im Nahkampf (src/systeme/kampf.js, reichweite am Angriffsprofil): Befehl angreifen auf Abstand, freie Bahn,
// nur die Profile in Reichweite, Baustein angreifen, KI, Vorsatz, Maus und Datenprüfung
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { miniSpiel, wesen, spielerinSetzen, allesSichtbar, rohdatenMitTesteintraegen } from "./hilfen.js";
import { holen } from "../src/kern/register.js";
import { effektAnwenden } from "../src/kern/effekte.js";
import { vorbereiten } from "../src/kern/daten.js";
import { verfolgungsbefehl } from "../src/ki/verfolgen.js";
import { angriffInRichtung } from "../src/eingabe/eingabe.js";
import { klickDeuten } from "../src/eingabe/maus.js";

const KARTE = [
  "#########",
  "#.......#",
  "#...#...#",
  "#########",
];

const EFFEKTE = {
  stoss: { schritte: [{ baustein: "schaden", art: "stich", menge: 10 }] },
  klaps: { schritte: [{ baustein: "schaden", art: "stumpf", menge: 1 }] },
  zustossen: { schritte: [{ baustein: "angreifen" }] },
};

const SPEER = { name: "speer", genauigkeit: 100, effekt: "stoss", reichweite: 2, tags: ["verfehlt_nie"] };
const FAUST = { name: "faust", genauigkeit: 100, effekt: "klaps", tags: ["verfehlt_nie"] };

function aufstellen(angriffe = [SPEER]) {
  const spiel = miniSpiel(KARTE, { effekte: EFFEKTE });
  const ninkasi = spielerinSetzen(spiel, 1, 1);
  ninkasi.angriffe = angriffe;
  allesSichtbar(spiel);
  return { spiel, ninkasi };
}

const befehl = holen("befehle", "angreifen");
const lp = (wesen) => wesen.werte.lp.aktuell;

test("Befehl angreifen: der Speer trifft auf Abstand 2, ohne Reichweite ist es zu weit", () => {
  const { spiel, ninkasi } = aufstellen();
  const feind = wesen(spiel, 3, 1, "feinde", 100);
  assert.equal(befehl.pruefen(spiel, ninkasi, { art: "angreifen", zielId: feind.id }), null);
  const ergebnis = befehl.ausfuehren(spiel, ninkasi, { art: "angreifen", zielId: feind.id });
  assert.equal(ergebnis.aktion, "nahkampf");
  assert.equal(lp(feind), 90);
  const weiter = wesen(spiel, 4, 1, "feinde", 100);
  assert.equal(befehl.pruefen(spiel, ninkasi, { art: "angreifen", zielId: weiter.id }), "zu_weit");
  ninkasi.angriffe = [FAUST];
  assert.equal(befehl.pruefen(spiel, ninkasi, { art: "angreifen", zielId: feind.id }), "zu_weit", "die Faust reicht nur daneben");
  assert.equal(befehl.pruefen(spiel, ninkasi, { art: "angreifen", zielId: ninkasi.id }), "kein_ziel");
  assert.equal(befehl.pruefen(spiel, ninkasi, { art: "angreifen" }), "ungueltig");
});

test("Reichweite im Maß der Reichweiten: zwei gerade und ein Springerzug ja, zwei diagonal nicht", () => {
  const { spiel, ninkasi } = aufstellen();
  const springer = wesen(spiel, 3, 2, "feinde", 100);
  const diagonal = wesen(spiel, 3, 3, "feinde", 100);
  assert.equal(befehl.pruefen(spiel, ninkasi, { art: "angreifen", zielId: springer.id }), null);
  assert.equal(befehl.pruefen(spiel, ninkasi, { art: "angreifen", zielId: diagonal.id }), "zu_weit");
});

test("Freie Bahn: ein Wesen oder eine Wand dazwischen hält den Stoß auf", () => {
  const { spiel, ninkasi } = aufstellen();
  const feind = wesen(spiel, 3, 1, "feinde", 100);
  const davor = wesen(spiel, 2, 1, "feinde", 100);
  assert.equal(befehl.pruefen(spiel, ninkasi, { art: "angreifen", zielId: feind.id }), "keine_sichtlinie");
  assert.equal(befehl.pruefen(spiel, ninkasi, { art: "angreifen", zielId: davor.id }), null, "daneben geht immer");
  const hinterWand = miniSpiel(KARTE, { effekte: EFFEKTE });
  const speerkaempferin = wesen(hinterWand, 3, 2, "ninkasi", 100, { angriffe: [SPEER] });
  const jenseits = wesen(hinterWand, 5, 2, "feinde", 100);
  assert.equal(befehl.pruefen(hinterWand, speerkaempferin, { art: "angreifen", zielId: jenseits.id }), "keine_sichtlinie", "die Wand dazwischen");
});

test("Eine Aktion führt auf Abstand nur die Profile aus, die das Ziel erreichen", () => {
  const { spiel, ninkasi } = aufstellen([SPEER, FAUST]);
  const feind = wesen(spiel, 3, 1, "feinde", 100);
  befehl.ausfuehren(spiel, ninkasi, { art: "angreifen", zielId: feind.id });
  assert.equal(lp(feind), 90, "nur der Speer, nicht die Faust");
  const daneben = wesen(spiel, 1, 2, "feinde", 100);
  befehl.ausfuehren(spiel, ninkasi, { art: "angreifen", zielId: daneben.id });
  assert.equal(lp(daneben), 89, "daneben beide");
});

test("Baustein angreifen: trifft in Reichweite, sonst nichts", () => {
  const { spiel, ninkasi } = aufstellen();
  const feind = wesen(spiel, 3, 1, "feinde", 100);
  const fern = wesen(spiel, 5, 1, "feinde", 100);
  effektAnwenden(spiel, "zustossen", { quelleId: ninkasi.id, zielId: feind.id });
  effektAnwenden(spiel, "zustossen", { quelleId: ninkasi.id, zielId: fern.id });
  assert.deepEqual([lp(feind), lp(fern)], [90, 100]);
});

test("KI: eine Jägerin mit Speer greift die Beute auf Abstand 2 an, statt heranzugehen", () => {
  const spiel = miniSpiel(KARTE, { effekte: EFFEKTE });
  const ninkasi = spielerinSetzen(spiel, 1, 1);
  const jaegerin = wesen(spiel, 3, 1, "feinde", 100, { angriffe: [SPEER] });
  const ki = { letzteBekanntePosition: { ...ninkasi.position } };
  assert.deepEqual(verfolgungsbefehl(spiel, jaegerin, ki, ninkasi, "feinde"), { art: "angreifen", zielId: ninkasi.id });
  jaegerin.angriffe = [FAUST];
  assert.equal(verfolgungsbefehl(spiel, jaegerin, ki, ninkasi, "feinde").art, "bewegen", "mit der Faust geht sie heran");
});

test("Vorsatz angreifen mit Richtung: ist das Feld daneben leer, trifft der Speer das erste Wesen dahinter", () => {
  const { spiel } = aufstellen();
  const feind = wesen(spiel, 3, 1, "feinde", 100);
  const osten = { aktion: "bewegen_o", befehl: { art: "bewegen", dx: 1, dy: 0 } };
  assert.deepEqual(angriffInRichtung(osten, spiel), { aktion: "angreifen", befehl: { art: "angreifen", zielId: feind.id } });
  wesen(spiel, 2, 1, "feinde", 100);
  assert.deepEqual(angriffInRichtung(osten, spiel).befehl, { art: "bewegen", dx: 1, dy: 0, angreifen: true }, "daneben wie bisher");
  const sueden = { aktion: "bewegen_s", befehl: { art: "bewegen", dx: 0, dy: 1 } };
  assert.deepEqual(angriffInRichtung(sueden, spiel).befehl, { art: "bewegen", dx: 0, dy: 1, angreifen: true }, "niemand dort: wie bisher");
});

test("Maus: ein Klick auf einen Feind in Reichweite greift an, außer Reichweite reist sie hin", () => {
  const { spiel } = aufstellen();
  const feind = wesen(spiel, 3, 1, "feinde", 100);
  assert.deepEqual(klickDeuten(spiel, { x: 3, y: 1 }), { befehl: { art: "angreifen", zielId: feind.id } });
  wesen(spiel, 5, 1, "feinde", 100);
  assert.deepEqual(klickDeuten(spiel, { x: 5, y: 1 }), { reise: { x: 5, y: 1 } });
});

test("Datenprüfung: reichweite ist eine ganze Zahl von 1 bis regeln.kampf.reichweiteHoechstens", () => {
  const fehlerMit = (reichweite) => {
    const daten = rohdatenMitTesteintraegen();
    daten.gegenstaende.testgegenstand.ausruestung = { platz: "hand", angriffe: [{ name: "test", genauigkeit: 80, effekt: "testeffekt", reichweite, tags: ["nahkampf", "stange"] }] };
    return vorbereiten(daten).fehler;
  };
  assert.deepEqual(fehlerMit(2), []);
  assert.ok(fehlerMit(0).some((meldung) => meldung.includes("reichweite muss eine ganze Zahl von 1 bis")));
  assert.ok(fehlerMit(4).some((meldung) => meldung.includes("reichweiteHoechstens (3)")), "nicht über den Regelwert");
});
