// Taktiken, mit denen Ninkasi in der Arena automatisch kämpft (src/ki/taktik.js): Handlungen im Format der KI
// (src/ki/handlungen.js, siehe docs/Wesen.md, KI) gegen den nächsten sichtbaren Feind; kommt keine in Frage, setzt
// sie ihm nach und greift an. Vorläufig.
export default {
  // trinkt unter 40 % LP, sonst Nahkampf; ist der Feind nicht daneben, blinzelt sie zu ihm (Ortswechsel), mit Aus dem
  // Nichts auf Stufe 5 auch, wenn er schon daneben steht, oder stürmt ihn an (Braupaddel); gegen zwei Feinde daneben
  // schlägt sie rundum, wenn ihre Waffe das kann
  nahkampf: {
    text: "taktik.nahkampf",
    handlungen: [
      { handlung: "nutzen", zweck: "heilen", bewertung: [{ eingabe: "eigeneLpProzent", kurve: [[0, 1000], [39, 1000], [40, 0]] }] },
      { handlung: "nutzen", zweck: "rundum", abstandBis: 1, wenn: [{ bedingung: "feinde_daneben", anzahl: 2 }] },
      { handlung: "nutzen", zweck: "anspringen", abstandAb: 2 },
      { handlung: "nutzen", zweck: "anspringen", abstandBis: 1, wenn: [{ bedingung: "skill_ab", skill: "ortswechsel_meister", stufe: 5 }, { bedingung: "ohne_zustand", zustand: "aus_dem_nichts" }] },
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
  // davor schützt sie sich, wenn ein Feind nahe ist, und vertreibt ihn aus jedem Abstand (Furcht); steht er daneben,
  // blinzelt sie zuerst weg (Ortswechsel); Beschworene ruft sie erst aus 3 Feldern,
  // sonst läuft deren Zeit ab, bevor der Feind da ist
  fernkampf: {
    text: "taktik.fernkampf",
    handlungen: [
      { handlung: "nutzen", zweck: "heilen", bewertung: [{ eingabe: "eigeneLpProzent", kurve: [[0, 1000], [39, 1000], [40, 0]] }] },
      { handlung: "nutzen", zweck: "vorbereiten" },
      { handlung: "nutzen", zweck: "beschwoeren", abstandBis: 3 },
      { handlung: "nutzen", zweck: "absetzen", abstandBis: 1 },
      { handlung: "schiessen", abstandAb: 2 },
      { handlung: "nachladen", abstandAb: 2 },
      { handlung: "nutzen", zweck: "kontrolle", abstandAb: 4 },
      { handlung: "nutzen", zweck: "schuetzen", abstandBis: 2 },
      { handlung: "nutzen", zweck: "vertreiben" },
      { handlung: "nutzen", zweck: "zermuerben" },
      { handlung: "nutzen", zweck: "angriff", abstandAb: 2 },
    ],
  },
  // trinkt unter 40 % LP; ruft Beschworene, sobald sie einen Feind sieht; kommt er nahe, segnet sie sich und verflucht ihn, dann Nahkampf; ohne Zauber
  // kämpft sie wie nahkampf
  segnen: {
    text: "taktik.segnen",
    handlungen: [
      { handlung: "nutzen", zweck: "heilen", bewertung: [{ eingabe: "eigeneLpProzent", kurve: [[0, 1000], [39, 1000], [40, 0]] }] },
      { handlung: "nutzen", zweck: "beschwoeren" },
      { handlung: "nutzen", zweck: "segnen", abstandBis: 3 },
      { handlung: "nutzen", zweck: "verfluchen" },
    ],
  },
  // trinkt unter 40 % LP; schießt aus jedem Abstand, auch auf einen Feind daneben (fernkampf schlägt dann mit der Faust)
  schiessen: {
    text: "taktik.schiessen",
    handlungen: [
      { handlung: "nutzen", zweck: "heilen", bewertung: [{ eingabe: "eigeneLpProzent", kurve: [[0, 1000], [39, 1000], [40, 0]] }] },
      { handlung: "schiessen" },
      { handlung: "nachladen", abstandAb: 2 },
    ],
  },
};
