// Schalter des Braufensters (src/eingabe/brauen.js): Taste 1 bis 4 wählen einen Schalter und schalten ihn weiter, ein
// Klick wählt einen Schalter oder setzt einen Wert der offenen Auswahl; die Auswahl je Schalter (auswahlVon).
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { miniSpiel, wesen } from "./hilfen.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { werteAusDaten } from "../src/kern/werte.js";
import sude from "../daten/sude.js";
import effekte from "../daten/effekte.js";
import zustaende from "../daten/zustaende.js";
import { fensterKlick } from "../src/eingabe/fenster.js";
import { braufensterOeffnen, brauTaste, auswahlVon, SCHALTER } from "../src/eingabe/brauen.js";
import { POLE } from "../src/systeme/absud.js";

const RAUM = ["######", "#..u.#", "#....#", "######"];
const KESSEL = { kessel: { text: "g.kessel", kennung: "u", passierbar: false, durchsichtig: true, kessel: { portionen: 4, unschaerfe: 0 } } };
const KULTUREN = { hefe: { text: "k.hefe", vergaerung: 75, vertraegt: 90, aromen: { frucht: 10 } } };

function aufbau() {
  const spiel = miniSpiel(RAUM, { gelaende: KESSEL, effekte, zustaende, gegenstaende: sude, kulturen: KULTUREN });
  const ninkasi = wesen(spiel, 2, 1, "ninkasi", 100, {
    werte: werteAusDaten({ lp: { grundwert: 100, anfangswert: 50 }, mp: { grundwert: 100, anfangswert: 50 }, pegel: { anfangswert: 0 } }),
    kulturen: ["hefe"], inventar: [],
  });
  spiel.zustand.spielerinId = ninkasi.id;
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  return { spiel, zustand: braufensterOeffnen(spiel).zustand };
}

const taste = (code, zeichen) => ({ code, zeichen });

test("Schalter: die Mitte hat vier Schalter in fester Reihenfolge, Gewürz zuletzt", () => {
  assert.deepEqual(SCHALTER, ["kultur", "absicht", "schule", "gewuerz"]);
});

test("Auswahl je Schalter: Gewürze, Kultur ohne und mit den Kulturen Ninkasis, Pole, Schule ohne", () => {
  const { spiel } = aufbau();
  assert.deepEqual(auswahlVon(spiel, "kultur"), [null, "hefe"], "keine Flora, also ohne spontan");
  assert.deepEqual(auswahlVon(spiel, "absicht"), POLE);
  assert.deepEqual(auswahlVon(spiel, "schule"), [null], "ohne Schulen keine Wahl außer ohne");
  assert.ok(auswahlVon(spiel, "gewuerz").length >= 2, "mindestens zwei Gaben des Gewürzes");
});

test("Tasten 1 bis 4 wählen den Schalter und schalten ihn weiter: 1 Kultur, 2 Absicht, 3 Schule, 4 Gewürz", () => {
  const { spiel, zustand } = aufbau();
  const nachEins = brauTaste(zustand, taste("Digit1", "1"), spiel).zustand;
  assert.equal(nachEins.schalter, "kultur");
  assert.equal(nachEins.kultur, null, "Ninkasi beginnt mit der wilden Hefe, weiter geht es zu ohne");
  const nachZwei = brauTaste(zustand, taste("Digit2", "2"), spiel).zustand;
  assert.equal(nachZwei.schalter, "absicht");
  assert.equal(nachZwei.absicht, POLE[1], "Absicht von Elixier weiter zu Gift");
  const nachDrei = brauTaste(zustand, taste("Digit3", "3"), spiel).zustand;
  assert.equal(nachDrei.schalter, "schule");
  assert.equal(nachDrei.schule, null, "ohne Schulen bleibt es ohne");
  const nachVier = brauTaste(zustand, taste("Digit4", "4"), spiel).zustand;
  assert.equal(nachVier.schalter, "gewuerz");
  assert.notEqual(nachVier.gewuerz, zustand.gewuerz, "die Gabe des Gewürzes wechselt");
});

test("Klick auf einen Schalter wählt ihn, ohne den Wert zu ändern", () => {
  const { spiel, zustand } = aufbau();
  const { stapel } = fensterKlick([{ art: "brauen", zustand }], { schalter: "absicht" }, { spiel });
  assert.equal(stapel[0].zustand.schalter, "absicht");
  assert.equal(stapel[0].zustand.absicht, zustand.absicht, "der Wert bleibt");
});

test("Klick auf einen Wert der Auswahl setzt ihn; ein Wert außerhalb der Auswahl bleibt ohne Wirkung", () => {
  const { spiel, zustand } = aufbau();
  const gesetzt = fensterKlick([{ art: "brauen", zustand }], { schalter: "absicht", wert: "gift" }, { spiel }).stapel[0].zustand;
  assert.deepEqual([gesetzt.schalter, gesetzt.absicht], ["absicht", "gift"]);
  const unveraendert = fensterKlick([{ art: "brauen", zustand }], { schalter: "kultur", wert: "unbekannt" }, { spiel }).stapel[0].zustand;
  assert.equal(unveraendert.kultur, zustand.kultur, "unbekannte Kultur wird nicht gesetzt");
});
