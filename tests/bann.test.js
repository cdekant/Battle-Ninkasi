// Schule Bann (daten/skills.js) und ihre Mechanik: Kraft gewirkter Zustände (zustandskraft), Überspringen
// (systeme/zustandssprung.js), mehrere Befehlsveränderer je Zustand, Schlaf, dazu die Zauber des Probeinhalts
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { rohdaten, texteDe as texte } from "../src/inhalt.js";
import { miniSpiel, wesen, meldungenMitschneiden, weltLaufenLassen, gegenstandTragen, rohdatenMitTesteintraegen } from "./hilfen.js";
import { datenLaden, neuesSpiel, befehlGeben } from "../src/kern/spiel.js";
import { vorbereiten } from "../src/kern/daten.js";
import { effektAnwenden } from "../src/kern/effekte.js";
import { vorgangAbschliessen } from "../src/kern/vorgang.js";
import { modifiziert, modifikatorHinzufuegen } from "../src/kern/werte.js";
import { spielerin, kiVon } from "../src/kern/zustand.js";
import { holen } from "../src/kern/register.js";
import { zustandSetzen, zustandBeenden, hatZustand, staerkeProzent, istWehrlos, istHandlungsunfaehig } from "../src/systeme/zustaende.js";
import { sprungchance } from "../src/systeme/zustandssprung.js";
import { trefferwurf } from "../src/systeme/kampf.js";
import { verbrauchVon, fehlendeStufen, risikochance } from "../src/systeme/faehigkeiten.js";
import { schwellenVon, skillVon } from "../src/systeme/skills.js";

const KARTE = ["###########", "#.........#", "#.........#", "###########"];
const BANN = ["magie", "bann"];
const ZUSTAENDE = {
  traege: { text: "z.traege", tags: ["kontrolle", "bann"], dauer: 400, modifikatoren: [{ ziel: "kosten.alle", art: "prozent", betrag: 100 }] },
  schlafend: { text: "z.schlafend", tags: ["bann", "wehrlos"], dauer: 400, handlungsunfaehig: true, endetNachAngriff: true },
  dauerhaft: { text: "z.dauerhaft", tags: ["bann"] },
};
const EFFEKTE = {
  bannen: { schritte: [{ baustein: "zustand_setzen", zustand: "traege" }] },
  toedlich: { schritte: [{ baustein: "schaden", menge: 1000 }] },
};

// Ninkasi links, Gegner auf den Feldern [x, y]
function aufbau(felder, modifikatoren = []) {
  const spiel = miniSpiel(KARTE, { zustaende: ZUSTAENDE, effekte: EFFEKTE });
  const ninkasi = wesen(spiel, 1, 1, "ninkasi", 20);
  spiel.zustand.spielerinId = ninkasi.id;
  for (const modifikator of modifikatoren) modifikatorHinzufuegen(ninkasi, { quelle: "test", ...modifikator });
  const gegner = felder.map(([x, y]) => wesen(spiel, x, y, "gegner", 20));
  return { spiel, ninkasi, gegner };
}
const bannen = (spiel, ninkasi, ziel, tags = BANN) => effektAnwenden(spiel, "bannen", { quelleId: ninkasi.id, zielId: ziel.id, tags });
const SPRUNG = { ziel: "zustandssprung", tag: "bann", art: "plus", betrag: 100 };
const KRAFT = { ziel: "zustandskraft", tag: "bann", art: "prozent", betrag: 50 };
const getragen = (ziel, name = "traege") => ziel.zustaende?.find((instanz) => instanz.name === name);

test("Kraft: skaliert, was der Zustand bewirkt, nur mit dem Tag des Effekts; ohne sie steht nichts an der Instanz", () => {
  const { spiel, ninkasi, gegner: [stark, fremd] } = aufbau([[4, 1], [6, 1]], [KRAFT]);
  bannen(spiel, ninkasi, stark);
  bannen(spiel, ninkasi, fremd, ["magie"]);
  assert.equal(getragen(stark).kraft, 150);
  assert.equal(modifiziert(spiel, stark, "kosten.alle", 100), 250, "+150 statt +100 %");
  assert.equal(staerkeProzent(spiel, getragen(stark)), 150);
  assert.equal("kraft" in getragen(fremd), false);
  assert.equal(modifiziert(spiel, fremd, "kosten.alle", 100), 200);
});

