// Ninkasi. Werte vorläufig, siehe docs/Charakter.md (Startwerte).
export default {
  ninkasi: {
    text: "wesen.ninkasi",
    fraktion: "ninkasi",
    werte: {
      lp: { grundwert: 100 },
      mp: { grundwert: 100 },
      pp: { grundwert: 100, anfangswert: 0 }, // Psi-Punkte; Start- und Höchstwert vorläufig
      pegel: { anfangswert: 0 }, // in Hundertstel Promille (100 = 1 ‰), ohne Grundwert nach oben offen
      glimmer: { anfangswert: 0 }, // Psi lockt Jägerinnen an (src/systeme/glimmer.js), ohne Grundwert, sinkt nie von selbst
      durst: { anfangswert: 0 }, // Weltticks nüchtern (src/systeme/durst.js), ohne Grundwert, ein Getränk löscht ihn
    },
    // Grundwerte der Eigenschaften (src/systeme/skills.js); vorläufige Verteilung, bis die Charaktererstellung sie wählt
    eigenschaften: { koerperlichkeit: 14, trinkfestigkeit: 14, gewandtheit: 13, sinnlichkeit: 13, klugheit: 13, braukunde: 13 },
    // Tempo in Zeiteinheiten (siehe docs/Grundlagen.md, Zeit und Tempo): zu Fuß ein Fünftel langsamer als die Norm 100
    kosten: { bewegen: 120 },
    sicht: { reichweite: 3, imFinstern: 2 }, // weit unter einem gewöhnlichen Gegner (7), Fernsicht holt das auf; auf finstere Felder zwei Felder weit (src/systeme/sicht.js)
    // gegen Ausweichen 0 und Grundverteidigung 20: 80 %; Tag nahkampf für die Kampfskills; Fäuste in der halben Zeit der Norm;
    // der Tritt kommt nie von selbst, erst Trunkene Faust (Geselle) hebt seine chance über profilchance (src/systeme/kampf.js)
    angriffe: [
      { name: "faust", genauigkeit: 80, effekt: "faustschlag", kosten: 50, tags: ["nahkampf", "waffenlos"] },
      { name: "tritt", genauigkeit: 80, effekt: "tritt", kosten: 50, chance: 0, tags: ["nahkampf", "waffenlos", "tritt"] },
    ],
    inventar: [],
    // Proben der Kulturen (src/systeme/kulturen.js): Ninkasi beginnt ohne und sammelt sie im Lauf
    kulturen: [],
    // angeboren ist der Sprint (daten/faehigkeiten.js); der Probeinhalt ergänzt die testfaehigkeit (datenproben/index.js)
    faehigkeiten: ["sprint"],
    // Plätze für Ausrüstung (src/systeme/ausruestung.js): Waffen in den Händen, Rüstung und Schmuck am Körper
    plaetze: { hand: 2, kopf: 1, brust: 1, beine: 1, hals: 1, finger: 2 },
    // Stoffwechsel, siehe src/systeme/stoffwechsel.js; alle Zahlen vorläufig, LP und MP nach regeln.normierung.regeneration.
    // Kurven: [Pegel in Hundertstel Promille, Hundertstel je Welttick], negativ ist Schwund.
    // Ninkasis Skala liegt viermal so hoch wie die der Sterblichen: bis 2 ‰ ist sie nüchtern (docs/Stoffwechsel.md, Pegel).
    stoffwechsel: {
      abbauHundertstel: 200, // 0,02 ‰ je Welttick
      stufen: [
        { name: "angeheitert", ab: 200 }, { name: "beschwipst", ab: 400 }, { name: "berauscht", ab: 800 },
        { name: "im_rausch", ab: 1200 }, { name: "sturzbetrunken", ab: 2000 }, { name: "vollrausch", ab: 3200 },
      ],
      regeneration: {
        // voll nüchtern in 770 Ticks, bei 4 ‰ in 500, im Optimum von 8 bis 16 ‰ in 286, bei 32 ‰ in 667, ab 64 ‰ in 1250
        lp: [[0, 13], [400, 20], [800, 35], [1600, 35], [3200, 15], [6400, 8]],
        // nüchtern nichts, der Anstieg steil: 50 schon ab angeheitert (2 ‰), voll im Optimum bei 4 ‰ (beschwipst) in 150 Ticks,
        // bei 8 ‰ in 250, bei 12 ‰ in 400, bei 16 ‰ in 1000, ab 32 ‰ nichts mehr
        mp: [[0, 0], [200, 50], [400, 67], [800, 40], [1200, 25], [1600, 10], [3200, 0]],
        pp: [[0, -30], [600, -10], [1200, 0], [1600, 10], [3200, 20]], // unter 12 ‰ Schwund, darüber kommen sie zurück; bei 16 ‰ voll in 1000 Ticks
      },
      schwundImKampf: { pp: 0 }, // jede Regeneration fließt im Kampf wie in der Ruhe, Skills heben sie dort darüber (imKampf.lp); PP schwinden dort nicht
      // Kampfespegel: PP je Treffer nach der Norm (Schlag von 100), ausgeteilt wie erlitten, mal Dauer des Schlags durch die
      // Norm (ein Dolchstich die Hälfte); nüchtern 1 PP, bei 6 ‰ 2 PP, ab 16 ‰ 4 PP je Normschlag; so reicht ein
      // gewöhnlicher Kampf (etwa 3 Normschläge ausgeteilt, also 6 Dolchstiche, 1 bis 2 erlitten) bei 6 ‰ für eine
      // Psi-Fähigkeit (10 PP)
      // Pegel je Treffer: von sich aus nichts, erst Kampfrausch gibt dazu (daten/skills.js), und das erst ab angeheitert
      // (2 ‰), außer der göttliche Tier verschiebt die Kurve; nach den PP, so zählen die PP den Pegel vor dem Treffer
      kampfgewinn: {
        pp: { jeTreffer: 200, kurve: [[0, 50], [600, 100], [1600, 200]] },
        pegel: { jeTreffer: 0, kurve: [[199, 0], [200, 100]] },
      },
      // Strafen des Rauschs: ab berauscht (8 ‰) sinkt die Genauigkeit, im Rausch (ab 12 ‰) torkelt sie (nur Schritte) und
      // schlägt daneben (im Nahkampf, beim Schießen und Werfen)
      rausch: {
        befehle: [
          { veraenderer: "abweichen", nurSchritte: true, chance: [[1199, 0], [1200, 5], [2000, 15], [3200, 30]] },
          { veraenderer: "daneben_schlagen", chance: [[1199, 0], [1200, 5], [2000, 15], [3200, 30]] },
        ],
        // Lohn des Rauschs: an denselben Schwellen wächst die Wirkung der Psi, Schaden (auch der Rückschlag) und Dauer ihrer
        // Zustände, zusammen +10, +25, +50 und +75 %
        modifikatoren: [[800, 10], [1200, 15], [2000, 25], [3200, 25]].flatMap(([wert, psiProzent]) => {
          const wenn = [{ bedingung: "pegel_ab", wert }];
          return [
            { ziel: "genauigkeit", art: "plus", betrag: -5, wenn },
            { ziel: "schaden", tag: "psi", art: "prozent", betrag: psiProzent, wenn },
            { ziel: "zustandsdauer_wirken", tag: "psi", art: "prozent", betrag: psiProzent, wenn },
          ];
        }),
      },
      // Filmriss im Vollrausch: alle 100 Weltticks außerhalb des Kampfes 3 % ab 32 ‰, 10 % bei 48 ‰, 25 % ab 64 ‰
      filmriss: { alleTicks: 100, chance: [[3199, 0], [3200, 3], [4800, 10], [6400, 25]], effekt: "filmriss" },
      // Durst (src/systeme/durst.js): ab so vielen Weltticks nüchtern; jede Stufe verlangsamt alle Aktionen und lässt LP und MP
      // kaum noch regenerieren und kaum PP gewinnen (ein Viertel bis ein Achtel); vorläufig, die Zahlen kommen ins Balancing
      durst: {
        stufen: [["durstig", 1500, 10, -75], ["trocken", 2500, 25, -78], ["ausgetrocknet", 3500, 50, -81], ["verdorrt", 5000, 100, -84], ["ausgedorrt", 7000, 200, -88]]
          .map(([name, ab, aufschlag, abzug]) => ({
            name, ab,
            modifikatoren: [
              { ziel: "kosten.alle", art: "prozent", betrag: aufschlag },
              ...["regeneration.lp", "regeneration.mp", "kampfgewinn.pp"].map((ziel) => ({ ziel, art: "prozent", betrag: abzug })),
            ],
          })),
      },
    },
  },
};
