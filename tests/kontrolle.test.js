// Disziplin Kontrolle (daten/skills.js) und ihre Mechanik: Vermächtnis (systeme/vermaechtnis.js), Friede der Liebe und
// ruhender Zorn (systeme/fraktionen.js), EP über Beherrschte (systeme/lernen.js), dazu die Fähigkeiten des Probeinhalts
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { rohdaten, texteDe as texte } from "../src/inhalt.js";
import { miniSpiel, wesen, meldungenMitschneiden, weltLaufenLassen, gegenstandTragen } from "./hilfen.js";
import { datenLaden, neuesSpiel, befehlGeben } from "../src/kern/spiel.js";
import { effektAnwenden } from "../src/kern/effekte.js";
import { vorgangAbschliessen } from "../src/kern/vorgang.js";
import { modifiziert, modifikatorHinzufuegen } from "../src/kern/werte.js";
import { spielerin, kiVon, fraktionVon, istBeherrschtVon } from "../src/kern/zustand.js";
import { holen } from "../src/kern/register.js";
import { zustandSetzen, zustandBeenden, hatZustand } from "../src/systeme/zustaende.js";
import { trefferwurf } from "../src/systeme/kampf.js";
import { beziehungZwischen, urheberVon } from "../src/systeme/fraktionen.js";
import { vermaechtnischance } from "../src/systeme/vermaechtnis.js";
import { feindeInDerArena } from "../src/systeme/arena.js";
import { kontrolleUeber } from "../src/systeme/untersuchen.js";
import { verbrauchVon, fehlendeStufen } from "../src/systeme/faehigkeiten.js";
import { verbesserndeSkills } from "../src/systeme/verbesserung.js";
import { schwellenVon, skillVon } from "../src/systeme/skills.js";

const DATEN = datenLaden(rohdaten, { texte });
const KARTE = ["###########", "#.........#", "#.........#", "###########"];
const KONTROLLE = ["psi", "gedankenkontrolle"];
const VERMAECHTNIS = { ziel: "vermaechtnis", tag: "gedankenkontrolle", art: "plus", betrag: 100 };
const HINGABE = { ziel: "zustandskraft", tag: "gedankenkontrolle", art: "prozent", betrag: 100 };

// Ninkasi links, Gegner auf den Feldern [x, y], mit Zuständen und Effekten des Spielinhalts
function aufbau(felder, modifikatoren = []) {
  const spiel = miniSpiel(KARTE, { zustaende: DATEN.zustaende, effekte: { ...DATEN.effekte, toedlich: { schritte: [{ baustein: "schaden", menge: 1000 }] } } });
  const ninkasi = wesen(spiel, 1, 1, "ninkasi", 20);
  spiel.zustand.spielerinId = ninkasi.id;
  for (const modifikator of modifikatoren) modifikatorHinzufuegen(ninkasi, { quelle: "test", ...modifikator });
  return { spiel, ninkasi, gegner: felder.map(([x, y]) => wesen(spiel, x, y, "gegner", 20)) };
}
const wirken = (spiel, ninkasi, ziel, name = "beherrschung") => effektAnwenden(spiel, `kontrolle_${name}_treffer`, { quelleId: ninkasi.id, zielId: ziel.id, tags: KONTROLLE });
function toeten(spiel, taeterin, opfer) {
  effektAnwenden(spiel, "toedlich", { quelleId: taeterin.id, zielId: opfer.id });
  vorgangAbschliessen(spiel);
  assert.equal(spiel.zustand.entitaeten[opfer.id], undefined);
}
const getragen = (ziel, name = "beherrschung") => ziel.zustaende?.find((instanz) => instanz.name === name);
const zu = (spiel, wer, wem) => beziehungZwischen(spiel, urheberVon(wer), wem);

test("Beherrschung: kämpft für Ninkasi und härter, mit Hingabe noch härter; danach wieder Feind", () => {
  for (const [modifikatoren, schaden] of [[[], 140], [[HINGABE], 180]]) {
    const { spiel, ninkasi, gegner: [ziel, anderer] } = aufbau([[4, 1], [6, 1]], modifikatoren);
    wirken(spiel, ninkasi, ziel);
    assert.deepEqual([zu(spiel, ninkasi, ziel), zu(spiel, ziel, anderer), zu(spiel, anderer, ziel)], ["verbuendet", "feind", "feind"]);
    assert.ok(istBeherrschtVon(ziel, ninkasi.id) && !istBeherrschtVon(anderer, ninkasi.id));
    assert.equal(modifiziert(spiel, ziel, "schaden", 100), schaden);
    weltLaufenLassen(spiel, 401);
    assert.equal(zu(spiel, ninkasi, ziel), "feind");
    assert.equal(istBeherrschtVon(ziel, ninkasi.id), false);
  }
});

