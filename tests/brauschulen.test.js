// Brauschulen und Bedingungen der Zielgebiete (src/systeme/brauschulen.js, src/systeme/sud.js): jede Art von Bedingung,
// Vorrang und Rückfall bei Überlappung, Schule im Befehl mit Profil und Modifikatoren nur mit ihrem Tag, Rezept und
// Hausrezept mit Schule, Trockenbier, Ausreißer und Launen einer Schule, der Hinweis bei verfehlten Bedingungen, Braufenster, Lernen und Datenprüfung.
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { miniSpiel, wesen, meldungenMitschneiden, gegenstandTragen } from "./hilfen.js";
import { befehlGeben, datenLaden, neuesSpiel } from "../src/kern/spiel.js";
import { spielerin } from "../src/kern/zustand.js";
import { gelaendeSetzen } from "../src/systeme/gelaende.js";
import { stufenBeginnen, dauerDerStufen } from "../src/systeme/reifen.js";
import { fensterOeffnen } from "../src/eingabe/fenster.js";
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
import { bedingungenVerfehlt, zielgebietFinden, verfehlteZielgebiete, umfeldDesSuds, gaerungsartVon, wirkungBerechnen } from "../src/systeme/sud.js";
import { ausreisserDerSchule } from "../src/systeme/brauschulen.js";
import { fensterHtml } from "../src/anzeige/fenster.js";
import "../src/anzeige/braufenster.js"; // meldet den Fensterinhalt an
import { sudVorbereiten } from "../src/systeme/brauen.js";
import { rezeptFinden } from "../src/systeme/rezepte.js";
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

