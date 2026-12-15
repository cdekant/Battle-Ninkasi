// Mitwirkende: Abschnitte aus Impressum, Rollen, Vorbildern, Titelbildern, Tiles, Klängen, Korpustexten, Literatur und
// Bibliotheken; Tiles nach gleicher Quellenangabe gruppiert; Abschnitte ohne Daten fallen weg; Fenster aus dem Titel
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { rohdaten, texte as texteJeSprache } from "../src/inhalt.js";
import grammatikDe from "../sprache/de/grammatik.js";
import korpuslisteDe from "../sprache/de/korpus/index.js";
import tileset from "../grafik/tileset.js";
import klangkatalog from "../klang/klaenge.js";
import { datenLaden } from "../src/kern/spiel.js";
import { korpustextZerlegen } from "../src/anzeige/korpus.js";
import { erstelleTexte } from "../src/anzeige/texte.js";
import { erstelleGrammatik } from "../src/anzeige/grammatik.js";
import { quellenangabeFehler } from "../src/anzeige/quellenangabe.js";
import { mitwirkendeSammeln, IMPRESSUM, ROLLEN, BIBLIOTHEKEN } from "../src/anzeige/mitwirkende.js";
import { fensterHtml } from "../src/anzeige/fenster.js";
import "../src/anzeige/titel.js";
import { fensterOeffnen, fensterTaste } from "../src/eingabe/fenster.js";
import { titelOeffnen, titelEintraege } from "../src/eingabe/titel.js";
import "../src/eingabe/mitwirkende.js";

const grammatik = erstelleGrammatik(grammatikDe);
const texte = erstelleTexte(texteJeSprache.de, grammatik);
const daten = datenLaden(rohdaten, { texte: texteJeSprache.de, nomenPruefen: grammatik.pruefen });
const literatur = JSON.parse(readFileSync("sprache/literatur.json", "utf8"));
const korpustexte = korpuslisteDe.map((name) => korpustextZerlegen(name, readFileSync(`sprache/de/korpus/${name}`, "utf8")));

test("Mitwirkende: alle Abschnitte in fester Folge, Rollen und Bibliotheken gültig", () => {
  const abschnitte = mitwirkendeSammeln(texte, { daten, tileset, korpustexte, literatur });
  assert.deepEqual(abschnitte.map(({ abschnitt }) => abschnitt), ["impressum", "spiel", "vorbilder", "titelbilder", "tiles", "texte", "literatur", "bibliotheken"]);
  for (const { abschnitt } of abschnitte) assert.ok(texteJeSprache.en[`mitwirkende.abschnitt.${abschnitt}`], `en: ${abschnitt}`);
  const zeilen = (name) => abschnitte.find(({ abschnitt }) => abschnitt === name).zeilen;
  assert.deepEqual(zeilen("impressum"), [{ was: IMPRESSUM.name, link: IMPRESSUM.repo }]);
  assert.deepEqual(zeilen("spiel").map(({ text }) => text), ["chd", "chd · mit KI: Claude (Ausarbeitung)", "mit KI erstellt: Claude"]);
  for (const { rolle, quellenangabe } of ROLLEN) {
    for (const code of ["de", "en"]) {
      assert.ok(texteJeSprache[code][`mitwirkende.rolle.${rolle}`], `${code}: ${rolle}`);
      assert.deepEqual(quellenangabeFehler(quellenangabe, { texte: texteJeSprache[code] }), [], `${code}: ${rolle}`);
    }
  }
  assert.equal(zeilen("texte").length, korpuslisteDe.length, "jeder Korpustext");
  assert.equal(zeilen("literatur").length, literatur.length, "das ganze Verzeichnis");
  assert.ok(existsSync("lib/rot/LICENSE.txt") && BIBLIOTHEKEN.some(({ name }) => name === "rot.js"));
});

