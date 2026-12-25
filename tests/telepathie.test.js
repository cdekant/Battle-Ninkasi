// Disziplin Telepathie (daten/skills.js) mit dem Gedankenstich des Probeinhalts: Schaden, Kosten, der Sinn für Wesen mit
// Psi, Gedankenband und Zielen ohne Sicht samt Zielmodus und Vorschau
import { test } from "node:test";
import assert from "node:assert/strict";
import { rohdaten, texteDe as texte } from "../src/inhalt.js";
import { miniSpiel, wesen, spielerinSetzen } from "./hilfen.js";
import { datenLaden, neuesSpiel, befehlGeben } from "../src/kern/spiel.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { effektAnwenden } from "../src/kern/effekte.js";
import { werteAusDaten } from "../src/kern/werte.js";
import { spielerin } from "../src/kern/zustand.js";
import { feldIndex } from "../src/welt/karte.js";
import { zustandSetzen, hatZustand } from "../src/systeme/zustaende.js";
import { wahrnehmungsart, nimmtWahr } from "../src/systeme/sinne.js";
import { reichweiteTelepathie, spuertGeist } from "../src/systeme/telepathie.js";
import { reichweiteSicht } from "../src/systeme/sicht.js";
import { wahrgenommeneFeinde } from "../src/systeme/gefahr.js";
import { feldBeschreiben } from "../src/systeme/untersuchen.js";
import { verbrauchVon, faehigkeitPruefen, zielartVon } from "../src/systeme/faehigkeiten.js";
import { verbesserndeSkills } from "../src/systeme/verbesserung.js";
import { schwellenVon, skillVon } from "../src/systeme/skills.js";
import { zielmodusBeginnen, zielmodusTaste, zielmodusVorschau, zielmodusBestaetigen, zieleInSicht, cursorSetzen } from "../src/eingabe/zielmodus.js";
import belegung from "../src/eingabe/belegung.js";

const DATEN = datenLaden(rohdaten, { texte });
const TIERS = ["lehrling", "geselle", "meister", "goettlich"].map((tier) => `telepathie_${tier}`);
const STICH = DATEN.faehigkeiten.gedankenstich;
const mitPsi = () => ({ werte: werteAusDaten({ lp: { grundwert: 100 }, pp: { grundwert: 30 } }) });
// Ninkasi links, eine Wand in Spalte 5, dahinter ein Raum; sie sieht nur die linke Seite
const GETEILT = ["################", "#....#.........#", "#....#.........#", "#....#.........#", "################"];

function aufbau({ meister = 0, goettlich = 0 } = {}) {
  const spiel = miniSpiel(GETEILT, {
    zustaende: DATEN.zustaende, effekte: DATEN.effekte, skills: DATEN.skills,
    faehigkeiten: { stich: { ...STICH, verbrauch: undefined, risiko: undefined, abklingzeit: undefined } },
  });
  const ninkasi = spielerinSetzen(spiel, 3, 2);
  ninkasi.faehigkeiten = ["stich"];
  ninkasi.skills = {};
  for (const [name, stufe] of [["telepathie_meister", meister], ["telepathie_goettlich", goettlich]]) {
    if (stufe) ninkasi.skills[name] = { lernpunkte: schwellenVon(spiel, skillVon(spiel, name))[stufe - 1], rest: 0 };
  }
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  const { ebene } = spiel.zustand;
  spiel.zustand.sichtbareFelder = [1, 2, 3].flatMap((y) => [1, 2, 3, 4].map((x) => feldIndex(ebene, x, y)));
  return { spiel, ninkasi };
}

const echtesSpiel = () => {
  const spiel = neuesSpiel(DATEN, 1);
  const ninkasi = spielerin(spiel.zustand);
  const lernen = (name, stufe) => { ninkasi.skills[name] = { lernpunkte: schwellenVon(spiel, skillVon(spiel, name))[stufe - 1], rest: 0 }; };
  return { spiel, ninkasi, lernen };
};

test("Grundgerüst Telepathie: vier Tiers an Psi allgemein, alle außer dem Meister verbessern den Gedankenstich", () => {
  const { spiel, ninkasi } = echtesSpiel();
  assert.deepEqual(Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "telepathie"), TIERS);
  assert.deepEqual(TIERS.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.deepEqual(skillVon(spiel, "telepathie_lehrling").voraussetzungen, [{ skill: "psi_allgemein_lehrling", stufe: 3 }]);
  assert.deepEqual(skillVon(spiel, "telepathie_meister").voraussetzungen, [{ skill: "psi_allgemein_geselle", stufe: 3 }]);
  const namen = verbesserndeSkills(spiel, ninkasi, STICH).map(({ name }) => name).filter((name) => TIERS.includes(name));
  assert.deepEqual(namen, TIERS.filter((name) => name !== "telepathie_meister"));
});

