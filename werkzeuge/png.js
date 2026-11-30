// PNG lesen und schreiben ohne Abhängigkeiten, nur mit node:zlib; Grundlage von png-einlesen.js und png-ausgeben.js.
// Ein Bild ist { breite, hoehe, rgba }: rgba ein Uint8Array mit vier Bytes je Pixel (Rot, Grün, Blau, Deckkraft), zeilenweise.
// Lesen: 8 Bit je Kanal in allen Farbarten (Grau, RGB, indiziert, Grau mit Deckkraft, RGBA), alle fünf Zeilenfilter,
// Durchsichtigkeit über tRNS; kein Interlace und keine anderen Bittiefen, beides mit klarer Meldung.
// Schreiben: immer RGBA mit 8 Bit, ohne Zeilenfilter; für Tiles bis 64 px genügt das.
// Aufbau des Formats nach der PNG-Spezifikation (W3C, Portable Network Graphics), Abschnitte Chunks, Filter, CRC.

import { inflateSync, deflateSync } from "node:zlib";

const SIGNATUR = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const FARBARTEN = { 0: "grau", 2: "rgb", 3: "indiziert", 4: "grauDeckkraft", 6: "rgba" };
const KANAELE = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };

// Prüfsumme CRC-32 (Polynom 0xEDB88320), wie sie jeder Chunk trägt
const CRC_TABELLE = Array.from({ length: 256 }, (_, n) => {
  let wert = n;
  for (let k = 0; k < 8; k++) wert = wert & 1 ? 0xedb88320 ^ (wert >>> 1) : wert >>> 1;
  return wert >>> 0;
});

export function crc32(bytes) {
  let wert = 0xffffffff;
  for (const byte of bytes) wert = CRC_TABELLE[(wert ^ byte) & 255] ^ (wert >>> 8);
  return (wert ^ 0xffffffff) >>> 0;
}

function chunksLesen(puffer) {
  if (puffer.length < 8 || !puffer.subarray(0, 8).equals(SIGNATUR)) throw new Error("keine PNG-Datei (Signatur fehlt)");
  const chunks = [];
  let stelle = 8;
  while (stelle + 12 <= puffer.length) {
    const laenge = puffer.readUInt32BE(stelle);
    const typUndDaten = puffer.subarray(stelle + 4, stelle + 8 + laenge);
    if (typUndDaten.length !== laenge + 4 || stelle + 12 + laenge > puffer.length) throw new Error("PNG abgeschnitten");
    const typ = typUndDaten.subarray(0, 4).toString("latin1");
    if (crc32(typUndDaten) !== puffer.readUInt32BE(stelle + 8 + laenge)) throw new Error(`PNG beschädigt: Prüfsumme von ${typ} falsch`);
    chunks.push({ typ, daten: typUndDaten.subarray(4) });
    stelle += 12 + laenge;
    if (typ === "IEND") return chunks;
  }
  throw new Error("PNG abgeschnitten (IEND fehlt)");
}

function paeth(links, oben, obenLinks) {
  const schaetzung = links + oben - obenLinks;
  const abstandLinks = Math.abs(schaetzung - links);
  const abstandOben = Math.abs(schaetzung - oben);
  const abstandObenLinks = Math.abs(schaetzung - obenLinks);
  if (abstandLinks <= abstandOben && abstandLinks <= abstandObenLinks) return links;
  return abstandOben <= abstandObenLinks ? oben : obenLinks;
}

// Hebt die Zeilenfilter auf; jede Zeile beginnt mit einem Byte für die Filterart
function filterAufheben(roh, hoehe, zeilenBytes, bytesJePixel) {
  const ergebnis = new Uint8Array(hoehe * zeilenBytes);
  if (roh.length < hoehe * (zeilenBytes + 1)) throw new Error("PNG abgeschnitten (zu wenig Bilddaten)");
  for (let y = 0; y < hoehe; y++) {
    const filter = roh[y * (zeilenBytes + 1)];
    const quelle = roh.subarray(y * (zeilenBytes + 1) + 1, (y + 1) * (zeilenBytes + 1));
    const ziel = y * zeilenBytes;
    for (let i = 0; i < zeilenBytes; i++) {
      const links = i >= bytesJePixel ? ergebnis[ziel + i - bytesJePixel] : 0;
      const oben = y > 0 ? ergebnis[ziel - zeilenBytes + i] : 0;
      const obenLinks = y > 0 && i >= bytesJePixel ? ergebnis[ziel - zeilenBytes + i - bytesJePixel] : 0;
      let vorhersage;
      if (filter === 0) vorhersage = 0;
      else if (filter === 1) vorhersage = links;
      else if (filter === 2) vorhersage = oben;
      else if (filter === 3) vorhersage = (links + oben) >> 1;
      else if (filter === 4) vorhersage = paeth(links, oben, obenLinks);
      else throw new Error(`PNG beschädigt: unbekannter Zeilenfilter ${filter} in Zeile ${y}`);
      ergebnis[ziel + i] = (quelle[i] + vorhersage) & 255;
    }
  }
  return ergebnis;
}

