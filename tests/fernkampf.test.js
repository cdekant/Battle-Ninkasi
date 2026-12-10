// Fernkampf (src/systeme/fernkampf.js) und die Änderungen am Werfen (src/systeme/werfen.js): Schuss aus dem Gepäck und
// aus dem Magazin, Nachladen, Auffüllen über die Zeit, Salve, Strahl wie ein Geschoss, Wirkung der Munition, Lärm, Tempo nach den Tags des Schusses, Reichweite nach
// Gewicht, Streuung, Abzug nach Entfernung, Weiterflug und Durchschuss (src/systeme/flug.js), KI-Handlungen, Fernangriff der Eingabe,
// Vorschau und Datenprüfung.
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { miniSpiel, wesen, spielerinSetzen, meldungenMitschneiden, allesSichtbar, gegenstandTragen, hakenFuerTest } from "./hilfen.js";
import { befehlGeben } from "../src/kern/spiel.js";
import { rohdaten } from "../src/inhalt.js";
import { vorbereiten } from "../src/kern/daten.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { holen } from "../src/kern/register.js";
import { modifikatorHinzufuegen } from "../src/kern/werte.js";
import { ausDatenErzeugen, grundkostenVon, positionSetzen } from "../src/kern/zustand.js";
import { magazinStand, munitionsvorrat, fernwaffeVon } from "../src/systeme/fernkampf.js";
import { wurfReichweite, streufelder, wurfbahn } from "../src/systeme/werfen.js";
import { lastVon } from "../src/systeme/inventar.js";
import { zielvorschau } from "../src/systeme/vorschau.js";
import { entfernungsabzug } from "../src/systeme/flug.js";
import { entfernung, inReichweite } from "../src/welt/geometrie.js";
import { fernangriffAuswahl } from "../src/eingabe/fernangriff.js";
import { zielmodusBeginnen } from "../src/eingabe/zielmodus.js";
import { handlungWaehlen } from "../src/ki/handlungen.js";

const RAUM = [
  "##############",
  "#............#",
  "#............#",
  "#............#",
  "##############",
];

const EFFEKTE = {
  treffer: { schritte: [{ baustein: "schaden", art: "schnitt", menge: 5 }] },
  glut: { schritte: [{ baustein: "schaden", art: "feuer", menge: 2 }] },
  splitter: { schritte: [{ baustein: "schaden", art: "schnitt", menge: 3 }] },
};

const schuss = (zusatz = {}) => ({ name: "schuss", genauigkeit: 100000, effekt: "treffer", reichweite: 8, tags: ["fernkampf", "spann"], ...zusatz });
const GEGENSTAENDE = {
  bogen: { text: "g.bogen", aufhebbar: true, gewicht: 800, ausruestung: { platz: "hand", schuss: schuss({ sorte: "pfeil", kosten: 150 }) } },
  pistole: { text: "g.pistole", aufhebbar: true, gewicht: 1000, ausruestung: { platz: "hand", schuss: schuss({ sorte: "kugel", kosten: 70, laerm: 15, magazin: { fasst: 3, nachladen: 200 }, tags: ["fernkampf", "feuer"] }) } },
  salve: { text: "g.salve", aufhebbar: true, ausruestung: { platz: "hand", schuss: schuss({ sorte: "kugel", schuesse: 2, magazin: { fasst: 3 } }) } },
  druck: { text: "g.druck", aufhebbar: true, ausruestung: { platz: "hand", schuss: schuss({ magazin: { fasst: 2, auffuellen: { je: 300 } } }) } },
  laser: { text: "g.laser", aufhebbar: true, ausruestung: { platz: "hand", schuss: schuss({ sorte: "zelle", magazin: { fasst: 5 } }) } },
  pfeil: { text: "g.pfeil", aufhebbar: true, stapelbar: true, gewicht: 30, geschoss: { sorte: "pfeil", bruchchance: 0 } },
  brandpfeil: { text: "g.brandpfeil", aufhebbar: true, stapelbar: true, gewicht: 40, geschoss: { sorte: "pfeil", effekt: "glut", bruchchance: 100 } },
  kugel: { text: "g.kugel", aufhebbar: true, stapelbar: true, gewicht: 20, geschoss: { sorte: "kugel", bruchchance: 100 } },
  panzerpfeil: { text: "g.panzerpfeil", aufhebbar: true, stapelbar: true, gewicht: 40, geschoss: { sorte: "pfeil", bruchchance: 0, durchschuss: 1 } },
  silberkugel: { text: "g.silberkugel", aufhebbar: true, stapelbar: true, gewicht: 25, geschoss: { sorte: "kugel", bruchchance: 100, genauigkeit: 5 } },
  zelle: { text: "g.zelle", aufhebbar: true, stapelbar: true, gewicht: 200, geschoss: { sorte: "zelle", bruchchance: 100 } },
};

function spielBauen(regeln = {}) {
  const spiel = miniSpiel(RAUM, { effekte: EFFEKTE, gegenstaende: GEGENSTAENDE, regeln });
  const ninkasi = spielerinSetzen(spiel, 1, 2);
  ninkasi.inventar = [];
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  allesSichtbar(spiel);
  return { spiel, ninkasi, meldungen: meldungenMitschneiden(spiel) };
}

// Ein Gegenstand aus den Testdaten im Gepäck, mit anzahl als Stapel
function tragen(spiel, ninkasi, typ, anzahl = 1) {
  return gegenstandTragen(spiel, ninkasi, { typ, ...structuredClone(GEGENSTAENDE[typ]), ...(anzahl > 1 && { anzahl }) });
}

