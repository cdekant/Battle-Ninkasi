// Liest ein gemaltes PNG als Tile ein und schreibt die Datendatei nach grafik/tiles/<Größe>/<tilename>.js.
// Aufruf: node werkzeuge/png-einlesen.js <bild.png> <tilename> [--ueberschreiben] [--von <kürzel>]
//   die Kantenlänge des Bildes bestimmt den Satz (128, 64, 48, 32 oder 16 px), das Bild muss quadratisch sein
//   ohne --ueberschreiben bleibt eine vorhandene Datei unberührt
// Je Pixel: Deckkraft 0 wird durchsichtig, Deckkraft 255 das Zeichen der Palettenfarbe mit genau diesem RGB-Wert.
// Teildeckung und Farben außerhalb der Palette sind Fehler (mit der nächsten Palettenfarbe als Hinweis), nichts wird geraten.
// Das Tile bekommt die Quellenangabe { art: "chd" }, mit --von <kürzel> die einer anderen Person { art: "von", wer },
// auch beim Überschreiben; der Kopfkommentar einer vorhandenen
// Datei bleibt, Tiles der kleinen Sätze tragen darin "nicht überschreiben" (Handnacharbeit, siehe docs/Tileset.md, Werkzeuge).

import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import palette from "../grafik/palette.js";
import { VORLAGENSATZ } from "../src/anzeige/tilebilder.js";
import { pngLesen } from "./png.js";
import { hexZuRgb, farbabstand, tileDateiText } from "./tiles-ableiten.js";

export const SATZGROESSEN = [128, 64, 48, 32, 16];
export const QUELLENANGABE_EIGEN = { art: "chd" };

// Quellenangabe des eingelesenen Tiles: eigene oder mit Kürzel die einer anderen Person (src/anzeige/quellenangabe.js)
export function quellenangabeEingelesen(kuerzel = null) {
  return kuerzel ? { art: "von", wer: kuerzel } : QUELLENANGABE_EIGEN;
}
export const MARKE_NACHARBEIT = "nicht überschreiben";
const HOECHSTE_FEHLERZAHL = 10; // mehr Pixelfehler werden nur gezählt

// Dateiname des Tiles ohne Endung: klein, Ziffern erlaubt, Wörter mit Bindestrich getrennt (wie in grafik/tiles/)
export function tilenameGueltig(tilename) {
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(tilename);
}

function hexAusRgb(rot, gruen, blau) {
  return "#" + [rot, gruen, blau].map((wert) => wert.toString(16).padStart(2, "0")).join("");
}

function naechsteFarbe(rgb, palettenDaten) {
  let beste = null, besterAbstand = Infinity;
  for (const farbe of palettenDaten.farben) {
    const abstand = farbabstand(rgb, hexZuRgb(farbe.hex));
    if (abstand < besterAbstand) [beste, besterAbstand] = [farbe, abstand];
  }
  return beste;
}

// Bild { breite, hoehe, rgba } zu Zeilen der Pixelmatrix; fehler ist leer, wenn das Bild ganz zur Palette passt
export function tileAusBild(bild, palettenDaten) {
  const { breite, hoehe, rgba } = bild;
  if (breite !== hoehe || !SATZGROESSEN.includes(breite)) {
    return { zeilen: [], fehler: [`Bild ist ${breite}x${hoehe} px, erlaubt sind quadratisch ${SATZGROESSEN.join(", ")} px`] };
  }
  const zeichenNachRgb = new Map(palettenDaten.farben.map((farbe) => [hexZuRgb(farbe.hex).join(","), farbe.zeichen]));
  const fehler = [];
  let fehlerZahl = 0;
  const meldenOderZaehlen = (meldung) => {
    if (fehlerZahl++ < HOECHSTE_FEHLERZAHL) fehler.push(meldung);
  };
  const zeilen = [];
  for (let y = 0; y < hoehe; y++) {
    let zeile = "";
    for (let x = 0; x < breite; x++) {
      const [rot, gruen, blau, deckkraft] = rgba.subarray((y * breite + x) * 4, (y * breite + x) * 4 + 4);
      if (deckkraft === 0) {
        zeile += palettenDaten.durchsichtig;
        continue;
      }
      if (deckkraft !== 255) {
        meldenOderZaehlen(`Pixel ${x},${y}: Deckkraft ${deckkraft}, erlaubt sind nur 0 und 255 (Kantenglättung ausschalten)`);
        zeile += palettenDaten.durchsichtig;
        continue;
      }
      const zeichen = zeichenNachRgb.get(`${rot},${gruen},${blau}`);
      if (zeichen === undefined) {
        const naechste = naechsteFarbe([rot, gruen, blau], palettenDaten);
        meldenOderZaehlen(`Pixel ${x},${y}: ${hexAusRgb(rot, gruen, blau)} gehört nicht zur Palette, `
          + `am nächsten ${naechste.zeichen} (${naechste.rampe} ${naechste.stufe}, ${naechste.hex})`);
        zeile += palettenDaten.durchsichtig;
        continue;
      }
      zeile += zeichen;
    }
    zeilen.push(zeile);
  }
  if (fehlerZahl > HOECHSTE_FEHLERZAHL) fehler.push(`und ${fehlerZahl - HOECHSTE_FEHLERZAHL} weitere Pixel`);
  return { zeilen, fehler };
}

