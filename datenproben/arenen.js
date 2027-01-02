// Arenen der Spielart "arena" (Aufbau und Regeln siehe src/systeme/arena.js): benannte Aufstellungen für Kämpfe von
// Hand, automatisch im Browser und im Werkzeug werkzeuge/arena.js. Vorläufig, zum Ausprobieren der Systeme; die
// Machtkurve (docs/Systemausbau.md, Punkt 10) braucht später eigene.

// Ninkasi mit je einer Waffe gegen dieselben Gegner (Faust als Bezug, Fasshammer zum Vergleich); die Arenen der
// Prüfstücke beginnen ohne Grundausstattung, damit nicht zwei Waffen in den Händen liegen
const WAFFEN = {
  faust: {},
  dolch: { ausruestung: ["dolch"] },
  schwert: { ausruestung: ["pruefschwert"] },
  speer: { ausruestung: ["pruefspeer"] },
  zweihaender: { ausruestung: ["pruefzweihaender"] },
  fasshammer: { ausruestung: ["fasshammer"] },
  braupaddel: { ausruestung: ["braupaddel"] },
};
// je Familie zwei Gewichte, mit dem Prüfschwert; dazu der Prüfschild in der zweiten Hand
const RUESTUNGEN = {
  ohne: { ausruestung: ["pruefschwert"] },
  lederwams: { ausruestung: ["pruefschwert", "lederwams"] },
  polsterrock: { ausruestung: ["pruefschwert", "polsterrock"] },
  schuppenhemd: { ausruestung: ["pruefschwert", "schuppenhemd"] },
  plattenharnisch: { ausruestung: ["pruefschwert", "plattenharnisch"] },
  schild: { ausruestung: ["pruefschwert", "pruefschild"] },
};

// Wirft Feuergifte und schlägt danach mit der Faust: weit genug sehend, um zu werfen, und mit den Voraussetzungen der
// Alchemie, die ohne Zauber nicht wirken
const ALCHEMISTIN = {
  grundausstattung: false, gepaeck: [{ typ: "feuergift", anzahl: 4, grad: 3 }], ohneFaehigkeiten: ["testfaehigkeit", "gedankenstich"],
  skills: { fernsicht_lehrling: 2000, fernsicht_geselle: 4000, magie_allgemein_lehrling: 2000, magie_allgemein_geselle: 4000 },
};
const ALCHEMIE_GESELLE = { ...ALCHEMISTIN.skills, alchemie_lehrling: 2000, alchemie_geselle: 4000 };

// Bannt mit der Trägheit aus der Ferne und zaubert dann, weit genug sehend und mit den Voraussetzungen des Banns
const BANNENDE = {
  grundausstattung: false, faehigkeiten: ["bann_traegheit"],
  skills: { fernsicht_lehrling: 2000, fernsicht_geselle: 4000, magie_allgemein_lehrling: 2000, magie_allgemein_geselle: 4000 },
};
const BANN_GESELLE = { ...BANNENDE.skills, bann_lehrling: 2000, bann_geselle: 4000 };

// Segnet sich und verflucht, kämpft dann mit dem Prüfschwert; mit den Voraussetzungen von Segen und Fluch
const SEGNENDE = {
  grundausstattung: false, ausruestung: ["pruefschwert"], ohneFaehigkeiten: ["testfaehigkeit", "gedankenstich"],
  skills: { magie_allgemein_lehrling: 2000, magie_allgemein_geselle: 4000 },
};
const SEGEN_GESELLE = { ...SEGNENDE.skills, segen_und_fluch_lehrling: 2000, segen_und_fluch_geselle: 4000 };
const SEGEN_ALLE = { ...SEGEN_GESELLE, segen_und_fluch_meister: 8000, segen_und_fluch_goettlich: 16000 };
const SEGEN_VARIANTEN = Object.fromEntries(["segen_kraft", "segen_schild", "segen_erneuerung", "fluch_schwaeche", "fluch_bloesse"].flatMap((zauber) => [
  [`${zauber}_ohne`, { faehigkeiten: [zauber] }],
  [`${zauber}_geselle`, { faehigkeiten: [zauber], skills: SEGEN_GESELLE }],
  [`${zauber}_alle`, { faehigkeiten: [zauber], skills: SEGEN_ALLE }],
]));

// Ruft Beschworene und kämpft daneben, mit dem Prüfschwert (nah) oder dem Probezauber (fern), mit den Voraussetzungen
const beschwoerungVarianten = (aufbau) => {
  const geselle = { ...aufbau.skills, beschwoerung_lehrling: 2000, beschwoerung_geselle: 4000 };
  const meister = { ...geselle, beschwoerung_meister: 8000 };
  return {
    nur: { ...aufbau, faehigkeiten: [] },
    ...Object.fromEntries(["lehmdiener", "hefeschwarm"].flatMap((zauber) => {
      const rufende = { ...aufbau, faehigkeiten: [`beschwoerung_${zauber}`] };
      return [
        [`${zauber}_ohne`, rufende],
        [`${zauber}_geselle`, { ...rufende, skills: geselle }],
        [`${zauber}_meister`, { ...rufende, skills: meister }],
        [`${zauber}_alle`, { ...rufende, skills: { ...meister, beschwoerung_goettlich: 16000 } }],
      ];
    })),
  };
};

