import { test } from "node:test";
import assert from "node:assert/strict";
import { miniSpiel, wesen, meldungenMitschneiden, hakenFuerTest, gegenstandTragen } from "./hilfen.js";
import { holen } from "../src/kern/register.js";
import { zeitkosten } from "../src/kern/spiel.js";
import { effektAnwenden } from "../src/kern/effekte.js";
import { modifikatorHinzufuegen } from "../src/kern/werte.js";
import { zufallErzeugen, mitAnteil } from "../src/kern/zufall.js";
import { nahkampf, trefferanteil, anteilInProzent, schadenNachWiderstand, kampfwert, paradeAbklingzeit } from "../src/systeme/kampf.js";

const KARTE = [
  "#######",
  "#.....#",
  "#######",
];

const EFFEKTE = {
  hieb: { schritte: [{ baustein: "schaden", art: "stumpf", menge: 10 }] },
  klaps: { schritte: [{ baustein: "schaden", art: "stumpf", menge: 2 }] },
  saeurespritzer: { schritte: [{ baustein: "schaden", art: "saeure", menge: 10 }] },
  flamme: { schritte: [{ baustein: "schaden", art: "feuer", menge: 10 }], tags: ["magie"] },
  gedankenstoss: { schritte: [{ baustein: "trefferwurf", genauigkeit: 100, gegen: "willenskraft", effekt: "psischaden", sonst: "streifschuss" }] },
  psischaden: { schritte: [{ baustein: "schaden", art: "psi", menge: 8 }] },
  streifschuss: { schritte: [{ baustein: "schaden", art: "psi", menge: 4 }] },
  stich: { schritte: [{ baustein: "trefferwurf", genauigkeit: 100, effekt: "hieb" }] },
  durchbohren: { schritte: [{ baustein: "schaden", art: "stumpf", menge: 10 }], tags: ["ignoriert_ruestung"] },
  // Explosion: verfehlt sicher (Genauigkeit 0) bzw. trifft sicher (Genauigkeit SEHR_VIEL, dann geblockt), sonst halber Schaden
  explosion: { schritte: [{ baustein: "trefferwurf", genauigkeit: 0, effekt: "glut", sonst: "halbe_glut" }] },
  explosion_sicher: { schritte: [{ baustein: "trefferwurf", genauigkeit: 1_000_000_000, effekt: "glut", sonst: "halbe_glut" }] },
  glut: { schritte: [{ baustein: "schaden", art: "feuer", menge: 40 }] },
  halbe_glut: { schritte: [{ baustein: "schaden", art: "feuer", menge: 20 }] },
};

const SEHR_VIEL = 1_000_000_000;

function aufstellen({ angreifer = {}, ziel = {}, regeln } = {}) {
  const spiel = miniSpiel(KARTE, { effekte: EFFEKTE, regeln });
  const quelle = wesen(spiel, 1, 1, "ninkasi", 100, angreifer);
  const getroffenes = wesen(spiel, 2, 1, "feinde", 100, ziel);
  return { spiel, quelle, ziel: getroffenes };
}

function schadenDurch(effektName, aufstellung = {}, kontext = {}) {
  const { spiel, quelle, ziel } = aufstellen(aufstellung);
  const meldungen = meldungenMitschneiden(spiel);
  effektAnwenden(spiel, effektName, { quelleId: quelle.id, zielId: ziel.id, ...kontext });
  return { verlust: 100 - ziel.werte.lp.aktuell, meldung: meldungen.find((meldung) => meldung.art === "schaden"), meldungen };
}

test("mitAnteil würfelt exakt und lässt sichere Fälle aus", () => {
  const zufallszustand = zufallErzeugen(7);
  const vorher = [...zufallszustand];
  assert.equal(mitAnteil(zufallszustand, 0, 5), false);
  assert.equal(mitAnteil(zufallszustand, 5, 5), true);
  assert.deepEqual(zufallszustand, vorher, "kein Wurf");
  let treffer = 0;
  for (let i = 0; i < 3000; i++) if (mitAnteil(zufallszustand, 1, 3)) treffer++;
  assert.ok(treffer > 900 && treffer < 1100, `etwa ein Drittel, war ${treffer}`);
});

