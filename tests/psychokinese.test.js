// Disziplin Psychokinese (daten/skills.js) mit dem Fortstoßen des Probeinhalts: Stoßweite, Ablenken von Geschossen,
// Kraftfeld, KI-Zweck absetzen und Tontafel
import { test } from "node:test";
import assert from "node:assert/strict";
import { rohdaten, texteDe as texte } from "../src/inhalt.js";
import { miniSpiel, wesen, spielerinSetzen, allesSichtbar, meldungenMitschneiden, gegenstandTragen } from "./hilfen.js";
import { datenLaden, neuesSpiel, befehlGeben } from "../src/kern/spiel.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { effektAnwenden, kontextVervollstaendigen } from "../src/kern/effekte.js";
import { spielerin } from "../src/kern/zustand.js";
import { zustandSetzen, hatZustand } from "../src/systeme/zustaende.js";
import { trefferwurf, trefferwurfMitFolgen } from "../src/systeme/kampf.js";
import { geschossFliegen } from "../src/systeme/flug.js";
import { betretbar } from "../src/welt/karte.js";
import { flugbahn } from "../src/welt/geometrie.js";
import { verbrauchVon, fehlendeStufen } from "../src/systeme/faehigkeiten.js";
import { verbesserndeSkills } from "../src/systeme/verbesserung.js";
import { schwellenVon, skillVon } from "../src/systeme/skills.js";
import { nutzbefehl } from "../src/ki/nutzen.js";

const DATEN = datenLaden(rohdaten, { texte });
const TIERS = ["lehrling", "geselle", "meister", "goettlich"].map((tier) => `psychokinese_${tier}`);
const STOSS = DATEN.faehigkeiten.psychokinese_fortstossen;
const OFFEN = ["##############", "#............#", "#............#", "#............#", "##############"];
const SICHER = 1000000;
const EFFEKTE = { ...DATEN.effekte, pfeil: { schritte: [{ baustein: "schaden", art: "stich", menge: 5 }] } };

function aufbau(x = 2) {
  const spiel = miniSpiel(OFFEN, { zustaende: DATEN.zustaende, effekte: EFFEKTE, skills: DATEN.skills, faehigkeiten: { fortstossen: { ...STOSS, verbrauch: undefined, risiko: undefined, skill: undefined, abklingzeit: undefined } } });
  const ninkasi = spielerinSetzen(spiel, x, 2);
  ninkasi.faehigkeiten = ["fortstossen"];
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  allesSichtbar(spiel);
  return { spiel, ninkasi };
}
const stossweite = (betrag, tag = "psychokinese") => ({ ...DATEN.skills.psychokinese_lehrling.jeStufe[0], tag, betrag });
const ablenken = (betrag) => ({ ...DATEN.skills.psychokinese_meister.jeStufe[0], betrag });
const treffen = (spiel, quelle, ziel) => effektAnwenden(spiel, "psychokinese_fortstossen_treffer", { quelleId: quelle.id, zielId: ziel.id, tags: STOSS.tags });

test("Fortstoßen: zwei Felder weg, je Stufe des Lehrlings eins weiter, nur mit dem Tag der Psychokinese", () => {
  const strecke = (modifikatoren) => {
    const { spiel, ninkasi } = aufbau();
    ninkasi.modifikatoren = modifikatoren;
    const feind = wesen(spiel, 3, 2, "feinde", 100);
    treffen(spiel, ninkasi, feind);
    return feind.position.x - 3;
  };
  assert.equal(strecke([]), 2);
  assert.equal(strecke([stossweite(1)]), 3);
  assert.equal(strecke([stossweite(5)]), 7);
  assert.equal(strecke([stossweite(5, "griff")]), 2);
});

test("Aufprall: was vom Stoß übrig ist, schmerzt je Feld, also mit dem Lehrling mehr, auch das Wesen dahinter", () => {
  const verlust = (weiter) => {
    const { spiel, ninkasi } = aufbau(10);
    ninkasi.modifikatoren = [stossweite(weiter)];
    const vorn = wesen(spiel, 11, 2, "feinde", 100), dahinter = wesen(spiel, 12, 2, "feinde", 100);
    treffen(spiel, ninkasi, vorn);
    assert.deepEqual(vorn.position, { x: 11, y: 2 });
    return 100 - dahinter.werte.lp.aktuell;
  };
  const ohne = verlust(0);
  assert.ok(ohne >= 2 && ohne % 2 === 0, "zwei Felder übrig");
  assert.equal(verlust(5), (ohne / 2) * 7, "derselbe Wurf, sieben Felder übrig");
});

// Ein Angriff, der sonst sicher träfe
const angriff = (spiel, quelle, ziel, tags, weitere = {}) => trefferwurf(spiel, { quelle, ziel, genauigkeit: SICHER, tags, ...weitere }).ergebnis;

