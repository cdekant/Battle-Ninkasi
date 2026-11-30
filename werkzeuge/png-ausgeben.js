// Gibt Tiles als PNG aus, zum Nacharbeiten in Pixelorama und anderen Malprogrammen.
// Aufruf: node werkzeuge/png-ausgeben.js [--satz 64] [--ueberschreiben] [tilename ...]
//   ohne --satz der Satz 64 px, ohne Tilenamen alle Tiles des Satzes
//   ohne --ueberschreiben bleibt ein vorhandenes PNG unberührt (es könnte schon bemalt sein)
//   Ziel ist werkzeuge/pixelorama/bilder/<Größe>/<tilename>.png (nicht im Repo, siehe docs/Tileset.md, Werkzeuge)
// Jedes Zeichen wird zu seiner Palettenfarbe mit voller Deckkraft, Durchsichtig zu Deckkraft 0;
// png-einlesen.js liest das Bild unverändert zurück.

import { readdirSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import palette from "../grafik/palette.js";
import { pngSchreiben } from "./png.js";
import { hexZuRgb } from "./tiles-ableiten.js";

// Pixelmatrix (Zeilen aus Zeichen) zu einem Bild { breite, hoehe, rgba }
export function bildAusTile(pixel, palettenDaten) {
  const rgbNachZeichen = new Map(palettenDaten.farben.map((farbe) => [farbe.zeichen, hexZuRgb(farbe.hex)]));
  const hoehe = pixel.length, breite = pixel[0]?.length ?? 0;
  const rgba = new Uint8Array(breite * hoehe * 4);
  pixel.forEach((zeile, y) => {
    if (zeile.length !== breite) throw new Error(`Zeile ${y} ist ${zeile.length} statt ${breite} Pixel breit`);
    [...zeile].forEach((zeichen, x) => {
      if (zeichen === palettenDaten.durchsichtig) return; // bleibt 0, 0, 0, Deckkraft 0
      const rgb = rgbNachZeichen.get(zeichen);
      if (!rgb) throw new Error(`Pixel ${x},${y}: Zeichen "${zeichen}" fehlt in der Palette`);
      rgba.set([...rgb, 255], (y * breite + x) * 4);
    });
  });
  return { breite, hoehe, rgba };
}

// Schreibt { name: pixel } als <name>.png in zielOrdner; vorhandene Bilder nur mit ueberschreiben
export function pngDateienSchreiben(tilesNachName, zielOrdner, palettenDaten, { ueberschreiben = false } = {}) {
  const geschrieben = [], uebersprungen = [];
  mkdirSync(zielOrdner, { recursive: true });
  for (const [name, pixel] of Object.entries(tilesNachName)) {
    const zielDatei = path.join(zielOrdner, `${name}.png`);
    if (existsSync(zielDatei) && !ueberschreiben) {
      uebersprungen.push(name);
      continue;
    }
    writeFileSync(zielDatei, pngSchreiben(bildAusTile(pixel, palettenDaten)));
    geschrieben.push(name);
  }
  return { geschrieben, uebersprungen };
}

async function hauptprogramm() {
  const argumente = process.argv.slice(2);
  const ueberschreiben = argumente.includes("--ueberschreiben");
  const satzStelle = argumente.indexOf("--satz");
  const satz = satzStelle >= 0 ? argumente[satzStelle + 1] : "64";
  const gewuenschteNamen = argumente.filter((argument, i) => !argument.startsWith("--") && (satzStelle < 0 || i !== satzStelle + 1));
  const quellOrdner = fileURLToPath(new URL(`../grafik/tiles/${satz}/`, import.meta.url));
  if (!existsSync(quellOrdner)) {
    console.error(`Satz ${satz} gibt es nicht in grafik/tiles/`);
    process.exit(1);
  }
  const vorhandeneNamen = readdirSync(quellOrdner).filter((datei) => datei.endsWith(".js")).map((datei) => datei.replace(/\.js$/, ""));
  const fehlende = gewuenschteNamen.filter((name) => !vorhandeneNamen.includes(name));
  if (fehlende.length > 0) {
    console.error(`im Satz ${satz} fehlt: ${fehlende.join(", ")}`);
    process.exit(1);
  }
  const tilesNachName = {};
  for (const name of gewuenschteNamen.length > 0 ? gewuenschteNamen : vorhandeneNamen) {
    tilesNachName[name] = (await import(pathToFileURL(path.join(quellOrdner, `${name}.js`)))).default.pixel;
  }
  const zielOrdner = fileURLToPath(new URL(`./pixelorama/bilder/${satz}/`, import.meta.url));
  const { geschrieben, uebersprungen } = pngDateienSchreiben(tilesNachName, zielOrdner, palette, { ueberschreiben });
  for (const name of geschrieben) console.log(`geschrieben: werkzeuge/pixelorama/bilder/${satz}/${name}.png`);
  for (const name of uebersprungen) console.log(`übersprungen (vorhanden): werkzeuge/pixelorama/bilder/${satz}/${name}.png`);
  if (uebersprungen.length > 0) console.log("  vorhandene Bilder mit --ueberschreiben ersetzen (Bemaltes geht verloren)");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await hauptprogramm();