// Eine Waffe aus den Testdaten, angelegt
function anlegen(spiel, ninkasi, typ) {
  const waffe = tragen(spiel, ninkasi, typ);
  ninkasi.ausgeruestet = [...(ninkasi.ausgeruestet || []), waffe.id];
  return waffe;
}

const schiessen = (spiel, ziel, zusatz = {}) => befehlGeben(spiel, { art: "schiessen", ziel, ...zusatz });

test("Schuss ohne Magazin: nimmt ein Stück aus dem Gepäck, trifft, landet unter dem Ziel, kostet die Zeit der Waffe", () => {
  const { spiel, ninkasi, meldungen } = spielBauen();
  anlegen(spiel, ninkasi, "bogen");
  const pfeile = tragen(spiel, ninkasi, "pfeil", 3);
  const ziel = wesen(spiel, 5, 2, "feinde", 20);
  const ergebnis = schiessen(spiel, { id: ziel.id });
  assert.equal(ergebnis.ok, true);
  assert.equal(ziel.werte.lp.aktuell, 15);
  assert.equal(pfeile.anzahl, 2);
  const gelandet = meldungen.find((meldung) => meldung.art === "gelandet");
  assert.deepEqual(spiel.zustand.entitaeten[gelandet.was.id].position, { x: 5, y: 2 });
  assert.ok(meldungen.some((meldung) => meldung.art === "geschossen"));
  assert.equal(ninkasi.letzteAktion, "schiessen");
  assert.equal(spiel.zustand.warteschlange.find((eintrag) => eintrag.akteurId === ninkasi.id).zeit, 150, "kosten der Waffe");
  // ohne Munition und ohne Fernwaffe
  pfeile.anzahl = 1;
  ninkasi.inventar = ninkasi.inventar.filter((id) => id !== pfeile.id);
  assert.equal(holen("befehle", "schiessen").pruefen(spiel, ninkasi, { art: "schiessen", ziel: { id: ziel.id } }), "keine_munition");
  ninkasi.ausgeruestet = [];
  assert.equal(holen("befehle", "schiessen").pruefen(spiel, ninkasi, { art: "schiessen", ziel: { id: ziel.id } }), "keine_fernwaffe");
});

test("Munition mit eigener Wirkung und Bruch: der Brandpfeil wirkt zusätzlich und ist danach verbraucht; gewählt über munitionId", () => {
  const { spiel, ninkasi, meldungen } = spielBauen();
  anlegen(spiel, ninkasi, "bogen");
  tragen(spiel, ninkasi, "pfeil", 2);
  const brand = tragen(spiel, ninkasi, "brandpfeil", 2);
  const ziel = wesen(spiel, 5, 2, "feinde", 20);
  assert.equal(schiessen(spiel, { id: ziel.id }, { munitionId: brand.id }).ok, true);
  assert.equal(ziel.werte.lp.aktuell, 13, "5 vom Bogen und 2 Glut");
  assert.equal(brand.anzahl, 1);
  assert.ok(!meldungen.some((meldung) => meldung.art === "gelandet" || meldung.art === "zerbrochen"), "verbraucht ohne Meldung");
});

test("Magazin: leer schießt nicht, Nachladen füllt das ganze Magazin aus mehreren Stapeln, Gewicht, Kosten, Wechsel der Art", () => {
  const { spiel, ninkasi } = spielBauen();
  const pistole = anlegen(spiel, ninkasi, "pistole");
  const ziel = wesen(spiel, 5, 2, "feinde", 50);
  assert.equal(schiessen(spiel, { id: ziel.id }).grund, "leer");
  assert.equal(befehlGeben(spiel, { art: "nachladen" }).grund, "keine_munition");
  const erste = tragen(spiel, ninkasi, "kugel", 2);
  const zweite = tragen(spiel, ninkasi, "kugel", 2);
  zweite.verdirbtUm = 1; // ein eigener Stapel derselben Art
  const lastVorher = lastVon(spiel, ninkasi);
  assert.equal(befehlGeben(spiel, { art: "nachladen" }).ok, true);
  assert.deepEqual(pistole.geladen, { typ: "kugel", anzahl: 3, gewichtJe: 20 });
  assert.equal(spiel.zustand.entitaeten[erste.id], undefined, "der erste Stapel ist aufgebraucht");
  assert.equal(zweite.anzahl, 1);
  assert.equal(lastVon(spiel, ninkasi), lastVorher, "die Munition wiegt im Magazin weiter");
  assert.equal(spiel.zustand.warteschlange.find((eintrag) => eintrag.akteurId === ninkasi.id).zeit, 200, "nachladen kostet die Zeit des Magazins");
  assert.equal(befehlGeben(spiel, { art: "nachladen" }).grund, "schon_geladen");
  assert.equal(schiessen(spiel, { id: ziel.id }).ok, true);
  assert.equal(magazinStand(spiel, pistole), 2);
  assert.deepEqual(munitionsvorrat(spiel, ninkasi, pistole), { geladen: 2, fasst: 3, imGepaeck: 1, typ: "kugel" });
  // eine andere Art: der Rest kommt zurück ins Gepäck
  const silber = tragen(spiel, ninkasi, "silberkugel", 5);
  assert.equal(befehlGeben(spiel, { art: "nachladen", munitionId: silber.id }).ok, true);
  assert.deepEqual([pistole.geladen.typ, pistole.geladen.anzahl, silber.anzahl], ["silberkugel", 3, 2]);
  const kugelnImGepaeck = ninkasi.inventar.map((id) => spiel.zustand.entitaeten[id]).filter((gegenstand) => gegenstand.typ === "kugel");
  assert.equal(kugelnImGepaeck.reduce((summe, gegenstand) => summe + (gegenstand.anzahl ?? 1), 0), 3, "1 im Gepäck und 2 aus dem Magazin");
  // Lärm: laut am Abschuss, Wesen in der Nähe wachen auf
  assert.equal(holen("befehle", "nachladen").pruefen(spiel, ninkasi, { art: "nachladen", waffeId: 999 }), "keine_fernwaffe");
});

