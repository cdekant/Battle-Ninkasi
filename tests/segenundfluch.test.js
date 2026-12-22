// Schule Segen und Fluch (daten/skills.js) und ihre Mechanik: Puffer an Zuständen (fasst, systeme/puffer.js) und weitere
// Ziele (zusatzziele, systeme/zielauswahl.js), dazu die Zauber des Probeinhalts
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { rohdaten, texteDe as texte } from "../src/inhalt.js";
import { miniSpiel, wesen, meldungenMitschneiden, weltLaufenLassen, gegenstandTragen, rohdatenMitTesteintraegen } from "./hilfen.js";
import { datenLaden, neuesSpiel, befehlGeben } from "../src/kern/spiel.js";
import { effektAnwenden } from "../src/kern/effekte.js";
import { modifiziert, modifikatorHinzufuegen } from "../src/kern/werte.js";
import { holen } from "../src/kern/register.js";
import { spielerin } from "../src/kern/zustand.js";
import { sichtfeldAktualisieren } from "../src/systeme/sicht.js";
import { zustandSetzen, hatZustand } from "../src/systeme/zustaende.js";
import { zustaendeVon } from "../src/systeme/untersuchen.js";
import { zielvorschau } from "../src/systeme/vorschau.js";
import { verbrauchVon, zielartVon } from "../src/systeme/faehigkeiten.js";
import { schwellenVon, skillVon } from "../src/systeme/skills.js";

const KARTE = ["###########", "#.........#", "#.....#...#", "###########"];
const ZUSTAENDE = {
  schild: { text: "z.schild", tags: ["segen"], dauer: 1000, fasst: 10 },
  gesegnet: { text: "z.gesegnet", tags: ["segen"], dauer: 1000 },
  verflucht: { text: "z.verflucht", tags: ["fluch"], dauer: 1000 },
  barriere: { text: "z.barriere", ersatz: [{ bei: "vor_schaden", verbrauchen: true }] },
};
const schlag = (menge, tags) => ({ ...(tags && { tags }), schritte: [{ baustein: "schaden", art: "stumpf", menge }] });
const EFFEKTE = {
  vier: schlag(4), zwoelf: schlag(12), unblockbar: schlag(4, ["unblockbar"]),
  segnen: { schritte: [{ baustein: "zustand_setzen", zustand: "gesegnet" }] },
  verfluchen: { schritte: [{ baustein: "trefferwurf", genauigkeit: 100, effekt: "verfluchen_treffer" }] },
  verfluchen_treffer: { schritte: [{ baustein: "zustand_setzen", zustand: "verflucht" }] },
};
const FAEHIGKEITEN = {
  segen: { text: "f.segen", tags: ["segen"], ziel: { art: "selbst" }, wirkung: "segnen" },
  fluch: { text: "f.fluch", tags: ["fluch"], ziel: { art: "wesen", reichweite: 6 }, wirkung: "verfluchen" },
  welle: { text: "f.welle", tags: ["fluch"], ziel: { art: "selbst", muster: { art: "kreis", radius: 1 }, trifft: "feinde" }, wirkung: "verfluchen" },
};

function aufbau(zusatzziele = 0) {
  const spiel = miniSpiel(KARTE, { zustaende: ZUSTAENDE, effekte: EFFEKTE, faehigkeiten: FAEHIGKEITEN });
  const ninkasi = wesen(spiel, 1, 1, "ninkasi", 50, { sicht: { reichweite: 9 }, faehigkeiten: ["segen", "fluch", "welle"] });
  spiel.zustand.spielerinId = ninkasi.id;
  if (zusatzziele) for (const tag of ["segen", "fluch"]) modifikatorHinzufuegen(ninkasi, { ziel: "zusatzziele", tag, art: "plus", betrag: zusatzziele, quelle: "test" });
  return { spiel, ninkasi };
}
const treffen = (spiel, ziel, effekt) => effektAnwenden(spiel, effekt, { quelleId: null, zielId: ziel.id, tags: [] });
const wirken = (spiel, ninkasi, faehigkeit, ziel) => {
  const befehl = { art: "faehigkeit", faehigkeit, ziel };
  assert.equal(holen("befehle", "faehigkeit").pruefen(spiel, ninkasi, befehl), null);
  holen("befehle", "faehigkeit").ausfuehren(spiel, ninkasi, befehl);
};
const puffer = (ziel) => ziel.zustaende?.find((instanz) => instanz.name === "schild")?.puffer;

test("Puffer: fängt Schaden Punkt für Punkt ab, der Überschuss kommt durch, dann endet der Zustand", () => {
  const { spiel, ninkasi } = aufbau();
  const meldungen = meldungenMitschneiden(spiel);
  zustandSetzen(spiel, ninkasi, "schild", { quelleId: ninkasi.id });
  treffen(spiel, ninkasi, "vier");
  assert.deepEqual([ninkasi.werte.lp.aktuell, puffer(ninkasi)], [50, 6]);
  assert.equal(zustaendeVon(spiel, ninkasi)[0].puffer, 6, "die Anzeige zeigt den Rest");
  treffen(spiel, ninkasi, "zwoelf");
  assert.equal(ninkasi.werte.lp.aktuell, 44, "6 von 12 kommen durch");
  assert.equal(hatZustand(ninkasi, "schild"), false);
  assert.equal(meldungen.find((meldung) => meldung.art === "zustand_endet").grund, "verbraucht");
  assert.deepEqual(meldungen.filter((meldung) => meldung.art === "schaden").map(({ menge, aufPuffer }) => [menge, aufPuffer]), [[0, 4], [6, 6]]);
});