test("Ablenken: Schüsse, Würfe und Geschosse, nie Nahkampf, Zauber, Flächen, Strahlen oder was nie verfehlt", () => {
  const { spiel, ninkasi } = aufbau();
  const schuetzin = wesen(spiel, 8, 2, "feinde", 100);
  assert.equal(angriff(spiel, schuetzin, ninkasi, ["fernkampf"]), "treffer", "ohne den Meister");
  ninkasi.modifikatoren = [ablenken(100)];
  for (const tags of [["fernkampf", "spann"], ["wurf"], ["geschoss", "koerper"]]) assert.equal(angriff(spiel, schuetzin, ninkasi, tags), "abgelenkt", tags.join());
  for (const tags of [["nahkampf"], ["magie"], ["geschoss", "flaeche"], ["fernkampf", "strahl"], ["wurf", "verfehlt_nie"]]) assert.equal(angriff(spiel, schuetzin, ninkasi, tags), "treffer", tags.join());
});

test("Ablenken: wehrlos und aus dem Hinterhalt trifft das Geschoss", () => {
  const { spiel, ninkasi } = aufbau();
  ninkasi.modifikatoren = [ablenken(100)];
  const schuetzin = wesen(spiel, 8, 2, "feinde", 100);
  schuetzin.modifikatoren = [{ ziel: "hinterhalt", art: "plus", betrag: 1 }];
  assert.equal(angriff(spiel, schuetzin, ninkasi, ["fernkampf"]), "treffer");
  schuetzin.modifikatoren = [];
  assert.equal(angriff(spiel, schuetzin, ninkasi, ["fernkampf"]), "abgelenkt");
  zustandSetzen(spiel, ninkasi, "betaeubt", { quelleId: schuetzin.id, urheberId: schuetzin.id });
  assert.equal(angriff(spiel, schuetzin, ninkasi, ["fernkampf"]), "treffer");
});

test("Ablenken: voll gelernt etwa jedes zweite Geschoss, auf Stufe 1 etwa jedes zehnte", () => {
  const { spiel, ninkasi } = aufbau();
  const schuetzin = wesen(spiel, 8, 2, "feinde", 100);
  const quote = (stufe) => {
    ninkasi.modifikatoren = [ablenken(DATEN.skills.psychokinese_meister.jeStufe[0].betrag * stufe)];
    let abgelenkt = 0;
    for (let i = 0; i < 1000; i++) if (angriff(spiel, schuetzin, ninkasi, ["fernkampf"]) === "abgelenkt") abgelenkt++;
    return abgelenkt / 1000;
  };
  const eins = quote(1), fuenf = quote(5);
  assert.ok(eins > 0.06 && eins < 0.14, `${eins}`);
  assert.ok(fuenf > 0.44 && fuenf < 0.56, `${fuenf}`);
});

test("Abgelenkt: kein Schaden, eigener Grund mit eigenem Text, und der Schuss fliegt weiter auf das Wesen dahinter", () => {
  const { spiel, ninkasi } = aufbau(4);
  ninkasi.modifikatoren = [ablenken(100)];
  const schuetzin = wesen(spiel, 8, 2, "feinde", 100), dahinter = wesen(spiel, 2, 2, "feinde", 100);
  const meldungen = meldungenMitschneiden(spiel);
  const start = { ...schuetzin.position }, zielfeld = { ...ninkasi.position };
  const { getroffeneIds } = geschossFliegen(spiel, schuetzin, { start, zielfeld, reichweite: 8, bahn: flugbahn(spiel, start, zielfeld, { reichweite: 8 }) }, (zielId) =>
    trefferwurfMitFolgen(spiel, kontextVervollstaendigen(spiel, { quelleId: schuetzin.id, zielId, tags: ["fernkampf"], ursache: "schuss" }), { genauigkeit: SICHER, effekt: "pfeil" }));
  assert.deepEqual(getroffeneIds, [dahinter.id]);
  assert.equal(ninkasi.werte.lp.aktuell, ninkasi.werte.lp.grundwert);
  assert.equal(meldungen.find((meldung) => meldung.art === "verfehlt").grund, "abgelenkt");
  assert.ok(texte["log.abgelenkt"].includes("{ziel.nom}"));
});

test("Kraftfeld: fängt Schaden ab, bis es leer ist", () => {
  const { spiel, ninkasi } = aufbau();
  const feind = wesen(spiel, 3, 2, "feinde", 100);
  const { fasst } = DATEN.zustaende.kraftfeld;
  const lp = ninkasi.werte.lp.aktuell;
  zustandSetzen(spiel, ninkasi, "kraftfeld", { quelleId: ninkasi.id, urheberId: ninkasi.id });
  const pfeile = fasst / 5;
  for (let i = 0; i < pfeile; i++) effektAnwenden(spiel, "pfeil", { quelleId: feind.id, zielId: ninkasi.id });
  assert.equal(ninkasi.werte.lp.aktuell, lp);
  assert.equal(hatZustand(ninkasi, "kraftfeld"), false, "verbraucht");
  effektAnwenden(spiel, "pfeil", { quelleId: feind.id, zielId: ninkasi.id });
  assert.equal(ninkasi.werte.lp.aktuell, lp - 5);
});