test("Tempo nach den Tags des Schusses: Modifikatoren auf kosten.schiessen und kosten.nachladen wirken nur mit ihrer Gattung", () => {
  const { spiel, ninkasi } = spielBauen();
  anlegen(spiel, ninkasi, "bogen");
  tragen(spiel, ninkasi, "pfeil", 3);
  const ziel = wesen(spiel, 5, 2, "feinde", 50);
  modifikatorHinzufuegen(ninkasi, { ziel: "kosten.schiessen", tag: "spann", art: "prozent", betrag: -20, quelle: "test" });
  modifikatorHinzufuegen(ninkasi, { ziel: "kosten.schiessen", tag: "feuer", art: "prozent", betrag: -50, quelle: "test" });
  modifikatorHinzufuegen(ninkasi, { ziel: "kosten.nachladen", tag: "feuer", art: "prozent", betrag: -50, quelle: "test" });
  const zeitVon = () => spiel.zustand.warteschlange.find((eintrag) => eintrag.akteurId === ninkasi.id).zeit;
  assert.equal(schiessen(spiel, { id: ziel.id }).ok, true);
  assert.equal(zeitVon(), 120, "Bogen 150 mal 0,8, der Modifikator für feuer zählt nicht");
  ninkasi.ausgeruestet = [];
  anlegen(spiel, ninkasi, "pistole");
  tragen(spiel, ninkasi, "kugel", 3);
  const vorher = zeitVon();
  assert.equal(befehlGeben(spiel, { art: "nachladen" }).ok, true);
  assert.equal(zeitVon() - vorher, 100, "Nachladen 200 mal 0,5 mit dem Tag feuer");
});

test("Salve: jeder Schuss mit eigener Munition, sie endet mit dem leeren Magazin; Lärm am Abschuss nach der Waffe", () => {
  const { spiel, ninkasi, meldungen } = spielBauen();
  const salve = anlegen(spiel, ninkasi, "salve");
  salve.geladen = { typ: "kugel", anzahl: 3, gewichtJe: 20 };
  const ziel = wesen(spiel, 5, 2, "feinde", 50);
  assert.equal(schiessen(spiel, { id: ziel.id }).ok, true);
  assert.equal(ziel.werte.lp.aktuell, 40, "zwei Treffer");
  assert.equal(magazinStand(spiel, salve), 1);
  assert.equal(schiessen(spiel, { id: ziel.id }).ok, true);
  assert.equal(ziel.werte.lp.aktuell, 35, "nur noch ein Schuss im Magazin");
  assert.equal(salve.geladen, undefined);
  const laerm = meldungen.filter((meldung) => meldung.art === "laerm" && meldung.geraeusch === "schuss");
  assert.equal(laerm[0].lautstaerke, spiel.daten.regeln.wahrnehmung.laermSchuss, "ohne laerm an der Waffe die Vorgabe");
});

test("Strahl: trifft wie jeder Schuss nur das erste Wesen der Linie, die Zelle ist verbraucht", () => {
  const { spiel, ninkasi, meldungen } = spielBauen();
  const laser = anlegen(spiel, ninkasi, "laser");
  laser.geladen = { typ: "zelle", anzahl: 5, gewichtJe: 200 };
  const vorne = wesen(spiel, 3, 2, "feinde", 20), hinten = wesen(spiel, 6, 2, "feinde", 20);
  assert.equal(schiessen(spiel, { id: vorne.id }).ok, true);
  assert.deepEqual([vorne.werte.lp.aktuell, hinten.werte.lp.aktuell], [15, 20]);
  assert.ok(!meldungen.some((meldung) => meldung.art === "gelandet" || meldung.art === "zerbrochen"));
  const vorschau = zielvorschau(spiel, ninkasi, { zweck: "schiessen", waffeId: laser.id }, { id: vorne.id });
  assert.deepEqual(vorschau.betroffene.map(({ id }) => id), [vorne.id]);
  assert.ok(vorschau.weiterflug.length > 0, "ein Fehlschuss fliegt weiter");
});

test("Auffüllen über die Zeit: beginnt leer, ein Schuss je Abschnitt, höchstens fasst, nachladen geht nicht", () => {
  const { spiel, ninkasi } = spielBauen();
  const druck = anlegen(spiel, ninkasi, "druck");
  const ziel = wesen(spiel, 5, 2, "feinde", 50);
  assert.equal(magazinStand(spiel, druck), 0);
  assert.equal(befehlGeben(spiel, { art: "nachladen" }).grund, "nicht_nachladbar");
  spiel.zustand.zeit = 700;
  spiel.zustand.warteschlange.find((eintrag) => eintrag.akteurId === ninkasi.id).zeit = 700;
  assert.equal(magazinStand(spiel, druck), 2, "höchstens fasst");
  assert.equal(schiessen(spiel, { id: ziel.id }).ok, true);
  assert.equal(magazinStand(spiel, druck), 1);
  spiel.zustand.zeit = 1000;
  assert.equal(magazinStand(spiel, druck), 2, "das volle Magazin füllt ab dem Schuss nach");
});