// Seherin im leichten Rausch: vertreibt oder schützt sich mit Furcht und sticht mit dem Gedanken
const FUERCHTENDE = {
  grundausstattung: false, ohneFaehigkeiten: ["testfaehigkeit"], faehigkeiten: ["furcht_schrecken"], werte: { pegel: 600, pp: 30 },
  skills: { fernsicht_lehrling: 2000, fernsicht_geselle: 4000, psi_allgemein_lehrling: 2000, psi_allgemein_geselle: 4000 },
};
const FURCHT_GESELLE = { ...FUERCHTENDE.skills, furcht_lehrling: 2000, furcht_geselle: 4000 };
const KONTROLLE_GESELLE = { ...FUERCHTENDE.skills, kontrolle_lehrling: 2000, kontrolle_geselle: 4000 };
const KONTROLLE_ALLE = { ...KONTROLLE_GESELLE, kontrolle_meister: 8000, kontrolle_goettlich: 16000 };
const FURCHT_ALLE = { ...FURCHT_GESELLE, furcht_meister: 8000, furcht_goettlich: 16000 };
const QUAELENDE = { ...FUERCHTENDE, faehigkeiten: ["qual_pein"] };
const QUAL_LEHRLING = { ...FUERCHTENDE.skills, qual_lehrling: 2000 };
const QUAL_MEISTER = { ...QUAL_LEHRLING, qual_geselle: 4000, qual_meister: 8000 };
const QUAL_ALLE = { ...QUAL_MEISTER, qual_goettlich: 16000 };

const TELEPATHIE_GESELLE = { ...FUERCHTENDE.skills, telepathie_lehrling: 2000, telepathie_geselle: 4000 };
const TELEPATHIE_ALLE = { ...TELEPATHIE_GESELLE, telepathie_meister: 8000, telepathie_goettlich: 16000 };
const STECHENDE = { ...FUERCHTENDE, faehigkeiten: [] }; // nur der Gedankenstich, den sie ohnehin kennt

// Stößt im leichten Rausch fort, wer ihr nahe kommt (Psychokinese); mit dem Bogen ohne Magie und Gedankenstich
const STOSSENDE = { ...FUERCHTENDE, faehigkeiten: ["psychokinese_fortstossen"] };
const PSYCHOKINESE_LEHRLING_1 = { ...FUERCHTENDE.skills, psychokinese_lehrling: 60 };
const PSYCHOKINESE_GESELLE = { ...FUERCHTENDE.skills, psychokinese_lehrling: 2000, psychokinese_geselle: 4000 };
const PSYCHOKINESE_MEISTER = { ...PSYCHOKINESE_GESELLE, psychokinese_meister: 8000 };
const PSYCHOKINESE_ALLE = { ...PSYCHOKINESE_MEISTER, psychokinese_goettlich: 16000 };
const psychokineseVarianten = (aufbau) => ({
  nur: { ...STOSSENDE, ...aufbau, faehigkeiten: [] },
  ohne: { ...STOSSENDE, ...aufbau },
  lehrling_1: { ...STOSSENDE, ...aufbau, skills: PSYCHOKINESE_LEHRLING_1 },
  geselle: { ...STOSSENDE, ...aufbau, skills: PSYCHOKINESE_GESELLE },
  meister: { ...STOSSENDE, ...aufbau, skills: PSYCHOKINESE_MEISTER },
  alle: { ...STOSSENDE, ...aufbau, skills: PSYCHOKINESE_ALLE },
});

// Blinzelt im leichten Rausch zum Feind (Dolch, Hammer) oder von ihm weg (Bogen); immer ohne Magie und Gedankenstich
const BLINZELNDE = { ...FUERCHTENDE, ohneFaehigkeiten: ["testfaehigkeit", "gedankenstich"], faehigkeiten: ["ortswechsel_blinzeln"] };
const ORTSWECHSEL_GESELLE = { ...FUERCHTENDE.skills, ortswechsel_lehrling: 2000, ortswechsel_geselle: 4000 };
const ORTSWECHSEL_MEISTER = { ...ORTSWECHSEL_GESELLE, ortswechsel_meister: 8000 };
const ortswechselVarianten = (waffen) => Object.fromEntries(Object.entries(waffen).flatMap(([waffe, aufbau]) => [
  [`${waffe}_nur`, { ...BLINZELNDE, ...aufbau, faehigkeiten: [] }],
  [`${waffe}_ohne`, { ...BLINZELNDE, ...aufbau }],
  [`${waffe}_geselle`, { ...BLINZELNDE, ...aufbau, skills: ORTSWECHSEL_GESELLE }],
  [`${waffe}_meister`, { ...BLINZELNDE, ...aufbau, skills: ORTSWECHSEL_MEISTER }],
]));

// Spezialisierung Dolch: Kurze Klingen bis zum Meister (Stufen 5, 4 und 3), dann Tier für Tier (EP der heutigen Ninkasi)
const DOLCH_OHNE = { nahkampf_allgemein_lehrling: 2000, nahkampf_allgemein_geselle: 2000, kurze_klingen_lehrling: 2000, kurze_klingen_geselle: 2000, kurze_klingen_meister: 2000 };
const DOLCH_GESELLE = { ...DOLCH_OHNE, dolch_lehrling: 4000, dolch_geselle: 8000 };
const DOLCH_MEISTER = { ...DOLCH_GESELLE, dolch_meister: 15000 };

