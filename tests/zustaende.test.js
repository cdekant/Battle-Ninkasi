import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Zustände an
import { miniSpiel, wesen, meldungenMitschneiden, weltLaufenLassen } from "./hilfen.js";
import { effektAnwenden } from "../src/kern/effekte.js";
import { vorgangAbschliessen } from "../src/kern/vorgang.js";
import { modifiziert, modifikatorHinzufuegen } from "../src/kern/werte.js";
import { zustandSetzen, hatZustand } from "../src/systeme/zustaende.js";
import { versetzen } from "../src/systeme/bewegung.js";
import { nahkampf } from "../src/systeme/kampf.js";

const KARTE = ["#######", "#.....#", "#######"];

const EFFEKTE = {
  giftschaden: { schritte: [{ baustein: "schaden", menge: 2, mitStaerke: true }] },
  vergiften: { schritte: [{ baustein: "zustand_setzen", zustand: "vergiftet" }] },
  entgiften: { schritte: [{ baustein: "zustand_entfernen", tag: "gift" }] },
  erfrischen: { schritte: [{ baustein: "heilen", menge: 3 }] },
  dornen: { schritte: [{ baustein: "schaden", menge: 1 }] },
  stoss: { schritte: [{ baustein: "schaden", menge: 5 }] },
  toedlich: { schritte: [{ baustein: "schaden", menge: 100 }] },
  panzern: { schritte: [{ baustein: "zustand_setzen", zustand: "panzer" }] },
};

const ZUSTAENDE = {
  vergiftet: { text: "zustand.vergiftet", tags: ["gift"], dauer: 300, jeTick: "giftschaden" },
  saeure: { text: "zustand.saeure", dauer: 300, stapel: "aufaddieren", hoechstStapel: 2, jeTick: "giftschaden" },
  panzer: { text: "zustand.panzer", dauer: 300, stapel: "staerkster" },
  blutung: { text: "zustand.blutung", dauer: 300, stapel: "einzeln", hoechstStapel: 2 },
  abklingender_segen: { text: "zustand.segen", dauer: 1000, verlauf: "abklingend", modifikatoren: [{ ziel: "trefferchance", art: "plus", betrag: 10 }] },
  verflucht: { text: "zustand.verflucht", tags: ["gift"], beimBeginn: "erfrischen", beimEnde: "erfrischen" },
  vorstufe: { text: "zustand.vorstufe", tags: ["gift"], dauer: 300, beimEnde: "erfrischen", beimAblauf: "panzern" },
  dornenhaut: { text: "zustand.dornenhaut", dauer: 500, ausloeser: [{ bei: "nach_schaden", rolle: "ziel", ziel: "quelle", effekt: "dornen" }] },
  gebannt: { text: "zustand.gebannt", gebundenAnQuelle: true },
  gehalten: { text: "zustand.gehalten", dauer: 1000, endetUeberAbstand: 2 },
  getaeuscht: { text: "zustand.getaeuscht", dauer: 1000, endetNachAngriff: true },
  brennend: { text: "zustand.brennend", tags: ["feuer"], dauer: 400 },
  gelaehmt: { text: "zustand.gelaehmt", tags: ["kontrolle", "feuer"], dauer: 400 },
  ewig_brennend: { text: "zustand.ewig_brennend", tags: ["feuer"] },
  ausblutend: { text: "zustand.ausblutend", tags: ["blutung"], dauer: 300, jeTick: "giftschaden" },
};

const spielBauen = () => miniSpiel(KARTE, { effekte: EFFEKTE, zustaende: ZUSTAENDE });
const instanzen = (entitaet, name) => (entitaet.zustaende || []).filter((instanz) => instanz.name === name);

