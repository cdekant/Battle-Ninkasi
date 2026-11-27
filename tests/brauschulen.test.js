// Brauschulen und Bedingungen der Zielgebiete (src/systeme/brauschulen.js, src/systeme/sud.js): jede Art von Bedingung,
// Vorrang und Rückfall bei Überlappung, Schule im Befehl mit Profil und Modifikatoren nur mit ihrem Tag, Rezept und
// Hausrezept mit Schule, Trockenbier, der Hinweis bei verfehlten Bedingungen, Braufenster, Lernen und Datenprüfung.
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { miniSpiel, wesen, meldungenMitschneiden, gegenstandTragen } from "./hilfen.js";
import { befehlGeben, datenLaden } from "../src/kern/spiel.js";
import { rohdaten, texteDe } from "../src/inhalt.js";
import { vorbereiten } from "../src/kern/daten.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { werteAusDaten } from "../src/kern/werte.js";
import { effektAnwenden } from "../src/kern/effekte.js";
import sude from "../daten/sude.js";
import effekte from "../daten/effekte.js";
import zustaende from "../daten/zustaende.js";
import grammatikDe from "../sprache/de/grammatik.js";
import { erstelleTexte } from "../src/anzeige/texte.js";
import { erstelleGrammatik } from "../src/anzeige/grammatik.js";
import { bedingungenVerfehlt, zielgebietFinden, verfehlteZielgebiete, umfeldDesSuds, gaerungsartVon } from "../src/systeme/sud.js";
import { sudVorbereiten } from "../src/systeme/brauen.js";
import { rezeptFinden } from "../src/systeme/rezepte.js";
import { trockenbierIm } from "../src/systeme/trockenbier.js";
import { braufensterOeffnen, brauTaste, braubefehl } from "../src/eingabe/brauen.js";
import { bedingungHinweisText } from "../src/anzeige/logzeilen.js";

const RAUM = [
  "######",
  "#..u.#",
  "#....#",
  "######",
];
const GEGENSTAENDE = {
  ...sude,
  malz: { text: "g.malz", aufhebbar: true, stapelbar: true, gewicht: 500, tags: ["malz"], zutat: { art: "grundstoff", extrakt: 80, farbe: 4, aromen: { malz: 80, suesse: 20 } } },
  dattel: { text: "g.dattel", aufhebbar: true, stapelbar: true, gewicht: 500, tags: ["frucht"], zutat: { art: "grundstoff", extrakt: 10, aromen: { malz: 60, frucht: 20 } } },
  flasche: { text: "g.flasche", aufhebbar: true, stapelbar: true, gewicht: 400, gefaess: true },
};
const KULTUREN = {
  hefe: { text: "k.hefe", vergaerung: 75, vertraegt: 90, aromen: { frucht: 10 }, gaerungsart: "obergaerig" },
  schwach: { text: "k.schwach", vergaerung: 60, vertraegt: 40 },
};
// frei und rein liegen auf demselben Gebiet; rein verlangt die Schule, nur Malz und obergärige Hefe
const ZIELGEBIETE = {
  frei: { text: "z.frei", familie: "test", spannen: { malz: [50, 100] } },
  rein: { text: "z.rein", familie: "test", spannen: { malz: [50, 100] }, bedingungen: { schule: ["rein"], nurZutaten: ["malz"], gaerungsart: ["obergaerig"] } },
};
const SCHULEN = {
  rein: { text: "s.rein", aromen: { malz: 5 }, modifikatoren: [{ ziel: "brauen.unschaerfe", art: "prozent", betrag: -50 }] },
  andere: { text: "s.andere", modifikatoren: [{ ziel: "brauen.unschaerfe", art: "prozent", betrag: 100 }] },
};
const TESTEFFEKTE = { ...effekte, schule_lernen: { schritte: [{ baustein: "brauschule_lernen", brauschule: "rein" }] } };
const TROCKENBIER = { gegenstand: "trockenbier", haltbarkeit: 500, muffig: "adjektiv.muffig", anruehren: { imKampfAb: 2, imKampf: { 2: 200, 3: 100 }, hitzeProzent: 75 } };