test("Ausstattung mit geladen: ein Wesen aus Daten trägt ein volles Magazin; Fundstücke liegen leer", () => {
  const { spiel } = spielBauen();
  spiel.daten.wesen = { schuetzin: { fraktion: "feinde", plaetze: { hand: 2 }, werte: { lp: { grundwert: 10 } }, ausstattung: [{ typ: "pistole", angelegt: true, geladen: "kugel" }] } };
  const schuetzin = ausDatenErzeugen(spiel, "wesen", "schuetzin", { x: 8, y: 2 });
  const pistole = fernwaffeVon(spiel, schuetzin);
  assert.deepEqual(pistole.geladen, { typ: "kugel", anzahl: 3, gewichtJe: 20 });
  assert.equal(ausDatenErzeugen(spiel, "gegenstaende", "pistole", { x: 9, y: 2 }).geladen, undefined);
});

test("KI: schießt, wenn die Bahn die Beute trifft, und lädt nach, wenn das Magazin leer ist", () => {
  const { spiel, ninkasi } = spielBauen();
  spiel.daten.wesen = { schuetzin: { fraktion: "feinde", plaetze: { hand: 2 }, werte: { lp: { grundwert: 10 } }, ausstattung: [{ typ: "pistole", angelegt: true }, { typ: "kugel", anzahl: 6 }] } };
  const schuetzin = ausDatenErzeugen(spiel, "wesen", "schuetzin", { x: 8, y: 2 });
  const ki = { handlungen: [{ handlung: "schiessen", abstandAb: 2 }, { handlung: "nachladen", abstandAb: 2 }] };
  assert.deepEqual(handlungWaehlen(spiel, schuetzin, ki, ninkasi), { art: "nachladen", waffeId: fernwaffeVon(spiel, schuetzin).id });
  fernwaffeVon(spiel, schuetzin).geladen = { typ: "kugel", anzahl: 3, gewichtJe: 20 };
  assert.deepEqual(handlungWaehlen(spiel, schuetzin, ki, ninkasi), { art: "schiessen", waffeId: fernwaffeVon(spiel, schuetzin).id, ziel: { id: ninkasi.id } });
  // ein Verbündeter in der Bahn: kein Schuss
  wesen(spiel, 5, 2, "feinde", 10);
  assert.equal(handlungWaehlen(spiel, schuetzin, ki, ninkasi), null);
});

test("Werfen: Reichweite nach dem Gewicht und mit Modifikator, eigene Kosten der Wurfwaffe", () => {
  const { spiel, ninkasi } = spielBauen();
  const leicht = gegenstandTragen(spiel, ninkasi, { typ: "stein", text: "g.stein", gewicht: 100 });
  const schwer = gegenstandTragen(spiel, ninkasi, { typ: "fels", text: "g.fels", gewicht: 5000 });
  const genannt = gegenstandTragen(spiel, ninkasi, { typ: "messer", text: "g.messer", gewicht: 5000, wurf: { effekt: "splitter", genauigkeit: 100000, reichweite: 5, kosten: 70, bruchchance: 0 } });
  assert.deepEqual([wurfReichweite(spiel, ninkasi, leicht), wurfReichweite(spiel, ninkasi, schwer), wurfReichweite(spiel, ninkasi, genannt)], [8, 2, 5]);
  const ring = gegenstandTragen(spiel, ninkasi, { typ: "ring", text: "g.ring", ausruestung: { platz: "finger", modifikatoren: [{ ziel: "reichweite", art: "plus", betrag: 2 }] } });
  ninkasi.ausgeruestet = [ring.id];
  assert.equal(wurfReichweite(spiel, ninkasi, schwer), 4);
  const ziel = wesen(spiel, 4, 2, "feinde", 20);
  assert.equal(befehlGeben(spiel, { art: "werfen", gegenstandId: genannt.id, ziel: { id: ziel.id } }).ok, true);
  assert.equal(spiel.zustand.warteschlange.find((eintrag) => eintrag.akteurId === ninkasi.id).zeit, 70);
});

test("Tempo nach den Tags des Wurfs: Modifikatoren auf kosten.werfen wirken mit dem Tag wurf und den Tags des Gegenstands", () => {
  const { spiel, ninkasi } = spielBauen();
  const ziel = wesen(spiel, 4, 2, "feinde", 1000);
  modifikatorHinzufuegen(ninkasi, { ziel: "kosten.werfen", tag: "wurf", art: "prozent", betrag: -20, quelle: "test" });
  modifikatorHinzufuegen(ninkasi, { ziel: "kosten.werfen", tag: "trank", art: "prozent", betrag: -50, quelle: "test" });
  const zeitVon = () => spiel.zustand.warteschlange.find((eintrag) => eintrag.akteurId === ninkasi.id).zeit;
  const messer = gegenstandTragen(spiel, ninkasi, { typ: "messer", text: "g.messer", wurf: { effekt: "splitter", genauigkeit: 100000, kosten: 70, bruchchance: 0 } });
  assert.equal(befehlGeben(spiel, { art: "werfen", gegenstandId: messer.id, ziel: { id: ziel.id } }).ok, true);
  assert.equal(zeitVon(), 56, "Wurfmesser 70 mal 0,8, der Modifikator für trank zählt nicht");
  const trank = gegenstandTragen(spiel, ninkasi, { typ: "trank", text: "g.trank", tags: ["trank"], wurf: { effekt: "splitter", kosten: 100 } });
  const vorher = zeitVon();
  assert.equal(befehlGeben(spiel, { art: "werfen", gegenstandId: trank.id, ziel: { id: ziel.id } }).ok, true);
  assert.equal(zeitVon() - vorher, 30, "Trank 100 mit -20 % und -50 % zusammen");
});