// Kopfkommentar ohne "// ": der vorhandene bleibt, sonst ein Platzhalter; kleine Sätze tragen die Marke der Nacharbeit
export function tileKommentar(vorhandenerKommentar, tilename, groesse) {
  let kommentar = vorhandenerKommentar ?? `${tilename} ${groesse} px: von Hand gezeichnet, Beschreibung nachtragen`;
  if (groesse < VORLAGENSATZ && !kommentar.includes(MARKE_NACHARBEIT)) kommentar += `, ${MARKE_NACHARBEIT}`;
  return kommentar;
}

function vorhandenerKommentar(dateiText) {
  const ersteZeile = dateiText.split("\n")[0];
  return ersteZeile.startsWith("// ") ? ersteZeile.slice(3) : null;
}

function hauptprogramm() {
  const argumente = process.argv.slice(2);
  const ueberschreiben = argumente.includes("--ueberschreiben");
  const stelleVon = argumente.indexOf("--von");
  const kuerzel = stelleVon >= 0 ? argumente[stelleVon + 1] : null;
  const [bildDatei, tilename] = argumente.filter((argument, stelle) => !argument.startsWith("--") && (stelleVon < 0 || stelle !== stelleVon + 1));
  if (!bildDatei || !tilename || (stelleVon >= 0 && (!kuerzel || kuerzel.startsWith("--")))) {
    console.error("Aufruf: node werkzeuge/png-einlesen.js <bild.png> <tilename> [--ueberschreiben] [--von <kürzel>]");
    process.exit(1);
  }
  if (!tilenameGueltig(tilename)) {
    console.error(`Tilename "${tilename}" ungültig: klein, Wörter mit Bindestrich, ohne Endung (z. B. braukessel)`);
    process.exit(1);
  }
  let bild;
  try {
    bild = pngLesen(readFileSync(bildDatei));
  } catch (fehlerBeimLesen) {
    console.error(`${bildDatei}: ${fehlerBeimLesen.message}`);
    process.exit(1);
  }
  const { zeilen, fehler } = tileAusBild(bild, palette);
  if (fehler.length > 0) {
    console.error(`${bildDatei} passt nicht zur Palette:`);
    for (const meldung of fehler) console.error(`  ${meldung}`);
    process.exit(1);
  }
  const groesse = zeilen.length;
  const zielOrdner = fileURLToPath(new URL(`../grafik/tiles/${groesse}/`, import.meta.url));
  const zielDatei = path.join(zielOrdner, `${tilename}.js`);
  const ort = `grafik/tiles/${groesse}/${tilename}.js`;
  const vorhanden = existsSync(zielDatei);
  if (vorhanden && !ueberschreiben) {
    console.error(`${ort} gibt es schon; mit --ueberschreiben ersetzen`);
    process.exit(1);
  }
  const kommentar = tileKommentar(vorhanden ? vorhandenerKommentar(readFileSync(zielDatei, "utf8")) : null, tilename, groesse);
  mkdirSync(zielOrdner, { recursive: true });
  writeFileSync(zielDatei, tileDateiText(kommentar, groesse, zeilen, quellenangabeEingelesen(kuerzel)));
  console.log(`geschrieben: ${ort}`);
  if (!vorhanden) console.log(`  Kopfkommentar in ${ort} nachtragen`);
  if (groesse > VORLAGENSATZ && !existsSync(fileURLToPath(new URL(`../grafik/tiles/${VORLAGENSATZ}/${tilename}.js`, import.meta.url)))) {
    console.log(`  WARNUNG: ${tilename} fehlt im Satz ${VORLAGENSATZ}; ohne dieses Tile meldet das Spiel beim Start einen Fehler`);
  }
  console.log(`weiter: node werkzeuge/tiles-ableiten.js ${tilename}   (leitet fehlende Sätze ab, schreibt grafik/tileset.js)`);
  if (vorhanden && groesse === VORLAGENSATZ) {
    console.log(`  vorhandene kleine Sätze bleiben dabei stehen; neu ableiten mit --ueberschreiben ${tilename} (Handnacharbeit geht verloren)`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) hauptprogramm();
