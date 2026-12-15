// Rüstung als Pixelschichten (siehe docs/Tileset.md, Schichten): je Stück (Schlüssel des Gegenstands bzw. sein Aussehen)
// und Aussehen der Trägerin die Tiles je Bild ihrer Pose (grafik/posen.js); eine Trägerin ohne Posen zeigt Bild 1.
// reihenfolge: Plätze von unten nach oben; ein Stück auf einem Platz, der hier fehlt, wird nicht gezeichnet.
// Heute Probeschichten von Claude für die Rüstung des Probeinhalts (datenproben/ausruestung.js).
export default {
  reihenfolge: ["beine", "brust", "kopf"],
  stuecke: {
    lederhose: { ninkasi: { 1: "lederhose_ninkasi", 2: "lederhose_ninkasi_2", 3: "lederhose_ninkasi_2" } },
    lederwams: { ninkasi: { 1: "lederwams_ninkasi", 2: "lederwams_ninkasi", 3: "lederwams_ninkasi_3" } },
    polsterrock: { ninkasi: { 1: "polsterrock_ninkasi", 2: "polsterrock_ninkasi_2", 3: "polsterrock_ninkasi_3" } },
    schuppenhemd: { ninkasi: { 1: "schuppenhemd_ninkasi", 2: "schuppenhemd_ninkasi", 3: "schuppenhemd_ninkasi_3" } },
    plattenharnisch: { ninkasi: { 1: "plattenharnisch_ninkasi", 2: "plattenharnisch_ninkasi", 3: "plattenharnisch_ninkasi_3" } },
    lederschuerze: { ninkasi: { 1: "lederschuerze_ninkasi", 2: "lederschuerze_ninkasi", 3: "lederschuerze_ninkasi" } },
    kupferhelm: { ninkasi: { 1: "kupferhelm_ninkasi", 2: "kupferhelm_ninkasi", 3: "kupferhelm_ninkasi" } },
  },
};