test("Doppelwurf: mit der Chance ein zweites Stück desselben Stapels ohne Zeit, nie ein drittes; ohne Stapel, Chance oder Ziel keiner", () => {
  const { spiel, ninkasi, meldungen } = spielBauen();
  const ziel = wesen(spiel, 4, 2, "feinde", 1000);
  const messer = gegenstandTragen(spiel, ninkasi, { typ: "messer", text: "g.messer", stapelbar: true, anzahl: 4, wurf: { effekt: "splitter", genauigkeit: 100000, kosten: 70, bruchchance: 0 } });
  const werfen = () => befehlGeben(spiel, { art: "werfen", gegenstandId: messer.id, ziel: { id: ziel.id } });
  const treffer = () => meldungen.filter((meldung) => meldung.art === "schaden" && meldung.ziel?.id === ziel.id).length;
  assert.equal(werfen().ok, true);
  assert.equal(treffer(), 1, "ohne Chance kein Doppelwurf");
  assert.equal(messer.anzahl, 3);
  modifikatorHinzufuegen(ninkasi, { ziel: "doppelwurf", tag: "wurf", art: "plus", betrag: 150, quelle: "test" });
  const vorher = spiel.zustand.warteschlange.find((eintrag) => eintrag.akteurId === ninkasi.id).zeit;
  assert.equal(werfen().ok, true);
  assert.equal(treffer(), 3, "zwei Treffer, nicht drei, obwohl die Chance über 100 liegt");
  assert.equal(messer.anzahl, 1);
  assert.equal(meldungen.filter((meldung) => meldung.art === "doppelwurf").length, 1);
  assert.equal(spiel.zustand.warteschlange.find((eintrag) => eintrag.akteurId === ninkasi.id).zeit - vorher, 70, "der zweite Wurf kostet keine Zeit");
  assert.equal(werfen().ok, true);
  assert.equal(treffer(), 4, "das letzte Stück fliegt allein");
  assert.equal(meldungen.filter((meldung) => meldung.art === "doppelwurf").length, 1);
  const flasche = gegenstandTragen(spiel, ninkasi, { typ: "flasche", text: "g.flasche", stapelbar: true, anzahl: 3, wurf: { effekt: "splitter" } });
  assert.equal(befehlGeben(spiel, { art: "werfen", gegenstandId: flasche.id, ziel: { id: ziel.id } }).ok, true);
  assert.equal(flasche.anzahl, 2, "Zerspringendes wirft nie doppelt");
});

test("Doppelwurf nicht auf ein gefälltes Ziel", () => {
  const { spiel, ninkasi, meldungen } = spielBauen();
  const ziel = wesen(spiel, 4, 2, "feinde", 3);
  const messer = gegenstandTragen(spiel, ninkasi, { typ: "messer", text: "g.messer", stapelbar: true, anzahl: 3, wurf: { effekt: "splitter", genauigkeit: 100000, kosten: 70, bruchchance: 0 } });
  modifikatorHinzufuegen(ninkasi, { ziel: "doppelwurf", art: "plus", betrag: 100, quelle: "test" });
  assert.equal(befehlGeben(spiel, { art: "werfen", gegenstandId: messer.id, ziel: { id: ziel.id } }).ok, true);
  assert.equal(messer.anzahl, 2);
  assert.equal(meldungen.some((meldung) => meldung.art === "doppelwurf"), false);
});

test("Dauer des Treffers für den Kampfespegel: Kosten des Schusses, bei einer Salve je Schuss geteilt, Kosten des Wurfs", (t) => {
  const { spiel, ninkasi } = spielBauen();
  const dauern = [];
  hakenFuerTest(t, "nach_treffer", (_spiel, kontext) => dauern.push(kontext.dauer));
  const ziel = wesen(spiel, 5, 2, "feinde", 100);
  anlegen(spiel, ninkasi, "bogen");
  tragen(spiel, ninkasi, "pfeil", 2);
  assert.equal(schiessen(spiel, { id: ziel.id }).ok, true);
  ninkasi.ausgeruestet = [];
  const salve = anlegen(spiel, ninkasi, "salve");
  salve.geladen = { typ: "kugel", anzahl: 2, gewichtJe: 20 };
  akteurEinreihen(spiel.zustand, ninkasi.id, spiel.zustand.zeit);
  assert.equal(schiessen(spiel, { id: ziel.id }).ok, true);
  const messer = gegenstandTragen(spiel, ninkasi, { typ: "messer", text: "g.messer", gewicht: 100, wurf: { effekt: "splitter", genauigkeit: 100000, kosten: 70, bruchchance: 0 } });
  assert.equal(befehlGeben(spiel, { art: "werfen", gegenstandId: messer.id, ziel: { id: ziel.id } }).ok, true);
  const salvenschuss = Math.floor(grundkostenVon(spiel, ninkasi, "schiessen") / 2);
  assert.deepEqual(dauern, [150, salvenschuss, salvenschuss, 70]);
});

test("Streuung: ein zerspringender Wurf geht mit der Chance daneben, die Vorschau zeigt den Bereich; Wurfwaffen streuen nicht", () => {
  const flasche = { typ: "flasche", text: "g.flasche", gewicht: 500, wurf: { effekt: "splitter" } };
  const sicher = spielBauen({ werfen: { streuung: { chance: 100, weite: 1 } } });
  const geworfen = gegenstandTragen(sicher.spiel, sicher.ninkasi, flasche);
  const bahn = wurfbahn(sicher.spiel, sicher.ninkasi, geworfen, { x: 6, y: 2 }).bahn;
  assert.equal(streufelder(sicher.spiel, sicher.ninkasi, geworfen, bahn).length, 8, "die acht Felder um den Aufschlag");
  assert.equal(zielvorschau(sicher.spiel, sicher.ninkasi, { zweck: "werfen", gegenstandId: geworfen.id }, { x: 6, y: 2 }).streuung.length, 8);
  assert.equal(befehlGeben(sicher.spiel, { art: "werfen", gegenstandId: geworfen.id, ziel: { x: 6, y: 2 } }).ok, true);
  const streut = sicher.meldungen.find((meldung) => meldung.art === "streut");
  assert.ok(streut, "mit Chance 100 immer daneben");
  assert.notDeepEqual(streut.feld, { x: 6, y: 2 });
  const ohne = spielBauen({ werfen: { streuung: { chance: 0, weite: 2 } } });
  const ruhig = gegenstandTragen(ohne.spiel, ohne.ninkasi, flasche);
  assert.deepEqual(streufelder(ohne.spiel, ohne.ninkasi, ruhig, bahn), []);
  const messer = gegenstandTragen(sicher.spiel, sicher.ninkasi, { typ: "messer", text: "g.messer", wurf: { effekt: "splitter", genauigkeit: 80 } });
  assert.deepEqual(streufelder(sicher.spiel, sicher.ninkasi, messer, bahn), []);
});

