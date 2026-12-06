// Skills (siehe docs/Wesen.md, Skills und Lernen; Spieldesign in docs/Charakter.md, Katalog im Entwurf in
// docs/Skills.md). Grundgerüst, kein Probeinhalt: die Skills entstehen Set für Set nach docs/Skills.md
// (docs/Systemausbau.md, Punkt 20). Alle Zahlen vorläufig.
//   name: { text, set, tier, rang?, primaer, sekundaer, voraussetzungen?, freischaltung?, jeStufe?, abStufe? }
//   Felder im Einzelnen: src/systeme/skills.js; Skills wachsen nur aus EP (src/systeme/lernen.js)

// Zähigkeit: je Tier gleich viel mehr LP im Verhältnis, +7 % je Stufe; bei regeln.lernen.verrechnung "multiplizieren"
// mal 1,35 je vollendetem Tier, über alle vier mal 1,35^4 (rund 3,3)
const ZAEHIGKEIT = {
  set: "zaehigkeit", primaer: "koerperlichkeit", sekundaer: "trinkfestigkeit",
  jeStufe: [{ ziel: "lp", art: "prozent", betrag: 7 }],
};

// Dauerlauf: Bewegen wird schneller, -2 % Kosten fürs Bewegen je Stufe; bei "multiplizieren" mal 0,9 je vollendetem
// Tier: Ninkasis 120 werden zu 108, 97, 87 und 79, Lehrling und Geselle holen den Rückstand auf die Norm 100 auf
const DAUERLAUF = {
  set: "dauerlauf", primaer: "gewandtheit", sekundaer: "koerperlichkeit",
  jeStufe: [{ ziel: "kosten.bewegen", art: "prozent", betrag: -2 }],
};

// Tragen: mehr Tragkraft und weniger Behinderung durch Überladung, je Stufe +6 % Tragkraft und -9 % auf den Zuschlag
// der Überladung; bei "multiplizieren" je vollendetem Tier mal 1,3 bzw. mal 0,55: 20 kg werden zu 26, 33,8, 43,9 und
// 57,1 kg, die Zuschläge +25 % und +100 % zu rund +2 % und +9 % (ein Elftel), so läuft Ninkasi mit vollem Dauerlauf
// auch überladen normal schnellen Wesen davon
const TRAGEN = {
  set: "tragen", primaer: "koerperlichkeit", sekundaer: "gewandtheit",
  jeStufe: [{ ziel: "tragkraft", art: "prozent", betrag: 6 }, { ziel: "ueberladung", art: "prozent", betrag: -9 }],
};

// Leichte Rüstung: angelegte leichte Rüstung bremst nach ihrem gefühlten Gewicht (daten/regeln.js
// ausruestung.verlangsamungJeKg); je Stufe -6 % auf das gefühlte Gewicht, bei "multiplizieren" mal 0,7 je vollendetem
// Tier, über alle vier rund mal 0,24, und -9 % auf den Abzug aufs Ausweichen, mal 0,55 je Tier, über alle vier rund
// mal 0,09: der Polsterrock (6 kg, 6 %, Abzug 5) bremst dann um 1 % und kostet kaum noch Ausweichen
const LEICHTE_RUESTUNG = {
  set: "leichte_ruestung", primaer: "gewandtheit", sekundaer: "koerperlichkeit",
  jeStufe: [{ ziel: "gewicht.ruestung_leicht", art: "prozent", betrag: -6 }, { ziel: "ausweichabzug.ruestung_leicht", art: "prozent", betrag: -9 }],
};

// Schwere Rüstung: wie Leichte Rüstung, aber schwächer; je Stufe -4 % auf das gefühlte Gewicht, bei "multiplizieren"
// mal 0,8 je vollendetem Tier, über alle vier rund mal 0,41, und -2 % auf den Abzug aufs Ausweichen, mal 0,9 je Tier,
// über alle vier rund mal 0,66: der Plattenharnisch (14 kg, 18 %, Abzug 12) bremst dann noch um 7 % und kostet 8
// Ausweichen; schwere Rüstung bremst nie gar nicht, und die Wahl zwischen Panzern und Ausweichen bleibt
const SCHWERE_RUESTUNG = {
  set: "schwere_ruestung", primaer: "koerperlichkeit", sekundaer: "trinkfestigkeit",
  jeStufe: [{ ziel: "gewicht.ruestung_schwer", art: "prozent", betrag: -4 }, { ziel: "ausweichabzug.ruestung_schwer", art: "prozent", betrag: -2 }],
};

// Leber: der Pegel baut schneller ab, +8 % auf den Abbau je Stufe; bei "multiplizieren" mal 1,4 je vollendetem Tier,
// über beide mal 1,96: Ninkasis 2 Pegelpunkte (0,02 ‰) je Welttick werden zu 2,8 und 3,92 (0,039 ‰); zweischneidig,
// hilft Magie und schadet Psi
const LEBER = {
  set: "leber", primaer: "trinkfestigkeit", sekundaer: "koerperlichkeit",
  jeStufe: [{ ziel: "abbau.pegel", art: "prozent", betrag: 8 }],
};