test("Trefferchance: Genauigkeit gegen Verteidigung und Grundverteidigung, nähert sich 0 und 100 % an", () => {
  const { spiel, quelle, ziel } = aufstellen({ ziel: { kampfwerte: { ausweichen: 20 } }, regeln: { kampf: { grundverteidigung: 20 } } });
  const anteil = (genauigkeit, tags) => trefferanteil(spiel, { quelle, ziel, genauigkeit, tags });
  assert.deepEqual(anteil(80), { zaehler: 80, nenner: 120 });
  assert.equal(anteilInProzent(80, 120), 67);
  const sehrGenau = anteil(10_000);
  assert.ok(sehrGenau.zaehler < sehrGenau.nenner, "nie sicher");
  assert.deepEqual(anteil(80, ["verfehlt_nie"]), { zaehler: 1, nenner: 1 });
  modifikatorHinzufuegen(quelle, { ziel: "genauigkeit", art: "plus", betrag: 40, quelle: "test" });
  modifikatorHinzufuegen(ziel, { ziel: "ausweichen", art: "plus", betrag: -100, quelle: "test" });
  assert.equal(kampfwert(spiel, ziel, "ausweichen"), 0, "nie unter 0");
  assert.deepEqual(anteil(80), { zaehler: 120, nenner: 140 });
});

test("ausweichen_des_ziels: die Angreiferin mindert das Ausweichen des Ziels, nicht die Grundverteidigung und nicht die Willenskraft", () => {
  const { spiel, quelle, ziel } = aufstellen({ ziel: { kampfwerte: { ausweichen: 80, willenskraft: 80 } }, regeln: { kampf: { grundverteidigung: 20 } } });
  const anteil = (gegen, tags = ["nahkampf"]) => trefferanteil(spiel, { quelle, ziel, genauigkeit: 90, gegen, tags });
  assert.deepEqual(anteil("ausweichen"), { zaehler: 90, nenner: 190 });
  modifikatorHinzufuegen(quelle, { ziel: "ausweichen_des_ziels", tag: "nahkampf", art: "prozent", betrag: -30, quelle: "test" });
  assert.deepEqual(anteil("ausweichen"), { zaehler: 90, nenner: 90 + 56 + 20 }, "80 mal 0,7, dazu die volle Grundverteidigung");
  assert.deepEqual(anteil("ausweichen", ["magie"]), { zaehler: 90, nenner: 190 }, "nur mit dem Tag des Modifikators");
  assert.deepEqual(anteil("willenskraft"), { zaehler: 90, nenner: 190 }, "Willenskraft bleibt");
  modifikatorHinzufuegen(quelle, { ziel: "ausweichen_des_ziels", art: "plus", betrag: -1000, quelle: "test" });
  assert.deepEqual(anteil("ausweichen"), { zaehler: 90, nenner: 110 }, "nie unter 0");
});

test("ruestung_bei_krit: die Angreiferin mindert die Rüstung des Ziels nur bei einem Krit", () => {
  const panzer = { kampfwerte: { ruestung: 4 } };
  const durchschlag = { modifikatoren: [{ ziel: "ruestung_bei_krit", art: "prozent", betrag: -50, quelle: "test" }] };
  assert.equal(schadenDurch("hieb", { angreifer: durchschlag, ziel: panzer }).verlust, 6, "ohne Krit volle Rüstung");
  const krit = schadenDurch("hieb", { angreifer: durchschlag, ziel: panzer }, { kritisch: true });
  assert.deepEqual([krit.verlust, krit.meldung.ruestungAbzug], [13, 2], "15 - 4 x 0,5");
  assert.equal(schadenDurch("hieb", { ziel: panzer }, { kritisch: true }).verlust, 11, "ohne Modifikator 15 - 4");
});

test("ruestung_des_ziels: die Angreiferin mindert die Rüstung des Ziels bei jedem Treffer, ruestung_bei_krit danach", () => {
  const panzer = { kampfwerte: { ruestung: 4 } };
  const faust = { modifikatoren: [{ ziel: "ruestung_des_ziels", tag: "waffenlos", art: "prozent", betrag: -50, quelle: "test" }] };
  const treffer = schadenDurch("hieb", { angreifer: faust, ziel: panzer }, { tags: ["waffenlos"] });
  assert.deepEqual([treffer.verlust, treffer.meldung.ruestungAbzug], [8, 2], "10 - 4 x 0,5, ohne Krit");
  assert.equal(schadenDurch("hieb", { angreifer: faust, ziel: panzer }, { tags: ["lange_klinge"] }).verlust, 6, "nur mit dem Tag des Modifikators");
  const beide = { modifikatoren: [...faust.modifikatoren, { ziel: "ruestung_bei_krit", art: "prozent", betrag: -50, quelle: "test" }] };
  assert.equal(schadenDurch("hieb", { angreifer: beide, ziel: panzer }, { tags: ["waffenlos"], kritisch: true }).verlust, 14, "15 - 4 x 0,5 x 0,5");
  assert.equal(schadenDurch("durchbohren", { angreifer: faust, ziel: panzer }, { tags: ["waffenlos"] }).verlust, 10, "ignoriert_ruestung bleibt");
});