test("Zwietracht: mit allen verfeindet, auch mit Ninkasi, und nicht von ihr beherrscht", () => {
  const { spiel, ninkasi, gegner: [ziel, anderer] } = aufbau([[4, 1], [5, 1]]);
  wirken(spiel, ninkasi, ziel, "zwietracht");
  assert.deepEqual([zu(spiel, ninkasi, ziel), zu(spiel, anderer, ziel)], ["feind", "feind"]);
  assert.equal(istBeherrschtVon(ziel, ninkasi.id), false);
});

test("Liebe: Friede nur mit der Urheberin, ein Angriff beendet sie; mit voller Hingabe hält sie, ohne Zorn", () => {
  const { spiel, ninkasi, gegner: [ziel, gefaehrte] } = aufbau([[4, 1], [6, 1]]);
  wirken(spiel, ninkasi, ziel, "liebe");
  assert.deepEqual([zu(spiel, ninkasi, ziel), zu(spiel, ziel, ninkasi), zu(spiel, ziel, gefaehrte)], ["neutral", "neutral", "verbuendet"]);
  assert.equal(fraktionVon(ziel), "gegner");
  const instanz = getragen(ziel, "liebe");
  assert.equal(instanz.ende - instanz.beginn, 800);
  trefferwurf(spiel, { quelle: ninkasi, ziel, genauigkeit: 100 });
  assert.equal(hatZustand(ziel, "liebe"), false);
  assert.equal(zu(spiel, ninkasi, ziel), "feind");
  const treu = aufbau([[4, 1]], [HINGABE]);
  wirken(treu.spiel, treu.ninkasi, treu.gegner[0], "liebe");
  effektAnwenden(treu.spiel, "gedankenstich_treffer" in DATEN.effekte ? "gedankenstich_treffer" : "gedankenstich", { quelleId: treu.ninkasi.id, zielId: treu.gegner[0].id });
  trefferwurf(treu.spiel, { quelle: treu.ninkasi, ziel: treu.gegner[0], genauigkeit: 100 });
  assert.equal(hatZustand(treu.gegner[0], "liebe"), true);
  assert.equal(treu.gegner[0].zornAuf, undefined);
});

test("Zorn ruht, solange die Kontrolle wirkt, und kehrt danach zurück", () => {
  const { spiel, ninkasi, gegner: [ziel] } = aufbau([[4, 1]]);
  ziel.zornAuf = [ninkasi.id];
  wirken(spiel, ninkasi, ziel);
  assert.equal(zu(spiel, ninkasi, ziel), "verbuendet");
  zustandBeenden(spiel, ziel, getragen(ziel), "entfernt");
  assert.equal(zu(spiel, ninkasi, ziel), "feind");
  wirken(spiel, ninkasi, ziel, "liebe");
  assert.equal(zu(spiel, ninkasi, ziel), "neutral");
});

test("Vermächtnis: wer die Kontrollierte tötet, verfällt derselben Kontrolle, mit voller Dauer und Kraft, auch aus der Ferne", () => {
  const { spiel, ninkasi, gegner: [opfer, naher, taeterin] } = aufbau([[4, 1], [5, 1], [9, 2]], [VERMAECHTNIS, HINGABE]);
  const meldungen = meldungenMitschneiden(spiel);
  wirken(spiel, ninkasi, opfer);
  weltLaufenLassen(spiel, 200);
  toeten(spiel, taeterin, opfer);
  const instanz = getragen(taeterin);
  assert.deepEqual([instanz.ende - instanz.beginn, instanz.kraft, instanz.spruenge, instanz.quelleId], [400, 200, 1, ninkasi.id]);
  assert.equal(zu(spiel, ninkasi, taeterin), "verbuendet");
  assert.equal(hatZustand(naher, "beherrschung"), false, "nicht der Nächste, die Täterin");
  assert.equal(meldungen.filter((meldung) => meldung.art === "zustand_vererbt").length, 1);
});

