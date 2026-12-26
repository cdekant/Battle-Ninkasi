// Gegner. Einträge mit "abstrakt: true" sind Vorlagen, "vorlage" erbt von ihnen.
export default {
  bakterium: {
    abstrakt: true,
    fraktion: "verderber",
    tueren: "nicht", // Mikroorganismen öffnen keine Türen
    ki: { modul: "jagen", letzteBekanntePosition: null },
    sicht: { reichweite: 7 },
    spueren: { reichweite: 3 }, // spüren Beute ohne Licht, mit 3 nie durch Wände (src/systeme/sinne.js), vorläufig
  },

  // Mikroorganismen mit Kultur (src/systeme/kulturen.js): neutral, langsam; wer neben ihnen steht, gewinnt die Kultur
  mikrobe: {
    abstrakt: true,
    fraktion: "mikroben",
    tueren: "nicht",
    ki: { modul: "jagen", letzteBekanntePosition: null },
    sicht: { reichweite: 5 },
    spueren: { reichweite: 3 },
  },
  // Wilde Hefe der ersten Ebenen: gibt die Kultur wilde_hefe, bewegt sich halb so schnell wie die Norm; tiefer mit
  // Merkmalen (datenproben/zustaende.js, populationen.js); vorläufig
  wilde_hefe: {
    vorlage: "mikrobe",
    text: "wesen.wilde_hefe",
    kultur: "wilde_hefe",
    werte: { lp: { grundwert: 8 } },
    ep: 15,
    kosten: { bewegen: 200 },
    angriffe: [{ name: "biss", genauigkeit: 40, effekt: "biss_klein" }],
  },

  // Stärke 1 der Normierung (daten/regeln.js normierung, werkzeuge/normierung.js)
  essigbakterium: {
    vorlage: "bakterium",
    text: "wesen.essigbakterium",
    werte: { lp: { grundwert: 15 } },
    ep: 35, // gebundene EP beim Tod (src/systeme/lernen.js), vorläufig
    angriffe: [{ name: "biss", genauigkeit: 47, effekt: "biss_klein" }],
  },

  // Testgegner für die KI mit Fähigkeiten und Gepäck: hält Abstand, spuckt, kündigt einen Säureschwall an und trinkt
  // bei wenig LP sein Bier; vorläufig
  fernkaempfer_test: {
    vorlage: "bakterium",
    text: "wesen.fernkaempfer_test",
    werte: { lp: { grundwert: 22 } },
    ep: 70,
    angriffe: [{ name: "biss", genauigkeit: 47, effekt: "biss_mittel" }], // Stärke 2 der Normierung, dazu die Fernangriffe
    faehigkeiten: ["saeurespucke", "saeureschwall"],
    ausstattung: [{ typ: "bier" }],
    ki: {
      // der Reihe nach (wahl "erste"): unter 80 % LP zur Hälfte trinken, sonst Schwall, Spucke, Abstand halten, nachsetzen
      handlungen: [
        { handlung: "nutzen", zweck: "heilen", chance: 50, bewertung: [{ eingabe: "eigeneLpProzent", kurve: "heilenNachLp" }] },
        { handlung: "faehigkeit", name: "saeureschwall", chance: 30, abstandAb: 2, abstandBis: 5 },
        { handlung: "faehigkeit", name: "saeurespucke", abstandAb: 2 },
        { handlung: "abstand_halten", abstand: 3 },
      ],
    },
  },

  // Schaummonster (Tile von dpd): Stärke 4 der Normierung, doppelt so stark wie der Fernkämpfer-Test, aber sehr langsam
  // (Bewegen 300 gegen die Norm 100, Ninkasi 120) und immer allein; kündigt in bis zu 2 Feldern Abstand den Schaumstoß
  // an, der auf 2x2 Feldern leicht trifft und verlangsamt, damit es aufholt; vorläufig
  schaummonster: {
    text: "wesen.schaummonster",
    fraktion: "verderber",
    tueren: "nicht",
    werte: { lp: { grundwert: 45 } },
    ep: 280,
    kosten: { bewegen: 300 },
    angriffe: [{ name: "schaumwalze", genauigkeit: 47, effekt: "normschlag_4" }],
    faehigkeiten: ["schaumstoss"],
    sicht: { reichweite: 7 },
    spueren: { reichweite: 3 },
    ki: {
      modul: "jagen", letzteBekanntePosition: null,
      handlungen: [{ handlung: "faehigkeit", name: "schaumstoss", chance: 50, abstandBis: 2 }],
    },
  },

  // Schwanzmonster (Tile von dpd): Stärke 3 der Normierung, kämpft auf Abstand; stößt Ninkasi mit dem Schwanz weg, wenn
  // sie daneben steht, hält sie auf 2 Felder mit dem Schwanz fest (Zustand festgehalten, daten/zustaende.js) und
  // bewirft sie mit Schleim; weicht auf 2 Felder zurück und wartet dort, so löst es den Griff nicht selbst; vorläufig
  schwanzmonster: {
    vorlage: "normwesen",
    text: "wesen.schwanzmonster",
    werte: { lp: { grundwert: 30 } },
    ep: 140,
    angriffe: [{ name: "schwanzhieb", genauigkeit: 47, effekt: "normschlag_2" }],
    faehigkeiten: ["schwanzstoss", "schwanzgriff", "schleimwurf"],
    ki: {
      modul: "jagen", letzteBekanntePosition: null,
      handlungen: [
        { handlung: "faehigkeit", name: "schwanzstoss", abstandBis: 1 },
        { handlung: "faehigkeit", name: "schwanzgriff", abstandAb: 2, abstandBis: 2 },
        { handlung: "faehigkeit", name: "schleimwurf", abstandAb: 2 },
        { handlung: "abstand_halten", abstand: 2 },
      ],
    },
  },

  // Schleimmonster (Tile von mad): Stärke 3 der Normierung im Nahkampf; umschlingt mit etwas weniger Schaden als die
  // Norm und betäubt mit 25 % für 50 Zeiteinheiten (ein halber Welttick); öffnet keine Türen; vorläufig
  schleimmonster: {
    vorlage: "normwesen",
    text: "wesen.schleimmonster",
    tueren: "nicht",
    werte: { lp: { grundwert: 30 } },
    ep: 140,
    angriffe: [{ name: "umschlingen", genauigkeit: 47, effekt: "umschlingen" }],
  },

  // Schützin mit Schleuder (src/systeme/fernkampf.js): Stärke 2 der Normierung im Nahkampf, dazu der Schuss; schießt aus
  // Abstand, hält ihn, wenn sie kann, und schlägt zu, wenn Ninkasi daneben steht; in keiner Population, nur in der Arena
  schuetzin_test: {
    vorlage: "normwesen",
    text: "wesen.schuetzin_test",
    werte: { lp: { grundwert: 22 } },
    ep: 70,
    plaetze: { hand: 2 },
    angriffe: [{ name: "normschlag", genauigkeit: 47, effekt: "normschlag_2" }],
    ausstattung: [{ typ: "schleuder", angelegt: true }, { typ: "schleuderstein", anzahl: 12 }],
    ki: {
      modul: "jagen", letzteBekanntePosition: null,
      handlungen: [
        { handlung: "schiessen", abstandAb: 2 },
        { handlung: "abstand_halten", abstand: 4 },
      ],
    },
  },

  // Bombenwerferin: Stärke 3 der Normierung im Nahkampf, wirft aus Abstand die Prüfexplosion (Set Entrinnen) und hält
  // Abstand; in keiner Population, nur in der Arena entrinnen
  bombenwerferin_test: {
    vorlage: "normwesen",
    text: "wesen.bombenwerferin_test",
    werte: { lp: { grundwert: 30 } },
    ep: 140,
    angriffe: [{ name: "normschlag", genauigkeit: 47, effekt: "normschlag_3" }],
    faehigkeiten: ["pruefexplosion"],
    ki: {
      modul: "jagen", letzteBekanntePosition: null,
      handlungen: [
        { handlung: "faehigkeit", name: "pruefexplosion", abstandAb: 2, abstandBis: 5 },
        { handlung: "abstand_halten", abstand: 3 },
      ],
    },
  },

  // Bannweberin (Set Bann): Stärke 2 der Normierung, bannt aus Abstand mit dem Jähzorn, Ninkasi greift dann das nächste
  // Wesen an, wer es auch sei; ihre MP reichen für drei Zauber, ohne Skills misslingt ihr jeder vierte; vorläufig
  bannweberin: {
    vorlage: "normwesen",
    text: "wesen.bannweberin",
    werte: { lp: { grundwert: 22 }, mp: { grundwert: 30 } },
    ep: 70,
    angriffe: [{ name: "normschlag", genauigkeit: 47, effekt: "normschlag_2" }],
    faehigkeiten: ["bann_jaehzorn"],
    ki: {
      modul: "jagen", letzteBekanntePosition: null,
      handlungen: [
        { handlung: "faehigkeit", name: "bann_jaehzorn", abstandAb: 2 },
        { handlung: "abstand_halten", abstand: 4 },
      ],
    },
  },

  // Fluchpriesterin (Set Segen und Fluch): Stärke 2 der Normierung, verflucht Ninkasi aus Abstand mit Schwäche und Blöße,
  // gegen die die Magieabwehr (Meister) hilft; ihre MP reichen für drei Zauber, ohne Skills misslingt ihr jeder vierte; vorläufig
  fluchpriesterin: {
    vorlage: "normwesen",
    text: "wesen.fluchpriesterin",
    werte: { lp: { grundwert: 22 }, mp: { grundwert: 30 } },
    ep: 70,
    angriffe: [{ name: "normschlag", genauigkeit: 47, effekt: "normschlag_2" }],
    faehigkeiten: ["fluch_schwaeche", "fluch_bloesse"],
    ki: {
      modul: "jagen", letzteBekanntePosition: null,
      handlungen: [
        { handlung: "nutzen", zweck: "verfluchen", abstandAb: 2 },
        { handlung: "abstand_halten", abstand: 4 },
      ],
    },
  },

  // Klagegeist (Set Furcht): Stärke 2 der Normierung, jagt Ninkasi aus Abstand Schrecken ein, sie flieht dann vor ihm, bis
  // jemand sie angreift; seine PP reichen für drei Versuche, ohne Skill und Pegel misslingt gut die Hälfte; vorläufig
  klagegeist: {
    vorlage: "normwesen",
    text: "wesen.klagegeist",
    werte: { lp: { grundwert: 22 }, pp: { grundwert: 30 } },
    ep: 70,
    angriffe: [{ name: "normschlag", genauigkeit: 47, effekt: "normschlag_2" }],
    faehigkeiten: ["furcht_schrecken"],
    ki: {
      modul: "jagen", letzteBekanntePosition: null,
      handlungen: [{ handlung: "faehigkeit", name: "furcht_schrecken", abstandAb: 2 }],
    },
  },

  // Traumdeuterin (Set Telepathie): Stärke 2 der Normierung, sticht aus Abstand mit dem Gedankenstich, gegen den die
  // Willenskraft hilft; ihre PP reichen für drei, nüchtern misslingt ihr fast jeder dritte; mit PP ein Wesen, das Ninkasis
  // Telepathie durch Wände spürt; vorläufig
  traumdeuterin: {
    vorlage: "normwesen",
    text: "wesen.traumdeuterin",
    werte: { lp: { grundwert: 22 }, pp: { grundwert: 30 } },
    ep: 70,
    angriffe: [{ name: "normschlag", genauigkeit: 47, effekt: "normschlag_2" }],
    faehigkeiten: ["gedankenstich"],
    ki: {
      modul: "jagen", letzteBekanntePosition: null,
      handlungen: [
        { handlung: "faehigkeit", name: "gedankenstich", abstandAb: 2 },
        { handlung: "abstand_halten", abstand: 4 },
      ],
    },
  },

  // Gegner der Katakomben: schlichte Schläger nach der Normierung, ohne eigene Mechanik; vorläufig
  // Gruftratte: Stärke 2, in Rudeln, öffnet keine Türen
  gruftratte: { vorlage: "normwesen", text: "wesen.gruftratte", tueren: "nicht", werte: { lp: { grundwert: 22 } }, ep: 70, angriffe: [{ name: "biss", genauigkeit: 47, effekt: "normschlag_2" }] },
  // Grabwächter: Stärke 4, meist allein, mit mittlerer Rüstung: ohne Waffe kaum zu schlagen, der Fluch der Blöße lohnt
  grabwaechter: { vorlage: "normwesen", text: "wesen.grabwaechter", werte: { lp: { grundwert: 45 } }, kampfwerte: { ruestung: 4 }, ep: 280, angriffe: [{ name: "normschlag", genauigkeit: 47, effekt: "normschlag_4" }] },
  // Knochenkoloss: Stärke 5, ein Duell, immer allein; langsamer als Ninkasi (Bewegen 150 gegen 120), sie kann ihm ausweichen
  knochenkoloss: { vorlage: "normwesen", text: "wesen.knochenkoloss", werte: { lp: { grundwert: 60 } }, ep: 560, kosten: { bewegen: 150 }, angriffe: [{ name: "normschlag", genauigkeit: 47, effekt: "normschlag_5" }] },

  // Psi-Jägerin (src/systeme/glimmer.js): kommt ab Glimmer 30, kennt Ninkasis Ort; Stärke 3 der Normierung mit
  // Psi-Schaden; in keiner Population, später werden die Geister früherer Läufe zu Jägerinnen; vorläufig
  psi_jaegerin: {
    text: "wesen.psi_jaegerin",
    fraktion: "jaegerinnen",
    psiJaegerin: { glimmerAb: 30 },
    werte: { lp: { grundwert: 30 }, pp: { grundwert: 30 } }, // mit PP spürt Ninkasis Telepathie sie (src/systeme/telepathie.js)
    ep: 140,
    angriffe: [{ name: "gedankenpeitsche", genauigkeit: 47, effekt: "gedankenpeitsche" }],
    ki: { modul: "jagen", letzteBekanntePosition: null },
    sicht: { reichweite: 7 },
  },

  // Beschworene Ninkasis (Schule Beschwörung, datenproben/faehigkeiten.js): in keiner Population, ohne ep
  lehmdiener: { text: "wesen.lehmdiener", fraktion: "verderber", ki: { modul: "jagen", letzteBekanntePosition: null }, sicht: { reichweite: 7 }, werte: { lp: { grundwert: 15 } }, angriffe: [{ name: "normschlag", genauigkeit: 60, effekt: "normschlag_1" }] },
  hefeschwaermer: { text: "wesen.hefeschwaermer", fraktion: "verderber", ki: { modul: "jagen", letzteBekanntePosition: null }, sicht: { reichweite: 7 }, werte: { lp: { grundwert: 8 } }, angriffe: [{ name: "biss", genauigkeit: 60, effekt: "biss_klein" }] },

  // Normwesen der Stärken 1 bis 5 (siehe docs/Wesen.md, Normierung): Maßstab für Arena und Werkzeug, in keiner
  // Population; Tempo 100, Trefferchance gegen Ninkasi zu Beginn 70 %, Schaden stumpf
  normwesen: {
    abstrakt: true,
    fraktion: "verderber",
    ki: { modul: "jagen", letzteBekanntePosition: null },
    sicht: { reichweite: 7 },
  },
  normwesen_1: { vorlage: "normwesen", text: "wesen.normwesen_1", werte: { lp: { grundwert: 15 } }, ep: 35, angriffe: [{ name: "normschlag", genauigkeit: 47, effekt: "normschlag_1" }] },
  normwesen_2: { vorlage: "normwesen", text: "wesen.normwesen_2", werte: { lp: { grundwert: 22 } }, ep: 70, angriffe: [{ name: "normschlag", genauigkeit: 47, effekt: "normschlag_2" }] },
  normwesen_3: { vorlage: "normwesen", text: "wesen.normwesen_3", werte: { lp: { grundwert: 30 } }, ep: 140, angriffe: [{ name: "normschlag", genauigkeit: 47, effekt: "normschlag_3" }] },
  normwesen_4: { vorlage: "normwesen", text: "wesen.normwesen_4", werte: { lp: { grundwert: 45 } }, ep: 280, angriffe: [{ name: "normschlag", genauigkeit: 47, effekt: "normschlag_4" }] },
  normwesen_5: { vorlage: "normwesen", text: "wesen.normwesen_5", werte: { lp: { grundwert: 60 } }, ep: 560, angriffe: [{ name: "normschlag", genauigkeit: 47, effekt: "normschlag_5" }] },
  // Stärke 4 mit Rüstung, für die Arena segen_und_fluch: ein Normwesen allein gibt dem Fluch der Blöße nichts zu mindern
  normwesen_4_gepanzert: { vorlage: "normwesen_4", text: "wesen.normwesen_4_gepanzert", kampfwerte: { ruestung: 8 } },
};
