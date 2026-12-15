// Posen der Wesen (siehe docs/Tileset.md, Posen): je Aussehen (Schlüssel wie in daten/zeichen.js) die Bilder als
// Tile-Schlüssel aus grafik/tileset.js und die Folgen der Bilder. Jede Aktion mit Zeit schaltet ein Bild weiter; die
// Folge wählt die letzte Aktion des Wesens (Aktionsart wie in daten/aktionen.js), sonst gilt "vorgabe".
// Ein Wesen ohne Eintrag zeigt immer sein Tile unter dem Aussehen.
export default {
  ninkasi: {
    bilder: { 1: "ninkasi", 2: "ninkasi_2", 3: "ninkasi_3" },
    folgen: { vorgabe: [1, 2, 3, 2] },
  },
};
