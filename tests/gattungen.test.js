// Gattungen der Waffen und Handhabung (siehe docs/Wesen.md, Kampfwerte): Datenprüfung, Tags nach den Händen,
// Skills, die über die Tags von Gattung und Handhabung wirken
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { miniSpiel, wesen, lernendeSpielerin, gegenstandTragen, meldungenMitschneiden, rohdatenMitTesteintraegen } from "./hilfen.js";
import { befehlGeben } from "../src/kern/spiel.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { vorgangAbschliessen } from "../src/kern/vorgang.js";
import { vorbereiten } from "../src/kern/daten.js";
import { bedingungenErfuellt } from "../src/kern/werte.js";
import { angriffeVon, nahkampf } from "../src/systeme/kampf.js";
import { handhabungVon } from "../src/systeme/ausruestung.js";

const KARTE = ["#######", "#.....#", "#.....#", "#######"];
const PLAETZE = { hand: 2, kopf: 1, brust: 1, beine: 1, hals: 1, finger: 2 };
const EFFEKTE = {
  stoss: { schritte: [{ baustein: "schaden", art: "stumpf", menge: 1 }] },
  toedlich: { schritte: [{ baustein: "schaden", menge: 1000 }] },
};
const FAUST = [{ name: "faust", genauigkeit: 100, effekt: "stoss", tags: ["nahkampf", "waffenlos"] }];
const waffe = (name, tags, belegt = 1) => ({ typ: name, text: `g.${name}`, ausruestung: { platz: "hand", belegt, angriffe: [{ name, genauigkeit: 100, effekt: "stoss", tags }] } });
const DOLCH = waffe("dolch", ["nahkampf", "kurze_klinge"]);
const ZWEIHAENDER = waffe("zweihaender", ["nahkampf", "lange_klinge"], 2);
const FACKEL = waffe("fackel", ["nahkampf", "wucht"]);
const LATERNE = { typ: "laterne", text: "g.laterne", ausruestung: { platz: "hand" } };
// je Stufe doppelter Schaden, nur mit dem Tag
const skillMitTag = (set, tag) => ({ text: `s.${set}`, set, tier: 1, primaer: "gewandtheit", sekundaer: "sinnlichkeit", jeStufe: [{ ziel: "schaden", tag, art: "prozent", betrag: 100 }] });
const SKILLS = { klinge_grund: skillMitTag("klinge", "kurze_klinge"), einhand_grund: skillMitTag("einhand", "einhand_frei"), wucht_grund: skillMitTag("wucht", "wucht") };

function aufstellen(...vorlagen) {
  const spiel = miniSpiel(KARTE, { effekte: EFFEKTE, skills: SKILLS });
  const ninkasi = lernendeSpielerin(spiel, 1, 1);
  Object.assign(ninkasi, { inventar: [], plaetze: { ...PLAETZE }, angriffe: FAUST });
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  for (const vorlage of vorlagen) {
    const gegenstand = gegenstandTragen(spiel, ninkasi, structuredClone(vorlage));
    assert.equal(befehlGeben(spiel, { art: "anlegen", gegenstandId: gegenstand.id }).ok, true, `${vorlage.typ} anlegen`);
  }
  return { spiel, ninkasi };
}

const tagsDerProfile = (spiel, ninkasi) => angriffeVon(spiel, ninkasi).map((profil) => profil.tags);

test("Handhabung nach den Händen: Zweihänder, zwei Waffen, Waffe und leere Hand", () => {
  let { spiel, ninkasi } = aufstellen(ZWEIHAENDER);
  assert.deepEqual(tagsDerProfile(spiel, ninkasi), [["nahkampf", "lange_klinge", "zweihand"]]);
  ({ spiel, ninkasi } = aufstellen(DOLCH, DOLCH));
  assert.deepEqual(tagsDerProfile(spiel, ninkasi), [["nahkampf", "kurze_klinge", "zwei_waffen"], ["nahkampf", "kurze_klinge", "zwei_waffen"]]);
  ({ spiel, ninkasi } = aufstellen(DOLCH));
  assert.deepEqual(tagsDerProfile(spiel, ninkasi), [["nahkampf", "kurze_klinge", "einhand_frei"]]);
  assert.deepEqual(DOLCH.ausruestung.angriffe[0].tags, ["nahkampf", "kurze_klinge"], "die Daten bleiben unberührt");
});

test("Handhabung: die Fackel ist eine Waffe, die Laterne nicht, macht die Hand aber auch nicht frei; die Faust ohne", () => {
  let { spiel, ninkasi } = aufstellen(DOLCH, FACKEL);
  assert.equal(handhabungVon(spiel, ninkasi), "zwei_waffen");
  assert.deepEqual(tagsDerProfile(spiel, ninkasi), [["nahkampf", "kurze_klinge", "zwei_waffen"], ["nahkampf", "wucht", "zwei_waffen"]]);
  ({ spiel, ninkasi } = aufstellen(DOLCH, LATERNE));
  assert.equal(handhabungVon(spiel, ninkasi), null);
  assert.deepEqual(tagsDerProfile(spiel, ninkasi), [["nahkampf", "kurze_klinge"]]);
  ({ spiel, ninkasi } = aufstellen(LATERNE));
  assert.deepEqual(tagsDerProfile(spiel, ninkasi), [["nahkampf", "waffenlos"]], "nur die Laterne: die Faust, ohne Handhabung");
});

