// Disziplin Ortswechsel (daten/skills.js) mit dem Blinzeln des Probeinhalts: Vorabprüfung des Teleports, Hinterhalt nach
// dem Blinzeln (Aus dem Nichts), bekannte Felder ohne Sicht (Durch die Wand) und die KI-Zwecke anspringen und absetzen
import { test } from "node:test";
import assert from "node:assert/strict";
import { rohdaten, texteDe as texte } from "../src/inhalt.js";
import { miniSpiel, wesen, spielerinSetzen, allesSichtbar, meldungenMitschneiden, gegenstandTragen } from "./hilfen.js";
import { datenLaden, neuesSpiel, befehlGeben } from "../src/kern/spiel.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { modifiziert, modifikatorHinzufuegen } from "../src/kern/werte.js";
import { spielerin } from "../src/kern/zustand.js";
import { abstand } from "../src/welt/karte.js";
import { sichtfeldAktualisieren } from "../src/systeme/sicht.js";
import { zustandSetzen, hatZustand } from "../src/systeme/zustaende.js";
import { trefferwurf } from "../src/systeme/kampf.js";
import { nahkampfchanceVorschau, trefferchanceVorschau } from "../src/systeme/vorschau.js";
import { faehigkeitPruefen, verbrauchVon, abklingzeitVon, zielartVon, fehlendeStufen } from "../src/systeme/faehigkeiten.js";
import { verbesserndeSkills } from "../src/systeme/verbesserung.js";
import { schwellenVon, skillVon } from "../src/systeme/skills.js";
import { nutzbefehl } from "../src/ki/nutzen.js";
import { zielmodusBeginnen, zielmodusVorschau, zielmodusBestaetigen, cursorSetzen } from "../src/eingabe/zielmodus.js";

const DATEN = datenLaden(rohdaten, { texte });
const TIERS = ["lehrling", "geselle", "meister", "goettlich"].map((tier) => `ortswechsel_${tier}`);
const TAGS = DATEN.faehigkeiten.ortswechsel_blinzeln.tags;
const BLINZELN = { ziel: { art: "feld", reichweite: 5 }, zweck: ["anspringen", "absetzen"], tags: TAGS, zeit: 50, text: "f.blinzeln", wirkung: "ortswechsel_blinzeln" };
const ZWEI_RAEUME = ["#############", "#.....#.....#", "#.....#.....#", "#.....#.....#", "#############"];
const OFFEN = ["#############", "#...........#", "#...........#", "#...........#", "#############"];

// Ninkasi am Zug mit dem Blinzeln ohne Kosten und Risiko; sicht: das echte Sichtfeld statt alles sichtbar
function aufbau(karte, x, y, { sicht = false } = {}) {
  const spiel = miniSpiel(karte, { zustaende: DATEN.zustaende, effekte: DATEN.effekte, skills: DATEN.skills, faehigkeiten: { blinzeln: BLINZELN } });
  const ninkasi = spielerinSetzen(spiel, x, y);
  ninkasi.faehigkeiten = ["blinzeln"];
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  ninkasi.sicht = { reichweite: 13 };
  if (sicht) sichtfeldAktualisieren(spiel); else allesSichtbar(spiel);
  const blinzeln = (zx, zy) => befehlGeben(spiel, { art: "faehigkeit", faehigkeit: "blinzeln", ziel: { x: zx, y: zy } });
  return { spiel, ninkasi, blinzeln };
}
const durchDieWand = (ninkasi, stufe) => modifikatorHinzufuegen(ninkasi, { ...DATEN.skills.ortswechsel_goettlich.jeStufe[0], betrag: 2 * stufe, quelle: "test" });

