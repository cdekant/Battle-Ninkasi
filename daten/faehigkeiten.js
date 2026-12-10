// Fähigkeiten des Grundgerüsts (Aufbau siehe src/systeme/faehigkeiten.js); was nur der Probeinhalt braucht, steht in
// datenproben/faehigkeiten.js. Alle Zahlen vorläufig.
export default {
  // Sprint, angeboren (siehe docs/Grundlagen.md, Zeit und Tempo): ohne Zeit, setzt den Zustand sprint
  // (daten/zustaende.js); der Tag sprint trägt die Abklingzeit des Sets Sprint (daten/skills.js)
  sprint: {
    text: "faehigkeit.sprint", tags: ["koerper", "sprint"], ohneZeit: true, abklingzeit: 3000, ziel: { art: "selbst" }, wirkung: "sprint",
  },
};