function spielBauen({ unschaerfe = 0 } = {}) {
  const gelaende = { kessel: { text: "g.kessel", kennung: "u", passierbar: false, durchsichtig: true, kessel: { portionen: 4, unschaerfe } } };
  const spiel = miniSpiel(RAUM, {
    gelaende, effekte: TESTEFFEKTE, zustaende, gegenstaende: GEGENSTAENDE, kulturen: KULTUREN, zielgebiete: ZIELGEBIETE, brauschulen: SCHULEN,
    regeln: { brauen: { verderben: 0, schwach: { chance: 0, plus: 20 }, trockenbier: TROCKENBIER } },
  });
  const ninkasi = wesen(spiel, 2, 1, "ninkasi", 100, {
    werte: werteAusDaten({ lp: { grundwert: 100, anfangswert: 50 }, mp: { grundwert: 100, anfangswert: 50 }, pegel: { anfangswert: 0 } }),
    kulturen: ["hefe", "schwach"], brauschulen: ["rein", "andere"], inventar: [],
  });
  spiel.zustand.spielerinId = ninkasi.id;
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  return { spiel, ninkasi, meldungen: meldungenMitschneiden(spiel) };
}

const tragen = (spiel, ninkasi, typ, anzahl = 1) => gegenstandTragen(spiel, ninkasi, { typ, ...structuredClone(GEGENSTAENDE[typ]), ...(anzahl > 1 && { anzahl }) });
const sud = (malz, zusatz = {}) => ({ art: "brauen", zutaten: [{ gegenstandId: malz.id, menge: 2 }], portionen: 1, kultur: "hefe", ...zusatz });
const getraenkIm = (spiel, ninkasi) => ninkasi.inventar.map((id) => spiel.zustand.entitaeten[id]).filter((stueck) => stueck?.sud).at(-1);

test("Bedingungen: Schule, Kultur ohne Merkmale ihrer Form, Gärungsart (die Flora gärt spontan) und nur Zutaten mit Tag", () => {
  const { spiel } = spielBauen();
  const daten = spiel.daten;
  const gebiet = (bedingungen) => ({ spannen: { malz: [0, 100] }, bedingungen });
  assert.deepEqual(bedingungenVerfehlt(daten, gebiet({ schule: ["rein"] }), { schule: null }), [{ art: "schule", verlangt: ["rein"] }]);
  assert.deepEqual(bedingungenVerfehlt(daten, gebiet({ schule: ["rein"] }), { schule: "rein" }), []);
  assert.deepEqual(bedingungenVerfehlt(daten, gebiet({ kultur: ["hefe"] }), { kultur: "hefe~stark" }), [], "eine Form zählt als ihre Kultur");
  assert.equal(bedingungenVerfehlt(daten, gebiet({ kultur: ["hefe"] }), { kultur: "schwach" })[0].art, "kultur");
  assert.equal(gaerungsartVon(daten, "hefe"), "obergaerig");
  assert.equal(gaerungsartVon(daten, "schwach"), null);
  assert.equal(gaerungsartVon(daten, "spontan", { vergaerung: 50 }), "spontan");
  assert.deepEqual(bedingungenVerfehlt(daten, gebiet({ gaerungsart: ["spontan"] }), { kultur: "spontan", flora: {} }), []);
  assert.deepEqual(bedingungenVerfehlt(daten, gebiet({ nurZutaten: ["malz"] }), { zutaten: ["malz", "dattel"] }), [{ art: "nurZutaten", verlangt: ["malz"], fremde: ["dattel"] }]);
  assert.deepEqual(bedingungenVerfehlt(daten, gebiet({}), {}), [], "ohne Bedingungen fehlt nichts");
});

test("Vorrang: das Gebiet mit erfüllten Bedingungen geht vor, sonst trifft der Rückfall ohne Bedingung", () => {
  const { spiel } = spielBauen();
  const profil = { malz: 80 };
  const voll = { schule: "rein", kultur: "hefe", zutaten: ["malz"] };
  assert.equal(zielgebietFinden(spiel.daten, profil, voll).name, "rein");
  assert.equal(zielgebietFinden(spiel.daten, profil, { ...voll, schule: null }).name, "frei");
  assert.equal(zielgebietFinden(spiel.daten, profil).name, "frei", "ohne Umfeld zählen Gebiete mit Bedingungen nicht");
  assert.deepEqual(verfehlteZielgebiete(spiel.daten, profil, { ...voll, zutaten: ["malz", "dattel"] }), [{ name: "rein", fehlt: [{ art: "nurZutaten", verlangt: ["malz"], fremde: ["dattel"] }] }]);
  assert.deepEqual(umfeldDesSuds({ zutaten: [{ typ: "malz" }, { typ: "malz" }], kultur: "hefe" }), { schule: null, kultur: "hefe", flora: null, zutaten: ["malz"], rezept: null });
});

