// Gibt die Palette der Tiles (grafik/palette.js) als GIMP-Palette (.gpl) aus, zum Malen in Pixelorama und anderen Programmen.
// Aufruf: node werkzeuge/palette-exportieren.js [Zieldatei]
//   ohne Zieldatei nach werkzeuge/pixelorama/battle-ninkasi.gpl (nicht im Repo, siehe docs/Tileset.md, Werkzeuge)
// Die Farben stehen in der Reihenfolge der Palette und heißen "Zeichen Rampe Stufe", damit das Zeichen der Datendatei
// beim Malen sichtbar ist; Durchsichtig ist keine Farbe der .gpl und wird im Malprogramm radiert.
// Bricht ab, wenn zwei Zeichen denselben Hexwert tragen, denn aus einem Bild ließe sich das Zeichen dann nicht mehr bestimmen.

import { writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import palette from "../grafik/palette.js";
import { hexZuRgb } from "./tiles-ableiten.js";

export const PALETTENNAME = "Battle Ninkasi";
const SPALTEN = 8; // Breite der Palettenansicht im Malprogramm

// Hexwerte, die mehr als ein Zeichen tragen, als { hex, zeichen: [...] }; leer, wenn jede Farbe eindeutig ist
export function doppelteFarben(palettenDaten) {
  const zeichenNachHex = new Map();
  for (const farbe of palettenDaten.farben) {
    const hex = farbe.hex.toLowerCase();
    zeichenNachHex.set(hex, [...(zeichenNachHex.get(hex) ?? []), farbe.zeichen]);
  }
  return [...zeichenNachHex].filter(([, zeichen]) => zeichen.length > 1).map(([hex, zeichen]) => ({ hex, zeichen }));
}

export function paletteAlsGpl(palettenDaten) {
  const zeilen = ["GIMP Palette", `Name: ${PALETTENNAME}`, `Columns: ${SPALTEN}`, "#"];
  for (const farbe of palettenDaten.farben) {
    const rgb = hexZuRgb(farbe.hex).map((wert) => String(wert).padStart(3, " "));
    zeilen.push(`${rgb.join(" ")}\t${farbe.zeichen} ${farbe.rampe} ${farbe.stufe}`);
  }
  return zeilen.join("\n") + "\n";
}

function hauptprogramm() {
  const doppelte = doppelteFarben(palette);
  if (doppelte.length > 0) {
    for (const { hex, zeichen } of doppelte) console.error(`Hexwert ${hex} doppelt: ${zeichen.join(", ")}`);
    process.exit(1);
  }
  const zielDatei = process.argv[2]
    ? path.resolve(process.argv[2])
    : fileURLToPath(new URL("./pixelorama/battle-ninkasi.gpl", import.meta.url));
  mkdirSync(path.dirname(zielDatei), { recursive: true });
  writeFileSync(zielDatei, paletteAlsGpl(palette));
  console.log(`${palette.farben.length} Farben nach ${zielDatei}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) hauptprogramm();