test("Kraft: eine schwächere Auffrischung behält die höhere", () => {
  const { spiel, ninkasi, gegner: [ziel] } = aufbau([[4, 1]]);
  zustandSetzen(spiel, ziel, "traege", { quelleId: ninkasi.id, kraft: 130 });
  zustandSetzen(spiel, ziel, "traege", { quelleId: ninkasi.id });
  assert.equal(getragen(ziel).kraft, 130);
});

test("Schlaf: wehrlos, ein Angriff weckt; Kraft über 100 ist die Chance weiterzuschlafen", () => {
  const { spiel, ninkasi, gegner: [ziel, tief] } = aufbau([[4, 1], [6, 1]]);
  zustandSetzen(spiel, ziel, "schlafend", { quelleId: ninkasi.id });
  zustandSetzen(spiel, tief, "schlafend", { quelleId: ninkasi.id, kraft: 200 });
  assert.ok(istWehrlos(spiel, ziel) && istHandlungsunfaehig(spiel, ziel));
  for (const opfer of [ziel, tief]) trefferwurf(spiel, { quelle: ninkasi, ziel: opfer, genauigkeit: 100 });
  assert.equal(hatZustand(ziel, "schlafend"), false);
  assert.equal(hatZustand(tief, "schlafend"), true, "100 % schlafen sicher weiter");
});

test("Überspringen: beim Ablauf auf den nächsten Feind, mit voller Dauer und Kraft, nur auf einen", () => {
  const { spiel, ninkasi, gegner: [erster, naher, ferner] } = aufbau([[4, 1], [5, 1], [6, 1]], [SPRUNG, KRAFT]);
  const meldungen = meldungenMitschneiden(spiel);
  bannen(spiel, ninkasi, erster);
  assert.equal("spruenge" in getragen(erster), false, "gewirkt, nicht gesprungen");
  weltLaufenLassen(spiel, 401);
  assert.equal(hatZustand(erster, "traege"), false);
  const neu = getragen(naher);
  assert.deepEqual([neu.ende - neu.beginn, neu.kraft, neu.spruenge], [400, 150, 1]);
  assert.equal(hatZustand(ferner, "traege"), false, "nur einer");
  assert.equal(meldungen.filter((meldung) => meldung.art === "zustand_springt").length, 1);
});

test("Überspringen: jeder weitere Sprung gelingt halb so oft, bis die Kette endet", () => {
  const { spiel, ninkasi } = aufbau([], [SPRUNG]);
  const chancen = (quelle) => [0, 1, 2, 3, 6, 7, 40].map((spruenge) => sprungchance(spiel, quelle, ZUSTAENDE.traege, spruenge));
  assert.deepEqual(chancen(ninkasi), [100, 50, 25, 12, 1, 0, 0]);
  modifikatorHinzufuegen(ninkasi, { ...SPRUNG, quelle: "test" });
  assert.deepEqual(chancen(ninkasi).slice(0, 2), [100, 50], "über 100 % hebt auch den zweiten nicht");
});

test("Überspringen: der zweite Sprung zählt weiter und gelingt rund jedes zweite Mal", () => {
  const { spiel, ninkasi, gegner: [erster, naher] } = aufbau([[4, 1], [5, 1]], [SPRUNG]);
  let gesprungen = 0;
  for (let i = 0; i < 200; i++) { // schlafend trägt den Tag kontrolle nicht, wird also nie immun
    zustandSetzen(spiel, erster, "schlafend", { quelleId: ninkasi.id, spruenge: 1 });
    weltLaufenLassen(spiel, spiel.zustand.zeit + 401);
    const neu = getragen(naher, "schlafend");
    if (!neu) continue;
    gesprungen++;
    assert.equal(neu.spruenge, 2);
    zustandBeenden(spiel, naher, neu, "entfernt");
  }
  assert.ok(gesprungen > 70 && gesprungen < 130, `${gesprungen} von 200`);
});

