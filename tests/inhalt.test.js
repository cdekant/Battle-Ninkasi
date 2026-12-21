// Zusammenführen der Inhalte (src/kern/zusammenfuegen.js), Grundgerüst und Probeinhalt (src/inhalt.js),
// siehe docs/Architektur.md, Inhalte als Daten
import { test } from "node:test";
import assert from "node:assert/strict";
import { datenZusammenfuegen, namenDesZusatzes } from "../src/kern/zusammenfuegen.js";
import { rohdaten, texteDe, probenamen, probentexte } from "../src/inhalt.js";
import grundgeruest from "../daten/index.js";
import probeinhalt from "../datenproben/index.js";
import texteGrund from "../sprache/de/texte.js";
import { datenLaden, neuesSpiel, befehlGeben } from "../src/kern/spiel.js";
import { lueckenFinden } from "../werkzeuge/luecken.js";
import { miniSpiel, wesen, spielerinSetzen, allesSichtbar } from "./hilfen.js";
import { holen } from "../src/kern/register.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { positionSetzen } from "../src/kern/zustand.js";
import { effektAnwenden } from "../src/kern/effekte.js";
import { versetzen } from "../src/systeme/bewegung.js";
import { hatZustand } from "../src/systeme/zustaende.js";
import { zielAufloesen } from "../src/systeme/zielauswahl.js";

const grundstock = {
  wesen: { held: { text: "a", werte: { lp: 3 } } },
  effekte: {},
  schichten: { oberflaechen: { pfuetze: { text: "p" } }, gase: {} },
  zeichen: { wesen: { held: { zeichen: "@" } } },
  abfolge: ["oben"],
  starttiefe: 0,
};

test("Zusammenführen: neue Einträge kommen dazu, auch eine Ebene tiefer in schichten und zeichen", () => {
  const ergebnis = datenZusammenfuegen(grundstock, {
    eintraege: { wesen: { ork: { text: "o" } }, schichten: { gase: { dampf: { text: "d" } } }, zeichen: { wesen: { ork: { zeichen: "o" } } } },
  });
  assert.deepEqual(Object.keys(ergebnis.wesen), ["held", "ork"]);
  assert.deepEqual(Object.keys(ergebnis.schichten.oberflaechen), ["pfuetze"]);
  assert.deepEqual(Object.keys(ergebnis.schichten.gase), ["dampf"]);
  assert.deepEqual(Object.keys(ergebnis.zeichen.wesen), ["held", "ork"]);
  assert.deepEqual(Object.keys(grundstock.wesen), ["held"], "der Grundstock bleibt unverändert");
});

test("Zusammenführen: ein Name, den der Grundstock schon hat, ist ein Fehler, auch verschachtelt", () => {
  assert.throws(() => datenZusammenfuegen(grundstock, { eintraege: { wesen: { held: {} } } }), /wesen\.held gibt es schon/);
  assert.throws(() => datenZusammenfuegen(grundstock, { eintraege: { schichten: { oberflaechen: { pfuetze: {} } } } }), /schichten\.oberflaechen\.pfuetze gibt es schon/);
});

test("Zusammenführen: ergaenzen setzt Felder an vorhandenen Einträgen, abfolge und starttiefe werden ersetzt", () => {
  const ergebnis = datenZusammenfuegen(grundstock, { ergaenzen: { wesen: { held: { faehigkeiten: ["blinzeln"] } } }, abfolge: ["oben", "unten"], starttiefe: 1 });
  assert.deepEqual(ergebnis.wesen.held, { text: "a", werte: { lp: 3 }, faehigkeiten: ["blinzeln"] });
  assert.deepEqual(ergebnis.abfolge, ["oben", "unten"]);
  assert.equal(ergebnis.starttiefe, 1);
  assert.throws(() => datenZusammenfuegen(grundstock, { ergaenzen: { wesen: { niemand: {} } } }), /kein Eintrag des Grundstocks/);
});

test("Zusammenführen: unbekannte Sammlungen und Teile sind Fehler", () => {
  assert.throws(() => datenZusammenfuegen(grundstock, { eintraege: { zauber: {} } }), /keine Sammlung des Grundstocks/);
  assert.throws(() => datenZusammenfuegen(grundstock, { regeln: {} }), /unbekannter Teil/);
});

test("Zusammenführen: namenDesZusatzes nennt die Namen je Sammlung", () => {
  assert.deepEqual(namenDesZusatzes({ eintraege: { wesen: { ork: {} }, schichten: { gase: { dampf: {} } } } }), { wesen: ["ork"], "schichten.gase": ["dampf"] });
});

test("Grundgerüst: lädt allein ohne Fehler, ein Lauf beginnt im Hub", () => {
  const daten = datenLaden(grundgeruest, { texte: texteGrund });
  const spiel = neuesSpiel(daten, 7);
  assert.equal(spiel.zustand.tiefe, 0);
  assert.equal(Object.keys(daten.wesen).join(), "ninkasi");
});

