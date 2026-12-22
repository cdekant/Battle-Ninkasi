// Durst (src/systeme/durst.js): wächst nur nüchtern, Stufen mit Meldung und Modifikatoren (Zeit, Regeneration, Gewinn
// der PP), ein alkoholhaltiges Getränk löscht ihn, Wasser nicht, der Aldehyd-Dehydrogenase-Mangel hält ihn fern, das
// Rasten hält bei einer neuen Stufe an, der räumende Bot findet den Zweck durst, die Datenprüfung
import { test } from "node:test";
import assert from "node:assert/strict";
import { rohdaten, texteDe } from "../src/inhalt.js";
import { datenLaden, neuesSpiel, befehlGeben, zeitkosten } from "../src/kern/spiel.js";
import { spielerin } from "../src/kern/zustand.js";
import { modifikatorHinzufuegen, modifiziert } from "../src/kern/werte.js";
import { holen } from "../src/kern/register.js";
import { durststufe } from "../src/systeme/durst.js";
import { rateBeimPegel, gewinnJeTreffer } from "../src/systeme/stoffwechsel.js";
import { eigenheitenPunkte } from "../src/systeme/eigenheiten.js";
import { vorgabeEigenschaften, namenDerEigenschaften } from "../src/eingabe/erstellung.js";
import { rastenBeginnen, naechsterRastschritt } from "../src/eingabe/rasten.js";
import { nutzbefehl } from "../src/ki/nutzen.js";
import vorgaben from "../src/eingabe/einstellungen.js";
import { meldungenMitschneiden, gegenstandTragen } from "./hilfen.js";

const daten = datenLaden(rohdaten, { texte: texteDe });
const stufen = daten.wesen.ninkasi.stoffwechsel.durst.stufen;
const durstTick = (spiel, anzahl = 1) => { for (let i = 0; i < anzahl; i++) holen("welttick", "durst")(spiel); };

function ninkasiImSpiel(optionen = {}) {
  const spiel = neuesSpiel(daten, 7, optionen);
  return { spiel, ninkasi: spielerin(spiel.zustand), meldungen: meldungenMitschneiden(spiel) };
}

// Ein Getränk aus den Daten im Gepäck
const tragen = (spiel, ninkasi, typ) => gegenstandTragen(spiel, ninkasi, { typ, ...structuredClone(daten.gegenstaende[typ]) });

test("Durst: wächst je Welttick nur, solange Ninkasi nüchtern ist", () => {
  const { spiel, ninkasi } = ninkasiImSpiel();
  durstTick(spiel, 10);
  assert.equal(ninkasi.werte.durst.aktuell, 10);
  ninkasi.werte.pegel.aktuell = daten.wesen.ninkasi.stoffwechsel.stufen[0].ab; // angeheitert
  durstTick(spiel, 10);
  assert.equal(ninkasi.werte.durst.aktuell, 10, "angeheitert dürstet sie nicht");
});

test("Durst: Stufen mit Meldung; jede verlangsamt alle Aktionen und drückt Regeneration und Gewinn der PP", () => {
  const { spiel, ninkasi, meldungen } = ninkasiImSpiel();
  const kostenVorher = zeitkosten(spiel, ninkasi, "bewegen");
  const lpVorher = rateBeimPegel(spiel, ninkasi, "lp");
  ninkasi.werte.durst.aktuell = stufen[0].ab - 1;
  assert.equal(durststufe(ninkasi), null);
  durstTick(spiel);
  assert.equal(durststufe(ninkasi).name, "durstig");
  assert.ok(meldungen.some((meldung) => meldung.art === "durst_steigt" && meldung.stufe === "durstig"));
  assert.equal(zeitkosten(spiel, ninkasi, "bewegen"), Math.round(kostenVorher * 1.1), "10 % mehr Zeit");
  assert.ok(rateBeimPegel(spiel, ninkasi, "lp") <= Math.ceil(lpVorher / 4), "ein Viertel der Regeneration");
  ninkasi.werte.durst.aktuell = stufen.at(-1).ab;
  assert.equal(durststufe(ninkasi).name, "ausgedorrt");
  assert.equal(zeitkosten(spiel, ninkasi, "bewegen"), kostenVorher * 3, "auf der letzten Stufe 200 % mehr Zeit");
  ninkasi.werte.pegel.aktuell = 600;
  assert.ok(gewinnJeTreffer(spiel, ninkasi, "pp") < 200 / 4, "kaum PP aus Treffern");
  ninkasi.werte.lp.aktuell = 1;
  durstTick(spiel, 100);
  assert.equal(spiel.zustand.vorbei, false, "der Durst tötet nie");
});