// Spezialisierung Braupaddel: weit genug sehend, um anzustürmen, Wuchtwaffen bis zum Meister, dann Tier für Tier
const BRAUPADDEL_OHNE = {
  fernsicht_lehrling: 2000, fernsicht_geselle: 4000, nahkampf_allgemein_lehrling: 2000, nahkampf_allgemein_geselle: 2000,
  wuchtwaffen_lehrling: 2000, wuchtwaffen_geselle: 2000, wuchtwaffen_meister: 5000,
};
const BRAUPADDEL_GESELLE = { ...BRAUPADDEL_OHNE, braupaddel_lehrling: 4000, braupaddel_geselle: 8000 };
const BRAUPADDEL_MEISTER = { ...BRAUPADDEL_GESELLE, braupaddel_meister: 15000 };

// Spezialisierung Bogen: weit genug sehend, Spannwaffen bis zum Meister, dann Tier für Tier (EP der heutigen Ninkasi)
const BOGEN_OHNE = {
  fernsicht_lehrling: 2000, fernsicht_geselle: 4000, fernkampf_allgemein_lehrling: 4000, fernkampf_allgemein_geselle: 8000,
  spannwaffen_lehrling: 4000, spannwaffen_geselle: 8000, spannwaffen_meister: 15000,
};
const BOGEN_GESELLE = { ...BOGEN_OHNE, bogen_lehrling: 4000, bogen_geselle: 8000 };
const BOGEN_MEISTER = { ...BOGEN_GESELLE, bogen_meister: 15000 };

