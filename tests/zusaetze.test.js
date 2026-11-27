// Zusätze der Kräuter (src/systeme/sud.js zusatzGehalte, src/systeme/brauen.js zusaetzeDerBrauerin): ein fester
// Zustand je Sud, Gehalt verdünnt nach Stück je Portion, Stärke nach Schwellen; verschiedene Zustände heben sich auf,
// brauen.zusaetze erlaubt mehr, brauen.zusatzdauer verlängert; Trinken, Verderben, Trockenbier, Anzeige und Datenprüfung.
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { miniSpiel, wesen, gegenstandTragen } from "./hilfen.js";
import { befehlGeben, neuesSpiel, datenLaden } from "../src/kern/spiel.js";
import { rohdaten, texteDe } from "../src/inhalt.js";
import { vorbereiten } from "../src/kern/daten.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { werteAusDaten, modifikatorHinzufuegen } from "../src/kern/werte.js";
import { spielerin } from "../src/kern/zustand.js";
import sude from "../daten/sude.js";
import effekte from "../daten/effekte.js";
import zustaende from "../daten/zustaende.js";
import { zusatzGehalte, zusatzStaerke, wirkungBerechnen } from "../src/systeme/sud.js";
import { sudVorbereiten } from "../src/systeme/brauen.js";
import { trockenbierIm } from "../src/systeme/trockenbier.js";
import { gelaendeSetzen } from "../src/systeme/gelaende.js";
import { braufensterOeffnen } from "../src/eingabe/brauen.js";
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
const kraut = (zustand, gehalt) => ({ text: "g.kraut", aufhebbar: true, stapelbar: true, gewicht: 100, tags: ["kraut"], zutat: { art: "gewuerz", zusatz: { zustand, gehalt } } });
const GEGENSTAENDE = {
  ...sude,
  malz: { text: "g.malz", aufhebbar: true, stapelbar: true, gewicht: 500, tags: ["malz"], zutat: { art: "grundstoff", extrakt: 80, aromen: { malz: 100 } } },
  // zwei Kräuter mit demselben Zustand, eines mit einem anderen
  gagel: kraut("wut", 10),
  porst: kraut("wut", 5),
  schafgarbe: kraut("ruhe", 10),
  flasche: { text: "g.flasche", aufhebbar: true, stapelbar: true, gewicht: 400, gefaess: true },
};
const ZUSTAENDE = {
  wut: { text: "z.wut", dauer: 1000, modifikatoren: [{ ziel: "schaden", art: "prozent", betrag: 10 }] },
  ruhe: { text: "z.ruhe", dauer: 2000, modifikatoren: [{ ziel: "ausweichen", art: "plus", betrag: 1 }] },
};
// die Schule Gruit lässt zwei Zustände nebeneinander wirken (docs/Brauen.md, Brauschulen)
const SCHULEN = { gruit: { text: "s.gruit", modifikatoren: [{ ziel: "brauen.zusaetze", art: "plus", betrag: 1 }] } };
const TROCKENBIER = { gegenstand: "trockenbier", haltbarkeit: 500, muffig: "adjektiv.muffig", anruehren: { imKampfAb: 2, imKampf: { 2: 200, 3: 100 }, hitzeProzent: 75 } };

function spielBauen() {
  const gelaende = { kessel: { text: "g.kessel", kennung: "u", passierbar: false, durchsichtig: true, kessel: { portionen: 4, unschaerfe: 0 } } };
  const spiel = miniSpiel(RAUM, {
    gelaende, effekte, zustaende: { ...zustaende, ...ZUSTAENDE }, gegenstaende: GEGENSTAENDE, kulturen: { hefe: { text: "k.hefe", vergaerung: 0, vertraegt: 90 } }, brauschulen: SCHULEN,
    regeln: { brauen: { verderben: 0, schwach: { chance: 0, plus: 20 }, trockenbier: TROCKENBIER } },
  });
  const ninkasi = wesen(spiel, 2, 1, "ninkasi", 100, {
    werte: werteAusDaten({ lp: { grundwert: 500, anfangswert: 1 }, mp: { grundwert: 100, anfangswert: 0 }, pegel: { anfangswert: 0 } }),
    kulturen: ["hefe"], brauschulen: ["gruit"], inventar: [],
  });
  spiel.zustand.spielerinId = ninkasi.id;
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  return { spiel, ninkasi };
}

