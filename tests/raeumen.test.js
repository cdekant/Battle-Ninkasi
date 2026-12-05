// Räumender Bot (werkzeuge/raeumen.js): ein Lauf räumt die erste Ebene, lässt sich nachspielen, die EP gehen auf
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { rohdaten, texteDe as texte } from "../src/inhalt.js";
import { datenLaden } from "../src/kern/spiel.js";
import { spielerin } from "../src/kern/zustand.js";
import { laufRaeumen, nachspielenPruefen, lehrlingsskillsAufFuenf } from "../werkzeuge/raeumen.js";

const daten = datenLaden(rohdaten, { texte });

test("Räumen: die erste Ebene wird geräumt und erkundet, der Lauf lässt sich nachspielen", () => {
  const lauf = laufRaeumen(daten, 1);
  assert.equal(lauf.ergebnis, "geraeumt");
  const [ebene] = lauf.ebenen;
  assert.equal(ebene.tiefe, 1);
  assert.equal(ebene.besiegt, ebene.feinde, "alle Feinde besiegt");
  assert.ok(ebene.feinde > 20);
  assert.equal(ebene.erkundet, ebene.felder, "alles erkundet");
  nachspielenPruefen(daten, lauf.spiel);
});

test("Räumen: die EP nach Herkunft gehen in Lernstand und freie EP auf", () => {
  const lauf = laufRaeumen(daten, 2);
  const ninkasi = spielerin(lauf.spiel.zustand);
  const { start, tiefe, wissen, gebunden, freiAusBeute, gesamt } = lauf.ep;
  assert.equal(start, daten.regeln.lernen.startEp);
  assert.equal(gesamt, start + tiefe + wissen + gebunden + freiAusBeute);
  assert.equal(tiefe, 0, "nur die erste Ebene, keine neue Tiefe");
  assert.ok(wissen > 0 && freiAusBeute > 0);
  // gebundene EP stecken in den Skills, die aus dem Anlass lernen; ohne solche werden sie frei; der Bot verteilt nichts
  const lernende = Object.values(daten.skills).some((skill) => skill.lernt?.length);
  if (!lernende) assert.equal(gebunden, 0);
  assert.equal(ninkasi.freieEp, gesamt - gebunden);
  assert.equal(lauf.lehrlingsskillsAufFuenf, lehrlingsskillsAufFuenf(daten, gesamt));
});

test("Räumen: Lehrlingsskills auf Stufe 5 aus den EP einer durchschnittlichen Ninkasi", () => {
  // Eigenschaften im Mittel 13 1/3, Lernpunkte = EP x 40 / 40; ein Lehrlingsskill auf 5 kostet 1250 Lernpunkte
  assert.equal(lehrlingsskillsAufFuenf(daten, 1250), 1);
  assert.equal(lehrlingsskillsAufFuenf(daten, 2500), 2);
  assert.equal(lehrlingsskillsAufFuenf(daten, 0), 0);
});