export function pngLesen(puffer) {
  const chunks = chunksLesen(Buffer.from(puffer));
  const kopf = chunks[0]?.typ === "IHDR" ? chunks[0].daten : null;
  if (!kopf) throw new Error("PNG beschädigt: IHDR fehlt am Anfang");
  const breite = kopf.readUInt32BE(0), hoehe = kopf.readUInt32BE(4);
  const bittiefe = kopf[8], farbart = kopf[9], interlace = kopf[12];
  if (!(farbart in FARBARTEN)) throw new Error(`PNG mit unbekannter Farbart ${farbart}`);
  if (bittiefe !== 8) throw new Error(`PNG mit ${bittiefe} Bit je Kanal, nur 8 Bit werden gelesen (im Malprogramm 8 Bit wählen)`);
  if (interlace !== 0) throw new Error("PNG mit Interlace wird nicht gelesen (im Malprogramm ohne Interlace speichern)");

  const kanaele = KANAELE[farbart];
  const roh = inflateSync(Buffer.concat(chunks.filter(({ typ }) => typ === "IDAT").map(({ daten }) => daten)));
  const werte = filterAufheben(roh, hoehe, breite * kanaele, kanaele);
  const farbtafel = chunks.find(({ typ }) => typ === "PLTE")?.daten;
  const durchsichtig = chunks.find(({ typ }) => typ === "tRNS")?.daten;
  if (farbart === 3 && !farbtafel) throw new Error("PNG beschädigt: indiziert ohne PLTE");

  const rgba = new Uint8Array(breite * hoehe * 4);
  for (let pixel = 0; pixel < breite * hoehe; pixel++) {
    const quelle = pixel * kanaele;
    let rot, gruen, blau, deckkraft = 255;
    if (farbart === 0 || farbart === 4) {
      rot = gruen = blau = werte[quelle];
      if (farbart === 4) deckkraft = werte[quelle + 1];
      else if (durchsichtig && durchsichtig.readUInt16BE(0) === rot) deckkraft = 0;
    } else if (farbart === 3) {
      const index = werte[quelle];
      if (index * 3 + 2 >= farbtafel.length) throw new Error(`PNG beschädigt: Farbindex ${index} fehlt in PLTE`);
      [rot, gruen, blau] = farbtafel.subarray(index * 3, index * 3 + 3);
      if (durchsichtig && index < durchsichtig.length) deckkraft = durchsichtig[index];
    } else {
      [rot, gruen, blau] = werte.subarray(quelle, quelle + 3);
      if (farbart === 6) deckkraft = werte[quelle + 3];
      else if (durchsichtig && durchsichtig.readUInt16BE(0) === rot && durchsichtig.readUInt16BE(2) === gruen
        && durchsichtig.readUInt16BE(4) === blau) deckkraft = 0;
    }
    rgba.set([rot, gruen, blau, deckkraft], pixel * 4);
  }
  return { breite, hoehe, rgba };
}

function chunk(typ, daten) {
  const typUndDaten = Buffer.concat([Buffer.from(typ, "latin1"), daten]);
  const laenge = Buffer.alloc(4);
  laenge.writeUInt32BE(daten.length);
  const pruefsumme = Buffer.alloc(4);
  pruefsumme.writeUInt32BE(crc32(typUndDaten));
  return Buffer.concat([laenge, typUndDaten, pruefsumme]);
}

export function pngSchreiben({ breite, hoehe, rgba }) {
  const kopf = Buffer.alloc(13);
  kopf.writeUInt32BE(breite, 0);
  kopf.writeUInt32BE(hoehe, 4);
  kopf.set([8, 6, 0, 0, 0], 8); // 8 Bit, RGBA, Kompression, Filterverfahren, kein Interlace
  const roh = Buffer.alloc(hoehe * (breite * 4 + 1));
  for (let y = 0; y < hoehe; y++) {
    roh[y * (breite * 4 + 1)] = 0; // Zeilenfilter 0: keiner
    roh.set(rgba.subarray(y * breite * 4, (y + 1) * breite * 4), y * (breite * 4 + 1) + 1);
  }
  return Buffer.concat([SIGNATUR, chunk("IHDR", kopf), chunk("IDAT", deflateSync(roh)), chunk("IEND", Buffer.alloc(0))]);
}
