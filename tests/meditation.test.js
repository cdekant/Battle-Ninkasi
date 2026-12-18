// Meditation (src/systeme/meditation.js): die Technik meditieren fasst den Pegel in die Sammlung, nur außerhalb des
// Kampfes; die Sammlung entlädt sich beim ersten erlittenen Schaden oder beim ersten Zauber in die Klarheit; Dauer nach
// dem Mittel (zustandsdauer_wirken) und Nachwirkung des Kampfs als Modifikatorziel; mit den echten Daten
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Haken an
import { rohdaten, texteDe as texte } from "../src/inhalt.js";
import { datenLaden, neuesSpiel, befehlGeben } from "../src/kern/spiel.js";
import { spielerin } from "../src/kern/zustand.js";
import { effektAnwenden } from "../src/kern/effekte.js";
import { hakenAusloesen } from "../src/kern/ereignisse.js";
import { modifiziert } from "../src/kern/werte.js";
import { faehigkeitenVon } from "../src/systeme/faehigkeiten.js";
import { imKampf } from "../src/systeme/kampfzustand.js";
import { schwellenVon, skillVon } from "../src/systeme/skills.js";

function aufstellen({ lehrling = 1, pegel = 400 } = {}) {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  ninkasi.ausgeruestet = [];
  if (lehrling > 0) stufeSetzen(spiel, ninkasi, "meditation_lehrling", lehrling);
  ninkasi.werte.pegel.aktuell = pegel;
  return { spiel, ninkasi };
}

const stufeSetzen = (spiel, ninkasi, name, stufe) => {
  ninkasi.skills[name] = { lernpunkte: schwellenVon(spiel, skillVon(spiel, name))[stufe - 1], rest: 0 };
};
const instanz = (ninkasi, name) => ninkasi.zustaende?.find((kandidat) => kandidat.name === name);
const meditieren = (spiel) => befehlGeben(spiel, { art: "faehigkeit", faehigkeit: "meditieren" });

test("Meditation: die Technik kommt erst mit dem Lehrling, keine Ninkasi meditiert angeboren", () => {
  const ohne = aufstellen({ lehrling: 0 });
  assert.equal(faehigkeitenVon(ohne.spiel, ohne.ninkasi).includes("meditieren"), false);
  assert.equal(meditieren(ohne.spiel).ok, false);
  const { spiel, ninkasi } = aufstellen();
  assert.equal(faehigkeitenVon(spiel, ninkasi).includes("meditieren"), true);
});

test("Meditation: fasst den Pegel bis 10 ‰ in die Sammlung, 5 Stärke je ‰ mal dem Lehrling", () => {
  const { spiel, ninkasi } = aufstellen({ pegel: 400 });
  const zeitVorher = spiel.zustand.zeit;
  assert.equal(meditieren(spiel).ok, true);
  assert.equal(ninkasi.werte.pegel.aktuell, 0, "der ganze Pegel ist gefasst");
  assert.equal(instanz(ninkasi, "sammlung").staerke, 24, "4 ‰ x 5 x 1,2");
  assert.equal(instanz(ninkasi, "sammlung").ende, null, "die Sammlung hält ohne Dauer");
  assert.ok(spiel.zustand.zeit - zeitVorher >= 100, "eine Aktion mit Zeit");
  assert.equal(ninkasi.abklingendBis.meditieren, zeitVorher + 180000, "Abklingzeit etwa eine gründliche Ebene");

  const viel = aufstellen({ pegel: 1500 });
  assert.equal(meditieren(viel.spiel).ok, true);
  const rest = viel.ninkasi.werte.pegel.aktuell;
  assert.ok(rest <= 500 && rest > 480, `über 10 ‰ bleibt der Rest, abzüglich des Abbaus während der Aktion: ${rest}`);
  assert.equal(instanz(viel.ninkasi, "sammlung").staerke, 60);
});

test("Meditation: ohne Pegel und im Kampf lehnt sie ab", () => {
  const nuechtern = aufstellen({ pegel: 0 });
  assert.deepEqual(meditieren(nuechtern.spiel), { ok: false, grund: "kein_pegel" });
  assert.equal(instanz(nuechtern.ninkasi, "sammlung"), undefined);

  const { spiel, ninkasi } = aufstellen();
  ninkasi.kampfZuletzt = spiel.zustand.zeit;
  assert.equal(meditieren(spiel).ok, false);
  assert.equal(ninkasi.werte.pegel.aktuell, 400);
});

