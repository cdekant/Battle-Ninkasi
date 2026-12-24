// Disziplin Qual (daten/skills.js) mit der Pein des Probeinhalts: Schaden über Zeit, der wächst (Anschwellen) und PP
// zurückgibt (Zehren)
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { rohdaten, texteDe as texte } from "../src/inhalt.js";
import { miniSpiel, wesen, meldungenMitschneiden, weltLaufenLassen, gegenstandTragen } from "./hilfen.js";
import { datenLaden, neuesSpiel, befehlGeben } from "../src/kern/spiel.js";
import { effektAnwenden } from "../src/kern/effekte.js";
import { modifiziert, modifikatorHinzufuegen } from "../src/kern/werte.js";
import { spielerin } from "../src/kern/zustand.js";
import { hatZustand } from "../src/systeme/zustaende.js";
import { verbrauchVon, fehlendeStufen } from "../src/systeme/faehigkeiten.js";
import { verbesserndeSkills } from "../src/systeme/verbesserung.js";
import { schwellenVon, skillVon } from "../src/systeme/skills.js";

const DATEN = datenLaden(rohdaten, { texte });
const QUAL = ["psi", "qual"];
const TIERS = ["lehrling", "geselle", "meister", "goettlich"].map((tier) => `qual_${tier}`);

// Schadenszahlen einer Pein am Gegner, bis sie vergeht, mit den Modifikatoren der Skills auf den Stufen { name: stufe }
function peinigen(stufen = {}) {
  const spiel = miniSpiel(["######", "#....#", "######"], { zustaende: DATEN.zustaende, effekte: DATEN.effekte });
  const ninkasi = wesen(spiel, 1, 1, "ninkasi", 20);
  spiel.zustand.spielerinId = ninkasi.id;
  const ziel = wesen(spiel, 4, 1, "gegner", 1000);
  for (const [name, stufe] of Object.entries(stufen)) {
    for (const { betrag, ...rest } of DATEN.skills[name].jeStufe) modifikatorHinzufuegen(ninkasi, { quelle: name, ...rest, betrag: betrag * stufe });
  }
  const meldungen = meldungenMitschneiden(spiel);
  effektAnwenden(spiel, "qual_pein_treffer", { quelleId: ninkasi.id, zielId: ziel.id, tags: QUAL });
  assert.equal(hatZustand(ziel, "pein"), true);
  weltLaufenLassen(spiel, spiel.zustand.zeit + 1500);
  assert.equal(hatZustand(ziel, "pein"), false, "sie vergeht");
  return meldungen.filter((meldung) => meldung.art === "schaden" && meldung.ziel?.id === ziel.id).map((meldung) => meldung.menge);
}
const summe = (zahlen) => zahlen.reduce((bisher, zahl) => bisher + zahl, 0);

test("Pein: schadet je Welttick, wächst bis zur Obergrenze und hält mit dem Lehrling länger", () => {
  const ohne = peinigen();
  const { hoechstStapel } = DATEN.zustaende.pein, { menge } = DATEN.effekte.qual_pein_schaden.schritte[0];
  assert.equal(ohne[0], menge);
  assert.equal(Math.max(...ohne), menge * hoechstStapel);
  const voll = peinigen({ qual_lehrling: 5 });
  assert.ok(voll.length > ohne.length, "mehr Ticks");
  assert.equal(Math.max(...voll), Math.max(...ohne), "aber nicht mehr je Tick");
});

test("Anschwellen: jede Stufe hebt die Obergrenze, voll gelernt wächst die Pein doppelt so schnell und erreicht sie", () => {
  const { hoechstStapel } = DATEN.zustaende.pein, { menge } = DATEN.effekte.qual_pein_schaden.schritte[0];
  const lehrling = peinigen({ qual_lehrling: 5 });
  const eins = peinigen({ qual_lehrling: 5, qual_meister: 1 });
  const voll = peinigen({ qual_lehrling: 5, qual_meister: 5 });
  assert.equal(Math.max(...eins), menge * (hoechstStapel + 1));
  assert.equal(Math.max(...voll), menge * (hoechstStapel + 5));
  assert.ok(summe(lehrling) < summe(eins) && summe(eins) < summe(voll));
  assert.ok(summe(voll) > 2 * summe(lehrling));
});

const echtesSpiel = () => {
  const spiel = neuesSpiel(DATEN, 1);
  const ninkasi = spielerin(spiel.zustand);
  const lernen = (name, stufe) => { ninkasi.skills[name] = { lernpunkte: schwellenVon(spiel, skillVon(spiel, name))[stufe - 1], rest: 0 }; };
  return { spiel, ninkasi, lernen };
};

