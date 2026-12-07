// Risikotabellen des Grundgerüsts (Aufbau siehe src/systeme/faehigkeiten.js und datenproben/risiken.js); alle Zahlen
// vorläufig. Die Tabelle magie hängt ganz am Pegel, sie ist die Strafe des Rauschs für Magie und der Hebel der
// Standfestigkeit (risiko.verpatzt, daten/skills.js); was nur der Probeinhalt braucht, steht in datenproben/risiken.js.
export default {
  // Magie: nüchtern sicher, ab berauscht (8 ‰) drohen Fehlschläge, die feine Arbeit leidet zuerst
  magie: [
    { name: "verpatzt", chance: [[0, 0], [800, 0], [1200, 10], [2000, 25], [3200, 50]], wirkt: false },
  ],
};