const tragen = (spiel, ninkasi, typ, anzahl = 1) => gegenstandTragen(spiel, ninkasi, { typ, ...structuredClone(GEGENSTAENDE[typ]), ...(anzahl > 1 && { anzahl }) });
const getraenkIm = (spiel, ninkasi) => ninkasi.inventar.map((id) => spiel.zustand.entitaeten[id]).filter((stueck) => stueck?.sud).at(-1);
const befehlMit = (spiel, ninkasi, kraeuter, portionen, befehl = {}) => {
  const malz = tragen(spiel, ninkasi, "malz", 2 * portionen);
  const zutaten = [{ gegenstandId: malz.id, menge: 2 * portionen }, ...kraeuter.map(({ typ, menge }) => ({ gegenstandId: tragen(spiel, ninkasi, typ, menge).id, menge }))];
  return { art: "brauen", zutaten, portionen, kultur: "hefe", ...befehl };
};

// Braut einen Sud aus 2 Malz je Portion und den Kräutern [{ typ, menge }] und gibt die letzte Portion
function brauen(spiel, ninkasi, kraeuter = [], { portionen = 1, ...befehl } = {}) {
  tragen(spiel, ninkasi, "flasche", portionen);
  const ergebnis = befehlGeben(spiel, befehlMit(spiel, ninkasi, kraeuter, portionen, befehl));
  assert.equal(ergebnis.ok, true, ergebnis.grund);
  return getraenkIm(spiel, ninkasi);
}

test("Rechnung: Gehalt je Zustand zusammengezählt und verdünnt, die Stärke nach Schwellen", () => {
  const { spiel } = spielBauen();
  const daten = spiel.daten;
  assert.deepEqual(zusatzGehalte(daten, [{ typ: "malz", menge: 2 }, { typ: "gagel", menge: 2 }, { typ: "porst", menge: 1 }], 1), { wut: 25 });
  assert.deepEqual(zusatzGehalte(daten, [{ typ: "gagel", menge: 1 }, { typ: "schafgarbe", menge: 3 }], 2), { wut: 5, ruhe: 15 });
  assert.deepEqual(zusatzGehalte(daten, [{ typ: "porst", menge: 1 }], 6), {}, "ohne Gehalt fällt der Zustand weg");
  assert.deepEqual([9, 10, 19, 20, 30, 99].map((gehalt) => zusatzStaerke(daten, gehalt)), [0, 1, 1, 2, 3, 3]);
});

test("Brauen: ein Zustand wird festgeschrieben, verschiedene heben sich auf, die Schule erlaubt zwei", () => {
  const { spiel, ninkasi } = spielBauen();
  assert.equal(brauen(spiel, ninkasi).sud.zusaetze, undefined, "ohne Kräuter keine Zusätze");
  assert.deepEqual(brauen(spiel, ninkasi, [{ typ: "gagel", menge: 2 }]).sud.zusaetze, { wut: { gehalt: 20, dauer: 1000 } });
  assert.deepEqual(brauen(spiel, ninkasi, [{ typ: "gagel", menge: 1 }, { typ: "porst", menge: 1 }]).sud.zusaetze, { wut: { gehalt: 15, dauer: 1000 } }, "derselbe Zustand verstärkt sich");
  assert.equal(brauen(spiel, ninkasi, [{ typ: "gagel", menge: 1 }, { typ: "schafgarbe", menge: 1 }]).sud.zusaetze, undefined, "verschiedene heben sich auf");
  assert.deepEqual(brauen(spiel, ninkasi, [{ typ: "gagel", menge: 1 }, { typ: "schafgarbe", menge: 1 }], { schule: "gruit" }).sud.zusaetze, { wut: { gehalt: 10, dauer: 1000 }, ruhe: { gehalt: 10, dauer: 2000 } });
  // die Vorschau rechnet dasselbe
  const vorschau = sudVorbereiten(spiel, ninkasi, befehlMit(spiel, ninkasi, [{ typ: "gagel", menge: 1 }, { typ: "schafgarbe", menge: 1 }], 1));
  assert.deepEqual([vorschau.gehalte, vorschau.zusaetze], [{ wut: 10, ruhe: 10 }, {}]);
});

