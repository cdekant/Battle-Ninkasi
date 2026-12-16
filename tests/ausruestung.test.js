// Ausrüstung: Plätze, anlegen und tauschen, Modifikatoren, Waffen statt Faust, Sets, Auslöser, Haken, Inventarfenster
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { rohdaten } from "../src/inhalt.js";
import { miniSpiel, wesen, spielerinSetzen, gegenstandTragen, meldungenMitschneiden, allesSichtbar, hakenFuerTest } from "./hilfen.js";
import { befehlGeben, befehlAusfuehren, zeitkosten, neuesSpiel, datenLaden } from "../src/kern/spiel.js";
import { modifikatorHinzufuegen, bedingungenErfuellt } from "../src/kern/werte.js";
import { wechselTags, istAngelegt } from "../src/systeme/ausruestung.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { holen } from "../src/kern/register.js";
import { effektAnwenden } from "../src/kern/effekte.js";
import { vorgangAbschliessen } from "../src/kern/vorgang.js";
import { entitaetEntfernen, spielerin } from "../src/kern/zustand.js";
import { kampfwert, angriffeVon } from "../src/systeme/kampf.js";
import { inventarTaste } from "../src/eingabe/inventar.js";
import { vorbereiten } from "../src/kern/daten.js";

const RAUM = ["#######", "#.....#", "#.....#", "#######"];
const PLAETZE = { hand: 2, kopf: 1, brust: 1, beine: 1, hals: 1, finger: 2 };
const FAUST = [{ name: "faust", genauigkeit: 80, effekt: "stoss" }];

const EFFEKTE = {
  stoss: { schritte: [{ baustein: "schaden", art: "stumpf", menge: 2 }] },
  dornen: { schritte: [{ baustein: "schaden", art: "schnitt", menge: 1 }] },
  heil: { schritte: [{ baustein: "heilen", wertName: "lp", menge: 1 }] },
};

const KELLE = { typ: "kelle", text: "g.kelle", ausruestung: { platz: "hand", angriffe: [{ name: "kelle", genauigkeit: 85, effekt: "stoss", kosten: 90 }] } };
const HAMMER = { typ: "hammer", text: "g.hammer", ausruestung: { platz: "hand", belegt: 2, angriffe: [{ name: "hammer", genauigkeit: 70, effekt: "stoss", kosten: 150 }] } };
const SCHUERZE = { typ: "schuerze", text: "g.schuerze", ausruestung: { platz: "brust", modifikatoren: [{ ziel: "ruestung", art: "plus", betrag: 2 }, { ziel: "ausweichen", art: "plus", betrag: -5 }] } };
const DOLCH = { typ: "dolch", text: "g.dolch", ausruestung: { platz: "hand", angriffe: [{ name: "dolch", genauigkeit: 90, effekt: "stoss", tags: ["nahkampf"] }] } };
const BOGEN = { typ: "bogen", text: "g.bogen", ausruestung: { platz: "hand", belegt: 2, schuss: { name: "pfeil", genauigkeit: 85, effekt: "stoss", reichweite: 8, sorte: "pfeil", kosten: 150, tags: ["fernkampf"] } } };
const SET = { ziel: "willenskraft", art: "plus", betrag: 10, wenn: [{ bedingung: "traegt_tag", tag: "kupfer", anzahl: 2 }] };
const RING = { typ: "ring", text: "g.ring", tags: ["kupfer"], ausruestung: { platz: "finger", modifikatoren: [{ ziel: "willenskraft", art: "plus", betrag: 5 }, SET] } };

function aufstellen() {
  const spiel = miniSpiel(RAUM, { effekte: EFFEKTE });
  const ninkasi = spielerinSetzen(spiel, 1, 1);
  Object.assign(ninkasi, { inventar: [], plaetze: { ...PLAETZE }, angriffe: FAUST, kampfwerte: { ausweichen: 20 } });
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  allesSichtbar(spiel);
  return { spiel, ninkasi, meldungen: meldungenMitschneiden(spiel) };
}

const tragen = (spiel, ninkasi, vorlage) => gegenstandTragen(spiel, ninkasi, structuredClone(vorlage));
const geben = (spiel, art, gegenstand) => befehlGeben(spiel, { art, gegenstandId: gegenstand.id });

