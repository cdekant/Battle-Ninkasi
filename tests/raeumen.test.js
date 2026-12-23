// Räumender Bot (werkzeuge/raeumen.js): Muster, Starttiefe und fester Pegel einer Messung; ein Lauf räumt die erste Ebene, lässt sich nachspielen, die EP gehen auf
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { rohdaten, texteDe as texte } from "../src/inhalt.js";
import { datenLaden } from "../src/kern/spiel.js";
import { spielerin } from "../src/kern/zustand.js";
import { laufRaeumen, nachspielenPruefen, lehrlingsskillsAufFuenf, messungVorbereiten } from "../werkzeuge/raeumen.js";
import { neuesSpiel, befehlGeben } from "../src/kern/spiel.js";
import { holen } from "../src/kern/register.js";
import { hoechstwert } from "../src/kern/werte.js";
import { stufeVon } from "../src/systeme/skills.js";
import { langsam } from "./hilfen.js";

const daten = datenLaden(rohdaten, { texte });

test("Räumen: die erste Ebene wird geräumt und erkundet, der Lauf lässt sich nachspielen", langsam, () => {
  const lauf = laufRaeumen(daten, 1);
  assert.equal(lauf.ergebnis, "geraeumt");
  const [ebene] = lauf.ebenen;
  assert.equal(ebene.tiefe, 1);
  assert.equal(ebene.besiegt, ebene.feinde, "alle Feinde besiegt");
  assert.ok(ebene.feinde > 20);
  assert.equal(ebene.erkundet, ebene.felder, "alles erkundet");
  nachspielenPruefen(daten, lauf.spiel);
});

test("Räumen: die EP nach Herkunft gehen in Lernstand und Guthaben auf", langsam, () => {
  const lauf = laufRaeumen(daten, 2);
  const ninkasi = spielerin(lauf.spiel.zustand);
  const { start, tiefe, wissen, rezept, sieg, gesamt } = lauf.ep;
  assert.equal(start, daten.regeln.lernen.startEp);
  assert.equal(gesamt, start + tiefe + wissen + rezept + sieg);
  assert.equal(tiefe, 0, "nur die erste Ebene, keine neue Tiefe");
  assert.ok(wissen > 0 && sieg > 0);
  assert.equal(ninkasi.epGuthaben, gesamt, "alle EP sind frei, der Bot verteilt nichts");
  assert.equal(lauf.lehrlingsskillsAufFuenf, lehrlingsskillsAufFuenf(daten, gesamt));
});

test("Räumen: Lehrlingsskills auf Stufe 5 aus den EP einer durchschnittlichen Ninkasi", () => {
  // Eigenschaften im Mittel 13 1/3, Lernpunkte = EP x 40 / 40; ein Lehrlingsskill auf 5 kostet 1250 Lernpunkte
  assert.equal(lehrlingsskillsAufFuenf(daten, 1250), 1);
  assert.equal(lehrlingsskillsAufFuenf(daten, 2500), 2);
  assert.equal(lehrlingsskillsAufFuenf(daten, 0), 0);
});

test("Räumen mit Muster: gelernt wie in der Arena, volle LP, Ausstattung und Tiefe; der Spielinhalt bleibt unberührt", () => {
  const vorher = JSON.stringify(rohdaten);
  const { daten: messdaten, optionen, lernfolge, taktik } = messungVorbereiten(rohdaten, { muster: "brauserkerin", ep: 2500, tiefe: 4, pegel: 600 });
  assert.equal(JSON.stringify(rohdaten), vorher);
  assert.equal(taktik, "nahkampf");
  const spiel = neuesSpiel(messdaten, 3, optionen), ninkasi = spielerin(spiel.zustand);
  for (const befehl of lernfolge) assert.ok(befehlGeben(spiel, befehl).ok, `${befehl.skill} ${befehl.stufe}`);
  const inDerArena = neuesSpiel(daten, 3, { spielart: "arena", arena: { karte: "arena_offen", ninkasi: { grundausstattung: false, muster: "brauserkerin", ep: 2500 }, wellen: [[{ typ: "normwesen_1" }]] } });
  const kaempferin = spielerin(inDerArena.zustand);
  for (const name of Object.keys(daten.skills)) assert.equal(stufeVon(spiel, ninkasi, name), stufeVon(inDerArena, kaempferin, name), name);
  assert.ok(ninkasi.werte.lp.aktuell > ninkasi.werte.lp.grundwert, "Zähigkeit hebt die LP");
  assert.equal(ninkasi.werte.lp.aktuell, hoechstwert(spiel, ninkasi, "lp"));
  assert.equal(spiel.zustand.tiefe, 4);
  assert.deepEqual(ninkasi.ausgeruestet.map((id) => spiel.zustand.entitaeten[id].typ).sort(), [...daten.arenamuster.brauserkerin.ausruestung].sort());
});

test("Räumen mit festem Pegel: nach jedem Welttick wieder der gesetzte, ohne Angabe gilt der Stoffwechsel", () => {
  const nachTicks = (messdaten) => {
    const spiel = neuesSpiel(messdaten, 1), ninkasi = spielerin(spiel.zustand);
    ninkasi.werte.pegel.aktuell = 900;
    holen("welttick", "stoffwechsel")(spiel);
    holen("welttick", "raeumen_pegel")(spiel);
    return ninkasi.werte.pegel.aktuell;
  };
  assert.equal(nachTicks(messungVorbereiten(rohdaten, { pegel: 400 }).daten), 400);
  assert.equal(nachTicks(messungVorbereiten(rohdaten, { pegel: 0 }).daten), 0);
  assert.ok(nachTicks(messungVorbereiten(rohdaten).daten) > 800);
});

test("Räumen mit Muster und festem Pegel lässt sich nachspielen", langsam, () => {
  const { daten: messdaten, ...messung } = messungVorbereiten(rohdaten, { muster: "rausch_seherin", tiefe: 4, pegel: 600 });
  const lauf = laufRaeumen(messdaten, 1, messung);
  assert.equal(lauf.ebenen[0].tiefe, 4);
  assert.ok(lauf.faehigkeiten > 0, "sie nutzt ihre Psi");
  nachspielenPruefen(messdaten, lauf.spiel);
});
