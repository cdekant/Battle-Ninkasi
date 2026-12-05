// Skills (siehe docs/Wesen.md, Skills und Lernen; Spieldesign in docs/Charakter.md, Katalog im Entwurf in
// docs/Skills.md). Grundgerüst, kein Probeinhalt: die Skills entstehen Set für Set nach docs/Skills.md
// (docs/Systemausbau.md, Punkt 20). Alle Zahlen vorläufig.
//   name: { text, set, tier, rang?, primaer, sekundaer, voraussetzungen?, freischaltung?, jeStufe?, abStufe?, lernt?, verwandt? }
//   Felder im Einzelnen: src/systeme/skills.js, Lernanlässe und Querlernen: src/systeme/lernen.js

// Zähigkeit: je Tier gleich viel mehr LP im Verhältnis, +7 % je Stufe; bei regeln.lernen.verrechnung "multiplizieren"
// mal 1,35 je vollendetem Tier, über alle vier mal 1,35^4 (rund 3,3)
const ZAEHIGKEIT = {
  set: "zaehigkeit", primaer: "koerperlichkeit", sekundaer: "trinkfestigkeit",
  jeStufe: [{ ziel: "lp", art: "prozent", betrag: 7 }],
  lernt: [{ anlass: "schaden_erlitten" }],
};

export default {
  zaehigkeit_lehrling: { ...ZAEHIGKEIT, text: "skill.zaehigkeit_lehrling", tier: 1 },
  zaehigkeit_geselle: { ...ZAEHIGKEIT, text: "skill.zaehigkeit_geselle", tier: 2 },
  zaehigkeit_meister: { ...ZAEHIGKEIT, text: "skill.zaehigkeit_meister", tier: 3 },
  zaehigkeit_goettlich: { ...ZAEHIGKEIT, text: "skill.zaehigkeit_goettlich", tier: 4 },
};