test("Eingabe: Fernangriff schießt mit Fernwaffe, sonst die zuletzt geworfene Wurfwaffe; Zielmodus lehnt eine leere Waffe ab", () => {
  const { spiel, ninkasi } = spielBauen();
  assert.deepEqual(fernangriffAuswahl(spiel), { grund: "kein_fernangriff" });
  const messer = gegenstandTragen(spiel, ninkasi, { typ: "messer", text: "g.messer", wurf: { effekt: "splitter", genauigkeit: 80 } });
  const speer = gegenstandTragen(spiel, ninkasi, { typ: "speer", text: "g.speer", wurf: { effekt: "splitter", genauigkeit: 70 } });
  assert.deepEqual(fernangriffAuswahl(spiel), { auswahl: { zweck: "werfen", gegenstandId: messer.id } });
  assert.deepEqual(fernangriffAuswahl(spiel, "speer"), { auswahl: { zweck: "werfen", gegenstandId: speer.id } });
  const pistole = anlegen(spiel, ninkasi, "pistole");
  assert.deepEqual(fernangriffAuswahl(spiel, "speer"), { auswahl: { zweck: "schiessen", waffeId: pistole.id } });
  assert.deepEqual(zielmodusBeginnen(spiel, { zweck: "schiessen", waffeId: pistole.id }), { grund: "leer" });
  pistole.geladen = { typ: "kugel", anzahl: 3, gewichtJe: 20 };
  wesen(spiel, 6, 2, "feinde", 10);
  const beginn = zielmodusBeginnen(spiel, { zweck: "schiessen", waffeId: pistole.id });
  assert.deepEqual([beginn.modus.zielart.reichweite, beginn.modus.cursor], [8, { x: 6, y: 2 }]);
});

test("Datenprüfung: Schuss, Magazin, Munition, Wurf und Ausstattung mit geladen", () => {
  const fehlerMit = (aendern, teil) => {
    const daten = structuredClone(rohdaten);
    aendern(daten);
    return vorbereiten(daten).fehler.some((meldung) => meldung.includes(teil));
  };
  const bogen = (daten) => daten.gegenstaende.kurzbogen.ausruestung.schuss;
  assert.ok(!fehlerMit(() => {}, "schuss"), "der Probeinhalt ist gültig");
  assert.ok(fehlerMit((daten) => { delete bogen(daten).sorte; }, "ohne magazin braucht der Schuss eine sorte"));
  assert.ok(fehlerMit((daten) => { bogen(daten).sorte = "kiesel"; }, "keine Munition mit geschoss.sorte"));
  assert.ok(fehlerMit((daten) => { bogen(daten).magazin = { fasst: 0 }; }, "magazin muss"));
  assert.ok(fehlerMit((daten) => { bogen(daten).magazin = { fasst: 2, auffuellen: { je: 10 } }; }, "entweder aus Munition"));
  assert.ok(fehlerMit((daten) => { delete daten.gegenstaende.druckkanone.ausruestung.schuss.magazin.auffuellen; }, "über auffuellen selbst füllen"));
  assert.ok(fehlerMit((daten) => { daten.gegenstaende.pfeil.geschoss.bruchchance = 120; }, "geschoss: bruchchance"));
  assert.ok(fehlerMit((daten) => { daten.gegenstaende.brandflasche.wurf.bruchchance = 10; }, "bruchchance gilt nur mit genauigkeit"));
  assert.ok(fehlerMit((daten) => { daten.gegenstaende.wurfmesser.wurf.kosten = 0; }, "kosten muss eine ganze Zahl > 0"));
  assert.ok(fehlerMit((daten) => { daten.wesen.schuetzin_test.ausstattung[0].geladen = "schleuderstein"; }, "geladen geht nur mit einer Fernwaffe"));
  assert.ok(fehlerMit((daten) => { daten.ebenen.keller.gegenstaende.push({ typ: "kurzbogen", anzahl: 1, stapel: 3 }); }, "stapel von"));
  assert.ok(fehlerMit((daten) => { bogen(daten).entfernung = { frei: -1 }; }, "entfernung: frei muss"));
  assert.ok(fehlerMit((daten) => { bogen(daten).entfernung = { weit: 3 }; }, "weit gibt es nicht"));
  assert.ok(fehlerMit((daten) => { daten.gegenstaende.brandflasche.wurf.entfernung = { amRand: 5 }; }, "entfernung gilt nur mit genauigkeit"));
  assert.ok(fehlerMit((daten) => { delete daten.regeln.fernkampf.entfernung; }, "regeln.fernkampf.entfernung"));
  assert.ok(fehlerMit((daten) => { bogen(daten).durchschuss = -1; }, "schuss: durchschuss muss"));
  assert.ok(fehlerMit((daten) => { daten.gegenstaende.pfeil.geschoss.durchschuss = 0.5; }, "geschoss: durchschuss muss"));
});