test("widerstand_bei_krit: die Angreiferin mindert den positiven Widerstand des Ziels nur bei einem Krit", () => {
  const zaeh = { widerstaende: { stumpf: 100 } };
  const brecher = { modifikatoren: [{ ziel: "widerstand_bei_krit", tag: "psi", art: "prozent", betrag: -50, quelle: "test" }] };
  assert.equal(schadenDurch("hieb", { angreifer: brecher, ziel: zaeh }, { tags: ["psi"] }).verlust, 5, "ohne Krit voller Widerstand, 10 x 100/200");
  assert.equal(schadenDurch("hieb", { angreifer: brecher, ziel: zaeh }, { tags: ["psi"], kritisch: true }).verlust, 10, "Krit 15, Widerstand 50: 15 x 100/150");
  assert.equal(schadenDurch("hieb", { angreifer: brecher, ziel: zaeh }, { tags: ["magie"], kritisch: true }).verlust, 8, "nur mit dem Tag des Modifikators, 15 x 100/200");
  const verwundbar = { widerstaende: { stumpf: -50 } };
  assert.equal(schadenDurch("hieb", { angreifer: brecher, ziel: verwundbar }, { tags: ["psi"], kritisch: true }).verlust, 20, "Verwundbarkeit bleibt, 15 x 200/150");
  assert.equal(schadenDurch("hieb", { angreifer: brecher, ziel: { immun: ["stumpf"] } }, { tags: ["psi"], kritisch: true }).verlust, 0, "Immunität bleibt");
});

test("Gegen Willenskraft: der Baustein trefferwurf wirkt sonst den Ersatz", () => {
  const getroffen = schadenDurch("gedankenstoss", { ziel: { kampfwerte: { ausweichen: SEHR_VIEL } } });
  assert.equal(getroffen.verlust, 8, "Ausweichen zählt gegen Psi nicht");
  const abgewehrt = schadenDurch("gedankenstoss", { ziel: { kampfwerte: { willenskraft: SEHR_VIEL } } });
  assert.equal(abgewehrt.verlust, 4);
  assert.equal(abgewehrt.meldungen.find((meldung) => meldung.art === "verfehlt").grund, "ausgewichen");
});

test("Blocken fängt einen gelungenen Treffer ab, unblockbar umgeht es", () => {
  const { spiel, quelle, ziel } = aufstellen({ angreifer: { angriffe: [{ name: "hieb", genauigkeit: 100, effekt: "hieb" }] }, ziel: { kampfwerte: { blocken: SEHR_VIEL } } });
  const meldungen = meldungenMitschneiden(spiel);
  nahkampf(spiel, quelle, ziel);
  assert.equal(ziel.werte.lp.aktuell, 100);
  assert.equal(meldungen.find((meldung) => meldung.art === "verfehlt").grund, "geblockt");
  quelle.angriffe[0].tags = ["unblockbar"];
  nahkampf(spiel, quelle, ziel);
  assert.equal(ziel.werte.lp.aktuell, 90);
});

// Eine Waffe in die Hand des Wesens legen
function waffeAnlegen(spiel, traegerin, kosten = 50, belegt = 1) {
  const waffe = gegenstandTragen(spiel, traegerin, { ausruestung: { platz: "hand", belegt, angriffe: [{ name: "klinge", genauigkeit: 100, effekt: "hieb", kosten, tags: ["nahkampf", "kurze_klinge"] }] } });
  traegerin.ausgeruestet = [...(traegerin.ausgeruestet || []), waffe.id];
  return waffe;
}

test("Reaktion: gegen einen Angriff aus dem Verborgenen nur mit reaktionUeberraschung, nie gegen Wahrgenommene", () => {
  const angreifer = { angriffe: [{ name: "hieb", genauigkeit: SEHR_VIEL, effekt: "hieb" }] };
  const { spiel, quelle, ziel } = aufstellen({ angreifer, ziel: { kampfwerte: { reaktion: SEHR_VIEL } } });
  const meldungen = meldungenMitschneiden(spiel);
  nahkampf(spiel, quelle, ziel);
  assert.equal(ziel.werte.lp.aktuell, 90, "Reaktion allein hilft nicht gegen Überraschungen");
  modifikatorHinzufuegen(ziel, { ziel: "reaktionUeberraschung", art: "plus", betrag: 100, quelle: "test" });
  nahkampf(spiel, quelle, ziel);
  assert.equal(ziel.werte.lp.aktuell, 90, "das Ziel ohne Sicht nimmt die Angreiferin nicht wahr und reagiert");
  assert.equal(meldungen.filter((meldung) => meldung.art === "verfehlt").at(-1).grund, "reagiert");
  ziel.sicht = { reichweite: 5 };
  nahkampf(spiel, quelle, ziel);
  assert.equal(ziel.werte.lp.aktuell, 80, "wer die Angreiferin sieht, wird nicht überrascht");
});