test("Anlegen: Modifikatoren wirken, solange angelegt; Ablegen nimmt sie wieder weg", () => {
  const { spiel, ninkasi } = aufstellen();
  const schuerze = tragen(spiel, ninkasi, SCHUERZE);
  assert.equal(geben(spiel, "anlegen", schuerze).ok, true);
  assert.deepEqual([kampfwert(spiel, ninkasi, "ruestung"), kampfwert(spiel, ninkasi, "ausweichen")], [2, 15]);
  assert.equal(geben(spiel, "anlegen", schuerze).grund, "schon_angelegt");
  assert.equal(geben(spiel, "ablegen", schuerze).ok, true);
  assert.deepEqual([kampfwert(spiel, ninkasi, "ruestung"), kampfwert(spiel, ninkasi, "ausweichen")], [0, 20]);
  assert.equal(geben(spiel, "ablegen", schuerze).grund, "nicht_angelegt");
  assert.deepEqual(ninkasi.inventar, [schuerze.id], "bleibt im Gepäck");
});

test("Waffen ersetzen die Faust, zwei Waffen sind zwei Profile; der Zweihänder tauscht beide aus und kostet beides", () => {
  const { spiel, ninkasi, meldungen } = aufstellen();
  const ersteKelle = tragen(spiel, ninkasi, KELLE), zweiteKelle = tragen(spiel, ninkasi, KELLE), hammer = tragen(spiel, ninkasi, HAMMER);
  assert.deepEqual(angriffeVon(spiel, ninkasi).map((profil) => profil.name), ["faust"]);
  geben(spiel, "anlegen", ersteKelle);
  assert.deepEqual(angriffeVon(spiel, ninkasi).map((profil) => profil.name), ["kelle"]);
  geben(spiel, "anlegen", zweiteKelle);
  assert.deepEqual(angriffeVon(spiel, ninkasi).map((profil) => profil.name), ["kelle", "kelle"]);
  const ergebnis = holen("befehle", "anlegen").ausfuehren(spiel, ninkasi, { art: "anlegen", gegenstandId: hammer.id });
  assert.equal(ergebnis.grundkosten, 300, "anlegen und zweimal ablegen");
  assert.deepEqual(ninkasi.ausgeruestet, [hammer.id]);
  assert.deepEqual(meldungen.filter((meldung) => meldung.art === "abgelegt").length, 2);
  holen("befehle", "ablegen").ausfuehren(spiel, ninkasi, { art: "ablegen", gegenstandId: hammer.id });
  assert.deepEqual(angriffeVon(spiel, ninkasi).map((profil) => profil.name), ["faust"], "wieder mit der Faust");
  assert.ok(zeitkosten(spiel, ninkasi, "anlegen") > 0);
});

test("Ohne passenden Platz kein Anlegen; nur Ausrüstung lässt sich anlegen, nur aus dem Gepäck", () => {
  const { spiel, ninkasi } = aufstellen();
  const hammer = tragen(spiel, ninkasi, HAMMER);
  ninkasi.plaetze = { hand: 1 };
  assert.equal(geben(spiel, "anlegen", hammer).grund, "kein_platz", "ein Zweihänder braucht zwei Hände");
  const stein = tragen(spiel, ninkasi, { typ: "stein", text: "g.stein" });
  assert.equal(geben(spiel, "anlegen", stein).grund, "nicht_anlegbar");
  const fremd = tragen(spiel, wesen(spiel, 5, 2, "feinde", 5, { inventar: [] }), KELLE);
  assert.equal(geben(spiel, "anlegen", fremd).grund, "nicht_im_gepaeck");
});

test("Sets: zwei Kupferteile geben den Bonus, eines nicht", () => {
  const { spiel, ninkasi } = aufstellen();
  const ersterRing = tragen(spiel, ninkasi, RING), zweiterRing = tragen(spiel, ninkasi, RING);
  geben(spiel, "anlegen", ersterRing);
  assert.equal(kampfwert(spiel, ninkasi, "willenskraft"), 5);
  geben(spiel, "anlegen", zweiterRing);
  assert.equal(kampfwert(spiel, ninkasi, "willenskraft"), 30, "je 5 und je 10 aus dem Set");
});

