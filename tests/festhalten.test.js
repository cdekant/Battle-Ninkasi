// Festhalten (siehe docs/Wirkungen.md, Kontrolle): die Fähigkeit festhalten mit den echten Daten, nur mit freien
// Händen, eines auf einmal, Loslassen über den Abstand beim Setzen und beim Anlegen einer Waffe, Losreißen mit einem Schritt
import { test } from "node:test";
import assert from "node:assert/strict";
import { rohdaten, texteDe } from "../src/inhalt.js";
import { datenLaden, befehlGeben } from "../src/kern/spiel.js";
import { miniSpiel, wesen, spielerinSetzen, allesSichtbar, gegenstandTragen, meldungenMitschneiden } from "./hilfen.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { effektAnwenden } from "../src/kern/effekte.js";
import { versetzen } from "../src/systeme/bewegung.js";
import { hatZustand } from "../src/systeme/zustaende.js";
import { losreissChance } from "../src/systeme/festhalten.js";

const KARTE = ["#######", "#.....#", "#.....#", "#.....#", "#######"];
const FAUST = { name: "faust", genauigkeit: 80, effekt: "faustschlag", kosten: 50, tags: ["nahkampf", "waffenlos"] };
const DOLCH = { typ: "dolch", text: "g.dolch", gewicht: 500, ausruestung: { platz: "hand", angriffe: [{ name: "stich", genauigkeit: 80, effekt: "faustschlag", tags: ["nahkampf"] }] } };

function aufstellen() {
  const daten = datenLaden(rohdaten, { texte: texteDe });
  const spiel = miniSpiel(KARTE, { effekte: daten.effekte, zustaende: daten.zustaende, faehigkeiten: daten.faehigkeiten });
  const ninkasi = spielerinSetzen(spiel, 2, 2);
  Object.assign(ninkasi, { angriffe: [FAUST], faehigkeiten: ["festhalten"], plaetze: { hand: 2 }, inventar: [] });
  // trifft sicher, damit der Griff nicht vom Wurf abhängt
  ninkasi.modifikatoren = [{ ziel: "genauigkeit", art: "plus", betrag: 1000 }];
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  allesSichtbar(spiel);
  const erstes = wesen(spiel, 3, 2, "feinde", 50);
  const zweites = wesen(spiel, 1, 2, "feinde", 50);
  return { spiel, ninkasi, erstes, zweites };
}

const festhalten = (spiel, ziel) => befehlGeben(spiel, { art: "faehigkeit", faehigkeit: "festhalten", ziel: { id: ziel.id } });
const instanzAn = (traegerin) => traegerin.zustaende?.find((instanz) => instanz.name === "festgehalten");

test("Festhalten: hält ein Wesen daneben fest, solange Ninkasi daneben bleibt; ein Schritt weg lässt los", () => {
  const { spiel, ninkasi, erstes } = aufstellen();
  assert.equal(festhalten(spiel, erstes).ok, true);
  assert.ok(hatZustand(erstes, "festgehalten"));
  assert.equal(instanzAn(erstes).quelleId, ninkasi.id);
  assert.equal(instanzAn(erstes).abstandHoechstens, 1, "von daneben gegriffen");
  versetzen(spiel, ninkasi, { x: 1, y: 3 }, "schritt");
  assert.ok(!hatZustand(erstes, "festgehalten"), "zwei Felder weg lässt sie los, nicht erst bei drei");
});

test("Festhalten: nur mit freien Händen; eine Waffe anlegen lässt los", () => {
  const { spiel, ninkasi, erstes } = aufstellen();
  const dolch = gegenstandTragen(spiel, ninkasi, structuredClone(DOLCH));
  ninkasi.ausgeruestet = [dolch.id];
  assert.deepEqual(festhalten(spiel, erstes), { ok: false, grund: "voraussetzung" });
  ninkasi.ausgeruestet = [];
  assert.equal(festhalten(spiel, erstes).ok, true);
  const meldungen = meldungenMitschneiden(spiel);
  assert.equal(befehlGeben(spiel, { art: "anlegen", gegenstandId: dolch.id }).ok, true);
  assert.ok(!hatZustand(erstes, "festgehalten"));
  assert.equal(meldungen.find((meldung) => meldung.art === "zustand_endet").grund, "losgelassen");
});

test("Festhalten: eines auf einmal, ein neuer Griff lässt den alten los", () => {
  const { spiel, ninkasi, erstes, zweites } = aufstellen();
  assert.equal(festhalten(spiel, erstes).ok, true);
  ninkasi.abklingendBis = {};
  assert.equal(festhalten(spiel, zweites).ok, true);
  assert.ok(hatZustand(zweites, "festgehalten"));
  assert.ok(!hatZustand(erstes, "festgehalten"));
});

test("Losreißen: ein Schritt der Gehaltenen ist ein Versuch mit Chance, ohne den Schritt selbst; misslungen bleibt sie gehalten", () => {
  const { spiel, ninkasi, erstes } = aufstellen();
  effektAnwenden(spiel, "festhalten_treffer", { quelleId: erstes.id, urheberId: erstes.id, zielId: ninkasi.id, kettentiefe: 0 });
  assert.equal(losreissChance(spiel, ninkasi), spiel.daten.regeln.kampf.losreissen);
  const meldungen = meldungenMitschneiden(spiel);
  ninkasi.modifikatoren.push({ ziel: "losreissen", art: "plus", betrag: -100 });
  assert.equal(losreissChance(spiel, ninkasi), 0, "nie unter 0");
  assert.equal(befehlGeben(spiel, { art: "bewegen", dx: 0, dy: 1 }).ok, true);
  const eintrag = spiel.zustand.warteschlange.find((kandidat) => kandidat.akteurId === ninkasi.id);
  assert.ok(eintrag.zeit > 0, "der Versuch kostet Zeit");
  assert.ok(hatZustand(ninkasi, "festgehalten"));
  assert.deepEqual(ninkasi.position, { x: 2, y: 2 });
  assert.ok(meldungen.some((meldung) => meldung.art === "losreissen_misslungen"));
  ninkasi.modifikatoren.pop();
  ninkasi.modifikatoren.push({ ziel: "losreissen", art: "plus", betrag: 100 });
  assert.equal(losreissChance(spiel, ninkasi), 100, "nie über 100");
  assert.equal(befehlGeben(spiel, { art: "bewegen", dx: 0, dy: 1 }).ok, true);
  assert.ok(!hatZustand(ninkasi, "festgehalten"));
  assert.deepEqual(ninkasi.position, { x: 2, y: 2 }, "losgerissen, aber noch nicht weiter");
  assert.equal(meldungen.filter((meldung) => meldung.art === "zustand_endet").at(-1).grund, "losgerissen");
});

test("Losreißen: ein Wesen, das sich von sich aus nicht bewegt, bleibt unbeweglich", () => {
  const { spiel, ninkasi, erstes } = aufstellen();
  ninkasi.bewegung = "unbeweglich";
  effektAnwenden(spiel, "festhalten_treffer", { quelleId: erstes.id, urheberId: erstes.id, zielId: ninkasi.id, kettentiefe: 0 });
  assert.deepEqual(befehlGeben(spiel, { art: "bewegen", dx: 0, dy: 1 }), { ok: false, grund: "unbeweglich" });
});