test("Parieren: nur im Nahkampf mit einer Waffe in der Hand, nicht gegen unblockbar, danach Abklingzeit", () => {
  const angreifer = { angriffe: [{ name: "hieb", genauigkeit: 100, effekt: "hieb" }] };
  const { spiel, quelle, ziel } = aufstellen({ angreifer, ziel: { kampfwerte: { parieren: SEHR_VIEL } } });
  const meldungen = meldungenMitschneiden(spiel);
  nahkampf(spiel, quelle, ziel);
  assert.equal(ziel.werte.lp.aktuell, 90, "ohne Waffe kein Parieren");
  waffeAnlegen(spiel, ziel, 50);
  nahkampf(spiel, quelle, ziel);
  assert.equal(ziel.werte.lp.aktuell, 90);
  assert.equal(meldungen.filter((meldung) => meldung.art === "verfehlt").at(-1).grund, "pariert");
  assert.equal(ziel.paradeBereitAb, spiel.zustand.zeit + 25, "Hälfte der Kosten der Waffe");
  nahkampf(spiel, quelle, ziel);
  assert.equal(ziel.werte.lp.aktuell, 80, "in der Abklingzeit kein Parieren, auch nicht zur selben Zeit");
  spiel.zustand.zeit = ziel.paradeBereitAb;
  nahkampf(spiel, quelle, ziel);
  assert.equal(ziel.werte.lp.aktuell, 80, "danach wieder bereit");
  spiel.zustand.zeit = ziel.paradeBereitAb;
  effektAnwenden(spiel, "stich", { quelleId: quelle.id, zielId: ziel.id });
  assert.equal(ziel.werte.lp.aktuell, 70, "der Baustein trefferwurf ist kein Nahkampf");
  quelle.angriffe[0].tags = ["unblockbar"];
  nahkampf(spiel, quelle, ziel);
  assert.equal(ziel.werte.lp.aktuell, 60, "unblockbar");
});

test("Parieren: Abklingzeit nach der schnellsten Waffe, Modifikatoren mit dem Tag parieren kürzen sie", () => {
  const { spiel, ziel } = aufstellen();
  waffeAnlegen(spiel, ziel, 100, 2);
  assert.equal(paradeAbklingzeit(spiel, ziel), 50);
  modifikatorHinzufuegen(ziel, { ziel: "abklingzeit", tag: "parieren", art: "prozent", betrag: -50, quelle: "test" });
  assert.equal(paradeAbklingzeit(spiel, ziel), 25);
  const zweiWaffen = aufstellen();
  waffeAnlegen(zweiWaffen.spiel, zweiWaffen.ziel, 100);
  waffeAnlegen(zweiWaffen.spiel, zweiWaffen.ziel, 40);
  assert.equal(paradeAbklingzeit(zweiWaffen.spiel, zweiWaffen.ziel), 20, "die schnellere Waffe");
});

test("Riposte: nach einer Parade ein Gegenschlag mit der Waffe, auf eine Riposte folgt keine weitere", () => {
  const fechterin = { kampfwerte: { parieren: SEHR_VIEL }, modifikatoren: [{ ziel: "riposte", art: "plus", betrag: 100, quelle: "test" }] };
  const { spiel, quelle, ziel } = aufstellen({ angreifer: structuredClone(fechterin), ziel: structuredClone(fechterin) });
  waffeAnlegen(spiel, quelle, 50);
  waffeAnlegen(spiel, ziel, 50);
  const meldungen = meldungenMitschneiden(spiel);
  nahkampf(spiel, quelle, ziel);
  assert.equal(meldungen.filter((meldung) => meldung.art === "riposte").length, 1);
  assert.deepEqual(meldungen.filter((meldung) => meldung.art === "verfehlt").map((meldung) => meldung.grund), ["pariert", "pariert"], "die Riposte wird pariert, ohne Gegenriposte");
  const ohne = aufstellen({ angreifer: { angriffe: [{ name: "hieb", genauigkeit: 100, effekt: "hieb" }] }, ziel: structuredClone(fechterin) });
  waffeAnlegen(ohne.spiel, ohne.ziel, 50);
  nahkampf(ohne.spiel, ohne.quelle, ohne.ziel);
  assert.equal(ohne.quelle.werte.lp.aktuell, 90, "die Riposte trifft");
  assert.equal(ohne.ziel.werte.lp.aktuell, 100);
});