test("Meditation: der erste erlittene Schaden entlädt die Sammlung in die Klarheit derselben Stärke", () => {
  const { spiel, ninkasi } = aufstellen();
  meditieren(spiel);
  assert.equal(modifiziert(spiel, ninkasi, "schaden", 100, { tags: ["magie"] }), 100, "die Sammlung selbst stärkt nichts");
  effektAnwenden(spiel, "pruefexplosion_voll", { quelleId: ninkasi.id, zielId: ninkasi.id });
  assert.equal(instanz(ninkasi, "sammlung"), undefined);
  const klarheit = instanz(ninkasi, "klarheit");
  assert.equal(klarheit.staerke, 24);
  assert.equal(klarheit.ende - klarheit.beginn, 500);
  assert.equal(modifiziert(spiel, ninkasi, "schaden", 100, { tags: ["magie"] }), 124, "Zauber +24 %");
  assert.equal(modifiziert(spiel, ninkasi, "schaden", 100, { tags: ["nahkampf"] }), 100, "nur Zauber");
});

test("Meditation: die erste Fähigkeit mit dem Tag magie entlädt die Sammlung vor ihrer Wirkung, andere nicht", () => {
  const { spiel, ninkasi } = aufstellen();
  meditieren(spiel);
  const gewirkt = (tags) => hakenAusloesen(spiel, "faehigkeit_gewirkt", { quelleId: ninkasi.id, urheberId: ninkasi.id, zielId: ninkasi.id, kettentiefe: 0, tags });
  gewirkt(["psi"]);
  assert.ok(instanz(ninkasi, "sammlung"), "Psi entlädt nicht");
  gewirkt(["magie"]);
  assert.equal(instanz(ninkasi, "sammlung"), undefined);
  assert.equal(instanz(ninkasi, "klarheit").staerke, 24);
});

test("Meditation: die Klarheit verlängert Zustände aus Effekten mit dem Tag magie (zustandsdauer_wirken)", () => {
  const { spiel, ninkasi } = aufstellen();
  const dauerVerwundbar = (tags) => {
    ninkasi.zustaende = (ninkasi.zustaende || []).filter((kandidat) => kandidat.name !== "verwundbar");
    effektAnwenden(spiel, "schwachstelle", { quelleId: ninkasi.id, zielId: ninkasi.id, tags });
    const gesetzt = instanz(ninkasi, "verwundbar");
    return gesetzt.ende - gesetzt.beginn;
  };
  assert.equal(dauerVerwundbar(["magie"]), 300, "ohne Klarheit");
  meditieren(spiel);
  hakenAusloesen(spiel, "faehigkeit_gewirkt", { quelleId: ninkasi.id, urheberId: ninkasi.id, zielId: ninkasi.id, kettentiefe: 0, tags: ["magie"] });
  assert.equal(dauerVerwundbar(["magie"]), 372, "300 x 1,24");
  assert.equal(dauerVerwundbar(["nahkampf"]), 300, "nur Zauber");
});

test("Kampfzustand: Modifikatoren auf nachwirkung kürzen ihn, verlängern ihn aber nie über die Regel", () => {
  const { spiel, ninkasi } = aufstellen();
  ninkasi.kampfZuletzt = spiel.zustand.zeit - 300;
  assert.equal(imKampf(spiel, ninkasi), true, "300 nach dem letzten Angriff, Nachwirkung 500");
  stufeSetzen(spiel, ninkasi, "meditation_meister", 5);
  assert.equal(modifiziert(spiel, ninkasi, "nachwirkung", 500), 250);
  assert.equal(imKampf(spiel, ninkasi), false, "mit Meister 5 endet er nach 250");
  ninkasi.kampfZuletzt = spiel.zustand.zeit - 100;
  assert.equal(imKampf(spiel, ninkasi), true, "kurz nach dem Angriff bleibt sie im Kampf");
});
