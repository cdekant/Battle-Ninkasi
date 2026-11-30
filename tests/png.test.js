import { test } from "node:test";
import assert from "node:assert/strict";
import { deflateSync } from "node:zlib";
import { pngLesen, pngSchreiben, crc32 } from "../werkzeuge/png.js";

// Baut ein PNG wie ein fremdes Malprogramm: beliebige Farbart und Zeilenfilter, wahlweise PLTE und tRNS
function chunk(typ, daten) {
  const typUndDaten = Buffer.concat([Buffer.from(typ, "latin1"), Buffer.from(daten)]);
  const kopf = Buffer.alloc(4), pruefsumme = Buffer.alloc(4);
  kopf.writeUInt32BE(daten.length);
  pruefsumme.writeUInt32BE(crc32(typUndDaten));
  return Buffer.concat([kopf, typUndDaten, pruefsumme]);
}

function paeth(links, oben, obenLinks) {
  const schaetzung = links + oben - obenLinks;
  const [abstandLinks, abstandOben, abstandObenLinks] = [links, oben, obenLinks].map((wert) => Math.abs(schaetzung - wert));
  if (abstandLinks <= abstandOben && abstandLinks <= abstandObenLinks) return links;
  return abstandOben <= abstandObenLinks ? oben : obenLinks;
}

function pngBauen({ breite, hoehe, farbart, kanaele, werte, filter = 0, farbtafel, durchsichtig, bittiefe = 8, interlace = 0 }) {
  const kopf = Buffer.alloc(13);
  kopf.writeUInt32BE(breite, 0);
  kopf.writeUInt32BE(hoehe, 4);
  kopf.set([bittiefe, farbart, 0, 0, interlace], 8);
  const zeilenBytes = breite * kanaele;
  const roh = [];
  for (let y = 0; y < hoehe; y++) {
    roh.push(filter);
    for (let i = 0; i < zeilenBytes; i++) {
      const wert = (stelleY, stelleI) => (stelleY < 0 || stelleI < 0 ? 0 : werte[stelleY * zeilenBytes + stelleI]);
      const links = wert(y, i - kanaele), oben = wert(y - 1, i), obenLinks = wert(y - 1, i - kanaele);
      const vorhersage = [0, links, oben, (links + oben) >> 1, paeth(links, oben, obenLinks)][filter];
      roh.push((wert(y, i) - vorhersage) & 255);
    }
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", kopf),
    ...(farbtafel ? [chunk("PLTE", farbtafel)] : []),
    ...(durchsichtig ? [chunk("tRNS", durchsichtig)] : []),
    chunk("IDAT", deflateSync(Buffer.from(roh))),
    chunk("IEND", []),
  ]);
}

// 3x3 RGBA mit Verläufen, damit jeder Filter andere Bytes schreibt
const RGBA_3X3 = Uint8Array.from({ length: 36 }, (_, i) => (i * 37 + (i % 4 === 3 ? 0 : 11)) & 255);

test("crc32: Prüfsumme des Chunks IEND nach der Spezifikation", () => {
  assert.equal(crc32(Buffer.from("IEND", "latin1")), 0xae426082);
});

test("pngSchreiben und pngLesen: hin und zurück bleibt jedes Byte gleich", () => {
  const bild = { breite: 3, hoehe: 3, rgba: RGBA_3X3 };
  assert.deepEqual(pngLesen(pngSchreiben(bild)), bild);
});

test("pngLesen: hebt alle fünf Zeilenfilter auf", () => {
  for (const filter of [0, 1, 2, 3, 4]) {
    const puffer = pngBauen({ breite: 3, hoehe: 3, farbart: 6, kanaele: 4, werte: RGBA_3X3, filter });
    assert.deepEqual(pngLesen(puffer).rgba, RGBA_3X3, `Filter ${filter}`);
  }
});

test("pngLesen: RGB und Grau, Durchsichtigkeit über tRNS", () => {
  const rgb = pngBauen({ breite: 2, hoehe: 1, farbart: 2, kanaele: 3, werte: [10, 20, 30, 1, 2, 3],
    durchsichtig: [0, 1, 0, 2, 0, 3], filter: 1 });
  assert.deepEqual([...pngLesen(rgb).rgba], [10, 20, 30, 255, 1, 2, 3, 0]);
  const grau = pngBauen({ breite: 2, hoehe: 1, farbart: 0, kanaele: 1, werte: [7, 9], durchsichtig: [0, 9] });
  assert.deepEqual([...pngLesen(grau).rgba], [7, 7, 7, 255, 9, 9, 9, 0]);
  const grauDeckkraft = pngBauen({ breite: 1, hoehe: 1, farbart: 4, kanaele: 2, werte: [50, 128] });
  assert.deepEqual([...pngLesen(grauDeckkraft).rgba], [50, 50, 50, 128]);
});

test("pngLesen: indiziert mit PLTE, Deckkraft je Index aus tRNS", () => {
  const puffer = pngBauen({ breite: 3, hoehe: 1, farbart: 3, kanaele: 1, werte: [0, 1, 1],
    farbtafel: [255, 0, 0, 0, 0, 255], durchsichtig: [0], filter: 2 });
  assert.deepEqual([...pngLesen(puffer).rgba], [255, 0, 0, 0, 0, 0, 255, 255, 0, 0, 255, 255]);
});

test("pngLesen: lehnt Fremdes, Beschädigtes, Interlace und andere Bittiefen mit Meldung ab", () => {
  assert.throws(() => pngLesen(Buffer.from("kein Bild")), /Signatur/);
  const kaputt = pngSchreiben({ breite: 1, hoehe: 1, rgba: Uint8Array.of(1, 2, 3, 255) });
  kaputt[kaputt.length - 20] ^= 1; // ein Bit in den Bilddaten
  assert.throws(() => pngLesen(kaputt), /Prüfsumme/);
  assert.throws(() => pngLesen(pngBauen({ breite: 1, hoehe: 1, farbart: 6, kanaele: 4, werte: [0, 0, 0, 0], interlace: 1 })), /Interlace/);
  assert.throws(() => pngLesen(pngBauen({ breite: 1, hoehe: 1, farbart: 6, kanaele: 4, werte: [0, 0, 0, 0], bittiefe: 16 })), /8 Bit/);
  assert.throws(() => pngLesen(pngSchreiben({ breite: 1, hoehe: 1, rgba: Uint8Array.of(1, 2, 3, 255) }).subarray(0, 40)), /abgeschnitten/);
});