test("Krit: Faktor aus den Regeln, über Modifikatoren nach oben offen, vor der Rüstung", () => {
  const kritisch = { angriffe: [{ name: "hieb", genauigkeit: 100, effekt: "hieb" }], kampfwerte: { kritchance: SEHR_VIEL } };
  const { spiel, quelle, ziel } = aufstellen({ angreifer: kritisch });
  const meldungen = meldungenMitschneiden(spiel);
  nahkampf(spiel, quelle, ziel);
  assert.equal(ziel.werte.lp.aktuell, 85, "x1,5");
  assert.equal(meldungen.find((meldung) => meldung.art === "schaden").kritisch, true);
  modifikatorHinzufuegen(quelle, { ziel: "kritfaktor", art: "plus", betrag: 150, quelle: "test" });
  nahkampf(spiel, quelle, ziel);
  assert.equal(ziel.werte.lp.aktuell, 55, "x3");
  const gepanzert = aufstellen({ angreifer: kritisch, ziel: { kampfwerte: { ruestung: 3 } } });
  nahkampf(gepanzert.spiel, gepanzert.quelle, gepanzert.ziel);
  assert.equal(gepanzert.ziel.werte.lp.aktuell, 88, "15 - 3");
});

test("Ohne Kritchance kein Krit", () => {
  const { spiel, quelle, ziel } = aufstellen({ angreifer: { angriffe: [{ name: "hieb", genauigkeit: 100, effekt: "hieb" }] } });
  for (let i = 0; i < 5; i++) nahkampf(spiel, quelle, ziel);
  assert.equal(ziel.werte.lp.aktuell, 50);
});

test("Rüstung: fester Abzug gegen körperliche Arten, ruestung.<art> gegen andere, mindestens 1 Schaden", () => {
  const panzer = { kampfwerte: { ruestung: 3 } };
  assert.equal(schadenDurch("hieb", { ziel: panzer }).verlust, 7);
  assert.equal(schadenDurch("hieb", { ziel: panzer }).meldung.ruestungAbzug, 3);
  assert.equal(schadenDurch("saeurespritzer", { ziel: panzer }).verlust, 10, "gegen Säure hilft ruestung nicht");
  const schuerze = { ...panzer, modifikatoren: [{ ziel: "ruestung.saeure", art: "plus", betrag: 4, quelle: "schuerze" }] };
  assert.equal(schadenDurch("saeurespritzer", { ziel: schuerze }).verlust, 6);
  assert.equal(schadenDurch("hieb", { ziel: schuerze }).verlust, 7, "ruestung.saeure nicht gegen Stumpfes");
  assert.equal(schadenDurch("klaps", { ziel: { kampfwerte: { ruestung: 50 } } }).verlust, 1);
  assert.equal(schadenDurch("durchbohren", { ziel: panzer }).verlust, 10);
});

test("Widerstand nähert sich dem vollen Schutz an, Verwundbarkeit dem Doppelten", () => {
  assert.equal(schadenNachWiderstand(100, 100, 100), 50);
  assert.equal(schadenNachWiderstand(100, 300, 100), 25);
  assert.equal(schadenNachWiderstand(100, 9900, 100), 1);
  assert.equal(schadenNachWiderstand(100, -100, 100), 150);
  assert.equal(schadenNachWiderstand(100, -9900, 100), 199);
  assert.equal(schadenDurch("saeurespritzer", { ziel: { widerstaende: { saeure: 100 } } }).verlust, 5);
  assert.equal(schadenDurch("hieb", { ziel: { widerstaende: { saeure: 100 } } }).verlust, 10, "nur gegen die eigene Art");
  assert.equal(schadenDurch("flamme", { ziel: { widerstaende: { feuer: -100 } } }).verlust, 15);
  const quellen = [{ ziel: "widerstand", tag: "feuer", art: "plus", betrag: 100, quelle: "a" }, { ziel: "widerstand", tag: "feuer", art: "plus", betrag: 200, quelle: "b" }];
  assert.equal(schadenDurch("flamme", { ziel: { modifikatoren: quellen } }).verlust, 3, "Punkte addieren sich: 10 x 100 / 400");
});

