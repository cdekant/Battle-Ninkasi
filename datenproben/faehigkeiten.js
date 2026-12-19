// Fähigkeiten: Magie, Psi, Fernkampf und körpereigene Aktionen (Aufbau siehe src/systeme/faehigkeiten.js).
// Fähigkeiten für Ninkasi folgen, wenn der Systemausbau abgeschlossen ist; bis dahin kennt sie testfaehigkeit, damit
// sich der Zielmodus im Browser ausprobieren lässt, und gedankenstich; den Sprint hat sie angeboren (daten/faehigkeiten.js). Saeurespucke und Saeureschwall gehören dem Testgegner
// fernkaempfer_test (daten/gegner.js). zweck: wozu die KI sie mit der Handlung nutzen wählt (src/ki/nutzen.js).
// Alle Zahlen vorläufig.
export default {
  // Vorläufig für Ninkasi: Fläche auf ein Feld in Sicht, Trefferwurf je Wesen, sie selbst bleibt verschont; ein Zauber
  // der Zerstörung (Schaden der Art magie auf einer Fläche), damit das Set wirkt
  testfaehigkeit: {
    text: "faehigkeit.testfaehigkeit", zweck: ["angriff"], tags: ["magie", "zerstoerung"], verbrauch: { mp: 10 }, abklingzeit: 300, risiko: "magie",
    ziel: { art: "feld", reichweite: 6, muster: { art: "kreis", radius: 1 }, trifft: "wesen", ohneUrheber: true }, wirkung: "testfaehigkeit",
  },
  // Vorläufig für Ninkasi: eine Psi-Fähigkeit nach der Norm (10 PP), damit der Glimmer steigt (src/systeme/glimmer.js)
  gedankenstich: {
    text: "faehigkeit.gedankenstich", zweck: ["angriff"], tags: ["psi"], verbrauch: { pp: 10 }, abklingzeit: 300, risiko: "psi",
    ziel: { art: "wesen", reichweite: 6 }, wirkung: "gedankenstich",
  },
  // Rundumschlag, gewährt vom Prüfzweihänder (datenproben/ausruestung.js): greift jeden Feind daneben mit der Waffe
  // an; Zweihand (Meister) stärkt ihn über den Tag rundumschlag
  rundumschlag: {
    text: "faehigkeit.rundumschlag", tags: ["rundumschlag"], zweck: ["angriff"], abklingzeit: 600,
    ziel: { art: "selbst", muster: { art: "angrenzend" }, trifft: "feinde", ohneUrheber: true }, wirkung: "rundumschlag",
  },
  // Schildschlag, gewährt vom Prüfschild (datenproben/ausruestung.js): stößt ein Wesen daneben ein Feld weg;
  // Schildkampf (Meister) stärkt ihn über den Tag schildschlag
  schildschlag: {
    text: "faehigkeit.schildschlag", tags: ["schildschlag", "nahkampf"], zweck: ["angriff"], abklingzeit: 500,
    ziel: { art: "wesen", reichweite: 1 }, wirkung: "schildschlag",
  },
  // Schulterwurf, ein Griff aus der Welt (docs/Skills.md, Griffe), vorläufig für Ninkasi (datenproben/index.js): nur
  // gegen ein Ziel, das sie selbst festhält, lässt los, wirft es ein Feld weg und um; ohne zweck, sonst löste die
  // Taktik ringen den Griff gleich nach dem Würgen wieder
  schulterwurf: {
    text: "faehigkeit.schulterwurf", tags: ["koerper", "griff", "schulterwurf", "nahkampf"], abklingzeit: 500,
    voraussetzungen: [{ bedingung: "waffenlos" }], ziel: { art: "wesen", reichweite: 1 }, wirkung: "schulterwurf",
  },
  // Geschoss über Verbündete hinweg, mit Trefferwurf
  saeurespucke: {
    text: "faehigkeit.saeurespucke", tags: ["koerper"], zweck: ["angriff"], abklingzeit: 400,
    ziel: { art: "geschoss", reichweite: 6, trifft: "wesen", ueberVerbuendete: true }, wirkung: "saeurespritzer",
  },
  // Prüfexplosion der Bombenwerferin (Arena entrinnen, Set Entrinnen): eine Fläche für einen Augenblick, ohne
  // Ankündigung, mit Trefferwurf je Wesen; wer ausweicht, nimmt den halben Schaden (datenproben/effekte.js)
  pruefexplosion: {
    text: "faehigkeit.pruefexplosion", zweck: ["angriff"], abklingzeit: 300,
    ziel: { art: "feld", reichweite: 5, muster: { art: "kreis", radius: 1 }, trifft: "feinde" }, wirkung: "pruefexplosion",
  },
  // Angekündigter Angriff auf das Feld, auf dem das Ziel beim Beginn stand; Schaden an der Wirkenden bricht ab.
  // Der erste Schritt läuft sofort, drei Schritte lassen dem Ziel also zwei Züge, um aus dem Kreis zu kommen
  // Angekündigter Schaumstoß des Schaummonsters, wie der Säureschwall: 2x2 Felder bis 2 weit, die Ecke am Feld des Ziels,
  // weg vom Monster; wer beim letzten Schritt darin steht, nimmt leichten Schaden und ist eingeschäumt
  schaumstoss: {
    text: "faehigkeit.schaumstoss", tags: ["koerper"], zweck: ["angriff"], abklingzeit: 450,
    dauer: { schritte: 3 }, ankuendigung: "faehigkeit.schaumstoss.ankuendigung", unterbrechbar: true,
    ziel: { art: "feld", reichweite: 2, muster: { art: "quadrat", kante: 2 }, trifft: "wesen" }, wirkung: "schaumstoss",
  },
  // Fähigkeiten des Schwanzmonsters (datenproben/gegner.js): Stoß auf ein Wesen daneben, Griff auf bis zu 2 Felder,
  // Schleim als Geschoss
  schwanzstoss: {
    text: "faehigkeit.schwanzstoss", tags: ["koerper"], zweck: ["angriff"], abklingzeit: 300,
    ziel: { art: "wesen", reichweite: 1 }, wirkung: "schwanzstoss",
  },
  schwanzgriff: {
    text: "faehigkeit.schwanzgriff", tags: ["koerper"], zweck: ["angriff"], abklingzeit: 1000,
    ziel: { art: "wesen", reichweite: 2 }, wirkung: "schwanzgriff",
  },
  schleimwurf: {
    text: "faehigkeit.schleimwurf", tags: ["koerper"], zweck: ["angriff"], abklingzeit: 300,
    ziel: { art: "geschoss", reichweite: 5, trifft: "wesen", ueberVerbuendete: true }, wirkung: "schleimwurf",
  },
  saeureschwall: {
    text: "faehigkeit.saeureschwall", tags: ["koerper"], zweck: ["angriff"], abklingzeit: 900,
    dauer: { schritte: 3 }, ankuendigung: "faehigkeit.saeureschwall.ankuendigung", unterbrechbar: true,
    ziel: { art: "feld", reichweite: 5, muster: { art: "kreis", radius: 1 }, trifft: "wesen" }, wirkung: "saeureschwall",
  },
};