test("Dauer: Modifikatoren der Brauerin auf brauen.zusatzdauer werden festgeschrieben", () => {
  const { spiel, ninkasi } = spielBauen();
  modifikatorHinzufuegen(ninkasi, { ziel: "brauen.zusatzdauer", art: "prozent", betrag: 50, quelle: "probe" });
  assert.deepEqual(brauen(spiel, ninkasi, [{ typ: "schafgarbe", menge: 1 }]).sud.zusaetze, { ruhe: { gehalt: 10, dauer: 3000 } });
});

test("Trinken: der Zustand mit seiner Stärke und Dauer; ein saurer Sud wirkt schwächer, unter der Schwelle gar nicht", () => {
  const { spiel, ninkasi } = spielBauen();
  const bier = brauen(spiel, ninkasi, [{ typ: "gagel", menge: 2 }]);
  assert.deepEqual(wirkungBerechnen(spiel.daten, bier.sud).zusaetze, [{ zustand: "wut", staerke: 2, dauer: 1000 }]);
  assert.deepEqual(wirkungBerechnen(spiel.daten, { ...bier.sud, stufe: "sauer" }).zusaetze, [{ zustand: "wut", staerke: 1, dauer: 1000 }], "20 mal 60 % = 12");
  assert.deepEqual(wirkungBerechnen(spiel.daten, { ...bier.sud, zusaetze: { wut: { gehalt: 15, dauer: 1000 } }, stufe: "sauer" }).zusaetze, [], "15 mal 60 % = 9");
  const zeit = spiel.zustand.zeit;
  assert.equal(befehlGeben(spiel, { art: "trinken", gegenstandId: bier.id }).ok, true);
  const wut = ninkasi.zustaende.find(({ name }) => name === "wut");
  assert.equal(wut.staerke, 2);
  assert.equal(wut.ende - wut.beginn, 1000);
  assert.ok(wut.beginn >= zeit);
});

test("Trockenbier: die Gehalte beim Abfüllen, die Anrührerin schreibt die Zusätze fest", () => {
  const { spiel, ninkasi } = spielBauen();
  const malz = tragen(spiel, ninkasi, "malz", 4), gagel = tragen(spiel, ninkasi, "gagel", 4);
  tragen(spiel, ninkasi, "flasche", 1);
  const zutaten = [{ gegenstandId: malz.id, menge: 4 }, { gegenstandId: gagel.id, menge: 4 }];
  assert.equal(befehlGeben(spiel, { art: "brauen", zutaten, portionen: 2, kultur: null, abfuellen: "trocken" }).ok, true);
  const [stueck] = trockenbierIm(spiel, ninkasi);
  assert.deepEqual(stueck.trockenbier.gehalte, { wut: 20 });
  modifikatorHinzufuegen(ninkasi, { ziel: "brauen.zusatzdauer", art: "prozent", betrag: 100, quelle: "probe" });
  assert.equal(befehlGeben(spiel, { art: "anruehren", gegenstandId: stueck.id, kultur: "hefe" }).ok, true);
  assert.deepEqual(getraenkIm(spiel, ninkasi).sud.zusaetze, { wut: { gehalt: 20, dauer: 2000 } });
});