function spielBauen({ unschaerfe = 0, startwert = 1 } = {}) {
  const gelaende = { kessel: { text: "g.kessel", kennung: "u", passierbar: false, durchsichtig: true, kessel: { portionen: 4, unschaerfe } } };
  const spiel = miniSpiel(RAUM, {
    gelaende, effekte: TESTEFFEKTE, zustaende, gegenstaende: GEGENSTAENDE, kulturen: KULTUREN, zielgebiete: ZIELGEBIETE, brauschulen: SCHULEN, startwert,
    regeln: { brauen: { verderben: 0, schwach: { chance: 0, plus: 20 } } },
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
  const eingabe = { zutaten: [{ typ: "malz", menge: 2 }], verfahren: { gewuerz: "frueh" }, kultur: "hefe", portionen: 1 };
  assert.equal(rezeptFinden(spiel, { ...eingabe, schule: "rein" }), "haus:rein");
  assert.equal(rezeptFinden(spiel, eingabe), "haus:frei", "ohne Schule nach dem Hausrezept ohne Schule");
});


test("Braufenster: 6 wechselt die Schule unter den gelernten, der Befehl trägt sie, beim Absud nicht", () => {
  const { spiel, ninkasi } = spielBauen();
  tragen(spiel, ninkasi, "malz", 2);
  let { zustand } = braufensterOeffnen(spiel);
  assert.equal(zustand.schule, null);
  const schulen = [];
  for (let i = 0; i < 3; i++) { zustand = brauTaste(zustand, { code: "Digit3" }, spiel).zustand; schulen.push(zustand.schule); }
  assert.deepEqual(schulen, ["rein", "andere", null]);
  zustand = brauTaste(zustand, { code: "Digit3" }, spiel).zustand;
  assert.equal(braubefehl(spiel, zustand).schule, "rein");
  assert.equal(braubefehl(spiel, { ...zustand, kultur: null }).schule, undefined, "der Absud kennt keine Schule");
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
  const schule = (roh) => roh.brauschulen.spontane_gaerung;
  assert.ok(fehlerMit((roh) => { schule(roh).gaerungsarten = ["lauwarm"]; }, "brauschulen.spontane_gaerung: gaerungsarten"));
  assert.ok(fehlerMit((roh) => { roh.brauschulen.reinheitsgebot.nurZutaten = []; }, "brauschulen.reinheitsgebot: nurZutaten"));
  assert.ok(fehlerMit((roh) => { schule(roh).ausreisser.chance = 101; }, "brauschulen.spontane_gaerung: ausreisser"));
  assert.ok(fehlerMit((roh) => { delete schule(roh).ausreisser; }, "launen brauchen ausreisser"));
  assert.ok(fehlerMit((roh) => { schule(roh).launen.gehalt = 0; }, "launen muss"));
  assert.ok(fehlerMit((roh) => { schule(roh).launen.zustaende = ["fremd"]; }, 'Zustand "fremd"'));
  assert.ok(fehlerMit((roh) => { schule(roh).launen.zustaende = ["gereizt"]; }, 'Zustand "gereizt" braucht eine feste dauer'));
  assert.equal(rohdaten.wesen.ninkasi.brauschulen, undefined, "Ninkasi beginnt ohne Schule");
});

// Ein Spiel mit einer Schule "wild" für obergärige Kulturen; das Zielgebiet hat keinen Zusatz
function wildBauen({ ausreisser = { chance: 100, praechtig: 50, plus: 50, minus: 50 }, modifikatoren = [], startwert = 1, kraut = false, verderben = 0 } = {}) {
  const gebaut = spielBauen({ startwert });
  const { spiel, ninkasi } = gebaut;
  const launen = { gehalt: 20, zustaende: ["laune_eins", "laune_zwei"] };
  spiel.daten = {
    ...spiel.daten,
    brauschulen: { ...SCHULEN, wild: { text: "s.wild", gaerungsarten: ["obergaerig"], ausreisser, launen, modifikatoren: [{ ziel: "brauen.wirkung.lp", art: "prozent", betrag: 10 }] } },
    zustaende: { ...spiel.daten.zustaende, laune_eins: { text: "z.eins", dauer: 1000 }, laune_zwei: { text: "z.zwei", dauer: 2000 }, wuerze: { text: "z.wuerze", dauer: 500 } },
    regeln: { ...spiel.daten.regeln, brauen: { ...spiel.daten.regeln.brauen, verderben } },
  };
  if (kraut) spiel.daten.gegenstaende = { ...spiel.daten.gegenstaende, malz: { ...GEGENSTAENDE.malz, zutat: { ...GEGENSTAENDE.malz.zutat, zusatz: { zustand: "wuerze", gehalt: 10 } } } };
  ninkasi.brauschulen = ["wild", "rein"];
  ninkasi.modifikatoren = modifikatoren;
  const malz = tragen(spiel, ninkasi, "malz", 60);
  tragen(spiel, ninkasi, "flasche", 30);
  // die früheren Getränke kommen vorher weg, damit das neue nicht mit ihnen stapelt
  const sudBrauen = (zusatz = { schule: "wild" }) => {
    ninkasi.inventar = ninkasi.inventar.filter((id) => !spiel.zustand.entitaeten[id].sud);
    assert.equal(befehlGeben(spiel, sud(malz, zusatz)).ok, true);
    return getraenkIm(spiel, ninkasi);
  };
  return { ...gebaut, malz, sudBrauen };
}
const punkte = (ziel, betrag) => ({ ziel, tag: "wild", art: "plus", betrag });

test("Gärungsart der Schule: mit anderer Kultur abgelehnt, das Fenster nennt den Grund", () => {
  const { spiel, malz } = wildBauen();
  assert.equal(befehlGeben(spiel, sud(malz, { schule: "wild", kultur: "schwach" })).grund, "schule_gaerungsart");
  assert.equal(sudVorbereiten(spiel, spiel.zustand.entitaeten[spiel.zustand.spielerinId], sud(malz, { schule: "wild" })).grund, undefined);
  assert.equal(befehlGeben(spiel, sud(malz, { schule: "rein", kultur: "schwach" })).ok, true, "ohne Angabe braut eine Schule mit jeder Kultur");
});

test("Zutaten der Schule: eine fremde lehnt sie ab, auch gemischt; frei, mit anderer Schule und im Absud gilt die Liste nicht", () => {
  const { spiel, ninkasi } = spielBauen();
  spiel.daten = { ...spiel.daten, brauschulen: { ...SCHULEN, rein: { ...SCHULEN.rein, nurZutaten: ["malz"] } } };
  const malz = tragen(spiel, ninkasi, "malz", 10), dattel = tragen(spiel, ninkasi, "dattel", 10);
  tragen(spiel, ninkasi, "flasche", 10);
  const grund = (zutaten, weitere) => sudVorbereiten(spiel, ninkasi, { ...sud(malz, weitere), zutaten: zutaten.map(({ id }) => ({ gegenstandId: id, menge: 1 })) }).grund;
  assert.equal(grund([malz], { schule: "rein" }), undefined);
  assert.equal(grund([dattel], { schule: "rein" }), "schule_zutaten");
  assert.equal(grund([malz, dattel], { schule: "rein" }), "schule_zutaten");
  assert.equal(grund([malz, dattel], { schule: "andere" }), undefined);
  assert.equal(grund([malz, dattel], {}), undefined);
  assert.equal(grund([malz, dattel], { schule: "rein", kultur: null }), undefined, "der Absud kennt keine Schule");
  const vorher = dattel.anzahl;
  assert.equal(befehlGeben(spiel, { ...sud(malz, { schule: "rein" }), zutaten: [{ gegenstandId: dattel.id, menge: 1 }] }).grund, "schule_zutaten");
  assert.equal(dattel.anzahl, vorher, "nichts verbraucht");
});

test("Vollendung: mit höherer Grenze trägt der Sud mehr als 100 Güte, wirkt stärker und hält länger", () => {
  const { spiel, ninkasi } = spielBauen();
  const malz = tragen(spiel, ninkasi, "malz", 20);
  tragen(spiel, ninkasi, "flasche", 20);
  const brauen = (grenze) => {
    ninkasi.inventar = ninkasi.inventar.filter((id) => !spiel.zustand.entitaeten[id].sud);
    ninkasi.modifikatoren = [{ ziel: "brauen.guete", tag: "rein", art: "plus", betrag: 200 }, { ziel: "brauen.gueteHoechstens", tag: "rein", art: "plus", betrag: grenze }];
    assert.equal(befehlGeben(spiel, sud(malz, { schule: "rein" })).ok, true);
    const { sud: gebraut } = getraenkIm(spiel, ninkasi);
    const mengen = wirkungBerechnen(spiel.daten, gebraut);
    return { guete: gebraut.guete, dauer: dauerDerStufen(spiel, ninkasi, gebraut), mengen: JSON.stringify(mengen), lp: mengen.mengen.lp };
  };
  const gewoehnlich = brauen(0), vollendet = brauen(25);
  assert.deepEqual([gewoehnlich.guete, vollendet.guete], [100, 125]);
  assert.ok(vollendet.lp > gewoehnlich.lp, `${gewoehnlich.mengen} → ${vollendet.mengen}`);
  assert.ok(vollendet.dauer > gewoehnlich.dauer);
});

test("Reinheitsgebot im Spiel: das Braufenster lehnt Datteln und wilde Hefe ab und nennt die Grenze der Güte", () => {
  const grammatik = erstelleGrammatik(grammatikDe);
  const texte = erstelleTexte(texteDe, grammatik);
  const daten = datenLaden(rohdaten, { texte: texteDe, nomenPruefen: grammatik.pruefen });
  const spiel = neuesSpiel(daten, 5);
  const ninkasi = spielerin(spiel.zustand);
  ninkasi.kulturen = ["wilde_hefe", "bierhefe"];
  ninkasi.brauschulen = ["reinheitsgebot"];
  ninkasi.inventar = [];
  gelaendeSetzen(spiel, { x: ninkasi.position.x + 1, y: ninkasi.position.y }, "tonkessel");
  const nehmen = (typ) => gegenstandTragen(spiel, ninkasi, { typ, ...structuredClone(daten.gegenstaende[typ]), anzahl: 2 });
  const malz = nehmen("gerstenmalz"), datteln = nehmen("datteln");
  nehmen("leere_flasche");
  const { zustand } = braufensterOeffnen(spiel);
  const html = (zutat, kultur) => fensterHtml({ spiel, daten, texte, version: "test" }, fensterOeffnen([], "brauen", { ...zustand, mengen: { [zutat.id]: 2 }, portionen: 1, schule: "reinheitsgebot", kultur }));
  assert.match(html(datteln, "bierhefe"), /Mit einer der gewählten Zutaten braut diese Brauschule nicht/);
  assert.match(html(malz, "wilde_hefe"), /Zu dieser Brauschule passt die Gärung der gewählten Kultur nicht/);
  assert.doesNotMatch(html(malz, "bierhefe"), /Brauschule nicht|passt die Gärung/);
  ninkasi.modifikatoren = [{ ziel: "brauen.guete", art: "plus", betrag: 5 }];
  assert.match(html(malz, "bierhefe"), /Güte \+5, höchstens 100 %/);
  ninkasi.modifikatoren.push({ ziel: "brauen.gueteHoechstens", art: "plus", betrag: 25 });
  assert.match(html(malz, "bierhefe"), /Güte \+5, höchstens 125 %/);
});

test("Ausreißer: prächtig und fade ändern jede Wirkung und stehen am Getränk; ohne die Schule und verdorben kein Wurf", () => {
  const immer = (praechtig, weitere = []) => wildBauen({ ausreisser: { chance: 100, praechtig, plus: 50, minus: 50 }, modifikatoren: weitere });
  const oben = immer(100), bier = oben.sudBrauen();
  assert.equal(bier.sud.ausreisser, "praechtig");
  assert.deepEqual(bier.sud.wirkung, { lp: 165, gestaerkt: 150, mp: 150, pp: 150 }, "die 110 % der Schule mal 1,5");
  assert.deepEqual(bier.adjektive, ["adjektiv.praechtig"]);
  assert.equal(bier.sud.zusaetze, undefined, "ohne Chance keine Laune");
  assert.deepEqual(oben.meldungen.filter(({ art }) => art.startsWith("sud_") || art === "laune_der_luft").map(({ art }) => art), ["sud_praechtig"]);
  const unten = immer(0), fades = unten.sudBrauen();
  assert.deepEqual([fades.sud.ausreisser, fades.sud.wirkung, fades.adjektive], ["fade", { lp: 55, gestaerkt: 50, mp: 50, pp: 50 }, ["adjektiv.fade"]]);
  assert.equal(immer(0, [punkte("ausreisser.praechtig", 100)]).sudBrauen().sud.ausreisser, "praechtig", "Punkte der Brauerin");
  assert.equal(immer(100, [punkte("ausreisser.plus", 100)]).sudBrauen().sud.wirkung.mp, 250);

  const frei = immer(100);
  assert.equal(frei.sudBrauen({ schule: "rein" }).sud.ausreisser, undefined);
  assert.ok(!JSON.stringify(frei.spiel.zustand).includes('"ausreisser"'), "ohne die Schule kein Wurf");
  const verdorben = wildBauen({ ausreisser: { chance: 100, praechtig: 100, plus: 50, minus: 50 }, verderben: 100 });
  assert.equal(verdorben.sudBrauen().sud.ausreisser, undefined);
  assert.ok(!verdorben.meldungen.some(({ art }) => art === "sud_praechtig"));
});

test("Ausreißer: die Häufigkeiten folgen den Chancen", () => {
  const { spiel, ninkasi } = wildBauen();
  const { praechtig, fade } = ausreisserDerSchule(spiel, ninkasi, "wild");
  assert.deepEqual([praechtig, fade], [50, 50]);
  const zaehler = { praechtig: 0, fade: 0, ohne: 0 };
  for (let lauf = 0; lauf < 40; lauf++) {
    const { sudBrauen } = wildBauen({ ausreisser: { chance: 50, praechtig: 50, plus: 50, minus: 50 }, startwert: lauf + 1 });
    for (let i = 0; i < 25; i++) zaehler[sudBrauen().sud.ausreisser ?? "ohne"]++;
  }
  const summe = zaehler.praechtig + zaehler.fade + zaehler.ohne;
  assert.equal(summe, 1000);
  assert.ok(Math.abs(zaehler.praechtig - 250) < 60 && Math.abs(zaehler.fade - 250) < 60, JSON.stringify(zaehler));
});

test("Laune der Luft: nur ein prächtiger Sud ohne Zusatz trägt einen Zustand der Schule, mit Meldung", () => {
  const oben = { chance: 100, praechtig: 100, plus: 50, minus: 50 };
  const immer = [punkte("ausreisser.laune", 100)];
  const gesehen = new Set();
  const { spiel, meldungen, sudBrauen } = wildBauen({ ausreisser: oben, modifikatoren: immer });
  for (let i = 0; i < 20; i++) {
    const { zusaetze } = sudBrauen().sud;
    const [zustand] = Object.keys(zusaetze);
    assert.deepEqual(zusaetze, { [zustand]: { gehalt: 20, dauer: spiel.daten.zustaende[zustand].dauer } });
    assert.equal(meldungen.findLast(({ art }) => art === "laune_der_luft").zustand, zustand);
    gesehen.add(zustand);
  }
  assert.deepEqual([...gesehen].sort(), ["laune_eins", "laune_zwei"], "zufällig aus der Liste");
  assert.equal(wildBauen({ ausreisser: { ...oben, praechtig: 0 }, modifikatoren: immer }).sudBrauen().sud.zusaetze, undefined, "ein fader Sud nicht");
  const wuerzig = wildBauen({ ausreisser: oben, modifikatoren: immer, kraut: true });
  assert.deepEqual(Object.keys(wuerzig.sudBrauen().sud.zusaetze), ["wuerze"], "die Kräuterwirkung bleibt");
  assert.ok(!wuerzig.meldungen.some(({ art }) => art === "laune_der_luft"));
});

test("Spontane Gärung im Spiel: das Braufenster nennt Chancen und Grund, das Bier trägt sein Adjektiv über die Stufen", () => {
  const grammatik = erstelleGrammatik(grammatikDe);
  const texte = erstelleTexte(texteDe, grammatik);
  const daten = datenLaden(rohdaten, { texte: texteDe, nomenPruefen: grammatik.pruefen });
  const spiel = neuesSpiel(daten, 5);
  const ninkasi = spielerin(spiel.zustand);
  ninkasi.kulturen = ["wilde_hefe", "bierhefe"];
  ninkasi.brauschulen = ["spontane_gaerung"];
  ninkasi.inventar = [];
  gelaendeSetzen(spiel, { x: ninkasi.position.x + 1, y: ninkasi.position.y }, "tonkessel");
  const malz = gegenstandTragen(spiel, ninkasi, { typ: "gerstenmalz", ...structuredClone(daten.gegenstaende.gerstenmalz), anzahl: 2 });
  gegenstandTragen(spiel, ninkasi, { typ: "leere_flasche", ...structuredClone(daten.gegenstaende.leere_flasche) });
  const { zustand } = braufensterOeffnen(spiel);
  const html = (weitere = {}) => fensterHtml({ spiel, daten, texte, version: "test" }, fensterOeffnen([], "brauen", { ...zustand, mengen: { [malz.id]: 2 }, portionen: 1, schule: "spontane_gaerung", ...weitere }));
  for (const kultur of ["spontan", "wilde_hefe"]) assert.match(html({ kultur }), /Gerät mit 25 % prächtig \(Wirkung \+50 %\).*Bleibt mit 25 % fade \(Wirkung −50 %\)/);
  assert.doesNotMatch(html({ kultur: "wilde_hefe" }), /Laune/);
  ninkasi.modifikatoren = [{ ziel: "ausreisser.laune", art: "plus", betrag: 40 }];
  assert.match(html({ kultur: "wilde_hefe" }), /mit 40 % eine Laune der Luft/);
  assert.match(html({ kultur: "bierhefe" }), /Zu dieser Brauschule passt die Gärung der gewählten Kultur nicht/);

  const getraenk = { sud: { profil: {}, guete: 60, ausreisser: "fade" }, id: 999999 };
  stufenBeginnen(spiel, ninkasi, getraenk, true);
  assert.deepEqual(getraenk.adjektive, ["adjektiv.fade", "adjektiv.sauer"]);
  assert.equal(texte.nomenForm({ text: "gegenstand.sud", adjektive: ["adjektiv.fade"] }, "nom", "ein"), "ein fades selbstgebrautes Bier");
});
