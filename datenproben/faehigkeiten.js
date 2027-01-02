// Fähigkeiten: Magie, Psi, Fernkampf und körpereigene Aktionen (Aufbau siehe src/systeme/faehigkeiten.js).
// Fähigkeiten für Ninkasi folgen, wenn der Systemausbau abgeschlossen ist; bis dahin kennt sie testfaehigkeit, damit
// sich der Zielmodus im Browser ausprobieren lässt, und gedankenstich; den Sprint hat sie angeboren (daten/faehigkeiten.js). Saeurespucke und Saeureschwall gehören dem Testgegner
// fernkaempfer_test (daten/gegner.js). zweck: wozu die KI sie mit der Handlung nutzen wählt (src/ki/nutzen.js).
// Alle Zahlen vorläufig.

// Zauber der Schule Bann (daten/skills.js), gelehrt von Tontafeln (datenproben/zutaten.js); ohne Bann (Lehrling) 1
// misslingen sie zu 25 % (datenproben/risiken.js, ohne_skill)
const BANNZAUBER = {
  zweck: ["kontrolle"], tags: ["magie", "bann"], verbrauch: { mp: 10 }, abklingzeit: 1000, risiko: "magie",
  skill: { name: "bann_lehrling", stufe: 1, risiko: "ohne_skill" }, ziel: { art: "wesen", reichweite: 6 },
};

// Zauber der Schule Segen und Fluch (daten/skills.js), sonst wie die des Banns: ein Segen wirkt auf Ninkasi, ein Fluch auf
// ein Wesen, beide mit Segen und Fluch (göttlich) auf weitere
const SEGEN = {
  zweck: ["segnen"], tags: ["magie", "segen"], verbrauch: { mp: 10 }, abklingzeit: 1000, risiko: "magie",
  skill: { name: "segen_und_fluch_lehrling", stufe: 1, risiko: "ohne_skill" }, ziel: { art: "selbst" },
};
const FLUCH = { ...SEGEN, zweck: ["verfluchen"], tags: ["magie", "fluch"], ziel: { art: "wesen", reichweite: 6 } };

// Zauber der Schule Hellsicht (daten/skills.js), sonst wie die des Banns; ohne zweck, die KI hat nichts davon
const HELLSICHT = {
  tags: ["magie", "hellsicht"], verbrauch: { mp: 10 }, abklingzeit: 1000, risiko: "magie",
  skill: { name: "hellsicht_lehrling", stufe: 1, risiko: "ohne_skill" }, ziel: { art: "selbst" },
};

// Zauber der Schule Beschwörung (daten/skills.js), sonst wie die des Banns, mit doppelter Abklingzeit: sie rufen Wesen für
// 300 Zeiteinheiten; der Lehmdiener kostet mehr, weil er Feinde bindet
const BESCHWOERUNG = {
  zweck: ["beschwoeren"], tags: ["magie", "beschwoerung"], verbrauch: { mp: 10 }, abklingzeit: 2000, risiko: "magie",
  skill: { name: "beschwoerung_lehrling", stufe: 1, risiko: "ohne_skill" }, ziel: { art: "selbst" },
};

// Fähigkeiten der Disziplin Furcht (daten/skills.js), gelehrt von Tontafeln (datenproben/zutaten.js); ohne Furcht
// (Lehrling) 1 misslingen sie zu 25 %, dazu die Risiken der Psi
const FURCHT = {
  zweck: ["vertreiben"], tags: ["psi", "furcht"], verbrauch: { pp: 10 }, abklingzeit: 1000, risiko: "psi",
  skill: { name: "furcht_lehrling", stufe: 1, risiko: "ohne_skill" }, ziel: { art: "wesen", reichweite: 6 },
};