test("Überspringen: ein frisch gewirkter Bann auf einem gesprungenen zählt neu", () => {
  const { spiel, ninkasi, gegner: [ziel] } = aufbau([[4, 1]], [SPRUNG]);
  zustandSetzen(spiel, ziel, "schlafend", { quelleId: ninkasi.id, spruenge: 3 });
  assert.equal(getragen(ziel, "schlafend").spruenge, 3);
  zustandSetzen(spiel, ziel, "schlafend", { quelleId: ninkasi.id });
  assert.equal("spruenge" in getragen(ziel, "schlafend"), false);
});

test("Überspringen: auch beim Tod der Trägerin", () => {
  const { spiel, ninkasi, gegner: [opfer, nachbar] } = aufbau([[4, 1], [5, 2]], [SPRUNG]);
  bannen(spiel, ninkasi, opfer);
  effektAnwenden(spiel, "toedlich", { quelleId: ninkasi.id, zielId: opfer.id });
  vorgangAbschliessen(spiel);
  assert.equal(spiel.zustand.entitaeten[opfer.id], undefined);
  assert.ok(hatZustand(nachbar, "traege"));
});

test("Überspringen: nicht gelöst, nicht unbegrenzt, nicht zu weit, nicht auf Ninkasi, nicht ohne Skill", () => {
  const faelle = [
    ["gelöst", [[4, 1], [5, 1]], [SPRUNG], (spiel, ziel) => zustandBeenden(spiel, ziel, getragen(ziel), "entfernt")],
    ["zu weit", [[4, 1], [7, 1]], [SPRUNG]],
    ["nur Ninkasi daneben", [[2, 1]], [SPRUNG]],
    ["ohne Skill", [[4, 1], [5, 1]], []],
  ];
  for (const [name, felder, modifikatoren, beenden] of faelle) {
    const { spiel, ninkasi, gegner } = aufbau(felder, modifikatoren);
    bannen(spiel, ninkasi, gegner[0]);
    if (beenden) beenden(spiel, gegner[0]);
    else weltLaufenLassen(spiel, 401);
    assert.equal([ninkasi, ...gegner].some((ziel) => hatZustand(ziel, "traege")), false, name);
  }
  const { spiel, ninkasi, gegner: [opfer, nachbar] } = aufbau([[4, 1], [5, 1]], [SPRUNG]);
  zustandSetzen(spiel, opfer, "dauerhaft", { quelleId: ninkasi.id });
  effektAnwenden(spiel, "toedlich", { quelleId: ninkasi.id, zielId: opfer.id });
  vorgangAbschliessen(spiel);
  assert.equal(hatZustand(nachbar, "dauerhaft"), false, "unbegrenzt");
});

test("Datenprüfung: befehl eines Zustands als Liste, jeder Eintrag geprüft", () => {
  const mitBefehl = (befehl) => {
    const daten = rohdatenMitTesteintraegen();
    daten.zustaende.testbefehl = { text: "zustand.testbefehl", befehl };
    return vorbereiten(daten).fehler.filter((fehler) => fehler.includes("testbefehl"));
  };
  assert.deepEqual(mitBefehl([{ veraenderer: "abweichen", chance: 10 }, { veraenderer: "daneben_schlagen", chance: 10 }]), []);
  assert.match(mitBefehl([{ veraenderer: "abweichen", chance: 10 }, { veraenderer: "tanzen" }]).join(), /tanzen/);
});

const echtesSpiel = () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  return { spiel, ninkasi: spielerin(spiel.zustand) };
};