test("Blinzeln: aufs Zielfeld, neben ein besetztes, nie weiter als die Reichweite", () => {
  const { spiel, ninkasi, blinzeln } = aufbau(OFFEN, 1, 2);
  assert.equal(blinzeln(8, 2).grund, "zu_weit");
  assert.ok(blinzeln(5, 2).ok);
  assert.deepEqual(ninkasi.position, { x: 5, y: 2 });
  const feind = wesen(spiel, 9, 2, "feinde", 50);
  assert.ok(blinzeln(9, 2).ok);
  assert.equal(abstand(ninkasi.position, feind.position), 1);
});

test("Blinzeln auf die Wand selbst wird von beiden Seiten abgelehnt, sie führt nicht hindurch", () => {
  for (const x of [5, 7]) {
    const { ninkasi, blinzeln } = aufbau(ZWEI_RAEUME, x, 2);
    assert.equal(blinzeln(6, 2).grund, "wand");
    assert.deepEqual(ninkasi.position, { x, y: 2 });
  }
});

test("Festgehalten: das Blinzeln wird vorher abgelehnt und kostet nichts", () => {
  const { spiel, ninkasi, blinzeln } = aufbau(OFFEN, 3, 2);
  const haltende = wesen(spiel, 4, 2, "feinde", 50);
  zustandSetzen(spiel, ninkasi, "festgehalten", { quelleId: haltende.id, urheberId: haltende.id });
  const zeit = spiel.zustand.zeit;
  assert.equal(blinzeln(1, 2).grund, "unbeweglich");
  assert.equal(spiel.zustand.zeit, zeit);
});

test("Durch die Wand: bekannte Felder ohne Sicht, 2 Felder je Stufe, unbekannte nie", () => {
  const versuch = (stufe, x, zielX, vergessen = false) => {
    const { spiel, ninkasi, blinzeln } = aufbau(ZWEI_RAEUME, x, 2, { sicht: true });
    if (stufe) durchDieWand(ninkasi, stufe);
    if (vergessen) spiel.zustand.ebene.erinnerung[2 * ZWEI_RAEUME[0].length + zielX] = null;
    const { ok, grund } = blinzeln(zielX, 2);
    assert.equal(ninkasi.position.x, ok ? zielX : x);
    return ok || grund;
  };
  assert.equal(versuch(0, 5, 7), "nicht_sichtbar");
  assert.equal(versuch(1, 5, 7), true, "direkt hinter der dünnen Wand");
  assert.equal(versuch(1, 4, 7), "nicht_sichtbar");
  assert.equal(versuch(2, 3, 7), true);
  assert.equal(versuch(5, 1, 11), true, "bis zehn Felder");
  assert.equal(versuch(5, 5, 7, true), "nicht_sichtbar", "nicht erinnert");
});

test("Zielmodus: die Wand nennt ihren Grund, hinter ihr lässt sich ein bekanntes Feld wählen, ohne ein Wesen dort zu verraten", () => {
  const { spiel, ninkasi } = aufbau(ZWEI_RAEUME, 5, 2, { sicht: true });
  durchDieWand(ninkasi, 5);
  const vorschauAuf = (x) => {
    const { modus } = zielmodusBeginnen(spiel, { zweck: "faehigkeit", faehigkeit: "blinzeln" });
    const gesetzt = cursorSetzen(spiel, modus, { x, y: 2 });
    return { vorschau: zielmodusVorschau(spiel, gesetzt), ergebnis: zielmodusBestaetigen(spiel, gesetzt) };
  };
  assert.equal(vorschauAuf(6).vorschau.grund, "wand");
  const leer = vorschauAuf(8);
  assert.deepEqual(leer.ergebnis.befehl.ziel, { x: 8, y: 2 });
  wesen(spiel, 8, 2, "feinde", 50);
  assert.deepEqual(vorschauAuf(8), leer);
});

