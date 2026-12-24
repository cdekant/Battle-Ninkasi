// Taktiken, mit denen Ninkasi in der Arena automatisch kämpft (src/ki/taktik.js): Handlungen im Format der KI
// (src/ki/handlungen.js, siehe docs/Wesen.md, KI) gegen den nächsten sichtbaren Feind; kommt keine in Frage, setzt
// sie ihm nach und greift an. Vorläufig.
export default {
  // trinkt unter 40 % LP, sonst Nahkampf
  nahkampf: {
    text: "taktik.nahkampf",
    handlungen: [
      { handlung: "nutzen", zweck: "heilen", bewertung: [{ eingabe: "eigeneLpProzent", kurve: [[0, 1000], [39, 1000], [40, 0]] }] },
    ],
  },
  // trinkt unter 40 % LP; daneben hält sie fest und würgt (Zweck griff: festhalten, wuergen), sonst Nahkampf; ohne
  // Ringen kennt sie keinen Griff und kämpft wie nahkampf
  ringen: {
    text: "taktik.ringen",
    handlungen: [
      { handlung: "nutzen", zweck: "heilen", bewertung: [{ eingabe: "eigeneLpProzent", kurve: [[0, 1000], [39, 1000], [40, 0]] }] },
      { handlung: "nutzen", zweck: "griff", abstandBis: 1 },
    ],
  },
  // trinkt unter 40 % LP; nutzt außerhalb des Kampfes, was vorbereitet (Meditieren, nur mit Pegel und außer Kampf); aus
  // Abstand schießt sie mit der Fernwaffe und lädt nach, wenn sie leer ist, sonst bannt sie aus 4 Feldern (näher
  // kostet der Zauber mehr Zeit, als er bringt) und nutzt, was dem Angriff dient (Fähigkeiten, dann Würfe); steht der Feind daneben, Nahkampf (auch statt nachzuladen);
  // davor schützt sie sich, wenn ein Feind nahe ist, und vertreibt ihn aus jedem Abstand (Furcht)
  fernkampf: {
    text: "taktik.fernkampf",
    handlungen: [
      { handlung: "nutzen", zweck: "heilen", bewertung: [{ eingabe: "eigeneLpProzent", kurve: [[0, 1000], [39, 1000], [40, 0]] }] },
      { handlung: "nutzen", zweck: "vorbereiten" },
      { handlung: "schiessen", abstandAb: 2 },
      { handlung: "nachladen", abstandAb: 2 },
      { handlung: "nutzen", zweck: "kontrolle", abstandAb: 4 },
      { handlung: "nutzen", zweck: "schuetzen", abstandBis: 2 },
      { handlung: "nutzen", zweck: "vertreiben" },
      { handlung: "nutzen", zweck: "zermuerben" },
      { handlung: "nutzen", zweck: "angriff", abstandAb: 2 },
    ],
  },
  // trinkt unter 40 % LP; kommt der Feind nahe, segnet sie sich und verflucht ihn, dann Nahkampf; ohne Segen und Flüche
  // kämpft sie wie nahkampf
  segnen: {
    text: "taktik.segnen",
    handlungen: [
      { handlung: "nutzen", zweck: "heilen", bewertung: [{ eingabe: "eigeneLpProzent", kurve: [[0, 1000], [39, 1000], [40, 0]] }] },
      { handlung: "nutzen", zweck: "segnen", abstandBis: 3 },
      { handlung: "nutzen", zweck: "verfluchen" },
    ],
  },
};