test("Immunität ergibt genau 0 und wird gemeldet", () => {
  const { verlust, meldung } = schadenDurch("saeurespritzer", { ziel: { immun: ["saeure"] } });
  assert.equal(verlust, 0);
  assert.equal(meldung.immun, true);
  assert.equal(meldung.schadensart, "saeure");
  const ueberModifikator = { modifikatoren: [{ ziel: "immunitaet", tag: "feuer", art: "setzen", betrag: 1, quelle: "test" }] };
  assert.equal(schadenDurch("flamme", { ziel: ueberModifikator }).verlust, 0);
  assert.equal(schadenDurch("hieb", { ziel: ueberModifikator }).verlust, 10);
});

test("Schaden des Angreifers: Tags der Schadensart und des Mittels, Reihenfolge Angreifer, Rüstung, Widerstand", () => {
  const feuerbonus = [{ ziel: "schaden", tag: "feuer", art: "prozent", betrag: 50, quelle: "a" }, { ziel: "schaden", tag: "magie", art: "plus", betrag: 2, quelle: "b" }];
  assert.equal(schadenDurch("flamme", { angreifer: { modifikatoren: feuerbonus } }).verlust, 18, "(10 + 2) x 1,5");
  assert.equal(schadenDurch("hieb", { angreifer: { modifikatoren: feuerbonus } }).verlust, 10);
  const alles = { angreifer: { modifikatoren: [{ ziel: "schaden", art: "plus", betrag: 10, quelle: "a" }] }, ziel: { kampfwerte: { ruestung: 4 }, widerstaende: { stumpf: 100 } } };
  assert.equal(schadenDurch("hieb", alles).verlust, 8, "(20 - 4) / 2");
});

const BISS = { name: "biss", genauigkeit: 100, effekt: "klaps" };
const STOSS = { name: "stoss", genauigkeit: 100, effekt: "hieb" };

test("Angriffsprofile: alle nacheinander in einer Aktion, jedes mit eigenem Wurf und Mittel", () => {
  const { spiel, quelle, ziel } = aufstellen({ angreifer: { angriffe: [BISS, STOSS] } });
  const meldungen = meldungenMitschneiden(spiel);
  nahkampf(spiel, quelle, ziel);
  assert.equal(ziel.werte.lp.aktuell, 88);
  assert.equal(meldungen.filter((meldung) => meldung.art === "schaden").length, 2);
  assert.deepEqual(ziel.letzterVerlust.mittel, { art: "angriff", name: "stoss" });
});

test("chance je Profil; kommt keines zum Zug, greift das erste", () => {
  const selten = aufstellen({ angreifer: { angriffe: [BISS, { ...STOSS, chance: 0 }] } });
  nahkampf(selten.spiel, selten.quelle, selten.ziel);
  assert.equal(selten.ziel.werte.lp.aktuell, 98, "nur der Biss");
  const nurSelten = aufstellen({ angreifer: { angriffe: [{ ...STOSS, chance: 0 }, { ...BISS, chance: 0 }] } });
  nahkampf(nurSelten.spiel, nurSelten.quelle, nurSelten.ziel);
  assert.equal(nurSelten.ziel.werte.lp.aktuell, 90, "das erste Profil");
});

test("profilchance: Modifikatoren mit den Tags des Profils heben seine chance, bei 0 ohne Wurf", () => {
  const { spiel, quelle, ziel } = aufstellen({ angreifer: { angriffe: [BISS, { ...STOSS, chance: 0, tags: ["tritt"] }] } });
  const ohneTritt = aufstellen({ angreifer: { angriffe: [BISS] } });
  nahkampf(spiel, quelle, ziel);
  nahkampf(ohneTritt.spiel, ohneTritt.quelle, ohneTritt.ziel);
  assert.equal(ziel.werte.lp.aktuell, 98, "nur der Biss");
  assert.deepEqual(spiel.zustand.zufallszustand, ohneTritt.spiel.zustand.zufallszustand, "chance 0 kostet keinen Wurf");
  modifikatorHinzufuegen(quelle, { ziel: "profilchance", tag: "biss", art: "plus", betrag: 100, quelle: "test" });
  nahkampf(spiel, quelle, ziel);
  assert.equal(ziel.werte.lp.aktuell, 96, "ein anderer Tag hebt nichts");
  modifikatorHinzufuegen(quelle, { ziel: "profilchance", tag: "tritt", art: "plus", betrag: 100, quelle: "test" });
  nahkampf(spiel, quelle, ziel);
  assert.equal(ziel.werte.lp.aktuell, 84, "Biss und Stoß");
});