test("Auslöser an der Ausrüstung gelten für die Trägerin; der Haken gegenstand_benutzt meldet Trinken, Anlegen, Ablegen, Werfen", (t) => {
  const { spiel, ninkasi } = aufstellen();
  const dornenpanzer = tragen(spiel, ninkasi, { typ: "panzer", text: "g.panzer", ausruestung: { platz: "brust", ausloeser: [{ bei: "nach_schaden", rolle: "ziel", ziel: "quelle", effekt: "dornen" }] } });
  const arten = [];
  hakenFuerTest(t, "gegenstand_benutzt", (spiel, kontext) => arten.push(kontext.art));
  geben(spiel, "anlegen", dornenpanzer);
  const angreifer = wesen(spiel, 2, 1, "feinde", 10);
  effektAnwenden(spiel, "stoss", { quelleId: angreifer.id, zielId: ninkasi.id });
  vorgangAbschliessen(spiel);
  assert.equal(angreifer.werte.lp.aktuell, 9, "der Dornenpanzer sticht zurück");

  const bier = tragen(spiel, ninkasi, { typ: "bier", text: "g.bier", trinkbar: { effekt: "heil" } });
  geben(spiel, "trinken", bier);
  const kelle = tragen(spiel, ninkasi, KELLE);
  geben(spiel, "anlegen", kelle);
  geben(spiel, "ablegen", kelle);
  geben(spiel, "anlegen", kelle);
  assert.equal(befehlGeben(spiel, { art: "werfen", gegenstandId: kelle.id, ziel: { x: 4, y: 2 } }).ok, true);
  assert.deepEqual(arten, ["anlegen", "trinken", "anlegen", "ablegen", "anlegen", "werfen"]);
  assert.deepEqual(ninkasi.ausgeruestet, [dornenpanzer.id], "die geworfene Waffe ist nicht mehr angelegt");
});

test("Entfernen und Tod räumen die Ausrüstung mit auf", () => {
  const { spiel, ninkasi } = aufstellen();
  const ring = tragen(spiel, ninkasi, RING);
  geben(spiel, "anlegen", ring);
  entitaetEntfernen(spiel.zustand, ring.id);
  assert.deepEqual([ninkasi.inventar, ninkasi.ausgeruestet], [[], []]);

  const traegerin = wesen(spiel, 4, 2, "feinde", 3, { inventar: [], plaetze: { ...PLAETZE } });
  const kelle = tragen(spiel, traegerin, KELLE);
  holen("befehle", "anlegen").ausfuehren(spiel, traegerin, { art: "anlegen", gegenstandId: kelle.id });
  effektAnwenden(spiel, "stoss", { quelleId: ninkasi.id, zielId: traegerin.id });
  effektAnwenden(spiel, "stoss", { quelleId: ninkasi.id, zielId: traegerin.id });
  vorgangAbschliessen(spiel);
  assert.deepEqual(spiel.zustand.entitaeten[kelle.id].position, { x: 4, y: 2 }, "fällt zu Boden");
});