test("Bedingung handhabung: Ausweichen nur mit freier Hand, nicht mit Laterne, Fackel oder Zweihänder", () => {
  const mitFreierHand = (...vorlagen) => {
    const { spiel, ninkasi } = aufstellen(...vorlagen);
    return bedingungenErfuellt(spiel, ninkasi, [{ bedingung: "handhabung", tag: "einhand_frei" }]);
  };
  assert.equal(mitFreierHand(DOLCH), true);
  assert.equal(mitFreierHand(DOLCH, LATERNE), false, "die Laterne belegt die Hand");
  assert.equal(mitFreierHand(DOLCH, FACKEL), false, "zwei Waffen");
  assert.equal(mitFreierHand(ZWEIHAENDER), false);
  assert.equal(mitFreierHand(), false, "die Faust hat keine Handhabung");
  const { spiel, ninkasi } = aufstellen(ZWEIHAENDER);
  assert.equal(bedingungenErfuellt(spiel, ninkasi, [{ bedingung: "handhabung", tag: "zweihand" }]), true);
});

test("Skills über die Tags: ein Dolchstich trägt Gattung und Handhabung, die Wucht wirkt nicht", () => {
  const { spiel, ninkasi } = aufstellen(DOLCH);
  for (const name of Object.keys(SKILLS)) ninkasi.skills[name] = { lernpunkte: spiel.daten.regeln.lernen.stufen[0], rest: 0 };
  const meldungen = meldungenMitschneiden(spiel);
  const feind = wesen(spiel, 2, 1, "feinde", 50);
  nahkampf(spiel, ninkasi, feind);
  vorgangAbschliessen(spiel);
  const schaden = meldungen.find((meldung) => meldung.art === "schaden");
  assert.equal(schaden.kritisch ?? false, false);
  assert.equal(schaden.menge, 4, "mal 2 für die kurze Klinge, mal 2 für die freie Hand, nicht für die Wucht");
});

function fehlerMit(aendern) {
  const daten = rohdatenMitTesteintraegen();
  aendern(daten);
  return vorbereiten(daten).fehler;
}

const mitWaffe = (tags) => (daten) => { daten.gegenstaende.testgegenstand.ausruestung = { platz: "hand", angriffe: [{ name: "test", genauigkeit: 80, effekt: "testeffekt", tags }] }; };

test("Datenprüfung: genau eine Gattung an jedem Nahkampfprofil und jedem Schuss, keine Handhabung in den Daten", () => {
  assert.deepEqual(fehlerMit(mitWaffe(["nahkampf", "wucht"])), []);
  assert.ok(fehlerMit(mitWaffe(["nahkampf"])).some((meldung) => meldung.includes("genau eine Gattung des Nahkampfs") && meldung.includes("keine")));
  assert.ok(fehlerMit(mitWaffe(["nahkampf", "wucht", "stange"])).some((meldung) => meldung.includes("hat wucht, stange")));
  assert.ok(fehlerMit(mitWaffe(["nahkampf", "stangenwaffe"])).some((meldung) => meldung.includes("genau eine Gattung")), "ein Tippfehler fällt auf");
  assert.ok(fehlerMit(mitWaffe(["nahkampf", "wucht", "zweihand"])).some((meldung) => meldung.includes("zweihand setzt die Ausrüstung")));
  assert.ok(fehlerMit(mitWaffe(["einhand_frei"])).some((meldung) => meldung.includes("einhand_frei setzt die Ausrüstung")), "auch ohne nahkampf");
  assert.ok(fehlerMit((daten) => { daten.wesen.testwesen.angriffe = [{ name: "biss", genauigkeit: 80, effekt: "testeffekt", tags: ["nahkampf"] }]; })
    .some((meldung) => meldung.startsWith("wesen.testwesen") && meldung.includes("Gattung")), "auch an Wesen");
  assert.ok(fehlerMit((daten) => { daten.gegenstaende.kurzbogen.ausruestung.schuss.tags = ["fernkampf"]; })
    .some((meldung) => meldung.includes("schuss") && meldung.includes("genau eine Gattung des Fernkampfs")));
});

test("Datenprüfung der Gattungen selbst: Listen, nichts doppelt, keine Handhabung", () => {
  assert.ok(fehlerMit((daten) => { daten.gattungen = { ...daten.gattungen, nahkampf: [...daten.gattungen.nahkampf, "spann"] }; }).some((meldung) => meldung.includes("spann kommt doppelt vor")));
  assert.ok(fehlerMit((daten) => { daten.gattungen = { ...daten.gattungen, fernkampf: [...daten.gattungen.fernkampf, "zweihand"] }; }).some((meldung) => meldung.includes("Tag der Handhabung")));
  assert.ok(fehlerMit((daten) => { daten.gattungen = { ...daten.gattungen, magie: ["formel"] }; }).some((meldung) => meldung.includes("gattungen.magie")));
  assert.ok(fehlerMit((daten) => { delete daten.gattungen; }).some((meldung) => meldung.startsWith("gattungen")));
});