test("Befehl: die Schule verschiebt das Profil, ihre Modifikatoren wirken nur mit ihr, eine unbekannte wird abgelehnt", () => {
  const { spiel, ninkasi } = spielBauen({ unschaerfe: 100 });
  const malz = tragen(spiel, ninkasi, "malz", 4);
  tragen(spiel, ninkasi, "flasche", 2);
  const frei = sudVorbereiten(spiel, ninkasi, sud(malz));
  const rein = sudVorbereiten(spiel, ninkasi, sud(malz, { schule: "rein" }));
  assert.equal(rein.mitte.malz, frei.mitte.malz + 5, "die Aromen der Schule");
  assert.equal(rein.unschaerfe.malz, Math.floor(frei.unschaerfe.malz / 2), "-50 % mit dem Tag der gewählten Schule, die andere wirkt nicht");
  assert.equal(rein.eingabe.schule, "rein");
  assert.equal(befehlGeben(spiel, sud(malz, { schule: "fremd" })).grund, "schule_unbekannt");
  ninkasi.brauschulen = [];
  assert.equal(befehlGeben(spiel, sud(malz, { schule: "rein" })).grund, "schule_unbekannt", "nur gelernte Schulen");
});

test("Sud: mit Schule das bedingte Gebiet, ohne der Rückfall mit Hinweis; verborgen ohne Namen, aufgedeckt mit; Hausrezept mit Schule", () => {
  const { spiel, ninkasi, meldungen } = spielBauen();
  const malz = tragen(spiel, ninkasi, "malz", 6);
  tragen(spiel, ninkasi, "flasche", 3);
  assert.equal(befehlGeben(spiel, sud(malz)).ok, true);
  assert.equal(getraenkIm(spiel, ninkasi).sud.zielgebiet, "frei");
  const hinweis = () => meldungen.filter((meldung) => meldung.art === "bedingung_verfehlt").at(-1);
  assert.deepEqual([hinweis().zielgebiet, hinweis().fehlt], [null, { art: "schule", verlangt: ["rein"] }], "verborgen: nur woran es liegt");
  spiel.zustand.wissen.zielgebiete.push("rein");
  befehlGeben(spiel, sud(malz));
  assert.deepEqual(hinweis().zielgebiet, { name: "rein", text: "z.rein" }, "aufgedeckt: mit dem Gebiet");
  const vorher = meldungen.length;
  assert.equal(befehlGeben(spiel, sud(malz, { schule: "rein" })).ok, true);
  assert.equal(getraenkIm(spiel, ninkasi).sud.zielgebiet, "rein");
  assert.ok(!meldungen.slice(vorher).some((meldung) => meldung.art === "bedingung_verfehlt"), "erfüllt: kein Hinweis");
  assert.equal(spiel.zustand.rezepte["haus:rein"].schule, "rein");
  const eingabe = { zutaten: [{ typ: "malz", menge: 2 }], verfahren: { maische: "warm", gewuerz: "frueh" }, kultur: "hefe", portionen: 1 };
  assert.equal(rezeptFinden(spiel, { ...eingabe, schule: "rein" }), "haus:rein");
  assert.equal(rezeptFinden(spiel, eingabe), "haus:frei", "ohne Schule nach dem Hausrezept ohne Schule");
});

test("Trockenbier: merkt sich Schule und Zutatenarten, beim Anrühren zählen sie für die Bedingungen", () => {
  const { spiel, ninkasi } = spielBauen();
  const malz = tragen(spiel, ninkasi, "malz", 2);
  tragen(spiel, ninkasi, "flasche", 1);
  assert.equal(befehlGeben(spiel, { art: "brauen", zutaten: [{ gegenstandId: malz.id, menge: 2 }], portionen: 1, kultur: null, abfuellen: "trocken", schule: "rein" }).ok, true);
  const [stueck] = trockenbierIm(spiel, ninkasi);
  assert.equal(stueck.trockenbier.schule, "rein");
  assert.deepEqual(stueck.trockenbier.zutaten, ["malz"]);
  assert.equal(befehlGeben(spiel, { art: "anruehren", gegenstandId: stueck.id, kultur: "hefe" }).ok, true);
  assert.equal(getraenkIm(spiel, ninkasi).sud.zielgebiet, "rein");
});

test("Braufenster: 6 wechselt die Schule unter den gelernten, der Befehl trägt sie, beim Absud nicht", () => {
  const { spiel, ninkasi } = spielBauen();
  tragen(spiel, ninkasi, "malz", 2);
  let { zustand } = braufensterOeffnen(spiel);
  assert.equal(zustand.schule, null);
  const schulen = [];
  for (let i = 0; i < 3; i++) { zustand = brauTaste(zustand, { code: "Digit6" }, spiel).zustand; schulen.push(zustand.schule); }
  assert.deepEqual(schulen, ["rein", "andere", null]);
  zustand = brauTaste(zustand, { code: "Digit6" }, spiel).zustand;
  assert.equal(braubefehl(spiel, zustand).schule, "rein");
  assert.equal(braubefehl(spiel, { ...zustand, kultur: null }).schule, undefined, "der Absud kennt keine Schule");
  assert.equal(braubefehl(spiel, { ...zustand, kultur: null, abfuellen: "trocken" }).schule, "rein");
});

