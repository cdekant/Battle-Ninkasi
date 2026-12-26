// Schule Beschwörung (daten/skills.js) mit den Zaubern des Probeinhalts: Kraft, Dauer, Ersetzen und Gefolge
// (src/systeme/beschwoerung.js) und der Abschiedsschlag (src/systeme/abschied.js)
import { test } from "node:test";
import assert from "node:assert/strict";
import { rohdaten, texteDe as texte } from "../src/inhalt.js";
import { miniSpiel, wesen, spielerinSetzen, weltLaufenLassen, meldungenMitschneiden } from "./hilfen.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { datenLaden, neuesSpiel, befehlGeben } from "../src/kern/spiel.js";
import { effektAnwenden } from "../src/kern/effekte.js";
import { vorgangAbschliessen } from "../src/kern/vorgang.js";
import { hoechstwert, modifiziert } from "../src/kern/werte.js";
import { alleEntitaeten, spielerin } from "../src/kern/zustand.js";
import { abstand } from "../src/welt/karte.js";
import { verbrauchVon } from "../src/systeme/faehigkeiten.js";
import { verbesserndeSkills } from "../src/systeme/verbesserung.js";
import { schwellenVon, skillVon } from "../src/systeme/skills.js";

const DATEN = datenLaden(rohdaten, { texte });
const TIERS = ["lehrling", "geselle", "meister", "goettlich"].map((tier) => `beschwoerung_${tier}`);
const [LEHRLING, GESELLE, MEISTER, GOETTLICH] = TIERS;
const LEHMDIENER = DATEN.faehigkeiten.beschwoerung_lehmdiener;
const SCHADEN = 10;
const KARTE = ["####################", "#..................#", "#..................#", "#..................#", "####################"];

const lernen = (spiel, ninkasi, name, stufe) => { ninkasi.skills[name] = { lernpunkte: schwellenVon(spiel, skillVon(spiel, name))[stufe - 1], rest: 0 }; };

// Die Beschworenen treffen immer und mit festem Schaden, ohne eigene KI bleiben sie stehen
function aufbau(stufen = {}, { ki = false } = {}) {
  const angriffe = [{ name: "hieb", genauigkeit: 1000000, effekt: "pruefhieb" }];
  const ruhig = (daten) => ({ ...daten, angriffe, ...(ki ? {} : { ki: undefined }) });
  const spiel = miniSpiel(KARTE, {
    zustaende: DATEN.zustaende, skills: DATEN.skills, faehigkeiten: DATEN.faehigkeiten,
    effekte: { ...DATEN.effekte, pruefhieb: { schritte: [{ baustein: "schaden", art: "stumpf", menge: SCHADEN }] }, toedlich: { schritte: [{ baustein: "schaden", menge: 1000 }] } },
    wesen: { lehmdiener: ruhig(DATEN.wesen.lehmdiener), hefeschwaermer: ruhig(DATEN.wesen.hefeschwaermer) },
  });
  const ninkasi = spielerinSetzen(spiel, 2, 2);
  ninkasi.skills = {};
  for (const [name, stufe] of Object.entries(stufen)) lernen(spiel, ninkasi, name, stufe);
  return { spiel, ninkasi, meldungen: meldungenMitschneiden(spiel) };
}

const rufen = (spiel, ninkasi, zauber) => {
  effektAnwenden(spiel, zauber, { quelleId: ninkasi.id, urheberId: ninkasi.id, zielId: ninkasi.id, tags: LEHMDIENER.tags });
  vorgangAbschliessen(spiel);
};
const vomTyp = (spiel, typ) => alleEntitaeten(spiel.zustand).filter((entitaet) => entitaet.typ === typ);
const toeten = (spiel, moerderin, opfer) => {
  effektAnwenden(spiel, "toedlich", { quelleId: moerderin.id, zielId: opfer.id });
  vorgangAbschliessen(spiel);
};
const hiebe = (meldungen) => meldungen.filter((meldung) => meldung.art === "schaden" && meldung.menge < 1000 && meldung.quelle?.typ !== "feind");
const abschiede = (meldungen) => meldungen.filter((meldung) => meldung.art === "abschiedsschlag");
const feind = (spiel, x, y, lp = 500) => wesen(spiel, x, y, "feinde", lp);

