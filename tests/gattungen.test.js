// Gattungen der Waffen und Handhabung (siehe docs/Wesen.md, Kampfwerte): Datenprüfung, Tags nach den Händen,
// Skills, die über die Tags von Gattung und Handhabung wirken
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { miniSpiel, wesen, lernendeSpielerin, gegenstandTragen, meldungenMitschneiden, rohdatenMitTesteintraegen } from "./hilfen.js";
import { befehlGeben, zeitkosten } from "../src/kern/spiel.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { vorgangAbschliessen } from "../src/kern/vorgang.js";
import { vorbereiten } from "../src/kern/daten.js";
import { bedingungenErfuellt } from "../src/kern/werte.js";
import { angriffeVon, nahkampf, angriffsdauer } from "../src/systeme/kampf.js";
import { handhabungVon, tagsDesStuecks, ausweichabzugDes } from "../src/systeme/ausruestung.js";
import { modifiziert } from "../src/kern/werte.js";
import { effektAnwenden } from "../src/kern/effekte.js";
import regeln from "../daten/regeln.js";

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
const SKILLS = {
  klinge_grund: skillMitTag("klinge", "kurze_klinge"), einhand_grund: skillMitTag("einhand", "einhand_frei"), wucht_grund: skillMitTag("wucht", "wucht"),
  rundum_grund: skillMitTag("rundum", "rundum"),
  // Ziele nach den Tags des Stücks (Zweihand in daten/skills.js): -2 Anforderung, halber Ausweichabzug, halber Durchschlag
  zweihand_grund: {
    text: "s.zweihand", set: "zweihand", tier: 1, primaer: "koerperlichkeit", sekundaer: "gewandtheit",
    jeStufe: [{ ziel: "anforderung.zweihand", art: "plus", betrag: -2 }, { ziel: "ausweichabzug.zweihand", art: "plus", betrag: -3 }, { ziel: "durchschlag", art: "plus", betrag: 50 }],
  },
};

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

const SCHWERER_ZWEIHAENDER = { ...waffe("schwerer_zweihaender", ["nahkampf", "wucht"], 2), tags: ["eisen"] };
Object.assign(SCHWERER_ZWEIHAENDER.ausruestung, { ausweichabzug: 5, anforderung: { koerperlichkeit: 14 } });
SCHWERER_ZWEIHAENDER.ausruestung.angriffe[0].effekt = "toedlich";
const lernen = (spiel, ninkasi, name) => { ninkasi.skills[name] = { lernpunkte: spiel.daten.regeln.lernen.stufen[0], rest: 0 }; };

const tagsDerProfile = (spiel, ninkasi) => angriffeVon(spiel, ninkasi).map((profil) => profil.tags);

test("Handhabung nach den Händen: Zweihänder, zwei Waffen, Waffe und leere Hand", () => {
  let { spiel, ninkasi } = aufstellen(ZWEIHAENDER);
  assert.deepEqual(tagsDerProfile(spiel, ninkasi), [["nahkampf", "lange_klinge", "zweihand"]]);
  ({ spiel, ninkasi } = aufstellen(DOLCH, DOLCH));
  assert.deepEqual(tagsDerProfile(spiel, ninkasi), [["nahkampf", "kurze_klinge", "zwei_waffen", "erste_hand"], ["nahkampf", "kurze_klinge", "zwei_waffen", "zweite_hand"]]);
  ({ spiel, ninkasi } = aufstellen(DOLCH));
  assert.deepEqual(tagsDerProfile(spiel, ninkasi), [["nahkampf", "kurze_klinge", "einhand_frei"]]);
  assert.deepEqual(DOLCH.ausruestung.angriffe[0].tags, ["nahkampf", "kurze_klinge"], "die Daten bleiben unberührt");
});