test("Zeitkosten: die Aktion kostet so viel wie ihr langsamstes Profil, Modifikatoren wirken darauf", () => {
  const { spiel, quelle, ziel } = aufstellen({ angreifer: { angriffe: [{ ...BISS, kosten: 70 }, { ...STOSS, kosten: 150 }] } });
  assert.equal(nahkampf(spiel, quelle, ziel), 150);
  const flink = aufstellen({ angreifer: { angriffe: [{ ...BISS, kosten: 70 }] } });
  const ergebnis = holen("befehle", "bewegen").ausfuehren(flink.spiel, flink.quelle, { art: "bewegen", dx: 1, dy: 0 });
  assert.deepEqual(ergebnis, { aktion: "nahkampf", grundkosten: 70, umstaende: { tags: BISS.tags || [] } });
  modifikatorHinzufuegen(flink.quelle, { ziel: "kosten.nahkampf", art: "prozent", betrag: -10, quelle: "test" });
  assert.equal(zeitkosten(flink.spiel, flink.quelle, ergebnis.aktion, ergebnis.umstaende, ergebnis.grundkosten), 63);
  const ohneKosten = aufstellen({ angreifer: { angriffe: [BISS] } });
  assert.equal(nahkampf(ohneKosten.spiel, ohneKosten.quelle, ohneKosten.ziel), ohneKosten.spiel.daten.aktionen.nahkampf);
});

test("Zeitkosten mit den Tags des langsamsten Profils: das Tempo einer Gattung wirkt nur, wenn ihr Profil die Dauer bestimmt", () => {
  const langsamerStoss = { ...STOSS, kosten: 150, tags: ["nahkampf", "wucht"] };
  const { spiel, quelle } = aufstellen({ angreifer: { angriffe: [{ ...BISS, kosten: 70, tags: ["nahkampf", "kurze_klinge"] }, langsamerStoss] } });
  const befehl = { art: "bewegen", dx: 1, dy: 0 };
  modifikatorHinzufuegen(quelle, { ziel: "kosten.nahkampf", tag: "wucht", art: "prozent", betrag: -20, quelle: "test" });
  modifikatorHinzufuegen(quelle, { ziel: "kosten.nahkampf", tag: "kurze_klinge", art: "prozent", betrag: -50, quelle: "test" });
  const ergebnis = holen("befehle", "bewegen").ausfuehren(spiel, quelle, befehl);
  assert.deepEqual(ergebnis.umstaende.tags, ["nahkampf", "wucht"], "nur die Tags des langsamsten Profils");
  assert.equal(zeitkosten(spiel, quelle, ergebnis.aktion, ergebnis.umstaende, ergebnis.grundkosten), 120, "150 mal 0,8, die kurze Klinge zählt nicht");
  const gleich = aufstellen({ angreifer: { angriffe: [{ ...BISS, kosten: 100, tags: ["nahkampf", "kurze_klinge"] }, { ...STOSS, kosten: 100, tags: ["nahkampf", "wucht"] }] } });
  const beide = holen("befehle", "bewegen").ausfuehren(gleich.spiel, gleich.quelle, befehl);
  assert.deepEqual([...beide.umstaende.tags].sort(), ["kurze_klinge", "nahkampf", "wucht"], "gleich langsame Profile: Tags vereinigt");
});

test("Tempo je Wesen: kosten am Wesen ersetzen die Vorgabe, ein Profil mit eigenen kosten geht vor", () => {
  const { spiel, quelle, ziel } = aufstellen({ angreifer: { angriffe: [BISS], kosten: { bewegen: 120, nahkampf: 80 } } });
  assert.equal(zeitkosten(spiel, quelle, "bewegen"), 120);
  assert.equal(zeitkosten(spiel, quelle, "warten"), spiel.daten.aktionen.warten, "ohne Angabe die Vorgabe");
  assert.equal(nahkampf(spiel, quelle, ziel), 80, "Profil ohne kosten: kosten.nahkampf des Wesens");
  quelle.angriffe = [{ ...BISS, kosten: 50 }];
  assert.equal(nahkampf(spiel, quelle, ziel), 50);
  modifikatorHinzufuegen(quelle, { ziel: "kosten.bewegen", art: "prozent", betrag: -50, quelle: "test" });
  assert.equal(zeitkosten(spiel, quelle, "bewegen"), 60, "Modifikatoren wirken auf das eigene Tempo");
});

