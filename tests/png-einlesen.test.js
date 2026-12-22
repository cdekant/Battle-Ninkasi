import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import { tileAusBild, tileKommentar, tilenameGueltig, quellenangabeEingelesen, MARKE_NACHARBEIT } from "../werkzeuge/png-einlesen.js";
import { bildAusTile, pngDateienSchreiben } from "../werkzeuge/png-ausgeben.js";
import { pngLesen, pngSchreiben } from "../werkzeuge/png.js";
import palette from "../grafik/palette.js";

const probePalette = {
  durchsichtig: ".",
  farben: [
    { zeichen: "0", rampe: "schwarz", stufe: 0, hex: "#000000" },
    { zeichen: "a", rampe: "bier", stufe: 1, hex: "#c97c1a" },
    { zeichen: "b", rampe: "bier", stufe: 2, hex: "#f0b84a" },
  ],
};

// Tile 16x16: erste Zeile mit allen Zeichen, sonst durchsichtig
const PROBETILE = ["0ab" + ".".repeat(13), ...Array(15).fill(".".repeat(16))];

function pixelSetzen(bild, x, y, werte) {
  bild.rgba.set(werte, (y * bild.breite + x) * 4);
  return bild;
}

test("tileAusBild: Palettenfarben werden zu ihren Zeichen, Deckkraft 0 wird durchsichtig", () => {
  assert.deepEqual(tileAusBild(bildAusTile(PROBETILE, probePalette), probePalette), { zeilen: PROBETILE, fehler: [] });
});

test("tileAusBild: fremde Farbe ist ein Fehler mit der nächsten Palettenfarbe als Hinweis", () => {
  const bild = pixelSetzen(bildAusTile(PROBETILE, probePalette), 4, 2, [200, 120, 30, 255]);
  assert.deepEqual(tileAusBild(bild, probePalette).fehler, ["Pixel 4,2: #c8781e gehört nicht zur Palette, am nächsten a (bier 1, #c97c1a)"]);
});

test("tileAusBild: Teildeckung ist ein Fehler, ab dem elften Pixel wird nur gezählt", () => {
  const bild = bildAusTile(PROBETILE, probePalette);
  assert.match(tileAusBild(pixelSetzen(structuredClone(bild), 1, 0, [201, 124, 26, 128]), probePalette).fehler[0], /^Pixel 1,0: Deckkraft 128/);
  for (let x = 0; x < 12; x++) pixelSetzen(bild, x, 5, [1, 2, 3, 255]);
  const { fehler } = tileAusBild(bild, probePalette);
  assert.equal(fehler.length, 11);
  assert.equal(fehler.at(-1), "und 2 weitere Pixel");
});

test("tileAusBild: nur quadratische Bilder in den Größen der Sätze", () => {
  for (const [breite, hoehe] of [[20, 20], [64, 48]]) {
    const bild = { breite, hoehe, rgba: new Uint8Array(breite * hoehe * 4) };
    assert.match(tileAusBild(bild, probePalette).fehler[0], new RegExp(`^Bild ist ${breite}x${hoehe} px`));
  }
});

test("tileAusBild: der Detailsatz 128 ist erlaubt", () => {
  const pixel = Array(128).fill("a".repeat(128));
  assert.deepEqual(tileAusBild(bildAusTile(pixel, probePalette), probePalette), { zeilen: pixel, fehler: [] });
});

test("tileKommentar: Platzhalter für neue Tiles, vorhandener bleibt, kleine Sätze tragen die Marke genau einmal", () => {
  assert.equal(tileKommentar(null, "braukessel", 64), "braukessel 64 px: von Hand gezeichnet, Beschreibung nachtragen");
  assert.equal(tileKommentar("Bier: Glaskrug", "bier", 64), "Bier: Glaskrug");
  assert.equal(tileKommentar("Bier: Glaskrug", "bier", 128), "Bier: Glaskrug", "der Detailsatz ist keine Nacharbeit");
  assert.equal(tileKommentar("bier 16 px: abgeleitet", "bier", 16), `bier 16 px: abgeleitet, ${MARKE_NACHARBEIT}`);
  assert.equal(tileKommentar(`augen getrennt, ${MARKE_NACHARBEIT}`, "essigbakterium", 32), `augen getrennt, ${MARKE_NACHARBEIT}`);
});

test("tilenameGueltig: klein, Wörter mit Bindestrich, ohne Endung", () => {
  for (const name of ["bier", "braukessel", "treppe-hinab", "tuer2"]) assert.ok(tilenameGueltig(name), name);
  for (const name of ["Bier", "bier.js", "treppe_hinab", "-tuer", "treppe--hinab", ""]) assert.ok(!tilenameGueltig(name), name);
});

test("bildAusTile: unbekanntes Zeichen und ungleich lange Zeilen sind Fehler", () => {
  assert.throws(() => bildAusTile(["0x"], probePalette), /Zeichen "x" fehlt/);
  assert.throws(() => bildAusTile(["00", "0"], probePalette), /Zeile 1/);
});

test("Alle Tiles aller Sätze überstehen den Weg über PNG unverändert", async () => {
  const tilesOrdner = fileURLToPath(new URL("../grafik/tiles/", import.meta.url));
  let anzahl = 0;
  for (const satz of readdirSync(tilesOrdner)) {
    for (const datei of readdirSync(path.join(tilesOrdner, satz)).filter((name) => name.endsWith(".js"))) {
      const tile = (await import(pathToFileURL(path.join(tilesOrdner, satz, datei)))).default;
      const bild = pngLesen(pngSchreiben(bildAusTile(tile.pixel, palette)));
      assert.deepEqual(tileAusBild(bild, palette), { zeilen: tile.pixel, fehler: [] }, `${satz}/${datei}`);
      anzahl++;
    }
  }
  assert.ok(anzahl >= 4);
});

test("pngDateienSchreiben: ein vorhandenes Bild bleibt ohne ueberschreiben unberührt", () => {
  const ordner = mkdtempSync(path.join(tmpdir(), "png-ausgeben-"));
  try {
    writeFileSync(path.join(ordner, "alt.png"), "bemalt");
    const tiles = { alt: PROBETILE, neu: PROBETILE };
    assert.deepEqual(pngDateienSchreiben(tiles, ordner, probePalette), { geschrieben: ["neu"], uebersprungen: ["alt"] });
    assert.equal(readFileSync(path.join(ordner, "alt.png"), "utf8"), "bemalt");
    assert.deepEqual(pngDateienSchreiben(tiles, ordner, probePalette, { ueberschreiben: true }), { geschrieben: ["alt", "neu"], uebersprungen: [] });
    assert.deepEqual(tileAusBild(pngLesen(readFileSync(path.join(ordner, "alt.png"))), probePalette).zeilen, PROBETILE);
  } finally {
    rmSync(ordner, { recursive: true, force: true });
  }
});

test("quellenangabeEingelesen: ohne Kürzel eigene, mit Kürzel die einer anderen Person", () => {
  assert.deepEqual(quellenangabeEingelesen(), { art: "chd" });
  assert.deepEqual(quellenangabeEingelesen("dpd"), { art: "von", wer: "dpd" });
});