test("Lehrling und Geselle: der Stich trifft je Stufe härter und kostet weniger, andere Psi nicht", () => {
  const schaden = (stufe, tags) => {
    let summe = 0;
    const { spiel, ninkasi, lernen } = echtesSpiel();
    if (stufe) lernen("telepathie_lehrling", stufe);
    const feind = wesen(spiel, ninkasi.position.x + 1, ninkasi.position.y, "feinde", 1000000);
    const vorher = feind.werte.lp.aktuell;
    for (let i = 0; i < 400; i++) effektAnwenden(spiel, "gedankenstich_treffer", { quelleId: ninkasi.id, zielId: feind.id, tags });
    summe = vorher - feind.werte.lp.aktuell;
    return summe / 400;
  };
  const ohne = schaden(0, STICH.tags), eins = schaden(1, STICH.tags), voll = schaden(5, STICH.tags);
  assert.ok(ohne < eins && eins < voll, `${ohne} ${eins} ${voll}`);
  assert.ok(Math.abs(voll / ohne - 1.5) < 0.12, `${voll / ohne}`);
  assert.equal(schaden(5, ["psi"]), schaden(0, ["psi"]));
  const { spiel, ninkasi, lernen } = echtesSpiel();
  const { pp } = verbrauchVon(spiel, ninkasi, STICH);
  const andere = verbrauchVon(spiel, ninkasi, DATEN.faehigkeiten.furcht_schrecken).pp;
  lernen("telepathie_geselle", 5);
  assert.ok(verbrauchVon(spiel, ninkasi, STICH).pp < pp);
  assert.equal(verbrauchVon(spiel, ninkasi, DATEN.faehigkeiten.furcht_schrecken).pp, andere);
});

test("Meister: spürt Wesen mit Psi ungedämpft durch Wände, andere nicht; voll weiter als die volle Fernsicht", () => {
  const { spiel, ninkasi } = aufbau();
  const geist = wesen(spiel, 14, 2, "feinde", 100, mitPsi());
  const dumpf = wesen(spiel, 7, 2);
  assert.equal(wahrnehmungsart(spiel, ninkasi, geist), null, "ohne den Skill spürt sie nichts");
  const { spiel: gelernt, ninkasi: kundige } = aufbau({ meister: 1 });
  const nah = wesen(gelernt, 13, 2, "feinde", 100, mitPsi()), fern = wesen(gelernt, 14, 2, "feinde", 100, mitPsi());
  const ohnePsi = wesen(gelernt, 7, 2);
  assert.equal(reichweiteTelepathie(gelernt, kundige), 10);
  assert.equal(wahrnehmungsart(gelernt, kundige, nah), "telepathisch");
  assert.equal(nimmtWahr(gelernt, kundige, fern), false, "auf Stufe 1 bis 10 Felder");
  assert.equal(nimmtWahr(gelernt, kundige, ohnePsi), false);
  assert.equal(nimmtWahr(spiel, ninkasi, dumpf), false);
  const { spiel: echt, ninkasi: volle, lernen } = echtesSpiel();
  lernen("telepathie_meister", 5);
  for (const tier of ["lehrling", "geselle", "meister", "goettlich"]) lernen(`fernsicht_${tier}`, 5);
  assert.ok(reichweiteTelepathie(echt, volle) > reichweiteSicht(echt, volle));
});

test("Gespürte Geister: das Untersuchen nennt sie ohne Art, sie sind keine Gefahr, gesehene schon", () => {
  const { spiel, ninkasi } = aufbau({ meister: 5 });
  const geist = wesen(spiel, 9, 2, "feinde", 100, mitPsi());
  const beschreibung = feldBeschreiben(spiel, { x: 9, y: 2 });
  assert.deepEqual([beschreibung.telepathisch, beschreibung.gespuert, beschreibung.wesen], [1, 0, []]);
  assert.deepEqual(wahrgenommeneFeinde(spiel), []);
  geist.position = { x: 4, y: 2 };
  assert.equal(wahrnehmungsart(spiel, ninkasi, geist), "gesehen");
  assert.deepEqual(wahrgenommeneFeinde(spiel), [geist.id]);
});

test("Gedankenband: ein Treffer der Telepathie bindet auch Wesen ohne Psi, nur mit dem göttlichen Tier und nur an Ninkasi", () => {
  for (const goettlich of [0, 1]) {
    const { spiel, ninkasi } = aufbau({ meister: 5, goettlich });
    const feind = wesen(spiel, 4, 2, "feinde", 1000);
    for (let i = 0; i < 20 && !hatZustand(feind, "gedankenband"); i++) {
      assert.ok(befehlGeben(spiel, { art: "faehigkeit", faehigkeit: "stich", ziel: { id: feind.id } }).ok);
    }
    assert.equal(hatZustand(feind, "gedankenband"), goettlich === 1);
    feind.position = { x: 9, y: 2 };
    assert.equal(spuertGeist(spiel, ninkasi, feind), goettlich === 1);
  }
  const { spiel, ninkasi } = aufbau({ meister: 5 });
  const fremde = wesen(spiel, 8, 1), feind = wesen(spiel, 9, 2);
  zustandSetzen(spiel, feind, "gedankenband", { quelleId: fremde.id });
  assert.equal(spuertGeist(spiel, ninkasi, feind), false, "das Band einer anderen nützt ihr nichts");
});

