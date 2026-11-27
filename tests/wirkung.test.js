// Modifikatoren auf die Wirkung eines Suds (src/systeme/brauen.js, src/systeme/sud.js wirkungBerechnen): festgeschrieben
// beim Brauen aus Schule, eigenen Modifikatoren, Kultur und Zutaten (verdünnt), mit den Tags des Umfelds; die Seite der
// Trinkerin beim Trinken; Merkmale der Formen, Trockenbier, Anzeige und Datenprüfung.
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { miniSpiel, wesen, gegenstandTragen } from "./hilfen.js";
import { befehlGeben } from "../src/kern/spiel.js";
import { rohdaten } from "../src/inhalt.js";
import { vorbereiten } from "../src/kern/daten.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { werteAusDaten, modifikatorHinzufuegen } from "../src/kern/werte.js";
import sude from "../daten/sude.js";
import effekte from "../daten/effekte.js";
import zustaende from "../daten/zustaende.js";
import { wirkungBerechnen, wirkungsnamenVon, zutatenModifikatoren, kulturdatenAufloesen, wirkungsTagsBeimBrauen } from "../src/systeme/sud.js";
import { sudVorbereiten, wirkungDerTrinkerin } from "../src/systeme/brauen.js";
import { trockenbierIm } from "../src/systeme/trockenbier.js";
import { neuesSpiel, datenLaden } from "../src/kern/spiel.js";
import { texteDe } from "../src/inhalt.js";
import { spielerin } from "../src/kern/zustand.js";
import { gelaendeSetzen } from "../src/systeme/gelaende.js";
import { braufensterOeffnen, braubefehl } from "../src/eingabe/brauen.js";
import { fensterOeffnen } from "../src/eingabe/fenster.js";
import { fensterHtml } from "../src/anzeige/fenster.js";
import "../src/anzeige/braufenster.js";
import { erstelleTexte } from "../src/anzeige/texte.js";
import { erstelleGrammatik } from "../src/anzeige/grammatik.js";
import grammatikDe from "../sprache/de/grammatik.js";

const RAUM = [
  "######",
  "#..u.#",
  "#....#",
  "######",
];
const GEGENSTAENDE = {
  ...sude,
  malz: { text: "g.malz", aufhebbar: true, stapelbar: true, gewicht: 500, tags: ["malz"], zutat: { art: "grundstoff", extrakt: 80, aromen: { malz: 100 } } },
  // ein Kraut, das die LP stärkt, und eines, das sie schwächt
  kraut: { text: "g.kraut", aufhebbar: true, stapelbar: true, gewicht: 100, tags: ["kraut"], zutat: { art: "gewuerz", aromen: { malz: 100 }, modifikatoren: [{ ziel: "brauen.wirkung.lp", art: "prozent", betrag: 30 }] } },
  dorn: { text: "g.dorn", aufhebbar: true, stapelbar: true, gewicht: 100, tags: ["kraut"], zutat: { art: "gewuerz", modifikatoren: [{ ziel: "brauen.wirkung", art: "prozent", betrag: -15 }] } },
  flasche: { text: "g.flasche", aufhebbar: true, stapelbar: true, gewicht: 400, gefaess: true },
};
const KULTUREN = {
  hefe: { text: "k.hefe", vergaerung: 0, vertraegt: 90 },
  stark: { text: "k.stark", vergaerung: 0, vertraegt: 90, modifikatoren: [{ ziel: "brauen.wirkung.lp", art: "mal", betrag: 200 }] },
};
const ZIELGEBIETE = { voll: { text: "z.voll", familie: "probe", spannen: { malz: [80, 100] } } };
const SCHULEN = { heil: { text: "s.heil", modifikatoren: [{ ziel: "brauen.wirkung.lp", art: "prozent", betrag: 50 }] } };
const MERKMALE = { kraeftig: { text: "z.kraeftig", adjektiv: "a.kraeftig", kulturmerkmal: [{ art: "modifikator", modifikator: { ziel: "brauen.wirkung", art: "prozent", betrag: 10 } }] } };
const TROCKENBIER = { gegenstand: "trockenbier", haltbarkeit: 500, muffig: "adjektiv.muffig", anruehren: { imKampfAb: 2, imKampf: { 2: 200, 3: 100 }, hitzeProzent: 75 } };