test("Abzug der zweiten Hand: Genauigkeit und Schaden der zweiten, Aufschlag auf die ganze Aktion, gemindert über zweiteHand.<abzug>", () => {
  const { spiel, ninkasi } = aufstellen(DOLCH, FACKEL);
  const { genauigkeit, schaden, kosten } = spiel.daten.regeln.kampf.zweiteHand;
  const [erste, zweite] = angriffeVon(spiel, ninkasi);
  const wert = (ziel, profil) => modifiziert(spiel, ninkasi, ziel, 100, { tags: profil.tags });
  assert.deepEqual([wert("genauigkeit", erste), wert("schaden", erste)], [100, 100], "die erste Hand ohne Abzug");
  assert.deepEqual([wert("genauigkeit", zweite), wert("schaden", zweite)], [100 - genauigkeit, 100 - schaden]);
  assert.equal(wert("kosten.nahkampf", erste), 100 + kosten, "der Aufschlag gilt für die ganze Aktion");
  // ein Modifikator auf den Abzug selbst, halbiert und ganz aufgehoben, nie darunter
  ninkasi.modifikatoren = [{ ziel: "zweiteHand.genauigkeit", art: "mal", betrag: 50 }, { ziel: "zweiteHand.kosten", art: "plus", betrag: -1000 }];
  assert.equal(wert("genauigkeit", zweite), 100 - genauigkeit / 2);
  assert.equal(wert("kosten.nahkampf", erste), 100, "der Aufschlag fällt nie unter 0");
  ninkasi.modifikatoren = [];
  // mit einer Waffe kein Abzug
  ninkasi.ausgeruestet.pop();
  assert.deepEqual([wert("genauigkeit", zweite), wert("kosten.nahkampf", erste)], [100, 100]);
});

test("Abzug der zweiten Hand: die Aktion mit zwei Waffen kostet mehr", () => {
  const kosten = (...vorlagen) => {
    const { spiel, ninkasi } = aufstellen(...vorlagen);
    const { grundkosten, umstaende } = angriffsdauer(spiel, ninkasi);
    return zeitkosten(spiel, ninkasi, "nahkampf", umstaende, grundkosten);
  };
  const eine = kosten(DOLCH), zwei = kosten(DOLCH, DOLCH);
  assert.ok(eine > 0);
  assert.equal(zwei, eine + (eine * regeln.kampf.zweiteHand.kosten) / 100);
});