test("Mitwirkende: Tiles nach Quellenangabe gruppiert, mit Namen aus den Texten; abweichende Sätze einzeln", () => {
  const gleich = mitwirkendeSammeln(texte, { daten, tileset }).find(({ abschnitt }) => abschnitt === "tiles").zeilen;
  // die anderen in der Reihenfolge ihres ersten Tiles im Tileset
  assert.deepEqual(gleich.slice(0, 2).map(({ text }) => text), ["mit KI erstellt: Claude", "chd"], "Tiles von Claude, dann eigene, dann von anderen");
  assert.deepEqual(gleich.slice(2).map(({ text }) => text).sort(), ["dpd", "mad"]);
  const von = (wer) => gleich.find(({ text }) => text === wer).was;
  assert.match(gleich[0].was, /Bier/);
  assert.match(gleich[0].was, /Wand/);
  assert.match(von("chd"), /Klappergeschirr/, "Name einer Falle aus den Texten");
  assert.match(von("chd"), /Ninkasi/);
  assert.doesNotMatch(von("chd"), /ninkasi_2|Ninkasi.*Ninkasi/, "Bilder der Pose einmal unter dem Aussehen");
  assert.match(von("dpd"), /Schaummonster/, "Name eines Wesens aus den Texten");
  assert.match(von("dpd"), /Schwanzmonster/);
  assert.match(von("mad"), /Schleimmonster/);
  const tile = { groesse: 2, pixel: ["..", ".."] };
  const gemischt = {
    palette: tileset.palette,
    quellenangabe: { vorgabe: { art: "generiert", beteiligt: [{ wer: "Claude" }] } },
    saetze: { 4: { bier: tile, unbekannt: tile }, 2: { bier: { ...tile, quellenangabe: { art: "chd" } }, unbekannt: tile } },
  };
  const zeilen = mitwirkendeSammeln(texte, { daten, tileset: gemischt }).find(({ abschnitt }) => abschnitt === "tiles").zeilen;
  assert.deepEqual(zeilen, [{ was: "Bier (4 px), unbekannt", text: "mit KI erstellt: Claude" }, { was: "Bier (2 px)", text: "chd" }]);
});

test("Mitwirkende: Klänge mit Namen aus den Texten und wer sie gespielt hat, nach den Tiles", () => {
  const abschnitte = mitwirkendeSammeln(texte, { daten, tileset, klangkatalog });
  const namen = abschnitte.map(({ abschnitt }) => abschnitt);
  assert.equal(namen.indexOf("klaenge"), namen.indexOf("tiles") + 1);
  const zeilen = abschnitte.find(({ abschnitt }) => abschnitt === "klaenge").zeilen;
  assert.deepEqual(zeilen.find(({ was }) => was === "Klappergeschirr"), { was: "Klappergeschirr", text: "chd · gespielt von dpd (Horn)" });
});

test("Mitwirkende: ohne Tiles, Klänge, Korpus und Literatur fallen nur diese Abschnitte weg", () => {
  const abschnitte = mitwirkendeSammeln(texte, {});
  assert.deepEqual(abschnitte.map(({ abschnitt }) => abschnitt), ["impressum", "spiel", "vorbilder", "titelbilder", "bibliotheken"]);
});

test("Mitwirkende: Fenster aus dem Titel, mit Esc zu; Anzeige mit Link zum Repo", () => {
  assert.ok(titelEintraege([null, null, null]).includes("mitwirkende"));
  const stelle = titelEintraege([null, null, null]).indexOf("mitwirkende");
  const taste = { code: `Key${String.fromCharCode(65 + stelle)}`, zeichen: String.fromCharCode(97 + stelle) };
  const { stapel } = fensterTaste(fensterOeffnen([], "titel", titelOeffnen()), taste, { plaetze: [null, null, null] });
  assert.deepEqual(stapel.map(({ art }) => art), ["titel", "mitwirkende"]);
  const html = fensterHtml({ texte, daten, tileset, korpustexte, literatur }, stapel);
  assert.match(html, /Mitwirkende/);
  assert.match(html, new RegExp(`href="${IMPRESSUM.repo}"`));
  assert.deepEqual(fensterTaste(stapel, { code: "Escape" }, {}).stapel.map(({ art }) => art), ["titel"]);
});