test("Weitere Profile lassen ein Ziel ohne Lebenswert aus", () => {
  const { spiel, quelle, ziel } = aufstellen({ angreifer: { angriffe: [{ ...STOSS, effekt: "hieb" }, BISS] } });
  ziel.werte.lp.aktuell = 10;
  const meldungen = meldungenMitschneiden(spiel);
  nahkampf(spiel, quelle, ziel);
  assert.equal(ziel.werte.lp.aktuell, 0);
  assert.equal(meldungen.filter((meldung) => meldung.art === "schaden").length, 1);
});

test("vor_angriff: ein Abbruch lässt den einzelnen Angriff aus", (t) => {
  const { spiel, quelle, ziel } = aufstellen({ angreifer: { angriffe: [BISS, STOSS] } });
  const gesehen = [];
  hakenFuerTest(t, "vor_angriff", (spiel, kontext) => {
    gesehen.push(kontext.angriff);
    if (kontext.angriff === "stoss") kontext.abgebrochen = true;
  });
  nahkampf(spiel, quelle, ziel);
  assert.deepEqual(gesehen, ["biss", "stoss"]);
  assert.equal(ziel.werte.lp.aktuell, 98);
});

test("Meldungen nennen Trefferchance und Kritfaktor für das Kampflog", () => {
  const kritisch = { angriffe: [{ name: "hieb", genauigkeit: 100, effekt: "hieb" }], kampfwerte: { kritchance: SEHR_VIEL } };
  const { spiel, quelle, ziel } = aufstellen({ angreifer: kritisch, ziel: { kampfwerte: { ausweichen: 100 } } });
  const meldungen = meldungenMitschneiden(spiel);
  nahkampf(spiel, quelle, ziel);
  const meldung = meldungen.find((eintrag) => eintrag.art === "schaden" || eintrag.art === "verfehlt");
  assert.equal(meldung.trefferchance, 50);
  if (meldung.art === "schaden") assert.equal(meldung.kritfaktor, 150);
  const ohneKrit = schadenDurch("gedankenstoss", { ziel: { kampfwerte: { ausweichen: SEHR_VIEL } } });
  assert.equal(ohneKrit.meldung.kritfaktor, null, "ohne Krit kein Faktor");
  assert.equal(typeof ohneKrit.meldung.trefferchance, "number", "Trefferchance des Bausteins trefferwurf");
  const direkt = schadenDurch("hieb");
  assert.equal(direkt.meldung.trefferchance, null, "ohne Trefferwurf keine Chance");
});

test("Entrinnen: nach einem Ausweichen gegen eine Fläche mindert entrinnenSchaden den Effekt sonst, ohne Fläche und nach dem Blocken nicht", () => {
  const entrinnend = () => ({ modifikatoren: [{ ziel: "entrinnenSchaden", art: "prozent", betrag: -50, quelle: "test" }] });
  assert.equal(schadenDurch("explosion", { ziel: entrinnend() }, { tags: ["flaeche"] }).verlust, 10, "die Hälfte vom halben Schaden");
  assert.equal(schadenDurch("explosion", { ziel: entrinnend() }).verlust, 20, "ohne Tag flaeche keine Fläche");
  assert.equal(schadenDurch("explosion", {}, { tags: ["flaeche"] }).verlust, 20, "ohne Skill der halbe Schaden");
  const geblockt = schadenDurch("explosion_sicher", { ziel: { ...entrinnend(), kampfwerte: { blocken: SEHR_VIEL } } }, { tags: ["flaeche"] });
  assert.equal(geblockt.meldungen.find((meldung) => meldung.art === "verfehlt").grund, "geblockt");
  assert.equal(geblockt.verlust, 20, "nur das Ausweichen zählt");
});

test("Entrinnen: entrinnenChance lässt den Effekt sonst ganz aus (Meldung entronnen), bei 0 wird nicht gewürfelt", () => {
  const ganz = schadenDurch("explosion", { ziel: { modifikatoren: [{ ziel: "entrinnenChance", art: "plus", betrag: 100, quelle: "test" }] } }, { tags: ["flaeche"] });
  assert.equal(ganz.verlust, 0);
  assert.equal(ganz.meldungen.filter((meldung) => meldung.art === "entronnen").length, 1);
  const { spiel, quelle, ziel } = aufstellen();
  const vorher = [...spiel.zustand.zufallszustand];
  effektAnwenden(spiel, "explosion", { quelleId: quelle.id, zielId: ziel.id, tags: ["flaeche"] });
  assert.deepEqual(spiel.zustand.zufallszustand, vorher, "Genauigkeit 0 und Chance 0 würfeln nicht");
  assert.equal(ziel.werte.lp.aktuell, 80);
});