test("Inventarfenster: wählen, mit Umschalt handeln, zurück und schließen", () => {
  const { spiel, ninkasi } = aufstellen();
  const schuerze = tragen(spiel, ninkasi, SCHUERZE);
  const bier = tragen(spiel, ninkasi, { typ: "bier", text: "g.bier", trinkbar: { effekt: "heil" } });
  let fenster = { gewaehlt: null };
  assert.deepEqual(inventarTaste(fenster, "KeyZ", spiel), { fenster }, "an Z liegt nichts");
  fenster = inventarTaste(fenster, "KeyA", spiel).fenster;
  assert.deepEqual(fenster, { gewaehlt: schuerze.id });
  assert.deepEqual(inventarTaste(fenster, "KeyA", spiel, "A"), { fenster, befehl: { art: "anlegen", gegenstandId: schuerze.id } }, "bleibt offen und gewählt");
  ninkasi.ausgeruestet = [schuerze.id];
  assert.deepEqual(inventarTaste(fenster, "KeyA", spiel, undefined, undefined, true), { fenster, befehl: { art: "ablegen", gegenstandId: schuerze.id } });
  assert.deepEqual(inventarTaste(fenster, "Enter", spiel).fenster, fenster, "Enter legt ebenfalls bei offenem Fenster ab");
  assert.deepEqual(inventarTaste(fenster, "Escape", spiel), { fenster: { gewaehlt: null } });
  assert.deepEqual(inventarTaste({ gewaehlt: null }, "Escape", spiel), { fenster: null });
  assert.deepEqual(inventarTaste({ gewaehlt: bier.id }, "KeyT", spiel, "T").befehl, { art: "trinken", gegenstandId: bier.id });
  // klein wählt immer, auch mit Wahl: a ist die Schürze, kein Anlegen; i schließt nicht
  assert.deepEqual(inventarTaste({ gewaehlt: bier.id }, "KeyA", spiel, "a"), { fenster: { gewaehlt: schuerze.id } }, "a wählt die Schürze statt zu handeln");
  assert.deepEqual(inventarTaste({ gewaehlt: schuerze.id }, "KeyB", spiel, "b"), { fenster: { gewaehlt: bier.id } });
  assert.deepEqual(inventarTaste({ gewaehlt: null }, "KeyI", spiel, "i"), { fenster: { gewaehlt: null } }, "i ist die 9. Stelle, hier leer");
  assert.deepEqual(inventarTaste({ gewaehlt: null }, "KeyT", spiel, "T"), { fenster: { gewaehlt: null } }, "ohne Wahl tut eine Handlung nichts");
  // Pfeile wählen rundum, Leertaste wirkt wie Enter; mit Absicht wirken Enter, Leertaste und Buchstaben gleich
  assert.deepEqual(inventarTaste({ gewaehlt: null }, "ArrowDown", spiel).fenster, { gewaehlt: schuerze.id }, "runter beginnt oben");
  assert.deepEqual(inventarTaste({ gewaehlt: null }, "ArrowUp", spiel).fenster, { gewaehlt: bier.id }, "hoch beginnt unten");
  assert.deepEqual(inventarTaste({ gewaehlt: bier.id }, "ArrowDown", spiel).fenster, { gewaehlt: schuerze.id }, "rundum");
  assert.deepEqual(inventarTaste({ gewaehlt: null }, "KeyJ", spiel, "j").fenster, { gewaehlt: null }, "j wählt hier nichts, Buchstaben gehören den Gegenständen");
  assert.deepEqual(inventarTaste({ gewaehlt: bier.id }, "Space", spiel).befehl, { art: "trinken", gegenstandId: bier.id }, "Leertaste wie Enter");
  const fallen = { gewaehlt: null, absicht: "fallenlassen" };
  const markiert = inventarTaste(fallen, "ArrowDown", spiel).fenster;
  assert.deepEqual(markiert, { gewaehlt: schuerze.id, absicht: "fallenlassen" }, "mit Absicht wählen die Pfeile nur");
  assert.deepEqual(inventarTaste(markiert, "Space", spiel), { fenster: fallen, befehl: { art: "fallenlassen", gegenstandId: schuerze.id } });
  assert.deepEqual(inventarTaste(markiert, "KeyB", spiel, "b"), { fenster: fallen, befehl: { art: "fallenlassen", gegenstandId: bier.id } }, "ein Buchstabe wirkt gleich");
  assert.deepEqual(inventarTaste(markiert, "Escape", spiel).fenster, fallen, "Esc behält die Absicht");
});

// Ein eigener Testgegenstand für die Datenprüfung, damit der Spielinhalt (datenproben/ausruestung.js) frei änderbar bleibt
const TESTAUSRUESTUNG = {
  text: "gegenstand.testausruestung", aufhebbar: true, tags: ["test"],
  ausruestung: {
    platz: "hand", belegt: 2,
    angriffe: [{ name: "testhieb", genauigkeit: 50, effekt: "faustschlag" }],
    modifikatoren: [{ ziel: "ruestung", art: "plus", betrag: 1, wenn: [{ bedingung: "traegt_tag", tag: "test", anzahl: 2 }] }],
  },
};