test("Durst: das erste alkoholhaltige Getränk löscht ihn ganz, Wasser nicht", () => {
  const { spiel, ninkasi, meldungen } = ninkasiImSpiel();
  ninkasi.werte.durst.aktuell = stufen[2].ab;
  const riechwasser = tragen(spiel, ninkasi, "riechwasser");
  assert.equal(befehlGeben(spiel, { art: "trinken", gegenstandId: riechwasser.id }).ok, true);
  assert.ok(ninkasi.werte.durst.aktuell >= stufen[2].ab, "Wasser löscht nicht");
  const bier = tragen(spiel, ninkasi, "bier");
  assert.equal(befehlGeben(spiel, { art: "trinken", gegenstandId: bier.id }).ok, true);
  assert.equal(durststufe(ninkasi), null);
  assert.ok(ninkasi.werte.durst.aktuell < stufen[0].ab);
  assert.ok(meldungen.some((meldung) => meldung.art === "durst_geloescht"));
});

test("Durst: mit dem Aldehyd-Dehydrogenase-Mangel dürstet Ninkasi nach dem ersten Trunk nicht mehr", () => {
  const eigenschaften = vorgabeEigenschaften(daten);
  let punkte = eigenheitenPunkte(daten, ["aldh_mangel"]);
  for (const name of namenDerEigenschaften(daten)) while (punkte < 0 && eigenschaften[name] > daten.regeln.lernen.eigenschaftStart) { eigenschaften[name]--; punkte++; }
  const { spiel, ninkasi } = ninkasiImSpiel({ eigenschaften, eigenheiten: ["aldh_mangel"] });
  ninkasi.werte.pegel.aktuell = daten.wesen.ninkasi.stoffwechsel.stufen[0].ab;
  for (let i = 0; i < 3000; i++) holen("welttick", "stoffwechsel")(spiel), durstTick(spiel);
  assert.equal(ninkasi.werte.durst.aktuell, 0);
});

test("Durst: das Rasten hält an, wenn eine neue Stufe beginnt", () => {
  const { spiel, ninkasi } = ninkasiImSpiel();
  ninkasi.werte.lp.aktuell = 10;
  ninkasi.werte.durst.aktuell = stufen[0].ab - 3;
  const einstellungen = { ...vorgaben, rastenBis: ["lp"] };
  const { ablauf } = rastenBeginnen(spiel, einstellungen);
  let halt = null;
  for (let i = 0; i < 50 && !halt; i++) {
    const schritt = naechsterRastschritt(spiel, ablauf, einstellungen);
    if (schritt.halt) halt = schritt.halt;
    else befehlGeben(spiel, schritt.befehl);
  }
  assert.equal(halt, "durst");
  assert.equal(durststufe(ninkasi).name, "durstig");
});

test("Durst: Bier und gebraute Sude dienen dem Zweck durst, die KI findet sie", () => {
  const { spiel, ninkasi } = ninkasiImSpiel();
  ninkasi.inventar = [];
  assert.equal(nutzbefehl(spiel, ninkasi, "durst", ninkasi), null);
  const bier = tragen(spiel, ninkasi, "bier");
  assert.deepEqual(nutzbefehl(spiel, ninkasi, "durst", ninkasi), { art: "trinken", gegenstandId: bier.id });
  assert.ok(daten.gegenstaende.sud.trinkbar.zweck.includes("durst"));
});

