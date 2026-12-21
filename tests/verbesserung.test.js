// Welche Skills eine Fähigkeit verbessern (src/systeme/verbesserung.js) und wie das Fähigkeitenfenster eine Fähigkeit
// beschreibt (src/anzeige/fenster.js); Testinhalt, dazu Prüfungen über den ganzen Spielinhalt
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { rohdaten, texteDe } from "../src/inhalt.js";
import grammatikDe from "../sprache/de/grammatik.js";
import { miniSpiel, lernendeSpielerin } from "./hilfen.js";
import { verbesserndeSkills, artDesZiels, NICHT_AN_FAEHIGKEITEN } from "../src/systeme/verbesserung.js";
import { fensterHtml } from "../src/anzeige/fenster.js";
import { fensterOeffnen } from "../src/eingabe/fenster.js";
import "../src/eingabe/faehigkeiten.js";
import { erstelleTexte } from "../src/anzeige/texte.js";
import { erstelleGrammatik } from "../src/anzeige/grammatik.js";

const skill = (angaben) => ({ text: "skill.zerstoerung_lehrling", set: "test", tier: 1, primaer: "klugheit", sekundaer: "klugheit", ...angaben });
const SKILLS = {
  schaden_magie: skill({ jeStufe: [{ ziel: "schaden", tag: "magie", art: "prozent", betrag: 5 }] }),
  krit_magie: skill({ jeStufe: [{ ziel: "kritfaktor", tag: "magie", art: "plus", betrag: 5 }] }),
  verbrauch_magie: skill({ jeStufe: [{ ziel: "verbrauch.mp", tag: "magie", art: "prozent", betrag: -5 }] }),
  abklingzeit_magie: skill({ jeStufe: [{ ziel: "abklingzeit", tag: "magie", art: "prozent", betrag: -10 }] }),
  widerstand_magie: skill({ jeStufe: [{ ziel: "widerstand", tag: "magie", art: "plus", betrag: 5 }] }),
  schaden_psi: skill({ jeStufe: [{ ziel: "schaden", tag: "psi", art: "prozent", betrag: 5 }] }),
  radius_magie: skill({ abStufe: { 3: { modifikatoren: [{ ziel: "radius", tag: "magie", art: "plus", betrag: 1 }] } } }),
  dauer_lauf: skill({ jeStufe: [{ ziel: "dauer.zustand", tag: "lauf", art: "prozent", betrag: 10 }] }),
  im_lauf: skill({ jeStufe: [{ ziel: "kosten.bewegen", art: "prozent", betrag: -5, wenn: [{ bedingung: "hat_zustand", zustand: "lauf" }] }] }),
  treffer_magie: skill({ ausloeserJeStufe: [{ bei: "nach_treffer", rolle: "quelle", tag: "magie", ziel: "ziel", effekt: "wunde", chance: 5 }] }),
  getroffen_magie: skill({ ausloeserJeStufe: [{ bei: "nach_treffer", rolle: "ziel", tag: "magie", ziel: "quelle", effekt: "wunde", chance: 5 }] }),
  verborgen: skill({ freischaltung: true, jeStufe: [{ ziel: "schaden", tag: "magie", art: "prozent", betrag: 5 }] }),
};
const INHALT = {
  skills: SKILLS,
  zustaende: { lauf: { text: "zustand.sprint", tags: ["lauf"], dauer: 100 } },
  effekte: {
    wunde: { schritte: [{ baustein: "schaden", art: "magie", menge: 3 }] },
    blitz: { schritte: [{ baustein: "trefferwurf", genauigkeit: 80, effekt: "wunde" }] },
    loslaufen: { schritte: [{ baustein: "zustand_setzen", zustand: "lauf" }] },
  },
  faehigkeiten: {
    blitz: {
      text: "faehigkeit.testfaehigkeit", beschreibung: "faehigkeit.testfaehigkeit.beschreibung", tags: ["magie", "nuetzlich"], verbrauch: { mp: 10 }, abklingzeit: 200,
      ziel: { art: "feld", reichweite: 6, muster: { art: "kreis", radius: 1 }, trifft: "wesen" }, wirkung: "blitz",
    },
    sicherer_blitz: { text: "faehigkeit.testfaehigkeit", tags: ["magie"], ziel: { art: "wesen", reichweite: 1 }, wirkung: "wunde" },
    lauf: { text: "faehigkeit.sprint", tags: ["lauf"], ziel: { art: "selbst" }, wirkung: "loslaufen" },
    lauf_fuer_andere: { text: "faehigkeit.sprint", tags: ["lauf"], ziel: { art: "wesen", reichweite: 3 }, wirkung: "loslaufen" },
  },
};

