// Fähigkeiten des Grundgerüsts (Aufbau siehe src/systeme/faehigkeiten.js); was nur der Probeinhalt braucht, steht in
// datenproben/faehigkeiten.js. Alle Zahlen vorläufig.
export default {
  // Sprint, angeboren (siehe docs/Grundlagen.md, Zeit und Tempo): ohne Zeit, setzt den Zustand sprint
  // (daten/zustaende.js); der Tag sprint trägt die Abklingzeit des Sets Sprint (daten/skills.js)
  sprint: {
    text: "faehigkeit.sprint", beschreibung: "faehigkeit.sprint.beschreibung", tags: ["koerper", "sprint"], ohneZeit: true, abklingzeit: 3000, ziel: { art: "selbst" }, wirkung: "sprint",
  },
  // Festhalten (siehe docs/Wirkungen.md, Kontrolle): eine Technik des Sets Ringen (docs/Charakter.md, Fähigkeiten),
  // nur mit freien Händen (waffenlos); ein Wesen daneben, Trefferwurf, dann der Zustand festgehalten
  // (daten/zustaende.js); Losreißen und Loslassen in src/systeme/festhalten.js
  festhalten: {
    text: "faehigkeit.festhalten", beschreibung: "faehigkeit.festhalten.beschreibung", tags: ["koerper", "griff", "festhalten", "nahkampf"], zweck: ["griff"], abklingzeit: 500,
    voraussetzungen: [{ bedingung: "waffenlos" }], ziel: { art: "wesen", reichweite: 1 }, wirkung: "festhalten",
  },
  // Würgen (siehe docs/Wirkungen.md, Kontrolle): eine Technik des Sets Griffe, nur waffenlos und nur gegen ein Ziel, das
  // die Wirkende selbst festhält (Vorabprüfung nicht_festgehalten); ohne Trefferwurf, das Ziel wird gewürgt
  // (daten/zustaende.js), solange der Griff hält, und die Wirkende hat die Hände dabei frei für die Faust
  wuergen: {
    text: "faehigkeit.wuergen", beschreibung: "faehigkeit.wuergen.beschreibung", tags: ["koerper", "griff", "wuergen", "nahkampf"], zweck: ["griff"], abklingzeit: 500,
    voraussetzungen: [{ bedingung: "waffenlos" }], ziel: { art: "wesen", reichweite: 1 }, wirkung: "wuergen",
  },
  // Meditieren (siehe docs/Wirkungen.md, Meditation): eine Technik des Sets Meditation, nur außerhalb des Kampfes; eine
  // gewöhnliche Aktion, die den Pegel in die Sammlung fasst (daten/effekte.js meditieren, src/systeme/meditation.js);
  // ohne Pegel lehnt sie ab; die Abklingzeit von etwa einer gründlichen Ebene hält sie rar, der Tag meditieren trägt
  // die Kürzung durch das Set (göttlich); bewusst ohne den Tag magie, sonst entlüde sie die Sammlung gleich selbst
  meditieren: {
    text: "faehigkeit.meditieren", beschreibung: "faehigkeit.meditieren.beschreibung", tags: ["meditieren"], zweck: ["vorbereiten"], zeit: 100, abklingzeit: 180000,
    voraussetzungen: [{ bedingung: "ausser_kampf" }], ziel: { art: "selbst" }, wirkung: "meditieren",
  },
  // Fremde Augen (siehe docs/Welt.md, Sicht und Erinnerung): eine Technik des Sets Hellsicht (göttlich); ohne Trefferwurf,
  // das Wesen merkt nichts; die kurze Abklingzeit lässt mehrere Bänder nebeneinander zu
  fremde_augen: {
    text: "faehigkeit.fremde_augen", beschreibung: "faehigkeit.fremde_augen.beschreibung", tags: ["magie", "hellsicht"], verbrauch: { mp: 10 }, abklingzeit: 300, risiko: "magie",
    ziel: { art: "wesen", reichweite: 10 }, wirkung: "fremde_augen",
  },
};