function spielBauen() {
  const gelaende = { kessel: { text: "g.kessel", kennung: "u", passierbar: false, durchsichtig: true, kessel: { portionen: 4, unschaerfe: 0 } } };
  const spiel = miniSpiel(RAUM, {
    gelaende, effekte, zustaende: { ...zustaende, ...MERKMALE }, gegenstaende: GEGENSTAENDE, kulturen: KULTUREN, zielgebiete: ZIELGEBIETE, brauschulen: SCHULEN,
    regeln: { brauen: { verderben: 0, schwach: { chance: 0, plus: 20 }, trockenbier: TROCKENBIER } },
  });
  const ninkasi = wesen(spiel, 2, 1, "ninkasi", 100, {
    werte: werteAusDaten({ lp: { grundwert: 500, anfangswert: 1 }, mp: { grundwert: 100, anfangswert: 0 }, pegel: { anfangswert: 0 } }),
    kulturen: ["hefe", "stark"], brauschulen: ["heil"], inventar: [],
  });
  spiel.zustand.spielerinId = ninkasi.id;
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  return { spiel, ninkasi };
}

const tragen = (spiel, ninkasi, typ, anzahl = 1) => gegenstandTragen(spiel, ninkasi, { typ, ...structuredClone(GEGENSTAENDE[typ]), ...(anzahl > 1 && { anzahl }) });
const getraenkIm = (spiel, ninkasi) => ninkasi.inventar.map((id) => spiel.zustand.entitaeten[id]).filter((stueck) => stueck?.sud).at(-1);

// Braut einen Sud aus 2 Malz und den Zusätzen [{ typ, menge }] in portionen Portionen und gibt die letzte Portion
function brauen(spiel, ninkasi, { zusaetze = [], portionen = 1, ...befehl } = {}) {
  const malz = tragen(spiel, ninkasi, "malz", 2 * portionen);
  tragen(spiel, ninkasi, "flasche", portionen);
  const zutaten = [{ gegenstandId: malz.id, menge: 2 * portionen }, ...zusaetze.map(({ typ, menge }) => ({ gegenstandId: tragen(spiel, ninkasi, typ, menge).id, menge }))];
  const ergebnis = befehlGeben(spiel, { art: "brauen", zutaten, portionen, kultur: "hefe", ...befehl });
  assert.equal(ergebnis.ok, true, ergebnis.grund);
  return getraenkIm(spiel, ninkasi);
}

test("Rechnung: sud.wirkung und die Prozente der Trinkerin wirken je Name, einmal abgerundet, nicht unter 0", () => {
  const { spiel } = spielBauen();
  const daten = spiel.daten;
  assert.deepEqual(wirkungsnamenVon(daten), ["lp", "gestaerkt", "mp", "pp"]);
  const sud = { profil: { ...Object.fromEntries(Object.keys(daten.regeln.brauen.achsen).map((achse) => [achse, 0])), stammwuerze: 1000, malz: 100, suesse: 100 }, zielgebiet: null, guete: 100 };
  const grund = wirkungBerechnen(daten, sud);
  assert.deepEqual([grund.mengen.lp, grund.zustaende[0].menge], [100, 150]);
  const verstaerkt = wirkungBerechnen(daten, { ...sud, wirkung: { lp: 150 } }, { lp: 110, gestaerkt: 50 });
  assert.deepEqual([verstaerkt.mengen.lp, verstaerkt.zustaende[0].menge], [165, 75]);
  const ohne = wirkungBerechnen(daten, { ...sud, wirkung: { lp: 0 } });
  assert.equal(ohne.mengen.lp, undefined, "eine Wirkung auf 0 fällt weg");
});

test("Brauen: ohne Quelle trägt der Sud keine Wirkung, die Schule wirkt nur mit ihrem Tag und wird festgeschrieben", () => {
  const { spiel, ninkasi } = spielBauen();
  assert.equal(brauen(spiel, ninkasi).sud.wirkung, undefined, "überall 100: nichts festgeschrieben");
  assert.deepEqual(brauen(spiel, ninkasi, { schule: "heil" }).sud.wirkung, { lp: 150 });
  // die Brauerin vergisst die Schule: der Sud behält seine Wirkung
  const bier = getraenkIm(spiel, ninkasi);
  ninkasi.brauschulen = [];
  assert.deepEqual(bier.sud.wirkung, { lp: 150 });
});

test("Quellen: eigene Modifikatoren auf das Ganze, die Kultur, ihre Merkmale; alle zusammen verrechnet", () => {
  const { spiel, ninkasi } = spielBauen();
  modifikatorHinzufuegen(ninkasi, { ziel: "brauen.wirkung", art: "prozent", betrag: 20, quelle: "probe" });
  assert.deepEqual(brauen(spiel, ninkasi).sud.wirkung, { lp: 120, gestaerkt: 120, mp: 120, pp: 120 });
  assert.deepEqual(brauen(spiel, ninkasi, { kultur: "stark", schule: "heil" }).sud.wirkung, { lp: 340, gestaerkt: 120, mp: 120, pp: 120 }, "(100 + 20 + 50) % mal 2");
  const form = kulturdatenAufloesen(spiel.daten, "hefe~kraeftig");
  assert.deepEqual(form.modifikatoren, [{ ziel: "brauen.wirkung", art: "prozent", betrag: 10 }], "das Merkmal hängt seinen Modifikator an");
  assert.equal(KULTUREN.hefe.modifikatoren, undefined, "die Kultur selbst bleibt unverändert");
});