test("Grundgerüst Qual: vier Tiers an Psi allgemein, länger, billiger, Anschwellen", () => {
  const { spiel, ninkasi, lernen } = echtesSpiel();
  assert.deepEqual(Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "qual"), TIERS);
  assert.deepEqual(TIERS.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.deepEqual(skillVon(spiel, "qual_lehrling").voraussetzungen, [{ skill: "psi_allgemein_lehrling", stufe: 3 }]);
  assert.deepEqual(skillVon(spiel, "qual_meister").voraussetzungen, [{ skill: "psi_allgemein_geselle", stufe: 3 }]);
  const wert = (ziel, basis, tags = QUAL) => modifiziert(spiel, ninkasi, ziel, basis, { tags });
  const pein = spiel.daten.faehigkeiten.qual_pein;
  const pp = verbrauchVon(spiel, ninkasi, pein).pp;
  const dauer = wert("zustandsdauer_wirken", 500), fremd = wert("zustandsdauer_wirken", 500, ["psi"]);
  lernen("qual_lehrling", 1);
  assert.ok(wert("zustandsdauer_wirken", 500) >= dauer + 50);
  lernen("qual_lehrling", 5);
  assert.ok(wert("zustandsdauer_wirken", 500) >= dauer + 250);
  assert.equal(wert("zustandsdauer_wirken", 500, ["psi"]), fremd, "andere Psi bleibt");
  lernen("qual_geselle", 5);
  assert.ok(verbrauchVon(spiel, ninkasi, pein).pp < pp);
  lernen("qual_meister", 5);
  assert.deepEqual([wert("hoechststapel", 2), wert("zweiterStapel", 0)], [7, 100]);
});

test("Zehren: der Schaden der Qual gibt Ninkasi manchmal PP, mehr mit jeder Stufe, aber weniger, als eine Pein kostet", () => {
  // Mittel der PP je Pein, ohne Regeneration und Abbau; Schaden anderer Art gibt nichts
  const gewinn = (stufe, effekt = "qual_pein_treffer", laeufe = 20) => {
    let summePp = 0, kosten = 0;
    for (let startwert = 1; startwert <= laeufe; startwert++) {
      const spiel = neuesSpiel(DATEN, startwert, { spielart: "arena", arena: { karte: "arena_offen", taktik: "nahkampf", abstand: 8, wellen: [[{ typ: "normwesen_5" }]] } });
      const ninkasi = spielerin(spiel.zustand);
      const ziel = Object.values(spiel.zustand.entitaeten).find((entitaet) => entitaet.typ === "normwesen_5");
      for (const name of TIERS.slice(0, 3)) ninkasi.skills[name] = { lernpunkte: schwellenVon(spiel, skillVon(spiel, name))[4], rest: 0 };
      if (stufe) ninkasi.skills.qual_goettlich = { lernpunkte: schwellenVon(spiel, skillVon(spiel, "qual_goettlich"))[stufe - 1], rest: 0 };
      delete ninkasi.stoffwechsel.regeneration;
      delete ninkasi.stoffwechsel.abbauHundertstel;
      delete ziel.ki;
      ziel.angriffe = [];
      ziel.werte.lp.grundwert = ziel.werte.lp.aktuell = 5000;
      ninkasi.werte.pegel.aktuell = 600;
      ninkasi.werte.pp.aktuell = 5;
      kosten = verbrauchVon(spiel, ninkasi, spiel.daten.faehigkeiten.qual_pein).pp;
      effektAnwenden(spiel, effekt, { quelleId: ninkasi.id, urheberId: ninkasi.id, zielId: ziel.id, tags: ["psi"], werte: {} });
      weltLaufenLassen(spiel, spiel.zustand.zeit + 1200);
      summePp += ninkasi.werte.pp.aktuell - 5;
    }
    return { pp: summePp / laeufe, kosten };
  };
  const eins = gewinn(1), voll = gewinn(5);
  assert.equal(gewinn(0).pp, 0, "ohne den Tier");
  assert.ok(eins.pp > 0 && eins.pp < voll.pp, `${eins.pp} und ${voll.pp}`);
  assert.ok(voll.pp < voll.kosten, `${voll.pp} von ${voll.kosten}`);
  assert.equal(gewinn(5, "qual_pein_schaden").pp, 0, "nur Schaden mit dem Tag qual");
});

test("Probeinhalt Qual: die Tontafel lehrt die Pein, alle Tiers verbessern sie", () => {
  const { spiel, ninkasi } = echtesSpiel();
  const tafel = gegenstandTragen(spiel, ninkasi, { typ: "tontafel_qual_pein", ...structuredClone(spiel.daten.gegenstaende.tontafel_qual_pein) });
  assert.ok(befehlGeben(spiel, { art: "lesen", gegenstandId: tafel.id }).ok);
  assert.ok(ninkasi.faehigkeiten.includes("qual_pein"));
  assert.equal(fehlendeStufen(spiel, ninkasi, spiel.daten.faehigkeiten.qual_pein), 1);
  const text = JSON.stringify(verbesserndeSkills(spiel, ninkasi, spiel.daten.faehigkeiten.qual_pein));
  for (const name of TIERS) assert.ok(text.includes(name), name);
});
