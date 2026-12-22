import { test } from "node:test";
import assert from "node:assert/strict";
import { streuwert, variantenTile, variantenPruefen } from "../src/anzeige/varianten.js";
import varianten from "../grafik/varianten.js";
import tileset from "../grafik/tileset.js";
import { pflichtgroessen } from "../src/anzeige/tilebilder.js";
import { rohdaten } from "../src/inhalt.js";

const probe = { boden: [{ tile: "boden", gewicht: 86 }, { tile: "moos", gewicht: 7 }, { tile: "riss", gewicht: 7 }] };

test("streuwert: fest nach Tiefe und Lage, ganze Zahl ohne Vorzeichen", () => {
  assert.equal(streuwert(3, 10, 20), streuwert(3, 10, 20));
  assert.notEqual(streuwert(3, 10, 20), streuwert(4, 10, 20));
  assert.notEqual(streuwert(3, 10, 20), streuwert(3, 20, 10));
  for (const [tiefe, x, y] of [[0, 0, 0], [null, 5, 5], [99, 200, 100]]) {
    const wert = streuwert(tiefe, x, y);
    assert.ok(Number.isInteger(wert) && wert >= 0 && wert < 2 ** 32);
  }
});

test("variantenTile: ohne Varianten das Gelände, sonst nach Gewicht gestreut", () => {
  assert.equal(variantenTile(probe, "wand", 1, 2, 3), "wand");
  assert.equal(variantenTile({}, "boden", 1, 2, 3), "boden");
  const anzahl = { boden: 0, moos: 0, riss: 0 };
  for (let y = 0; y < 100; y++) for (let x = 0; x < 100; x++) anzahl[variantenTile(probe, "boden", 2, x, y)]++;
  assert.ok(anzahl.boden > 8300 && anzahl.boden < 8900, `boden ${anzahl.boden}`);
  for (const tile of ["moos", "riss"]) assert.ok(anzahl[tile] > 550 && anzahl[tile] < 850, `${tile} ${anzahl[tile]}`);
});

test("variantenTile: Nachbarn streuen, keine Streifen", () => {
  const zeile = Array.from({ length: 200 }, (_, x) => variantenTile(probe, "boden", 1, x, 7));
  const spalte = Array.from({ length: 200 }, (_, y) => variantenTile(probe, "boden", 1, 7, y));
  for (const reihe of [zeile, spalte]) assert.ok(reihe.filter((tile) => tile !== "boden").length > 10);
});

test("variantenPruefen: Gelände, Tiles und Gewichte", () => {
  const kleinesTileset = { saetze: { 64: { boden: {}, moos: {} } } };
  const fehler = variantenPruefen({
    boden: [{ tile: "boden", gewicht: 9 }, { tile: "moos", gewicht: 0 }, { tile: "riss", gewicht: 1.5 }],
    sumpf: [],
  }, kleinesTileset, { gelaende: { boden: {} } });
  assert.deepEqual(fehler, [
    'varianten.boden: Gewicht von "moos" ist keine ganze Zahl über 0',
    'varianten.boden: "riss" ist kein Tile',
    'varianten.boden: Gewicht von "riss" ist keine ganze Zahl über 0',
    "varianten.sumpf: kein Gelände",
    "varianten.sumpf: leer",
  ]);
});

test("grafik/varianten.js passt zu Tileset und Gelände, jedes Tile in jedem Satz", () => {
  assert.deepEqual(variantenPruefen(varianten, tileset, rohdaten), []);
  for (const satzGroesse of pflichtgroessen(tileset)) {
    const satz = tileset.saetze[satzGroesse];
    for (const liste of Object.values(varianten)) for (const { tile } of liste) assert.ok(satz[tile], `${tile} fehlt im Satz ${satzGroesse}`);
  }
});