test("Lernen: der Baustein brauschule_lernen trägt die Schule ein, ein zweites Mal ist sie bekannt", () => {
  const { spiel, ninkasi, meldungen } = spielBauen();
  ninkasi.brauschulen = [];
  effektAnwenden(spiel, "schule_lernen", { quelleId: ninkasi.id, zielId: ninkasi.id });
  effektAnwenden(spiel, "schule_lernen", { quelleId: ninkasi.id, zielId: ninkasi.id });
  assert.deepEqual(ninkasi.brauschulen, ["rein"]);
  assert.deepEqual(meldungen.filter((meldung) => meldung.art.startsWith("brauschule_")).map((meldung) => meldung.art), ["brauschule_gelernt", "brauschule_bekannt"]);
});

test("Hinweis als Text: aufgedeckt mit Gebiet und Verlangtem, verborgen nur, woran es liegt", () => {
  const grammatik = erstelleGrammatik(grammatikDe);
  const texte = erstelleTexte(texteDe, grammatik);
  const spiel = { daten: datenLaden(rohdaten, { texte: texteDe, nomenPruefen: grammatik.pruefen }) };
  const reines = { name: "reines_bier", text: "zielgebiet.reines_bier" };
  assert.equal(bedingungHinweisText(spiel, texte, { zielgebiet: reines, fehlt: { art: "schule", verlangt: ["reinheitsgebot"] } }), "Für reines Bier fehlt die Schule: Reinheitsgebot.");
  assert.equal(bedingungHinweisText(spiel, texte, { zielgebiet: null, fehlt: { art: "gaerungsart", verlangt: ["obergaerig"] } }), "Hier liegt noch etwas Verborgenes, es liegt an der Gärung.");
  assert.match(bedingungHinweisText(spiel, texte, { zielgebiet: reines, fehlt: { art: "nurZutaten", verlangt: ["malz"], fremde: ["datteln"] } }), /^Für reines Bier passt eine Zutat nicht: Dattel/);
});

test("Datenprüfung: Brauschulen, Bedingungen, Gärungsarten, Schule im Rezept und an Wesen; Ninkasi beginnt ohne Schule", () => {
  const fehlerMit = (aendern, teil) => {
    const roh = structuredClone(rohdaten);
    aendern(roh);
    return vorbereiten(roh).fehler.some((meldung) => meldung.includes(teil));
  };
  assert.ok(!fehlerMit(() => {}, "brauschul"), "der Inhalt ist gültig");
  assert.ok(!fehlerMit(() => {}, "bedingungen"));
  assert.ok(fehlerMit((roh) => { roh.zielgebiete.reines_bier.bedingungen.schule = ["fremd"]; }, 'zielgebiete.reines_bier.bedingungen.schule: "fremd"'));
  assert.ok(fehlerMit((roh) => { roh.zielgebiete.reines_bier.bedingungen.mond = ["voll"]; }, 'Bedingung "mond"'));
  assert.ok(fehlerMit((roh) => { roh.zielgebiete.reines_bier.bedingungen.nurZutaten = []; }, "nurZutaten muss eine nicht leere Liste"));
  assert.ok(fehlerMit((roh) => { roh.kulturen.bierhefe.gaerungsart = "lauwarm"; }, "kulturen.bierhefe: gaerungsart"));
  assert.ok(fehlerMit((roh) => { roh.regeln.brauen.gaerungsarten = ["obergaerig"]; }, "regeln.brauen.gaerungsarten"));
  assert.ok(fehlerMit((roh) => { roh.brauschulen.reinheitsgebot.aromen = { umami: 5 }; }, "Aromaachse \"umami\""));
  assert.ok(fehlerMit((roh) => { roh.rezepte.dunkles_bier.schule = "fremd"; }, 'rezepte.dunkles_bier: Brauschule "fremd"'));
  assert.ok(fehlerMit((roh) => { roh.wesen.ninkasi.brauschulen = ["fremd"]; }, "wesen.ninkasi: brauschulen"));
  assert.ok(fehlerMit((roh) => { roh.effekte.brauschule_reinheitsgebot.schritte[0].brauschule = "fremd"; }, 'Brauschule "fremd"'));
  assert.equal(rohdaten.wesen.ninkasi.brauschulen, undefined, "Ninkasi beginnt ohne Schule");
});