test("Puffer: Stärke und Kraft skalieren, eine Auffrischung füllt auf statt zu addieren", () => {
  const { spiel, ninkasi } = aufbau();
  zustandSetzen(spiel, ninkasi, "schild", { quelleId: ninkasi.id, kraft: 150 });
  assert.equal(puffer(ninkasi), 15);
  treffen(spiel, ninkasi, "zwoelf");
  assert.equal(puffer(ninkasi), 3);
  zustandSetzen(spiel, ninkasi, "schild", { quelleId: ninkasi.id });
  assert.equal(puffer(ninkasi), 10);
  zustandSetzen(spiel, ninkasi, "schild", { quelleId: ninkasi.id, staerke: 2 });
  assert.equal(puffer(ninkasi), 20);
});

test("Puffer: schont eine Barriere, solange er alles fängt; Unblockbares geht hindurch", () => {
  const { spiel, ninkasi } = aufbau();
  zustandSetzen(spiel, ninkasi, "barriere", { quelleId: ninkasi.id });
  zustandSetzen(spiel, ninkasi, "schild", { quelleId: ninkasi.id });
  treffen(spiel, ninkasi, "vier");
  assert.ok(hatZustand(ninkasi, "barriere"));
  treffen(spiel, ninkasi, "unblockbar");
  assert.deepEqual([ninkasi.werte.lp.aktuell, puffer(ninkasi)], [46, 6]);
});

test("Zusatzziele: ein Fluch trifft die nächsten Feinde um das Ziel, in Reichweite und Sicht; die Vorschau nennt dieselben", () => {
  const { spiel, ninkasi } = aufbau(2);
  const [ziel, nah, ferner, weitWeg] = [4, 5, 7, 9].map((x) => wesen(spiel, x, 1, "verderber", 20));
  const freundin = wesen(spiel, 3, 1, "ninkasi", 20);
  const verdeckt = wesen(spiel, 7, 2, "verderber", 20);
  sichtfeldAktualisieren(spiel);
  const zielangabe = { id: ziel.id };
  const vorschau = zielvorschau(spiel, ninkasi, { zweck: "faehigkeit", faehigkeit: "fluch" }, zielangabe);
  assert.deepEqual(vorschau.betroffene.map(({ id }) => id), [ziel.id, nah.id, ferner.id]);
  wirken(spiel, ninkasi, "fluch", zielangabe);
  assert.deepEqual([ziel, nah, ferner, weitWeg, freundin, verdeckt].map((opfer) => hatZustand(opfer, "verflucht")), [true, true, true, false, false, false]);
});

test("Zusatzziele: ein Segen trifft die Wirkende und Verbündete; ohne den Modifikator nur sie; ein Muster bleibt ein Muster", () => {
  for (const [zusatzziele, erwartet] of [[0, [true, false, false]], [1, [true, true, false]], [5, [true, true, true]]]) {
    const { spiel, ninkasi } = aufbau(zusatzziele);
    const [nah, fern] = [3, 5].map((x) => wesen(spiel, x, 1, "ninkasi", 20));
    const feind = wesen(spiel, 2, 1, "verderber", 20);
    sichtfeldAktualisieren(spiel);
    assert.equal(zielartVon(spiel, ninkasi, FAEHIGKEITEN.segen).zusatzziele, zusatzziele || undefined);
    assert.equal("zusatzziele" in zielartVon(spiel, ninkasi, FAEHIGKEITEN.welle), false);
    wirken(spiel, ninkasi, "segen");
    assert.deepEqual([ninkasi, nah, fern].map((ziel) => hatZustand(ziel, "gesegnet")), erwartet);
    assert.equal(hatZustand(feind, "gesegnet"), false);
  }
});

test("Datenprüfung: fasst ist eine ganze Zahl über 0", () => {
  const roh = rohdatenMitTesteintraegen();
  roh.zustaende.schildsegen.fasst = 0;
  assert.throws(() => datenLaden(roh, { texte }), /schildsegen: fasst/);
});

const echtesSpiel = () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  return { spiel, ninkasi: spielerin(spiel.zustand) };
};
const stufeSetzen = (spiel, ninkasi, name, zahl) => { ninkasi.skills[name] = { lernpunkte: schwellenVon(spiel, skillVon(spiel, name))[zahl - 1], rest: 0 }; };

