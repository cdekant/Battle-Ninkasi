// Fähigkeiten des Grundgerüsts (Aufbau siehe src/systeme/faehigkeiten.js); was nur der Probeinhalt braucht, steht in
// datenproben/faehigkeiten.js. Alle Zahlen vorläufig.
export default {
  // Sprint, angeboren (siehe docs/Grundlagen.md, Zeit und Tempo): ohne Zeit, setzt den Zustand sprint
  // (daten/zustaende.js); der Tag sprint trägt die Abklingzeit des Sets Sprint (daten/skills.js)
  sprint: {
    text: "faehigkeit.sprint", tags: ["koerper", "sprint"], ohneZeit: true, abklingzeit: 3000, ziel: { art: "selbst" }, wirkung: "sprint",
  },
  // Festhalten (siehe docs/Wirkungen.md, Kontrolle): eine Technik des Sets Ringen (docs/Charakter.md, Fähigkeiten),
  // nur mit freien Händen (waffenlos); ein Wesen daneben, Trefferwurf, dann der Zustand festgehalten
  // (daten/zustaende.js); Losreißen und Loslassen in src/systeme/festhalten.js
  festhalten: {
    text: "faehigkeit.festhalten", tags: ["koerper", "griff", "festhalten", "nahkampf"], zweck: ["griff"], abklingzeit: 500,
    voraussetzungen: [{ bedingung: "waffenlos" }], ziel: { art: "wesen", reichweite: 1 }, wirkung: "festhalten",
  },
  // Würgen (siehe docs/Wirkungen.md, Kontrolle): eine Technik des Sets Griffe, nur waffenlos und nur gegen ein Ziel, das
  // die Wirkende selbst festhält (Vorabprüfung nicht_festgehalten); ohne Trefferwurf, das Ziel wird gewürgt
  // (daten/zustaende.js), solange der Griff hält, und die Wirkende hat die Hände dabei frei für die Faust
  wuergen: {
    text: "faehigkeit.wuergen", tags: ["koerper", "griff", "wuergen", "nahkampf"], zweck: ["griff"], abklingzeit: 500,
    voraussetzungen: [{ bedingung: "waffenlos" }], ziel: { art: "wesen", reichweite: 1 }, wirkung: "wuergen",
  },
};
