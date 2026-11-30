// Klang: Katalog in klang/ gültig (Dateien, Kanäle, Muster auf bekannte Meldungen, Quellenangaben in beiden Sprachen);
// Abspielplan mit Muster, Takt, Nachhall, Ausdünnen, Zusammenfassen, Übergängen und Stimmen nach Vorrang
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import klangkatalog from "../klang/klaenge.js";
import { texte as texteJeSprache } from "../src/inhalt.js";
import { quellenangabeFehler } from "../src/anzeige/quellenangabe.js";
import {
  neuerKlangplan, klangFinden, klangEinplanen, stimmeBeendet, klangdateien, klangkatalogFehler, feldWert,
  HOECHSTE_STIMMEN, HOECHSTER_VERZUG,
} from "../src/anzeige/klangplan.js";

// Alle Meldungsarten, die die Logik meldet: melden(spiel, "art", …) in src/
function meldungsartenImCode(ordner = "src") {
  const arten = new Set();
  for (const eintrag of readdirSync(ordner, { withFileTypes: true })) {
    const pfad = join(ordner, eintrag.name);
    if (eintrag.isDirectory()) for (const art of meldungsartenImCode(pfad)) arten.add(art);
    else if (pfad.endsWith(".js")) for (const [, art] of readFileSync(pfad, "utf8").matchAll(/melden\(spiel, "([a-z_]+)"/g)) arten.add(art);
  }
  return arten;
}

test("Klang: der Katalog ist gültig, jede Datei liegt in klang/, jedes Muster nennt eine Meldung der Logik", () => {
  const meldungsarten = [...meldungsartenImCode()];
  for (const code of ["de", "en"]) {
    const fehler = klangkatalogFehler(klangkatalog, {
      meldungsarten,
      quellenangabeFehler: (angabe) => quellenangabeFehler(angabe, { texte: texteJeSprache[code] }),
    });
    assert.deepEqual(fehler, [], code);
  }
  for (const datei of klangdateien(klangkatalog)) assert.ok(existsSync(join("klang", datei)), `klang/${datei} fehlt`);
});

test("Klang: Fehler im Katalog werden gemeldet", () => {
  const kaputt = {
    klaenge: { a: { dateien: ["A b.wav"], kanal: "musik", lautstaerke: 300, vorrang: 1.5, einsatz: -1 } },
    zuordnung: [{ bei: { art: "gibt_es_nicht" }, klang: "b" }, { bei: {}, klang: "a" }],
  };
  const fehler = klangkatalogFehler(kaputt, { meldungsarten: ["schaden"] }).join("\n");
  for (const teil of ["Datei \"A b.wav\"", "kanal \"musik\"", "lautstaerke", "vorrang", "einsatz", "quellenangabe fehlt", "Klang \"b\" fehlt", "Meldung \"gibt_es_nicht\"", "bei braucht art"]) {
    assert.ok(fehler.includes(teil), teil);
  }
});

// Kleiner Katalog für die Regeln des Plans
const klang = (einsatz, vorrang = 50, dateien = ["x.ogg"]) => ({ dateien, kanal: "effekte", lautstaerke: 100, vorrang, einsatz, quellenangabe: { art: "chd" } });
const katalog = {
  klaenge: { falle: klang(400), klapper: klang(300, 60), treffer: klang(200, 40, ["t-01.ogg", "t-02.ogg"]), leise: klang(100, 10) },
  zuordnung: [
    { bei: { art: "falle_ausgeloest" }, klang: "falle" },
    { bei: { art: "falle_ausgeloest", "was.typ": "klappergeschirr" }, klang: "klapper" },
    { bei: { art: "schaden" }, klang: "treffer" },
    { bei: { art: "verfehlt" }, klang: "leise" },
  ],
};
const falle = (typ, zeit = 0, werId = 1) => ({ art: "falle_ausgeloest", zeit, wer: { id: werId }, was: { id: 9, typ } });
const schaden = (zeit, quelleId) => ({ art: "schaden", zeit, quelle: { id: quelleId }, ziel: { id: 1 } });

test("Klang: das Muster mit den meisten passenden Feldern gewinnt, Punkte führen in Bezüge", () => {
  assert.equal(feldWert(falle("klappergeschirr"), "was.typ"), "klappergeschirr");
  assert.equal(feldWert({ art: "x" }, "was.typ"), undefined);
  assert.equal(klangFinden(katalog, falle("klappergeschirr")), "klapper");
  assert.equal(klangFinden(katalog, falle("saeureduese")), "falle");
  assert.equal(klangFinden(katalog, { art: "tod" }), null);
  assert.equal(klangEinplanen(neuerKlangplan(), katalog, { art: "tod", zeit: 0 }, 0), null, "ohne Klang kein Auftrag");
  const auftrag = klangEinplanen(neuerKlangplan(), klangkatalog, falle("klappergeschirr"), 0);
  assert.equal(auftrag.datei, "klappergeschirr.ogg", "der echte Katalog kennt das Klappergeschirr");
});

test("Klang: Takt nacheinander nach dem Einsatz, der Nachhall läuft weiter, zu weit Verspätetes entfällt", () => {
  const plan = neuerKlangplan();
  const erster = klangEinplanen(plan, katalog, falle("klappergeschirr", 0, 1), 1000);
  const zweiter = klangEinplanen(plan, katalog, schaden(10, 2), 1000);
  assert.equal(erster.start, 1000);
  assert.equal(zweiter.start, 1300, "startet nach dem Einsatz des ersten");
  assert.deepEqual(zweiter.ausblenden, [], "der Nachhall des ersten läuft weiter");
  assert.equal(plan.stimmen.length, 2);
  assert.equal(klangEinplanen(plan, katalog, schaden(20, 3), 2000).start, 2000, "nach einer Pause sofort");

  const voll = neuerKlangplan();
  let jetzt = 0, zaehler = 0;
  for (let i = 0; i < 20; i++) if (klangEinplanen(voll, katalog, schaden(i, 100 + i), jetzt)) zaehler++;
  assert.ok(voll.taktBis - jetzt <= HOECHSTER_VERZUG + 200, "der Takt läuft nicht ins Uferlose");
  assert.ok(zaehler < 20, "eine dichte Folge wird ausgedünnt");
});

test("Klang: derselbe Klang zur selben Spielzeit nur einmal, derselbe Urheber und Klang blenden aus", () => {
  const plan = neuerKlangplan();
  const erster = klangEinplanen(plan, katalog, schaden(5, 2), 0);
  assert.equal(klangEinplanen(plan, katalog, schaden(5, 3), 0), null, "Fläche: ein Treffer-Klang je Spielzeit");
  const zweiter = klangEinplanen(plan, katalog, schaden(6, 4), 0);
  assert.deepEqual(zweiter.ausblenden, [erster.stimmeId], "derselbe Klang blendet seinen Nachhall aus");
  const dritter = klangEinplanen(plan, katalog, { art: "verfehlt", zeit: 7, quelle: { id: 4 } }, 0);
  assert.deepEqual(dritter.ausblenden, [zweiter.stimmeId], "derselbe Urheber blendet aus");
  assert.deepEqual(plan.stimmen.map(({ id }) => id), [dritter.stimmeId]);
  stimmeBeendet(plan, dritter.stimmeId);
  assert.deepEqual(plan.stimmen, []);
});

test("Klang: bei zu vielen Stimmen weicht der kleinste Vorrang, eine schwächere neue entfällt", () => {
  const plan = neuerKlangplan();
  // volle Stimmen mit Vorrang 40 und 60, jeweils anderer Urheber und andere Spielzeit
  for (let i = 0; i < HOECHSTE_STIMMEN; i++) {
    plan.stimmen.push({ id: 100 + i, klang: `alt-${i}`, urheber: 200 + i, start: 0, vorrang: i === 3 ? 20 : 60, zeit: i });
  }
  const stark = klangEinplanen(plan, katalog, schaden(50, 7), 0);
  assert.deepEqual(stark.ausblenden, [103], "die Stimme mit Vorrang 20 weicht");
  assert.equal(plan.stimmen.length, HOECHSTE_STIMMEN);
  assert.equal(klangEinplanen(plan, katalog, { art: "verfehlt", zeit: 51, quelle: { id: 8 } }, 0), null, "Vorrang 10 kommt nicht hinein");
});

test("Klang: Varianten nach dem kosmetischen Zufall", () => {
  assert.equal(klangEinplanen(neuerKlangplan(), katalog, schaden(0, 2), 0, () => 0).datei, "t-01.ogg");
  assert.equal(klangEinplanen(neuerKlangplan(), katalog, schaden(0, 2), 0, () => 0.99).datei, "t-02.ogg");
});