test("Takt der Weltuhr: Wirkung je Welttick bis zum Ende, das Ende kommt über ein Zeitereignis", () => {
  const spiel = spielBauen();
  const meldungen = meldungenMitschneiden(spiel);
  const giftmischerin = wesen(spiel, 1, 1, "verderber");
  const opfer = wesen(spiel, 2, 1, "ninkasi", 20);
  effektAnwenden(spiel, "vergiften", { quelleId: giftmischerin.id, zielId: opfer.id });
  assert.ok(hatZustand(opfer, "vergiftet"));
  weltLaufenLassen(spiel, 1000);
  assert.equal(opfer.werte.lp.aktuell, 16, "Ticks bei 100 und 200, bei 300 endet das Gift");
  assert.equal(opfer.zustaende, undefined);
  const ende = meldungen.find((meldung) => meldung.art === "zustand_endet");
  assert.deepEqual([ende.zustand, ende.grund, ende.zeit], ["vergiftet", "abgelaufen", 300]);
  assert.equal(opfer.letzterVerlust.urheberId, giftmischerin.id);
  assert.deepEqual(opfer.letzterVerlust.mittel, { art: "zustand", name: "vergiftet" });
});

test("erneuern: höhere Stärke, längere Dauer; das Zeitereignis folgt dem neuen Ende", () => {
  const spiel = spielBauen();
  const opfer = wesen(spiel, 2, 1, "feinde", 100);
  const instanz = zustandSetzen(spiel, opfer, "vergiftet", { staerke: 2 });
  weltLaufenLassen(spiel, 200);
  zustandSetzen(spiel, opfer, "vergiftet", { staerke: 1 });
  assert.deepEqual([instanzen(opfer, "vergiftet").length, instanz.staerke, instanz.beginn, instanz.ende], [1, 2, 200, 500]);
  zustandSetzen(spiel, opfer, "vergiftet", { staerke: 3, dauer: 100 });
  assert.deepEqual([instanz.staerke, instanz.ende], [3, 500], "kürzere Dauer verkürzt nicht");
  weltLaufenLassen(spiel, 499);
  assert.ok(hatZustand(opfer, "vergiftet"), "das erste Zeitereignis bei 300 reiht sich neu ein");
  weltLaufenLassen(spiel, 500);
  assert.ok(!hatZustand(opfer, "vergiftet"));
});

test("aufaddieren: Stärken addieren bis hoechstStapel, die Wirkung skaliert mit mitStaerke", () => {
  const spiel = spielBauen();
  const opfer = wesen(spiel, 2, 1, "feinde", 50);
  zustandSetzen(spiel, opfer, "saeure", { staerke: 1 });
  zustandSetzen(spiel, opfer, "saeure", { staerke: 2 });
  zustandSetzen(spiel, opfer, "saeure", { staerke: 5 });
  const [instanz] = instanzen(opfer, "saeure");
  assert.deepEqual([instanz.stapel, instanz.staerke], [2, 3]);
  weltLaufenLassen(spiel, 100);
  assert.equal(opfer.werte.lp.aktuell, 44, "2 · Stärke 3");
});

test("staerkster: Schwächeres ändert nichts, mindestens gleich Starkes ersetzt", () => {
  const spiel = spielBauen();
  const traegerin = wesen(spiel, 2, 1);
  const instanz = zustandSetzen(spiel, traegerin, "panzer", { staerke: 3 });
  weltLaufenLassen(spiel, 100);
  assert.equal(zustandSetzen(spiel, traegerin, "panzer", { staerke: 2 }), null);
  assert.deepEqual([instanz.staerke, instanz.ende], [3, 300]);
  zustandSetzen(spiel, traegerin, "panzer", { staerke: 4 });
  assert.deepEqual([instanz.staerke, instanz.ende], [4, 400]);
});

test("einzeln: eigene Instanzen mit eigenem Ende, höchstens hoechstStapel", () => {
  const spiel = spielBauen();
  const traegerin = wesen(spiel, 2, 1);
  zustandSetzen(spiel, traegerin, "blutung");
  weltLaufenLassen(spiel, 100);
  zustandSetzen(spiel, traegerin, "blutung");
  assert.equal(zustandSetzen(spiel, traegerin, "blutung"), null);
  assert.equal(instanzen(traegerin, "blutung").length, 2);
  weltLaufenLassen(spiel, 300);
  assert.deepEqual(instanzen(traegerin, "blutung").map((instanz) => instanz.ende), [400]);
});