// Regeneration: die LP regenerieren schneller, +7 % je Stufe wie bei Zähigkeit; bei "multiplizieren" mal 1,35 je
// vollendetem Tier, über alle vier rund mal 3,3: Ninkasi ist im Optimum der Kurve in rund 89 statt 295 Weltticks voll,
// nüchtern in 233 statt 770; mit voller Zähigkeit braucht sie so lange wie zu Beginn. Das Optimum bleibt, wo es ist
const REGENERATION = {
  set: "regeneration", primaer: "koerperlichkeit", sekundaer: "trinkfestigkeit",
  jeStufe: [{ ziel: "regeneration.lp", art: "prozent", betrag: 7 }],
};

// Kampfregeneration: setzt Regeneration fort, beginnt bei Meister und verlangt die Stufen der Tiers darunter aus der
// Regeneration (wie regeln.lernen.tierVoraussetzungen); je Stufe 10 Prozentpunkte mehr Anteil der Rate im Kampf, wo
// die LP sonst ruhen (imKampf.lp 0): Meister bis 50 %, göttlich bis 100 %, dann heilen die Wunden im Kampf wie in der Ruhe
const KAMPFREGENERATION = {
  set: "kampfregeneration", primaer: "trinkfestigkeit", sekundaer: "koerperlichkeit",
  jeStufe: [{ ziel: "imKampf.lp", art: "plus", betrag: 10 }],
};

export default {
  zaehigkeit_lehrling: { ...ZAEHIGKEIT, text: "skill.zaehigkeit_lehrling", tier: 1 },
  zaehigkeit_geselle: { ...ZAEHIGKEIT, text: "skill.zaehigkeit_geselle", tier: 2 },
  zaehigkeit_meister: { ...ZAEHIGKEIT, text: "skill.zaehigkeit_meister", tier: 3 },
  zaehigkeit_goettlich: { ...ZAEHIGKEIT, text: "skill.zaehigkeit_goettlich", tier: 4 },
  dauerlauf_lehrling: { ...DAUERLAUF, text: "skill.dauerlauf_lehrling", tier: 1 },
  dauerlauf_geselle: { ...DAUERLAUF, text: "skill.dauerlauf_geselle", tier: 2 },
  dauerlauf_meister: { ...DAUERLAUF, text: "skill.dauerlauf_meister", tier: 3 },
  dauerlauf_goettlich: { ...DAUERLAUF, text: "skill.dauerlauf_goettlich", tier: 4 },
  tragen_lehrling: { ...TRAGEN, text: "skill.tragen_lehrling", tier: 1 },
  tragen_geselle: { ...TRAGEN, text: "skill.tragen_geselle", tier: 2 },
  tragen_meister: { ...TRAGEN, text: "skill.tragen_meister", tier: 3 },
  tragen_goettlich: { ...TRAGEN, text: "skill.tragen_goettlich", tier: 4 },
  leichte_ruestung_lehrling: { ...LEICHTE_RUESTUNG, text: "skill.leichte_ruestung_lehrling", tier: 1 },
  leichte_ruestung_geselle: { ...LEICHTE_RUESTUNG, text: "skill.leichte_ruestung_geselle", tier: 2 },
  leichte_ruestung_meister: { ...LEICHTE_RUESTUNG, text: "skill.leichte_ruestung_meister", tier: 3 },
  leichte_ruestung_goettlich: { ...LEICHTE_RUESTUNG, text: "skill.leichte_ruestung_goettlich", tier: 4 },
  schwere_ruestung_lehrling: { ...SCHWERE_RUESTUNG, text: "skill.schwere_ruestung_lehrling", tier: 1 },
  schwere_ruestung_geselle: { ...SCHWERE_RUESTUNG, text: "skill.schwere_ruestung_geselle", tier: 2 },
  schwere_ruestung_meister: { ...SCHWERE_RUESTUNG, text: "skill.schwere_ruestung_meister", tier: 3 },
  schwere_ruestung_goettlich: { ...SCHWERE_RUESTUNG, text: "skill.schwere_ruestung_goettlich", tier: 4 },
  leber_lehrling: { ...LEBER, text: "skill.leber_lehrling", tier: 1 },
  leber_geselle: { ...LEBER, text: "skill.leber_geselle", tier: 2 },
  regeneration_lehrling: { ...REGENERATION, text: "skill.regeneration_lehrling", tier: 1 },
  regeneration_geselle: { ...REGENERATION, text: "skill.regeneration_geselle", tier: 2 },
  regeneration_meister: { ...REGENERATION, text: "skill.regeneration_meister", tier: 3 },
  regeneration_goettlich: { ...REGENERATION, text: "skill.regeneration_goettlich", tier: 4 },
  kampfregeneration_meister: {
    ...KAMPFREGENERATION, text: "skill.kampfregeneration_meister", tier: 3,
    voraussetzungen: [{ skill: "regeneration_lehrling", stufe: 4 }, { skill: "regeneration_geselle", stufe: 3 }],
  },
  kampfregeneration_goettlich: {
    ...KAMPFREGENERATION, text: "skill.kampfregeneration_goettlich", tier: 4,
    voraussetzungen: [{ skill: "regeneration_lehrling", stufe: 5 }, { skill: "regeneration_geselle", stufe: 4 }],
  },
};