test("Inhalt: Grundgerüst und Probeinhalt zusammen, Ninkasi mit den Fähigkeiten des Probeinhalts", () => {
  assert.deepEqual(rohdaten.abfolge, probeinhalt.abfolge);
  assert.deepEqual(rohdaten.wesen.ninkasi.faehigkeiten, ["testfaehigkeit", "sprint", "gedankenstich", "schulterwurf"]);
  assert.deepEqual(grundgeruest.wesen.ninkasi.faehigkeiten, ["sprint"], "das Grundgerüst kennt nur den angeborenen Sprint");
  assert.ok(probenamen.wesen.includes("essigbakterium"));
  assert.ok(probentexte.includes("wesen.essigbakterium") && "wesen.essigbakterium" in texteDe);
  assert.ok(!("wesen.essigbakterium" in texteGrund));
});

test("Lücken: an echtem Inhalt Fehler, am Probeinhalt und ohne Angabe der Proben Warnung", () => {
  const daten = structuredClone(rohdaten);
  daten.effekte.echt_unbenutzt = { schritte: [{ baustein: "schaden", art: "stumpf", menge: 1 }] };
  daten.effekte.probe_unbenutzt = { schritte: [{ baustein: "schaden", art: "stumpf", menge: 1 }] };
  const namen = { ...probenamen, effekte: [...probenamen.effekte, "probe_unbenutzt"] };
  const stufe = (luecken, ort) => luecken.find((luecke) => luecke.ort === ort)?.stufe;
  const streng = lueckenFinden({ rohdaten: daten, probenamen: namen, probentexte });
  assert.equal(stufe(streng, "effekte.echt_unbenutzt"), "fehler");
  assert.equal(stufe(streng, "effekte.probe_unbenutzt"), "warnung");
  assert.equal(stufe(lueckenFinden({ rohdaten: daten }), "effekte.echt_unbenutzt"), "warnung");
});

test("Probegegner Schaummonster: sehr langsam, immer allein und so häufig wie die Essigbakterien, Schaumstoß angekündigt auf 2x2 Felder", () => {
  const daten = datenLaden(rohdaten, { texte: texteDe });
  const monster = daten.wesen.schaummonster;
  assert.ok(monster.kosten.bewegen >= 2.5 * daten.wesen.ninkasi.kosten.bewegen, "Ninkasi läuft ihm leicht davon");
  const eintraege = daten.populationen.keller.filter((eintrag) => eintrag.typ === "schaummonster");
  const bakterien = daten.populationen.keller.filter((eintrag) => eintrag.typ === "essigbakterium");
  assert.ok(eintraege.length > 0 && eintraege.every((eintrag) => !eintrag.rudel), "kein Rudel");
  const gewichtJeTiefe = (liste, tiefe) => liste.filter(({ tiefe: [von, bis] }) => von <= tiefe && tiefe <= bis).reduce((summe, { gewicht }) => summe + gewicht, 0);
  for (const tiefe of [1, 2, 3]) assert.ok(gewichtJeTiefe(eintraege, tiefe) >= gewichtJeTiefe(bakterien, tiefe), `Tiefe ${tiefe}`);
  const schaumstoss = daten.faehigkeiten.schaumstoss;
  assert.equal(schaumstoss.dauer.schritte, 3, "angekündigt: zwei Züge, um auszuweichen");
  assert.ok(schaumstoss.abklingzeit >= 400 && schaumstoss.abklingzeit <= 500, "Abklingzeit 4 bis 5 Runden");
  const eingeschaeumt = daten.zustaende.eingeschaeumt;
  assert.ok(eingeschaeumt.dauer >= 200 && eingeschaeumt.dauer <= 300, "verlangsamt 2 bis 3 Runden");
  assert.ok(eingeschaeumt.modifikatoren.some(({ ziel, betrag }) => ziel === "kosten.bewegen" && betrag > 0));
  const spiel = miniSpiel(["#######", "#.....#", "#.....#", "#.....#", "#######"]);
  const schaeumer = wesen(spiel, 1, 1, "verderber"), ziel = wesen(spiel, 3, 2, "ninkasi");
  const aufloesung = zielAufloesen(spiel, schaeumer, schaumstoss.ziel, { x: 3, y: 2 });
  assert.ok(aufloesung.ok);
  assert.deepEqual(aufloesung.felder.map(({ x, y }) => `${x},${y}`).sort(), ["3,2", "3,3", "4,2", "4,3"], "2x2 weg vom Monster");
  assert.deepEqual(aufloesung.betroffene, [ziel.id]);
  assert.equal(zielAufloesen(spiel, schaeumer, schaumstoss.ziel, { x: 4, y: 1 }).ok, false, "nicht weiter als zwei Felder");
});