test("Verlauf abklingend: Modifikatoren folgen bei jeder Abfrage dem Verlauf und entfallen am Ende", () => {
  const spiel = spielBauen();
  const traegerin = wesen(spiel, 2, 1);
  zustandSetzen(spiel, traegerin, "abklingender_segen", { staerke: 2 });
  assert.equal(modifiziert(spiel, traegerin, "trefferchance", 50), 70);
  weltLaufenLassen(spiel, 500);
  assert.equal(modifiziert(spiel, traegerin, "trefferchance", 50), 60);
  weltLaufenLassen(spiel, 1000);
  assert.equal(modifiziert(spiel, traegerin, "trefferchance", 50), 50);
  assert.equal(traegerin.modifikatoren, undefined, "nichts wird in die Liste der Trägerin geschrieben");
});

test("Unbegrenzt bis zum Entfernen per Tag; beimBeginn und beimEnde wirken auf die Trägerin", () => {
  const spiel = spielBauen();
  const traegerin = wesen(spiel, 2, 1, "feinde", 20);
  traegerin.werte.lp.aktuell = 10;
  effektAnwenden(spiel, "erfrischen", { zielId: traegerin.id });
  zustandSetzen(spiel, traegerin, "verflucht");
  zustandSetzen(spiel, traegerin, "vergiftet");
  weltLaufenLassen(spiel, 5000);
  assert.ok(hatZustand(traegerin, "verflucht"));
  const meldungen = meldungenMitschneiden(spiel);
  effektAnwenden(spiel, "entgiften", { zielId: traegerin.id });
  assert.ok(!hatZustand(traegerin, "verflucht"));
  assert.deepEqual(meldungen.filter((meldung) => meldung.art === "zustand_endet").map((meldung) => meldung.grund), ["entfernt"]);
  assert.equal(traegerin.werte.lp.aktuell, 15, "10, heilt 3 vorab und 3 beim Beginn, Gift 2 · 2, 3 beim Ende");
});

test("beimAblauf wirkt nur, wenn die Dauer abläuft, nach beimEnde; beimEnde bei jedem Grund", () => {
  const spiel = spielBauen();
  const abgelaufen = wesen(spiel, 2, 1, "feinde", 20), entfernt = wesen(spiel, 4, 1, "feinde", 20);
  for (const traegerin of [abgelaufen, entfernt]) traegerin.werte.lp.aktuell = 10;
  zustandSetzen(spiel, abgelaufen, "vorstufe");
  zustandSetzen(spiel, entfernt, "vorstufe");
  effektAnwenden(spiel, "entgiften", { zielId: entfernt.id });
  weltLaufenLassen(spiel, 300);
  assert.ok(hatZustand(abgelaufen, "panzer"), "abgelaufen: die nächste Stufe beginnt");
  assert.ok(!hatZustand(entfernt, "panzer"), "entfernt: kein beimAblauf");
  assert.equal(abgelaufen.werte.lp.aktuell, 13, "beimEnde heilt auch beim Ablauf");
  assert.equal(entfernt.werte.lp.aktuell, 13, "beimEnde heilt beim Entfernen");
});

test("Auslöser an Zuständen: Dornenhaut schlägt zurück, solange sie besteht", () => {
  const spiel = spielBauen();
  const angreiferin = wesen(spiel, 1, 1, "ninkasi", 20);
  const igel = wesen(spiel, 2, 1, "feinde", 50);
  zustandSetzen(spiel, igel, "dornenhaut");
  effektAnwenden(spiel, "stoss", { quelleId: angreiferin.id, zielId: igel.id });
  vorgangAbschliessen(spiel);
  assert.equal(angreiferin.werte.lp.aktuell, 19);
  weltLaufenLassen(spiel, 500);
  effektAnwenden(spiel, "stoss", { quelleId: angreiferin.id, zielId: igel.id });
  vorgangAbschliessen(spiel);
  assert.equal(angreiferin.werte.lp.aktuell, 19, "abgelaufen");
});

