// Disziplin Furcht (daten/skills.js) und ihre Mechanik: Ansteckung (systeme/ansteckung.js), Schrecken endet nach einem
// Angriff, dazu die Fähigkeiten des Probeinhalts
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { rohdaten, texteDe as texte } from "../src/inhalt.js";
import { miniSpiel, wesen, meldungenMitschneiden, weltLaufenLassen, gegenstandTragen } from "./hilfen.js";
import { datenLaden, neuesSpiel, befehlGeben } from "../src/kern/spiel.js";
import { effektAnwenden } from "../src/kern/effekte.js";
import { vorgangAbschliessen } from "../src/kern/vorgang.js";
import { hakenAusloesen } from "../src/kern/ereignisse.js";
import { modifiziert, modifikatorHinzufuegen } from "../src/kern/werte.js";
import { spielerin, kiVon } from "../src/kern/zustand.js";
import { holen } from "../src/kern/register.js";
import { zustandSetzen, hatZustand } from "../src/systeme/zustaende.js";
import { trefferwurf } from "../src/systeme/kampf.js";
import { verbrauchVon, fehlendeStufen } from "../src/systeme/faehigkeiten.js";
import { verbesserndeSkills } from "../src/systeme/verbesserung.js";
import { schwellenVon, skillVon } from "../src/systeme/skills.js";

const DATEN = datenLaden(rohdaten, { texte });
const KARTE = ["###########", "#.........#", "#.........#", "###########"];
const FURCHT = ["psi", "furcht"];
const ANSTECKUNG = { ziel: "ansteckung", tag: "furcht", art: "plus", betrag: 100 };
const TERROR = { ziel: "zustandskraft", tag: "furcht", art: "prozent", betrag: 100 };

// Ninkasi links, Gegner auf den Feldern [x, y], mit Zuständen und Effekten des Spielinhalts
function aufbau(felder, modifikatoren = [], karte = KARTE) {
  const spiel = miniSpiel(karte, { zustaende: DATEN.zustaende, effekte: DATEN.effekte });
  const ninkasi = wesen(spiel, 1, 1, "ninkasi", 20);
  spiel.zustand.spielerinId = ninkasi.id;
  for (const modifikator of modifikatoren) modifikatorHinzufuegen(ninkasi, { quelle: "test", ...modifikator });
  return { spiel, ninkasi, gegner: felder.map(([x, y]) => wesen(spiel, x, y, "gegner", 20)) };
}
const erschrecken = (spiel, ninkasi, ziel) => effektAnwenden(spiel, "furcht_schrecken_treffer", { quelleId: ninkasi.id, zielId: ziel.id, tags: FURCHT });
const getragen = (ziel) => ziel.zustaende?.find((instanz) => instanz.name === "schrecken");

test("Schrecken: das Ziel flieht vor der Urheberin, ein Angriff beendet ihn; mit voller Kraft hält er", () => {
  const { spiel, ninkasi, gegner: [ziel] } = aufbau([[4, 1]]);
  erschrecken(spiel, ninkasi, ziel);
  assert.equal(kiVon(ziel).modul, "fliehen");
  const schritt = holen("ki", "fliehen")(spiel, ziel, kiVon(ziel));
  assert.deepEqual([schritt.art, schritt.dx], ["bewegen", 1], "weg von Ninkasi");
  trefferwurf(spiel, { quelle: ninkasi, ziel, genauigkeit: 100 });
  assert.equal(hatZustand(ziel, "schrecken"), false);
  const terror = aufbau([[4, 1]], [TERROR]);
  erschrecken(terror.spiel, terror.ninkasi, terror.gegner[0]);
  trefferwurf(terror.spiel, { quelle: terror.ninkasi, ziel: terror.gegner[0], genauigkeit: 100 });
  assert.equal(hatZustand(terror.gegner[0], "schrecken"), true);
});

