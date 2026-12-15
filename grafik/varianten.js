// Varianten des Geländes (siehe docs/Tileset.md, Varianten): je Gelände (Schlüssel wie in daten/gelaende.js) die Tiles
// mit Gewicht; der Renderer wählt je Feld fest nach Tiefe und Lage, ohne den Zufall des Spiels. Ein Gelände ohne
// Eintrag zeigt immer sein Tile.
export default {
  boden: [
    { tile: "boden", gewicht: 86 },
    { tile: "erde_01", gewicht: 7 },
    { tile: "wiese_01", gewicht: 7 },
  ],
};