test("Haken zustand_beginnt löst Auslöser der Trägerin aus", () => {
  const spiel = spielBauen();
  const traegerin = wesen(spiel, 2, 1, "feinde", 20, { ausloeser: [{ bei: "zustand_beginnt", effekt: "erfrischen" }] });
  traegerin.werte.lp.aktuell = 10;
  zustandSetzen(spiel, traegerin, "panzer");
  vorgangAbschliessen(spiel);
  assert.equal(traegerin.werte.lp.aktuell, 13);
});

test("gebundenAnQuelle: Zustand endet mit dem Tod der Wirkenden", () => {
  const spiel = spielBauen();
  const meldungen = meldungenMitschneiden(spiel);
  const magierin = wesen(spiel, 1, 1, "verderber", 5);
  const opfer = wesen(spiel, 3, 1, "ninkasi");
  zustandSetzen(spiel, opfer, "gebannt", { quelleId: magierin.id });
  effektAnwenden(spiel, "toedlich", { quelleId: opfer.id, zielId: magierin.id });
  vorgangAbschliessen(spiel);
  assert.ok(!hatZustand(opfer, "gebannt"));
  assert.equal(meldungen.find((meldung) => meldung.art === "zustand_endet").grund, "quelle_tot");
});

test("endetUeberAbstand: endet erst, wenn Trägerin oder Quelle sich weiter als die Grenze entfernen; Fremde zählen nicht", () => {
  const spiel = spielBauen();
  const meldungen = meldungenMitschneiden(spiel);
  const haltende = wesen(spiel, 1, 1, "verderber");
  const gehaltene = wesen(spiel, 3, 1, "ninkasi");
  const fremde = wesen(spiel, 5, 1, "feinde");
  zustandSetzen(spiel, gehaltene, "gehalten", { quelleId: haltende.id });
  versetzen(spiel, haltende, { x: 2, y: 1 }, "schritt");
  versetzen(spiel, gehaltene, { x: 4, y: 1 }, "stoss");
  assert.ok(hatZustand(gehaltene, "gehalten"), "2 Felder sind noch nah genug");
  versetzen(spiel, fremde, { x: 3, y: 1 }, "schritt");
  assert.ok(hatZustand(gehaltene, "gehalten"), "eine fremde Bewegung beendet nichts");
  versetzen(spiel, gehaltene, { x: 5, y: 1 }, "stoss");
  assert.ok(!hatZustand(gehaltene, "gehalten"), "die Trägerin auf 3 Felder: endet");
  assert.equal(meldungen.find((meldung) => meldung.art === "zustand_endet").grund, "abstand");
  versetzen(spiel, fremde, { x: 1, y: 1 }, "schritt");
  versetzen(spiel, haltende, { x: 3, y: 1 }, "schritt");
  zustandSetzen(spiel, gehaltene, "gehalten", { quelleId: haltende.id });
  versetzen(spiel, haltende, { x: 2, y: 1 }, "schritt");
  assert.ok(!hatZustand(gehaltene, "gehalten"), "die Quelle auf 3 Felder: endet");
});

test("endetNachAngriff: endet nach dem nächsten Trefferwurf gegen die Trägerin, ob er trifft oder nicht, sonst mit der Dauer", () => {
  const spiel = miniSpiel(KARTE, { effekte: { ...EFFEKTE, stich: { schritte: [{ baustein: "schaden", menge: 1 }] } }, zustaende: ZUSTAENDE });
  const meldungen = meldungenMitschneiden(spiel);
  const angreiferin = wesen(spiel, 1, 1, "ninkasi", 100, { angriffe: [{ name: "stich", genauigkeit: 0, effekt: "stich", tags: ["nahkampf"] }] });
  const opfer = wesen(spiel, 2, 1, "feinde", 100);
  const fremde = wesen(spiel, 4, 1, "feinde", 100);
  zustandSetzen(spiel, opfer, "getaeuscht");
  nahkampf(spiel, angreiferin, fremde);
  assert.ok(hatZustand(opfer, "getaeuscht"), "ein Angriff gegen eine andere zählt nicht");
  nahkampf(spiel, angreiferin, opfer);
  vorgangAbschliessen(spiel);
  assert.equal(opfer.werte.lp.aktuell, 100, "Genauigkeit 0 verfehlt");
  assert.ok(!hatZustand(opfer, "getaeuscht"), "auch ein Fehlschlag verbraucht ihn");
  assert.equal(meldungen.find((meldung) => meldung.art === "zustand_endet").grund, "verbraucht");
  zustandSetzen(spiel, opfer, "getaeuscht");
  weltLaufenLassen(spiel, 1000);
  assert.ok(!hatZustand(opfer, "getaeuscht"), "ohne Angriff endet er mit der Dauer");
});

