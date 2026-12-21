// Gelände des Probeinhalts (Felder wie in daten/gelaende.js beschrieben).
export default {
  // gärt vor sich hin: Quelle von CO2 auf den Nachbarfeldern, man kommt nicht hindurch, sieht aber darüber
  gaerbottich: { text: "gelaende.gaerbottich", kennung: "O", passierbar: false, durchsichtig: true, laermdaempfung: 4, quelle: { gas: "co2", menge: 6 } },
  // Kessel aus Ton (sumerische Tradition): hier wird gebraut (src/systeme/brauen.js, docs/Sude.md, Befehl)
  tonkessel: { text: "gelaende.tonkessel", kennung: "u", passierbar: false, durchsichtig: true, laermdaempfung: 4, kessel: { portionen: 4 } },
  // Wand und Boden der Katakomben: wie wand und boden (daten/gelaende.js), mit eigenen Farben (datenproben/zeichen.js)
  katakombenwand: { text: "gelaende.katakombenwand", kennung: "▓", passierbar: false, durchsichtig: false, laermdaempfung: 8 },
  katakombenboden: { text: "gelaende.katakombenboden", kennung: "·", passierbar: true, durchsichtig: true },
  // Fackel in der Wand: Wand, die leuchtet (src/systeme/licht.js), gesetzt vom Ebenenschritt wand_objekte
  wandfackel: { text: "gelaende.wandfackel", kennung: "*", passierbar: false, durchsichtig: false, laermdaempfung: 8, licht: { reichweite: 5, staerke: 80, farbe: "#ffb347" } },
};