test("Entfernung im Maß der Reichweiten: die kleinste Reichweite, in der das Feld liegt", () => {
  const von = { x: 0, y: 0 };
  assert.deepEqual([[0, 0], [1, 0], [1, 1], [5, 0], [6, 6], [7, 7]].map(([x, y]) => entfernung(von, { x, y })), [0, 1, 1, 5, 8, 10]);
  for (const [x, y] of [[3, 2], [6, 6], [9, 4]]) {
    const weite = entfernung(von, { x, y });
    assert.ok(inReichweite(von, { x, y }, weite) && !inReichweite(von, { x, y }, weite - 1));
  }
});

test("Abzug nach Entfernung: frei ohne Abzug, am Rand der Grundreichweite amRand, die Waffe überschreibt, Modifikatoren mindern", () => {
  const { spiel, ninkasi } = spielBauen({ fernkampf: { entfernung: { frei: 2, amRand: 20 } } });
  const ziel = (x) => wesen(spiel, x, 2, "feinde", 20);
  const flug = (grundreichweite, eigene) => ({ grundreichweite, entfernung: eigene, tags: ["fernkampf"] });
  // Ninkasi steht auf x 1: Entfernung = x - 1
  const abzuegeBei = (eigenerFlug) => [2, 3, 6, 11].map((x) => entfernungsabzug(spiel, ninkasi, ziel(x), eigenerFlug));
  assert.deepEqual(abzuegeBei(flug(10)), [0, 0, 7, 20], "Reichweite 10: frei bis 2, am Rand 20");
  assert.deepEqual(abzuegeBei(flug(20)), [0, 0, 3, 8], "Reichweite 20 bleibt länger genau");
  assert.deepEqual(abzuegeBei(flug(6)), [0, 0, 15, 40], "über die Grundreichweite hinaus im selben Takt");
  assert.deepEqual(abzuegeBei(flug(5, { frei: 1, amRand: 60 })), [0, 15, 60, 135], "Schrotflinte: kurz und steil");
  // Modifikatoren auf entfernungsabzug mit den Tags des Angriffs; nie unter 0
  const fernrohr = gegenstandTragen(spiel, ninkasi, { typ: "fernrohr", text: "g.fernrohr", ausruestung: { platz: "kopf", modifikatoren: [{ ziel: "entfernungsabzug", tag: "fernkampf", art: "prozent", betrag: -50 }] } });
  ninkasi.ausgeruestet = [fernrohr.id];
  assert.deepEqual(abzuegeBei(flug(10)), [0, 0, 4, 10], "halbiert, gerundet");
  assert.deepEqual(abzuegeBei({ grundreichweite: 10, tags: ["wurf"] }), [0, 0, 7, 20], "nur mit dem Tag");
  fernrohr.ausruestung.modifikatoren = [{ ziel: "entfernungsabzug", art: "plus", betrag: -100 }];
  assert.deepEqual(abzuegeBei(flug(10)), [0, 0, 0, 0]);
});

test("Abzug im Wurf und in der Vorschau: Schuss und Wurfwaffe treffen auf Entfernung schlechter, je Ziel", () => {
  const { spiel, ninkasi } = spielBauen({ fernkampf: { entfernung: { frei: 2, amRand: 50 } } });
  const bogen = anlegen(spiel, ninkasi, "bogen");
  bogen.ausruestung.schuss = { ...bogen.ausruestung.schuss, genauigkeit: 100 };
  tragen(spiel, ninkasi, "pfeil", 3);
  // Grundverteidigung 0 in Testspielen: 100 gegen Ausweichen 100 trifft zu 50 %, mit Abzug 50 zu einem Drittel
  const nah = wesen(spiel, 3, 1, "feinde", 20, { kampfwerte: { ausweichen: 100 } });
  const fern = wesen(spiel, 9, 3, "feinde", 20, { kampfwerte: { ausweichen: 100 } });
  const chance = (ziel) => zielvorschau(spiel, ninkasi, { zweck: "schiessen", waffeId: bogen.id }, { id: ziel.id }).betroffene[0].chance.prozent;
  assert.equal(chance(nah), 50);
  assert.equal(chance(fern), 33, "auf 8 Felder, am Rand der Reichweite 8");
  const messer = gegenstandTragen(spiel, ninkasi, { typ: "messer", text: "g.messer", wurf: { effekt: "splitter", genauigkeit: 100, reichweite: 8, entfernung: { frei: 8 } } });
  assert.equal(zielvorschau(spiel, ninkasi, { zweck: "werfen", gegenstandId: messer.id }, { id: fern.id }).betroffene[0].chance.prozent, 50, "eigene Angabe der Wurfwaffe");
});