test("Zutaten: Modifikatoren verdünnt nach Stück je Portion, zur Null hin gerundet", () => {
  const { spiel, ninkasi } = spielBauen();
  assert.deepEqual(zutatenModifikatoren(spiel.daten, [{ typ: "kraut", menge: 1 }, { typ: "dorn", menge: 1 }], 2).map(({ betrag }) => betrag), [15, -7]);
  assert.deepEqual(zutatenModifikatoren(spiel.daten, [{ typ: "kraut", menge: 1 }], 40), [], "ohne Betrag fällt er weg");
  assert.deepEqual(brauen(spiel, ninkasi, { zusaetze: [{ typ: "kraut", menge: 2 }] }).sud.wirkung, { lp: 160 });
  assert.deepEqual(brauen(spiel, ninkasi, { portionen: 2, zusaetze: [{ typ: "kraut", menge: 1 }] }).sud.wirkung, { lp: 115 });
});

test("Tags: Schule, Kultur, Zutaten und das getroffene Zielgebiet mit Familie; die Vorschau rechnet ohne Zielgebiet", () => {
  const { spiel, ninkasi } = spielBauen();
  assert.deepEqual(wirkungsTagsBeimBrauen(spiel.daten, { schule: "heil", kultur: "hefe~kraeftig", zutaten: ["malz", "kraut"], zielgebiet: "voll" }), ["heil", "hefe", "malz", "kraut", "voll", "probe"]);
  modifikatorHinzufuegen(ninkasi, { ziel: "brauen.wirkung.mp", tag: "probe", art: "prozent", betrag: 40, quelle: "probe" });
  modifikatorHinzufuegen(ninkasi, { ziel: "brauen.wirkung.pp", tag: "kraut", art: "prozent", betrag: 10, quelle: "probe" });
  const malz = tragen(spiel, ninkasi, "malz", 2), kraut = tragen(spiel, ninkasi, "kraut", 1);
  const befehl = { art: "brauen", zutaten: [{ gegenstandId: malz.id, menge: 2 }, { gegenstandId: kraut.id, menge: 1 }], portionen: 1, kultur: "hefe" };
  assert.deepEqual(sudVorbereiten(spiel, ninkasi, befehl).wirkung, { lp: 130, pp: 110 }, "das Zielgebiet steht erst nach dem Wurf fest");
  tragen(spiel, ninkasi, "flasche", 1);
  assert.equal(befehlGeben(spiel, befehl).ok, true);
  const bier = getraenkIm(spiel, ninkasi);
  assert.equal(bier.sud.zielgebiet, "voll");
  assert.deepEqual(bier.sud.wirkung, { lp: 130, mp: 140, pp: 110 });
});

test("Trinkerin: Modifikatoren auf trinken.wirkung beim Trinken, mit den Tags des Zielgebiets", () => {
  const { spiel, ninkasi } = spielBauen();
  const bier = brauen(spiel, ninkasi);
  const lpVorher = ninkasi.werte.lp.aktuell;
  const grund = wirkungBerechnen(spiel.daten, bier.sud).mengen.lp;
  modifikatorHinzufuegen(ninkasi, { ziel: "trinken.wirkung.lp", tag: "voll", art: "prozent", betrag: 100, quelle: "probe" });
  modifikatorHinzufuegen(ninkasi, { ziel: "trinken.wirkung.lp", tag: "anderes", art: "prozent", betrag: 500, quelle: "probe" });
  assert.deepEqual(wirkungDerTrinkerin(spiel, ninkasi, bier.sud), { lp: 200 });
  assert.equal(befehlGeben(spiel, { art: "trinken", gegenstandId: bier.id }).ok, true);
  assert.equal(ninkasi.werte.lp.aktuell - lpVorher, grund * 2);
});

