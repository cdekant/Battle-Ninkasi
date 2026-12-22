import { test } from "node:test";
import assert from "node:assert/strict";
import { passendeSaetze, pflichtgroessen, tilebilderErstellen, pixelZuRgba, tilesetPruefen, tileQuellenangabe } from "../src/anzeige/tilebilder.js";
import tileset from "../grafik/tileset.js";
import posen from "../grafik/posen.js";
import { posenPruefen } from "../src/anzeige/posen.js";
import { variantenPruefen } from "../src/anzeige/varianten.js";
import schichten from "../grafik/schichten.js";
import varianten from "../grafik/varianten.js";
import { rohdaten, texte as texteJeSprache } from "../src/inhalt.js";
const zeichensatz = rohdaten.zeichen; // Grundgerüst und Probeinhalt

const palette = {
  durchsichtig: ".",
  farben: [
    { zeichen: "0", rampe: "schwarz", stufe: 0, hex: "#000000" },
    { zeichen: "a", rampe: "probe", stufe: 0, hex: "#102030" },
  ],
};

test("passendeSaetze: nur ganzzahlige Vielfache, der größte Satz zuerst", () => {
  assert.deepEqual(passendeSaetze([64], 64), [64]);
  assert.deepEqual(passendeSaetze([64], 128), [64]);
  assert.deepEqual(passendeSaetze([64], 32), []);
  assert.deepEqual(passendeSaetze([64], 48), []);
  assert.deepEqual(passendeSaetze([16, 32, 64], 64), [64, 32, 16]);
  assert.deepEqual(passendeSaetze([16, 32, 64], 48), [16]);
  assert.deepEqual(passendeSaetze([16, 48], 96), [48, 16]);
});

test("Detailsatz 128: darf Lücken haben, die Vorlage 64 nicht; je Tile gilt das größte passende Bild", () => {
  const tile = (groesse) => ({ groesse, pixel: Array(groesse).fill("a".repeat(groesse)) });
  const probe = {
    palette, quellenangabe: { vorgabe: { art: "chd" } },
    saetze: { 32: { held: tile(32), boden: tile(32) }, 64: { held: tile(64), boden: tile(64) }, 128: { held: tile(128) } },
  };
  assert.deepEqual(tilesetPruefen(probe), []);
  assert.deepEqual(pflichtgroessen(probe), [64, 32]);
  assert.deepEqual(posenPruefen({ boden: { bilder: { 1: "boden" }, folgen: { vorgabe: [1] } } }, probe, []), []);
  assert.deepEqual(variantenPruefen({ boden: [{ tile: "boden", gewicht: 1 }] }, probe, { gelaende: { boden: {} } }), []);
  const ohneVorlage = { ...probe, saetze: { ...probe.saetze, 128: { neu: tile(128) } } };
  assert.deepEqual(tilesetPruefen(ohneVorlage), ["tiles/128/neu: fehlt im Satz 64"]);

  // tilebilderErstellen braucht nur ein Canvas, das seine Größe behält
  const vorher = { document: globalThis.document, ImageData: globalThis.ImageData };
  globalThis.document = { createElement: () => ({ getContext: () => ({ putImageData() {} }) }) };
  globalThis.ImageData = class {};
  try {
    const bilder = tilebilderErstellen(probe);
    assert.equal(bilder.bild("held", 128).width, 128);
    assert.equal(bilder.bild("boden", 128).width, 64, "fehlt im Detailsatz, also die Vorlage");
    assert.equal(bilder.bild("held", 64).width, 64);
  } finally {
    Object.assign(globalThis, vorher);
  }
});

test("pixelZuRgba: Farben aus der Palette, durchsichtige Pixel bleiben leer", () => {
  const rgba = pixelZuRgba({ groesse: 2, pixel: ["a.", "0a"] }, palette);
  assert.deepEqual([...rgba], [
    0x10, 0x20, 0x30, 255, 0, 0, 0, 0,
    0, 0, 0, 255, 0x10, 0x20, 0x30, 255,
  ]);
});

test("tilesetPruefen meldet falsche Größe, falsche Zeilen und unbekannte Zeichen", () => {
  const fehler = tilesetPruefen({
    palette,
    quellenangabe: { vorgabe: { art: "chd" } },
    saetze: { 2: { gut: { groesse: 2, pixel: ["a.", "0a"] }, schlecht: { groesse: 2, pixel: ["aX", "0"] } }, 4: { klein: { groesse: 2, pixel: ["..", ".."] } } },
  });
  assert.deepEqual(fehler, [
    'tiles/2/schlecht: Zeile 0 enthält unbekanntes Zeichen "X"',
    "tiles/2/schlecht: Zeile 1 hat 1 statt 2 Zeichen",
    "tiles/4/klein: groesse 2 passt nicht zum Satz 4",
  ]);
});