test("Datenprüfung: Plätze an Wesen und Gegenständen, Waffenprofile, Modifikatoren der Ausrüstung", () => {
  const pruefen = (aendern) => {
    const daten = structuredClone(rohdaten);
    daten.gegenstaende.testausruestung = structuredClone(TESTAUSRUESTUNG);
    daten.zeichen.gegenstaende.testausruestung = { zeichen: ")", farbe: "#ffffff" };
    aendern(daten, daten.gegenstaende.testausruestung);
    return vorbereiten(daten).fehler;
  };
  assert.deepEqual(pruefen(() => {}), [], "der Testgegenstand selbst ist fehlerfrei");
  const erwartet = [
    [(daten, testgegenstand) => { testgegenstand.ausruestung.platz = "schwanz"; }, "platz muss eines von"],
    [(daten, testgegenstand) => { testgegenstand.ausruestung.belegt = 0; }, "belegt"],
    [(daten, testgegenstand) => { testgegenstand.ausruestung.angriffe = []; }, "mindestens einem Profil"],
    [(daten, testgegenstand) => { testgegenstand.ausruestung.modifikatoren = [{ ziel: "ruestung" }]; }, "braucht ziel, art"],
    [(daten, testgegenstand) => { testgegenstand.tags = "test"; }, "tags muss eine Liste"],
    [(daten) => { daten.wesen.ninkasi.plaetze = { fluegel: 2 }; }, 'Platz "fluegel"'],
    [(daten) => { delete daten.regeln.ausruestung; }, "regeln.ausruestung.plaetze"],
    [(daten) => { daten.wesen.ninkasi.ausstattung = [{ typ: "bier", angelegt: true }]; }, "angelegt geht nur mit Ausrüstung"],
    [(daten) => { daten.wesen.ninkasi.ausstattung = [{ typ: "testausruestung", anzahl: 2, angelegt: true }]; }, "angelegt geht nur mit anzahl 1"],
    [(daten) => { daten.wesen.ninkasi.ausstattung = [{ typ: "testausruestung", angelegt: "ja" }]; }, "angelegt muss true oder false"],
    [(daten) => { daten.wesen.ninkasi.ausstattung = [{ typ: "fasshammer", angelegt: true }, { typ: "testausruestung", angelegt: true }]; }, "nicht genug frei"],
    [(daten) => { daten.wesen.essigbakterium.ausstattung = [{ typ: "testausruestung", angelegt: true }]; }, "nicht genug frei"],
  ];
  for (const [aendern, teilDerMeldung] of erwartet) assert.ok(pruefen(aendern).some((meldung) => meldung.includes(teilDerMeldung)), teilDerMeldung);
});

test("Ein Gegenstand ohne ausruestung in ausgeruestet (kaputter Zustand) zählt nicht als angelegt und bringt nichts zum Absturz", () => {
  const { spiel, ninkasi } = aufstellen();
  const schuerze = gegenstandTragen(spiel, ninkasi, SCHUERZE);
  const fremdkoerper = gegenstandTragen(spiel, ninkasi, { typ: "stein" });
  ninkasi.ausgeruestet = [fremdkoerper.id, schuerze.id];
  assert.equal(kampfwert(spiel, ninkasi, "ruestung"), 2, "nur die Schürze zählt");
  assert.deepEqual(angriffeVon(spiel, ninkasi).map((profil) => profil.name), ["faust"]);
});

test("Ausstattung mit angelegt: beim Erzeugen schon angelegt, ohne Zeit und ohne Meldung; die Grundausstattung", () => {
  const spiel = miniSpiel(RAUM, { effekte: EFFEKTE, gegenstaende: { testmesser: { text: "g.testmesser", aufhebbar: true, ausruestung: { platz: "hand", angriffe: [{ name: "messer", genauigkeit: 90, effekt: "stoss" }] } } } });
  const meldungen = meldungenMitschneiden(spiel);
  const traegerin = wesen(spiel, 1, 1, "feinde", 10, { plaetze: { hand: 2 }, angriffe: FAUST });
  holen("ausDaten", "ausstattung")(spiel, traegerin, { ausstattung: [{ typ: "testmesser", angelegt: true }, { typ: "testmesser" }] });
  assert.equal(traegerin.inventar.length, 2);
  assert.deepEqual(traegerin.ausgeruestet, [traegerin.inventar[0]], "nur das erste ist angelegt");
  assert.deepEqual(angriffeVon(spiel, traegerin).map((profil) => profil.name), ["messer"]);
  assert.ok(!meldungen.some((meldung) => meldung.art === "angelegt"));

  // der Probeinhalt: Ninkasi beginnt mit angelegtem Dolch und Wurfmessern im Gepäck
  const lauf = neuesSpiel(datenLaden(rohdaten, {}), 1);
  const ninkasi = spielerin(lauf.zustand);
  const getragen = ninkasi.inventar.map((id) => lauf.zustand.entitaeten[id]);
  assert.deepEqual(getragen.map((gegenstand) => [gegenstand.typ, gegenstand.anzahl ?? 1]), [["dolch", 1], ["wurfmesser", 8]]);
  assert.deepEqual(angriffeVon(lauf, ninkasi).map((profil) => profil.name), ["dolch"]);
});