test("Trockenbier: die Zutaten verdünnt beim Abfüllen, Kultur und Anrührerin beim Anrühren", () => {
  const { spiel, ninkasi } = spielBauen();
  const malz = tragen(spiel, ninkasi, "malz", 4), kraut = tragen(spiel, ninkasi, "kraut", 1);
  tragen(spiel, ninkasi, "flasche", 1);
  const zutaten = [{ gegenstandId: malz.id, menge: 4 }, { gegenstandId: kraut.id, menge: 1 }];
  assert.equal(befehlGeben(spiel, { art: "brauen", zutaten, portionen: 2, kultur: null, abfuellen: "trocken" }).ok, true);
  const [stueck] = trockenbierIm(spiel, ninkasi);
  assert.deepEqual(stueck.trockenbier.modifikatoren, [{ ziel: "brauen.wirkung.lp", art: "prozent", betrag: 15, quelle: "zutat:kraut" }]);
  assert.equal(befehlGeben(spiel, { art: "anruehren", gegenstandId: stueck.id, kultur: "stark" }).ok, true);
  assert.deepEqual(getraenkIm(spiel, ninkasi).sud.wirkung, { lp: 230 }, "(100 + 15) % mal 2");
});

test("Anzeige: die Vorschau nennt die Prozente der Brauerin, das Inventar, was der Sud der Trinkerin gibt", () => {
  const grammatik = erstelleGrammatik(grammatikDe);
  const texte = erstelleTexte(texteDe, grammatik);
  const daten = datenLaden(rohdaten, { texte: texteDe, nomenPruefen: grammatik.pruefen });
  const spiel = neuesSpiel(daten, 5);
  const ninkasi = spielerin(spiel.zustand);
  ninkasi.kulturen = ["milchsaeure"];
  ninkasi.brauschulen = ["sumerische_tradition"];
  ninkasi.inventar = [];
  gelaendeSetzen(spiel, { x: ninkasi.position.x + 1, y: ninkasi.position.y }, "tonkessel");
  const malz = gegenstandTragen(spiel, ninkasi, { typ: "gerstenmalz", ...structuredClone(daten.gegenstaende.gerstenmalz), anzahl: 2 });
  gegenstandTragen(spiel, ninkasi, { typ: "leere_flasche", ...structuredClone(daten.gegenstaende.leere_flasche) });
  const { zustand } = braufensterOeffnen(spiel);
  const gewaehlt = { ...zustand, mengen: { [malz.id]: 2 }, portionen: 1, schule: "sumerische_tradition" };
  const vorschau = fensterHtml({ spiel, daten, texte, version: "test" }, fensterOeffnen([], "brauen", gewaehlt));
  assert.match(vorschau, /Wirkung: LP 110 %, MP 120 %/);
  assert.equal(befehlGeben(spiel, braubefehl(spiel, gewaehlt)).ok, true);
  const bier = ninkasi.inventar.map((id) => spiel.zustand.entitaeten[id]).find((stueck) => stueck.sud);
  const inventar = fensterHtml({ spiel, daten, texte, version: "test" }, fensterOeffnen([], "inventar", { gewaehlt: bier.id }));
  const { mengen } = wirkungBerechnen(daten, bier.sud);
  assert.match(inventar, new RegExp(`Wirkung: LP ${mengen.lp}`));
});

test("Datenprüfung: Modifikatoren auf die Wirkung an Kulturen, Zutaten und Merkmalen; der Probeinhalt ist gültig", () => {
  const fehlerMit = (aendern, teil) => {
    const roh = structuredClone(rohdaten);
    aendern(roh);
    return vorbereiten(roh).fehler.some((meldung) => meldung.includes(teil));
  };
  assert.ok(!fehlerMit(() => {}, "modifikatoren"), "der Inhalt ist gültig");
  assert.ok(fehlerMit((roh) => { roh.kulturen.bierhefe.modifikatoren = [{ ziel: "lp", art: "prozent", betrag: 5 }]; }, "kulturen.bierhefe.modifikatoren[0]: ziel muss"));
  assert.ok(fehlerMit((roh) => { roh.kulturen.bierhefe.modifikatoren = [{ ziel: "brauen.wirkung.lp", art: "prozent", betrag: 5, tag: "x" }]; }, "tag und wenn"));
  assert.ok(fehlerMit((roh) => { roh.gegenstaende.kamille.zutat.modifikatoren = [{ ziel: "brauen.wirkung", art: "mal", betrag: 150 }]; }, "gegenstaende.kamille.zutat.modifikatoren[0]: braucht art (plus, prozent)"));
  assert.ok(fehlerMit((roh) => { roh.gegenstaende.kamille.zutat.modifikatoren = {}; }, "muss eine Liste sein"));
  assert.ok(fehlerMit((roh) => { roh.zustaende.sauer.kulturmerkmal.push({ art: "modifikator", modifikator: { ziel: "brauen.wirkung.umami", art: "plus", betrag: 1 } }); }, "zustaende.sauer.kulturmerkmal.modifikator: ziel muss"));
});