test("Vermächtnis: nicht ohne Skill, nicht durch Ninkasi, nicht an Immune, nicht mit fremden Tags; Zwietracht vererbt sich", () => {
  const faelle = [
    ["ohne Skill", [], "beherrschung", ({ gegner }) => gegner[1], false],
    ["Ninkasi tötet selbst", [VERMAECHTNIS], "beherrschung", ({ ninkasi }) => ninkasi, false],
    ["immun", [VERMAECHTNIS], "beherrschung", ({ gegner }) => { gegner[1].immunGegenZustaende = ["geist"]; return gegner[1]; }, false],
    ["Zwietracht", [VERMAECHTNIS], "zwietracht", ({ gegner }) => gegner[1], true],
  ];
  for (const [name, modifikatoren, zustand, waehlen, erwartet] of faelle) {
    const spielstand = aufbau([[4, 1], [5, 1]], modifikatoren);
    const taeterin = waehlen(spielstand);
    wirken(spielstand.spiel, spielstand.ninkasi, spielstand.gegner[0], zustand);
    toeten(spielstand.spiel, taeterin, spielstand.gegner[0]);
    assert.equal(hatZustand(taeterin, zustand), erwartet, name);
  }
  const fremd = aufbau([[4, 1], [5, 1]], [VERMAECHTNIS]);
  zustandSetzen(fremd.spiel, fremd.gegner[0], "traegheit", { quelleId: fremd.ninkasi.id });
  toeten(fremd.spiel, fremd.gegner[1], fremd.gegner[0]);
  assert.equal(hatZustand(fremd.gegner[1], "traegheit"), false, "der Bann vererbt sich nicht");
});

test("Vermächtnis: jedes weitere Mal halb so oft", () => {
  const { spiel, ninkasi } = aufbau([], [VERMAECHTNIS]);
  assert.deepEqual([0, 1, 2, 3, 7].map((spruenge) => vermaechtnischance(spiel, ninkasi, DATEN.zustaende.beherrschung, spruenge)), [100, 50, 25, 12, 0]);
});

test("Zeichen auf der Karte: Restdauer in angefangenen Runden und Beziehung, nur unter Ninkasis Kontrolle", () => {
  const { spiel, ninkasi, gegner: [ziel, anderer] } = aufbau([[4, 1], [6, 1]]);
  wirken(spiel, ninkasi, ziel);
  assert.deepEqual(kontrolleUeber(spiel, ziel), { runden: 4, beziehung: "verbuendet" });
  spiel.zustand.zeit = 350;
  assert.equal(kontrolleUeber(spiel, ziel).runden, 1);
  assert.equal(kontrolleUeber(spiel, anderer), null);
  zustandSetzen(spiel, anderer, "beherrschung", { quelleId: ziel.id });
  assert.equal(kontrolleUeber(spiel, anderer), null, "von jemand anderem");
});

const echtesSpiel = (optionen) => {
  const spiel = neuesSpiel(DATEN, 1, optionen);
  return { spiel, ninkasi: spielerin(spiel.zustand) };
};

test("EP: was eine Beherrschte tötet, bringt Ninkasi die vollen EP; Fremde und Zerstrittene bringen keine", () => {
  for (const [name, erwartet] of [["beherrschung", 140], ["zwietracht", 0], [null, 0]]) {
    const { spiel, ninkasi } = echtesSpiel(); // in der Arena gibt es keine EP
    const [taeterin, opfer] = [1, 2].map((dx) => wesen(spiel, ninkasi.position.x + dx, ninkasi.position.y, "verderber", 20));
    opfer.ep = 140;
    if (name) zustandSetzen(spiel, taeterin, name, { quelleId: ninkasi.id });
    const vorher = ninkasi.epGuthaben ?? 0;
    opfer.werte.lp.aktuell = 1;
    effektAnwenden(spiel, "normschlag_5", { quelleId: taeterin.id, zielId: opfer.id });
    vorgangAbschliessen(spiel);
    assert.equal(spiel.zustand.entitaeten[opfer.id], undefined);
    assert.equal((ninkasi.epGuthaben ?? 0) - vorher, erwartet, String(name));
  }
});

test("Arena: wer den letzten Gegner nur beherrscht oder in Liebe hält, hat noch nicht gewonnen", () => {
  for (const name of ["beherrschung", "zwietracht", "liebe"]) {
    const { spiel, ninkasi } = echtesSpiel({ spielart: "arena", arena: { karte: "arena_offen", wellen: [[{ typ: "normwesen_3" }]] } });
    zustandSetzen(spiel, feindeInDerArena(spiel)[0], name, { quelleId: ninkasi.id });
    vorgangAbschliessen(spiel);
    assert.equal(feindeInDerArena(spiel).length, 1, name);
    assert.ok(!spiel.zustand.vorbei, name);
  }
});