test("Probegegner Schwanzmonster: stößt weg, hält auf 2 Felder fest, wirft Schleim; der Griff endet, wenn es sich entfernt", () => {
  const daten = datenLaden(rohdaten, { texte: texteDe });
  const vorlage = daten.wesen.schwanzmonster;
  assert.equal(vorlage.ep, daten.wesen.normwesen_3.ep, "Stärke 3 der Normierung");
  const spiel = miniSpiel(["#########", "#.......#", "#.......#", "#.......#", "#########"], { effekte: daten.effekte, zustaende: daten.zustaende, faehigkeiten: daten.faehigkeiten });
  const ninkasi = spielerinSetzen(spiel, 1, 2);
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  allesSichtbar(spiel);
  const monster = wesen(spiel, 3, 2, "verderber", 30, { ki: structuredClone(vorlage.ki), sicht: { reichweite: 7 }, faehigkeiten: [...vorlage.faehigkeiten], angriffe: vorlage.angriffe });
  const entscheiden = () => holen("ki", "jagen")(spiel, monster, monster.ki);
  assert.equal(entscheiden().faehigkeit, "schwanzgriff", "auf 2 Felder greift es zu");
  positionSetzen(spiel.zustand, monster, { x: 2, y: 2 });
  assert.equal(entscheiden().faehigkeit, "schwanzstoss", "daneben stößt es weg");
  positionSetzen(spiel.zustand, monster, { x: 3, y: 2 });
  monster.abklingendBis = { schwanzgriff: spiel.zustand.zeit + 1000 };
  assert.equal(entscheiden().faehigkeit, "schleimwurf", "der Griff klingt ab: Schleim");
  effektAnwenden(spiel, "schwanzgriff_treffer", { quelleId: monster.id, urheberId: monster.id, zielId: ninkasi.id, kettentiefe: 0 });
  assert.ok(hatZustand(ninkasi, "festgehalten"));
  assert.equal(ninkasi.zustaende.find((instanz) => instanz.name === "festgehalten").abstandHoechstens, 2, "auf 2 Felder gegriffen, hält es auf 2");
  versetzen(spiel, monster, { x: 4, y: 2 }, "schritt");
  assert.ok(!hatZustand(ninkasi, "festgehalten"), "auf 3 Felder lässt es los");
});

test("Probegegner Schleimmonster: Stärke 3, umschlingt und betäubt mit 25 % für einen halben Welttick", () => {
  const daten = datenLaden(rohdaten, { texte: texteDe });
  const monster = daten.wesen.schleimmonster;
  assert.equal(monster.ep, daten.wesen.normwesen_3.ep, "Stärke 3 der Normierung");
  const [umschlingen] = monster.angriffe;
  const zufall = daten.effekte[umschlingen.effekt].schritte.find(({ baustein }) => baustein === "zufall");
  assert.equal(zufall.chance, 25);
  assert.deepEqual(daten.effekte[zufall.effekt].schritte, [{ baustein: "betaeuben", dauer: 50, zustand: "betaeubt" }]);
});

test("Probeebenen Katakomben: finster, kleiner als der Keller gekammert, die Gegner werden je Tiefe im Mittel stärker", () => {
  const daten = datenLaden(rohdaten, { texte: texteDe });
  const { katakomben, keller } = daten.ebenen;
  const tiefen = daten.abfolge.flatMap((name, tiefe) => (name === "katakomben" ? [tiefe] : []));
  assert.ok(tiefen.length >= 2 && Math.min(...tiefen) > daten.abfolge.lastIndexOf("keller"), "unter dem Keller");
  assert.equal(katakomben.licht.grundhelligkeit, 0);
  assert.equal(katakomben.gegenstaendeNurInRaeumen, true);
  for (const mass of ["roomWidth", "roomHeight"]) assert.ok(katakomben.digger[mass][1] < keller.digger[mass][1], mass);
  // EP stehen für die Stärke der Normierung (regeln.normierung.staerken)
  const mittlereEp = (tabelle, tiefe) => {
    const eintraege = daten.populationen[tabelle].filter(({ tiefe: [von, bis] }) => von <= tiefe && tiefe <= bis);
    assert.ok(eintraege.length, `Tiefe ${tiefe} hat Gegner`);
    const summe = (wert) => eintraege.reduce((gesamt, eintrag) => gesamt + wert(eintrag), 0);
    return summe(({ typ, gewicht }) => gewicht * daten.wesen[typ].ep) / summe(({ gewicht }) => gewicht);
  };
  const folge = [mittlereEp("keller", Math.min(...tiefen) - 1), ...tiefen.map((tiefe) => mittlereEp("katakomben", tiefe))];
  for (let i = 1; i < folge.length; i++) assert.ok(folge[i] > folge[i - 1], `mittlere EP ${folge.join(", ")}`);
});
