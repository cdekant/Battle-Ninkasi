// Lernen: alle EP sind frei; Tiefe, Wissen, Sieg (wem der Tod zugerechnet wird, auch über Beschworene), Topf je
// Abstammungslinie, keine EP in der Arena
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { miniSpiel, wesen, lernendeSpielerin, meldungenMitschneiden } from "./hilfen.js";
import { effektAnwenden } from "../src/kern/effekte.js";
import { vorgangAbschliessen } from "../src/kern/vorgang.js";
import { sichtfeldAktualisieren } from "../src/systeme/sicht.js";
import { hakenAusloesen } from "../src/kern/ereignisse.js";

const KARTE = [
  "#########",
  "#.......#",
  "#.......#",
  "#.......#",
  "#########",
];

const EFFEKTE = {
  toedlich: { schritte: [{ baustein: "schaden", menge: 1000 }] },
  teilen: { schritte: [{ baustein: "beschwoeren", wesen: "zelle", abstammung: true }] },
  knospen: { schritte: [{ baustein: "beschwoeren", wesen: "zelle" }] },
};

const WESEN = { zelle: { text: "w.zelle", fraktion: "feinde", werte: { lp: { grundwert: 5 } }, ep: 10 } };

function aufstellen({ regeln = {} } = {}) {
  const spiel = miniSpiel(KARTE, { effekte: EFFEKTE, wesen: WESEN, regeln });
  const ninkasi = lernendeSpielerin(spiel, 1, 2);
  return { spiel, ninkasi, meldungen: meldungenMitschneiden(spiel) };
}

const toeten = (spiel, opfer, quelleId = null) => {
  effektAnwenden(spiel, "toedlich", { quelleId, zielId: opfer.id });
  vorgangAbschliessen(spiel);
};

const siege = (meldungen) => meldungen.filter((meldung) => meldung.art === "ep_gewonnen" && meldung.quelle === "sieg");

test("Erkunden bringt keine EP: neu gesehene Felder werden erkundet, die EP bleiben", () => {
  const { spiel, ninkasi } = aufstellen();
  ninkasi.sicht = { reichweite: 8 };
  spiel.zustand.ebene.erkundet.fill(0);
  sichtfeldAktualisieren(spiel);
  assert.ok(spiel.zustand.sichtbareFelder.length > 0);
  assert.ok(spiel.zustand.sichtbareFelder.every((index) => spiel.zustand.ebene.erkundet[index] === 1));
  assert.equal(ninkasi.epGuthaben, 300);
});

test("Tiefen-EP: je neu erreichter Tiefe einmal nach der Kurve, übersprungene zählen mit, nicht in der Arena", () => {
  const { spiel, ninkasi, meldungen } = aufstellen({ regeln: { lernen: { tiefenEp: [[1, 0], [2, 100], [4, 300]] } } });
  assert.equal(ninkasi.tiefsteTiefe, spiel.zustand.tiefe);
  const betreten = (tiefe) => hakenAusloesen(spiel, "ebene_betreten", { quelleId: ninkasi.id, zielId: ninkasi.id, kettentiefe: 0, tiefe });
  ninkasi.tiefsteTiefe = 1;
  betreten(2);
  assert.equal(ninkasi.epGuthaben, 400);
  betreten(1);
  betreten(2);
  assert.equal(ninkasi.epGuthaben, 400, "zurück und wieder hinab bringt nichts");
  betreten(4);
  assert.equal(ninkasi.epGuthaben, 400 + 200 + 300, "Tiefe 3 und 4");
  assert.deepEqual(meldungen.filter((meldung) => meldung.art === "ep_gewonnen").map((meldung) => [meldung.quelle, meldung.ep, meldung.was.tiefe]), [["tiefe", 100, 2], ["tiefe", 200, 3], ["tiefe", 300, 4]]);
  spiel.optionen = { spielart: "arena" };
  betreten(5);
  assert.equal(ninkasi.epGuthaben, 900, "in der Arena keine EP");
});