test("Beherrschte: die KI greift die früheren Gefährten an, auch nach dem Schlaf, aus dem sie der Angriff weckt", () => {
  const { spiel, ninkasi } = echtesSpiel({ spielart: "arena", arena: { karte: "arena_offen", wachzustand: "schlaeft", wellen: [[{ typ: "normwesen_3", anzahl: 2 }]] } });
  const [ziel] = feindeInDerArena(spiel);
  effektAnwenden(spiel, "kontrolle_beherrschung", { quelleId: ninkasi.id, zielId: ziel.id, tags: KONTROLLE });
  for (let i = 0; i < 40 && !hatZustand(ziel, "beherrschung"); i++) effektAnwenden(spiel, "kontrolle_beherrschung", { quelleId: ninkasi.id, zielId: ziel.id, tags: KONTROLLE });
  assert.ok(hatZustand(ziel, "beherrschung"));
  assert.notEqual(kiVon(ziel).wachzustand, "schlaeft");
  assert.notEqual(holen("ki", "jagen")(spiel, ziel, kiVon(ziel)).art, "warten");
});

test("Grundgerüst Kontrolle: vier Tiers an Psi allgemein, länger, billiger, Hingabe, Vermächtnis", () => {
  const { spiel, ninkasi } = echtesSpiel();
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "kontrolle");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  assert.deepEqual(skillVon(spiel, lehrling).voraussetzungen, [{ skill: "psi_allgemein_lehrling", stufe: 3 }]);
  assert.deepEqual(skillVon(spiel, meister).voraussetzungen, [{ skill: "psi_allgemein_geselle", stufe: 3 }]);
  const stufe = (name, zahl) => { ninkasi.skills[name] = { lernpunkte: schwellenVon(spiel, skillVon(spiel, name))[zahl - 1], rest: 0 }; };
  const wert = (ziel, basis, tags = KONTROLLE) => modifiziert(spiel, ninkasi, ziel, basis, { tags });
  const beherrschung = spiel.daten.faehigkeiten.kontrolle_beherrschung;
  const pp = verbrauchVon(spiel, ninkasi, beherrschung).pp;
  stufe(lehrling, 1);
  assert.equal(wert("zustandsdauer_wirken", 400), 440);
  stufe(lehrling, 5);
  assert.equal(wert("zustandsdauer_wirken", 400), 600);
  stufe(geselle, 5);
  assert.ok(verbrauchVon(spiel, ninkasi, beherrschung).pp < pp);
  assert.equal(wert("verbrauch.pp", 100), 75);
  stufe(meister, 1);
  assert.equal(wert("zustandskraft", 100), 120);
  stufe(meister, 5);
  assert.equal(wert("zustandskraft", 100), 200);
  stufe(goettlich, 1);
  assert.equal(wert("vermaechtnis", 0), 20);
  stufe(goettlich, 5);
  assert.equal(wert("vermaechtnis", 0), 100);
  for (const fremd of [["psi", "furcht", "kontrolle"], ["magie", "bann", "kontrolle"]]) assert.equal(wert("zustandskraft", 100, fremd), 100, "Furcht und Bann bleiben");
});

test("Probeinhalt Kontrolle: jede Tontafel lehrt ihre Fähigkeit, alle Tiers verbessern sie", () => {
  const { spiel, ninkasi } = echtesSpiel();
  const namen = Object.keys(spiel.daten.faehigkeiten).filter((name) => name.startsWith("kontrolle_"));
  assert.equal(namen.length, 3);
  for (const name of namen) {
    const typ = `tontafel_${name}`;
    const tafel = gegenstandTragen(spiel, ninkasi, { typ, ...structuredClone(spiel.daten.gegenstaende[typ]) });
    assert.ok(befehlGeben(spiel, { art: "lesen", gegenstandId: tafel.id }).ok, name);
    assert.ok(ninkasi.faehigkeiten.includes(name), name);
    assert.equal(fehlendeStufen(spiel, ninkasi, spiel.daten.faehigkeiten[name]), 1);
    const text = JSON.stringify(verbesserndeSkills(spiel, ninkasi, spiel.daten.faehigkeiten[name]));
    for (const tier of ["lehrling", "geselle", "meister", "goettlich"]) assert.ok(text.includes(`kontrolle_${tier}`), `${name}: ${tier}`);
  }
});