test("Grundgerüst Bann: vier Tiers an Magie allgemein, billiger, kräftiger, länger, göttlich überspringend", () => {
  const { spiel, ninkasi } = echtesSpiel();
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "bann");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  assert.deepEqual(skillVon(spiel, lehrling).voraussetzungen, [{ skill: "magie_allgemein_lehrling", stufe: 3 }]);
  assert.deepEqual(skillVon(spiel, meister).voraussetzungen, [{ skill: "magie_allgemein_geselle", stufe: 3 }]);
  const stufe = (name, zahl) => { ninkasi.skills[name] = { lernpunkte: schwellenVon(spiel, skillVon(spiel, name))[zahl - 1], rest: 0 }; };
  const wert = (ziel, basis, tags = BANN) => modifiziert(spiel, ninkasi, ziel, basis, { tags });
  const zauber = spiel.daten.faehigkeiten.bann_traegheit;
  const mp = verbrauchVon(spiel, ninkasi, zauber).mp;
  stufe(lehrling, 5);
  assert.equal(verbrauchVon(spiel, ninkasi, zauber).mp, Math.round(mp * 0.75));
  stufe(geselle, 1);
  assert.equal(wert("zustandskraft", 100), 110);
  stufe(geselle, 5);
  assert.equal(wert("zustandskraft", 100), 150);
  assert.equal(wert("zustandskraft", 100, ["magie", "zerstoerung"]), 100, "andere Schulen bleiben");
  stufe(meister, 5);
  assert.equal(wert("zustandsdauer_wirken", 400), 800);
  stufe(goettlich, 1);
  assert.equal(wert("zustandssprung", 0), 20);
  stufe(goettlich, 5);
  assert.equal(wert("zustandssprung", 0), 100);
});

test("Probeinhalt Bann: jede Tontafel lehrt ihren Zauber, ohne Lehrling 1 ist er unsicher", () => {
  const { spiel, ninkasi } = echtesSpiel();
  const zauber = Object.keys(spiel.daten.faehigkeiten).filter((name) => name.startsWith("bann_"));
  assert.equal(zauber.length, 5);
  for (const name of zauber) {
    const definition = spiel.daten.faehigkeiten[name];
    assert.ok(definition.tags.includes("bann"), name);
    const typ = `tontafel_${name}`;
    const tafel = gegenstandTragen(spiel, ninkasi, { typ, ...structuredClone(spiel.daten.gegenstaende[typ]) });
    assert.ok(befehlGeben(spiel, { art: "lesen", gegenstandId: tafel.id }).ok, name);
    assert.ok(ninkasi.faehigkeiten.includes(name), name);
  }
  const definition = spiel.daten.faehigkeiten.bann_schlaf;
  assert.equal(fehlendeStufen(spiel, ninkasi, definition), 1);
  assert.equal(risikochance(spiel, ninkasi, spiel.daten.risiken[definition.skill.risiko][0], 1), 25);
  ninkasi.skills.bann_lehrling = { lernpunkte: schwellenVon(spiel, skillVon(spiel, "bann_lehrling"))[0], rest: 0 };
  assert.equal(fehlendeStufen(spiel, ninkasi, definition), 0);
});

test("Probeinhalt Bann: Jähzorn lässt auf das nächste Wesen losgehen, auch Ninkasi; die Lösung hebt Kontrolle auf", () => {
  const { spiel, ninkasi } = echtesSpiel();
  const erzeugt = [1, 2].map((dx) => wesen(spiel, ninkasi.position.x + dx, ninkasi.position.y, "verderber", 20));
  zustandSetzen(spiel, ninkasi, "jaehzorn", { quelleId: erzeugt[0].id });
  assert.deepEqual([kiVon(ninkasi).modul, kiVon(ninkasi).trifft], ["jagen", "wesen"]);
  zustandSetzen(spiel, ninkasi, "eingeschaeumt", { quelleId: erzeugt[0].id });
  effektAnwenden(spiel, "bann_loesung", { quelleId: ninkasi.id, zielId: ninkasi.id, tags: BANN });
  assert.equal(ninkasi.zustaende, undefined, "Jähzorn und Verlangsamung gelöst");
  const arena = miniSpiel(KARTE, { zustaende: spiel.daten.zustaende });
  const [rasend, freundin] = [3, 4].map((x) => wesen(arena, x, 1, "gegner", 20));
  Object.assign(rasend, { angriffe: [{ name: "hieb", genauigkeit: 100, effekt: "hieb" }], sicht: { reichweite: 6 } });
  zustandSetzen(arena, rasend, "jaehzorn", { quelleId: freundin.id });
  const befehl = holen("ki", "jagen")(arena, rasend, kiVon(rasend));
  assert.deepEqual([befehl.art, befehl.dx, befehl.dy, befehl.angreifen], ["bewegen", 1, 0, true], "greift die Verbündete an");
});
