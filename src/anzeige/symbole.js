// Bilder von Gegenständen im HTML (Inventarfenster, Seitenleiste; siehe docs/Anzeige.md, Anzeige): das Tile wie auf
// der Karte, ohne Tile das Zeichen der Karte in seiner Farbe (daten/zeichen.js). Liest den Zustand nur.
// bilder: { url(name) } aus symbolquelle (im Browser) oder null (Node: Tests); ohne bilder immer das Zeichen.

import { aussehenVon } from "../kern/zustand.js";

// Satzgröße, aus der die Bilder kommen; das HTML skaliert sie pixelgenau
const SATZ_FUER_SYMBOLE = 32;

const escapeAttribut = (text) => String(text).replace(/[&"<>]/g, (zeichen) => ({ "&": "&amp;", '"': "&quot;", "<": "&lt;", ">": "&gt;" })[zeichen]);

// Quelle der Bilder aus den Tilebildern (anzeige/tilebilder.js), je Name einmal als data-URL; null, wo kein Tile ist
export function symbolquelle(tilebilder) {
  const urls = new Map();
  return {
    url(name) {
      if (!urls.has(name)) urls.set(name, tilebilder.bild(name, SATZ_FUER_SYMBOLE)?.toDataURL("image/png") ?? null);
      return urls.get(name);
    },
  };
}

// Bild eines Gegenstands als HTML; titel erscheint beim Darüberfahren
export function symbolHtml(daten, bilder, gegenstand, titel = "") {
  const name = aussehenVon(gegenstand);
  const titelAttribut = titel ? ` title="${escapeAttribut(titel)}"` : "";
  const url = bilder?.url(name);
  if (url) return `<img class="symbol" src="${url}" alt=""${titelAttribut}>`;
  const zeichen = daten.zeichen.gegenstaende?.[name];
  const farbe = zeichen?.farbe ? ` style="color: ${escapeAttribut(zeichen.farbe)}"` : "";
  return `<span class="symbol"${farbe}${titelAttribut}>${escapeAttribut(zeichen?.zeichen ?? "?")}</span>`;
}