test("Ansteckung: jeder Feind daneben, sofort, mit Dauer und Kraft des ersten, aber nicht weiter und nicht Ninkasi", () => {
  const { spiel, ninkasi, gegner: [erster, daneben, schraeg, ferner] } = aufbau([[2, 1], [3, 1], [3, 2], [4, 1]], [ANSTECKUNG, TERROR]);
  const meldungen = meldungenMitschneiden(spiel);
  erschrecken(spiel, ninkasi, erster);
  for (const angesteckt of [daneben, schraeg]) {
    const instanz = getragen(angesteckt);
    assert.deepEqual([instanz.ende - instanz.beginn, instanz.kraft, instanz.gesprungen], [400, 200, true]);
  }
  assert.equal(hatZustand(ferner, "schrecken"), false, "steckt nicht weiter an");
  assert.equal(hatZustand(ninkasi, "schrecken"), false);
  assert.equal(meldungen.filter((meldung) => meldung.art === "zustand_steckt_an").length, 2);
});

test("Ansteckung: nicht ohne Skill, nicht durch Wände, nicht bei Immunen, nicht mit fremden Tags", () => {
  const ohne = aufbau([[4, 1], [5, 1]]);
  erschrecken(ohne.spiel, ohne.ninkasi, ohne.gegner[0]);
  assert.equal(hatZustand(ohne.gegner[1], "schrecken"), false, "ohne Skill");
  const wand = aufbau([[4, 1], [4, 3]], [ANSTECKUNG], ["#######", "#.....#", "#######", "#.....#", "#######"]);
  wand.gegner.push(wesen(wand.spiel, 5, 1, "gegner", 20));
  wand.gegner[2].immunGegenZustaende = ["furcht"];
  erschrecken(wand.spiel, wand.ninkasi, wand.gegner[0]);
  assert.deepEqual(wand.gegner.map((ziel) => hatZustand(ziel, "schrecken")), [true, false, false]);
  const fremd = aufbau([[4, 1], [5, 1]], [ANSTECKUNG]);
  zustandSetzen(fremd.spiel, fremd.gegner[0], "traegheit", { quelleId: fremd.ninkasi.id });
  assert.equal(hatZustand(fremd.gegner[1], "traegheit"), false, "der Bann steckt nicht an");
});

test("Schreckensglanz: wer Ninkasi trifft, erschrickt etwa jedes zweite Mal, mit Dauer, Kraft und Ansteckung des Sets", () => {
  const laenger = { ziel: "zustandsdauer_wirken", tag: "furcht", art: "prozent", betrag: 50 };
  let erschrocken = 0;
  const versuche = 200;
  const { spiel, ninkasi, gegner: [angreifer, nachbar] } = aufbau([[2, 1], [3, 1]], [laenger, TERROR, ANSTECKUNG]);
  zustandSetzen(spiel, ninkasi, "schreckensglanz", { quelleId: ninkasi.id, dauer: 100000 });
  assert.equal(hatZustand(angreifer, "schreckensglanz"), false, "der Glanz selbst steckt niemanden an");
  for (let i = 0; i < versuche; i++) {
    for (const ziel of [angreifer, nachbar]) { delete ziel.zustaende; delete ziel.kontrolle; }
    hakenAusloesen(spiel, "nach_treffer", { quelleId: angreifer.id, zielId: ninkasi.id, tags: [], kettentiefe: 0 });
    vorgangAbschliessen(spiel);
    const instanz = getragen(angreifer);
    if (!instanz) continue;
    erschrocken++;
    assert.deepEqual([instanz.ende - instanz.beginn, instanz.kraft], [600, 200]);
    assert.equal(hatZustand(nachbar, "schrecken"), true);
  }
  assert.ok(erschrocken > versuche * 0.35 && erschrocken < versuche * 0.65, `${erschrocken} von ${versuche}`);
});

test("Grauen: schwächt, statt zu vertreiben, übersteht Angriffe und wächst mit der Kraft", () => {
  const { spiel, ninkasi, gegner: [ziel] } = aufbau([[4, 1]]);
  const { spiel: starkesSpiel, ninkasi: starke, gegner: [starkZiel] } = aufbau([[4, 1]], [TERROR]);
  for (const [s, n, z] of [[spiel, ninkasi, ziel], [starkesSpiel, starke, starkZiel]]) effektAnwenden(s, "furcht_grauen_treffer", { quelleId: n.id, zielId: z.id, tags: FURCHT });
  assert.deepEqual([modifiziert(spiel, ziel, "genauigkeit", 50), modifiziert(spiel, ziel, "schaden", 100)], [30, 80]);
  assert.deepEqual([modifiziert(starkesSpiel, starkZiel, "genauigkeit", 50), modifiziert(starkesSpiel, starkZiel, "schaden", 100)], [10, 60]);
  trefferwurf(spiel, { quelle: ninkasi, ziel, genauigkeit: 100 });
  assert.equal(hatZustand(ziel, "grauen"), true);
  weltLaufenLassen(spiel, 401);
  assert.equal(hatZustand(ziel, "grauen"), false);
});