function aufstellen() {
  const spiel = miniSpiel(["#####", "#...#", "#####"], INHALT);
  const ninkasi = lernendeSpielerin(spiel, 1, 1);
  ninkasi.faehigkeiten = Object.keys(INHALT.faehigkeiten);
  const namen = (name) => verbesserndeSkills(spiel, ninkasi, spiel.daten.faehigkeiten[name]).map((eintrag) => eintrag.name);
  return { spiel, ninkasi, namen };
}

test("ein Skill verbessert, wenn sein Tag an einer Stelle ansetzt, die die Fähigkeit hat", () => {
  const { namen } = aufstellen();
  assert.deepEqual(namen("blitz"), ["schaden_magie", "krit_magie", "verbrauch_magie", "abklingzeit_magie", "radius_magie", "treffer_magie"]);
  assert.deepEqual(namen("sicherer_blitz"), ["schaden_magie"], "ohne Trefferwurf, Verbrauch, Abklingzeit und Fläche bleibt der Schaden");
});

test("die Dauer des eigenen Zustands zählt nur, wenn die Fähigkeit auf die Wirkende selbst wirkt", () => {
  const { namen } = aufstellen();
  assert.deepEqual(namen("lauf"), ["dauer_lauf", "im_lauf"]);
  assert.deepEqual(namen("lauf_fuer_andere"), []);
});

test("verborgene Skills erscheinen erst, wenn sie freigeschaltet sind", () => {
  const { ninkasi, namen } = aufstellen();
  ninkasi.freigeschaltet = ["verborgen"];
  assert.ok(namen("sicherer_blitz").includes("verborgen"));
});

test("Fähigkeitenfenster: Beschreibung, Schule, Reichweite, Fläche, Abklingzeit nach Skills und Verbessert durch", () => {
  const { spiel, ninkasi } = aufstellen();
  const texte = erstelleTexte(texteDe, erstelleGrammatik(grammatikDe));
  const zeigen = (gewaehlt) => fensterHtml({ spiel, daten: spiel.daten, texte }, fensterOeffnen([], "faehigkeiten", { gewaehlt }));
  const vorher = zeigen("blitz");
  assert.ok(vorher.includes(texteDe["faehigkeit.testfaehigkeit.beschreibung"]));
  assert.match(vorher, /Schule: Magie</, "Tags ohne Schule bleiben weg");
  assert.match(vorher, /Reichweite: 6 Felder/);
  assert.match(vorher, /Fläche: Kreis, Radius 1/);
  assert.match(vorher, /Abklingzeit 200/);
  assert.match(vorher, /Verbessert durch/);
  assert.doesNotMatch(vorher, /●/);
  ninkasi.skills.abklingzeit_magie = { lernpunkte: 1000000, rest: 0 };
  const nachher = zeigen("blitz");
  assert.match(nachher, /●●●●●/);
  assert.match(nachher, /Abklingzeit 100/, "gezeigt wird, was gilt");
  assert.match(zeigen("sicherer_blitz"), /Reichweite: 1 Feld</);
  assert.match(zeigen("lauf"), /Reichweite: Ninkasi selbst/);
});

test("jede Fähigkeit im Spielinhalt hat eine Beschreibung", () => {
  const ohne = Object.entries(rohdaten.faehigkeiten).filter(([, faehigkeit]) => !(faehigkeit.beschreibung in texteDe)).map(([name]) => name);
  assert.deepEqual(ohne, []);
});

// Sonst fehlte ein neuer Skill still unter "Verbessert durch"
test("jedes Modifikatorziel mit dem Tag einer Fähigkeit ist eingeordnet", () => {
  const tags = new Set(Object.values(rohdaten.faehigkeiten).flatMap((faehigkeit) => faehigkeit.tags || []));
  const offen = new Set();
  for (const definition of Object.values(rohdaten.skills)) {
    const modifikatoren = [...(definition.jeStufe || []), ...Object.values(definition.abStufe || {}).flatMap((eintrag) => eintrag.modifikatoren || [])];
    for (const { ziel, tag } of modifikatoren) if (tags.has(tag) && !artDesZiels(ziel) && !NICHT_AN_FAEHIGKEITEN.includes(ziel)) offen.add(ziel);
  }
  assert.deepEqual([...offen], []);
});