test("Handhabung: die Fackel ist eine Waffe, die Laterne nicht, macht die Hand aber auch nicht frei; die Faust ohne", () => {
  let { spiel, ninkasi } = aufstellen(DOLCH, FACKEL);
  assert.equal(handhabungVon(spiel, ninkasi), "zwei_waffen");
  assert.deepEqual(tagsDerProfile(spiel, ninkasi), [["nahkampf", "kurze_klinge", "zwei_waffen", "erste_hand"], ["nahkampf", "wucht", "zwei_waffen", "zweite_hand"]]);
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

test("Tag zweihand am Stück: errechnet für Waffen mit belegt 2, für Anforderung und Ausweichabzug", () => {
  const { spiel, ninkasi } = aufstellen(SCHWERER_ZWEIHAENDER);
  const stueck = spiel.zustand.entitaeten[ninkasi.ausgeruestet[0]];
  assert.deepEqual(tagsDerProfile(spiel, ninkasi), [["nahkampf", "wucht", "zweihand"]]);
  assert.deepEqual(tagsDesStuecks(stueck), ["eisen", "zweihand"]);
  assert.deepEqual(SCHWERER_ZWEIHAENDER.tags, ["eisen"], "die Daten bleiben unberührt");
  assert.deepEqual(tagsDesStuecks(structuredClone(DOLCH)), [], "eine Hand: kein Tag");
  assert.deepEqual(tagsDesStuecks({ typ: "bogen", ausruestung: { platz: "hand", belegt: 2 } }), [], "ohne Angriffe keine Zweihandwaffe");
  // Körperlichkeit 10 gegen 14: 4 Punkte fehlen, je -5 % Genauigkeit
  assert.equal(modifiziert(spiel, ninkasi, "genauigkeit", 100), 80);
  assert.equal(ausweichabzugDes(spiel, ninkasi, stueck), 5);
  lernen(spiel, ninkasi, "zweihand_grund");
  assert.equal(modifiziert(spiel, ninkasi, "genauigkeit", 100), 90, "Anforderung 12: nur noch 2 Punkte fehlen");
  assert.equal(ausweichabzugDes(spiel, ninkasi, stueck), 2);
  ninkasi.eigenschaften.koerperlichkeit = 13;
  assert.equal(modifiziert(spiel, ninkasi, "genauigkeit", 100), 100, "erfüllt: kein Abzug, kein Bonus darüber");
});

test("Durchschlag: der Überschuss eines tödlichen Zweihandtreffers trifft den ersten Feind daneben in Reichweite, ohne Kette", () => {
  const { spiel, ninkasi } = aufstellen(SCHWERER_ZWEIHAENDER);
  ninkasi.eigenschaften.koerperlichkeit = 14;
  lernen(spiel, ninkasi, "zweihand_grund");
  const opfer = wesen(spiel, 2, 1, "feinde", 10);
  const ausserReichweite = wesen(spiel, 3, 1, "feinde", 1000);
  const daneben = wesen(spiel, 2, 2, "feinde", 1000);
  const meldungen = meldungenMitschneiden(spiel);
  nahkampf(spiel, ninkasi, opfer);
  vorgangAbschliessen(spiel);
  assert.equal(spiel.zustand.entitaeten[opfer.id], undefined);
  assert.equal(daneben.werte.lp.aktuell, 1000 - 495, "die Hälfte von 990 über die letzten LP");
  assert.equal(ausserReichweite.werte.lp.aktuell, 1000, "neben dem Opfer, aber nicht in Reichweite");
  const durchschlag = meldungen.find((meldung) => meldung.art === "durchschlag");
  assert.deepEqual([durchschlag.opfer.id, durchschlag.ziel.id, durchschlag.menge], [opfer.id, daneben.id, 495]);
  assert.equal(meldungen.filter((meldung) => meldung.art === "durchschlag").length, 1);
});

test("Durchschlag: nicht mit einer Hand, nicht ohne Tod, nicht ohne Modifikator", () => {
  const schaden = (vorlage, { lp = 10, ohneSkill = false } = {}) => {
    const { spiel, ninkasi } = aufstellen(vorlage);
    ninkasi.eigenschaften.koerperlichkeit = 14;
    if (!ohneSkill) lernen(spiel, ninkasi, "zweihand_grund");
    const opfer = wesen(spiel, 2, 1, "feinde", lp);
    const daneben = wesen(spiel, 2, 2, "feinde", 1000);
    nahkampf(spiel, ninkasi, opfer);
    vorgangAbschliessen(spiel);
    return 1000 - daneben.werte.lp.aktuell;
  };
  const einhaendig = { ...waffe("axt", ["nahkampf", "wucht"]) };
  einhaendig.ausruestung.angriffe[0].effekt = "toedlich";
  assert.equal(schaden(SCHWERER_ZWEIHAENDER), 495);
  assert.equal(schaden(einhaendig), 0, "einhändig");
  assert.equal(schaden(SCHWERER_ZWEIHAENDER, { lp: 5000 }), 0, "das Ziel überlebt");
  assert.equal(schaden(SCHWERER_ZWEIHAENDER, { ohneSkill: true }), 0, "ohne Modifikator");
});

test("Baustein angreifen mit mitTags: die Tags des Effekts kommen zu denen der Profile", () => {
  const { spiel, ninkasi } = aufstellen(DOLCH);
  lernen(spiel, ninkasi, "rundum_grund");
  spiel.daten.effekte.mit_tags = { tags: ["rundum"], schritte: [{ baustein: "angreifen", mitTags: true }] };
  spiel.daten.effekte.ohne_tags = { tags: ["rundum"], schritte: [{ baustein: "angreifen" }] };
  const feind = wesen(spiel, 2, 1, "feinde", 50);
  const meldungen = meldungenMitschneiden(spiel);
  for (const effekt of ["ohne_tags", "mit_tags"]) effektAnwenden(spiel, effekt, { quelleId: ninkasi.id, zielId: feind.id, tags: ["rundum"] });
  assert.deepEqual(meldungen.filter((meldung) => meldung.art === "schaden").map((meldung) => meldung.menge), [1, 2]);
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
  assert.ok(fehlerMit(mitWaffe(["nahkampf", "wucht", "zweite_hand"])).some((meldung) => meldung.includes("zweite_hand setzt die Ausrüstung")), "auch die Tags der Hände");
  assert.ok(fehlerMit((daten) => { daten.gegenstaende.testgegenstand.tags = ["zweihand"]; }).some((meldung) => meldung.includes("zweihand setzt die Ausrüstung")), "auch am Stück");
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