test("Aus dem Nichts: Nahkampf ist kurz ein Hinterhalt, Fernkampf nicht, auch in der Vorschau", () => {
  const { spiel, ninkasi } = aufbau(OFFEN, 3, 2);
  ninkasi.angriffe = [{ name: "stich", genauigkeit: 1, effekt: "faustschlag", tags: ["nahkampf"] }];
  const feind = wesen(spiel, 4, 2, "feinde", 50, { kampfwerte: { ausweichen: 1000, blocken: 1000 } });
  const wurf = (tags) => trefferwurf(spiel, { quelle: ninkasi, ziel: feind, genauigkeit: 1, tags, nahkampf: tags.includes("nahkampf") });
  assert.notEqual(nahkampfchanceVorschau(spiel, ninkasi, feind).hinterhalt, true);
  zustandSetzen(spiel, ninkasi, "aus_dem_nichts", { quelleId: ninkasi.id, urheberId: ninkasi.id });
  const ergebnis = wurf(["nahkampf"]);
  assert.deepEqual([ergebnis.ergebnis, ergebnis.kritisch, ergebnis.hinterhalt], ["treffer", true, true]);
  assert.equal(wurf(["fernkampf"]).hinterhalt, false);
  assert.deepEqual(nahkampfchanceVorschau(spiel, ninkasi, feind), { prozent: 100, hinterhalt: true });
  assert.notEqual(trefferchanceVorschau(spiel, ninkasi, feind, "qual_pein", ["psi"]).hinterhalt, true);
  // Skills gegen Ahnungslose greifen mit
  modifikatorHinzufuegen(ninkasi, { ziel: "kritfaktor", art: "plus", betrag: 50, quelle: "test", wenn: [{ bedingung: "gegenueber_ahnungslos" }] });
  const kritfaktor = (tags) => modifiziert(spiel, ninkasi, "kritfaktor", 150, { tags, gegenueberId: feind.id });
  assert.deepEqual([kritfaktor(["nahkampf"]), kritfaktor(["fernkampf"])], [200, 150]);
});

test("KI: anspringen führt zum Feind, absetzen so weit weg wie möglich", () => {
  const { spiel, ninkasi } = aufbau(OFFEN, 8, 2);
  const feind = wesen(spiel, 4, 2, "feinde", 50);
  const hin = nutzbefehl(spiel, ninkasi, "anspringen", feind);
  assert.deepEqual(hin.ziel, feind.position);
  assert.ok(befehlGeben(spiel, hin).ok);
  assert.equal(abstand(ninkasi.position, feind.position), 1);
  const weg = nutzbefehl(spiel, ninkasi, "absetzen", feind);
  assert.ok(befehlGeben(spiel, weg).ok);
  assert.ok(abstand(ninkasi.position, feind.position) >= 4);
  assert.equal(nutzbefehl(spiel, ninkasi, "absetzen", feind)?.ziel.x === ninkasi.position.x, false, "nie auf das eigene Feld");
  assert.equal(nutzbefehl(spiel, ninkasi, "angriff", feind), null);
});

const echtesSpiel = (startwert = 1) => {
  const spiel = neuesSpiel(DATEN, startwert);
  const ninkasi = spielerin(spiel.zustand);
  const lernen = (name, stufe) => { ninkasi.skills[name] = { lernpunkte: schwellenVon(spiel, skillVon(spiel, name))[stufe - 1], rest: 0 }; };
  return { spiel, ninkasi, lernen };
};