test("Grundgerüst Segen und Fluch: vier Tiers an Magie allgemein, für beide Tags gleich", () => {
  const { spiel, ninkasi } = echtesSpiel();
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "segen_und_fluch");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.deepEqual(skillVon(spiel, tiers[0]).voraussetzungen, [{ skill: "magie_allgemein_lehrling", stufe: 3 }]);
  assert.deepEqual(skillVon(spiel, tiers[2]).voraussetzungen, [{ skill: "magie_allgemein_geselle", stufe: 3 }]);
  const { segen_kraft: segen, fluch_schwaeche: fluch } = spiel.daten.faehigkeiten;
  const mp = verbrauchVon(spiel, ninkasi, segen).mp;
  for (const name of tiers) stufeSetzen(spiel, ninkasi, name, 5);
  for (const zauber of [segen, fluch]) {
    const wert = (ziel, basis) => modifiziert(spiel, ninkasi, ziel, basis, { tags: zauber.tags });
    assert.equal(verbrauchVon(spiel, ninkasi, zauber).mp, Math.round(mp * 0.75));
    assert.deepEqual([wert("zustandskraft", 100), wert("zustandsdauer_wirken", 1000)], [150, 2000]);
    assert.equal(zielartVon(spiel, ninkasi, zauber).zusatzziele, 5);
  }
  assert.equal(modifiziert(spiel, ninkasi, "zustandskraft", 100, { tags: ["magie", "bann"] }), 100, "andere Schulen bleiben");
  stufeSetzen(spiel, ninkasi, tiers[3], 1);
  assert.equal(zielartVon(spiel, ninkasi, fluch).zusatzziele, 1, "je Stufe eins");
});

test("Probeinhalt Segen und Fluch: jede Tontafel lehrt ihren Zauber, jeder wirkt mit der Kraft des Gesellen", () => {
  const { spiel, ninkasi } = echtesSpiel();
  const zauber = Object.keys(spiel.daten.faehigkeiten).filter((name) => /^(segen|fluch)_/.test(name));
  assert.equal(zauber.length, 5);
  for (const name of zauber) {
    const typ = `tontafel_${name}`;
    const tafel = gegenstandTragen(spiel, ninkasi, { typ, ...structuredClone(spiel.daten.gegenstaende[typ]) });
    assert.ok(befehlGeben(spiel, { art: "lesen", gegenstandId: tafel.id }).ok, name);
    assert.ok(ninkasi.faehigkeiten.includes(name), name);
  }
  stufeSetzen(spiel, ninkasi, "segen_und_fluch_geselle", 5);
  const wirken = (name, ziel, tags) => effektAnwenden(spiel, name, { quelleId: ninkasi.id, zielId: ziel.id, tags });
  const { kraftsegen, schildsegen, erneuerung, schwaeche, bloesse } = spiel.daten.zustaende;
  const mal = (betrag) => betrag * 1.5;
  const vorher = modifiziert(spiel, ninkasi, "schaden", 1000);
  for (const name of ["segen_kraft", "segen_schild", "segen_erneuerung"]) wirken(name, ninkasi, ["magie", "segen"]);
  assert.equal(modifiziert(spiel, ninkasi, "schaden", 1000), vorher + 10 * mal(kraftsegen.modifikatoren[0].betrag));
  const schild = ninkasi.zustaende.find((instanz) => instanz.name === "schildsegen");
  assert.equal(schild.puffer, Math.round(mal(schildsegen.fasst)));
  const opfer = wesen(spiel, ninkasi.position.x, ninkasi.position.y, "verderber", 20, { kampfwerte: { ruestung: 8 } });
  for (const name of ["fluch_schwaeche_treffer", "fluch_bloesse_treffer"]) wirken(name, opfer, ["magie", "fluch"]);
  assert.equal(modifiziert(spiel, opfer, "schaden", 1000), 1000 + 10 * mal(schwaeche.modifikatoren[0].betrag));
  assert.equal(modifiziert(spiel, opfer, "ruestung", 8), 8 * (1 + mal(bloesse.modifikatoren[0].betrag) / 100));
  assert.equal(erneuerung.jeTick, "segen_erneuerung_heilen");
});

test("Probeinhalt Segen und Fluch: Erneuerung heilt je Welttick; Magieabwehr (Meister) halbiert Flüche", () => {
  const { spiel, ninkasi } = echtesSpiel();
  ninkasi.werte.lp.aktuell = 5;
  effektAnwenden(spiel, "segen_erneuerung", { quelleId: ninkasi.id, zielId: ninkasi.id, tags: ["magie", "segen"] });
  const meldungen = meldungenMitschneiden(spiel);
  weltLaufenLassen(spiel, spiel.zustand.zeit + 300);
  const geheilt = meldungen.filter((meldung) => meldung.art === "geheilt" && meldung.ziel.id === ninkasi.id).map((meldung) => meldung.menge);
  assert.ok(geheilt.length >= 2 && geheilt.every((menge) => menge === spiel.daten.effekte.segen_erneuerung_heilen.schritte[0].menge), `${geheilt}`);
  stufeSetzen(spiel, ninkasi, "magieabwehr_meister", 5);
  const instanz = zustandSetzen(spiel, ninkasi, "schwaeche", { quelleId: null });
  assert.equal(instanz.ende - instanz.beginn, spiel.daten.zustaende.schwaeche.dauer / 2);
});