test("Waffenwechsel: Tags nur mit einer Waffe, fern_nah zwischen Fern- und Nahkampf, letzte Aktion waffenwechsel", () => {
  const { spiel, ninkasi } = aufstellen();
  const schuerze = tragen(spiel, ninkasi, SCHUERZE), dolch = tragen(spiel, ninkasi, DOLCH), bogen = tragen(spiel, ninkasi, BOGEN);
  const anlegen = (gegenstand) => holen("befehle", "anlegen").ausfuehren(spiel, ninkasi, { art: "anlegen", gegenstandId: gegenstand.id });
  const ohneWaffe = anlegen(schuerze);
  assert.deepEqual([ohneWaffe.umstaende, ohneWaffe.letzteAktion], [undefined, undefined], "Rüstung ist kein Waffenwechsel");
  const mitDolch = anlegen(dolch);
  assert.deepEqual([mitDolch.umstaende.tags, mitDolch.letzteAktion], [["waffenwechsel"], "waffenwechsel"]);
  assert.deepEqual(anlegen(bogen).umstaende.tags, ["waffenwechsel", "fern_nah"], "der Bogen tauscht den Dolch aus");
  assert.deepEqual([wechselTags([schuerze]), wechselTags([bogen]), wechselTags([dolch, bogen])], [[], ["waffenwechsel"], ["waffenwechsel", "fern_nah"]]);
  modifikatorHinzufuegen(ninkasi, { ziel: "kosten.anlegen", tag: "fern_nah", art: "prozent", betrag: -50, quelle: "test" });
  assert.deepEqual([zeitkosten(spiel, ninkasi, "anlegen", { tags: wechselTags([dolch, bogen]) }, 200), zeitkosten(spiel, ninkasi, "anlegen", {}, 200)], [100, 200]);
  const nachDemWechsel = [{ bedingung: "letzte_aktion", aktion: "waffenwechsel" }];
  befehlAusfuehren(spiel, ninkasi, { art: "ablegen", gegenstandId: bogen.id });
  assert.equal(bedingungenErfuellt(spiel, ninkasi, nachDemWechsel), true);
  befehlAusfuehren(spiel, ninkasi, { art: "ablegen", gegenstandId: schuerze.id });
  assert.equal(bedingungenErfuellt(spiel, ninkasi, nachDemWechsel), false, "jede andere Aktion verbraucht den Wechsel");
});

test("Freier Waffenwechsel: ohne Zeit je Abklingzeit, nie zwei Aktionen ohne Zeit hintereinander", () => {
  const { spiel, ninkasi } = aufstellen();
  const dolch = tragen(spiel, ninkasi, DOLCH);
  const wechseln = () => befehlAusfuehren(spiel, ninkasi, { art: istAngelegt(ninkasi, dolch.id) ? "ablegen" : "anlegen", gegenstandId: dolch.id });
  assert.ok(wechseln() > 0, "ohne Modifikator kostet der Wechsel Zeit");
  modifikatorHinzufuegen(ninkasi, { ziel: "wechselOhneZeit", art: "plus", betrag: 1, quelle: "test" });
  modifikatorHinzufuegen(ninkasi, { ziel: "abklingzeit", tag: "waffenwechsel", art: "prozent", betrag: -50, quelle: "test" });
  assert.equal(wechseln(), 0);
  assert.equal(ninkasi.wechselBereitAb, spiel.zustand.zeit + spiel.daten.regeln.kampf.wechselAbklingzeit / 2);
  assert.equal(ninkasi.letzteAktion, "waffenwechsel", "auch ohne Zeit gilt er als letzte Aktion");
  ninkasi.wechselBereitAb = 0;
  assert.ok(wechseln() > 0, "nach einer Aktion ohne Zeit nicht gleich noch eine");
  ninkasi.wechselBereitAb = spiel.zustand.zeit + 1;
  assert.ok(wechseln() > 0, "während der Abklingzeit kostet er Zeit");
  spiel.zustand.zeit = ninkasi.wechselBereitAb;
  assert.equal(wechseln(), 0, "danach wieder frei");
});