test("Anzeige: die Vorschau zeigt den Zusatz, verbirgt ihn bei unbekanntem Kraut, warnt beim Aufheben; das Inventar nennt die Stärke", () => {
  const grammatik = erstelleGrammatik(grammatikDe);
  const texte = erstelleTexte(texteDe, grammatik);
  const daten = datenLaden(rohdaten, { texte: texteDe, nomenPruefen: grammatik.pruefen });
  const spiel = neuesSpiel(daten, 5);
  const ninkasi = spielerin(spiel.zustand);
  ninkasi.kulturen = ["milchsaeure"];
  ninkasi.inventar = [];
  gelaendeSetzen(spiel, { x: ninkasi.position.x + 1, y: ninkasi.position.y }, "tonkessel");
  const tragenAus = (typ, anzahl = 1) => gegenstandTragen(spiel, ninkasi, { typ, ...structuredClone(daten.gegenstaende[typ]), ...(anzahl > 1 && { anzahl }) });
  const malz = tragenAus("gerstenmalz", 2), kamille = tragenAus("kamille"), senfsaat = tragenAus("senfsaat");
  tragenAus("leere_flasche");
  const { zustand } = braufensterOeffnen(spiel);
  const vorschau = (mengen) => fensterHtml({ spiel, daten, texte, version: "test" }, fensterOeffnen([], "brauen", { ...zustand, mengen, portionen: 1 }));
  assert.match(vorschau({ [malz.id]: 2, [kamille.id]: 1 }), /Zusatz: \?/, "die Kamille ist noch unbekannt");
  spiel.zustand.wissen.kraeuter = ["kamille", "senfsaat"];
  assert.match(vorschau({ [malz.id]: 2, [kamille.id]: 1 }), /Zusatz: Gelassen \(Stärke 1\)/);
  assert.match(vorschau({ [malz.id]: 2, [kamille.id]: 1, [senfsaat.id]: 1 }), /Die Kräuter heben ihre Wirkungen auf/);
  const befehl = { art: "brauen", zutaten: [{ gegenstandId: malz.id, menge: 2 }, { gegenstandId: kamille.id, menge: 1 }], portionen: 1, kultur: "milchsaeure" };
  assert.equal(befehlGeben(spiel, befehl).ok, true);
  const bier = ninkasi.inventar.map((id) => spiel.zustand.entitaeten[id]).find((stueck) => stueck.sud);
  const inventar = fensterHtml({ spiel, daten, texte, version: "test" }, fensterOeffnen([], "inventar", { gewaehlt: bier.id }));
  assert.match(inventar, /Gelassen \(Stärke 1\)/);
});

test("Datenprüfung: Zusätze an Zutaten und regeln.brauen.zusatz; der Probeinhalt ist gültig", () => {
  const fehlerMit = (aendern, teil) => {
    const roh = structuredClone(rohdaten);
    aendern(roh);
    return vorbereiten(roh).fehler.some((meldung) => meldung.includes(teil));
  };
  assert.ok(!fehlerMit(() => {}, "zusatz"), "der Inhalt ist gültig");
  assert.ok(fehlerMit((roh) => { roh.gegenstaende.kamille.zutat.zusatz = { zustand: "gelassen", gehalt: 0 }; }, "gegenstaende.kamille.zutat: zusatz muss"));
  assert.ok(fehlerMit((roh) => { roh.gegenstaende.kamille.zutat.zusatz = { zustand: "fremd", gehalt: 10 }; }, 'Zustand "fremd" gibt es nicht'));
  assert.ok(fehlerMit((roh) => { roh.gegenstaende.kamille.zutat.zusatz = { zustand: "feuerschutz", gehalt: 10 }; }, 'Zustand "feuerschutz" braucht eine Dauer'));
  assert.ok(fehlerMit((roh) => { roh.regeln.brauen.zusatz = { stufen: [20, 10], hoechstens: 1 }; }, "regeln.brauen.zusatz muss"));
  assert.ok(fehlerMit((roh) => { roh.regeln.brauen.zusatz = { stufen: [10], hoechstens: -1 }; }, "regeln.brauen.zusatz muss"));
});