test("Weiterflug: ein Fehlschuss fliegt zum nächsten Wesen dahinter, auch einem Verbündeten, und landet am Ende; die Vorschau zeigt die Bahn", () => {
  const { spiel, ninkasi, meldungen } = spielBauen();
  anlegen(spiel, ninkasi, "bogen");
  tragen(spiel, ninkasi, "pfeil", 3);
  // das erste Ziel weicht praktisch sicher aus, das Wesen dahinter wird praktisch sicher getroffen
  const flink = wesen(spiel, 3, 2, "feinde", 20, { kampfwerte: { ausweichen: 10 ** 8 } });
  const dahinter = wesen(spiel, 6, 2, "ninkasi", 20);
  const vorschau = zielvorschau(spiel, ninkasi, { zweck: "schiessen" }, { id: flink.id });
  assert.deepEqual(vorschau.weiterflug.map(({ x }) => x), [4, 5, 6, 7, 8, 9], "bis zur Reichweite 8");
  assert.equal(schiessen(spiel, { id: flink.id }).ok, true);
  assert.equal(flink.werte.lp.aktuell, 20);
  assert.equal(dahinter.werte.lp.aktuell, 15, "der Verbündete dahinter");
  const bahnen = meldungen.filter((meldung) => meldung.art === "geschoss").map((meldung) => meldung.bahn.map(({ x }) => x));
  assert.deepEqual(bahnen, [[2, 3], [4, 5, 6]], "je Stück der Bahn eine Meldung");
  const gelandet = meldungen.find((meldung) => meldung.art === "gelandet");
  assert.deepEqual(spiel.zustand.entitaeten[gelandet.was.id].position, { x: 6, y: 2 }, "unter dem Getroffenen");

  // ohne Wesen dahinter fliegt er bis zur Reichweite; auch die Wurfwaffe
  positionSetzen(spiel.zustand, dahinter, { x: 12, y: 1 });
  meldungen.length = 0;
  akteurEinreihen(spiel.zustand, ninkasi.id, spiel.zustand.zeit);
  assert.equal(schiessen(spiel, { id: flink.id }).ok, true);
  const zweiterPfeil = meldungen.find((meldung) => meldung.art === "gelandet");
  assert.deepEqual(spiel.zustand.entitaeten[zweiterPfeil.was.id].position, { x: 9, y: 2 });
  const messer = gegenstandTragen(spiel, ninkasi, { typ: "messer", text: "g.messer", wurf: { effekt: "splitter", genauigkeit: 100, reichweite: 5, bruchchance: 0 } });
  meldungen.length = 0;
  akteurEinreihen(spiel.zustand, ninkasi.id, spiel.zustand.zeit);
  assert.equal(befehlGeben(spiel, { art: "werfen", gegenstandId: messer.id, ziel: { id: flink.id } }).ok, true);
  assert.deepEqual(spiel.zustand.entitaeten[messer.id].position, { x: 6, y: 2 });
});

test("Durchschuss: ein Treffer fliegt weiter, solange Durchschuss übrig ist, ein Fehlschuss verbraucht keinen; die Vorschau zeigt jedes erreichbare Wesen", () => {
  const { spiel, ninkasi, meldungen } = spielBauen();
  const bogen = anlegen(spiel, ninkasi, "bogen");
  tragen(spiel, ninkasi, "pfeil", 5);
  const reihe = [3, 5, 7].map((x) => wesen(spiel, x, 2, "feinde", 20));
  const lp = () => reihe.map((ziel) => ziel.werte.lp.aktuell);
  const nochmal = () => { meldungen.length = 0; akteurEinreihen(spiel.zustand, ninkasi.id, spiel.zustand.zeit); };
  const gezeigt = () => zielvorschau(spiel, ninkasi, { zweck: "schiessen" }, { id: reihe[0].id });

  // ohne Durchschuss nur das erste Wesen, die Vorschau nur seine Chance
  assert.deepEqual(gezeigt().betroffene.map(({ id }) => id), [reihe[0].id]);
  assert.equal(schiessen(spiel, { id: reihe[0].id }).ok, true);
  assert.deepEqual(lp(), [15, 20, 20]);

  // Durchschuss 1: das erste und das zweite, unter dem zweiten landet der Pfeil
  bogen.ausruestung.schuss.durchschuss = 1;
  const vorschau = gezeigt();
  assert.deepEqual(vorschau.betroffene.map(({ id }) => id), [reihe[0].id, reihe[1].id], "jedes erreichbare Wesen mit seiner Chance");
  assert.ok(vorschau.betroffene.every(({ chance }) => chance.prozent > 0));
  assert.deepEqual(vorschau.weiterflug.map(({ x }) => x), [6, 7, 8, 9], "der Weiterflug hinter dem letzten gezeigten");
  nochmal();
  assert.equal(schiessen(spiel, { id: reihe[0].id }).ok, true);
  assert.deepEqual(lp(), [10, 15, 20]);
  const gelandet = meldungen.find((meldung) => meldung.art === "gelandet");
  assert.deepEqual(spiel.zustand.entitaeten[gelandet.was.id].position, { x: 5, y: 2 });

  // ein Fehlschuss verbraucht keinen Durchschuss: am flinken ersten vorbei, durch das zweite ins dritte
  reihe[0].kampfwerte = { ...reihe[0].kampfwerte, ausweichen: 10 ** 8 };
  nochmal();
  assert.equal(schiessen(spiel, { id: reihe[0].id }).ok, true);
  assert.deepEqual(lp(), [10, 10, 15]);
  delete reihe[0].kampfwerte.ausweichen;

  // Modifikator auf durchschuss mit den Tags des Schusses und Durchschuss der Munition addieren sich: alle drei
  bogen.ausruestung.schuss.durchschuss = 0;
  bogen.ausruestung.modifikatoren = [{ ziel: "durchschuss", tag: "spann", art: "plus", betrag: 1 }];
  const panzerpfeile = tragen(spiel, ninkasi, "panzerpfeil", 2);
  assert.equal(gezeigt().betroffene.length, 2, "die Vorschau nimmt den ersten passenden Pfeil im Gepäck");
  nochmal();
  assert.equal(schiessen(spiel, { id: reihe[0].id }, { munitionId: panzerpfeile.id }).ok, true);
  assert.deepEqual(lp(), [5, 5, 10]);
  bogen.ausruestung.modifikatoren = [{ ziel: "durchschuss", tag: "feuer", art: "plus", betrag: 1 }];
  nochmal();
  assert.equal(schiessen(spiel, { id: reihe[0].id }).ok, true);
  assert.deepEqual(lp().slice(1), [5, 10], "ohne passenden Tag kein Durchschuss, nur das erste getroffen");
  assert.equal(reihe[0].werte.lp.aktuell, 0);
});
