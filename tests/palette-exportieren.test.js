import { test } from "node:test";
import assert from "node:assert/strict";
import { paletteAlsGpl, doppelteFarben, PALETTENNAME } from "../werkzeuge/palette-exportieren.js";
import { hexZuRgb } from "../werkzeuge/tiles-ableiten.js";
import palette from "../grafik/palette.js";

const probePalette = {
  durchsichtig: ".",
  farben: [
    { zeichen: "0", rampe: "schwarz", stufe: 0, hex: "#100a0a" },
    { zeichen: "a", rampe: "bier", stufe: 1, hex: "#FF8000" },
  ],
};

test("hexZuRgb: zerlegt einen Hexwert in Rot, Grün und Blau", () => {
  assert.deepEqual(hexZuRgb("#100a0a"), [16, 10, 10]);
  assert.deepEqual(hexZuRgb("#FF8000"), [255, 128, 0]);
});

test("paletteAlsGpl: Kopf der GIMP-Palette, je Farbe eine Zeile mit RGB und Zeichen Rampe Stufe", () => {
  assert.equal(
    paletteAlsGpl(probePalette),
    `GIMP Palette\nName: ${PALETTENNAME}\nColumns: 8\n#\n 16  10  10\t0 schwarz 0\n255 128   0\ta bier 1\n`,
  );
});

test("paletteAlsGpl: die echte Palette ergibt eine Zeile je Farbe in ihrer Reihenfolge", () => {
  const farbzeilen = paletteAlsGpl(palette).trimEnd().split("\n").slice(4);
  assert.equal(farbzeilen.length, palette.farben.length);
  farbzeilen.forEach((zeile, i) => {
    const farbe = palette.farben[i];
    const [rgb, name] = zeile.split("\t");
    assert.deepEqual(rgb.trim().split(/\s+/).map(Number), hexZuRgb(farbe.hex));
    assert.equal(name, `${farbe.zeichen} ${farbe.rampe} ${farbe.stufe}`);
  });
});

test("doppelteFarben: findet Hexwerte mehrerer Zeichen, auch bei anderer Schreibweise", () => {
  const doppelt = { farben: [...probePalette.farben, { zeichen: "b", rampe: "bier", stufe: 2, hex: "#ff8000" }] };
  assert.deepEqual(doppelteFarben(probePalette), []);
  assert.deepEqual(doppelteFarben(doppelt), [{ hex: "#ff8000", zeichen: ["a", "b"] }]);
});

test("doppelteFarben: in der echten Palette trägt jeder Hexwert genau ein Zeichen", () => {
  assert.deepEqual(doppelteFarben(palette), []);
});