test("Ohne Sicht: der Stich trifft gespürte Geister hinter der Wand bis zur Weite des Skills, sonst niemanden", () => {
  const pruefen = (stufen, x, zusatz) => {
    const { spiel, ninkasi } = aufbau(stufen);
    const feind = wesen(spiel, x, 2, "feinde", 1000, zusatz);
    return faehigkeitPruefen(spiel, ninkasi, "stich", { id: feind.id });
  };
  assert.equal(pruefen({ meister: 5 }, 6, mitPsi()), "nicht_sichtbar", "ohne den göttlichen Tier");
  assert.equal(pruefen({ meister: 5, goettlich: 1 }, 6, {}), "nicht_sichtbar", "ohne Psi und Band");
  assert.equal(pruefen({ meister: 5, goettlich: 1 }, 6, mitPsi()), "nicht_sichtbar", "Stufe 1 reicht 2 Felder weit");
  assert.equal(pruefen({ meister: 5, goettlich: 2 }, 6, mitPsi()), null);
  assert.equal(pruefen({ meister: 5, goettlich: 5 }, 13, mitPsi()), null, "weiter als die Reichweite mit Sicht");
  assert.equal(pruefen({ meister: 5, goettlich: 5 }, 14, mitPsi()), "nicht_sichtbar");
  const { spiel, ninkasi } = aufbau({ meister: 5, goettlich: 5 });
  assert.equal("ohneSicht" in zielartVon(spiel, ninkasi, DATEN.faehigkeiten.furcht_schrecken), false, "nur telepathische Fähigkeiten");
  const feind = wesen(spiel, 9, 2, "feinde", 1000, mitPsi());
  const vorher = feind.werte.lp.aktuell;
  for (let i = 0; i < 20 && feind.werte.lp.aktuell === vorher; i++) assert.ok(befehlGeben(spiel, { art: "faehigkeit", faehigkeit: "stich", ziel: { id: feind.id } }).ok);
  assert.ok(feind.werte.lp.aktuell < vorher, "der Stich wirkt durch die Wand");
});

test("Zielmodus: Tab und Enter erreichen den gespürten Geist, Ungespürtes verrät die Vorschau nicht", () => {
  const { spiel } = aufbau({ meister: 5, goettlich: 5 });
  const auswahl = { zweck: "faehigkeit", faehigkeit: "stich" };
  const leer = cursorSetzen(spiel, zielmodusBeginnen(spiel, auswahl).modus, { x: 8, y: 1 });
  const ohneWesen = zielmodusVorschau(spiel, leer);
  wesen(spiel, 8, 1); // ohne Psi, ungesehen
  assert.deepEqual(zielmodusVorschau(spiel, leer), ohneWesen);
  const nah = wesen(spiel, 4, 1, "feinde", 100), geist = wesen(spiel, 9, 2, "feinde", 100, mitPsi());
  assert.deepEqual(zieleInSicht(spiel).map(({ id }) => id), [nah.id], "ohne Zielart nur Gesehene");
  const { modus } = zielmodusBeginnen(spiel, auswahl);
  assert.deepEqual(modus.cursor, nah.position);
  const { modus: weiter } = zielmodusTaste(spiel, modus, "Tab", belegung);
  assert.deepEqual(weiter.cursor, geist.position);
  assert.deepEqual(zielmodusVorschau(spiel, weiter).betroffene.map(({ id }) => id), [geist.id]);
  assert.deepEqual(zielmodusBestaetigen(spiel, weiter).befehl, { art: "faehigkeit", faehigkeit: "stich", ziel: { id: geist.id } });
});

test("Probeinhalt Telepathie: Traumdeuterin, Klagegeist und Psi-Jägerin haben PP, die Traumdeuterin kommt in beiden Gegenden vor", () => {
  for (const typ of ["traumdeuterin", "klagegeist", "psi_jaegerin"]) assert.ok(DATEN.wesen[typ].werte.pp, typ);
  assert.deepEqual(DATEN.wesen.traumdeuterin.faehigkeiten, ["gedankenstich"]);
  for (const tabelle of ["keller", "katakomben"]) assert.ok(rohdaten.populationen[tabelle].some(({ typ }) => typ === "traumdeuterin"), tabelle);
});