export default {
  essigbakterien: {
    text: "arena.essigbakterien", karte: "arena_offen", taktik: "nahkampf",
    wellen: [[{ typ: "essigbakterium", anzahl: 3 }]],
    varianten: {
      ninkasi: {
        nackt: {},
        geruestet: { ausruestung: ["fasshammer", "lederschuerze", "kupferhelm"] },
      },
      gegner: {
        drei: { wellen: [[{ typ: "essigbakterium", anzahl: 3 }]] },
        fuenf: { wellen: [[{ typ: "essigbakterium", anzahl: 5 }]] },
        // Affix mit Adjektiv: drei gereizte Essigbakterien (Probe für docs/Texte.md, Grammatik)
        gereizt: { wellen: [[{ typ: "essigbakterium", anzahl: 3, affixe: [{ zustand: "gereizt", chance: 100 }] }]] },
      },
    },
  },
  fernkaempfer: {
    text: "arena.fernkaempfer", karte: "arena_offen", taktik: "nahkampf",
    ninkasi: { gepaeck: [{ typ: "bier", anzahl: 2 }] },
    wellen: [[{ typ: "fernkaempfer_test" }], [{ typ: "fernkaempfer_test", anzahl: 2 }]],
  },
  engpass: {
    text: "arena.engpass", karte: "arena_gang", taktik: "nahkampf", abstand: 13,
    wellen: [[{ typ: "essigbakterium", anzahl: 6 }]],
  },
  // eine Reihe wie im Keller der Tiefe 1, ohne Rast zwischen den Wellen
  keller_reihe: {
    text: "arena.keller_reihe", karte: "arena_offen", taktik: "fernkampf",
    ninkasi: { gepaeck: [{ typ: "bier", anzahl: 3 }, { typ: "brandflasche", anzahl: 2 }] },
    population: { tabelle: "keller", tiefe: 1, wellen: 6 },
  },
  // jeder Eintrag der Population von Tiefe 1 einmal
  keller_alle: {
    text: "arena.keller_alle", karte: "arena_offen", taktik: "nahkampf",
    population: { tabelle: "keller", tiefe: 1, alle: true },
  },
  // Normierung (siehe docs/Wesen.md, Normierung): Ninkasi zu Beginn gegen ein bzw. drei Normwesen je Stärke
  normwesen: {
    text: "arena.normwesen", karte: "arena_offen", taktik: "nahkampf",
    wellen: [[{ typ: "normwesen_1" }]],
    varianten: {
      gegner: {
        s1: { wellen: [[{ typ: "normwesen_1" }]] },
        s2: { wellen: [[{ typ: "normwesen_2" }]] },
        s3: { wellen: [[{ typ: "normwesen_3" }]] },
        s4: { wellen: [[{ typ: "normwesen_4" }]] },
        s5: { wellen: [[{ typ: "normwesen_5" }]] },
      },
    },
  },
  // Prüfwaffen und Prüfrüstungen (Ziele und Messwerte in docs/Entwicklung.md, Messwerte)
  pruefwaffen: {
    text: "arena.pruefwaffen", karte: "arena_offen", taktik: "nahkampf",
    ninkasi: { grundausstattung: false },
    wellen: [[{ typ: "normwesen_3" }]],
    varianten: {
      ninkasi: WAFFEN,
      gegner: {
        s1: { wellen: [[{ typ: "normwesen_1" }]] },
        s2: { wellen: [[{ typ: "normwesen_2" }]] },
        s3: { wellen: [[{ typ: "normwesen_3" }]] },
        s4: { wellen: [[{ typ: "normwesen_4" }]] },
        s5: { wellen: [[{ typ: "normwesen_5" }]] },
      },
    },
  },
  pruefwaffen_drei: {
    text: "arena.pruefwaffen_drei", karte: "arena_offen", taktik: "nahkampf",
    ninkasi: { grundausstattung: false },
    wellen: [[{ typ: "normwesen_2", anzahl: 3 }]],
    varianten: {
      ninkasi: WAFFEN,
      gegner: {
        s1: { wellen: [[{ typ: "normwesen_1", anzahl: 3 }]] },
        s2: { wellen: [[{ typ: "normwesen_2", anzahl: 3 }]] },
        s3: { wellen: [[{ typ: "normwesen_3", anzahl: 3 }]] },
        s4: { wellen: [[{ typ: "normwesen_4", anzahl: 3 }]] },
      },
    },
  },
  // immer mit dem Prüfschwert, damit nur die Rüstung wechselt
  pruefruestung: {
    text: "arena.pruefruestung", karte: "arena_offen", taktik: "nahkampf",
    ninkasi: { grundausstattung: false, ausruestung: ["pruefschwert"] },
    wellen: [[{ typ: "normwesen_3" }]],
    varianten: {
      ninkasi: RUESTUNGEN,
      gegner: {
        s2: { wellen: [[{ typ: "normwesen_2" }]] },
        s3: { wellen: [[{ typ: "normwesen_3" }]] },
        s4: { wellen: [[{ typ: "normwesen_4" }]] },
        drei_s2: { wellen: [[{ typ: "normwesen_2", anzahl: 3 }]] },
      },
    },
  },
  // fünf Wellen ohne Erholung: Rüstung lohnt, wenn sich die Treffer über mehrere Kämpfe summieren
  kette: {
    text: "arena.kette", karte: "arena_offen", taktik: "nahkampf",
    ninkasi: { grundausstattung: false, ausruestung: ["pruefschwert"] },
    wellen: [
      [{ typ: "normwesen_2", anzahl: 2 }], [{ typ: "normwesen_3" }], [{ typ: "normwesen_2", anzahl: 2 }],
      [{ typ: "normwesen_3", anzahl: 2 }], [{ typ: "normwesen_4" }],
    ],
    varianten: {
      ninkasi: {
        ohne: { ausruestung: ["pruefschwert"] },
        leicht: { ausruestung: ["pruefschwert", "polsterrock"] },
        schwer: { ausruestung: ["pruefschwert", "plattenharnisch"] },
      },
    },
  },
  // Wurfwaffen auf Abstand, danach Nahkampf mit der Faust
  wurfwaffen: {
    text: "arena.wurfwaffen", karte: "arena_offen", taktik: "fernkampf", abstand: 8,
    ninkasi: { grundausstattung: false, gepaeck: [{ typ: "wurfmesser", anzahl: 5 }] },
    wellen: [[{ typ: "normwesen_3" }]],
    varianten: {
      ninkasi: {
        faust: { gepaeck: [] },
        wurfmesser: { gepaeck: [{ typ: "wurfmesser", anzahl: 5 }] },
        wurfspeere: { gepaeck: [{ typ: "wurfspeer", anzahl: 2 }] },
      },
      gegner: {
        s2: { wellen: [[{ typ: "normwesen_2" }]] },
        s3: { wellen: [[{ typ: "normwesen_3" }]] },
        drei_s2: { wellen: [[{ typ: "normwesen_2", anzahl: 3 }]] },
      },
    },
  },
  // Fernwaffen auf Abstand, je Gattung eine Probe; leer gefunden, also lädt sie vor dem ersten Schuss nach
  fernwaffen: {
    text: "arena.fernwaffen", karte: "arena_offen", taktik: "fernkampf", abstand: 8,
    ninkasi: { grundausstattung: false, ausruestung: ["kurzbogen"], gepaeck: [{ typ: "pfeil", anzahl: 20 }] },
    wellen: [[{ typ: "normwesen_3" }]],
    varianten: {
      ninkasi: {
        schleuder: { ausruestung: ["schleuder"], gepaeck: [{ typ: "schleuderstein", anzahl: 20 }] },
        kurzbogen: { ausruestung: ["kurzbogen"], gepaeck: [{ typ: "pfeil", anzahl: 20 }] },
        armbrust: { ausruestung: ["armbrust"], gepaeck: [{ typ: "bolzen", anzahl: 20 }] },
        pistole: { ausruestung: ["pistole"], gepaeck: [{ typ: "kugel", anzahl: 24 }] },
        druckkanone: { ausruestung: ["druckkanone"], gepaeck: [] },
        laser: { ausruestung: ["laser"], gepaeck: [{ typ: "zelle", anzahl: 40 }] },
      },
      gegner: {
        s2: { wellen: [[{ typ: "normwesen_2" }]] },
        s3: { wellen: [[{ typ: "normwesen_3" }]] },
        drei_s2: { wellen: [[{ typ: "normwesen_2", anzahl: 3 }]] },
      },
    },
  },
  // Die Archetypen (datenproben/arenamuster.js) mit gleichem Budget an EP, ohne die Grundausstattung; das Werkzeug setzt
  // ein anderes Budget mit --ep
  archetypen: {
    text: "arena.archetypen", karte: "arena_offen", taktik: "nahkampf",
    ninkasi: { grundausstattung: false, muster: "brauserkerin", ep: 2500 },
    wellen: [[{ typ: "normwesen_3" }]],
    varianten: {
      ninkasi: {
        brauserkerin: { muster: "brauserkerin" },
        meuchelmoerderin: { muster: "meuchelmoerderin" },
        jaegerin: { muster: "jaegerin" },
        brau_magierin: { muster: "brau_magierin" },
        rausch_seherin: { muster: "rausch_seherin" },
        ringerin: { muster: "ringerin" },
      },
      gegner: {
        s2: { wellen: [[{ typ: "normwesen_2" }]] },
        s3: { wellen: [[{ typ: "normwesen_3" }]] },
        s4: { wellen: [[{ typ: "normwesen_4" }]] },
        drei_s2: { wellen: [[{ typ: "normwesen_2", anzahl: 3 }]] },
        // hart genug, dass auch ein Muster mit 2500 EP stirbt: trennt Sets, die erst in Lebensgefahr wirken
        drei_s4: { wellen: [[{ typ: "normwesen_4", anzahl: 3 }]] },
      },
    },
  },
  // Spezialisierung Dolch (daten/skills.js): Gruppen für die Mordserie, Gepanzerte für Schaden und Zwischen die Rippen
  dolch: {
    text: "arena.dolch", karte: "arena_offen", taktik: "nahkampf",
    ninkasi: {},
    wellen: [[{ typ: "normwesen_4", anzahl: 3 }]],
    varianten: {
      ninkasi: {
        ohne: { skills: DOLCH_OHNE },
        lehrling_1: { skills: { ...DOLCH_OHNE, dolch_lehrling: 110 } },
        lehrling: { skills: { ...DOLCH_OHNE, dolch_lehrling: 4000 } },
        geselle: { skills: DOLCH_GESELLE },
        meister: { skills: DOLCH_MEISTER },
        goettlich_1: { skills: { ...DOLCH_MEISTER, dolch_goettlich: 420 } },
        goettlich: { skills: { ...DOLCH_MEISTER, dolch_goettlich: 15000 } },
      },
      gegner: {
        drei_s4: { wellen: [[{ typ: "normwesen_4", anzahl: 3 }]] },
        fuenf_s4: { wellen: [[{ typ: "normwesen_4", anzahl: 5 }]] },
        gepanzert: { wellen: [[{ typ: "normwesen_4_gepanzert", anzahl: 3 }]] },
      },
    },
  },
  // Spezialisierung Braupaddel (daten/skills.js): aus der Ferne angestürmte Gruppen
  braupaddel: {
    text: "arena.braupaddel", karte: "arena_offen", taktik: "nahkampf", abstand: 8,
    ninkasi: { grundausstattung: false, ausruestung: ["braupaddel"] },
    wellen: [[{ typ: "normwesen_4", anzahl: 5 }]],
    varianten: {
      ninkasi: {
        ohne: { skills: BRAUPADDEL_OHNE },
        lehrling_1: { skills: { ...BRAUPADDEL_OHNE, braupaddel_lehrling: 110 } },
        lehrling: { skills: { ...BRAUPADDEL_OHNE, braupaddel_lehrling: 4000 } },
        geselle: { skills: BRAUPADDEL_GESELLE },
        meister: { skills: BRAUPADDEL_MEISTER },
        goettlich_1: { skills: { ...BRAUPADDEL_MEISTER, braupaddel_goettlich: 420 } },
        goettlich: { skills: { ...BRAUPADDEL_MEISTER, braupaddel_goettlich: 15000 } },
      },
      gegner: {
        fuenf_s4: { wellen: [[{ typ: "normwesen_4", anzahl: 5 }]] },
        fuenf_s5: { wellen: [[{ typ: "normwesen_5", anzahl: 5 }]] },
      },
    },
  },
  // Spezialisierung Bogen (daten/skills.js): Gruppen, die Ninkasi erreichen, bevor sie fallen
  bogen: {
    text: "arena.bogen", karte: "arena_offen", taktik: "schiessen", abstand: 5,
    ninkasi: { grundausstattung: false, ohneFaehigkeiten: ["testfaehigkeit", "gedankenstich"], ausruestung: ["kurzbogen"], gepaeck: [{ typ: "pfeil", anzahl: 40 }] },
    wellen: [[{ typ: "normwesen_5", anzahl: 3 }]],
    varianten: {
      ninkasi: {
        ohne: { skills: BOGEN_OHNE },
        lehrling_1: { skills: { ...BOGEN_OHNE, bogen_lehrling: 110 } },
        lehrling: { skills: { ...BOGEN_OHNE, bogen_lehrling: 4000 } },
        geselle: { skills: BOGEN_GESELLE },
        meister: { skills: BOGEN_MEISTER },
        goettlich_1: { skills: { ...BOGEN_MEISTER, bogen_goettlich: 420 } },
        goettlich: { skills: { ...BOGEN_MEISTER, bogen_goettlich: 15000 } },
      },
      gegner: {
        drei_s5: { wellen: [[{ typ: "normwesen_5", anzahl: 3 }]] },
        fuenf_s5: { wellen: [[{ typ: "normwesen_5", anzahl: 5 }]] },
      },
    },
  },
  // Letzter Stand (daten/skills.js): Ninkasi mit der Grundausstattung und zwei Bier gegen drei Normwesen, die sie oft
  // töten, ohne und mit Letzter Stand auf Stufe 1 (190 EP für die heutige Ninkasi)
  letzter_stand: {
    text: "arena.letzter_stand", karte: "arena_offen", taktik: "nahkampf",
    ninkasi: { gepaeck: [{ typ: "bier", anzahl: 2 }] },
    wellen: [[{ typ: "normwesen_3", anzahl: 3 }]],
    varianten: {
      ninkasi: {
        ohne: { gepaeck: [{ typ: "bier", anzahl: 2 }] },
        mit: { gepaeck: [{ typ: "bier", anzahl: 2 }], skills: { letzter_stand: 200 } },
      },
      gegner: {
        drei_s3: { wellen: [[{ typ: "normwesen_3", anzahl: 3 }]] },
        drei_s4: { wellen: [[{ typ: "normwesen_4", anzahl: 3 }]] },
      },
    },
  },
  // Entrinnen gegen zwei Bombenwerferinnen (Prüfexplosion mit halbem Schaden nach dem Ausweichen); Ninkasi mit dem
  // Dolch und vollem Ausweichen (Lehrling 5), ohne Entrinnen, mit dem Lehrling 5 und mit beiden Tiers 5
  entrinnen: {
    text: "arena.entrinnen", karte: "arena_offen", taktik: "nahkampf",
    ninkasi: { skills: { ausweichen_lehrling: 2000 } },
    wellen: [[{ typ: "bombenwerferin_test", anzahl: 2 }]],
    varianten: {
      ninkasi: {
        ohne: { skills: { ausweichen_lehrling: 2000 } },
        lehrling: { skills: { ausweichen_lehrling: 2000, entrinnen_lehrling: 2000 } },
        beide: { skills: { ausweichen_lehrling: 2000, entrinnen_lehrling: 2000, entrinnen_geselle: 4000 } },
      },
    },
  },
  // Alchemie (daten/skills.js): Ninkasi wirft vier Feuergifte Grad 3 auf drei Normwesen, ohne das Set, mit Lehrling und
  // Geselle 5 und mit allen vier Tiers 5; ohne Zauber und Grundausstattung, damit nur das Gebraute und die Faust wirken
  alchemie: {
    text: "arena.alchemie", karte: "arena_offen", taktik: "fernkampf",
    ninkasi: ALCHEMISTIN,
    wellen: [[{ typ: "normwesen_3", anzahl: 3 }]],
    varianten: {
      ninkasi: {
        ohne: ALCHEMISTIN,
        geselle: { ...ALCHEMISTIN, skills: ALCHEMIE_GESELLE },
        alle: { ...ALCHEMISTIN, skills: { ...ALCHEMIE_GESELLE, alchemie_meister: 8000, alchemie_goettlich: 16000 } },
      },
      gegner: {
        drei_s3: { wellen: [[{ typ: "normwesen_3", anzahl: 3 }]] },
        drei_s4: { wellen: [[{ typ: "normwesen_4", anzahl: 3 }]] },
      },
    },
  },
  // Bann (daten/skills.js): Ninkasi bannt mit der Trägheit und zaubert, ohne das Set, mit Lehrling und Geselle 5 und mit
  // allen vier Tiers 5, gegen ein starkes und gegen drei Normwesen aus 8 Feldern Abstand
  bann: {
    text: "arena.bann", karte: "arena_offen", taktik: "fernkampf", abstand: 8,
    ninkasi: BANNENDE,
    wellen: [[{ typ: "normwesen_4" }]],
    varianten: {
      ninkasi: {
        ohne: BANNENDE,
        geselle: { ...BANNENDE, skills: BANN_GESELLE },
        alle: { ...BANNENDE, skills: { ...BANN_GESELLE, bann_meister: 8000, bann_goettlich: 16000 } },
      },
      gegner: {
        s5: { wellen: [[{ typ: "normwesen_5" }]] },
        drei_s3: { wellen: [[{ typ: "normwesen_3", anzahl: 3 }]] },
      },
    },
  },
  // Segen und Fluch (daten/skills.js): das Schwert allein und mit je einem Zauber, ohne das Set, mit Lehrling und Geselle 5
  // und mit allen vier Tiers 5; gegen ein Normwesen, drei und zwei gepanzerte (für den Fluch der Blöße)
  segen_und_fluch: {
    text: "arena.segen_und_fluch", karte: "arena_offen", taktik: "segnen", abstand: 6,
    ninkasi: SEGNENDE,
    wellen: [[{ typ: "normwesen_4", anzahl: 3 }]],
    varianten: {
      ninkasi: { ohne_zauber: {}, ...SEGEN_VARIANTEN },
      gegner: {
        s5: { wellen: [[{ typ: "normwesen_5" }]] },
        drei_s4: { wellen: [[{ typ: "normwesen_4", anzahl: 3 }]] },
        gepanzert: { wellen: [[{ typ: "normwesen_4_gepanzert", anzahl: 2 }]] },
      },
    },
  },
  // Furcht (daten/skills.js): der Gedankenstich allein, dazu der Schrecken ohne das Set, mit Lehrling und Geselle 5 und mit
  // allen vier Tiers 5, mit allen Tiers auch Grauen und Schreckensglanz, aus 8 Feldern Abstand
  furcht: {
    text: "arena.furcht", karte: "arena_offen", taktik: "fernkampf", abstand: 8,
    ninkasi: FUERCHTENDE,
    wellen: [[{ typ: "normwesen_5" }]],
    varianten: {
      ninkasi: {
        nur_stich: { ...FUERCHTENDE, faehigkeiten: [] },
        ohne: FUERCHTENDE,
        geselle: { ...FUERCHTENDE, skills: FURCHT_GESELLE },
        alle: { ...FUERCHTENDE, skills: FURCHT_ALLE },
        grauen: { ...FUERCHTENDE, faehigkeiten: ["furcht_grauen"], skills: FURCHT_ALLE },
        glanz: { ...FUERCHTENDE, faehigkeiten: ["furcht_schreckensglanz"], skills: FURCHT_ALLE },
      },
      gegner: {
        s5: { wellen: [[{ typ: "normwesen_5" }]] },
        drei_s3: { wellen: [[{ typ: "normwesen_3", anzahl: 3 }]] },
      },
    },
  },
  // Qual (daten/skills.js): der Gedankenstich allein, dazu die Pein ohne das Set, mit Lehrling 1 und 5, bis zum Meister 5
  // und mit allen vier Tiers 5, aus 8 Feldern Abstand
  qual: {
    text: "arena.qual", karte: "arena_offen", taktik: "fernkampf", abstand: 8,
    ninkasi: QUAELENDE,
    wellen: [[{ typ: "normwesen_5" }]],
    varianten: {
      ninkasi: {
        nur_stich: { ...QUAELENDE, faehigkeiten: [] },
        ohne: QUAELENDE,
        lehrling_1: { ...QUAELENDE, skills: { ...FUERCHTENDE.skills, qual_lehrling: 60 } },
        lehrling_5: { ...QUAELENDE, skills: QUAL_LEHRLING },
        meister: { ...QUAELENDE, skills: QUAL_MEISTER },
        alle: { ...QUAELENDE, skills: QUAL_ALLE },
      },
      gegner: {
        s4: { wellen: [[{ typ: "normwesen_4" }]] },
        s5: { wellen: [[{ typ: "normwesen_5" }]] },
        drei_s3: { wellen: [[{ typ: "normwesen_3", anzahl: 3 }]] },
      },
    },
  },
  // Ortswechsel (daten/skills.js): je Waffe ohne Blinzeln, mit Blinzeln ohne das Set, mit Lehrling und Geselle 5 und bis zum
  // Meister 5, aus 8 Feldern Abstand; Dolch und Hammer springen an, der Bogen setzt sich ab (eigene Arena, weil die
  // Taktik zur Arena gehört); Durch die Wand (göttlich) misst eine offene Arena nicht
  ortswechsel: {
    text: "arena.ortswechsel", karte: "arena_offen", taktik: "nahkampf", abstand: 8,
    ninkasi: BLINZELNDE,
    wellen: [[{ typ: "normwesen_3", anzahl: 3 }]],
    varianten: {
      ninkasi: ortswechselVarianten({ dolch: { ausruestung: ["dolch"] }, hammer: { ausruestung: ["fasshammer"] } }),
      gegner: {
        s5: { wellen: [[{ typ: "normwesen_5" }]] },
        drei_s3: { wellen: [[{ typ: "normwesen_3", anzahl: 3 }]] },
      },
    },
  },
  ortswechsel_bogen: {
    text: "arena.ortswechsel_bogen", karte: "arena_offen", taktik: "fernkampf", abstand: 8,
    ninkasi: BLINZELNDE,
    wellen: [[{ typ: "normwesen_5", anzahl: 3 }]],
    varianten: { ninkasi: ortswechselVarianten({ bogen: { ausruestung: ["kurzbogen"], gepaeck: [{ typ: "pfeil", anzahl: 30 }] } }) },
  },
  // Telepathie (daten/skills.js): der Gedankenstich ohne das Set, mit Lehrling 1, Lehrling und Geselle 5 und allen Tiers 5,
  // aus 8 Feldern Abstand; die Traumdeuterinnen sind Wesen mit Psi. Um die Ecke kämpft die Taktik nicht, das prüfen die Tests
  telepathie: {
    text: "arena.telepathie", karte: "arena_offen", taktik: "fernkampf", abstand: 8,
    ninkasi: STECHENDE,
    wellen: [[{ typ: "normwesen_4" }]],
    varianten: {
      ninkasi: {
        ohne: STECHENDE,
        lehrling_1: { ...STECHENDE, skills: { ...FUERCHTENDE.skills, telepathie_lehrling: 60 } },
        geselle: { ...STECHENDE, skills: TELEPATHIE_GESELLE },
        alle: { ...STECHENDE, skills: TELEPATHIE_ALLE },
      },
      gegner: {
        s4: { wellen: [[{ typ: "normwesen_4" }]] },
        s5: { wellen: [[{ typ: "normwesen_5" }]] },
        drei_s3: { wellen: [[{ typ: "normwesen_3", anzahl: 3 }]] },
        traumdeuterinnen: { wellen: [[{ typ: "traumdeuterin", anzahl: 2 }]] },
      },
    },
  },
  // Psychokinese (daten/skills.js): ohne Fortstoßen, mit ihm ohne das Set, mit Lehrling 1, bis zum Gesellen, zum Meister und
  // mit allen Tiers 5, aus 8 Feldern Abstand; die Schützinnen prüfen das Ablenken, der Bogen steht in eigener Arena
  psychokinese: {
    text: "arena.psychokinese", karte: "arena_offen", taktik: "fernkampf", abstand: 8,
    ninkasi: STOSSENDE,
    wellen: [[{ typ: "normwesen_3", anzahl: 3 }]],
    varianten: {
      ninkasi: psychokineseVarianten({}),
      gegner: {
        s5: { wellen: [[{ typ: "normwesen_5" }]] },
        drei_s3: { wellen: [[{ typ: "normwesen_3", anzahl: 3 }]] },
        schuetzinnen: { wellen: [[{ typ: "schuetzin_test", anzahl: 2 }]] },
      },
    },
  },
  psychokinese_bogen: {
    text: "arena.psychokinese_bogen", karte: "arena_offen", taktik: "fernkampf", abstand: 8,
    ninkasi: STOSSENDE,
    wellen: [[{ typ: "normwesen_5", anzahl: 3 }]],
    varianten: { ninkasi: psychokineseVarianten({ ohneFaehigkeiten: ["testfaehigkeit", "gedankenstich"], ausruestung: ["kurzbogen"], gepaeck: [{ typ: "pfeil", anzahl: 30 }] }) },
  },
  // Kontrolle (daten/skills.js): der Gedankenstich allein, dazu die Beherrschung ohne das Set, mit Lehrling und Geselle 5
  // und mit allen vier Tiers 5, mit allen Tiers auch Zwietracht und Liebe, aus 8 Feldern Abstand; mit --karte arena_gang
  // kommen die Gegner einzeln, und die erste Beherrschte steht als Schild im Gang
  kontrolle: {
    text: "arena.kontrolle", karte: "arena_offen", taktik: "fernkampf", abstand: 8,
    ninkasi: { ...FUERCHTENDE, faehigkeiten: ["kontrolle_beherrschung"] },
    wellen: [[{ typ: "normwesen_3", anzahl: 3 }]],
    varianten: {
      ninkasi: {
        nur_stich: { faehigkeiten: [] },
        ohne: {},
        geselle: { skills: KONTROLLE_GESELLE },
        alle: { skills: KONTROLLE_ALLE },
        zwietracht: { faehigkeiten: ["kontrolle_zwietracht"], skills: KONTROLLE_ALLE },
        liebe: { faehigkeiten: ["kontrolle_liebe"], skills: KONTROLLE_ALLE },
      },
      gegner: {
        s5: { wellen: [[{ typ: "normwesen_5" }]] },
        drei_s3: { wellen: [[{ typ: "normwesen_3", anzahl: 3 }]] },
        drei_s4: { wellen: [[{ typ: "normwesen_4", anzahl: 3 }]] },
        fuenf_s3: { wellen: [[{ typ: "normwesen_3", anzahl: 5 }]] },
      },
    },
  },
  // Ninkasi mit der Grundausstattung gegen eine Schützin, die Abstand hält
  schuetzin: {
    text: "arena.schuetzin", karte: "arena_offen", taktik: "fernkampf", abstand: 6,
    wellen: [[{ typ: "schuetzin_test" }]],
  },
  // Schwanz- und Schleimmonster (Stärke 3) je allein, mit dem Dolch der Grundausstattung
  monster: {
    text: "arena.monster", karte: "arena_offen", taktik: "nahkampf",
    wellen: [[{ typ: "schwanzmonster" }]],
    varianten: {
      gegner: {
        schwanz: { wellen: [[{ typ: "schwanzmonster" }]] },
        schleim: { wellen: [[{ typ: "schleimmonster" }]] },
        normwesen: { wellen: [[{ typ: "normwesen_3" }]] },
      },
    },
  },
  beschwoerung: {
    text: "arena.beschwoerung", karte: "arena_offen", taktik: "segnen", abstand: 6,
    ninkasi: SEGNENDE,
    wellen: [[{ typ: "normwesen_4", anzahl: 3 }]],
    varianten: { ninkasi: beschwoerungVarianten(SEGNENDE) },
  },
  beschwoerung_fern: {
    text: "arena.beschwoerung_fern", karte: "arena_offen", taktik: "fernkampf", abstand: 6,
    ninkasi: { ...BANNENDE, faehigkeiten: [] },
    wellen: [[{ typ: "normwesen_3", anzahl: 3 }]],
    varianten: { ninkasi: beschwoerungVarianten(BANNENDE) },
  },
  normwesen_drei: {
    text: "arena.normwesen_drei", karte: "arena_offen", taktik: "nahkampf",
    wellen: [[{ typ: "normwesen_1", anzahl: 3 }]],
    varianten: {
      gegner: {
        s1: { wellen: [[{ typ: "normwesen_1", anzahl: 3 }]] },
        s2: { wellen: [[{ typ: "normwesen_2", anzahl: 3 }]] },
        s3: { wellen: [[{ typ: "normwesen_3", anzahl: 3 }]] },
        s4: { wellen: [[{ typ: "normwesen_4", anzahl: 3 }]] },
        s5: { wellen: [[{ typ: "normwesen_5", anzahl: 3 }]] },
      },
    },
  },
};