test("KI: absetzen stößt den Feind fort", () => {
  const { spiel, ninkasi } = aufbau();
  const feind = wesen(spiel, 3, 2, "feinde", 100);
  assert.deepEqual(nutzbefehl(spiel, ninkasi, "absetzen", feind), { art: "faehigkeit", faehigkeit: "fortstossen", ziel: { id: feind.id } });
});

const echtesSpiel = (startwert = 1) => {
  const spiel = neuesSpiel(DATEN, startwert);
  const ninkasi = spielerin(spiel.zustand);
  const lernen = (name, stufe) => { ninkasi.skills[name] = { lernpunkte: schwellenVon(spiel, skillVon(spiel, name))[stufe - 1], rest: 0 }; };
  return { spiel, ninkasi, lernen };
};

test("Grundgerüst Psychokinese: vier Tiers an Psi allgemein, der Geselle macht das Fortstoßen billiger", () => {
  const { spiel, ninkasi, lernen } = echtesSpiel();
  assert.deepEqual(Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "psychokinese"), TIERS);
  assert.deepEqual(TIERS.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.deepEqual(skillVon(spiel, "psychokinese_lehrling").voraussetzungen, [{ skill: "psi_allgemein_lehrling", stufe: 3 }]);
  assert.deepEqual(skillVon(spiel, "psychokinese_meister").voraussetzungen, [{ skill: "psi_allgemein_geselle", stufe: 3 }]);
  const { pp } = verbrauchVon(spiel, ninkasi, STOSS);
  lernen("psychokinese_geselle", 5);
  assert.ok(verbrauchVon(spiel, ninkasi, STOSS).pp < pp);
});

test("Göttlich im Spiel: voll gelernt folgt auf jedes vollendete Fortstoßen ein Kraftfeld, ohne ihn nie, auf Stufe 1 manchmal", () => {
  const quote = (stufe) => {
    let vollendet = 0, felder = 0;
    for (let startwert = 1; startwert <= 40; startwert++) {
      const { spiel, ninkasi, lernen } = echtesSpiel(startwert);
      if (stufe) lernen("psychokinese_goettlich", stufe);
      const { x, y } = ninkasi.position;
      const feld = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: x + dx, y: y + dy })).find((nachbar) => betretbar(spiel, ninkasi, nachbar));
      const feind = wesen(spiel, feld.x, feld.y, "feinde", 100);
      ninkasi.faehigkeiten.push("psychokinese_fortstossen");
      ninkasi.werte.pp.aktuell = 30;
      ninkasi.werte.pegel.aktuell = 600;
      lernen("psychokinese_lehrling", 1);
      const meldungen = meldungenMitschneiden(spiel);
      if (!befehlGeben(spiel, { art: "faehigkeit", faehigkeit: "psychokinese_fortstossen", ziel: { id: feind.id } }).ok) continue;
      if (!meldungen.some((meldung) => ["gestossen", "verfehlt"].includes(meldung.art) && (meldung.wer ?? meldung.ziel)?.id === feind.id)) continue;
      vollendet++;
      if (meldungen.some((meldung) => meldung.art === "zustand_beginnt" && meldung.zustand === "kraftfeld")) felder++;
    }
    assert.ok(vollendet >= 20, `${vollendet} vollendet`);
    return felder / vollendet;
  };
  const eins = quote(1);
  assert.equal(quote(0), 0);
  assert.ok(eins > 0 && eins < 0.6, `${eins}`);
  assert.equal(quote(5), 1);
});

test("Probeinhalt Psychokinese: die Tontafel lehrt das Fortstoßen, alle Tiers außer dem Ablenken verbessern es", () => {
  const { spiel, ninkasi } = echtesSpiel();
  const typ = "tontafel_psychokinese_fortstossen";
  const tafel = gegenstandTragen(spiel, ninkasi, { typ, ...structuredClone(spiel.daten.gegenstaende[typ]) });
  assert.ok(befehlGeben(spiel, { art: "lesen", gegenstandId: tafel.id }).ok);
  assert.ok(ninkasi.faehigkeiten.includes("psychokinese_fortstossen"));
  assert.equal(fehlendeStufen(spiel, ninkasi, STOSS), 1);
  const namen = verbesserndeSkills(spiel, ninkasi, STOSS).map(({ name }) => name).filter((name) => TIERS.includes(name));
  assert.deepEqual(namen, TIERS.filter((name) => name !== "psychokinese_meister"));
});