test("Grundgerüst Ortswechsel: vier Tiers an Psi allgemein, öfter, billiger, durch die Wand", () => {
  const { spiel, ninkasi, lernen } = echtesSpiel();
  assert.deepEqual(Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "ortswechsel"), TIERS);
  assert.deepEqual(TIERS.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.deepEqual(skillVon(spiel, "ortswechsel_lehrling").voraussetzungen, [{ skill: "psi_allgemein_lehrling", stufe: 3 }]);
  assert.deepEqual(skillVon(spiel, "ortswechsel_meister").voraussetzungen, [{ skill: "psi_allgemein_geselle", stufe: 3 }]);
  const blinzeln = spiel.daten.faehigkeiten.ortswechsel_blinzeln;
  const { pp } = verbrauchVon(spiel, ninkasi, blinzeln);
  assert.equal("durchDieWand" in zielartVon(spiel, ninkasi, blinzeln), false);
  lernen("ortswechsel_lehrling", 1);
  assert.equal(abklingzeitVon(spiel, ninkasi, blinzeln), blinzeln.abklingzeit * 0.9);
  lernen("ortswechsel_lehrling", 5);
  assert.equal(abklingzeitVon(spiel, ninkasi, blinzeln), blinzeln.abklingzeit / 2);
  lernen("ortswechsel_geselle", 5);
  assert.ok(verbrauchVon(spiel, ninkasi, blinzeln).pp < pp);
  for (const [stufe, weite] of [[1, 2], [5, 10]]) {
    lernen("ortswechsel_goettlich", stufe);
    assert.equal(zielartVon(spiel, ninkasi, blinzeln).durchDieWand, weite);
    assert.equal(zielartVon(spiel, ninkasi, blinzeln).reichweite, blinzeln.ziel.reichweite, "die Reichweite mit Sicht bleibt");
  }
});

test("Meister im Spiel: voll gelernt folgt auf jedes gelungene Blinzeln Aus dem Nichts, ohne ihn nie, auf Stufe 1 manchmal", () => {
  const quote = (stufe) => {
    let gelungen = 0, ausDemNichts = 0;
    for (let startwert = 1; startwert <= 30; startwert++) {
      const { spiel, ninkasi, lernen } = echtesSpiel(startwert);
      ninkasi.faehigkeiten.push("ortswechsel_blinzeln");
      ninkasi.werte.pp.aktuell = 30;
      ninkasi.werte.pegel.aktuell = 600;
      lernen("ortswechsel_lehrling", 1);
      if (stufe) lernen("ortswechsel_meister", stufe);
      const { x, y } = ninkasi.position;
      const ziel = [{ x: x + 2, y }, { x: x - 2, y }, { x, y: y + 2 }, { x, y: y - 2 }].find((feld) => !faehigkeitPruefen(spiel, ninkasi, "ortswechsel_blinzeln", feld));
      if (!ziel) continue;
      const meldungen = meldungenMitschneiden(spiel);
      assert.ok(befehlGeben(spiel, { art: "faehigkeit", faehigkeit: "ortswechsel_blinzeln", ziel }).ok);
      if (!meldungen.some((meldung) => meldung.art === "teleportiert")) continue;
      gelungen++;
      if (hatZustand(ninkasi, "aus_dem_nichts")) ausDemNichts++;
    }
    assert.ok(gelungen >= 20, `${gelungen} gelungen`);
    return ausDemNichts / gelungen;
  };
  const eins = quote(1);
  assert.equal(quote(0), 0);
  assert.ok(eins > 0 && eins < 0.6, `${eins}`);
  assert.equal(quote(5), 1);
});

test("Probeinhalt Ortswechsel: die Tontafel lehrt das Blinzeln, alle Tiers verbessern es", () => {
  const { spiel, ninkasi } = echtesSpiel();
  const tafel = gegenstandTragen(spiel, ninkasi, { typ: "tontafel_ortswechsel_blinzeln", ...structuredClone(spiel.daten.gegenstaende.tontafel_ortswechsel_blinzeln) });
  assert.ok(befehlGeben(spiel, { art: "lesen", gegenstandId: tafel.id }).ok);
  assert.ok(ninkasi.faehigkeiten.includes("ortswechsel_blinzeln"));
  const blinzeln = spiel.daten.faehigkeiten.ortswechsel_blinzeln;
  assert.equal(fehlendeStufen(spiel, ninkasi, blinzeln), 1);
  const text = JSON.stringify(verbesserndeSkills(spiel, ninkasi, blinzeln));
  for (const name of TIERS) assert.ok(text.includes(name), name);
});
