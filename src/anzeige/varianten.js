// Varianten des Geländes: welches Tile ein Feld zeigt (siehe docs/Tileset.md, Varianten; Daten in grafik/varianten.js).
// Reine Anzeige: der Streuwert folgt fest aus Tiefe und Lage des Felds, nicht aus dem Zufall des Spiels; nach dem Laden
// und beim Wiederkehren auf eine Ebene zeigt jedes Feld dasselbe. Ohne DOM, getestet.

// Ganze Zahl von 0 bis 2^32-1, gleichmäßig gestreut über Tiefe und Lage (Mischung nach Art von murmur3)
export function streuwert(tiefe, x, y) {
  let wert = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(tiefe ?? 0, 83492791);
  wert = Math.imul(wert ^ (wert >>> 16), 0x45d9f3b);
  wert = Math.imul(wert ^ (wert >>> 16), 0x45d9f3b);
  return (wert ^ (wert >>> 16)) >>> 0;
}

// Tile-Schlüssel der Variante eines Geländes auf einem Feld; ohne Varianten das Gelände selbst
export function variantenTile(varianten, gelaende, tiefe, x, y) {
  const liste = varianten?.[gelaende];
  if (!liste?.length) return gelaende;
  const summe = liste.reduce((bisher, { gewicht }) => bisher + gewicht, 0);
  let rest = streuwert(tiefe, x, y) % summe;
  for (const { tile, gewicht } of liste) {
    if (rest < gewicht) return tile;
    rest -= gewicht;
  }
  return gelaende;
}

// Prüft die Varianten gegen Tileset und Gelände; gibt eine Liste von Fehlermeldungen zurück
export function variantenPruefen(varianten, tileset, daten) {
  const fehler = [];
  const tilesDesGroesstenSatzes = tileset.saetze[Math.max(...Object.keys(tileset.saetze).map(Number))];
  for (const [gelaende, liste] of Object.entries(varianten)) {
    if (!daten.gelaende[gelaende]) fehler.push(`varianten.${gelaende}: kein Gelände`);
    if (!Array.isArray(liste) || !liste.length) { fehler.push(`varianten.${gelaende}: leer`); continue; }
    for (const { tile, gewicht } of liste) {
      if (!tilesDesGroesstenSatzes[tile]) fehler.push(`varianten.${gelaende}: "${tile}" ist kein Tile`);
      if (!Number.isInteger(gewicht) || gewicht <= 0) fehler.push(`varianten.${gelaende}: Gewicht von "${tile}" ist keine ganze Zahl über 0`);
    }
  }
  return fehler;
}
