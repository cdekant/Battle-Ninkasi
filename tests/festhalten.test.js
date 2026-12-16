// Festhalten (siehe docs/Wirkungen.md, Kontrolle): die Fähigkeit festhalten mit den echten Daten, nur mit freien
// Händen, eines auf einmal, Loslassen über den Abstand beim Setzen und beim Anlegen einer Waffe, Losreißen mit einem Schritt;
// die Griffe gegen ein festgehaltenes Ziel: Würgen (wächst je Welttick, hält nur mit dem Griff) und Schulterwurf
import { test } from "node:test";
import assert from "node:assert/strict";
import { rohdaten, texteDe } from "../src/inhalt.js";
import { datenLaden, befehlGeben } from "../src/kern/spiel.js";
import { miniSpiel, wesen, spielerinSetzen, allesSichtbar, gegenstandTragen, meldungenMitschneiden, weltLaufenLassen } from "./hilfen.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { effektAnwenden } from "../src/kern/effekte.js";
import { versetzen } from "../src/systeme/bewegung.js";
import { hatZustand } from "../src/systeme/zustaende.js";
import { losreissChance } from "../src/systeme/festhalten.js";
import { taktikbefehl } from "../src/ki/taktik.js";

const KARTE = ["#######", "#.....#", "#.....#", "#.....#", "#######"];
const FAUST = { name: "faust", genauigkeit: 80, effekt: "faustschlag", kosten: 50, tags: ["nahkampf", "waffenlos"] };
const DOLCH = { typ: "dolch", text: "g.dolch", gewicht: 500, ausruestung: { platz: "hand", angriffe: [{ name: "stich", genauigkeit: 80, effekt: "faustschlag", tags: ["nahkampf"] }] } };

const DATEN = datenLaden(rohdaten, { texte: texteDe });