test("Durst: die Datenprüfung verlangt den Wert, aufsteigende Stufen und ihre Texte", () => {
  const kaputt = structuredClone(rohdaten);
  delete kaputt.wesen.ninkasi.werte.durst;
  kaputt.wesen.ninkasi.stoffwechsel.durst = { stufen: [{ name: "gibt_es_nicht", ab: 10 }, { name: "durstig", ab: 5 }] };
  assert.throws(() => datenLaden(kaputt, { texte: texteDe }), (fehler) => {
    const text = String(fehler.meldungen ?? fehler.message);
    return text.includes("stoffwechsel.durst: braucht den Wert durst") && text.includes("stoffwechsel.durst.stufen muss eine Liste");
  });
  const ohneText = structuredClone(rohdaten);
  ohneText.wesen.ninkasi.stoffwechsel.durst.stufen[0].name = "gibt_es_nicht";
  assert.throws(() => datenLaden(ohneText, { texte: texteDe }), /durst\.gibt_es_nicht/);
});

test("Durst: Modifikatoren auf wachstum.durst lassen ihn langsamer wachsen, Bruchteile sammeln sich", () => {
  const { spiel, ninkasi } = ninkasiImSpiel();
  modifikatorHinzufuegen(ninkasi, { ziel: "wachstum.durst", art: "prozent", betrag: -50, quelle: "test" });
  durstTick(spiel, 10);
  assert.equal(ninkasi.werte.durst.aktuell, 5, "halb so schnell");
});

test("Durst: die Meldung kommt auch, wenn der Wert eine Stufe überspringt", () => {
  const { spiel, ninkasi, meldungen } = ninkasiImSpiel();
  modifikatorHinzufuegen(ninkasi, { ziel: "wachstum.durst", art: "prozent", betrag: 200, quelle: "test" });
  ninkasi.werte.durst.aktuell = stufen[0].ab - 1;
  durstTick(spiel);
  assert.equal(ninkasi.werte.durst.aktuell, stufen[0].ab + 2);
  assert.ok(meldungen.some((meldung) => meldung.art === "durst_steigt" && meldung.stufe === stufen[0].name));
});

test("Durst: Modifikatoren auf strafen.durst skalieren die Modifikatoren der Stufe", () => {
  const { spiel, ninkasi } = ninkasiImSpiel();
  const kostenVorher = zeitkosten(spiel, ninkasi, "bewegen");
  modifikatorHinzufuegen(ninkasi, { ziel: "strafen.durst", art: "prozent", betrag: -50, quelle: "test" });
  ninkasi.werte.durst.aktuell = stufen.at(-1).ab;
  const aufschlag = stufen.at(-1).modifikatoren.find((modifikator) => modifikator.ziel === "kosten.alle").betrag;
  assert.equal(zeitkosten(spiel, ninkasi, "bewegen"), Math.round((kostenVorher * (100 + aufschlag / 2)) / 100), "halber Aufschlag");
});

test("Durst mit zwei Waffen: Strafen des Dursts und Abzug der zweiten Hand fragen sich nicht im Kreis ab", () => {
  const { spiel, ninkasi } = ninkasiImSpiel();
  const genauigkeit = () => modifiziert(spiel, ninkasi, "genauigkeit", 100, { tags: ["zweite_hand"] });
  const kosten = () => modifiziert(spiel, ninkasi, "kosten.nahkampf", 100, { tags: ["zwei_waffen"] });
  const kostenAller = () => modifiziert(spiel, ninkasi, "kosten.alle", 100);
  ninkasi.ausgeruestet = [];
  for (let i = 0; i < 2; i++) ninkasi.ausgeruestet.push(tragen(spiel, ninkasi, "dolch").id);
  const nuechtern = [genauigkeit(), kosten()];
  assert.ok(nuechtern[0] < 100 && nuechtern[1] > 100, "die zweite Hand kostet Genauigkeit und Zeit");
  ninkasi.werte.durst.aktuell = stufen[0].ab;
  assert.deepEqual([genauigkeit(), kosten()], nuechtern, "der Abzug der zweiten Hand bleibt");
  assert.ok(kostenAller() > 100, "die Strafe des Dursts gilt daneben");
});