test("dauer.zustand: Modifikatoren mit dem Tag des Zustands kürzen ihn, vor der Kontrolle; unbegrenzt bleibt unbegrenzt", () => {
  const spiel = spielBauen();
  const opfer = wesen(spiel, 2, 1, "feinde", 100);
  modifikatorHinzufuegen(opfer, { ziel: "dauer.zustand", tag: "feuer", art: "prozent", betrag: -50, quelle: "test" });
  const dauerVon = (instanz) => instanz.ende - instanz.beginn;
  assert.equal(dauerVon(zustandSetzen(spiel, opfer, "brennend")), 200, "Grunddauer aus den Daten halbiert");
  assert.equal(dauerVon(zustandSetzen(spiel, opfer, "vergiftet")), 300, "ohne den Tag unverändert");
  assert.equal(zustandSetzen(spiel, opfer, "ewig_brennend").ende, null, "unbegrenzt bleibt unbegrenzt");
  assert.equal(dauerVon(zustandSetzen(spiel, opfer, "gelaehmt")), 200, "erste Kontrollwirkung voll, von der gekürzten Dauer");
  assert.equal(opfer.kontrolle.ende, spiel.zustand.zeit + 200, "die Kontrolle rechnet mit der gekürzten Dauer");
  const anderes = wesen(spiel, 3, 1, "feinde", 100);
  modifikatorHinzufuegen(anderes, { ziel: "dauer.zustand", tag: "feuer", art: "prozent", betrag: -100, quelle: "test" });
  assert.equal(dauerVon(zustandSetzen(spiel, anderes, "brennend", { dauer: 50 })), 1, "eine Dauer wird nie kürzer als 1");
  const betaeubt = wesen(spiel, 4, 1, "feinde", 100);
  modifikatorHinzufuegen(betaeubt, { ziel: "dauer.zustand", tag: "kontrolle", art: "prozent", betrag: -50, quelle: "test" });
  assert.equal(dauerVon(zustandSetzen(spiel, betaeubt, "gelaehmt", { dauer: 80, kontrolleGeprueft: true })), 80, "schon bemessene Dauer bleibt");
});

test("immunGegenZustaende: kein Zustand mit einem dieser Tags haftet, auch keine Kontrolle wird gezählt; andere schon", () => {
  const spiel = spielBauen();
  const automat = wesen(spiel, 2, 1, "feinde", 100, { immunGegenZustaende: ["blutung", "kontrolle"] });
  assert.equal(zustandSetzen(spiel, automat, "ausblutend"), null);
  assert.equal(zustandSetzen(spiel, automat, "gelaehmt"), null);
  assert.equal(automat.kontrolle, undefined, "die abnehmende Kontrolle zählt nichts mit");
  assert.ok(zustandSetzen(spiel, automat, "vergiftet"), "Zustände ohne diese Tags wirken wie sonst");
  assert.deepEqual(automat.zustaende.map((instanz) => instanz.name), ["vergiftet"]);
});