function aufstellen({ x = 2, lp = 50 } = {}) {
  const daten = DATEN;
  const spiel = miniSpiel(KARTE, { effekte: daten.effekte, zustaende: daten.zustaende, faehigkeiten: daten.faehigkeiten });
  const ninkasi = spielerinSetzen(spiel, x, 2);
  Object.assign(ninkasi, { angriffe: [FAUST], faehigkeiten: ["festhalten", "wuergen", "schulterwurf"], plaetze: { hand: 2 }, inventar: [] });
  // trifft sicher, damit der Griff nicht vom Wurf abhängt
  ninkasi.modifikatoren = [{ ziel: "genauigkeit", art: "plus", betrag: 1000 }];
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  allesSichtbar(spiel);
  const erstes = wesen(spiel, x + 1, 2, "feinde", lp);
  const zweites = wesen(spiel, x - 1, 2, "feinde", lp);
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

const wuergen = (spiel, ziel) => befehlGeben(spiel, { art: "faehigkeit", faehigkeit: "wuergen", ziel: { id: ziel.id } });
const schulterwurf = (spiel, ziel) => befehlGeben(spiel, { art: "faehigkeit", faehigkeit: "schulterwurf", ziel: { id: ziel.id } });
const gewuergtAn = (traegerin) => traegerin.zustaende?.find((instanz) => instanz.name === "gewuergt");

// Lässt einen Welttick laufen und gibt den Schaden daran zurück
function welttick(spiel, ziel) {
  const vorher = ziel.werte.lp.aktuell;
  weltLaufenLassen(spiel, spiel.zustand.zeit + 100);
  return vorher - ziel.werte.lp.aktuell;
}

test("Würgen: nur gegen ein Ziel, das Ninkasi selbst festhält, und nicht doppelt", () => {
  const { spiel, ninkasi, erstes, zweites } = aufstellen();
  assert.deepEqual(wuergen(spiel, erstes), { ok: false, grund: "nicht_festgehalten" });
  effektAnwenden(spiel, "festhalten_treffer", { quelleId: zweites.id, urheberId: zweites.id, zielId: erstes.id, kettentiefe: 0 });
  assert.deepEqual(wuergen(spiel, erstes), { ok: false, grund: "nicht_festgehalten" }, "ein anderes Wesen hält es");
  assert.equal(festhalten(spiel, erstes).ok, true);
  assert.equal(wuergen(spiel, erstes).ok, true);
  assert.equal(gewuergtAn(erstes).stapel, 1);
  ninkasi.abklingendBis = {};
  assert.deepEqual(wuergen(spiel, erstes), { ok: false, grund: "wirkt_schon" });
});

test("Würgen: je Welttick 2 Schaden je Stapel an der Rüstung vorbei, danach ein Stapel mehr bis 5", () => {
  const { spiel, ninkasi, erstes } = aufstellen({ lp: 1000 });
  const gewuergt = spiel.daten.zustaende.gewuergt;
  erstes.kampfwerte = { ...erstes.kampfwerte, ruestung: 5 };
  // der Griff hält lange genug für alle Stapel (Ringen, Geselle, wirkt so über zustandsdauer_gesetzt)
  ninkasi.modifikatoren.push({ ziel: "zustandsdauer_gesetzt", tag: "festhalten", art: "prozent", betrag: 1000 });
  assert.equal(festhalten(spiel, erstes).ok, true);
  assert.equal(wuergen(spiel, erstes).ok, true);
  const schaeden = Array.from({ length: gewuergt.hoechstStapel + 2 }, () => welttick(spiel, erstes));
  assert.deepEqual(schaeden, [2, 4, 6, 8, 10, 10, 10]);
  assert.equal(gewuergtAn(erstes).stapel, gewuergt.hoechstStapel);
});

test("Würgen: hoechststapel und zweiterStapel der Quelle mit den Tags des Zustands", () => {
  const { spiel, ninkasi, erstes } = aufstellen({ lp: 1000 });
  ninkasi.modifikatoren.push(
    { ziel: "zustandsdauer_gesetzt", tag: "festhalten", art: "prozent", betrag: 1000 },
    { ziel: "hoechststapel", tag: "wuergen", art: "plus", betrag: 2 },
    { ziel: "zweiterStapel", tag: "wuergen", art: "plus", betrag: 100 },
  );
  assert.equal(festhalten(spiel, erstes).ok, true);
  assert.equal(wuergen(spiel, erstes).ok, true);
  const schaeden = Array.from({ length: 5 }, () => welttick(spiel, erstes));
  assert.deepEqual(schaeden, [2, 6, 10, 14, 14], "zwei Stapel je Welttick, bis 7 statt 5");
});

test("Würgen: Ohnmacht einmal beim Stapel 5, so lange, wie ohnmacht der Quelle sagt; ohne den Modifikator nie", () => {
  const ohnmachtenBei = (dauer) => {
    const { spiel, ninkasi, erstes } = aufstellen({ lp: 1000 });
    ninkasi.modifikatoren.push({ ziel: "zustandsdauer_gesetzt", tag: "festhalten", art: "prozent", betrag: 1000 });
    if (dauer) ninkasi.modifikatoren.push({ ziel: "ohnmacht", tag: "wuergen", art: "plus", betrag: dauer });
    assert.equal(festhalten(spiel, erstes).ok, true);
    assert.equal(wuergen(spiel, erstes).ok, true);
    const meldungen = meldungenMitschneiden(spiel);
    const ohnmachten = [];
    const anzahl = () => meldungen.filter((meldung) => meldung.art === "zustand_beginnt" && meldung.zustand === "ohnmaechtig").length;
    for (let i = 0; i < 8; i++) {
      const vorher = anzahl();
      welttick(spiel, erstes);
      if (anzahl() > vorher) ohnmachten.push(gewuergtAn(erstes).stapel);
    }
    return ohnmachten;
  };
  assert.deepEqual(ohnmachtenBei(0), [], "ohne ohnmacht der Quelle nie");
  assert.deepEqual(ohnmachtenBei(300), [5], "einmal, beim Stapel 5");
});

test("Würgen: die Schwelle beiStapel gilt unverändert, auch wenn hoechststapel die Obergrenze hebt", () => {
  const { spiel, ninkasi, erstes } = aufstellen({ lp: 1000 });
  ninkasi.modifikatoren.push(
    { ziel: "zustandsdauer_gesetzt", tag: "festhalten", art: "prozent", betrag: 1000 },
    { ziel: "hoechststapel", tag: "wuergen", art: "plus", betrag: 5 },
    { ziel: "ohnmacht", tag: "wuergen", art: "plus", betrag: 300 },
  );
  assert.equal(festhalten(spiel, erstes).ok, true);
  assert.equal(wuergen(spiel, erstes).ok, true);
  for (let i = 0; i < 4; i++) welttick(spiel, erstes);
  assert.equal(gewuergtAn(erstes).stapel, 5);
  assert.ok(hatZustand(erstes, "ohnmaechtig"), "ohnmächtig mit Stapel 5, obwohl bis 10 möglich");
});

test("Würgen: endet mit dem Festhalten, mit demselben Grund", () => {
  const { spiel, ninkasi, erstes } = aufstellen({ lp: 1000 });
  assert.equal(festhalten(spiel, erstes).ok, true);
  assert.equal(wuergen(spiel, erstes).ok, true);
  const meldungen = meldungenMitschneiden(spiel);
  versetzen(spiel, ninkasi, { x: 1, y: 3 }, "schritt");
  assert.ok(!hatZustand(erstes, "gewuergt"));
  assert.deepEqual(meldungen.filter((meldung) => meldung.art === "zustand_endet").map((meldung) => [meldung.zustand, meldung.grund]), [["festgehalten", "abstand"], ["gewuergt", "abstand"]]);
  assert.equal(welttick(spiel, erstes), 0);
});

test("Würgen: ohne den Griff derselben Quelle wird niemand gewürgt", () => {
  const { spiel, ninkasi, erstes } = aufstellen();
  effektAnwenden(spiel, "wuergen_griff", { quelleId: ninkasi.id, urheberId: ninkasi.id, zielId: erstes.id, kettentiefe: 0 });
  assert.ok(!hatZustand(erstes, "gewuergt"));
});

test("Schulterwurf: lässt los, wirft ein Feld weg und um, beendet das Würgen; an der Wand Aufprall", () => {
  const { spiel, ninkasi, erstes } = aufstellen({ lp: 1000 });
  assert.deepEqual(schulterwurf(spiel, erstes), { ok: false, grund: "nicht_festgehalten" });
  assert.equal(festhalten(spiel, erstes).ok, true);
  assert.equal(wuergen(spiel, erstes).ok, true);
  const meldungen = meldungenMitschneiden(spiel);
  assert.equal(schulterwurf(spiel, erstes).ok, true);
  assert.ok(!hatZustand(erstes, "festgehalten") && !hatZustand(erstes, "gewuergt"));
  assert.ok(meldungen.some((meldung) => meldung.art === "zustand_beginnt" && meldung.zustand === "umgeworfen"), "umgeworfen bis zu seinem nächsten Zug");
  assert.deepEqual(erstes.position, { x: 4, y: 2 });
  assert.equal(meldungen.find((meldung) => meldung.art === "gestossen").aufprall, null);

  const anDerWand = aufstellen({ x: 4, lp: 1000 });
  assert.equal(festhalten(anDerWand.spiel, anDerWand.erstes).ok, true);
  const anDerWandMeldungen = meldungenMitschneiden(anDerWand.spiel);
  assert.equal(schulterwurf(anDerWand.spiel, anDerWand.erstes).ok, true);
  assert.deepEqual(anDerWand.erstes.position, { x: 5, y: 2 });
  assert.ok(anDerWandMeldungen.find((meldung) => meldung.art === "gestossen").aufprall, "die Wand hält auf");
});

test("Taktik ringen: hält daneben fest, würgt dann, und schlägt zu, solange beides abklingt", () => {
  const { spiel, erstes, zweites } = aufstellen({ lp: 1000 });
  versetzen(spiel, zweites, { x: 5, y: 3 }, "schritt");
  const taktik = DATEN.taktiken.ringen;
  assert.equal(taktikbefehl(spiel, taktik).faehigkeit, "festhalten");
  assert.equal(festhalten(spiel, erstes).ok, true);
  assert.equal(taktikbefehl(spiel, taktik).faehigkeit, "wuergen");
  assert.equal(wuergen(spiel, erstes).ok, true);
  assert.deepEqual(taktikbefehl(spiel, taktik), { art: "bewegen", dx: 1, dy: 0, angreifen: true }, "die Hände bleiben frei für die Faust");
});