test("Wissens-EP: das erste Sehen einer Wesenart bringt ihre EP nach wissenWesenart, je Art einmal, nur gesehen", () => {
  const { spiel, ninkasi, meldungen } = aufstellen({ regeln: { lernen: { wissenWesenart: 50 } } });
  ninkasi.sicht = { reichweite: 8 };
  wesen(spiel, 4, 2, "feinde", 10, { typ: "zelle", text: "w.zelle", ep: 10 });
  wesen(spiel, 5, 2, "feinde", 10, { typ: "zelle", text: "w.zelle", ep: 10 });
  wesen(spiel, 6, 2, "feinde", 10, { typ: "ohne_ep", text: "w.ohne" });
  sichtfeldAktualisieren(spiel);
  assert.equal(ninkasi.epGuthaben, 305, "die Hälfte von 10, nur einmal für die Art");
  sichtfeldAktualisieren(spiel);
  assert.equal(ninkasi.epGuthaben, 305);
  assert.deepEqual(spiel.zustand.wissen.gesehen, ["zelle"]);
  const meldung = meldungen.find((eintrag) => eintrag.art === "ep_gewonnen");
  assert.deepEqual([meldung.quelle, meldung.ep, meldung.was.typ], ["wissen", 5, "zelle"]);
  // außer Sicht (hinter der Reichweite) zählt nichts
  const fern = aufstellen();
  fern.ninkasi.sicht = { reichweite: 1 };
  wesen(fern.spiel, 7, 2, "feinde", 10, { typ: "zelle", text: "w.zelle", ep: 10 });
  sichtfeldAktualisieren(fern.spiel);
  assert.equal(fern.ninkasi.epGuthaben, 300);
});

test("Sieg: die EP werden frei, wenn der Tod Ninkasi zugerechnet wird; sonst und in der Arena nichts", () => {
  const { spiel, ninkasi, meldungen } = aufstellen();
  const feind = wesen(spiel, 2, 2, "feinde", 50, { ep: 10 });
  toeten(spiel, feind, ninkasi.id);
  assert.equal(ninkasi.epGuthaben, 310);
  assert.deepEqual(siege(meldungen).map((meldung) => [meldung.ep, meldung.was.id]), [[10, feind.id]]);
  toeten(spiel, wesen(spiel, 3, 2, "feinde", 50, { ep: 10 }));
  const andere = wesen(spiel, 5, 2, "feinde", 50);
  toeten(spiel, wesen(spiel, 4, 2, "feinde", 50, { ep: 10 }), andere.id);
  assert.equal(ninkasi.epGuthaben, 310, "ohne Urheberin oder durch eine andere keine EP");
  spiel.optionen = { spielart: "arena" };
  toeten(spiel, wesen(spiel, 6, 2, "feinde", 50, { ep: 10 }), ninkasi.id);
  assert.equal(ninkasi.epGuthaben, 310, "in der Arena keine EP");
});

test("Sieg durch Beschworene: ihre Beschwörerin ist die Urheberin", () => {
  const { spiel, ninkasi, meldungen } = aufstellen();
  const hefe = wesen(spiel, 2, 2, "ninkasi", 10, { beschworenVon: ninkasi.id });
  toeten(spiel, wesen(spiel, 3, 2, "feinde", 50, { ep: 12 }), hefe.id);
  assert.equal(ninkasi.epGuthaben, 312);
  assert.equal(siege(meldungen).length, 1);
});

test("Topf je Abstammungslinie: Teilungen über drei Generationen bringen zusammen höchstens ep x topfFaktor", () => {
  const { spiel, ninkasi, meldungen } = aufstellen();
  const mutter = wesen(spiel, 5, 2, "feinde", 5, { ep: 10 });
  const zellen = [mutter];
  for (let generation = 0; generation < 3; generation++) {
    const vorher = new Set(Object.keys(spiel.zustand.entitaeten));
    effektAnwenden(spiel, "teilen", { quelleId: zellen.at(-1).id, zielId: zellen.at(-1).id });
    vorgangAbschliessen(spiel);
    zellen.push(Object.values(spiel.zustand.entitaeten).find((entitaet) => !vorher.has(String(entitaet.id))));
  }
  assert.deepEqual(zellen.map((zelle) => zelle.topfId), [mutter.id, mutter.id, mutter.id, mutter.id]);
  assert.equal(spiel.zustand.toepfe[mutter.id], 30);
  for (const zelle of zellen) toeten(spiel, zelle, ninkasi.id);
  assert.deepEqual(siege(meldungen).map((meldung) => meldung.ep), [10, 10, 10], "die vierte Zelle findet den Topf leer");
  assert.equal(spiel.zustand.toepfe[mutter.id], 0);
  assert.equal(ninkasi.epGuthaben, 330);
  const vorher = new Set(Object.keys(spiel.zustand.entitaeten));
  const fremde = wesen(spiel, 5, 3, "feinde", 5, { ep: 10 });
  effektAnwenden(spiel, "knospen", { quelleId: fremde.id, zielId: fremde.id });
  vorgangAbschliessen(spiel);
  const knospe = Object.values(spiel.zustand.entitaeten).find((entitaet) => !vorher.has(String(entitaet.id)) && entitaet.id !== fremde.id);
  assert.deepEqual([fremde.topfId, knospe.topfId], [undefined, undefined], "ohne abstammung kein Topf");
});