const echtesSpiel = () => {
  const spiel = neuesSpiel(DATEN, 1);
  return { spiel, ninkasi: spielerin(spiel.zustand) };
};

test("Grundgerüst Furcht: vier Tiers an Psi allgemein, länger, billiger, Terror, Panik", () => {
  const { spiel, ninkasi } = echtesSpiel();
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "furcht");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  assert.deepEqual(skillVon(spiel, lehrling).voraussetzungen, [{ skill: "psi_allgemein_lehrling", stufe: 3 }]);
  assert.deepEqual(skillVon(spiel, meister).voraussetzungen, [{ skill: "psi_allgemein_geselle", stufe: 3 }]);
  const stufe = (name, zahl) => { ninkasi.skills[name] = { lernpunkte: schwellenVon(spiel, skillVon(spiel, name))[zahl - 1], rest: 0 }; };
  const wert = (ziel, basis, tags = FURCHT) => modifiziert(spiel, ninkasi, ziel, basis, { tags });
  const schrecken = spiel.daten.faehigkeiten.furcht_schrecken;
  const pp = verbrauchVon(spiel, ninkasi, schrecken).pp;
  stufe(lehrling, 1);
  assert.equal(wert("zustandsdauer_wirken", 400), 440);
  stufe(lehrling, 5);
  assert.equal(wert("zustandsdauer_wirken", 400), 600);
  stufe(geselle, 5);
  assert.ok(verbrauchVon(spiel, ninkasi, schrecken).pp < pp);
  assert.equal(wert("verbrauch.pp", 100), 75);
  stufe(meister, 1);
  assert.equal(wert("zustandskraft", 100), 120);
  stufe(meister, 5);
  assert.equal(wert("zustandskraft", 100), 200);
  assert.equal(wert("zustandskraft", 100, ["psi"]), 100, "andere Psi bleibt");
  stufe(goettlich, 1);
  assert.equal(wert("ansteckung", 0), 20);
  stufe(goettlich, 5);
  assert.equal(wert("ansteckung", 0), 100);
});

test("Probeinhalt Furcht: jede Tontafel lehrt ihre Fähigkeit, alle Tiers verbessern sie", () => {
  const { spiel, ninkasi } = echtesSpiel();
  const namen = Object.keys(spiel.daten.faehigkeiten).filter((name) => name.startsWith("furcht_"));
  assert.equal(namen.length, 3);
  for (const name of namen) {
    const typ = `tontafel_${name}`;
    const tafel = gegenstandTragen(spiel, ninkasi, { typ, ...structuredClone(spiel.daten.gegenstaende[typ]) });
    assert.ok(befehlGeben(spiel, { art: "lesen", gegenstandId: tafel.id }).ok, name);
    assert.ok(ninkasi.faehigkeiten.includes(name), name);
    assert.equal(fehlendeStufen(spiel, ninkasi, spiel.daten.faehigkeiten[name]), 1);
    const text = JSON.stringify(verbesserndeSkills(spiel, ninkasi, spiel.daten.faehigkeiten[name]));
    for (const tier of ["lehrling", "geselle", "meister", "goettlich"]) assert.ok(text.includes(`furcht_${tier}`), `${name}: ${tier}`);
  }
});

test("Probeinhalt Furcht: der Klagegeist schlägt Ninkasi in die Flucht", () => {
  const { spiel, ninkasi } = echtesSpiel();
  const geist = wesen(spiel, ninkasi.position.x + 1, ninkasi.position.y, "verderber", 20);
  assert.deepEqual(spiel.daten.wesen.klagegeist.faehigkeiten, ["furcht_schrecken"]);
  zustandSetzen(spiel, ninkasi, "schrecken", { quelleId: geist.id });
  assert.deepEqual([kiVon(ninkasi).modul, kiVon(ninkasi).bedrohungId], ["fliehen", geist.id]);
});