test("tilesetPruefen meldet Signalrampen ohne Farbe in der Palette", () => {
  const fehler = tilesetPruefen({ palette: { ...palette, signalRampen: ["probe", "gibtsnicht"] }, quellenangabe: { vorgabe: { art: "chd" } }, saetze: {} });
  assert.deepEqual(fehler, ['palette: Signalrampe "gibtsnicht" hat keine Farbe']);
});

test("Quellenangabe der Tiles: Tile vor Satz vor Vorgabe; fehlende und fehlerhafte Angaben werden gemeldet", () => {
  const tile = { groesse: 2, pixel: ["a.", "0a"] };
  const claude = { art: "generiert", beteiligt: [{ wer: "Claude" }] };
  const satz = { art: "chd" };
  const eigen = { art: "frei", nach: "dem Burney-Relief", beteiligt: [{ wer: "Claude" }] };
  const probe = { palette, quellenangabe: { vorgabe: claude, saetze: { 4: satz } }, saetze: { 2: { tile, mitAngabe: { ...tile, quellenangabe: eigen } }, 4: { tile: { ...tile, groesse: 4, pixel: ["a...", "....", "....", "...."] } } } };
  assert.deepEqual(tileQuellenangabe(probe, 2, "tile"), claude, "Vorgabe");
  assert.deepEqual(tileQuellenangabe(probe, 4, "tile"), satz, "Satz vor Vorgabe");
  assert.deepEqual(tileQuellenangabe(probe, 2, "mitAngabe"), eigen, "Tile vor allem");
  assert.equal(tileQuellenangabe(probe, 2, "fehlt"), null);
  assert.deepEqual(tilesetPruefen(probe), []);
  const ohne = tilesetPruefen({ palette, saetze: { 2: { tile } } });
  assert.deepEqual(ohne, ["tiles/2/tile: ohne Quellenangabe"]);
  const kaputt = tilesetPruefen({ palette, quellenangabe: { vorgabe: { art: "generiert" } }, saetze: { 2: { tile: { ...tile, quellenangabe: { art: "eigen" } } } } });
  assert.equal(kaputt.length, 2);
  assert.equal(kaputt[0], "quellenangabe.vorgabe: generiert ohne beteiligt");
  assert.match(kaputt[1], /^tiles\/2\/tile: art "eigen" ist keine/);
});

test("das Tileset in grafik/ ist fehlerfrei, jedes Tile mit Quellenangabe", () => {
  assert.deepEqual(tilesetPruefen(tileset, { texte: texteJeSprache.de }), []);
  assert.deepEqual(tilesetPruefen(tileset, { texte: texteJeSprache.en }), []);
});

// Bilder einer Pose (grafik/posen.js) haben kein eigenes Zeichen, ihr Ersatz ist das Zeichen ihres Aussehens;
// Schichten (grafik/schichten.js) liegen nur über einem Tile und brauchen keinen Ersatz; Varianten (grafik/varianten.js)
// haben das Zeichen ihres Geländes
test("jedes Tile hat einen Eintrag in den Zeichen als Ersatz", () => {
  const zeichenNamen = new Set([
    ...Object.keys(zeichensatz.gelaende), ...Object.keys(zeichensatz.wesen), ...Object.keys(zeichensatz.gegenstaende),
    ...Object.keys(zeichensatz.fallen ?? {}),
  ]);
  for (const [aussehen, pose] of Object.entries(posen)) {
    if (zeichenNamen.has(aussehen)) for (const tile of Object.values(pose.bilder)) zeichenNamen.add(tile);
  }
  for (const jeTraeger of Object.values(schichten.stuecke)) {
    for (const bilder of Object.values(jeTraeger)) for (const tile of Object.values(bilder)) zeichenNamen.add(tile);
  }
  for (const [gelaende, liste] of Object.entries(varianten)) if (zeichenNamen.has(gelaende)) for (const { tile } of liste) zeichenNamen.add(tile);
  for (const satz of Object.values(tileset.saetze)) {
    for (const name of Object.keys(satz)) assert.ok(zeichenNamen.has(name), `${name} fehlt in den Zeichen`);
  }
});
