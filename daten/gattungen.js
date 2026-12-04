// Gattungen der Waffen (siehe docs/Wesen.md, Kampfwerte, und docs/Skills.md, Kampf): Tags an den Angriffsprofilen,
// über die Skills wirken und lernen. Jedes Profil mit dem Tag nahkampf trägt genau eine Gattung des Nahkampfs, jeder
// Schuss genau eine des Fernkampfs; den Tag wurf setzt das Werfen selbst (src/systeme/werfen.js). Gattungen späterer
// Epochen kommen hier dazu. Die Tags der Handhabung (zweihand, zwei_waffen, einhand_frei) setzt die Ausrüstung nach
// dem, was die Hände halten (src/systeme/ausruestung.js), sie stehen nie in den Daten.
export default {
  nahkampf: ["waffenlos", "kurze_klinge", "lange_klinge", "wucht", "stange"],
  fernkampf: ["wurf", "spann", "feuer", "druck", "energie"],
};