test("Grundgerüst Beschwörung: vier Tiers an Magie allgemein, jeder verbessert beide Zauber", () => {
  const spiel = neuesSpiel(DATEN, 1), ninkasi = spielerin(spiel.zustand);
  assert.deepEqual(Object.keys(DATEN.skills).filter((name) => skillVon(spiel, name).set === "beschwoerung"), TIERS);
  assert.deepEqual(TIERS.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.deepEqual(skillVon(spiel, LEHRLING).voraussetzungen, [{ skill: "magie_allgemein_lehrling", stufe: 3 }]);
  assert.deepEqual(skillVon(spiel, MEISTER).voraussetzungen, [{ skill: "magie_allgemein_geselle", stufe: 3 }]);
  for (const zauber of ["beschwoerung_lehmdiener", "beschwoerung_hefeschwarm"]) {
    const namen = verbesserndeSkills(spiel, ninkasi, DATEN.faehigkeiten[zauber]).map(({ name }) => name);
    assert.deepEqual(namen.filter((name) => TIERS.includes(name)), TIERS, zauber);
  }
  const fremd = verbesserndeSkills(spiel, ninkasi, DATEN.faehigkeiten.segen_kraft).map(({ name }) => name);
  assert.ok(!fremd.some((name) => TIERS.includes(name)), "ein Segen hat nichts davon");
  const { mp } = verbrauchVon(spiel, ninkasi, LEHMDIENER);
  lernen(spiel, ninkasi, LEHRLING, 5);
  assert.equal(verbrauchVon(spiel, ninkasi, LEHMDIENER).mp, mp * 0.75);
});

test("Geselle hebt LP und Schaden der Beschworenen, Meister ihre Dauer", () => {
  const gemessen = (stufen) => {
    const { spiel, ninkasi } = aufbau(stufen);
    rufen(spiel, ninkasi, "beschwoerung_lehmdiener");
    const [diener] = vomTyp(spiel, "lehmdiener");
    assert.equal(diener.werte.lp.aktuell, hoechstwert(spiel, diener, "lp"), "beginnt mit vollen LP");
    return { lp: diener.werte.lp.aktuell, schaden: modifiziert(spiel, diener, "schaden", 100), dauer: diener.zustaende[0].ende - diener.zustaende[0].beginn };
  };
  const lp = DATEN.wesen.lehmdiener.werte.lp.grundwert, { dauer } = DATEN.zustaende.beschworen;
  assert.deepEqual(gemessen({}), { lp, schaden: 100, dauer });
  assert.deepEqual(gemessen({ [GESELLE]: 5 }), { lp: Math.round(lp * 1.5), schaden: 150, dauer });
  assert.deepEqual(gemessen({ [MEISTER]: 5 }), { lp, schaden: 100, dauer: dauer * 2 });
});

test("Neues Wirken ersetzt die Beschworenen desselben Zaubers, andere bleiben, ohne Abschiedsschlag", () => {
  const { spiel, ninkasi, meldungen } = aufbau({ [GOETTLICH]: 5 });
  for (const [x, y] of [[1, 1], [3, 3], [4, 2]]) feind(spiel, x, y);
  rufen(spiel, ninkasi, "beschwoerung_lehmdiener");
  rufen(spiel, ninkasi, "beschwoerung_hefeschwarm");
  const erste = vomTyp(spiel, "hefeschwaermer").map(({ id }) => id);
  rufen(spiel, ninkasi, "beschwoerung_hefeschwarm");
  assert.equal(erste.length, 3);
  assert.equal(vomTyp(spiel, "hefeschwaermer").length, 3);
  assert.ok(erste.every((id) => !spiel.zustand.entitaeten[id]));
  assert.equal(vomTyp(spiel, "lehmdiener").length, 1);
  assert.equal(abschiede(meldungen).length, 0);
});

test("Ohne Feind bleiben Beschworene bei Ninkasi", () => {
  const { spiel, ninkasi } = aufbau({}, { ki: true });
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  rufen(spiel, ninkasi, "beschwoerung_lehmdiener");
  const [diener] = vomTyp(spiel, "lehmdiener");
  assert.equal(diener.ki.anfuehrerinId, ninkasi.id);
  // Ninkasi steht plötzlich weit weg
  const ziel = { x: 18, y: 2 };
  effektAnwenden(spiel, "ortswechsel_blinzeln", { quelleId: ninkasi.id, zielId: ninkasi.id, zielfeld: ziel });
  const vorher = abstand(diener.position, ninkasi.position);
  assert.ok(vorher > spiel.daten.regeln.ki.rudelAbstand);
  for (let i = 0; i < 2; i++) assert.ok(befehlGeben(spiel, { art: "warten" }).ok);
  assert.ok(spiel.zustand.entitaeten[diener.id], "seine Zeit läuft noch");
  assert.ok(abstand(diener.position, ninkasi.position) < vorher, "folgt ihr");
});

test("Abschiedsschlag beim Tod: gegen die Mörderin, je Stufe stärker, auf Stufe 5 sicher kritisch", () => {
  for (const [stufe, prozent] of [[1, 100], [2, 150], [4, 250], [5, 300]]) {
    const { spiel, ninkasi, meldungen } = aufbau({ [GOETTLICH]: stufe });
    rufen(spiel, ninkasi, "beschwoerung_lehmdiener");
    const [diener] = vomTyp(spiel, "lehmdiener");
    const { x, y } = diener.position;
    feind(spiel, x + 1, y); // steht auch daneben und hat die kleinere ID
    const moerderin = feind(spiel, x + 1, y + 1);
    toeten(spiel, moerderin, diener);
    assert.equal(spiel.zustand.entitaeten[diener.id], undefined);
    assert.deepEqual(abschiede(meldungen).map(({ ziel }) => ziel.id), [moerderin.id]);
    const [hieb] = meldungen.filter((meldung) => meldung.art === "schaden" && meldung.ziel.id === moerderin.id);
    assert.equal(Boolean(hieb.kritisch), stufe === 5, `Stufe ${stufe}`);
    if (stufe < 5) assert.equal(hieb.menge, (SCHADEN * prozent) / 100);
    else assert.ok(hieb.menge > (SCHADEN * prozent) / 100, "der Krit kommt dazu");
  }
});

test("Abschiedsschlag beim Ablauf der Zeit: gegen den nächsten Feind, der Tod zählt für Ninkasi", () => {
  const { spiel, ninkasi, meldungen } = aufbau({ [GOETTLICH]: 1 });
  rufen(spiel, ninkasi, "beschwoerung_lehmdiener");
  const [diener] = vomTyp(spiel, "lehmdiener");
  const opfer = feind(spiel, diener.position.x + 1, diener.position.y, SCHADEN);
  weltLaufenLassen(spiel, DATEN.zustaende.beschworen.dauer);
  assert.equal(vomTyp(spiel, "lehmdiener").length, 0);
  assert.equal(abschiede(meldungen).length, 1);
  assert.equal(spiel.zustand.entitaeten[opfer.id], undefined);
  assert.equal(meldungen.find((meldung) => meldung.art === "tod" && meldung.opfer.id === opfer.id).quelle.id, ninkasi.id);
});

test("Kein Abschiedsschlag: ohne den göttlichen Tier, ohne Feind in Reichweite, nach dem Tod der Beschwörerin", () => {
  const ohne = aufbau({ [MEISTER]: 5 });
  rufen(ohne.spiel, ohne.ninkasi, "beschwoerung_lehmdiener");
  const [diener] = vomTyp(ohne.spiel, "lehmdiener");
  toeten(ohne.spiel, feind(ohne.spiel, diener.position.x + 1, diener.position.y), diener);
  assert.deepEqual([abschiede(ohne.meldungen).length, hiebe(ohne.meldungen).filter(({ menge }) => menge === SCHADEN).length], [0, 0]);

  const fern = aufbau({ [GOETTLICH]: 5 });
  rufen(fern.spiel, fern.ninkasi, "beschwoerung_lehmdiener");
  toeten(fern.spiel, feind(fern.spiel, 10, 2), vomTyp(fern.spiel, "lehmdiener")[0]);
  assert.equal(abschiede(fern.meldungen).length, 0);

  const verwaist = aufbau({ [GOETTLICH]: 5 });
  rufen(verwaist.spiel, verwaist.ninkasi, "beschwoerung_lehmdiener");
  const [letzter] = vomTyp(verwaist.spiel, "lehmdiener");
  toeten(verwaist.spiel, feind(verwaist.spiel, letzter.position.x + 1, letzter.position.y), verwaist.ninkasi);
  assert.equal(abschiede(verwaist.meldungen).length, 0);
});