test("zustand_setzen: zustandsdauer_gesetzt der Quelle verlängert mit den Tags des Zustands, vor dem Krit und den Kürzungen des Ziels", () => {
  const spiel = miniSpiel(KARTE, {
    zustaende: { gepackt: { text: "z.gepackt", tags: ["griff"], dauer: 100 }, lahm: { text: "z.lahm", dauer: 100 }, ewig: { text: "z.ewig", tags: ["griff"] } },
    effekte: {
      packen: { schritte: [{ baustein: "zustand_setzen", zustand: "gepackt" }] },
      lahmen: { schritte: [{ baustein: "zustand_setzen", zustand: "lahm" }] },
      ewig_machen: { schritte: [{ baustein: "zustand_setzen", zustand: "ewig" }] },
    },
  });
  const ringerin = wesen(spiel, 1, 1, "hefen", 50);
  const opfer = wesen(spiel, 2, 1, "bakterien", 50);
  modifikatorHinzufuegen(ringerin, { ziel: "zustandsdauer_gesetzt", tag: "griff", art: "prozent", betrag: 100, quelle: "test" });
  modifikatorHinzufuegen(ringerin, { ziel: "zustandsdauer_bei_krit", art: "prozent", betrag: 50, quelle: "test" });
  modifikatorHinzufuegen(opfer, { ziel: "dauer.zustand", art: "prozent", betrag: -50, quelle: "test" });
  const restdauer = (effekt, name, kontext = {}) => {
    delete opfer.zustaende;
    effektAnwenden(spiel, effekt, { quelleId: ringerin.id, zielId: opfer.id, ...kontext });
    const instanz = opfer.zustaende.find((zustand) => zustand.name === name);
    return instanz.ende === null ? null : instanz.ende - spiel.zustand.zeit;
  };
  assert.equal(restdauer("packen", "gepackt"), 100, "doppelt so lang, dann halbiert das Ziel");
  assert.equal(restdauer("packen", "gepackt", { kritisch: true }), 150, "der Krit kommt darauf");
  assert.equal(restdauer("lahmen", "lahm"), 50, "ohne den Tag am Zustand nichts, auch nicht über die Tags des Effekts");
  assert.equal(restdauer("lahmen", "lahm", { tags: ["griff"] }), 50);
  assert.equal(restdauer("ewig_machen", "ewig"), null, "unbegrenzt bleibt unbegrenzt");
});

test("zustand_setzen: ein kritischer Treffer verlängert die Dauer nach zustandsdauer_bei_krit der Quelle, mit den Tags des Effekts", () => {
  const spiel = miniSpiel(KARTE, {
    zustaende: { lahm: { text: "z.lahm", dauer: 100 }, ewig: { text: "z.ewig" } },
    effekte: { lahmen: { schritte: [{ baustein: "zustand_setzen", zustand: "lahm" }] }, ewig_machen: { schritte: [{ baustein: "zustand_setzen", zustand: "ewig" }] } },
  });
  const hexe = wesen(spiel, 1, 1, "hefen", 50);
  const opfer = wesen(spiel, 2, 1, "bakterien", 50);
  modifikatorHinzufuegen(hexe, { ziel: "zustandsdauer_bei_krit", tag: "magie", art: "prozent", betrag: 100, quelle: "test" });
  modifikatorHinzufuegen(opfer, { ziel: "dauer.zustand", art: "prozent", betrag: -50, quelle: "test" });
  const restdauer = (kontext, effekt = "lahmen", name = "lahm") => {
    delete opfer.zustaende;
    effektAnwenden(spiel, effekt, { quelleId: hexe.id, zielId: opfer.id, ...kontext });
    const instanz = opfer.zustaende.find((zustand) => zustand.name === name);
    return instanz.ende === null ? null : instanz.ende - spiel.zustand.zeit;
  };
  assert.equal(restdauer({ tags: ["magie"] }), 50, "ohne Krit nur die Kürzung des Ziels");
  assert.equal(restdauer({ tags: ["magie"], kritisch: true }), 100, "Krit: doppelt so lang, danach halbiert das Ziel");
  assert.equal(restdauer({ tags: ["nahkampf"], kritisch: true }), 50, "ohne den Tag des Modifikators keine Verlängerung");
  assert.equal(restdauer({ tags: ["magie"], kritisch: true }, "ewig_machen", "ewig"), null, "unbegrenzt bleibt unbegrenzt");
});