// Fähigkeiten der Disziplin Kontrolle (daten/skills.js), sonst wie die der Furcht
const KONTROLLE = {
  zweck: ["kontrolle"], tags: ["psi", "gedankenkontrolle"], verbrauch: { pp: 10 }, abklingzeit: 1000, risiko: "psi",
  skill: { name: "kontrolle_lehrling", stufe: 1, risiko: "ohne_skill" }, ziel: { art: "wesen", reichweite: 6 },
};

// Fähigkeit der Disziplin Qual (daten/skills.js), sonst wie die der Furcht
const QUAL = {
  zweck: ["zermuerben"], tags: ["psi", "qual"], verbrauch: { pp: 10 }, abklingzeit: 1000, risiko: "psi",
  skill: { name: "qual_lehrling", stufe: 1, risiko: "ohne_skill" }, ziel: { art: "wesen", reichweite: 6 },
};

// Fähigkeit der Disziplin Ortswechsel (daten/skills.js): Blinzeln auf ein sichtbares Feld, eine halbe Aktion; mit einer ganzen
// war es in der Arena seine Zeit nicht wert; die Weite nützt erst mit Fernsicht ganz (Ninkasi sieht zu Beginn 3 Felder)
const ORTSWECHSEL = {
  zweck: ["anspringen", "absetzen"], tags: ["psi", "ortswechsel"], verbrauch: { pp: 10 }, zeit: 50, abklingzeit: 1000, risiko: "psi",
  skill: { name: "ortswechsel_lehrling", stufe: 1, risiko: "ohne_skill" }, ziel: { art: "feld", reichweite: 5 },
};

// Fähigkeit der Disziplin Psychokinese (daten/skills.js): Fortstoßen, eine halbe Aktion wie das Blinzeln; mit einer ganzen
// war der Stoß in der Arena seine Zeit nicht wert
const PSYCHOKINESE = {
  zweck: ["absetzen"], tags: ["psi", "psychokinese"], verbrauch: { pp: 10 }, zeit: 50, abklingzeit: 1000, risiko: "psi",
  skill: { name: "psychokinese_lehrling", stufe: 1, risiko: "ohne_skill" }, ziel: { art: "wesen", reichweite: 6 },
};

export default {
  furcht_schrecken: { ...FURCHT, text: "faehigkeit.furcht_schrecken", beschreibung: "faehigkeit.furcht_schrecken.beschreibung", wirkung: "furcht_schrecken" },
  furcht_grauen: { ...FURCHT, text: "faehigkeit.furcht_grauen", beschreibung: "faehigkeit.furcht_grauen.beschreibung", wirkung: "furcht_grauen" },
  furcht_schreckensglanz: {
    ...FURCHT, text: "faehigkeit.furcht_schreckensglanz", beschreibung: "faehigkeit.furcht_schreckensglanz.beschreibung", wirkung: "furcht_schreckensglanz",
    zweck: ["schuetzen"], ziel: { art: "selbst" },
  },
  kontrolle_beherrschung: { ...KONTROLLE, text: "faehigkeit.kontrolle_beherrschung", beschreibung: "faehigkeit.kontrolle_beherrschung.beschreibung", wirkung: "kontrolle_beherrschung" },
  kontrolle_zwietracht: { ...KONTROLLE, text: "faehigkeit.kontrolle_zwietracht", beschreibung: "faehigkeit.kontrolle_zwietracht.beschreibung", wirkung: "kontrolle_zwietracht" },
  kontrolle_liebe: { ...KONTROLLE, text: "faehigkeit.kontrolle_liebe", beschreibung: "faehigkeit.kontrolle_liebe.beschreibung", wirkung: "kontrolle_liebe" },
  qual_pein: { ...QUAL, text: "faehigkeit.qual_pein", beschreibung: "faehigkeit.qual_pein.beschreibung", wirkung: "qual_pein" },
  ortswechsel_blinzeln: { ...ORTSWECHSEL, text: "faehigkeit.ortswechsel_blinzeln", beschreibung: "faehigkeit.ortswechsel_blinzeln.beschreibung", wirkung: "ortswechsel_blinzeln" },
  psychokinese_fortstossen: { ...PSYCHOKINESE, text: "faehigkeit.psychokinese_fortstossen", beschreibung: "faehigkeit.psychokinese_fortstossen.beschreibung", wirkung: "psychokinese_fortstossen" },
  bann_traegheit: { ...BANNZAUBER, text: "faehigkeit.bann_traegheit", beschreibung: "faehigkeit.bann_traegheit.beschreibung", wirkung: "bann_traegheit" },
  bann_volltrunkenheit: { ...BANNZAUBER, text: "faehigkeit.bann_volltrunkenheit", beschreibung: "faehigkeit.bann_volltrunkenheit.beschreibung", wirkung: "bann_volltrunkenheit" },
  bann_jaehzorn: { ...BANNZAUBER, text: "faehigkeit.bann_jaehzorn", beschreibung: "faehigkeit.bann_jaehzorn.beschreibung", wirkung: "bann_jaehzorn" },
  bann_schlaf: { ...BANNZAUBER, text: "faehigkeit.bann_schlaf", beschreibung: "faehigkeit.bann_schlaf.beschreibung", wirkung: "bann_schlaf" },
  // hebt Kontrolle an Ninkasi oder einem anderen Wesen auf, auch an einem Feind; ohne zweck, die KI löst nichts
  bann_loesung: {
    ...BANNZAUBER, text: "faehigkeit.bann_loesung", beschreibung: "faehigkeit.bann_loesung.beschreibung", wirkung: "bann_loesung",
    zweck: undefined, tags: ["magie", "bann", "nuetzlich"], abklingzeit: 300, zielvorgabe: "selbst",
  },
  segen_kraft: { ...SEGEN, text: "faehigkeit.segen_kraft", beschreibung: "faehigkeit.segen_kraft.beschreibung", wirkung: "segen_kraft" },
  segen_schild: { ...SEGEN, text: "faehigkeit.segen_schild", beschreibung: "faehigkeit.segen_schild.beschreibung", wirkung: "segen_schild" },
  segen_erneuerung: { ...SEGEN, text: "faehigkeit.segen_erneuerung", beschreibung: "faehigkeit.segen_erneuerung.beschreibung", wirkung: "segen_erneuerung" },
  fluch_schwaeche: { ...FLUCH, text: "faehigkeit.fluch_schwaeche", beschreibung: "faehigkeit.fluch_schwaeche.beschreibung", wirkung: "fluch_schwaeche" },
  fluch_bloesse: { ...FLUCH, text: "faehigkeit.fluch_bloesse", beschreibung: "faehigkeit.fluch_bloesse.beschreibung", wirkung: "fluch_bloesse" },
  beschwoerung_lehmdiener: { ...BESCHWOERUNG, text: "faehigkeit.beschwoerung_lehmdiener", beschreibung: "faehigkeit.beschwoerung_lehmdiener.beschreibung", verbrauch: { mp: 20 }, wirkung: "beschwoerung_lehmdiener" },
  beschwoerung_hefeschwarm: { ...BESCHWOERUNG, text: "faehigkeit.beschwoerung_hefeschwarm", beschreibung: "faehigkeit.beschwoerung_hefeschwarm.beschreibung", wirkung: "beschwoerung_hefeschwarm" },
  hellsicht_karte: { ...HELLSICHT, text: "faehigkeit.hellsicht_karte", beschreibung: "faehigkeit.hellsicht_karte.beschreibung", wirkung: "hellsicht_karte" },
  hellsicht_schaetze: { ...HELLSICHT, text: "faehigkeit.hellsicht_schaetze", beschreibung: "faehigkeit.hellsicht_schaetze.beschreibung", wirkung: "hellsicht_schaetze" },
  hellsicht_magie: { ...HELLSICHT, text: "faehigkeit.hellsicht_magie", beschreibung: "faehigkeit.hellsicht_magie.beschreibung", wirkung: "hellsicht_magie" },
  // Vorläufig für Ninkasi: Fläche auf ein Feld in Sicht, Trefferwurf je Wesen, sie selbst bleibt verschont; ein Zauber
  // der Zerstörung (Schaden der Art magie auf einer Fläche), damit das Set wirkt
  testfaehigkeit: {
    text: "faehigkeit.testfaehigkeit", beschreibung: "faehigkeit.testfaehigkeit.beschreibung", zweck: ["angriff"], tags: ["magie", "zerstoerung"], verbrauch: { mp: 10 }, abklingzeit: 300, risiko: "magie",
    ziel: { art: "feld", reichweite: 6, muster: { art: "kreis", radius: 1 }, trifft: "wesen", ohneUrheber: true }, wirkung: "testfaehigkeit",
  },
  // Vorläufig für Ninkasi: eine Psi-Fähigkeit nach der Norm (10 PP), damit der Glimmer steigt (src/systeme/glimmer.js)
  gedankenstich: {
    text: "faehigkeit.gedankenstich", beschreibung: "faehigkeit.gedankenstich.beschreibung", zweck: ["angriff"], tags: ["psi", "telepathie"], verbrauch: { pp: 10 }, abklingzeit: 300, risiko: "psi",
    ziel: { art: "wesen", reichweite: 6 }, wirkung: "gedankenstich",
  },
  // Anstürmen, gewährt vom Braupaddel (datenproben/ausruestung.js): geradeaus bis neben ein Wesen und sofort ein Angriff
  // mit der Waffe (src/systeme/verschieben.js, anlaufen); Zweihand (Meister) stärkt es über den Tag anstuermen
  anstuermen: {
    text: "faehigkeit.anstuermen", beschreibung: "faehigkeit.anstuermen.beschreibung", tags: ["anstuermen"], zweck: ["anspringen"], zeit: 100, abklingzeit: 500,
    ziel: { art: "wesen", reichweite: 5 }, wirkung: "anstuermen",
  },
  // Rundumschlag, gewährt von Prüfzweihänder und Braupaddel (datenproben/ausruestung.js): greift jeden Feind daneben mit der Waffe
  // an; Zweihand (Meister) stärkt ihn über den Tag rundumschlag
  rundumschlag: {
    text: "faehigkeit.rundumschlag", beschreibung: "faehigkeit.rundumschlag.beschreibung", tags: ["rundumschlag"], zweck: ["angriff", "rundum"], abklingzeit: 600,
    ziel: { art: "selbst", muster: { art: "angrenzend" }, trifft: "feinde", ohneUrheber: true }, wirkung: "rundumschlag",
  },
  // Schildschlag, gewährt vom Prüfschild (datenproben/ausruestung.js): stößt ein Wesen daneben ein Feld weg;
  // Schildkampf (Meister) stärkt ihn über den Tag schildschlag
  schildschlag: {
    text: "faehigkeit.schildschlag", beschreibung: "faehigkeit.schildschlag.beschreibung", tags: ["schildschlag", "nahkampf"], zweck: ["angriff"], abklingzeit: 500,
    ziel: { art: "wesen", reichweite: 1 }, wirkung: "schildschlag",
  },
  // Schulterwurf, ein Griff aus der Welt (docs/Skills.md, Griffe), vorläufig für Ninkasi (datenproben/index.js): nur
  // gegen ein Ziel, das sie selbst festhält, lässt los, wirft es ein Feld weg und um; ohne zweck, sonst löste die
  // Taktik ringen den Griff gleich nach dem Würgen wieder
  schulterwurf: {
    text: "faehigkeit.schulterwurf", beschreibung: "faehigkeit.schulterwurf.beschreibung", tags: ["koerper", "griff", "schulterwurf", "nahkampf"], abklingzeit: 500,
    voraussetzungen: [{ bedingung: "waffenlos" }], ziel: { art: "wesen", reichweite: 1 }, wirkung: "schulterwurf",
  },
  // Geschoss über Verbündete hinweg, mit Trefferwurf
  saeurespucke: {
    text: "faehigkeit.saeurespucke", beschreibung: "faehigkeit.saeurespucke.beschreibung", tags: ["koerper"], zweck: ["angriff"], abklingzeit: 400,
    ziel: { art: "geschoss", reichweite: 6, trifft: "wesen", ueberVerbuendete: true }, wirkung: "saeurespritzer",
  },
  // Prüfexplosion der Bombenwerferin (Arena entrinnen, Set Entrinnen): eine Fläche für einen Augenblick, ohne
  // Ankündigung, mit Trefferwurf je Wesen; wer ausweicht, nimmt den halben Schaden (datenproben/effekte.js)
  pruefexplosion: {
    text: "faehigkeit.pruefexplosion", beschreibung: "faehigkeit.pruefexplosion.beschreibung", zweck: ["angriff"], abklingzeit: 300,
    ziel: { art: "feld", reichweite: 5, muster: { art: "kreis", radius: 1 }, trifft: "feinde" }, wirkung: "pruefexplosion",
  },
  // Angekündigter Angriff auf das Feld, auf dem das Ziel beim Beginn stand; Schaden an der Wirkenden bricht ab.
  // Der erste Schritt läuft sofort, drei Schritte lassen dem Ziel also zwei Züge, um aus dem Kreis zu kommen
  // Angekündigter Schaumstoß des Schaummonsters, wie der Säureschwall: 2x2 Felder bis 2 weit, die Ecke am Feld des Ziels,
  // weg vom Monster; wer beim letzten Schritt darin steht, nimmt leichten Schaden und ist eingeschäumt
  schaumstoss: {
    text: "faehigkeit.schaumstoss", beschreibung: "faehigkeit.schaumstoss.beschreibung", tags: ["koerper"], zweck: ["angriff"], abklingzeit: 450,
    dauer: { schritte: 3 }, ankuendigung: "faehigkeit.schaumstoss.ankuendigung", unterbrechbar: true,
    ziel: { art: "feld", reichweite: 2, muster: { art: "quadrat", kante: 2 }, trifft: "wesen" }, wirkung: "schaumstoss",
  },
  // Fähigkeiten des Schwanzmonsters (datenproben/gegner.js): Stoß auf ein Wesen daneben, Griff auf bis zu 2 Felder,
  // Schleim als Geschoss
  schwanzstoss: {
    text: "faehigkeit.schwanzstoss", beschreibung: "faehigkeit.schwanzstoss.beschreibung", tags: ["koerper"], zweck: ["angriff"], abklingzeit: 300,
    ziel: { art: "wesen", reichweite: 1 }, wirkung: "schwanzstoss",
  },
  schwanzgriff: {
    text: "faehigkeit.schwanzgriff", beschreibung: "faehigkeit.schwanzgriff.beschreibung", tags: ["koerper"], zweck: ["angriff"], abklingzeit: 1000,
    ziel: { art: "wesen", reichweite: 2 }, wirkung: "schwanzgriff",
  },
  schleimwurf: {
    text: "faehigkeit.schleimwurf", beschreibung: "faehigkeit.schleimwurf.beschreibung", tags: ["koerper"], zweck: ["angriff"], abklingzeit: 300,
    ziel: { art: "geschoss", reichweite: 5, trifft: "wesen", ueberVerbuendete: true }, wirkung: "schleimwurf",
  },
  saeureschwall: {
    text: "faehigkeit.saeureschwall", beschreibung: "faehigkeit.saeureschwall.beschreibung", tags: ["koerper"], zweck: ["angriff"], abklingzeit: 900,
    dauer: { schritte: 3 }, ankuendigung: "faehigkeit.saeureschwall.ankuendigung", unterbrechbar: true,
    ziel: { art: "feld", reichweite: 5, muster: { art: "kreis", radius: 1 }, trifft: "wesen" }, wirkung: "saeureschwall",
  },
};
