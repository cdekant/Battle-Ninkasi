// Skills: Umrechnung der EP, Stufen und Ränge, Voraussetzungen, Modifikatorquelle, Bedingungen, Befehl lernen,
// Bausteine, Anforderungen an Ausrüstung und Fähigkeiten, Ausbau, Auslöser der Skills, Datenprüfung
import { kraeuterkundeVon } from "../src/systeme/absud.js";
import { extraktDerBrauerin, rohstoffModifikatoren } from "../src/systeme/rohstoffe.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { rohdaten, texteDe as texte } from "../src/inhalt.js";
import { miniSpiel, wesen, lernendeSpielerin, gegenstandTragen, meldungenMitschneiden, rohdatenMitTesteintraegen, hakenFuerTest, weltLaufenLassen, spielerinSetzen, allesSichtbar } from "./hilfen.js";
import { versetzen } from "../src/systeme/bewegung.js";
import { datenLaden, neuesSpiel, befehlGeben, befehlAusfuehren, spielstand, nachspielen } from "../src/kern/spiel.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { effektAnwenden } from "../src/kern/effekte.js";
import { vorgangAbschliessen } from "../src/kern/vorgang.js";
import { modifiziert, modifikatorHinzufuegen, bedingungenErfuellt, werteAusDaten, hoechstwert } from "../src/kern/werte.js";
import { spielerin } from "../src/kern/zustand.js";
import { hakenAusloesen } from "../src/kern/ereignisse.js";
import { vorbereiten } from "../src/kern/daten.js";
import { faehigkeitVon, faehigkeitFuer, risikochance, verbrauchVon, bezahlungVon, faehigkeitenVon, herkunftDer, zielartVon } from "../src/systeme/faehigkeiten.js";
import { gefuehltesGewicht, verlangsamungDes, ausweichabzugDes, schildBlocken } from "../src/systeme/ausruestung.js";
import { reichweiteSicht, sichtJeStufe } from "../src/systeme/sicht.js";
import { reichweiteDuft, haltbarkeitDuft } from "../src/systeme/duft.js";
import { reichweiteSpueren } from "../src/systeme/sinne.js";
import { reichweiteSchaetze, reichweiteSchatzart } from "../src/systeme/schatzgespuer.js";
import { reichweiteMagie } from "../src/systeme/magiegespuer.js";
import { trefferanteil, anteilInProzent, widerstandGegen, schadenNachWiderstand, kampfwert, nahkampf, ruestungGegen } from "../src/systeme/kampf.js";
import { zustandSetzen, istWehrlos } from "../src/systeme/zustaende.js";
import { rateBeimPegel, gewinnJeTreffer, anteilImKampf, optimalerPegel, rauschchance, filmrisschance } from "../src/systeme/stoffwechsel.js";
import { bierbauchAnteil, pegelJeSchaden } from "../src/systeme/bierbauch.js";
import { anteilAusWiderstand } from "../src/systeme/abwehr.js";
import { anstrichTreffer, anstrichStaerke } from "../src/systeme/bestreichen.js";
import { durststrafeProzent } from "../src/systeme/durst.js";
import { kesselUm, wirkungDerBrauerin, gueteDerBrauerin, zusaetzeDerBrauerin, ueberflussChance } from "../src/systeme/brauen.js";
import { abwandelnAnteil, handschriftChance } from "../src/systeme/rezepte.js";
import { kulturDerBrauerin, veredelungVon, mutationsChance } from "../src/systeme/kulturen.js";
import { ausreisserDerSchule } from "../src/systeme/brauschulen.js";
import { wirkungsnamenVon } from "../src/systeme/sud.js";
import { nachrueckenEinstellungen } from "../src/systeme/nachruecken.js";
import { entdeckenVon, reichweiteEntdecken, reichweiteWarnung, tastsinnVon } from "../src/systeme/fallen.js";
import { reaktionGegen } from "../src/systeme/reaktion.js";
import { kennerschaftVon, fluchGespuerVon } from "../src/systeme/kennen.js";
import { pflegeVon } from "../src/systeme/verschleiss.js";
import { glimmerZuwachs } from "../src/systeme/glimmer.js";
import { losreissChance } from "../src/systeme/festhalten.js";
import { letzterStandBereit, letzterStandAbklingzeit } from "../src/systeme/letzterstand.js";
import {
  schwellenVon, stufeVon, skillVon, epAufSkill, epBisHoechststufe, skillGesperrt, voraussetzungenVon,
  eigenschaftGrundwert, eigenschaftWirksam, epBisStufe, bezahlbareStufe, lernvorschau, ermoeglicht, skillUebersicht, lerntempoProzent,
} from "../src/systeme/skills.js";

const KARTE = [
  "#######",
  "#.....#",
  "#.....#",
  "#######",
];

const DORNEN = { bei: "nach_schaden", rolle: "ziel", ziel: "quelle", effekt: "dornen" };

const SKILLS = {
  kraft_grund: {
    text: "s.kraft", set: "kraft", tier: 1, primaer: "koerperlichkeit", sekundaer: "gewandtheit",
    jeStufe: [{ ziel: "lp", art: "prozent", betrag: 5 }], abStufe: { 2: { modifikatoren: [{ ziel: "ruestung", art: "plus", betrag: 1 }] } },
  },
  kraft_experte: { text: "s.kraft2", set: "kraft", tier: 2, primaer: "koerperlichkeit", sekundaer: "gewandtheit", jeStufe: [{ ziel: "lp", art: "prozent", betrag: 5 }] },
  zaeh: {
    text: "s.zaeh", set: "zaeh", tier: 1, primaer: "trinkfestigkeit", sekundaer: "koerperlichkeit",
    voraussetzungen: [{ skill: "kraft_grund", stufe: 1 }], jeStufe: [{ ziel: "ausweichen", art: "plus", betrag: 4 }],
  },
  geheim: { text: "s.geheim", set: "geheim", tier: 1, primaer: "braukunde", sekundaer: "klugheit", freischaltung: true },
  stachel: { text: "s.stachel", set: "stachel", tier: 1, primaer: "koerperlichkeit", sekundaer: "klugheit", abStufe: { 1: { ausloeser: [DORNEN] } } },
  griff: { text: "s.griff", set: "griff", tier: 1, primaer: "koerperlichkeit", sekundaer: "gewandtheit", techniken: ["schlag"] },
};

const EFFEKTE = {
  stoss: { schritte: [{ baustein: "schaden", art: "stumpf", menge: 2 }] },
  dornen: { schritte: [{ baustein: "schaden", art: "stumpf", menge: 1 }] },
  kratzer: { schritte: [{ baustein: "schaden", art: "stumpf", menge: 1 }] },
  freischalten: { schritte: [{ baustein: "skill_freischalten", skill: "geheim" }] },
  klueger: { schritte: [{ baustein: "eigenschaft_aendern", eigenschaft: "klugheit", menge: 2 }] },
  verdummen: { schritte: [{ baustein: "eigenschaft_aendern", eigenschaft: "klugheit", menge: -50 }] },
};

const RISIKEN = {
  ohne: [{ name: "ungeschickt", chance: [[0, 0], [1, 100]], wirkt: false }],
  ueber: [{ name: "ueberfordert", chance: [[0, 0], [1, 100]], wirkt: false }],
};

const KUNST = { text: "f.kunst", ziel: { art: "selbst" }, wirkung: "kratzer", skill: { name: "kraft_grund", stufe: 1, risiko: "ohne" }, anforderung: { eigenschaften: { klugheit: 11 }, risiko: "ueber" } };
const SCHLAG = {
  text: "f.schlag", ziel: { art: "selbst" }, wirkung: "kratzer", zeit: 100,
  ausbau: [
    { wenn: [{ bedingung: "skill_ab", skill: "kraft_grund", stufe: 1 }], aendert: { zeit: 80 } },
    { wenn: [{ bedingung: "skill_ab", skill: "kraft_grund", stufe: 2 }], aendert: { zeit: 60, verbrauch: { mp: 0 } } },
  ],
};

function aufstellen({ eigenschaften, regeln } = {}) {
  const spiel = miniSpiel(KARTE, { skills: SKILLS, effekte: EFFEKTE, risiken: RISIKEN, faehigkeiten: { kunst: KUNST, schlag: SCHLAG }, regeln });
  const ninkasi = lernendeSpielerin(spiel, 1, 1, { eigenschaften });
  return { spiel, ninkasi, meldungen: meldungenMitschneiden(spiel) };
}

const stufeSetzen = (ninkasi, name, lernpunkte) => { ninkasi.skills[name] = { lernpunkte, rest: 0 }; };

test("Umrechnung: EP x (2 x primär + sekundär) / Bezugswert, Bruchteile bleiben im Rest", () => {
  const { spiel, ninkasi } = aufstellen();
  assert.equal(epAufSkill(spiel, ninkasi, "kraft_grund", 10), 0);
  assert.deepEqual(ninkasi.skills.kraft_grund, { lernpunkte: 7, rest: 20 }, "300 / 40");
  epAufSkill(spiel, ninkasi, "kraft_grund", 10);
  assert.deepEqual(ninkasi.skills.kraft_grund, { lernpunkte: 15, rest: 0 }, "der Rest wird eingelöst");
  const stark = aufstellen({ eigenschaften: { koerperlichkeit: 20, gewandtheit: 20 } });
  epAufSkill(stark.spiel, stark.ninkasi, "kraft_grund", 10);
  assert.deepEqual(stark.ninkasi.skills.kraft_grund, { lernpunkte: 15, rest: 0 }, "doppelte Eigenschaften, doppeltes Tempo");
});

test("Stufen: Schwellen aufsummiert und mit dem Rang des Tiers vervielfacht", () => {
  const { spiel, ninkasi } = aufstellen();
  assert.deepEqual(schwellenVon(spiel, skillVon(spiel, "kraft_grund")), [50, 150, 350, 700, 1250]);
  assert.deepEqual(schwellenVon(spiel, skillVon(spiel, "kraft_experte")), [100, 300, 700, 1400, 2500]);
  assert.deepEqual(schwellenVon(spiel, { tier: 1, rang: 3 }), [150, 450, 1050, 2100, 3750], "eigener Rang");
  assert.equal(stufeVon(spiel, ninkasi, "kraft_grund"), 0);
  stufeSetzen(ninkasi, "kraft_grund", 149);
  assert.equal(stufeVon(spiel, ninkasi, "kraft_grund"), 1);
  stufeSetzen(ninkasi, "kraft_grund", 150);
  assert.equal(stufeVon(spiel, ninkasi, "kraft_grund"), 2);
});

test("Über Stufe 5 hinaus nimmt ein Skill nichts auf; jede neue Stufe wird gemeldet", () => {
  const { spiel, ninkasi, meldungen } = aufstellen();
  assert.equal(epBisHoechststufe(spiel, ninkasi, "kraft_grund"), 1667, "1250 x 40 / 30, aufgerundet");
  assert.equal(epAufSkill(spiel, ninkasi, "kraft_grund", 2000), 333);
  assert.deepEqual(ninkasi.skills.kraft_grund, { lernpunkte: 1250, rest: 0 });
  assert.deepEqual(meldungen.filter((meldung) => meldung.art === "skillstufe").map((meldung) => meldung.stufe), [1, 2, 3, 4, 5]);
  assert.equal(skillGesperrt(spiel, ninkasi, "kraft_grund"), "hoechststufe");
  assert.equal(epAufSkill(spiel, ninkasi, "kraft_grund", 5), 5);
});

test("Voraussetzungen der Tiers und eigene: gesperrte Skills nehmen nichts auf", () => {
  const { spiel, ninkasi } = aufstellen();
  assert.deepEqual(voraussetzungenVon(spiel, "kraft_experte"), [{ skill: "kraft_grund", stufe: 3 }]);
  assert.equal(skillGesperrt(spiel, ninkasi, "kraft_experte"), "skill_voraussetzung");
  assert.equal(skillGesperrt(spiel, ninkasi, "zaeh"), "skill_voraussetzung");
  assert.equal(epAufSkill(spiel, ninkasi, "zaeh", 10), 10);
  assert.equal(ninkasi.skills.zaeh, undefined);
  stufeSetzen(ninkasi, "kraft_grund", 50);
  assert.equal(skillGesperrt(spiel, ninkasi, "zaeh"), null);
  assert.equal(skillGesperrt(spiel, ninkasi, "kraft_experte"), "skill_voraussetzung");
  stufeSetzen(ninkasi, "kraft_grund", 350);
  assert.equal(skillGesperrt(spiel, ninkasi, "kraft_experte"), null);
  assert.equal(skillGesperrt(spiel, ninkasi, "geheim"), "nicht_freigeschaltet");
  assert.equal(skillGesperrt(spiel, ninkasi, "gibtsnicht"), "unbekannter_skill");
});

test("Quelle skills: plus wächst mit der Stufe, Prozente verschiedener Skills multiplizieren, abStufe gilt ab der Stufe", () => {
  const { spiel, ninkasi } = aufstellen();
  stufeSetzen(ninkasi, "kraft_grund", 50);
  assert.deepEqual([modifiziert(spiel, ninkasi, "lp", 100), modifiziert(spiel, ninkasi, "ruestung", 0)], [105, 0]);
  stufeSetzen(ninkasi, "kraft_grund", 150);
  stufeSetzen(ninkasi, "kraft_experte", 300);
  stufeSetzen(ninkasi, "zaeh", 150);
  assert.deepEqual([modifiziert(spiel, ninkasi, "lp", 100), modifiziert(spiel, ninkasi, "ruestung", 0), modifiziert(spiel, ninkasi, "ausweichen", 0)], [121, 1, 8]);
  const addierend = aufstellen({ regeln: { lernen: { verrechnung: "addieren" } } });
  stufeSetzen(addierend.ninkasi, "kraft_grund", 150);
  stufeSetzen(addierend.ninkasi, "kraft_experte", 300);
  assert.equal(modifiziert(addierend.spiel, addierend.ninkasi, "lp", 100), 120);
});

test("Bedingungen: skill_ab mit der Stufe, eigenschaft_ab und eigenschaft_unter mit dem wirksamen Wert", () => {
  const { spiel, ninkasi } = aufstellen();
  const skillAb = [{ bedingung: "skill_ab", skill: "kraft_grund", stufe: 2 }];
  const eigenschaftAb = [{ bedingung: "eigenschaft_ab", eigenschaft: "koerperlichkeit", wert: 12 }];
  const eigenschaftUnter = [{ bedingung: "eigenschaft_unter", eigenschaft: "koerperlichkeit", wert: 12 }];
  assert.equal(bedingungenErfuellt(spiel, ninkasi, skillAb), false);
  stufeSetzen(ninkasi, "kraft_grund", 150);
  assert.equal(bedingungenErfuellt(spiel, ninkasi, skillAb), true);
  assert.deepEqual([bedingungenErfuellt(spiel, ninkasi, eigenschaftAb), bedingungenErfuellt(spiel, ninkasi, eigenschaftUnter)], [false, true]);
  modifikatorHinzufuegen(ninkasi, { ziel: "eigenschaft.koerperlichkeit", art: "plus", betrag: 2, quelle: "kraftbier" });
  assert.deepEqual([eigenschaftGrundwert(ninkasi, "koerperlichkeit"), eigenschaftWirksam(spiel, ninkasi, "koerperlichkeit")], [10, 12]);
  assert.deepEqual([bedingungenErfuellt(spiel, ninkasi, eigenschaftAb), bedingungenErfuellt(spiel, ninkasi, eigenschaftUnter)], [true, false]);
  delete ninkasi.skills.kraft_grund;
  epAufSkill(spiel, ninkasi, "kraft_grund", 10);
  assert.equal(ninkasi.skills.kraft_grund.lernpunkte, 7, "das Lerntempo bleibt beim Grundwert");
});

test("Befehl lernen: nur volle Stufen, Ablehnungen, keine Spielzeit, abgebucht genau bis zur Stufe", () => {
  const { spiel, ninkasi, meldungen } = aufstellen();
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  const lernen = (skill, stufe) => befehlGeben(spiel, { art: "lernen", skill, stufe });
  assert.equal(ninkasi.epGuthaben, 300, "Startguthaben");
  assert.equal(lernen("gibtsnicht", 1).grund, "unbekannter_skill");
  assert.equal(lernen("kraft_grund", 0).grund, "ungueltig");
  assert.equal(lernen("kraft_grund", "viel").grund, "ungueltig");
  assert.equal(lernen("kraft_grund", 6).grund, "ungueltig");
  assert.equal(lernen("geheim", 1).grund, "nicht_freigeschaltet");
  assert.equal(lernen("kraft_experte", 1).grund, "skill_voraussetzung");
  assert.equal(lernen("kraft_grund", 5).grund, "zu_wenig_ep", "1567 EP bis Stufe 5");
  assert.equal(spiel.befehle.length, 0, "Abgelehntes wird nicht aufgezeichnet");
  const zeit = spiel.zustand.zeit, zuege = ninkasi.zuege, warteschlange = structuredClone(spiel.zustand.warteschlange);
  assert.equal(lernen("kraft_grund", 1).ok, true);
  assert.deepEqual([ninkasi.epGuthaben, stufeVon(spiel, ninkasi, "kraft_grund")], [233, 1], "67 EP bis Stufe 1");
  assert.deepEqual([spiel.zustand.zeit, ninkasi.zuege, spiel.zustand.warteschlange], [zeit, zuege, warteschlange], "keine Zeit, kein Zug");
  assert.equal(meldungen.find((meldung) => meldung.art === "gelernt").ep, 67);
  assert.equal(lernen("kraft_grund", 1).grund, "ungueltig", "die Stufe muss über der jetzigen liegen");
  ninkasi.epGuthaben = 5000;
  const bisOben = epBisStufe(spiel, ninkasi, "kraft_grund", 5);
  assert.equal(lernen("kraft_grund", 5).ok, true);
  assert.deepEqual([ninkasi.epGuthaben, stufeVon(spiel, ninkasi, "kraft_grund")], [5000 - bisOben, 5]);
  assert.equal(lernen("kraft_grund", 5).grund, "hoechststufe");
  assert.equal(spiel.befehle.length, 2);
});

test("Bezahlbare Stufe: die höchste, die die EP bezahlen, sonst die jetzige", () => {
  const { spiel, ninkasi } = aufstellen();
  ninkasi.epGuthaben = 66;
  assert.equal(bezahlbareStufe(spiel, ninkasi, "kraft_grund"), 0, "67 EP bis Stufe 1");
  ninkasi.epGuthaben = epBisStufe(spiel, ninkasi, "kraft_grund", 3);
  assert.equal(bezahlbareStufe(spiel, ninkasi, "kraft_grund"), 3);
  ninkasi.epGuthaben = 100000;
  assert.equal(bezahlbareStufe(spiel, ninkasi, "kraft_grund"), 5);
});

test("Baustein skill_freischalten macht einen Skill lernbar, einmal gemeldet", () => {
  const { spiel, ninkasi, meldungen } = aufstellen();
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  effektAnwenden(spiel, "freischalten", { quelleId: ninkasi.id, zielId: ninkasi.id });
  effektAnwenden(spiel, "freischalten", { quelleId: ninkasi.id, zielId: ninkasi.id });
  assert.deepEqual(ninkasi.freigeschaltet, ["geheim"]);
  assert.equal(meldungen.filter((meldung) => meldung.art === "skill_freigeschaltet").length, 1);
  assert.equal(befehlGeben(spiel, { art: "lernen", skill: "geheim", stufe: 1 }).ok, true);
});

test("Baustein eigenschaft_aendern: dauerhaft am Grundwert, mindestens 1, nur an Wesen mit Eigenschaften", () => {
  const { spiel, ninkasi, meldungen } = aufstellen();
  effektAnwenden(spiel, "klueger", { quelleId: ninkasi.id, zielId: ninkasi.id });
  assert.equal(ninkasi.eigenschaften.klugheit, 12);
  effektAnwenden(spiel, "verdummen", { quelleId: ninkasi.id, zielId: ninkasi.id });
  assert.equal(ninkasi.eigenschaften.klugheit, 1);
  assert.deepEqual(meldungen.filter((meldung) => meldung.art === "eigenschaft_geaendert").map((meldung) => meldung.menge), [2, -11]);
  const bakterium = wesen(spiel, 3, 1);
  effektAnwenden(spiel, "klueger", { quelleId: ninkasi.id, zielId: bakterium.id });
  assert.equal(bakterium.eigenschaften, undefined);
});

test("Anforderung an Ausrüstung: Abzug je fehlendem Punkt mit dem wirksamen Wert, Vorgabe aus den Regeln, höchstens -100 %", () => {
  const { spiel, ninkasi } = aufstellen();
  const keule = gegenstandTragen(spiel, ninkasi, { ausruestung: { platz: "hand", anforderung: { koerperlichkeit: 15 }, abzugJePunkt: [{ ziel: "genauigkeit", art: "prozent", betrag: -3 }] } });
  assert.equal(modifiziert(spiel, ninkasi, "genauigkeit", 100), 100, "im Gepäck gilt nichts");
  ninkasi.ausgeruestet = [keule.id];
  assert.equal(modifiziert(spiel, ninkasi, "genauigkeit", 100), 85);
  modifikatorHinzufuegen(ninkasi, { ziel: "eigenschaft.koerperlichkeit", art: "plus", betrag: 3, quelle: "kraftbier" });
  assert.equal(modifiziert(spiel, ninkasi, "genauigkeit", 100), 94);
  const hut = gegenstandTragen(spiel, ninkasi, { ausruestung: { platz: "kopf", anforderung: { klugheit: 12 } } });
  ninkasi.ausgeruestet = [hut.id];
  assert.deepEqual([modifiziert(spiel, ninkasi, "genauigkeit", 100), modifiziert(spiel, ninkasi, "schaden", 100)], [90, 90], "regeln.lernen.anforderungAbzug");
  hut.ausruestung.anforderung = { klugheit: 40 };
  assert.equal(modifiziert(spiel, ninkasi, "genauigkeit", 100), 0);
});

test("Fähigkeit mit Skill und Anforderung: erst der Skill, dann die Anforderung, der erste Fehlschlag beendet", () => {
  const { spiel, ninkasi, meldungen } = aufstellen();
  ninkasi.faehigkeiten = ["kunst"];
  const wirken = () => befehlAusfuehren(spiel, ninkasi, { art: "faehigkeit", faehigkeit: "kunst" });
  const risiken = () => meldungen.filter((meldung) => meldung.art === "risiko").map((meldung) => `${meldung.wegen}:${meldung.ausgang}`);
  wirken();
  assert.deepEqual([risiken(), ninkasi.werte.lp.aktuell], [["skill:ungeschickt"], 100]);
  stufeSetzen(ninkasi, "kraft_grund", 50);
  wirken();
  assert.deepEqual([risiken(), ninkasi.werte.lp.aktuell], [["skill:ungeschickt", "anforderung:ueberfordert"], 100]);
  modifikatorHinzufuegen(ninkasi, { ziel: "eigenschaft.klugheit", art: "plus", betrag: 1, quelle: "kluges_bier" });
  wirken();
  assert.deepEqual([risiken().length, ninkasi.werte.lp.aktuell], [2, 99], "alles erfüllt: kein Wurf, die Wirkung kommt");
});

test("Ausbau: zutreffende Einträge legen sich in Datenreihenfolge über die Definition", () => {
  const { spiel, ninkasi } = aufstellen();
  assert.equal(faehigkeitFuer(spiel, ninkasi, "schlag").zeit, 100);
  stufeSetzen(ninkasi, "kraft_grund", 50);
  assert.equal(faehigkeitFuer(spiel, ninkasi, "schlag").zeit, 80);
  stufeSetzen(ninkasi, "kraft_grund", 150);
  assert.deepEqual([faehigkeitFuer(spiel, ninkasi, "schlag").zeit, faehigkeitFuer(spiel, ninkasi, "schlag").verbrauch], [60, { mp: 0 }]);
  assert.equal(faehigkeitVon(spiel, "schlag").zeit, 100, "die Daten bleiben unverändert");
  assert.equal(faehigkeitFuer(spiel, null, "schlag").zeit, 100);
});

test("Auslöser aus abStufe gelten ab der Stufe, in der Kaskade nach der Ausrüstung", () => {
  const { spiel, ninkasi } = aufstellen();
  const feind = wesen(spiel, 2, 1, "feinde", 20);
  effektAnwenden(spiel, "stoss", { quelleId: feind.id, zielId: ninkasi.id });
  vorgangAbschliessen(spiel);
  assert.equal(feind.werte.lp.aktuell, 20);
  stufeSetzen(ninkasi, "stachel", 50);
  effektAnwenden(spiel, "stoss", { quelleId: feind.id, zielId: ninkasi.id });
  vorgangAbschliessen(spiel);
  assert.equal(feind.werte.lp.aktuell, 19);
});

test("Startoption eigenschaften: geprüft, im Spielstand, Lernen wird gleich nachgespielt", () => {
  const daten = datenLaden(rohdatenMitTesteintraegen());
  const eigenschaften = { koerperlichkeit: 20, trinkfestigkeit: 10, gewandtheit: 15, sinnlichkeit: 15, klugheit: 10, braukunde: 10 };
  assert.throws(() => neuesSpiel(daten, 5, { eigenschaften: { ...eigenschaften, braukunde: 11 } }), /Eigenschaften ungültig/);
  assert.throws(() => neuesSpiel(daten, 5, { eigenschaften: { ...eigenschaften, koerperlichkeit: 21, gewandtheit: 14 } }), /Eigenschaften ungültig/);
  const spiel = neuesSpiel(daten, 5, { eigenschaften });
  assert.equal(befehlGeben(spiel, { art: "lernen", skill: "testskill_grund", stufe: 1 }).ok, true);
  befehlGeben(spiel, { art: "warten" });
  assert.equal(befehlGeben(spiel, { art: "lernen", skill: "testskill_grund", stufe: 2 }).ok, true);
  const nachgespielt = nachspielen(daten, JSON.parse(JSON.stringify(spielstand(spiel))));
  const [vorher, nachher] = [spielerin(spiel.zustand), spielerin(nachgespielt.zustand)];
  assert.deepEqual(nachher.eigenschaften, eigenschaften);
  assert.deepEqual([nachher.skills, nachher.epGuthaben], [vorher.skills, vorher.epGuthaben]);
  assert.equal(stufeVon(nachgespielt, nachher, "testskill_grund"), 2);
});

test("Techniken: ein Skill gewährt seine Fähigkeit ab Stufe 1, als Herkunft der Skill", () => {
  const { spiel, ninkasi } = aufstellen();
  assert.ok(!faehigkeitenVon(spiel, ninkasi).includes("schlag"), "Stufe 0: keine Technik");
  ninkasi.skills = { griff: { lernpunkte: 50, rest: 0 } };
  assert.ok(faehigkeitenVon(spiel, ninkasi).includes("schlag"));
  assert.deepEqual(herkunftDer(spiel, ninkasi, "schlag"), { eigen: false, quellen: [{ faehigkeit: "schlag", quelle: "skill:griff", skill: "griff" }] });
  befehlAusfuehren(spiel, ninkasi, { art: "faehigkeit", faehigkeit: "schlag" });
  assert.equal(ninkasi.werte.lp.aktuell, 99, "gewirkt");
});

test("Datenprüfung: Skills, Kreise, Tiers je Set, Eigenschaften und Anforderungen", () => {
  const fehlerMit = (aendern) => {
    const daten = rohdatenMitTesteintraegen();
    aendern(daten);
    return vorbereiten(daten).fehler;
  };
  const enthaelt = (fehler, teil) => assert.ok(fehler.some((meldung) => meldung.includes(teil)), `erwartet: ${teil}\n${fehler.join("\n")}`);
  enthaelt(fehlerMit((daten) => { daten.skills.testskill_grund.voraussetzungen = [{ skill: "testskill_experte", stufe: 1 }]; }), "Kreis");
  enthaelt(fehlerMit((daten) => { daten.skills.testskill_zweiter = { ...daten.skills.testskill_experte, tier: 1 }; }), "hat Tier 1 schon");
  enthaelt(fehlerMit((daten) => { daten.skillgruppen.kampf.sets.push("gibtesnicht"); }), 'Set "gibtesnicht" hat keine Skills');
  enthaelt(fehlerMit((daten) => { daten.skillgruppen.kampf.sets.push("testskill"); }), "steht schon in koerper_und_bewegung");
  enthaelt(fehlerMit((daten) => { daten.skillgruppen.koerper_und_bewegung.sets.pop(); }), 'Set "testskill" steht in keiner Skillgruppe');
  enthaelt(fehlerMit((daten) => { daten.skills.testskill_grund.jeStufe = [{ ziel: "lp", art: "mal", betrag: 110 }]; }), "plus oder prozent");
  enthaelt(fehlerMit((daten) => { daten.skills.testskill_grund.lernt = [{ anlass: "wirkung" }]; }), 'unbekanntes Feld "lernt"');
  enthaelt(fehlerMit((daten) => { daten.skills.testskill_grund.primaer = "schoenheit"; }), "Eigenschaft \"schoenheit\"");
  enthaelt(fehlerMit((daten) => { daten.skills.testskill_grund.techniken = ["gibtesnicht"]; }), 'techniken[0].faehigkeit: Fähigkeit "gibtesnicht"');
  enthaelt(fehlerMit((daten) => {
    daten.skills.testskill_grund.abStufe = { 2: { modifikatoren: [{ ziel: "eigenschaft.klugheit", art: "plus", betrag: 1, wenn: [{ bedingung: "eigenschaft_ab", eigenschaft: "klugheit", wert: 12 }] }] } };
  }), "keine Bedingung auf Eigenschaften");
  enthaelt(fehlerMit((daten) => {
    daten.skills.testskill_grund.jeStufe = [{ ziel: "lp", art: "plus", betrag: 1, wenn: [{ bedingung: "wert_unter_anteil", wert: "lp", prozent: 25 }] }];
  }), "keine Bedingung wert_unter_anteil auf lp");
  enthaelt(fehlerMit((daten) => { daten.wesen.ninkasi.eigenschaften = { ...daten.wesen.ninkasi.eigenschaften, braukunde: 14 }; }), "die Summe ist 81");
  enthaelt(fehlerMit((daten) => { daten.gegenstaende.testkeule.ausruestung.anforderung = { anmut: 3 }; }), "Eigenschaft \"anmut\"");
  enthaelt(fehlerMit((daten) => { daten.gegenstaende.testkeule.ausruestung.abzugJePunkt = [{ ziel: "eigenschaft.klugheit", art: "plus", betrag: -1 }]; }), "keine Eigenschaft treffen");
  enthaelt(fehlerMit((daten) => { daten.faehigkeiten.testkunst.skill.stufe = 6; }), "stufe muss");
  enthaelt(fehlerMit((daten) => { daten.faehigkeiten.testkunst.ausbau[0].aendert = { art: "aufrecht" }; }), "ausbau und art nicht");
  enthaelt(fehlerMit((daten) => { daten.wesen.essigbakterium.ep = -1; }), "ep");
});

test("Lesefunktionen des Skillfensters: EP bis zu einer Stufe, Lerntempo, ermöglicht", () => {
  const { spiel, ninkasi } = aufstellen();
  assert.equal(epBisStufe(spiel, ninkasi, "kraft_grund", 1), 67, "50 x 40 / 30, aufgerundet");
  assert.equal(epBisStufe(spiel, ninkasi, "kraft_grund", 5), epBisHoechststufe(spiel, ninkasi, "kraft_grund"));
  stufeSetzen(ninkasi, "kraft_grund", 60);
  assert.equal(epBisStufe(spiel, ninkasi, "kraft_grund", 1), 0, "erreicht");
  assert.equal(epBisStufe(spiel, ninkasi, "kraft_grund", 2), 120, "90 Lernpunkte fehlen");
  assert.equal(lerntempoProzent(spiel, ninkasi, skillVon(spiel, "kraft_grund")), 75, "10 und 10: drei Viertel des Bezugs");
  const stark = aufstellen({ eigenschaften: { koerperlichkeit: 20, gewandtheit: 20 } });
  assert.equal(lerntempoProzent(stark.spiel, stark.ninkasi, skillVon(stark.spiel, "kraft_grund")), 150);
  assert.deepEqual(ermoeglicht(spiel, "kraft_grund"), ["kraft_experte", "zaeh"]);
  assert.deepEqual(ermoeglicht(spiel, "zaeh"), []);
});

test("Lernvorschau bis zu einer Stufe rechnet wie epAufSkill und ändert nichts", () => {
  const { spiel, ninkasi } = aufstellen();
  ninkasi.epGuthaben = 500;
  const kosten = epBisStufe(spiel, ninkasi, "kraft_grund", 2);
  const vorschau = lernvorschau(spiel, ninkasi, "kraft_grund", 2);
  assert.deepEqual(ninkasi.skills, {}, "nichts geändert");
  assert.deepEqual([vorschau.ok, vorschau.ep, vorschau.stufe, vorschau.epGuthabenDanach], [true, kosten, 2, 500 - kosten]);
  epAufSkill(spiel, ninkasi, "kraft_grund", kosten);
  assert.equal(stufeVon(spiel, ninkasi, "kraft_grund"), 2, "genau die EP bis zur Stufe reichen");
  assert.equal(lernvorschau(spiel, ninkasi, "kraft_grund", 5).grund, "zu_wenig_ep");
  assert.equal(lernvorschau(spiel, ninkasi, "kraft_grund", 2).grund, "ungueltig", "schon erreicht");
  assert.equal(lernvorschau(spiel, ninkasi, "zaeh", 1).ok, true, "Kraft hat jetzt Stufe 2, Zähigkeit ist frei");
  assert.equal(lernvorschau(spiel, ninkasi, "kraft_experte", 1).grund, "skill_voraussetzung");
});

test("Grundgerüst Zähigkeit: vier Tiers vervielfachen die LP, vollendet rund das Dreifache", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "zaehigkeit");
  assert.equal(tiers.length, 4);
  const lpVorher = modifiziert(spiel, ninkasi, "lp", ninkasi.werte.lp.grundwert);
  let erwartet = lpVorher;
  for (const name of tiers) {
    const definition = skillVon(spiel, name);
    stufeSetzen(ninkasi, name, schwellenVon(spiel, definition)[4]);
    erwartet = (erwartet * (100 + definition.jeStufe[0].betrag * 5)) / 100;
  }
  const lpNachher = modifiziert(spiel, ninkasi, "lp", ninkasi.werte.lp.grundwert);
  assert.equal(lpNachher, Math.round(erwartet), "multipliziert, nicht addiert");
  assert.ok(lpNachher >= 2.5 * lpVorher && lpNachher <= 3.5 * lpVorher, `rund das Dreifache, nicht ${lpNachher}`);
});

test("Grundgerüst Dauerlauf: zwei Tiers holen die Norm auf, vier machen schneller als normal schnelle Wesen", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const norm = 100;
  const kostenBewegen = () => modifiziert(spiel, ninkasi, "kosten.bewegen", ninkasi.kosten.bewegen);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "dauerlauf");
  assert.equal(tiers.length, 4);
  assert.ok(kostenBewegen() > norm, "zu Beginn langsamer als die Norm");
  const kostenJeTier = tiers.map((name) => {
    stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
    return kostenBewegen();
  });
  assert.ok(kostenJeTier[0] > norm, `der Lehrling allein holt nicht ganz auf, ${kostenJeTier[0]}`);
  assert.ok(kostenJeTier[1] <= norm && kostenJeTier[1] >= 0.95 * norm, `mit dem Gesellen rund die Norm, nicht ${kostenJeTier[1]}`);
  assert.ok(kostenJeTier[3] >= 75 && kostenJeTier[3] <= 85, `alle vier rund 80, nicht ${kostenJeTier[3]}`);
});

test("Grundgerüst Sprint: angeboren; vier Tiers machen ihn stärker, länger, sparsamer, schneller bereit und befreiend", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  assert.ok(ninkasi.faehigkeiten.includes("sprint"), "jede Ninkasi hat den Sprint");
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "sprint");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const sprintZustand = () => ninkasi.zustaende?.find((instanz) => instanz.name === "sprint");
  const sprinten = () => {
    ninkasi.zustaende = (ninkasi.zustaende || []).filter((instanz) => instanz.name !== "sprint");
    ninkasi.abklingendBis = {};
    delete ninkasi.ohneZeitGenutzt; // zwischen zwei Aktionen mit Zeit höchstens eine ohne
    assert.equal(befehlGeben(spiel, { art: "faehigkeit", faehigkeit: "sprint" }).ok, true);
    const instanz = sprintZustand();
    return {
      bewegen: modifiziert(spiel, ninkasi, "kosten.bewegen", 100),
      abbau: modifiziert(spiel, ninkasi, "abbau.pegel", 100),
      dauer: instanz.ende - instanz.beginn,
      abklingzeit: ninkasi.abklingendBis.sprint - spiel.zustand.zeit,
    };
  };
  const ohne = sprinten();
  assert.deepEqual(ohne, { bewegen: 50, abbau: 200, dauer: 750, abklingzeit: 3000 }, "der Sprint ohne Skill");
  const schwellen = (name) => schwellenVon(spiel, skillVon(spiel, name));
  const [lehrling, geselle, meister, goettlich] = tiers;
  stufeSetzen(ninkasi, lehrling, schwellen(lehrling)[4]);
  assert.equal(sprinten().bewegen, 40, "Lehrling: ein Schritt kostet 40 statt 50 %");
  ninkasi.zustaende = ninkasi.zustaende.filter((instanz) => instanz.name !== "sprint");
  assert.equal(modifiziert(spiel, ninkasi, "kosten.bewegen", 100), 100, "ohne Sprint wirkt der Lehrling nicht");
  stufeSetzen(ninkasi, geselle, schwellen(geselle)[4]);
  const mitGeselle = sprinten();
  assert.equal(mitGeselle.dauer, 1125, "Geselle: Dauer mal 1,5");
  assert.equal(mitGeselle.abbau, 140, "Geselle: Abbau des Pegels 1,4-fach statt doppelt");
  assert.ok(mitGeselle.dauer * (mitGeselle.abbau - 100) < ohne.dauer * (ohne.abbau - 100), "der längere Sprint kostet weniger Pegel");
  stufeSetzen(ninkasi, meister, schwellen(meister)[4]);
  assert.equal(sprinten().abklingzeit, 1800, "Meister: Abklingzeit mal 0,6");

  // göttlich: Stufe 5 löst jede Verlangsamung und das Festhalten sicher, ohne den Skill bleiben sie
  const traegt = (name) => Boolean(ninkasi.zustaende?.some((instanz) => instanz.name === name));
  zustandSetzen(spiel, ninkasi, "eingeschaeumt");
  zustandSetzen(spiel, ninkasi, "festgehalten");
  sprinten();
  assert.ok(traegt("eingeschaeumt") && traegt("festgehalten"), "ohne den göttlichen Tier bleiben Schaum und Griff");
  stufeSetzen(ninkasi, goettlich, schwellen(goettlich)[4]);
  sprinten();
  assert.equal(traegt("eingeschaeumt"), false, "göttlich: der Sprint löst den Schaum");
  assert.equal(traegt("festgehalten"), false, "und den Griff");
  assert.ok(sprintZustand(), "und sprintet trotzdem");
});

test("Grundgerüst Tragen: vier Tiers rund das Dreifache an Tragkraft, überladen schneller als normal schnelle Wesen", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const { tragkraft, stufen } = spiel.daten.regeln.tragen;
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "tragen");
  assert.equal(tiers.length, 4);
  const betragAuf = (definition, ziel) => definition.jeStufe.find((modifikator) => modifikator.ziel === ziel).betrag;
  let erwarteteTragkraft = ninkasi.tragkraft ?? tragkraft, anteilUeberladung = 1;
  for (const name of tiers) {
    const definition = skillVon(spiel, name);
    stufeSetzen(ninkasi, name, schwellenVon(spiel, definition)[4]);
    erwarteteTragkraft = (erwarteteTragkraft * (100 + betragAuf(definition, "tragkraft") * 5)) / 100;
    anteilUeberladung = (anteilUeberladung * (100 + betragAuf(definition, "ueberladung") * 5)) / 100;
  }
  const tragkraftNachher = modifiziert(spiel, ninkasi, "tragkraft", ninkasi.tragkraft ?? tragkraft);
  assert.equal(tragkraftNachher, Math.round(erwarteteTragkraft), "multipliziert, nicht addiert");
  assert.ok(tragkraftNachher >= 2.7 * tragkraft && tragkraftNachher <= 3.3 * tragkraft, `rund das Dreifache, nicht ${tragkraftNachher}`);
  const hoechsterZuschlag = stufen.at(-1).kosten;
  const zuschlag = modifiziert(spiel, ninkasi, "ueberladung", hoechsterZuschlag);
  assert.equal(zuschlag, Math.round(hoechsterZuschlag * anteilUeberladung));
  assert.ok(zuschlag <= hoechsterZuschlag / 10, `rund ein Zehntel der Behinderung, nicht ${zuschlag}`);
  for (const name of Object.keys(spiel.daten.skills).filter((skill) => skillVon(spiel, skill).set === "dauerlauf")) {
    stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  }
  const bewegen = modifiziert(spiel, ninkasi, "kosten.bewegen", ninkasi.kosten.bewegen);
  assert.ok(Math.round((bewegen * (100 + zuschlag)) / 100) < 100, "mit vollem Dauerlauf auch in der höchsten Überladung schneller als die Norm 100");
});

test("Grundgerüst Leichte Rüstung: vier Tiers mindern Gewicht und Verlangsamung auf rund ein Viertel, den Ausweichabzug auf ein Zehntel", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const rock = gegenstandTragen(spiel, ninkasi, { typ: "polsterrock", ...structuredClone(spiel.daten.gegenstaende.polsterrock) });
  ninkasi.ausgeruestet = [rock.id];
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "leichte_ruestung");
  assert.equal(tiers.length, 4);
  const gewichtVorher = gefuehltesGewicht(spiel, ninkasi, rock), verlangsamungVorher = verlangsamungDes(spiel, ninkasi, rock);
  const abzugVorher = ausweichabzugDes(spiel, ninkasi, rock);
  assert.ok(verlangsamungVorher > 0 && abzugVorher > 0, "der Polsterrock bremst und kostet Ausweichen");
  const betragAuf = (definition, ziel) => definition.jeStufe.find((modifikator) => modifikator.ziel === ziel).betrag;
  let anteilGewicht = 1, anteilAbzug = 1;
  for (const name of tiers) {
    const definition = skillVon(spiel, name);
    stufeSetzen(ninkasi, name, schwellenVon(spiel, definition)[4]);
    anteilGewicht = (anteilGewicht * (100 + betragAuf(definition, "gewicht.ruestung_leicht") * 5)) / 100;
    anteilAbzug = (anteilAbzug * (100 + betragAuf(definition, "ausweichabzug.ruestung_leicht") * 5)) / 100;
  }
  assert.equal(gefuehltesGewicht(spiel, ninkasi, rock), Math.round(gewichtVorher * anteilGewicht), "multipliziert, nicht addiert");
  assert.equal(ausweichabzugDes(spiel, ninkasi, rock), Math.round(abzugVorher * anteilAbzug));
  assert.ok(anteilGewicht >= 0.2 && anteilGewicht <= 0.3, `Gewicht rund ein Viertel, nicht ${anteilGewicht}`);
  assert.ok(anteilAbzug >= 0.08 && anteilAbzug <= 0.12, `Ausweichabzug rund ein Zehntel, nicht ${anteilAbzug}`);
  assert.ok(verlangsamungDes(spiel, ninkasi, rock) <= Math.ceil(verlangsamungVorher / 4), "bremst kaum noch");
  assert.ok(ausweichabzugDes(spiel, ninkasi, rock) <= Math.ceil(abzugVorher / 10), "kostet kaum noch Ausweichen");
});

test("Grundgerüst Schwere Rüstung: vier Tiers mindern Gewicht und Verlangsamung spürbar, nie ganz, den Ausweichabzug nur etwas", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const harnisch = gegenstandTragen(spiel, ninkasi, { typ: "plattenharnisch", ...structuredClone(spiel.daten.gegenstaende.plattenharnisch) });
  ninkasi.ausgeruestet = [harnisch.id];
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "schwere_ruestung");
  assert.equal(tiers.length, 4);
  const gewichtVorher = gefuehltesGewicht(spiel, ninkasi, harnisch), verlangsamungVorher = verlangsamungDes(spiel, ninkasi, harnisch);
  const abzugVorher = ausweichabzugDes(spiel, ninkasi, harnisch);
  assert.ok(verlangsamungVorher > 0 && abzugVorher > 0, "der Plattenharnisch bremst und kostet Ausweichen");
  const betragAuf = (definition, ziel) => definition.jeStufe.find((modifikator) => modifikator.ziel === ziel).betrag;
  let anteilGewicht = 1, anteilAbzug = 1;
  for (const name of tiers) {
    const definition = skillVon(spiel, name);
    stufeSetzen(ninkasi, name, schwellenVon(spiel, definition)[4]);
    anteilGewicht = (anteilGewicht * (100 + betragAuf(definition, "gewicht.ruestung_schwer") * 5)) / 100;
    anteilAbzug = (anteilAbzug * (100 + betragAuf(definition, "ausweichabzug.ruestung_schwer") * 5)) / 100;
  }
  assert.equal(gefuehltesGewicht(spiel, ninkasi, harnisch), Math.round(gewichtVorher * anteilGewicht), "multipliziert, nicht addiert");
  assert.equal(ausweichabzugDes(spiel, ninkasi, harnisch), Math.round(abzugVorher * anteilAbzug));
  const verlangsamungNachher = verlangsamungDes(spiel, ninkasi, harnisch);
  assert.ok(verlangsamungNachher > 0 && verlangsamungNachher <= verlangsamungVorher / 2, "bremst spürbar weniger, aber nie gar nicht");
  assert.ok(anteilAbzug > anteilGewicht, "der Ausweichabzug sinkt schwächer als das Gewicht");
  assert.ok(ausweichabzugDes(spiel, ninkasi, harnisch) >= abzugVorher / 2, "Panzern kostet weiter Ausweichen");
});

test("Grundgerüst Fernsicht: jede Stufe ein Stück weiter, ab Lehrling 3 weiter als ein gewöhnliches Wesen, voll ein Vielfaches", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const { ninkasi: startweite, wesen: weiteWesen } = spiel.daten.regeln.normierung.sicht;
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "fernsicht");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.equal(reichweiteSicht(spiel, ninkasi), startweite);
  assert.ok(startweite < weiteWesen, "zu Beginn wird Ninkasi zuerst gesehen");
  const jeStufe = skillVon(spiel, tiers[0]).jeStufe[0].betrag;
  stufeSetzen(ninkasi, tiers[0], schwellenVon(spiel, skillVon(spiel, tiers[0]))[2]);
  assert.equal(reichweiteSicht(spiel, ninkasi), startweite + 3 * jeStufe);
  assert.ok(reichweiteSicht(spiel, ninkasi) > weiteWesen, "Lehrling 3 dreht das um");
  for (const name of tiers) stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  assert.equal(reichweiteSicht(spiel, ninkasi), startweite + 20 * jeStufe, "addiert, je Stufe gleich viel");
  assert.ok(reichweiteSicht(spiel, ninkasi) >= 5 * weiteWesen, `ein Vielfaches eines Wesens, nicht ${reichweiteSicht(spiel, ninkasi)}`);
});

test("Grundgerüst Dämmersicht: zwei Tiers, danach sieht sie dämmrige und dunkle Felder so weit wie helle", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "daemmersicht");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2]);
  for (const name of Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "fernsicht")) {
    stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  }
  const vorher = sichtJeStufe(spiel, ninkasi);
  assert.ok(vorher.daemmrig < vorher.hell && vorher.dunkel < vorher.daemmrig, "ohne das Set sieht sie im Halbdunkel weniger weit");
  stufeSetzen(ninkasi, tiers[0], schwellenVon(spiel, skillVon(spiel, tiers[0]))[4]);
  const mitLehrling = sichtJeStufe(spiel, ninkasi);
  assert.equal(mitLehrling.daemmrig, mitLehrling.hell, "Lehrling voll: dämmrig wie hell");
  assert.equal(mitLehrling.dunkel, vorher.dunkel);
  stufeSetzen(ninkasi, tiers[1], schwellenVon(spiel, skillVon(spiel, tiers[1]))[4]);
  const voll = sichtJeStufe(spiel, ninkasi);
  assert.equal(voll.dunkel, voll.hell, "Geselle voll: dunkel wie hell");
  assert.equal(voll.finster, vorher.finster, "finster bleibt der Nachtsicht");
});

test("Grundgerüst Nachtsicht: drei Tiers, voll die halbe Sichtweite im Finstern, ohne Fernsicht die Untergrenze", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "nachtsicht");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3]);
  const untergrenze = sichtJeStufe(spiel, ninkasi).finster;
  for (const name of tiers) stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  assert.equal(sichtJeStufe(spiel, ninkasi).finster, untergrenze, "mit der Startsicht bleibt die Untergrenze");
  for (const name of Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "fernsicht")) {
    stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  }
  const voll = sichtJeStufe(spiel, ninkasi);
  assert.equal(voll.finster, Math.floor(reichweiteSicht(spiel, ninkasi) / 2), "voll die halbe Sichtweite");
  assert.ok(voll.finster < voll.hell, "nie ganz wie im Licht");
  assert.equal(voll.finster, voll.dunkel, "so weit wie dunkel ohne Dämmersicht");
  stufeSetzen(ninkasi, tiers[2], 0);
  assert.ok(sichtJeStufe(spiel, ninkasi).finster < voll.finster, "der Meister bringt die letzte Strecke");
});

test("Grundgerüst Gespür für Wesen: ohne das Set spürt Ninkasi nichts, der Lehrling holt die Gegner ein und spürt durch eine Wand, der Geselle hinter drei, nie hinter vier", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "gespuer_wesen");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2]);
  assert.equal(reichweiteSpueren(spiel, ninkasi), 0, "ohne das Set spürt sie nichts");
  const weiteGegner = Math.max(...Object.values(spiel.daten.wesen).map((wesen) => wesen.spueren?.reichweite ?? 0));
  assert.ok(weiteGegner > 0, "Gegner zum Vergleich");
  const [lehrling, geselle] = tiers.map((name) => skillVon(spiel, name).jeStufe[0].betrag);
  const fest = spiel.daten.regeln.wahrnehmung.spuerkostenFest;
  assert.ok(weiteGegner <= fest, "die Gegner spüren nie durch eine Wand");
  stufeSetzen(ninkasi, tiers[0], schwellenVon(spiel, skillVon(spiel, tiers[0]))[4]);
  assert.equal(reichweiteSpueren(spiel, ninkasi), 5 * lehrling);
  assert.ok(reichweiteSpueren(spiel, ninkasi) > weiteGegner, "der volle Lehrling spürt weiter als die Gegner");
  assert.ok(reichweiteSpueren(spiel, ninkasi) > fest, "der volle Lehrling spürt durch eine Wand");
  assert.ok(reichweiteSpueren(spiel, ninkasi) <= 2 * fest, "aber nicht hinter zwei");
  stufeSetzen(ninkasi, tiers[1], schwellenVon(spiel, skillVon(spiel, tiers[1]))[4]);
  assert.equal(reichweiteSpueren(spiel, ninkasi), 5 * lehrling + 5 * geselle);
  assert.ok(reichweiteSpueren(spiel, ninkasi) > 3 * fest, "der volle Geselle spürt noch hinter drei Wände");
  assert.ok(reichweiteSpueren(spiel, ninkasi) < 4 * fest + 1, "hinter vier nichts mehr: vier Wände und das Zielfeld kosten zu viel");
  const weiteSchaetze = 5 * skillVon(spiel, "gespuer_schaetze_lehrling").jeStufe[0].betrag;
  assert.equal(reichweiteSpueren(spiel, ninkasi), weiteSchaetze, "voll so weit wie das Gespür für Schätze");
});

test("Grundgerüst Gespür für Schätze: ohne das Set spürt Ninkasi keine Gegenstände, der Lehrling durch Wände, der Geselle die Art so weit wie das Spüren", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "gespuer_schaetze");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2]);
  assert.equal(reichweiteSchaetze(spiel, ninkasi), 0, "ohne das Set spürt sie nichts");
  const [lehrling, geselle] = tiers.map((name) => skillVon(spiel, name).jeStufe[0].betrag);
  const fest = spiel.daten.regeln.wahrnehmung.spuerkostenFest;
  stufeSetzen(ninkasi, tiers[0], schwellenVon(spiel, skillVon(spiel, tiers[0]))[0]);
  assert.ok(reichweiteSchaetze(spiel, ninkasi) <= fest, "Stufe 1 spürt noch nicht hinter eine Wand");
  stufeSetzen(ninkasi, tiers[0], schwellenVon(spiel, skillVon(spiel, tiers[0]))[1]);
  assert.ok(reichweiteSchaetze(spiel, ninkasi) > fest, "ab Stufe 2 in den Raum hinter einer Wand");
  stufeSetzen(ninkasi, tiers[0], schwellenVon(spiel, skillVon(spiel, tiers[0]))[4]);
  assert.equal(reichweiteSchaetze(spiel, ninkasi), 5 * lehrling);
  assert.ok(reichweiteSchaetze(spiel, ninkasi) > 2 * fest, "voll durch zwei Wände");
  assert.equal(reichweiteSchatzart(spiel, ninkasi), 0, "die Art erst mit dem Gesellen");
  stufeSetzen(ninkasi, tiers[1], schwellenVon(spiel, skillVon(spiel, tiers[1]))[4]);
  assert.equal(reichweiteSchatzart(spiel, ninkasi), 5 * geselle);
  assert.equal(reichweiteSchatzart(spiel, ninkasi), reichweiteSchaetze(spiel, ninkasi), "der volle Geselle erkennt die Art so weit, wie sie spürt");
});

test("Grundgerüst Gespür für Magie: ohne das Set spürt Ninkasi keine Magie, der Lehrling in den Raum hinter einer Wand, der Geselle so weit wie die übrigen Gespüre", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "gespuer_magie");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2]);
  assert.equal(reichweiteMagie(spiel, ninkasi), 0, "ohne das Set spürt sie nichts");
  const fest = spiel.daten.regeln.wahrnehmung.spuerkostenFest;
  stufeSetzen(ninkasi, tiers[0], schwellenVon(spiel, skillVon(spiel, tiers[0]))[4]);
  assert.ok(reichweiteMagie(spiel, ninkasi) > fest, "der volle Lehrling spürt in den Raum hinter einer Wand");
  assert.ok(reichweiteMagie(spiel, ninkasi) <= 2 * fest, "aber nicht hinter zwei");
  stufeSetzen(ninkasi, tiers[1], schwellenVon(spiel, skillVon(spiel, tiers[1]))[4]);
  assert.ok(reichweiteMagie(spiel, ninkasi) > 3 * fest, "der volle Geselle spürt noch hinter drei Wände");
  assert.ok(reichweiteMagie(spiel, ninkasi) < 4 * fest + 1, "hinter vier nichts mehr");
  const weiteSchaetze = 5 * skillVon(spiel, "gespuer_schaetze_lehrling").jeStufe[0].betrag;
  assert.equal(reichweiteMagie(spiel, ninkasi), weiteSchaetze, "voll so weit wie das Gespür für Schätze");
});

test("Grundgerüst Schleichen: vier Tiers, Ninkasi wird später bemerkt, ihre Spur trägt kürzer und verfliegt früher, ein Mord im Hinterhalt bleibt still", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "schleichen");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.equal(tiers.some((name) => skillVon(spiel, name).voraussetzungen), false, "steht allein, ohne Grundset");
  const { wahrnehmung, duft } = spiel.daten.regeln;
  const heimlichkeit = () => modifiziert(spiel, ninkasi, "heimlichkeit", wahrnehmung.heimlichkeitVorgabe);
  const lautlos = (tags) => modifiziert(spiel, ninkasi, "lautloserTod", 0, { tags });
  const vorher = { heimlichkeit: heimlichkeit(), reichweite: reichweiteDuft(spiel), haltbarkeit: haltbarkeitDuft(spiel) };
  for (const name of tiers) stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  assert.equal(heimlichkeit(), Math.round(vorher.heimlichkeit * 0.6), "Lehrling: Heimlichkeitsweite mal 0,6");
  assert.equal(reichweiteDuft(spiel), duft.reichweite - 5, "Geselle: der Duft reicht fünf Felder weniger weit");
  assert.equal(haltbarkeitDuft(spiel), duft.haltbarkeitZuege / 2, "Meister: der Duft ist halb so lange frisch");
  assert.equal(lautlos(["nahkampf", "kurze_klinge"]), 100, "göttlich: der Mord im Nahkampf bleibt sicher still");
  assert.equal(lautlos(["fernkampf"]), 0, "Schüsse behalten ihren Lärm");
  assert.equal(lautlos(["wurf"]), 0, "Würfe auch");
});

test("Grundgerüst Ausweichen: vier gleiche Tiers, jeder senkt die Trefferchance gegen Nahkampf und Fernkampf weiter", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "ausweichen");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const genauigkeit = spiel.daten.regeln.normierung.trefferchance.wesen;
  const chance = (tags) => {
    const { zaehler, nenner } = trefferanteil(spiel, { ziel: ninkasi, genauigkeit, tags });
    return anteilInProzent(zaehler, nenner);
  };
  let vorher = chance(["nahkampf"]);
  for (const name of tiers) {
    stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
    const nachher = chance(["nahkampf"]);
    assert.ok(nachher < vorher, `${name} senkt die Trefferchance (${vorher} → ${nachher})`);
    vorher = nachher;
  }
  assert.equal(chance(["fernkampf"]), vorher, "gegen Schüsse gleich");
  assert.equal(chance(["wurf"]), vorher, "gegen Würfe gleich");
  assert.ok(vorher > 33 && vorher < 50, `voll ausgebaut deutlich seltener getroffen, nie unverwundbar (${vorher} %)`);
});

test("Grundgerüst Abhärtung: vier Sets, Lehrling und Geselle halbieren den Schaden ihrer Arten, Meister halbiert den Folgeschaden", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const halbwert = spiel.daten.regeln.kampf.halbwertWiderstand;
  const ARTEN = { abhaertung_hitze: ["feuer"], abhaertung_aetzendes: ["saeure", "lauge"], abhaertung_strom: ["elektrisch"], abhaertung_kaelte: ["kaelte"] };
  const alleArten = Object.values(ARTEN).flat();
  const schadenVon100 = (art) => schadenNachWiderstand(100, widerstandGegen(spiel, ninkasi, art, { tags: [art] }), halbwert);
  const dauerVon = (instanz) => instanz.ende - instanz.beginn;
  const grunddauer = 1000;
  const geschuetzt = [];
  for (const [set, arten] of Object.entries(ARTEN)) {
    const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === set);
    assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3], `${set}: drei Tiers`);
    const [lehrling, geselle, meister] = tiers;
    stufeSetzen(ninkasi, lehrling, schwellenVon(spiel, skillVon(spiel, lehrling))[4]);
    for (const art of arten) assert.ok(schadenVon100(art) < 100 && schadenVon100(art) > 50, `${lehrling} mildert ${art}`);
    stufeSetzen(ninkasi, geselle, schwellenVon(spiel, skillVon(spiel, geselle))[4]);
    for (const art of arten) assert.equal(schadenVon100(art), 50, `${geselle}: halber Schaden durch ${art}`);
    geschuetzt.push(...arten);
    for (const art of alleArten.filter((andere) => !geschuetzt.includes(andere))) assert.equal(schadenVon100(art), 100, `${set} schützt nicht gegen ${art}`);
    stufeSetzen(ninkasi, meister, schwellenVon(spiel, skillVon(spiel, meister))[4]);
    for (const art of arten) {
      const dauer = modifiziert(spiel, ninkasi, "dauer.zustand", grunddauer, { tags: [art] });
      assert.equal(dauer, grunddauer / 2, `${meister}: Folgeschaden mit ${art} halb so lang`);
    }
  }
  assert.equal(dauerVon(zustandSetzen(spiel, ninkasi, "brennend", { dauer: grunddauer })), grunddauer / 2, "brennend halb so lang");
  assert.equal(dauerVon(zustandSetzen(spiel, ninkasi, "veraetzt", { dauer: grunddauer })), grunddauer / 2, "verätzt halb so lang");
  assert.equal(dauerVon(zustandSetzen(spiel, ninkasi, "gelassen")), spiel.daten.zustaende.gelassen.dauer, "Buffs bleiben, wie sie sind");
  assert.equal(schadenVon100("stumpf"), 100, "gegen Körperliches hilft die Abhärtung nicht");
});

test("Grundgerüst Nahkampf allgemein: vier Tiers, Genauigkeit, Schaden, Kritchance und Kritfaktor nur im Nahkampf", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const ziel = wesen(spiel, 0, 0);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "nahkampf_allgemein");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const { kritfaktor } = spiel.daten.regeln.kampf;
  const trefferInProzent = (tags) => {
    const { zaehler, nenner } = trefferanteil(spiel, { quelle: ninkasi, ziel, genauigkeit: 90, tags });
    return anteilInProzent(zaehler, nenner);
  };
  const werte = (tags) => ({
    treffer: trefferInProzent(tags),
    schaden: modifiziert(spiel, ninkasi, "schaden", 100, { tags }),
    kritchance: kampfwert(spiel, ninkasi, "kritchance", { tags }, 10),
    kritfaktor: modifiziert(spiel, ninkasi, "kritfaktor", kritfaktor, { tags }),
  });
  const vorher = werte(["nahkampf"]);
  const unberuehrt = { ...werte(["wurf"]), ...werte(["fernkampf"]) };
  const voll = (name) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  voll(lehrling);
  assert.ok(werte(["nahkampf"]).treffer > vorher.treffer, "Lehrling trifft öfter");
  voll(geselle);
  assert.equal(werte(["nahkampf"]).schaden, 115, "Geselle: Schaden mal 1,15");
  voll(meister);
  assert.equal(werte(["nahkampf"]).kritchance, 20, "Meister: +10 Kritchance");
  voll(goettlich);
  assert.equal(werte(["nahkampf", "waffenlos"]).kritfaktor, kritfaktor + 50, "göttlich: Kritfaktor +50, auch mit der Faust");
  assert.deepEqual({ ...werte(["wurf"]), ...werte(["fernkampf"]) }, unberuehrt, "Würfe und Schüsse bleiben, wie sie sind");
});

test("Grundgerüst Fernkampf allgemein: vier Tiers, Abzug nach Entfernung, Schaden, Reichweite und Kritfaktor nur für Schüsse", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "fernkampf_allgemein");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const { kritfaktor } = spiel.daten.regeln.kampf;
  const werte = (tags) => ({
    abzug: modifiziert(spiel, ninkasi, "entfernungsabzug", 20, { tags }),
    schaden: modifiziert(spiel, ninkasi, "schaden", 100, { tags }),
    reichweite: modifiziert(spiel, ninkasi, "reichweite", 8, { tags }),
    kritfaktor: modifiziert(spiel, ninkasi, "kritfaktor", kritfaktor, { tags }),
  });
  const unberuehrt = { ...werte(["wurf"]), ...werte(["nahkampf"]) };
  const voll = (name) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  voll(lehrling);
  assert.equal(werte(["fernkampf", "spann"]).abzug, 5, "Lehrling: ein Viertel des Abzugs bleibt");
  voll(geselle);
  assert.equal(werte(["fernkampf"]).schaden, 115, "Geselle: Schaden mal 1,15");
  voll(meister);
  assert.equal(werte(["fernkampf"]).reichweite, 13, "Meister: +5 Felder");
  voll(goettlich);
  assert.equal(werte(["fernkampf"]).kritfaktor, kritfaktor + 50, "göttlich: Kritfaktor +50");
  assert.deepEqual({ ...werte(["wurf"]), ...werte(["nahkampf"]) }, unberuehrt, "Würfe und Nahkampf bleiben, wie sie sind");
});

test("Grundgerüst Spannwaffen: vier Tiers machen Spannwaffen genauer, härter, schneller und lassen den Schuss durchschlagen", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "spannwaffen");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.deepEqual(skillVon(spiel, tiers[0]).voraussetzungen, [{ skill: "fernkampf_allgemein_lehrling", stufe: 3 }], "Einstieg über den Lehrling des Grundsets");
  assert.deepEqual(skillVon(spiel, tiers[2]).voraussetzungen, [{ skill: "fernkampf_allgemein_geselle", stufe: 3 }], "Meister über den Gesellen des Grundsets");
  const werte = (tags) => ({
    genauigkeit: modifiziert(spiel, ninkasi, "genauigkeit", 85, { tags }),
    schaden: modifiziert(spiel, ninkasi, "schaden", 100, { tags }),
    schiessen: modifiziert(spiel, ninkasi, "kosten.schiessen", 150, { tags }),
    nachladen: modifiziert(spiel, ninkasi, "kosten.nachladen", 250, { tags }),
    durchschuss: modifiziert(spiel, ninkasi, "durchschuss", 0, { tags }),
  });
  const unberuehrt = { ...werte(["fernkampf", "feuer"]), ...werte(["wurf"]) };
  const schwellen = (name) => schwellenVon(spiel, skillVon(spiel, name));
  const [lehrling, geselle, meister, goettlich] = tiers;
  stufeSetzen(ninkasi, lehrling, schwellen(lehrling)[4]);
  assert.equal(werte(["fernkampf", "spann"]).genauigkeit, 105, "Lehrling: +20 Genauigkeit");
  stufeSetzen(ninkasi, geselle, schwellen(geselle)[4]);
  assert.equal(werte(["fernkampf", "spann"]).schaden, 125, "Geselle: Schaden mal 1,25");
  stufeSetzen(ninkasi, meister, schwellen(meister)[4]);
  assert.deepEqual([werte(["spann"]).schiessen, werte(["spann"]).nachladen], [120, 200], "Meister: Schuss und Nachladen mal 0,8");
  const durchschussBei = (stufe) => {
    stufeSetzen(ninkasi, goettlich, schwellen(goettlich)[stufe - 1]);
    return werte(["fernkampf", "spann"]).durchschuss;
  };
  assert.deepEqual([1, 2, 3, 4, 5].map(durchschussBei), [1, 1, 2, 2, 3], "göttlich: Durchschuss ab Stufe 1, 3 und 5");
  assert.deepEqual({ ...werte(["fernkampf", "feuer"]), ...werte(["wurf"]) }, unberuehrt, "andere Schüsse und Würfe bleiben, wie sie sind");
});

test("Grundgerüst Werfen: vier Tiers machen Würfe genauer, weiter, schneller und werfen doppelt, ohne Schüsse und ohne Grundset", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "werfen");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.equal(tiers.some((name) => skillVon(spiel, name).voraussetzungen), false, "steht allein, ohne Grundset");
  const messer = spiel.daten.gegenstaende.wurfmesser.wurf;
  const streuung = spiel.daten.regeln.werfen.streuung.chance;
  const werte = (tags) => ({
    genauigkeit: modifiziert(spiel, ninkasi, "genauigkeit", messer.genauigkeit, { tags }),
    streuung: modifiziert(spiel, ninkasi, "streuung.chance", streuung, { tags }),
    reichweite: modifiziert(spiel, ninkasi, "reichweite", messer.reichweite, { tags }),
    kosten: modifiziert(spiel, ninkasi, "kosten.werfen", messer.kosten, { tags }),
    doppelwurf: modifiziert(spiel, ninkasi, "doppelwurf", 0, { tags }),
  });
  const unberuehrt = werte(["fernkampf", "spann"]);
  const schwellen = (name) => schwellenVon(spiel, skillVon(spiel, name));
  const [lehrling, geselle, meister, goettlich] = tiers;
  stufeSetzen(ninkasi, lehrling, schwellen(lehrling)[4]);
  assert.deepEqual([werte(["wurf"]).genauigkeit, werte(["wurf"]).streuung], [messer.genauigkeit + 20, streuung - 30], "Lehrling: +20 Genauigkeit, Streuung 40 → 10");
  stufeSetzen(ninkasi, geselle, schwellen(geselle)[4]);
  assert.equal(werte(["wurf"]).reichweite, messer.reichweite + 5, "Geselle: +5 Felder");
  stufeSetzen(ninkasi, meister, schwellen(meister)[4]);
  assert.equal(werte(["wurf"]).kosten, Math.round(messer.kosten * 0.8), "Meister: Wurf mal 0,8");
  const doppelwurfBei = (stufe) => {
    stufeSetzen(ninkasi, goettlich, schwellen(goettlich)[stufe - 1]);
    return werte(["wurf"]).doppelwurf;
  };
  assert.deepEqual([1, 2, 3, 4, 5].map(doppelwurfBei), [10, 20, 30, 40, 50], "göttlich: Doppelwurf 10 % je Stufe");
  assert.deepEqual(werte(["fernkampf", "spann"]), unberuehrt, "Schüsse bleiben, wie sie sind");
});

test("Grundgerüst Kurze Klingen: vier Tiers machen kurze Klingen genauer, härter, schneller und lassen bluten", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "kurze_klingen");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.deepEqual(skillVon(spiel, tiers[0]).voraussetzungen, [{ skill: "nahkampf_allgemein_lehrling", stufe: 3 }], "Einstieg über den Lehrling des Grundsets");
  assert.deepEqual(skillVon(spiel, tiers[2]).voraussetzungen, [{ skill: "nahkampf_allgemein_geselle", stufe: 3 }], "Meister über den Gesellen des Grundsets");
  const werte = (tags) => ({
    genauigkeit: modifiziert(spiel, ninkasi, "genauigkeit", 90, { tags }),
    schaden: modifiziert(spiel, ninkasi, "schaden", 100, { tags }),
    kosten: modifiziert(spiel, ninkasi, "kosten.nahkampf", 50, { tags }),
  });
  const dolch = ["nahkampf", "kurze_klinge"], schwert = ["nahkampf", "lange_klinge"];
  const unberuehrt = { ...werte(schwert), ...werte(["wurf"]) };
  const schwellen = (name) => schwellenVon(spiel, skillVon(spiel, name));
  const [lehrling, geselle, meister, goettlich] = tiers;
  stufeSetzen(ninkasi, lehrling, schwellen(lehrling)[4]);
  assert.equal(werte(dolch).genauigkeit, 110, "Lehrling: +20 Genauigkeit");
  stufeSetzen(ninkasi, geselle, schwellen(geselle)[4]);
  assert.equal(werte(dolch).schaden, 125, "Geselle: Schaden mal 1,25");
  stufeSetzen(ninkasi, meister, schwellen(meister)[4]);
  assert.equal(werte(dolch).kosten, 40, "Meister: Stich mal 0,8");
  assert.deepEqual({ ...werte(schwert), ...werte(["wurf"]) }, unberuehrt, "andere Gattungen und Würfe bleiben, wie sie sind");

  // göttlich: jeder Treffer mit kurzer Klinge setzt mit 20 % je Stufe einen Stapel Blutung
  const kampf = miniSpiel(["#####", "#...#", "#####"], {
    skills: spiel.daten.skills, zustaende: spiel.daten.zustaende,
    effekte: { ...spiel.daten.effekte, stich: { schritte: [{ baustein: "schaden", art: "schnitt", menge: 1 }] } },
  });
  const blutung = kampf.daten.zustaende.blutung;
  const meuchlerin = wesen(kampf, 1, 1, "ninkasi", 100, { angriffe: [{ name: "dolch", genauigkeit: 1000, effekt: "stich", tags: dolch }] });
  const stufeGoettlich = (stufe) => { meuchlerin.skills = { [goettlich]: { lernpunkte: schwellen(goettlich)[stufe - 1], rest: 0 } }; };
  const zustechen = (ziel, mal) => { for (let i = 0; i < mal; i++) { nahkampf(kampf, meuchlerin, ziel); vorgangAbschliessen(kampf); } };
  const stapelAn = (ziel) => ziel.zustaende?.find((instanz) => instanz.name === "blutung")?.stapel ?? 0;
  const gepanzert = wesen(kampf, 2, 1, "feinde", 100000, { kampfwerte: { ruestung: 5 } });
  stufeGoettlich(5);
  zustechen(gepanzert, blutung.hoechstStapel + 2);
  assert.equal(stapelAn(gepanzert), blutung.hoechstStapel, "Stufe 5: jeder Treffer ein Stapel, bis zur Obergrenze");
  const vorher = gepanzert.werte.lp.aktuell;
  weltLaufenLassen(kampf, 100);
  assert.equal(vorher - gepanzert.werte.lp.aktuell, blutung.hoechstStapel, "je Stapel 1 Schaden im Welttick, die Rüstung hält nichts ab");
  weltLaufenLassen(kampf, blutung.dauer + 100);
  assert.equal(stapelAn(gepanzert), 0, "ohne neue Treffer endet sie nach ihrer Dauer");

  stufeGoettlich(1);
  let gesetzt = 0;
  for (let i = 0; i < 1000; i++) {
    zustechen(gepanzert, 1);
    gesetzt += stapelAn(gepanzert);
    delete gepanzert.zustaende;
  }
  assert.ok(gesetzt > 160 && gesetzt < 240, `Stufe 1: rund jeder fünfte Treffer, gemessen ${gesetzt} von 1000`);

  stufeGoettlich(5);
  const ohneBlut = wesen(kampf, 3, 1, "feinde", 100000, { immunGegenZustaende: ["blutung"] });
  zustechen(ohneBlut, 5);
  assert.equal(stapelAn(ohneBlut), 0, "ein Wesen ohne Blut blutet nicht");
  meuchlerin.angriffe[0].tags = schwert;
  delete gepanzert.zustaende;
  zustechen(gepanzert, 5);
  assert.equal(stapelAn(gepanzert), 0, "andere Gattungen lassen nicht bluten");
});

test("Grundgerüst Dolch: Hinterhalte und Wehrlose kosten mehr, die Rüstung fällt, ein tödlicher Stich führt zum nächsten", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "dolch");
  const [lehrling, geselle, meister, goettlich] = tiers;
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).rang), [2, 4, 8, 8], "Spezialisierungen kosten mehr als die Gattung, göttlich so viel wie der Meister");
  assert.deepEqual(skillVon(spiel, lehrling).voraussetzungen, [{ skill: "kurze_klingen_geselle", stufe: 3 }]);
  assert.deepEqual(skillVon(spiel, meister).voraussetzungen, [{ skill: "kurze_klingen_meister", stufe: 3 }]);
  const dolchprofil = rohdaten.gegenstaende.dolch.ausruestung.angriffe[0];
  assert.ok(dolchprofil.tags.includes("dolch"), "der Dolch der Grundausstattung zählt dazu");

  const kampf = miniSpiel(["########", "#......#", "#......#", "########"], {
    skills: spiel.daten.skills,
    zustaende: { ...spiel.daten.zustaende, gelaehmt: { text: "z.test", dauer: 100000, tags: ["wehrlos"] } },
    effekte: { ...spiel.daten.effekte, stich: { schritte: [{ baustein: "schaden", art: "schnitt", menge: 100 }] } },
  });
  const profil = (tags) => [{ name: "probe", genauigkeit: 1000, effekt: "stich", tags }];
  const stich = ["nahkampf", "kurze_klinge", "dolch"], sichel = ["nahkampf", "kurze_klinge"];
  const meuchlerin = wesen(kampf, 2, 1, "ninkasi", 100, { angriffe: profil(stich) });
  const stufen = (auswahl) => {
    meuchlerin.skills = Object.fromEntries(Object.entries(auswahl).map(([name, stufe]) => [name, { lernpunkte: schwellenVon(kampf, skillVon(kampf, name))[stufe - 1], rest: 0 }]));
  };
  const offen = wesen(kampf, 1, 1, "feinde", 100000, { kampfwerte: { ruestung: 10 } });
  const wehrlos = wesen(kampf, 3, 1, "feinde", 100000, { kampfwerte: { ruestung: 10 } });
  zustandSetzen(kampf, wehrlos, "gelaehmt", {});
  assert.ok(istWehrlos(kampf, wehrlos));
  const wert = (ziel, basis, gegenueber, tags = stich) => modifiziert(kampf, meuchlerin, ziel, basis, { gegenueberId: gegenueber.id, tags });
  const mordserie = () => meuchlerin.zustaende?.some(({ name }) => name === "mordserie") ?? false;

  stufen({ [lehrling]: 5, [geselle]: 5, [meister]: 5 });
  assert.equal(wert("schaden", 1000, offen), 1728, "drei Tiers, je mal 1,2");
  assert.equal(wert("kritfaktor", 150, offen), 150, "im offenen Kampf bleibt der Krit, wie er ist");
  assert.equal(wert("ruestung_des_ziels", 10, offen), 10, "und die Rüstung auch");
  assert.equal(wert("kritchance_wehrlos", 0, wehrlos), 100, "Geselle: Krits gegen Wehrlose");
  assert.equal(wert("ruestung_des_ziels", 10, wehrlos), 0, "Meister: zwischen die Rippen");
  for (const [ziel, basis] of [["schaden", 1000], ["kritfaktor", 150], ["ruestung_des_ziels", 10], ["kritchance_wehrlos", 0]]) {
    assert.equal(wert(ziel, basis, wehrlos, sichel), basis, `${ziel}: eine andere kurze Klinge bleibt unberührt`);
  }
  assert.deepEqual([1, 2, 3, 4, 5].map((stufe) => { stufen({ [meister]: stufe }); return wert("ruestung_des_ziels", 10, wehrlos); }), [8, 6, 4, 2, 0], "jede Stufe zählt");

  // göttlich: nur ein tödlicher Treffer mit dem Dolch löst die Mordserie aus, danach sind Stiche Hinterhalte
  const toeten = (tags) => {
    const opfer = wesen(kampf, 2, 2, "feinde", 1);
    meuchlerin.angriffe = profil(tags);
    nahkampf(kampf, meuchlerin, opfer);
    vorgangAbschliessen(kampf);
    assert.equal(kampf.zustand.entitaeten[opfer.id], undefined);
  };
  stufen({ [lehrling]: 5, [geselle]: 5, [meister]: 5, [goettlich]: 5 });
  toeten(sichel);
  assert.equal(mordserie(), false, "die Sichel löst keine aus");
  toeten(stich);
  assert.equal(mordserie(), true);
  assert.equal(wert("kritfaktor", 150, offen), 250, "jetzt zählt auch ein wacher Gegner als ahnungslos: der Kniff des Lehrlings");
  assert.equal(wert("ruestung_des_ziels", 10, offen), 0, "und der des Meisters");
  assert.equal(wert("ruestung_des_ziels", 10, wehrlos), 0, "ahnungslos und wehrlos zugleich: nicht unter 0");
  const meldungen = meldungenMitschneiden(kampf);
  nahkampf(kampf, meuchlerin, offen);
  assert.ok(meldungen.some(({ art }) => art === "hinterhalt"));
  weltLaufenLassen(kampf, kampf.zustand.zeit + kampf.daten.zustaende.mordserie.dauer);
  assert.equal(mordserie(), false, "sie endet von selbst");
});

test("Grundgerüst Braupaddel: mehr Schaden, Rundumschlag öfter, Anstürmen härter und werfend, ein tödlicher Hieb macht beide bereit", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "braupaddel");
  const [lehrling, geselle, meister, goettlich] = tiers;
  assert.deepEqual(tiers.map((name) => [skillVon(spiel, name).tier, skillVon(spiel, name).rang]), [[1, 2], [2, 4], [3, 8], [4, 8]]);
  assert.deepEqual(skillVon(spiel, lehrling).voraussetzungen, [{ skill: "wuchtwaffen_geselle", stufe: 3 }]);
  assert.deepEqual(skillVon(spiel, meister).voraussetzungen, [{ skill: "wuchtwaffen_meister", stufe: 3 }]);

  const kampf = miniSpiel(["##########", "#........#", "#........#", "##########"], {
    skills: spiel.daten.skills, zustaende: spiel.daten.zustaende, effekte: spiel.daten.effekte, faehigkeiten: spiel.daten.faehigkeiten, gegenstaende: spiel.daten.gegenstaende,
  });
  const ninkasi = lernendeSpielerin(kampf, 1, 1, { eigenschaften: { koerperlichkeit: 15 } });
  Object.assign(ninkasi, { inventar: [], plaetze: { hand: 2 } });
  const anlegen = (typ) => {
    const waffe = gegenstandTragen(kampf, ninkasi, { typ, ...structuredClone(spiel.daten.gegenstaende[typ]) });
    waffe.ausruestung.angriffe[0].genauigkeit = 1000000;
    ninkasi.ausgeruestet = [waffe.id];
  };
  const stufen = (auswahl) => {
    ninkasi.skills = Object.fromEntries(Object.entries(auswahl).map(([name, stufe]) => [name, { lernpunkte: schwellenVon(kampf, skillVon(kampf, name))[stufe - 1], rest: 0 }]));
  };
  const wert = (ziel, basis, ...tags) => modifiziert(kampf, ninkasi, ziel, basis, { tags });
  const traegt = (wer, zustand) => wer.zustaende?.some(({ name }) => name === zustand) ?? false;

  // Schaden und die Kniffe von Lehrling und Geselle, nur mit dem Braupaddel
  stufen({ [lehrling]: 5, [geselle]: 5, [meister]: 5 });
  anlegen("braupaddel");
  assert.equal(wert("schaden", 1000, "wucht", "braupaddel"), 1728, "drei Tiers, je mal 1,2");
  assert.equal(wert("schaden", 1000, "wucht"), 1000, "andere Wuchtwaffen bleiben unberührt");
  assert.deepEqual([wert("abklingzeit", 600, "rundumschlag"), wert("abklingzeit", 500, "anstuermen")], [420, 500]);
  assert.equal(wert("schaden", 100, "anstuermen"), 150);
  stufen({ [lehrling]: 1 });
  assert.equal(wert("abklingzeit", 600, "rundumschlag"), 564);
  stufen({ [lehrling]: 5, [geselle]: 5, [meister]: 5 });
  anlegen("pruefzweihaender");
  assert.deepEqual([wert("abklingzeit", 600, "rundumschlag"), wert("schaden", 100, "anstuermen")], [600, 100], "der Rundumschlag einer anderen Waffe bleibt, wie er ist");

  // Meister: nur der Treffer beim Anstürmen wirft um
  anlegen("braupaddel");
  allesSichtbar(kampf);
  const ziel = wesen(kampf, 5, 1, "feinde", 100000);
  befehlAusfuehren(kampf, ninkasi, { art: "faehigkeit", faehigkeit: "anstuermen", ziel: { id: ziel.id } });
  assert.deepEqual(ninkasi.position, { x: 4, y: 1 });
  assert.equal(traegt(ziel, "umgeworfen"), true);
  const stehendes = wesen(kampf, 4, 2, "feinde", 100000);
  befehlAusfuehren(kampf, ninkasi, { art: "angreifen", zielId: stehendes.id });
  assert.equal(traegt(stehendes, "umgeworfen"), false, "ein gewöhnlicher Hieb nicht");

  // göttlich: erst der tödliche Hieb macht wieder bereit, und nur Rundumschlag und Anstürmen
  stufen({ [goettlich]: 5 });
  const abklingen = () => { ninkasi.abklingendBis = Object.fromEntries(["rundumschlag", "anstuermen", "sprint"].map((name) => [name, kampf.zustand.zeit + 500])); };
  abklingen();
  befehlAusfuehren(kampf, ninkasi, { art: "angreifen", zielId: stehendes.id });
  assert.equal(Object.keys(ninkasi.abklingendBis).length, 3, "ein Treffer allein nicht");
  const meldungen = meldungenMitschneiden(kampf);
  const opfer = wesen(kampf, 3, 2, "feinde", 1);
  befehlAusfuehren(kampf, ninkasi, { art: "angreifen", zielId: opfer.id });
  assert.deepEqual(Object.keys(ninkasi.abklingendBis), ["sprint"]);
  assert.deepEqual(meldungen.filter((meldung) => meldung.art === "wieder_bereit").map((meldung) => meldung.faehigkeit).sort(), ["anstuermen", "rundumschlag"]);
  anlegen("fasshammer");
  abklingen();
  befehlAusfuehren(kampf, ninkasi, { art: "angreifen", zielId: wesen(kampf, 3, 2, "feinde", 1).id });
  assert.equal(Object.keys(ninkasi.abklingendBis).length, 3, "mit dem Fasshammer nicht");
});

test("Grundgerüst Bogen: eingeschossen krittet er öfter, ein Krit nagelt fest, ein tödlicher Schuss führt schneller zum nächsten", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "bogen");
  const [lehrling, geselle, meister, goettlich] = tiers;
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).rang), [2, 4, 8, 8], "Ränge der Spezialisierungen");
  assert.deepEqual(skillVon(spiel, lehrling).voraussetzungen, [{ skill: "spannwaffen_geselle", stufe: 3 }]);
  assert.deepEqual(skillVon(spiel, meister).voraussetzungen, [{ skill: "spannwaffen_meister", stufe: 3 }]);
  const schussVon = (typ) => rohdaten.gegenstaende[typ].ausruestung.schuss;
  assert.ok(schussVon("kurzbogen").tags.includes("bogen"));
  for (const typ of ["schleuder", "armbrust"]) assert.equal(schussVon(typ).tags.includes("bogen"), false, `${typ} ist eine Spannwaffe, aber kein Bogen`);

  const kampf = miniSpiel(["############", "#..........#", "#..........#", "############"], {
    skills: spiel.daten.skills, zustaende: spiel.daten.zustaende,
    effekte: { ...spiel.daten.effekte, probe: { schritte: [{ baustein: "schaden", art: "schnitt", menge: 100 }] } },
  });
  const schuetzin = wesen(kampf, 1, 1, "ninkasi", 100, { inventar: [] });
  const bewaffnen = (tags) => {
    const waffe = gegenstandTragen(kampf, schuetzin, { typ: "probewaffe", text: "g.test", ausruestung: { platz: "hand", schuss: { name: "schuss", genauigkeit: 1000000, effekt: "probe", reichweite: 9, sorte: "pfeil", kosten: 200, tags } } });
    schuetzin.ausgeruestet = [waffe.id];
  };
  gegenstandTragen(kampf, schuetzin, { typ: "pfeil", text: "g.test", stapelbar: true, anzahl: 50, geschoss: { sorte: "pfeil", bruchchance: 100 } });
  const bogen = ["fernkampf", "spann", "bogen"], schleuder = ["fernkampf", "spann"];
  const stufen = (auswahl) => {
    schuetzin.skills = Object.fromEntries(Object.entries(auswahl).map(([name, stufe]) => [name, { lernpunkte: schwellenVon(kampf, skillVon(kampf, name))[stufe - 1], rest: 0 }]));
  };
  const schiessen = (ziel) => befehlAusfuehren(kampf, schuetzin, { art: "schiessen", ziel: { id: ziel.id } });
  const traegt = (traegerin, zustand) => traegerin.zustaende?.some(({ name }) => name === zustand) ?? false;
  const ziel = wesen(kampf, 6, 1, "feinde", 100000);
  const wert = (name, basis, tags = bogen) => modifiziert(kampf, schuetzin, name, basis, { gegenueberId: ziel.id, tags });

  // Lehrling: nur nach einem Schuss
  stufen({ [lehrling]: 5, [geselle]: 5, [meister]: 5 });
  schuetzin.letzteAktion = "bewegen";
  assert.equal(wert("schaden", 1000), 1728, "drei Tiers, je mal 1,2");
  assert.equal(wert("kritchance", 0), 0, "nach einem Schritt kein Krit dazu");
  schuetzin.letzteAktion = "schiessen";
  assert.equal(wert("kritchance", 0), 20, "eingeschossen");
  assert.deepEqual([wert("schaden", 1000, schleuder), wert("kritchance", 0, schleuder)], [1000, 0], "die Schleuder bleibt unberührt");

  // Geselle: nur ein Krit mit dem Bogen nagelt fest; der Meister krittet das stehende Ziel öfter
  bewaffnen(bogen);
  stufen({ [geselle]: 5, [meister]: 5 });
  schiessen(ziel);
  assert.equal(traegt(ziel, "festgenagelt"), false, "ohne Krit nicht");
  modifikatorHinzufuegen(schuetzin, { ziel: "sichererKrit", art: "plus", betrag: 1, quelle: "probe" });
  bewaffnen(schleuder);
  schiessen(ziel);
  assert.equal(traegt(ziel, "festgenagelt"), false, "die Schleuder nagelt nicht fest");
  bewaffnen(bogen);
  schiessen(ziel);
  assert.equal(traegt(ziel, "festgenagelt"), true);
  assert.equal(istWehrlos(kampf, ziel), false, "festgenagelt ist nicht wehrlos");
  assert.equal(wert("kritchance", 0), 50, "Meister: +50 gegen Festgenagelte");
  const vorher = { ...ziel.position };
  befehlAusfuehren(kampf, ziel, { art: "bewegen", dx: 1, dy: 0 });
  assert.deepEqual(ziel.position, vorher, "es kann keinen Schritt tun");
  weltLaufenLassen(kampf, kampf.zustand.zeit + kampf.daten.zustaende.festgenagelt.dauer);
  assert.equal(traegt(ziel, "festgenagelt"), false, "es kommt von selbst frei");
  assert.equal(wert("kritchance", 0), 0);

  // göttlich: der tödliche Schuss und die nächsten kosten die halbe Zeit, andere Waffen und Treffer nicht
  const opfer = () => wesen(kampf, 6, 2, "feinde", 1);
  stufen({ [goettlich]: 5 });
  assert.equal(schiessen(ziel), 200, "ein Treffer, der nicht tötet, ändert nichts");
  bewaffnen(schleuder);
  assert.equal(schiessen(opfer()), 200);
  assert.equal(traegt(schuetzin, "pfeil_auf_der_sehne"), false, "die Schleuder löst nichts aus");
  bewaffnen(bogen);
  assert.equal(schiessen(opfer()), 100, "schon der tödliche Schuss");
  assert.equal(schiessen(ziel), 100, "und der nächste");
  weltLaufenLassen(kampf, kampf.zustand.zeit + kampf.daten.zustaende.pfeil_auf_der_sehne.dauer);
  assert.equal(schiessen(ziel), 200, "danach wieder die volle Zeit");
});

test("Grundgerüst Faustkampf: vier Tiers machen die Faust genauer, deutlich härter, lassen Treffer kombinieren und Rüstung durchschlagen", (t) => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "faustkampf");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.ok(tiers.every((name) => !skillVon(spiel, name).voraussetzungen), "steht allein ohne Grundset");
  const faust = ninkasi.angriffe.find((profil) => profil.name === "faust").tags;
  assert.ok(faust.includes("waffenlos"), "die angeborene Faust ist waffenlos");
  const werte = (tags) => ({
    genauigkeit: modifiziert(spiel, ninkasi, "genauigkeit", 80, { tags }),
    schaden: modifiziert(spiel, ninkasi, "schaden", 100, { tags }),
    ruestung: modifiziert(spiel, ninkasi, "ruestung_des_ziels", 100, { tags }),
  });
  const schwert = ["nahkampf", "lange_klinge"];
  const unberuehrt = werte(schwert);
  const schwellen = (name) => schwellenVon(spiel, skillVon(spiel, name));
  const [lehrling, geselle, meister, goettlich] = tiers;
  stufeSetzen(ninkasi, lehrling, schwellen(lehrling)[4]);
  assert.equal(werte(faust).genauigkeit, 100, "Lehrling: +20 Genauigkeit");
  stufeSetzen(ninkasi, geselle, schwellen(geselle)[4]);
  assert.equal(werte(faust).schaden, 175, "Geselle: Schaden mal 1,75");
  stufeSetzen(ninkasi, goettlich, schwellen(goettlich)[4]);
  assert.equal(werte(faust).ruestung, 50, "göttlich: nur die halbe Rüstung zählt");
  assert.deepEqual(werte(schwert), unberuehrt, "Waffen bleiben, wie sie sind");

  // Meister: nur nach einem Treffer der Faust 5 % je Stufe auf einen zweiten Schlag
  const kombination = skillVon(spiel, meister).ausloeserJeStufe;
  assert.deepEqual(kombination.map(({ bei }) => bei), ["nach_treffer"], "kein zweiter Schlag nach einem Fehlschlag");
  const kampf = miniSpiel(["#####", "#...#", "#####"], { skills: spiel.daten.skills, effekte: { ...spiel.daten.effekte, klaps: { schritte: [{ baustein: "schaden", art: "stumpf", menge: 1 }] } } });
  const boxerin = wesen(kampf, 1, 1, "ninkasi", 100, { angriffe: [{ name: "faust", genauigkeit: 80, effekt: "klaps", tags: [...faust, "verfehlt_nie"] }] });
  boxerin.skills = { [meister]: { lernpunkte: schwellen(meister)[4], rest: 0 } };
  const pfahl = wesen(kampf, 2, 1, "feinde", 100000);
  let schlaege = 0;
  hakenFuerTest(t, "vor_angriff", (_, kontext) => { if (kontext.quelleId === boxerin.id) schlaege += 1; });
  const schlagen = (anzahl) => {
    schlaege = 0;
    for (let i = 0; i < anzahl; i++) {
      nahkampf(kampf, boxerin, pfahl);
      vorgangAbschliessen(kampf);
    }
    return schlaege;
  };
  const aktionen = 2000;
  const mehr = (schlagen(aktionen) - aktionen) / aktionen;
  assert.ok(mehr > 0.24 && mehr < 0.34, `jeder Schlag trifft: rund 29 % mehr Schläge auf Stufe 5, gemessen ${mehr}`);
  boxerin.angriffe[0].tags = [...faust];
  pfahl.kampfwerte = { ausweichen: 1_000_000_000 };
  assert.equal(schlagen(200), 200, "ohne Treffer keine Kombination");
  boxerin.angriffe[0].tags = [...schwert, "verfehlt_nie"];
  delete pfahl.kampfwerte;
  assert.equal(schlagen(200), 200, "mit einer Waffe kombiniert sie nie");
});

test("Grundgerüst Trunkene Faust: vier Tiers lassen waffenlos im Rausch torkeln, treten, Angreifer umwerfen und die Strafe des Pegels umkehren", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "trunkene_faust");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.ok(tiers.every((name) => !skillVon(spiel, name).voraussetzungen), "steht allein ohne Grundset");
  const [lehrling, geselle, meister, goettlich] = tiers;
  const voll = (name) => schwellenVon(spiel, skillVon(spiel, name))[4];
  // Ninkasi startet mit dem Dolch in der Hand; waffenlos erst ohne ihn
  const mitDolch = ninkasi.ausgeruestet;
  ninkasi.ausgeruestet = [];
  const faust = ninkasi.angriffe.find((profil) => profil.name === "faust");
  const tritt = ninkasi.angriffe.find((profil) => profil.name === "tritt");
  const beimPegel = (pegel, ziel, basis, tags = []) => {
    ninkasi.werte.pegel.aktuell = pegel;
    return modifiziert(spiel, ninkasi, ziel, basis, { tags });
  };

  // Lehrling: Torkeln, je Schwelle ab 4 ‰ +1 Ausweichen je Stufe, nur waffenlos
  stufeSetzen(ninkasi, lehrling, voll(lehrling));
  assert.deepEqual([399, 400, 800, 1200, 2000, 6000].map((pegel) => beimPegel(pegel, "ausweichen", 0)), [0, 5, 10, 15, 20, 20], "Lehrling: bis +20 wie ein Tier Ausweichen");
  ninkasi.ausgeruestet = mitDolch;
  assert.equal(beimPegel(2000, "ausweichen", 0), 0, "mit dem Dolch torkelt sie nicht");
  ninkasi.ausgeruestet = [];

  // Geselle: der Tritt kommt nie von selbst, voll in einem Viertel der Aktionen
  assert.equal(modifiziert(spiel, ninkasi, "profilchance", tritt.chance, { tags: tritt.tags }), 0, "ohne den Gesellen nie");
  stufeSetzen(ninkasi, geselle, voll(geselle));
  assert.equal(modifiziert(spiel, ninkasi, "profilchance", tritt.chance, { tags: tritt.tags }), 25, "Geselle: Tritt zu 25 %");
  assert.equal(modifiziert(spiel, ninkasi, "profilchance", 0, { tags: faust.tags }), 0, "die Faust bleibt");

  // göttlich: die Strafe des Pegels auf die Genauigkeit (-5 je Schwelle ab 8 ‰) wird für waffenlose Angriffe zum Bonus
  const dolch = ["nahkampf", "kurze_klinge"];
  const strafe = [799, 800, 3200].map((pegel) => beimPegel(pegel, "genauigkeit", 80, faust.tags));
  assert.deepEqual(strafe, [80, 75, 60], "ohne den Tier die Strafe");
  stufeSetzen(ninkasi, goettlich, voll(goettlich));
  assert.deepEqual([799, 800, 3200].map((pegel) => beimPegel(pegel, "genauigkeit", 80, faust.tags)), [80, 85, 100], "göttlich: +20 statt -20 bei 32 ‰");
  assert.equal(beimPegel(3200, "genauigkeit", 80, dolch), 60, "Waffen bleiben bestraft");

  // Tritt und Gegenwurf im Kampf, mit den echten Profilen und Effekten
  const kampf = miniSpiel(["#######", "#.....#", "#######"], {
    skills: spiel.daten.skills, zustaende: spiel.daten.zustaende,
    effekte: { ...spiel.daten.effekte, klaps: { schritte: [{ baustein: "schaden", art: "stumpf", menge: 1 }] } },
  });
  const trinkerin = wesen(kampf, 2, 1, "ninkasi", 100000, { angriffe: ninkasi.angriffe.map((profil) => ({ ...profil, tags: [...profil.tags, "verfehlt_nie"] })) });
  trinkerin.skills = { [geselle]: { lernpunkte: voll(geselle), rest: 0 } };
  const pfahl = wesen(kampf, 3, 1, "feinde", 100000, { angriffe: [{ name: "hieb", genauigkeit: 1, effekt: "klaps", tags: ["nahkampf"] }] });
  const meldungen = meldungenMitschneiden(kampf);
  const aktionen = 1000;
  for (let i = 0; i < aktionen; i++) {
    versetzen(kampf, pfahl, { x: 3, y: 1 });
    nahkampf(kampf, trinkerin, pfahl);
    vorgangAbschliessen(kampf);
  }
  const tritte = meldungen.filter((meldung) => meldung.art === "gestossen").length / aktionen;
  assert.ok(tritte > 0.21 && tritte < 0.29, `Tritt in rund 25 % der Aktionen, gemessen ${tritte}`);

  // Meister: weicht sie waffenlos einem Nahkampfangriff aus, liegt der Angreifer mit 25 % wehrlos am Boden
  trinkerin.skills = { [meister]: { lernpunkte: voll(meister), rest: 0 } };
  trinkerin.kampfwerte = { ausweichen: 1_000_000_000 };
  const angreifen = (anzahl) => {
    let umgeworfen = 0;
    for (let i = 0; i < anzahl; i++) {
      delete pfahl.zustaende;
      delete pfahl.kontrolle;
      nahkampf(kampf, pfahl, trinkerin);
      vorgangAbschliessen(kampf);
      if (istWehrlos(kampf, pfahl)) umgeworfen += 1;
    }
    return umgeworfen / anzahl;
  };
  const geworfen = angreifen(1000);
  assert.ok(geworfen > 0.21 && geworfen < 0.29, `Gegenwurf in rund 25 %, gemessen ${geworfen}`);
  trinkerin.angriffe = [{ name: "dolch", genauigkeit: 90, effekt: "klaps", tags: dolch }];
  assert.equal(angreifen(200), 0, "mit einer Waffe wirft sie nie");
});

test("Grundgerüst Ringen: vier Tiers erschließen das Festhalten, machen es genauer und länger, lösen aus Griffen und klammern", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "ringen");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.ok(tiers.every((name) => !skillVon(spiel, name).voraussetzungen), "Grundset, steht allein");
  const [lehrling, geselle, meister, goettlich] = tiers;
  const voll = (name) => schwellenVon(spiel, skillVon(spiel, name))[4];
  ninkasi.ausgeruestet = []; // der Dolch in der Hand hindert das Festhalten
  const technik = faehigkeitVon(spiel, "festhalten");

  // Lehrling: die Technik erst mit Stufe 1, dann +3 Genauigkeit je Stufe
  assert.ok(!faehigkeitenVon(spiel, ninkasi).includes("festhalten"), "ohne Ringen kein Festhalten");
  stufeSetzen(ninkasi, lehrling, schwellenVon(spiel, skillVon(spiel, lehrling))[0]);
  assert.ok(faehigkeitenVon(spiel, ninkasi).includes("festhalten"), "Lehrling 1 erschließt die Technik");
  stufeSetzen(ninkasi, lehrling, voll(lehrling));
  const genauigkeit = spiel.daten.effekte.festhalten.schritte[0].genauigkeit;
  assert.equal(modifiziert(spiel, ninkasi, "genauigkeit", genauigkeit, { tags: technik.tags }), genauigkeit + 15, "voll +15");
  assert.equal(modifiziert(spiel, ninkasi, "genauigkeit", 80, { tags: ["nahkampf", "waffenlos"] }), 80, "die Faust bleibt");

  // Geselle: der Griff hält doppelt so lange, vor der abnehmenden Kontrolle des Ziels
  const kampf = miniSpiel(["#######", "#.....#", "#######"], { skills: spiel.daten.skills, zustaende: spiel.daten.zustaende, effekte: spiel.daten.effekte, faehigkeiten: spiel.daten.faehigkeiten });
  const ringerin = wesen(kampf, 2, 1, "ninkasi", 100000, { angriffe: ninkasi.angriffe.filter((profil) => profil.name === "faust").map((profil) => ({ ...profil, tags: [...profil.tags, "verfehlt_nie"] })) });
  const pfahl = wesen(kampf, 3, 1, "feinde", 100000);
  const grunddauer = spiel.daten.zustaende.festgehalten.dauer;
  const greifen = () => {
    delete pfahl.zustaende;
    delete pfahl.kontrolle;
    effektAnwenden(kampf, "festhalten_treffer", { quelleId: ringerin.id, zielId: pfahl.id });
    const instanz = pfahl.zustaende.find((eintrag) => eintrag.name === "festgehalten");
    return instanz.ende - kampf.zustand.zeit;
  };
  assert.equal(greifen(), grunddauer);
  ringerin.skills = { [geselle]: { lernpunkte: voll(geselle), rest: 0 } };
  assert.equal(greifen(), grunddauer * 2, "Geselle voll: mal 2");

  // Meister: wer Ninkasi hält, hält sie schlechter
  stufeSetzen(ninkasi, meister, voll(meister));
  zustandSetzen(spiel, ninkasi, "festgehalten");
  assert.equal(losreissChance(spiel, ninkasi), spiel.daten.regeln.kampf.losreissen + 50, "Meister voll: +50");

  // göttlich: Klammern, jeder zweite waffenlose Treffer hält fest
  ringerin.skills = { [goettlich]: { lernpunkte: voll(goettlich), rest: 0 } };
  const aktionen = 1000;
  let gehalten = 0;
  for (let i = 0; i < aktionen; i++) {
    delete pfahl.zustaende;
    delete pfahl.kontrolle;
    nahkampf(kampf, ringerin, pfahl);
    vorgangAbschliessen(kampf);
    if (pfahl.zustaende?.some((eintrag) => eintrag.name === "festgehalten")) gehalten += 1;
  }
  assert.ok(gehalten / aktionen > 0.45 && gehalten / aktionen < 0.55, `Klammern in rund 50 %, gemessen ${gehalten / aktionen}`);
});

test("Grundgerüst Griffe: vier Tiers erschließen das Würgen, machen es stärker, schneller und höher und würgen ohnmächtig", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "griffe");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  assert.deepEqual(skillVon(spiel, lehrling).voraussetzungen, [{ skill: "ringen_lehrling", stufe: 3 }], "Staffel zu Ringen");
  assert.deepEqual(skillVon(spiel, meister).voraussetzungen, [{ skill: "ringen_geselle", stufe: 3 }]);
  const voll = (name) => schwellenVon(spiel, skillVon(spiel, name))[4];
  ninkasi.ausgeruestet = [];
  assert.ok(!faehigkeitenVon(spiel, ninkasi).includes("wuergen"), "ohne Griffe kein Würgen");
  stufeSetzen(ninkasi, lehrling, schwellenVon(spiel, skillVon(spiel, lehrling))[0]);
  assert.ok(faehigkeitenVon(spiel, ninkasi).includes("wuergen"), "Lehrling 1 erschließt die Technik");

  // Würgt einen Pfahl so lange, wie er gehalten wird, und gibt den Schaden je Welttick und die Ohnmacht zurück
  const daten = spiel.daten;
  const wuergen = (skills, takte) => {
    const kampf = miniSpiel(["#######", "#.....#", "#######"], { skills: daten.skills, zustaende: daten.zustaende, effekte: daten.effekte, faehigkeiten: daten.faehigkeiten });
    const ringerin = wesen(kampf, 2, 1, "ninkasi", 100000);
    ringerin.skills = Object.fromEntries(skills.map((name) => [name, { lernpunkte: voll(name), rest: 0 }]));
    ringerin.modifikatoren = [{ ziel: "zustandsdauer_gesetzt", tag: "festhalten", art: "prozent", betrag: 1000, quelle: "test" }];
    const pfahl = wesen(kampf, 3, 1, "feinde", 100000);
    effektAnwenden(kampf, "festhalten_treffer", { quelleId: ringerin.id, urheberId: ringerin.id, zielId: pfahl.id, kettentiefe: 0 });
    effektAnwenden(kampf, "wuergen", { quelleId: ringerin.id, urheberId: ringerin.id, zielId: pfahl.id, kettentiefe: 0 });
    const meldungen = meldungenMitschneiden(kampf);
    const schaeden = [];
    for (let i = 0; i < takte; i++) {
      const vorher = pfahl.werte.lp.aktuell;
      weltLaufenLassen(kampf, kampf.zustand.zeit + 100);
      schaeden.push(vorher - pfahl.werte.lp.aktuell);
    }
    const ohnmacht = meldungen.find((meldung) => meldung.art === "zustand_beginnt" && meldung.zustand === "ohnmaechtig");
    return { schaeden, ohnmacht, pfahl };
  };
  const grund = daten.zustaende.gewuergt.hoechstStapel;
  const ohne = wuergen([], grund + 1);
  assert.deepEqual(ohne.schaeden, [2, 4, 6, 8, 10, 10], "ohne Griffe");
  assert.equal(ohne.ohnmacht, undefined);
  // Lehrling: Schaden der Griffe mal 1,5
  assert.deepEqual(wuergen([lehrling], grund + 1).schaeden, [3, 6, 9, 12, 15, 15], "Lehrling voll: mal 1,5");
  // Geselle: zwei Stapel je Welttick, die Obergrenze nach zwei statt vier
  assert.deepEqual(wuergen([geselle], 4).schaeden, [2, 6, 10, 10], "Geselle voll: zwei Stapel je Welttick");
  // Meister: Obergrenze 5 + 5
  assert.deepEqual(wuergen([meister], 2 * grund + 1).schaeden.slice(-2), [4 * grund, 4 * grund], "Meister voll: bis 10 Stapel");
  // göttlich: ohnmächtig beim Stapel 5, 500 Zeiteinheiten Aufschub
  const goettlichVoll = wuergen([goettlich], grund + 1);
  assert.ok(goettlichVoll.ohnmacht, "göttlich: Ohnmacht");
  assert.equal(modifiziert(spiel, (ninkasi.skills = { [goettlich]: { lernpunkte: voll(goettlich), rest: 0 } }, ninkasi), "ohnmacht", 0, { tags: ["wuergen"] }), 500, "göttlich voll: 500");
});

test("Grundgerüst Lange Klingen: vier Tiers machen lange Klingen genauer, härter, schneller und lassen sie nachsetzen", (t) => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "lange_klingen");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.deepEqual(skillVon(spiel, tiers[0]).voraussetzungen, [{ skill: "nahkampf_allgemein_lehrling", stufe: 3 }], "Einstieg über den Lehrling des Grundsets");
  assert.deepEqual(skillVon(spiel, tiers[2]).voraussetzungen, [{ skill: "nahkampf_allgemein_geselle", stufe: 3 }], "Meister über den Gesellen des Grundsets");
  const werte = (tags) => ({
    genauigkeit: modifiziert(spiel, ninkasi, "genauigkeit", 80, { tags }),
    schaden: modifiziert(spiel, ninkasi, "schaden", 100, { tags }),
    kosten: modifiziert(spiel, ninkasi, "kosten.nahkampf", 70, { tags }),
  });
  const schwert = ["nahkampf", "lange_klinge"], dolch = ["nahkampf", "kurze_klinge"];
  const unberuehrt = werte(dolch);
  const schwellen = (name) => schwellenVon(spiel, skillVon(spiel, name));
  const [lehrling, geselle, meister, goettlich] = tiers;
  stufeSetzen(ninkasi, lehrling, schwellen(lehrling)[4]);
  assert.equal(werte(schwert).genauigkeit, 100, "Lehrling: +20 Genauigkeit");
  stufeSetzen(ninkasi, geselle, schwellen(geselle)[4]);
  assert.equal(werte(schwert).schaden, 125, "Geselle: Schaden mal 1,25");
  stufeSetzen(ninkasi, meister, schwellen(meister)[4]);
  assert.equal(werte(schwert).kosten, 56, "Meister: Hieb mal 0,8");
  assert.deepEqual(werte(dolch), unberuehrt, "andere Gattungen bleiben, wie sie sind");

  // göttlich: nach jedem Angriff mit langer Klinge, Treffer oder nicht, 5 % je Stufe auf einen zweiten
  const nachsetzen = skillVon(spiel, goettlich).ausloeserJeStufe;
  assert.deepEqual(nachsetzen.map(({ bei }) => bei), ["nach_treffer", "verfehlt"]);
  const kampf = miniSpiel(["#####", "#...#", "#####"], { skills: spiel.daten.skills, effekte: { ...spiel.daten.effekte, hieb: { schritte: [{ baustein: "schaden", art: "schnitt", menge: 1 }] } } });
  const fechterin = wesen(kampf, 1, 1, "ninkasi", 100, { angriffe: [{ name: "schwert", genauigkeit: 50, effekt: "hieb", tags: schwert }] });
  fechterin.skills = { [goettlich]: { lernpunkte: schwellen(goettlich)[4], rest: 0 } };
  const pfahl = wesen(kampf, 2, 1, "feinde", 100000);
  let angriffe = 0;
  hakenFuerTest(t, "vor_angriff", (_, kontext) => { if (kontext.quelleId === fechterin.id) angriffe += 1; });
  const aktionen = 2000;
  for (let i = 0; i < aktionen; i++) {
    nahkampf(kampf, fechterin, pfahl);
    vorgangAbschliessen(kampf);
  }
  const mehr = (angriffe - aktionen) / aktionen;
  assert.ok(mehr > 0.24 && mehr < 0.34, `rund 29 % mehr Angriffe auf Stufe 5, gemessen ${mehr}`);
  fechterin.angriffe[0].tags = dolch;
  angriffe = 0;
  for (let i = 0; i < 200; i++) {
    nahkampf(kampf, fechterin, pfahl);
    vorgangAbschliessen(kampf);
  }
  assert.equal(angriffe, 200, "mit kurzer Klinge setzt sie nie nach");
});

test("Grundgerüst Wuchtwaffen: vier Tiers machen Wuchtwaffen genauer, härter, schneller und lassen Krits betäuben", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "wuchtwaffen");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.deepEqual(skillVon(spiel, tiers[0]).voraussetzungen, [{ skill: "nahkampf_allgemein_lehrling", stufe: 3 }], "Einstieg über den Lehrling des Grundsets");
  assert.deepEqual(skillVon(spiel, tiers[2]).voraussetzungen, [{ skill: "nahkampf_allgemein_geselle", stufe: 3 }], "Meister über den Gesellen des Grundsets");
  const werte = (tags) => ({
    genauigkeit: modifiziert(spiel, ninkasi, "genauigkeit", 70, { tags }),
    schaden: modifiziert(spiel, ninkasi, "schaden", 100, { tags }),
    kosten: modifiziert(spiel, ninkasi, "kosten.nahkampf", 100, { tags }),
  });
  const hammer = ["nahkampf", "wucht"], schwert = ["nahkampf", "lange_klinge"];
  const unberuehrt = werte(schwert);
  const schwellen = (name) => schwellenVon(spiel, skillVon(spiel, name));
  const [lehrling, geselle, meister, goettlich] = tiers;
  stufeSetzen(ninkasi, lehrling, schwellen(lehrling)[4]);
  assert.equal(werte(hammer).genauigkeit, 90, "Lehrling: +20 Genauigkeit");
  stufeSetzen(ninkasi, geselle, schwellen(geselle)[4]);
  assert.equal(werte(hammer).schaden, 125, "Geselle: Schaden mal 1,25");
  stufeSetzen(ninkasi, meister, schwellen(meister)[4]);
  assert.equal(werte(hammer).kosten, 80, "Meister: Schlag mal 0,8");
  assert.deepEqual(werte(schwert), unberuehrt, "andere Gattungen bleiben, wie sie sind");

  // göttlich: ein Krit mit der Wuchtwaffe betäubt, 20 % je Stufe; eine riesige Kritchance krittet praktisch sicher
  const kampf = miniSpiel(["#####", "#...#", "#####"], {
    skills: spiel.daten.skills, zustaende: spiel.daten.zustaende,
    effekte: { ...spiel.daten.effekte, schlag: { schritte: [{ baustein: "schaden", art: "stumpf", menge: 1 }] } },
  });
  const KRIT = 1000000000;
  const brauserkerin = wesen(kampf, 1, 1, "ninkasi", 100, { angriffe: [{ name: "hammer", genauigkeit: 1000, effekt: "schlag", kritchance: KRIT, tags: hammer }] });
  brauserkerin.skills = { [goettlich]: { lernpunkte: schwellen(goettlich)[4], rest: 0 } };
  const pfahl = wesen(kampf, 2, 1, "feinde", 100000);
  const betaeubt = () => Boolean(pfahl.zustaende?.some((instanz) => instanz.name === "betaeubt"));
  const zuschlagen = () => {
    delete pfahl.zustaende;
    delete pfahl.kontrolle;
    nahkampf(kampf, brauserkerin, pfahl);
    vorgangAbschliessen(kampf);
    return betaeubt();
  };
  assert.ok(zuschlagen(), "Stufe 5: jeder Krit betäubt");
  delete brauserkerin.angriffe[0].kritchance;
  assert.ok(!zuschlagen(), "ein gewöhnlicher Treffer betäubt nicht");
  brauserkerin.angriffe[0].kritchance = KRIT;
  brauserkerin.angriffe[0].tags = schwert;
  assert.ok(!zuschlagen(), "der Krit einer Klinge betäubt nicht");
  brauserkerin.angriffe[0].tags = hammer;
  brauserkerin.skills = { [goettlich]: { lernpunkte: schwellen(goettlich)[0], rest: 0 } };
  let betaeubungen = 0;
  for (let i = 0; i < 1000; i++) if (zuschlagen()) betaeubungen += 1;
  assert.ok(betaeubungen > 160 && betaeubungen < 240, `Stufe 1: rund jeder fünfte Krit, gemessen ${betaeubungen} von 1000`);
});

test("Grundgerüst Stangenwaffen: vier Tiers machen Stangenwaffen genauer, härter, schneller und kommen Feinden zuvor", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "stangenwaffen");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.deepEqual(skillVon(spiel, tiers[0]).voraussetzungen, [{ skill: "nahkampf_allgemein_lehrling", stufe: 3 }], "Einstieg über den Lehrling des Grundsets");
  assert.deepEqual(skillVon(spiel, tiers[2]).voraussetzungen, [{ skill: "nahkampf_allgemein_geselle", stufe: 3 }], "Meister über den Gesellen des Grundsets");
  const werte = (tags) => ({
    genauigkeit: modifiziert(spiel, ninkasi, "genauigkeit", 80, { tags }),
    schaden: modifiziert(spiel, ninkasi, "schaden", 100, { tags }),
    kosten: modifiziert(spiel, ninkasi, "kosten.nahkampf", 100, { tags }),
    zuvorkommen: modifiziert(spiel, ninkasi, "zuvorkommen", 0, { tags }),
  });
  const speer = ["nahkampf", "stange"], schwert = ["nahkampf", "lange_klinge"];
  const unberuehrt = werte(schwert);
  const schwellen = (name) => schwellenVon(spiel, skillVon(spiel, name));
  const [lehrling, geselle, meister, goettlich] = tiers;
  stufeSetzen(ninkasi, lehrling, schwellen(lehrling)[4]);
  assert.equal(werte(speer).genauigkeit, 100, "Lehrling: +20 Genauigkeit");
  stufeSetzen(ninkasi, geselle, schwellen(geselle)[4]);
  assert.equal(werte(speer).schaden, 125, "Geselle: Schaden mal 1,25");
  stufeSetzen(ninkasi, meister, schwellen(meister)[4]);
  assert.equal(werte(speer).kosten, 80, "Meister: Stoß mal 0,8");
  stufeSetzen(ninkasi, goettlich, schwellen(goettlich)[4]);
  assert.equal(werte(speer).zuvorkommen, 100, "göttlich: Zuvorkommen sicher");
  assert.deepEqual(werte(schwert), unberuehrt, "andere Gattungen bleiben, wie sie sind");

  // göttlich im Kampf: ein Feind, der in die Reichweite des Speers tritt, wird getroffen, bevor er daneben steht
  const kampf = miniSpiel(["########", "#......#", "#......#", "########"], {
    skills: spiel.daten.skills, effekte: { ...spiel.daten.effekte, stoss: { schritte: [{ baustein: "schaden", art: "schnitt", menge: 10 }] } },
  });
  const stangenkaempferin = spielerinSetzen(kampf, 1, 1);
  stangenkaempferin.angriffe = [{ name: "speer", genauigkeit: 1000, effekt: "stoss", reichweite: 2, tags: speer }];
  stangenkaempferin.skills = { [goettlich]: { lernpunkte: schwellen(goettlich)[4], rest: 0 } };
  allesSichtbar(kampf);
  const feind = wesen(kampf, 4, 1, "feinde", 100);
  versetzen(kampf, feind, { x: 3, y: 1 }, "schritt");
  vorgangAbschliessen(kampf);
  assert.ok(feind.werte.lp.aktuell < 100, "zwei Felder vor ihr gestochen");
  const zweiter = wesen(kampf, 4, 2, "feinde", 100);
  stangenkaempferin.angriffe[0].tags = schwert;
  versetzen(kampf, zweiter, { x: 3, y: 2 }, "schritt");
  vorgangAbschliessen(kampf);
  assert.equal(zweiter.werte.lp.aktuell, 100, "mit einer langen Klinge kommt sie niemandem zuvor");
});

test("Grundgerüst Leber: zwei Tiers verdoppeln etwa den Abbau des Pegels", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "leber");
  assert.equal(tiers.length, 2);
  const grundabbau = ninkasi.stoffwechsel.abbauHundertstel;
  assert.equal(modifiziert(spiel, ninkasi, "abbau.pegel", grundabbau), grundabbau);
  let anteil = 1;
  for (const name of tiers) {
    const definition = skillVon(spiel, name);
    stufeSetzen(ninkasi, name, schwellenVon(spiel, definition)[4]);
    anteil = (anteil * (100 + definition.jeStufe.find((modifikator) => modifikator.ziel === "abbau.pegel").betrag * 5)) / 100;
  }
  const abbau = modifiziert(spiel, ninkasi, "abbau.pegel", grundabbau);
  assert.equal(abbau, Math.round(grundabbau * anteil), "multipliziert, nicht addiert");
  assert.ok(abbau >= grundabbau * 1.9 && abbau <= grundabbau * 2, "etwa doppelt so schnell, nicht mehr");
});

test("Grundgerüst Abwehr: vier Tiers, Lehrling und Geselle halbieren Gift und Alkohol, Meister die inneren Leiden, göttlich nährt den Pegel", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const halbwert = spiel.daten.regeln.kampf.halbwertWiderstand;
  const ARTEN = ["gift", "alkohol"];
  const schadenVon100 = (art) => schadenNachWiderstand(100, widerstandGegen(spiel, ninkasi, art, { tags: [art] }), halbwert);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "abwehr");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  const voll = (name) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  voll(lehrling);
  for (const art of ARTEN) assert.ok(schadenVon100(art) < 100 && schadenVon100(art) > 50, `Lehrling mildert ${art}`);
  voll(geselle);
  for (const art of ARTEN) assert.equal(schadenVon100(art), 50, `Geselle: halber Schaden durch ${art}`);
  for (const art of ["feuer", "stumpf"]) assert.equal(schadenVon100(art), 100, `gegen ${art} hilft die Abwehr nicht`);
  const grunddauer = 1000;
  voll(meister);
  for (const tag of [...ARTEN, "infektion"]) assert.equal(modifiziert(spiel, ninkasi, "dauer.zustand", grunddauer, { tags: [tag] }), grunddauer / 2, `Meister: ${tag} halb so lang`);
  assert.equal(modifiziert(spiel, ninkasi, "dauer.zustand", grunddauer, { tags: ["feuer"] }), grunddauer);
  for (const art of ARTEN) assert.equal(anteilAusWiderstand(spiel, ninkasi, "pegel", { tags: [art] }), 0, "ohne göttlich kein Pegel");
  voll(goettlich);
  for (const art of ARTEN) assert.equal(anteilAusWiderstand(spiel, ninkasi, "pegel", { tags: [art] }), 100, `göttlich: der ganze abgewehrte ${art} nährt den Pegel`);
  assert.equal(anteilAusWiderstand(spiel, ninkasi, "pegel", { tags: ["feuer"] }), 0);
});

test("Grundgerüst Willenskraft: vier Tiers, Psi trifft seltener, halber Psi-Schaden, geistige Kontrolle halb so lang, göttlich füllt die PP", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const halbwert = spiel.daten.regeln.kampf.halbwertWiderstand;
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "willenskraft");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  assert.deepEqual(skillVon(spiel, lehrling).voraussetzungen, [{ skill: "psi_allgemein_lehrling", stufe: 2 }], "hängt gestaffelt an Psi allgemein, eine Stufe milder");
  assert.deepEqual(skillVon(spiel, meister).voraussetzungen, [{ skill: "psi_allgemein_geselle", stufe: 2 }], "Meister über den Gesellen des Grundsets");
  const voll = (name) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  const genauigkeit = spiel.daten.regeln.normierung.trefferchance.wesen;
  const chance = (gegen) => {
    const { zaehler, nenner } = trefferanteil(spiel, { ziel: ninkasi, genauigkeit, gegen, tags: ["psi"] });
    return anteilInProzent(zaehler, nenner);
  };
  const vorher = { willenskraft: chance("willenskraft"), ausweichen: chance("ausweichen") };
  voll(lehrling);
  assert.ok(chance("willenskraft") < vorher.willenskraft, "Lehrling: Psi gegen Willenskraft trifft seltener");
  assert.equal(chance("ausweichen"), vorher.ausweichen, "gegen Ausweichen hilft sie nicht");
  const schadenVon100 = (art) => schadenNachWiderstand(100, widerstandGegen(spiel, ninkasi, art, { tags: [art] }), halbwert);
  assert.equal(schadenVon100("psi"), 100, "ohne Gesellen voller Psi-Schaden");
  voll(geselle);
  assert.equal(schadenVon100("psi"), 50, "Geselle: halber Psi-Schaden");
  assert.equal(schadenVon100("magie"), 100, "gegen Magie hilft sie nicht");
  const verwirrt = spiel.daten.zustaende.verwirrt;
  assert.ok(verwirrt.tags.includes("geist"), "verwirrt ist geistige Kontrolle");
  const dauer = (tags) => modifiziert(spiel, ninkasi, "dauer.zustand", 1000, { tags });
  voll(meister);
  assert.equal(dauer(verwirrt.tags), 500, "Meister: geistige Kontrolle halb so lang");
  assert.equal(dauer(spiel.daten.zustaende.betaeubt.tags), 1000, "körperliche Kontrolle bleibt");
  assert.equal(anteilAusWiderstand(spiel, ninkasi, "pp", { tags: ["psi"] }), 0, "ohne göttlich keine PP");
  voll(goettlich);
  assert.equal(anteilAusWiderstand(spiel, ninkasi, "pp", { tags: ["psi"] }), 100, "göttlich: der ganze abgewehrte Psi-Schaden füllt die PP");
  assert.equal(anteilAusWiderstand(spiel, ninkasi, "pp", { tags: ["gift"] }), 0);
  assert.equal(anteilAusWiderstand(spiel, ninkasi, "pegel", { tags: ["psi"] }), 0, "der Pegel bleibt der Abwehr");
});

test("Grundgerüst Magieabwehr: vier Tiers, halber Magieschaden, Bann und Fluch halb so lang, göttlich füllt die MP", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const halbwert = spiel.daten.regeln.kampf.halbwertWiderstand;
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "magieabwehr");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  const voll = (name) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  const schadenVon100 = (art) => schadenNachWiderstand(100, widerstandGegen(spiel, ninkasi, art, { tags: [art] }), halbwert);
  assert.equal(schadenVon100("magie"), 100, "ohne Skill voller Magieschaden");
  voll(lehrling);
  assert.equal(schadenVon100("magie"), 50, "Lehrling: halber Magieschaden");
  assert.equal(schadenVon100("psi"), 100, "gegen Psi hilft sie nicht");
  const dauer = (tags) => modifiziert(spiel, ninkasi, "dauer.zustand", 1000, { tags });
  voll(geselle);
  assert.equal(dauer(["kontrolle", "bann"]), 500, "Geselle: magische Kontrolle halb so lang");
  assert.equal(dauer(["fluch"]), 1000, "Flüche erst mit dem Meister");
  assert.equal(dauer(spiel.daten.zustaende.verwirrt.tags), 1000, "geistige Kontrolle ohne Bann bleibt der Willenskraft");
  voll(meister);
  assert.equal(dauer(["fluch"]), 500, "Meister: Flüche halb so lang");
  assert.equal(anteilAusWiderstand(spiel, ninkasi, "mp", { tags: ["magie"] }), 0, "ohne göttlich keine MP");
  voll(goettlich);
  assert.equal(anteilAusWiderstand(spiel, ninkasi, "mp", { tags: ["magie"] }), 100, "göttlich: der ganze abgewehrte Magieschaden füllt die MP");
  assert.equal(anteilAusWiderstand(spiel, ninkasi, "mp", { tags: ["psi"] }), 0);
  assert.equal(anteilAusWiderstand(spiel, ninkasi, "pp", { tags: ["magie"] }), 0, "die PP bleiben der Willenskraft");
});

test("Grundgerüst Fokus: vier Tiers, Krits der Magie häufiger und härter, Zustände doppelt so lang, göttlich erstattet die MP", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "fokus");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.equal(tiers.some((name) => skillVon(spiel, name).voraussetzungen), false, "steht allein, ohne Grundset");
  const [lehrling, geselle, meister, goettlich] = tiers;
  const schwellen = (name) => schwellenVon(spiel, skillVon(spiel, name));
  const voll = (name) => stufeSetzen(ninkasi, name, schwellen(name)[4]);
  const werte = (tags) => ({
    kritchance: modifiziert(spiel, ninkasi, "kritchance", 0, { tags }),
    kritfaktor: modifiziert(spiel, ninkasi, "kritfaktor", spiel.daten.regeln.kampf.kritfaktor, { tags }),
    dauer: modifiziert(spiel, ninkasi, "zustandsdauer_bei_krit", 1000, { tags }),
  });
  const koerperlich = werte(["nahkampf", "fernkampf", "wurf"]);
  voll(lehrling);
  assert.equal(werte(["magie"]).kritchance, 10, "Lehrling: +10 Kritchance für Zauber");
  voll(geselle);
  assert.equal(werte(["magie"]).kritfaktor, 200, "Geselle: Kritfaktor x1,5 → x2,0");
  voll(meister);
  assert.equal(werte(["magie"]).dauer, 2000, "Meister: Zustände eines kritischen Zaubers doppelt so lang");
  assert.deepEqual(werte(["nahkampf", "fernkampf", "wurf"]), koerperlich, "körperliche Angriffe bleiben der Präzision");
  assert.equal(werte(["psi"]).kritchance, 0, "Psi bleibt der Schärfe");

  // göttlich: ein kritischer Zauber gibt mit 10 % je Stufe die bezahlten MP zurück, einmal je Wirken
  const KRIT = 1000000000;
  const kampf = miniSpiel(["#######", "#.....#", "#######"], {
    skills: spiel.daten.skills, effekte: { ...spiel.daten.effekte, blitzschlag: { schritte: [{ baustein: "trefferwurf", genauigkeit: 1000, kritchance: KRIT, effekt: "blitz_treffer" }] }, blitz_treffer: { schritte: [{ baustein: "schaden", art: "magie", menge: 1 }] } },
    faehigkeiten: { blitz: { text: "f.blitz", tags: ["magie"], verbrauch: { mp: 20 }, ziel: { art: "wesen", reichweite: 5 }, wirkung: "blitzschlag" } },
  });
  const hexe = wesen(kampf, 1, 1, "ninkasi", 100, { werte: werteAusDaten({ lp: { grundwert: 100 }, mp: { grundwert: 100 } }), faehigkeiten: ["blitz"], inventar: [] });
  const pfahl = wesen(kampf, 3, 1, "feinde", 1000000000);
  const zaubern = () => {
    hexe.werte.mp.aktuell = 100;
    befehlAusfuehren(kampf, hexe, { art: "faehigkeit", faehigkeit: "blitz", ziel: { id: pfahl.id } });
    vorgangAbschliessen(kampf);
    return hexe.werte.mp.aktuell;
  };
  assert.equal(zaubern(), 80, "ohne göttlich keine Erstattung");
  hexe.skills = { [goettlich]: { lernpunkte: schwellen(goettlich)[4], rest: 0 } };
  const ergebnisse = Array.from({ length: 1000 }, zaubern);
  assert.ok(ergebnisse.every((mp) => mp === 80 || mp === 100), "ganz oder gar nicht");
  const erstattet = ergebnisse.filter((mp) => mp === 100).length;
  assert.ok(erstattet > 440 && erstattet < 560, `Stufe 5: jeder zweite Krit, gemessen ${erstattet} von 1000`);
  kampf.daten.effekte.blitzschlag.schritte[0].kritchance = 0;
  assert.ok(Array.from({ length: 50 }, zaubern).every((mp) => mp === 80), "ohne Krit keine Erstattung");
});

test("Grundgerüst Zerstörung: vier Tiers an Magie allgemein, billiger, stärker, länger, göttlich weiter und größer", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "zerstoerung");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  assert.deepEqual(skillVon(spiel, lehrling).voraussetzungen, [{ skill: "magie_allgemein_lehrling", stufe: 3 }], "gestaffelt an Magie allgemein");
  assert.deepEqual(skillVon(spiel, meister).voraussetzungen, [{ skill: "magie_allgemein_geselle", stufe: 3 }]);
  const schwellen = (name) => schwellenVon(spiel, skillVon(spiel, name));
  const voll = (name) => stufeSetzen(ninkasi, name, schwellen(name)[4]);
  const zauber = spiel.daten.faehigkeiten.testfaehigkeit;
  assert.ok(zauber.tags.includes("zerstoerung"), "der Probezauber gehört zur Zerstörung");
  const zerstoerung = { tags: ["magie", "zerstoerung"] };
  const schaden = (umstaende) => modifiziert(spiel, ninkasi, "schaden", 1000, umstaende);
  const dauer = (umstaende) => modifiziert(spiel, ninkasi, "zustandsdauer_wirken", 1000, umstaende);
  const vorher = { mp: verbrauchVon(spiel, ninkasi, zauber).mp, schaden: schaden(zerstoerung), dauer: dauer(zerstoerung), magie: schaden({ tags: ["magie"] }) };

  voll(lehrling);
  assert.equal(verbrauchVon(spiel, ninkasi, zauber).mp, Math.round(vorher.mp * 0.75), "Lehrling: ein Viertel weniger MP");
  voll("magie_allgemein_geselle");
  assert.equal(verbrauchVon(spiel, ninkasi, zauber).mp, Math.round(vorher.mp * 0.75 * 0.75), "mit Magie allgemein (Geselle) multipliziert");
  voll(geselle);
  assert.equal(schaden(zerstoerung), Math.round(vorher.schaden * 1.25), "Geselle: Schaden mal 1,25");
  assert.equal(schaden({ tags: ["magie"] }), vorher.magie, "andere Zauber bleiben");
  voll(meister);
  assert.equal(dauer(zerstoerung), vorher.dauer * 2, "Meister: Zustände des Zaubers doppelt so lang");

  // göttlich: Reichweite +1 je Stufe, Radius +1 ab Stufe 3 und 5
  const ziel = () => zielartVon(spiel, ninkasi, zauber);
  const grund = { reichweite: zauber.ziel.reichweite, radius: zauber.ziel.muster.radius };
  const nachStufe = (stufe) => { stufeSetzen(ninkasi, goettlich, schwellen(goettlich)[stufe - 1]); return { reichweite: ziel().reichweite, radius: ziel().muster.radius }; };
  assert.deepEqual(nachStufe(1), { reichweite: grund.reichweite + 1, radius: grund.radius }, "Stufe 1: nur weiter");
  assert.deepEqual(nachStufe(3), { reichweite: grund.reichweite + 3, radius: grund.radius + 1 });
  assert.deepEqual(nachStufe(5), { reichweite: grund.reichweite + 5, radius: grund.radius + 2 }, "Stufe 5: Radius 1 → 3");
  const stich = spiel.daten.faehigkeiten.gedankenstich;
  assert.equal(zielartVon(spiel, ninkasi, stich).reichweite, stich.ziel.reichweite, "andere Fähigkeiten reichen nicht weiter");
});

test("Grundgerüst Alchemie: vier Tiers an Magie allgemein, Gebrautes stärker und länger, Absicht und Fläche, göttlich verschont", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "alchemie");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  assert.deepEqual(skillVon(spiel, lehrling).voraussetzungen, [{ skill: "magie_allgemein_lehrling", stufe: 3 }], "gestaffelt an Magie allgemein");
  assert.deepEqual(skillVon(spiel, meister).voraussetzungen, [{ skill: "magie_allgemein_geselle", stufe: 3 }]);
  const aufStufe = (name, stufe) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[stufe - 1]);
  const wert = (ziel, basis, tags = []) => modifiziert(spiel, ninkasi, ziel, basis, { tags });
  const { absicht } = spiel.daten.regeln.brauen.absud;
  const radius = spiel.daten.effekte.absud_zerspringt.schritte[0].muster.radius;
  const alle = () => ({ sud: wert("trinken.wirkung", 100), staerke: wert("absudstaerke", 100), dauer: wert("zustandsdauer_wirken", 1000, ["absud"]), zusatz: wert("brauen.zusatzdauer", 100), absicht: wert("brauen.absicht", absicht.grund), radius: wert("radius", radius, ["gebrautes"]), verschonung: wert("absudverschonung", 0) });
  const vorher = alle();

  aufStufe(lehrling, 5);
  assert.deepEqual(alle(), { ...vorher, sud: 150, staerke: 150 }, "Lehrling: nur stärker");
  aufStufe(geselle, 5);
  assert.deepEqual(alle(), { ...vorher, sud: 150, staerke: 150, dauer: 1500, zusatz: 150 }, "Geselle: dazu länger");
  assert.equal(wert("zustandsdauer_wirken", 1000, ["magie"]), 1000, "Zauber bleiben");
  aufStufe(meister, 1);
  assert.deepEqual([alle().absicht, alle().radius], [absicht.grund + 5, radius], "Meister 1: nur die Absicht");
  aufStufe(meister, 3);
  assert.equal(alle().radius, radius + 1, "ab Stufe 3 die Fläche");
  aufStufe(meister, 5);
  assert.deepEqual([alle().absicht, alle().radius], [absicht.hoechstens, radius + 1], "Stufe 5: die Obergrenze der Absicht, kein zweites Feld");
  aufStufe(goettlich, 1);
  assert.equal(alle().verschonung, 20);
  aufStufe(goettlich, 5);
  assert.equal(alle().verschonung, 100, "voll verschont die Wolke immer");
});

test("Grundgerüst Schärfe: vier Tiers an Psi allgemein, Krits der Psi häufiger und härter, Gedankenbrecher, göttlich erstattet die PP", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "schaerfe");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  assert.deepEqual(skillVon(spiel, lehrling).voraussetzungen, [{ skill: "psi_allgemein_lehrling", stufe: 3 }], "gestaffelt an Psi allgemein");
  assert.deepEqual(skillVon(spiel, meister).voraussetzungen, [{ skill: "psi_allgemein_geselle", stufe: 3 }]);
  const schwellen = (name) => schwellenVon(spiel, skillVon(spiel, name));
  const voll = (name) => stufeSetzen(ninkasi, name, schwellen(name)[4]);
  const werte = (tags) => ({
    kritchance: modifiziert(spiel, ninkasi, "kritchance", 0, { tags }),
    kritfaktor: modifiziert(spiel, ninkasi, "kritfaktor", spiel.daten.regeln.kampf.kritfaktor, { tags }),
    widerstand: modifiziert(spiel, ninkasi, "widerstand_bei_krit", 100, { tags }),
  });
  const magie = werte(["magie"]);
  voll(lehrling);
  assert.equal(werte(["psi"]).kritchance, 10, "Lehrling: +10 Kritchance für Psi");
  voll(geselle);
  assert.equal(werte(["psi"]).kritfaktor, 200, "Geselle: Kritfaktor x1,5 → x2,0");
  voll(meister);
  assert.equal(werte(["psi"]).widerstand, 50, "Meister: ein Krit übergeht den halben Psi-Widerstand");
  assert.deepEqual(werte(["magie"]), magie, "Zauber bleiben dem Fokus");

  // Gedankenbrecher und Erstattung an einer Psi-Fähigkeit, die immer trifft und auf Wunsch immer krittet
  const KRIT = 1000000000;
  const kampf = miniSpiel(["#######", "#.....#", "#######"], {
    skills: spiel.daten.skills,
    effekte: { ...spiel.daten.effekte, stich: { schritte: [{ baustein: "trefferwurf", genauigkeit: 1000, gegen: "willenskraft", kritchance: KRIT, effekt: "stich_treffer" }] }, stich_treffer: { schritte: [{ baustein: "schaden", art: "psi", menge: 20 }] } },
    faehigkeiten: { stich: { text: "f.stich", tags: ["psi"], verbrauch: { pp: 20 }, ziel: { art: "wesen", reichweite: 5 }, wirkung: "stich" } },
    regeln: { kampf: { kritfaktor: 100 } },
  });
  const seherin = wesen(kampf, 1, 1, "ninkasi", 100, { werte: werteAusDaten({ lp: { grundwert: 100 }, pp: { grundwert: 100 } }), faehigkeiten: ["stich"], inventar: [] });
  const pfahl = wesen(kampf, 3, 1, "feinde", 1000000000, { widerstaende: { psi: 100 } });
  const stechen = () => {
    seherin.werte.pp.aktuell = 100;
    const vorher = pfahl.werte.lp.aktuell;
    befehlAusfuehren(kampf, seherin, { art: "faehigkeit", faehigkeit: "stich", ziel: { id: pfahl.id } });
    vorgangAbschliessen(kampf);
    return { schaden: vorher - pfahl.werte.lp.aktuell, pp: seherin.werte.pp.aktuell };
  };
  assert.equal(stechen().schaden, 10, "Widerstand 100 halbiert");
  seherin.skills = { [meister]: { lernpunkte: schwellen(meister)[4], rest: 0 } };
  assert.equal(stechen().schaden, 13, "Gedankenbrecher: beim Krit zählt nur Widerstand 50, 20 x 100/150");
  kampf.daten.effekte.stich.schritte[0].kritchance = 0;
  assert.equal(stechen().schaden, 10, "ohne Krit der volle Widerstand");
  pfahl.widerstaende = { psi: -50 };
  kampf.daten.effekte.stich.schritte[0].kritchance = KRIT;
  assert.equal(stechen().schaden, 27, "eine Verwundbarkeit bleibt, 20 x 200/150");

  // göttlich: eine kritische Psi-Fähigkeit gibt mit 10 % je Stufe die bezahlten PP zurück, einmal je Wirken
  pfahl.widerstaende = {};
  seherin.skills = {};
  assert.equal(stechen().pp, 80, "ohne göttlich keine Erstattung");
  seherin.skills = { [goettlich]: { lernpunkte: schwellen(goettlich)[4], rest: 0 } };
  const ergebnisse = Array.from({ length: 1000 }, () => stechen().pp);
  assert.ok(ergebnisse.every((pp) => pp === 80 || pp === 100), "ganz oder gar nicht");
  const erstattet = ergebnisse.filter((pp) => pp === 100).length;
  assert.ok(erstattet > 440 && erstattet < 560, `Stufe 5: jeder zweite Krit, gemessen ${erstattet} von 1000`);
  kampf.daten.effekte.stich.schritte[0].kritchance = 0;
  assert.ok(Array.from({ length: 50 }, () => stechen().pp).every((pp) => pp === 80), "ohne Krit keine Erstattung");
});

test("Probeinhalt Gedankenstich: würfelt gegen die Willenskraft des Ziels", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const wurf = spiel.daten.effekte[spiel.daten.faehigkeiten.gedankenstich.wirkung].schritte[0];
  assert.equal(wurf.baustein, "trefferwurf");
  assert.equal(wurf.gegen, "willenskraft");
  const quelle = spielerin(spiel.zustand);
  const chance = (willenskraft) => {
    const ziel = { id: 999999, kampfwerte: { willenskraft } };
    return anteilInProzent(...Object.values(trefferanteil(spiel, { quelle, ziel, genauigkeit: wurf.genauigkeit, gegen: "willenskraft", tags: ["psi"] })));
  };
  assert.ok(chance(0) > chance(40) && chance(40) > 0, `mehr Willenskraft, seltener getroffen: ${chance(0)} gegen ${chance(40)} %`);
});

test("Grundgerüst Magie allgemein: vier Tiers, Verpatzen erst 5 ‰ später, ein Viertel weniger MP, halbe Abklingzeit, göttlich zahlt mit dem Pegel", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "magie_allgemein");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  const voll = (name) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  const verschiebung = skillVon(spiel, lehrling).jeStufe[0].betrag * 5;
  const verpatzt = spiel.daten.risiken.magie.find((ausgang) => ausgang.name === "verpatzt");
  const magie = { tags: ["magie"] };
  const chance = (pegel, umstaende = magie) => risikochance(spiel, ninkasi, verpatzt, pegel, umstaende);
  const vorher = [chance(1000), chance(3200)];
  voll(lehrling);
  assert.equal(verschiebung, 500);
  assert.equal(chance(1000 + verschiebung), vorher[0], "Lehrling: die Kurve rückt um 5 ‰ nach rechts");
  assert.equal(chance(3200 + verschiebung), vorher[1]);
  assert.ok(chance(3200) < vorher[1], "bei 32 ‰ seltener verpatzt");
  assert.equal(chance(1000, {}), vorher[0], "nur Zauber mit dem Tag magie");
  const zauber = { tags: ["magie"], verbrauch: { mp: 20 }, abklingzeit: 300 };
  voll(geselle);
  assert.deepEqual(verbrauchVon(spiel, ninkasi, zauber), { mp: 15 }, "Geselle: ein Viertel weniger MP");
  assert.deepEqual(verbrauchVon(spiel, ninkasi, { ...zauber, tags: ["psi"] }), { mp: 20 }, "Psi bleibt Psi allgemein");
  voll(meister);
  assert.equal(modifiziert(spiel, ninkasi, "abklingzeit", 300, magie), 150, "Meister: halbe Abklingzeit");

  // göttlich: fehlende MP deckt der Pegel, Stufe 1 bis 20 % der Kosten, Stufe 5 den ganzen Zauber
  const kurs = spiel.daten.regeln.faehigkeiten.pegelJeMp;
  ninkasi.werte.mp.aktuell = 12;
  ninkasi.werte.pegel.aktuell = 2000;
  assert.equal(bezahlungVon(spiel, ninkasi, zauber), null, "ohne göttlich reichen 12 MP nicht für 15");
  stufeSetzen(ninkasi, goettlich, schwellenVon(spiel, skillVon(spiel, goettlich))[0]);
  assert.deepEqual(bezahlungVon(spiel, ninkasi, zauber), { mp: 12, pegel: 3 * kurs }, "Stufe 1: 3 von 15 MP aus dem Pegel");
  ninkasi.werte.mp.aktuell = 11;
  assert.equal(bezahlungVon(spiel, ninkasi, zauber), null, "4 fehlende MP sind mehr als 20 %");
  voll(goettlich);
  ninkasi.werte.mp.aktuell = 0;
  assert.deepEqual(bezahlungVon(spiel, ninkasi, zauber), { mp: 0, pegel: 15 * kurs }, "Stufe 5: der ganze Zauber");
  ninkasi.werte.pegel.aktuell = 15 * kurs - 1;
  assert.equal(bezahlungVon(spiel, ninkasi, zauber), null, "der Pegel muss reichen");
  assert.equal(bezahlungVon(spiel, ninkasi, { ...zauber, tags: ["psi"] }), null, "nur für Zauber");
});

test("Grundgerüst Meditation: vier Tiers, doppelt so starke Sammlung, doppelt so lange Klarheit, der Kampf endet in der halben Zeit, halbe Abklingzeit", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  ninkasi.ausgeruestet = [];
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "meditation");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  const voll = (name) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  const { jePromille, hoechstens } = spiel.daten.effekte.meditieren.schritte[0];
  const abklingzeit = spiel.daten.faehigkeiten.meditieren.abklingzeit;
  const klarheit = spiel.daten.zustaende.klarheit.dauer;
  const nachwirkung = spiel.daten.regeln.kampf.nachwirkung;
  assert.equal(faehigkeitenVon(spiel, ninkasi).includes("meditieren"), false, "ohne das Set keine Technik");
  stufeSetzen(ninkasi, lehrling, schwellenVon(spiel, skillVon(spiel, lehrling))[0]);
  assert.equal(faehigkeitenVon(spiel, ninkasi).includes("meditieren"), true, "Lehrling 1 erschließt sie");
  const grund = (hoechstens * jePromille) / 100;
  voll(lehrling);
  assert.equal(modifiziert(spiel, ninkasi, "sammlungsstaerke", grund), 2 * grund, "Lehrling: doppelt so starke Sammlung");
  voll(geselle);
  assert.equal(modifiziert(spiel, ninkasi, "dauer.zustand", klarheit, { tags: ["klarheit"] }), 2 * klarheit, "Geselle: Klarheit doppelt so lang");
  voll(meister);
  assert.equal(modifiziert(spiel, ninkasi, "nachwirkung", nachwirkung), nachwirkung / 2, "Meister: der Kampf endet in der halben Zeit");
  voll(goettlich);
  assert.equal(modifiziert(spiel, ninkasi, "abklingzeit", abklingzeit, { tags: ["meditieren"] }), abklingzeit / 2, "göttlich: zweimal so oft");
  assert.equal(modifiziert(spiel, ninkasi, "abklingzeit", 300, { tags: ["magie"] }), 300, "Zauber klingen nicht schneller ab");
});

test("Grundgerüst Psi allgemein: vier Tiers, halb so viele Fehlschläge, ein Viertel weniger PP, Fehlschlag zurückerstattet, göttlich zahlt mit dem Pegel", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "psi_allgemein");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  const voll = (name) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  const psi = { tags: ["psi"] };
  const fehlschlag = spiel.daten.risiken.psi.find((ausgang) => ausgang.name === "fehlschlag");
  const chance = (pegel, umstaende = psi) => risikochance(spiel, ninkasi, fehlschlag, pegel, umstaende);
  const vorher = [chance(0), chance(3200)];
  voll(lehrling);
  assert.deepEqual([chance(0), chance(3200)], vorher.map((wert) => wert / 2), "Lehrling: halb so viele Fehlschläge, nüchtern wie im Vollrausch");
  assert.equal(chance(0, { tags: ["magie"] }), vorher[0], "nur Psi");
  const gedanke = { tags: ["psi"], verbrauch: { pp: 20 } };
  voll(geselle);
  assert.deepEqual(verbrauchVon(spiel, ninkasi, gedanke), { pp: 15 }, "Geselle: ein Viertel weniger PP");
  const erstattung = () => modifiziert(spiel, ninkasi, "risikoerstattung.fehlschlag", 0, psi);
  stufeSetzen(ninkasi, meister, schwellenVon(spiel, skillVon(spiel, meister))[0]);
  assert.equal(erstattung(), 20, "Meister Stufe 1: ein Fünftel zurück");
  voll(meister);
  assert.equal(erstattung(), 100, "Stufe 5: ein Fehlschlag kostet keine PP");

  // göttlich: fehlende PP deckt der Pegel, Stufe 1 bis 20 % der Kosten, Stufe 5 die ganze Fähigkeit
  const kurs = spiel.daten.regeln.faehigkeiten.pegelJePp;
  ninkasi.werte.pp.aktuell = 12;
  ninkasi.werte.pegel.aktuell = 2000;
  assert.equal(bezahlungVon(spiel, ninkasi, gedanke), null, "ohne göttlich reichen 12 PP nicht für 15");
  stufeSetzen(ninkasi, goettlich, schwellenVon(spiel, skillVon(spiel, goettlich))[0]);
  assert.deepEqual(bezahlungVon(spiel, ninkasi, gedanke), { pp: 12, pegel: 3 * kurs }, "Stufe 1: 3 von 15 PP aus dem Pegel");
  voll(goettlich);
  ninkasi.werte.pp.aktuell = 0;
  assert.deepEqual(bezahlungVon(spiel, ninkasi, gedanke), { pp: 0, pegel: 15 * kurs }, "Stufe 5: die ganze Fähigkeit");
  assert.equal(bezahlungVon(spiel, ninkasi, { tags: ["magie"], verbrauch: { pp: 15 } }), null, "nur für Psi");
});

test("Grundgerüst Selbstbeherrschung: vier Tiers, halber Rückschlag, Rückschlag erst 5 ‰ später, halber Kontrollverlust, göttlich trifft das Ziel", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "selbstbeherrschung");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  assert.deepEqual(skillVon(spiel, lehrling).voraussetzungen, [{ skill: "psi_allgemein_lehrling", stufe: 3 }], "hängt gestaffelt an Psi allgemein");
  assert.deepEqual(skillVon(spiel, meister).voraussetzungen, [{ skill: "psi_allgemein_geselle", stufe: 3 }], "Meister über den Gesellen des Grundsets");
  const voll = (name) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  const psi = { tags: ["psi"] };
  const staerke = (ausgang, umstaende = psi) => modifiziert(spiel, ninkasi, `risikostaerke.${ausgang}`, 100, umstaende);
  voll(lehrling);
  assert.equal(staerke("rueckschlag"), 50, "Lehrling: der Rückschlag halb so stark");
  assert.equal(staerke("rueckschlag", { tags: ["magie"] }), 100, "nur Psi");
  const rueckschlag = spiel.daten.risiken.psi.find((ausgang) => ausgang.name === "rueckschlag");
  const chance = (pegel) => risikochance(spiel, ninkasi, rueckschlag, pegel, psi);
  const vorher = [chance(2200), chance(3200)];
  voll(geselle);
  const verschiebung = skillVon(spiel, geselle).jeStufe[0].betrag * 5;
  assert.equal(verschiebung, 500);
  assert.equal(chance(2200 + verschiebung), vorher[0], "Geselle: der Rückschlag rückt um 5 ‰ nach rechts");
  assert.ok(chance(3200) < vorher[1], "bei 32 ‰ seltener");
  assert.equal(staerke("kontrollverlust"), 100, "der Kontrollverlust bleibt dem Meister");
  voll(meister);
  assert.equal(staerke("kontrollverlust"), 50, "Meister: der Kontrollverlust halb so stark");
  const umlenkung = () => modifiziert(spiel, ninkasi, "risikoumlenkung.rueckschlag", 0, psi);
  assert.equal(umlenkung(), 0);
  stufeSetzen(ninkasi, goettlich, schwellenVon(spiel, skillVon(spiel, goettlich))[0]);
  assert.equal(umlenkung(), 20, "göttlich Stufe 1: jeder fünfte Rückschlag trifft das Ziel");
  voll(goettlich);
  assert.equal(umlenkung(), 100, "Stufe 5: jeder");
  assert.equal(spiel.daten.effekte[rueckschlag.effekt].schritte.every((schritt) => schritt.mitStaerke), true, "der Rückschlag skaliert mit der Stärke");
});

test("Grundgerüst Abschirmen: vier Tiers, halber Glimmer, Jägerin doppelt so spät und ferner, dann ohne Spur, göttlich senkt der Sieg den Glimmer", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "abschirmen");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  assert.deepEqual(skillVon(spiel, lehrling).voraussetzungen, [{ skill: "psi_allgemein_lehrling", stufe: 3 }], "hängt gestaffelt an Psi allgemein");
  assert.deepEqual(skillVon(spiel, meister).voraussetzungen, [{ skill: "psi_allgemein_geselle", stufe: 3 }], "Meister über den Gesellen des Grundsets");
  const voll = (name) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  const regeln = spiel.daten.regeln.glimmer;
  const vorher = glimmerZuwachs(spiel, ninkasi, 20);
  voll(lehrling);
  assert.equal(glimmerZuwachs(spiel, ninkasi, 20), vorher / 2, "Lehrling: der Glimmer wächst halb so schnell");
  const [, bis] = regeln.eintreffen;
  voll(geselle);
  assert.equal(modifiziert(spiel, ninkasi, "jaegerinEintreffen", bis), 2 * bis, "Geselle: die Jägerin kommt doppelt so spät");
  assert.equal(modifiziert(spiel, ninkasi, "jaegerinAbstand", regeln.abstand), regeln.abstand + 10, "und erscheint 10 Schritte ferner");
  const ohneSpur = () => modifiziert(spiel, ninkasi, "jaegerinOhneSpur", 0);
  assert.equal(ohneSpur(), 0);
  stufeSetzen(ninkasi, meister, schwellenVon(spiel, skillVon(spiel, meister))[0]);
  assert.equal(ohneSpur(), 20, "Meister Stufe 1: jede fünfte Jägerin kennt Ninkasis Ort nicht");
  voll(meister);
  assert.equal(ohneSpur(), 100, "Stufe 5: keine");
  voll(goettlich);
  assert.equal(modifiziert(spiel, ninkasi, "glimmerBeimSieg", 0), 50, "göttlich: der Sieg über eine Jägerin halbiert den Glimmer");
});

test("Grundgerüst Bierbauch: vier Tiers lenken die Hälfte des Schadens auf den Pegel, halbieren die Kosten und schließen Krits ein", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "bierbauch");
  assert.equal(tiers.length, 4);
  const grundkosten = spiel.daten.regeln.kampf.pegelJeSchaden;
  assert.deepEqual([bierbauchAnteil(spiel, ninkasi), pegelJeSchaden(spiel, ninkasi)], [0, grundkosten], "ohne Skill wirkt er nicht");
  const summe = (ziel) => tiers.flatMap((name) => skillVon(spiel, name).jeStufe).filter((modifikator) => modifikator.ziel === ziel)
    .reduce((bisher, modifikator) => bisher + modifikator.betrag * 5, 0);
  const [lehrling, geselle] = tiers;
  for (const name of [lehrling, geselle]) stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  assert.equal(bierbauchAnteil(spiel, ninkasi), summe("schadenAufPegel"));
  assert.equal(bierbauchAnteil(spiel, ninkasi), 50, "Lehrling und Geselle: die Hälfte");
  assert.equal(bierbauchAnteil(spiel, ninkasi, {}, true), 0, "Krits gehen ohne göttlich ganz auf die LP");
  for (const name of tiers) stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  assert.equal(pegelJeSchaden(spiel, ninkasi), Math.round((grundkosten * (100 + summe("pegelJeSchaden"))) / 100));
  assert.equal(pegelJeSchaden(spiel, ninkasi), grundkosten / 2, "Meister halbiert die Kosten");
  assert.equal(bierbauchAnteil(spiel, ninkasi, {}, true), (50 * summe("schadenAufPegelKrit")) / 100);
  assert.equal(bierbauchAnteil(spiel, ninkasi, {}, true), bierbauchAnteil(spiel, ninkasi), "göttlich: Krits wie jeder Treffer");
});

test("Grundgerüst Rauschkraft: vier Tiers machen Nahkampf im Rausch härter, stoßen zurück, kürzen Betäubung und betäuben beim Aufprall", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "rauschkraft");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  const voll = (name) => schwellenVon(spiel, skillVon(spiel, name))[4];
  const nahkampfschaden = (pegel, tags = ["nahkampf"]) => {
    ninkasi.werte.pegel.aktuell = pegel;
    return modifiziert(spiel, ninkasi, "schaden", 1000, { tags });
  };
  stufeSetzen(ninkasi, lehrling, voll(lehrling));
  assert.deepEqual([399, 400, 800, 1200, 2000, 6000].map((pegel) => nahkampfschaden(pegel)), [1000, 1100, 1210, 1331, 1464, 1464], "Lehrling: +10 % je Schwelle");
  assert.equal(nahkampfschaden(2000, ["fernkampf"]), 1000, "nur im Nahkampf");

  // Meister: im hohen Rausch hält eine Betäubung halb so lang
  stufeSetzen(ninkasi, meister, voll(meister));
  const betaeubung = (pegel) => {
    ninkasi.werte.pegel.aktuell = pegel;
    return modifiziert(spiel, ninkasi, "dauer.zustand", 100, { tags: spiel.daten.zustaende.betaeubt.tags });
  };
  assert.deepEqual([betaeubung(1199), betaeubung(1200)], [100, 50]);

  // Geselle und göttlich: Rückstoß gegen die Wand, beim Aufprall betäubt
  const kampf = miniSpiel(["#####", "#...#", "#####"], {
    skills: spiel.daten.skills, zustaende: spiel.daten.zustaende,
    effekte: { ...spiel.daten.effekte, schlag: { schritte: [{ baustein: "schaden", art: "stumpf", menge: 1 }] } },
  });
  const brauserkerin = wesen(kampf, 2, 1, "ninkasi", 100, {
    werte: werteAusDaten({ lp: { grundwert: 100 }, pegel: { grundwert: 0 } }),
    angriffe: [{ name: "hammer", genauigkeit: 1000, effekt: "schlag", tags: ["nahkampf"] }],
  });
  const pfahl = wesen(kampf, 3, 1, "feinde", 100000);
  const zuschlagen = (pegel) => {
    brauserkerin.werte.pegel.aktuell = pegel;
    delete pfahl.zustaende;
    delete pfahl.kontrolle;
    versetzen(kampf, pfahl, { x: 1, y: 1 });
    versetzen(kampf, brauserkerin, { x: 2, y: 1 });
    versetzen(kampf, pfahl, { x: 3, y: 1 });
    const lp = pfahl.werte.lp.aktuell;
    nahkampf(kampf, brauserkerin, pfahl);
    vorgangAbschliessen(kampf);
    return { aufprall: lp - pfahl.werte.lp.aktuell > 1, betaeubt: Boolean(pfahl.zustaende?.some((instanz) => instanz.name === "betaeubt")) };
  };
  const zaehlen = (pegel) => {
    const anzahl = { aufprall: 0, betaeubt: 0 };
    for (let i = 0; i < 1000; i++) {
      const ergebnis = zuschlagen(pegel);
      anzahl.aufprall += ergebnis.aufprall;
      anzahl.betaeubt += ergebnis.betaeubt;
    }
    return anzahl;
  };
  brauserkerin.skills = { [geselle]: { lernpunkte: voll(geselle), rest: 0 } };
  assert.deepEqual(zaehlen(399), { aufprall: 0, betaeubt: 0 }, "nüchtern kein Rückstoß");
  const rueckstoss = zaehlen(600);
  assert.ok(rueckstoss.aufprall > 200 && rueckstoss.aufprall < 300, `Geselle 5: jeder vierte Treffer stößt, gemessen ${rueckstoss.aufprall} von 1000`);
  assert.equal(rueckstoss.betaeubt, 0, "ohne göttlich betäubt der Aufprall nicht");
  brauserkerin.skills[goettlich] = { lernpunkte: voll(goettlich), rest: 0 };
  const mitGoettlich = zaehlen(1200);
  assert.ok(mitGoettlich.aufprall > 200 && mitGoettlich.aufprall < 300, `ab 12 ‰ ebenso oft, gemessen ${mitGoettlich.aufprall}`);
  const anteil = (mitGoettlich.betaeubt * 100) / mitGoettlich.aufprall;
  assert.ok(anteil > 65 && anteil < 85, `göttlich 5: drei von vier Aufprallen betäuben, gemessen ${Math.round(anteil)} %`);
});

test("Grundgerüst Kampfrausch: kein Abbau im Kampf, Treffer heben den Pegel ab 2 ‰, göttlich auch nüchtern und löscht so den Durst", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "kampfrausch");
  assert.equal(tiers.length, 4);
  const [lehrling, geselle, meister, goettlich] = tiers;
  const gegner = wesen(spiel, ninkasi.position.x + 1, ninkasi.position.y, "feinde", 50);
  const treffer = (quelle, ziel) => hakenAusloesen(spiel, "nach_treffer", { quelleId: quelle.id, urheberId: quelle.id, zielId: ziel.id, tags: [] });
  const beiPegel = (pegel, seite) => {
    ninkasi.werte.pegel.aktuell = pegel;
    return gewinnJeTreffer(spiel, ninkasi, "pegel", undefined, false, seite);
  };
  const abbau = spiel.daten.wesen.ninkasi.stoffwechsel.abbauHundertstel;
  ninkasi.kampfZuletzt = spiel.zustand.zeit;
  assert.equal(modifiziert(spiel, ninkasi, "abbau.pegel", abbau), abbau);
  assert.equal(beiPegel(600, "ausgeteilt") + beiPegel(600, "erlitten"), 0, "ohne Skill kein Gewinn");

  stufeSetzen(ninkasi, lehrling, schwellenVon(spiel, skillVon(spiel, lehrling))[4]);
  assert.equal(modifiziert(spiel, ninkasi, "abbau.pegel", abbau), 0, "Lehrling: im Kampf kein Abbau");
  ninkasi.kampfZuletzt = undefined;
  assert.equal(modifiziert(spiel, ninkasi, "abbau.pegel", abbau), abbau, "außerhalb des Kampfes wie sonst");

  stufeSetzen(ninkasi, geselle, schwellenVon(spiel, skillVon(spiel, geselle))[4]);
  const jeNormschlag = skillVon(spiel, geselle).jeStufe[0].betrag * 5;
  assert.equal(jeNormschlag, 2000, "Geselle: 0,2 ‰ je Normschlag");
  assert.equal(beiPegel(600, "ausgeteilt"), jeNormschlag);
  assert.equal(beiPegel(600, "erlitten"), 0, "erlitten erst mit dem Meister");
  assert.equal(beiPegel(199, "ausgeteilt"), 0, "nüchtern nichts");

  stufeSetzen(ninkasi, meister, schwellenVon(spiel, skillVon(spiel, meister))[4]);
  assert.equal(beiPegel(600, "erlitten"), jeNormschlag, "Meister: erlittene ebenso");
  ninkasi.werte.pegel.aktuell = 600;
  treffer(ninkasi, gegner);
  treffer(gegner, ninkasi);
  assert.equal(ninkasi.werte.pegel.aktuell, 600 + (2 * jeNormschlag) / 100);

  ninkasi.werte.durst.aktuell = 2000;
  ninkasi.werte.pegel.aktuell = 0;
  treffer(ninkasi, gegner);
  assert.equal(ninkasi.werte.pegel.aktuell, 0, "ohne göttlich nüchtern kein Pegel");
  assert.equal(ninkasi.werte.durst.aktuell, 2000);
  stufeSetzen(ninkasi, goettlich, schwellenVon(spiel, skillVon(spiel, goettlich))[4]);
  assert.equal(beiPegel(0, "ausgeteilt"), jeNormschlag, "göttlich: der Gewinn beginnt bei 0 ‰");
  treffer(ninkasi, gegner);
  assert.equal(ninkasi.werte.pegel.aktuell, jeNormschlag / 100);
  assert.equal(ninkasi.werte.durst.aktuell, 0, "der Treffer löscht den Durst");
});

test("Grundgerüst PP-Regeneration: PP kommen bei immer niedrigerem Pegel zurück, schneller und im Kampf ein Vielfaches", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "pp_regeneration");
  assert.equal(tiers.length, 4);
  const [lehrling, geselle, meister, goettlich] = tiers;
  const summe = (name) => skillVon(spiel, name).jeStufe[0].betrag * 5;
  const lernen = (name) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  const beiPegel = (pegel) => {
    ninkasi.werte.pegel.aktuell = pegel;
    return rateBeimPegel(spiel, ninkasi, "pp");
  };
  const pegelstufen = [0, 200, 400, 600, 800, 1200, 1600, 2000];
  const schwelle = ninkasi.stoffwechsel.regeneration.pp.find(([, rate]) => rate === 0)[0];
  const vorher = pegelstufen.map(beiPegel);
  const verschoben = (verschiebung) => pegelstufen.map((pegel) => beiPegel(pegel - verschiebung));
  const nachLehrling = verschoben(summe(lehrling)), nachMeister = verschoben(summe(lehrling) + summe(meister));

  lernen(lehrling);
  assert.deepEqual(pegelstufen.map(beiPegel), nachLehrling, "Lehrling: jeder Pegel wirkt wie ein höherer");
  assert.ok(nachLehrling.every((rate, i) => rate > vorher[i]), "bei jedem dieser Pegel ein Gewinn, auch nüchtern");
  assert.ok(beiPegel(schwelle - 1) > 0, "unter der alten Schwelle kommen PP zurück");
  assert.equal(beiPegel(schwelle + summe(lehrling)), 0, "die neue Schwelle");

  lernen(geselle);
  const anteil = 100 + summe(geselle);
  assert.equal(anteil, 150, "Geselle: anderthalbfach");
  assert.equal(beiPegel(schwelle), Math.round((nachLehrling[pegelstufen.indexOf(schwelle)] * anteil) / 100));
  assert.equal(beiPegel(0), nachLehrling[0], "der Schwund bleibt gleich");

  lernen(meister);
  assert.ok(beiPegel(400) >= 0, "Meister: beschwipst schwinden sie nicht mehr");
  assert.equal(beiPegel(0), nachMeister[0]);
  assert.equal(beiPegel(schwelle), Math.round((nachMeister[pegelstufen.indexOf(schwelle)] * anteil) / 100));

  assert.equal(modifiziert(spiel, ninkasi, "imKampf.pp", 100), 100, "ohne göttlich im Kampf wie in der Ruhe");
  lernen(goettlich);
  assert.equal(modifiziert(spiel, ninkasi, "imKampf.pp", 100), 100 + summe(goettlich));
  assert.equal(100 + summe(goettlich), 500, "göttlich: im Kampf fünffach");
  assert.equal(anteilImKampf(spiel, ninkasi, "pp"), 100, "in der Ruhe unverändert");
  ninkasi.kampfZuletzt = spiel.zustand.zeit;
  assert.equal(anteilImKampf(spiel, ninkasi, "pp"), 100 + summe(goettlich), "im Kampf");
});

test("Grundgerüst Rauschgeist: vier Tiers vierteln den Schwund, heben den Gewinn bei jedem Pegel, nüchtern noch mehr und dreifach bei Krits", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "rauschgeist");
  assert.equal(tiers.length, 4);
  const [lehrling, geselle, meister, goettlich] = tiers;
  const summe = (name) => skillVon(spiel, name).jeStufe[0].betrag * 5;
  const beiPegel = (pegel, kritisch = false) => {
    ninkasi.werte.pegel.aktuell = pegel;
    return gewinnJeTreffer(spiel, ninkasi, "pp", undefined, kritisch);
  };
  ninkasi.werte.pegel.aktuell = 0;
  const schwundNuechtern = -rateBeimPegel(spiel, ninkasi, "pp");
  const nuechtern = beiPegel(0), imRausch = beiPegel(600);
  const nachVerschiebung = beiPegel(-summe(meister));
  assert.equal(beiPegel(600, true), imRausch, "ohne göttlich zählt ein Krit wie ein Treffer");

  stufeSetzen(ninkasi, lehrling, schwellenVon(spiel, skillVon(spiel, lehrling))[4]);
  ninkasi.werte.pegel.aktuell = 0;
  assert.equal(-rateBeimPegel(spiel, ninkasi, "pp"), Math.round((schwundNuechtern * (100 + summe(lehrling))) / 100));
  assert.equal(100 + summe(lehrling), 25, "Lehrling: ein Viertel des Schwunds");

  stufeSetzen(ninkasi, geselle, schwellenVon(spiel, skillVon(spiel, geselle))[4]);
  assert.equal(beiPegel(600), Math.round((imRausch * (100 + summe(geselle))) / 100));
  assert.equal(beiPegel(600), imRausch * 1.5, "Geselle: anderthalbfach");
  assert.equal(beiPegel(0), nuechtern * 1.5, "auch nüchtern");

  stufeSetzen(ninkasi, meister, schwellenVon(spiel, skillVon(spiel, meister))[4]);
  assert.equal(beiPegel(0), nachVerschiebung * 1.5, "Meister: nüchtern so viel wie sonst bei höherem Pegel");
  assert.ok(nachVerschiebung > nuechtern);

  stufeSetzen(ninkasi, goettlich, schwellenVon(spiel, skillVon(spiel, goettlich))[4]);
  assert.equal(beiPegel(0, true), (beiPegel(0) * (100 + summe(goettlich))) / 100);
  assert.equal(beiPegel(0, true), beiPegel(0) * 3, "göttlich: Krits dreifach");
});

test("Grundgerüst Durststrecke: zwei Tiers mit doppeltem Rang, der Durst wächst halb so schnell und straft halb so stark", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "durststrecke");
  assert.equal(tiers.length, 2);
  const raengeNachTier = spiel.daten.regeln.lernen.raengeNachTier;
  for (const name of tiers) assert.equal(skillVon(spiel, name).rang, 2 * raengeNachTier[skillVon(spiel, name).tier - 1], "doppelter Rang");
  const [lehrling, geselle] = tiers;
  const faktor = (name) => 100 + skillVon(spiel, name).jeStufe[0].betrag * 5;
  assert.equal(modifiziert(spiel, ninkasi, "wachstum.durst", 100), 100);
  assert.equal(durststrafeProzent(spiel, ninkasi), 100, "ohne Skill wirkt er nicht");
  for (const name of tiers) stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  assert.equal(modifiziert(spiel, ninkasi, "wachstum.durst", 100), faktor(lehrling));
  assert.equal(modifiziert(spiel, ninkasi, "wachstum.durst", 100), 50, "Lehrling: halb so schnell");
  assert.equal(durststrafeProzent(spiel, ninkasi), faktor(geselle));
  assert.equal(durststrafeProzent(spiel, ninkasi), 50, "Geselle: halb so stark");
  const stufen = ninkasi.stoffwechsel.durst.stufen;
  ninkasi.werte.durst.aktuell = stufen.at(-1).ab;
  const kosten = modifiziert(spiel, ninkasi, "kosten.alle", 100);
  assert.ok(kosten > 100 && kosten < 100 + stufen.at(-1).modifikatoren[0].betrag, "der Druck bleibt, nur milder");
});

test("Grundgerüst Unauffälligkeit: drei Tiers mit doppeltem Rang, halb so oft, halb so viele, doppelt so weit", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "unauffaelligkeit");
  assert.equal(tiers.length, 3);
  const raengeNachTier = spiel.daten.regeln.lernen.raengeNachTier;
  for (const name of tiers) assert.equal(skillVon(spiel, name).rang, 2 * raengeNachTier[skillVon(spiel, name).tier - 1], "doppelter Rang");
  const vorher = nachrueckenEinstellungen(spiel);
  for (const name of tiers) stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  const nachher = nachrueckenEinstellungen(spiel);
  const betrag = (index) => skillVon(spiel, tiers[index]).jeStufe[0].betrag * 5;
  assert.deepEqual(nachher.abstand, vorher.abstand.map((grenze) => Math.round((grenze * (100 + betrag(0))) / 100)));
  assert.deepEqual(nachher.abstand, vorher.abstand.map((grenze) => 2 * grenze), "Lehrling: halb so oft");
  assert.equal(nachher.hoechstens, Math.round((vorher.hoechstens * (100 + betrag(1))) / 100));
  assert.equal(nachher.hoechstens, vorher.hoechstens / 2, "Geselle: halb so viele");
  assert.equal(nachher.mindestAbstand, vorher.mindestAbstand + betrag(2));
  assert.equal(nachher.mindestAbstand, 2 * spiel.daten.regeln.nachruecken.mindestAbstand, "Meister: doppelt so weit");
});

test("Grundgerüst Standfestigkeit: je Tier eine Strafe des Rauschs milder, die Schwellen bleiben, göttlich behält die Karte", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "standfestigkeit");
  assert.equal(tiers.length, 4);
  const [torkeln, danebenSchlagen] = ninkasi.stoffwechsel.rausch.befehle;
  const verpatzt = spiel.daten.risiken.magie.find((ausgang) => ausgang.name === "verpatzt");
  const strafen = (pegel) => {
    ninkasi.werte.pegel.aktuell = pegel;
    return {
      torkeln: rauschchance(spiel, ninkasi, torkeln), daneben: rauschchance(spiel, ninkasi, danebenSchlagen),
      verpatzt: risikochance(spiel, ninkasi, verpatzt, pegel), filmriss: filmrisschance(spiel, ninkasi),
      genauigkeit: modifiziert(spiel, ninkasi, "genauigkeit", 0), erinnerung: modifiziert(spiel, ninkasi, "filmriss.erinnerung", 0),
    };
  };
  const vorher = { voll: strafen(6400), schwelle: strafen(1199), berauscht: strafen(800) };
  const nachTier = [];
  for (const name of tiers) {
    stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
    nachTier.push(strafen(6400));
  }
  const [lehrling, geselle, meister, goettlich] = nachTier;
  assert.ok(lehrling.torkeln < vorher.voll.torkeln && lehrling.daneben === vorher.voll.daneben, "Lehrling: nur das Torkeln");
  assert.ok(geselle.daneben < vorher.voll.daneben && geselle.verpatzt < vorher.voll.verpatzt && geselle.genauigkeit > vorher.voll.genauigkeit, "Geselle: Danebenschlagen, Magie, Genauigkeit");
  assert.equal(geselle.filmriss, vorher.voll.filmriss);
  assert.ok(meister.filmriss < vorher.voll.filmriss && meister.filmriss > 0, "Meister: seltener Filmriss, nie keiner");
  assert.equal(meister.erinnerung, 0);
  assert.equal(goettlich.erinnerung, 100, "göttlich voll ausgebaut: die ganze Karte bleibt");
  assert.ok(goettlich.torkeln > vorher.voll.torkeln / 2 - 1 && goettlich.torkeln < vorher.voll.torkeln, "Torkeln etwa halbiert, nie ganz weg");
  const imRausch = ({ torkeln: t, daneben, filmriss }) => ({ torkeln: t, daneben, filmriss });
  assert.deepEqual(imRausch(strafen(1199)), imRausch(vorher.schwelle), "unter der Schwelle des Rauschs (12 ‰) bleibt es bei 0");
  assert.equal(strafen(800).genauigkeit, 0, "der erste Abzug auf Genauigkeit ist ausgeglichen");
  assert.ok(vorher.berauscht.genauigkeit < 0);
});

// LP und MP regenerieren nach demselben Muster: vier Tiers vervielfachen die Rate, ein zweites Set setzt fort und hebt
// sie im Kampf über die Rate der Ruhe, bei den LP göttlich erst in Not (Zweiter Wind)
for (const wertName of ["lp", "mp"]) {
  const set = `${wertName}_regeneration`;
  const kampfSet = `kampf_${wertName}_regeneration`;

  test(`Grundgerüst ${set}: vier Tiers verdreifachen etwa die Rate, das Optimum bleibt`, () => {
    const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
    const ninkasi = spielerin(spiel.zustand);
    const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === set);
    assert.equal(tiers.length, 4);
    const optimum = optimalerPegel(spiel, ninkasi, wertName);
    ninkasi.werte.pegel.aktuell = optimum;
    const vorher = rateBeimPegel(spiel, ninkasi, wertName);
    let anteil = 1;
    for (const name of tiers) {
      stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
      anteil = (anteil * (100 + skillVon(spiel, name).jeStufe[0].betrag * 5)) / 100;
    }
    assert.equal(optimalerPegel(spiel, ninkasi, wertName), optimum, "das Optimum wandert nicht");
    const nachher = rateBeimPegel(spiel, ninkasi, wertName);
    assert.equal(nachher, Math.round(vorher * anteil), "multipliziert, nicht addiert");
    assert.ok(nachher >= vorher * 3 && nachher <= vorher * 3.5, "rund das Dreifache");
  });

  test(`Grundgerüst ${kampfSet}: setzt ${set} fort, im Kampf mehr als in der Ruhe`, () => {
    const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
    const ninkasi = spielerin(spiel.zustand);
    const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === kampfSet);
    assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [3, 4], "beginnt bei Meister");
    // die Leiter der Tiers (regeln.lernen.tierVoraussetzungen) verteilt sich auf beide Sets
    const leiter = spiel.daten.regeln.lernen.tierVoraussetzungen;
    const stufeVerlangt = (name, skill) => voraussetzungenVon(spiel, name).find((eintrag) => eintrag.skill === skill)?.stufe;
    assert.equal(stufeVerlangt(`${kampfSet}_meister`, `${set}_lehrling`), leiter[2][0]);
    assert.equal(stufeVerlangt(`${kampfSet}_meister`, `${set}_geselle`), leiter[2][1]);
    assert.equal(stufeVerlangt(`${kampfSet}_goettlich`, `${set}_lehrling`), leiter[3][0]);
    assert.equal(stufeVerlangt(`${kampfSet}_goettlich`, `${set}_geselle`), leiter[3][1]);
    assert.equal(stufeVerlangt(`${kampfSet}_goettlich`, `${kampfSet}_meister`), leiter[3][2]);
    assert.equal(skillGesperrt(spiel, ninkasi, `${kampfSet}_meister`), "skill_voraussetzung");
    ninkasi.kampfZuletzt = spiel.zustand.zeit;
    assert.equal(anteilImKampf(spiel, ninkasi, wertName), 100, "ohne Skill fließt der Vorrat im Kampf wie in der Ruhe");
    stufeSetzen(ninkasi, `${kampfSet}_meister`, schwellenVon(spiel, skillVon(spiel, `${kampfSet}_meister`))[4]);
    assert.equal(anteilImKampf(spiel, ninkasi, wertName), 150);
    stufeSetzen(ninkasi, `${kampfSet}_goettlich`, schwellenVon(spiel, skillVon(spiel, `${kampfSet}_goettlich`))[4]);
    if (wertName === "mp") {
      assert.equal(anteilImKampf(spiel, ninkasi, "mp"), 200, "göttlich: im Kampf doppelt so schnell");
      return;
    }
    assert.equal(anteilImKampf(spiel, ninkasi, "lp"), 150, "gesund bringt der Zweite Wind nichts");
    stufeSetzen(ninkasi, "zaehigkeit_lehrling", schwellenVon(spiel, skillVon(spiel, "zaehigkeit_lehrling"))[4]);
    const viertel = hoechstwert(spiel, ninkasi, "lp") / 4;
    assert.ok(viertel > ninkasi.werte.lp.grundwert / 4, "die Zähigkeit hebt die Schwelle mit");
    ninkasi.werte.lp.aktuell = Math.ceil(viertel);
    assert.equal(anteilImKampf(spiel, ninkasi, "lp"), 150);
    ninkasi.werte.lp.aktuell = Math.ceil(viertel) - 1;
    assert.equal(anteilImKampf(spiel, ninkasi, "lp"), 400, "unter einem Viertel der höchsten LP");
    ninkasi.kampfZuletzt = null;
    assert.equal(anteilImKampf(spiel, ninkasi, "lp"), 100, "nur im Kampf");
  });
}

test("Skillübersicht: nach Set und Tier, Skills mit freischaltung erst nach der Freischaltung", () => {
  const { spiel, ninkasi } = aufstellen();
  const namen = () => skillUebersicht(spiel, ninkasi).map((eintrag) => eintrag.name);
  assert.deepEqual(namen(), ["kraft_grund", "kraft_experte", "zaeh", "stachel", "griff"], "geheim fehlt");
  ninkasi.freigeschaltet.push("geheim");
  assert.ok(namen().includes("geheim"));
  const experte = skillUebersicht(spiel, ninkasi).find((eintrag) => eintrag.name === "kraft_experte");
  assert.equal(experte.gesperrt, "skill_voraussetzung");
  assert.deepEqual(experte.voraussetzungen, [{ skill: "kraft_grund", stufe: 3, erfuellt: false }]);
  assert.equal(experte.epBisNaechste, epBisStufe(spiel, ninkasi, "kraft_experte", 1));
  stufeSetzen(ninkasi, "kraft_grund", 1250);
  const vollendet = skillUebersicht(spiel, ninkasi).find((eintrag) => eintrag.name === "kraft_grund");
  assert.equal(vollendet.stufe, 5);
  assert.equal(vollendet.epBisNaechste, 0);
  assert.equal(vollendet.gesperrt, "hoechststufe");
});

test("Grundgerüst Präzision: vier Tiers umgehen Ausweichen und Rüstung körperlicher Angriffe und machen Krits zur Schwachstelle", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "praezision");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.equal(tiers.some((name) => skillVon(spiel, name).voraussetzungen), false, "steht allein, ohne Grundset");
  const werte = (tags) => ({
    ausweichen: modifiziert(spiel, ninkasi, "ausweichen_des_ziels", 100, { tags }),
    kritchance: modifiziert(spiel, ninkasi, "kritchance", 0, { tags }),
    ruestung: modifiziert(spiel, ninkasi, "ruestung_bei_krit", 100, { tags }),
  });
  const koerperlich = [["nahkampf", "kurze_klinge"], ["fernkampf", "spann"], ["wurf"]];
  const unberuehrt = werte(["magie", "feuer"]);
  const schwellen = (name) => schwellenVon(spiel, skillVon(spiel, name));
  const [lehrling, geselle, meister, goettlich] = tiers;
  stufeSetzen(ninkasi, lehrling, schwellen(lehrling)[4]);
  assert.deepEqual(koerperlich.map((tags) => werte(tags).ausweichen), [70, 70, 70], "Lehrling: Ausweichen des Ziels mal 0,7");
  stufeSetzen(ninkasi, geselle, schwellen(geselle)[4]);
  assert.deepEqual(koerperlich.map((tags) => werte(tags).kritchance), [0, 10, 10], "Geselle: +10 Kritchance für Schüsse und Würfe, der Nahkampf hat sie aus Nahkampf allgemein");
  stufeSetzen(ninkasi, meister, schwellen(meister)[4]);
  assert.deepEqual(koerperlich.map((tags) => werte(tags).ruestung), [50, 50, 50], "Meister: Rüstung bei Krits halb");
  assert.deepEqual(werte(["magie", "feuer"]), unberuehrt, "Magie bleibt, wie sie ist");

  // göttlich: ein Krit macht das Ziel verwundbar, 20 % je Stufe; eine riesige Kritchance krittet praktisch sicher
  const kampf = miniSpiel(["#####", "#...#", "#####"], {
    skills: spiel.daten.skills, zustaende: spiel.daten.zustaende,
    effekte: { ...spiel.daten.effekte, stich: { schritte: [{ baustein: "schaden", art: "schnitt", menge: 1 }] } },
  });
  const KRIT = 1000000000;
  const meuchlerin = wesen(kampf, 1, 1, "ninkasi", 100, { angriffe: [{ name: "dolch", genauigkeit: 1000, effekt: "stich", kritchance: KRIT, tags: ["nahkampf", "kurze_klinge"] }] });
  meuchlerin.skills = { [goettlich]: { lernpunkte: schwellen(goettlich)[4], rest: 0 } };
  const pfahl = wesen(kampf, 2, 1, "feinde", 100000, { kampfwerte: { ruestung: 10 } });
  const verwundbar = () => Boolean(pfahl.zustaende?.some((instanz) => instanz.name === "verwundbar"));
  const zustechen = () => {
    delete pfahl.zustaende;
    nahkampf(kampf, meuchlerin, pfahl);
    vorgangAbschliessen(kampf);
    return verwundbar();
  };
  assert.ok(zustechen(), "Stufe 5: jeder Krit macht verwundbar");
  assert.equal(ruestungGegen(kampf, pfahl, "schnitt"), 7, "verwundbar: Rüstung mal 0,7, für jede Angreiferin");
  delete meuchlerin.angriffe[0].kritchance;
  assert.ok(!zustechen(), "ein gewöhnlicher Treffer macht nicht verwundbar");
  meuchlerin.angriffe[0].kritchance = KRIT;
  meuchlerin.angriffe[0].tags = ["magie"];
  assert.ok(!zustechen(), "der Krit eines Zaubers macht nicht verwundbar");
  meuchlerin.angriffe[0].tags = ["nahkampf", "kurze_klinge"];
  meuchlerin.skills = { [goettlich]: { lernpunkte: schwellen(goettlich)[0], rest: 0 } };
  let schwachstellen = 0;
  for (let i = 0; i < 1000; i++) if (zustechen()) schwachstellen += 1;
  assert.ok(schwachstellen > 160 && schwachstellen < 240, `Stufe 1: rund jeder fünfte Krit, gemessen ${schwachstellen} von 1000`);
});

test("Grundgerüst Parieren: Lehrling und Geselle parieren Nahkampftreffer, Meister und göttlich kontern, die Waffe zählt", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  ninkasi.ausgeruestet = []; // ohne den Dolch vom Start, der die Punkte um ein Viertel senkt
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "parieren");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const halbwert = spiel.daten.regeln.kampf.halbwertParieren;
  const parade = () => anteilInProzent(kampfwert(spiel, ninkasi, "parieren"), kampfwert(spiel, ninkasi, "parieren") + halbwert);
  const riposte = () => modifiziert(spiel, ninkasi, "riposte", 0);
  const [lehrling, geselle, meister, goettlich] = tiers;
  const voll = (name) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  assert.equal(parade(), 0, "ohne Skill pariert Ninkasi nie");
  stufeSetzen(ninkasi, lehrling, schwellenVon(spiel, skillVon(spiel, lehrling))[0]);
  assert.ok(parade() > 0 && parade() < 10, "Stufe 1 erledigt die Mechanik nicht");
  voll(lehrling);
  assert.equal(parade(), 23, "Lehrling: 15 Punkte");
  voll(geselle);
  assert.equal(parade(), 38, "Geselle: 30 Punkte, 37,5 %");
  assert.equal(riposte(), 0, "ohne Meister keine Riposte");
  voll(meister);
  assert.equal(riposte(), 25);
  voll(goettlich);
  assert.equal(riposte(), 50, "göttlich: jede zweite Parade kontert");
  for (const modifikator of spiel.daten.gegenstaende.fasshammer.ausruestung.modifikatoren) modifikatorHinzufuegen(ninkasi, { ...modifikator, quelle: "test" });
  assert.equal(kampfwert(spiel, ninkasi, "parieren"), 15, "der Fasshammer halbiert die Punkte");
});

test("Grundgerüst Entrinnen: zwei Tiers, vom halben Schaden nach dem Ausweichen bleibt ein Viertel, jedes zweite Mal keiner, nie sicher", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  ninkasi.ausgeruestet = [];
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "entrinnen");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2]);
  const stufe = (name, n) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[n - 1]);
  const umstaende = { tags: ["flaeche", "feuer"] };
  const werte = () => [modifiziert(spiel, ninkasi, "entrinnenSchaden", 100, umstaende), modifiziert(spiel, ninkasi, "entrinnenChance", 0, umstaende)];
  assert.deepEqual(werte(), [100, 0]);
  for (const name of tiers) stufe(name, 1);
  assert.deepEqual(werte(), [90, 10], "Stufe 1 erledigt die Mechanik nicht");
  for (const name of tiers) stufe(name, 5);
  assert.deepEqual(werte(), [50, 50], "halber Schaden halbiert, jedes zweite Mal ganz entronnen");
});

test("Grundgerüst Reaktion: Lehrling entgeht Fallen, Geselle mindert ihren Schaden, Meister reagiert auf Überraschungen, göttlich verpuffen Fallen", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "reaktion");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  const halbwert = spiel.daten.regeln.kampf.halbwertReaktion;
  const rettung = (anlass) => anteilInProzent(reaktionGegen(spiel, ninkasi, anlass), reaktionGegen(spiel, ninkasi, anlass) + halbwert);
  const stufe = (name, n) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[n - 1]);
  assert.equal(rettung("falle"), 0, "ohne Skill kein Rettungswurf");
  stufe(lehrling, 1);
  assert.equal(rettung("falle"), 17, "Stufe 1 erledigt die Mechanik nicht");
  stufe(lehrling, 5);
  assert.equal(rettung("falle"), 50);
  assert.equal(rettung("ueberraschung"), 0, "gegen Überraschungen erst mit dem Meister");
  const widerstand = () => widerstandGegen(spiel, ninkasi, "saeure", { tags: ["falle", "saeure"] });
  stufe(geselle, 5);
  assert.equal(schadenNachWiderstand(10, widerstand(), spiel.daten.regeln.kampf.halbwertWiderstand), 5, "Geselle: halber Schaden durch Fallen");
  assert.equal(widerstandGegen(spiel, ninkasi, "saeure", { tags: ["saeure"] }), 0, "nur gegen Fallen");
  stufe(meister, 1);
  assert.equal(rettung("ueberraschung"), 17);
  stufe(meister, 5);
  assert.equal(rettung("ueberraschung"), 50, "Meister: die volle Reaktion des Lehrlings");
  assert.equal(modifiziert(spiel, ninkasi, "fallenVerpuffen", 0), 0);
  stufe(goettlich, 5);
  assert.equal(modifiziert(spiel, ninkasi, "fallenVerpuffen", 0), 50, "göttlich: jede zweite Falle verpufft");
});

test("Grundgerüst Kampftrinken: Lehrling trinkt schneller, Geselle ohne Zeit, Meister zweimal, göttlich wirkt Gebrautes stärker, die Chancen nur im Kampf", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "kampftrinken");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  const stufe = (name, n) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[n - 1]);
  const grundwerte = { "kosten.trinken": 100, trinkenOhneZeit: 0, zweiterSchluck: 0, "trinken.wirkung": 100 };
  const werte = () => Object.entries(grundwerte).map(([ziel, grundwert]) => modifiziert(spiel, ninkasi, ziel, grundwert));
  assert.deepEqual(werte(), [100, 0, 0, 100]);
  for (const name of tiers) stufe(name, 1);
  assert.deepEqual(werte(), [90, 0, 0, 100], "außer Kampf nur der Lehrling");
  ninkasi.kampfZuletzt = spiel.zustand.zeit;
  assert.deepEqual(werte(), [90, 10, 10, 110], "Stufe 1 erledigt keine Mechanik");
  for (const name of [lehrling, geselle, meister, goettlich]) stufe(name, 5);
  assert.deepEqual(werte(), [50, 50, 50, 150], "voll ausgebaut: halbe Zeit, jedes zweite Getränk umsonst oder doppelt, anderthalbfache Wirkung");
});

test("Grundgerüst Zweihand: Lehrling hebt die Anforderung auf, Geselle mindert den Ausweichabzug, Meister stärkt den Rundumschlag, göttlich schlägt durch", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "zweihand");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  assert.deepEqual([lehrling, meister].map((name) => skillVon(spiel, name).voraussetzungen), [[{ skill: "nahkampf_allgemein_lehrling", stufe: 3 }], [{ skill: "nahkampf_allgemein_geselle", stufe: 3 }]], "gestaffelt an Nahkampf allgemein");
  const voll = (name) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  const anlegen = (typ) => {
    const stueck = gegenstandTragen(spiel, ninkasi, { typ, ...structuredClone(spiel.daten.gegenstaende[typ]) });
    ninkasi.ausgeruestet = [stueck.id];
    return stueck;
  };
  // Lehrling: bei Körperlichkeit 10 fehlen dem Prüfzweihänder alle Punkte, die fünf Stufen erlassen
  const zweihaender = anlegen("pruefzweihaender");
  ninkasi.eigenschaften.koerperlichkeit = 15 - 5;
  const genauigkeit = () => modifiziert(spiel, ninkasi, "genauigkeit", 100);
  assert.equal(genauigkeit(), 100 - 5 * 5, "ohne Skill -5 % je fehlendem Punkt");
  voll(lehrling);
  assert.equal(genauigkeit(), 100, "Lehrling voll: kein Abzug");
  // Geselle: der Fasshammer nimmt 2 statt 5 Ausweichen
  const fasshammer = anlegen("fasshammer");
  const grundabzug = spiel.daten.gegenstaende.fasshammer.ausruestung.ausweichabzug;
  assert.equal(ausweichabzugDes(spiel, ninkasi, fasshammer), grundabzug);
  voll(geselle);
  assert.equal(ausweichabzugDes(spiel, ninkasi, fasshammer), Math.round((grundabzug * (100 - 5 * 12)) / 100), "Geselle voll: mal 0,4");
  // Meister: der Rundumschlag kommt mit dem Prüfzweihänder, voll anderthalbfacher Schaden und halbe Abklingzeit
  anlegen("pruefzweihaender");
  assert.ok(faehigkeitenVon(spiel, ninkasi).includes("rundumschlag"));
  const rundumschlag = { tags: ["rundumschlag"] };
  const abklingzeit = spiel.daten.faehigkeiten.rundumschlag.abklingzeit;
  voll(meister);
  assert.equal(modifiziert(spiel, ninkasi, "schaden", 100, rundumschlag), 150);
  assert.equal(modifiziert(spiel, ninkasi, "abklingzeit", abklingzeit, rundumschlag), abklingzeit / 2);
  assert.equal(modifiziert(spiel, ninkasi, "schaden", 100, { tags: ["nahkampf"] }), 100, "nur der Rundumschlag");
  // göttlich: der ganze Überschuss schlägt durch
  assert.equal(modifiziert(spiel, ninkasi, "durchschlag", 0), 0);
  voll(goettlich);
  assert.equal(modifiziert(spiel, ninkasi, "durchschlag", 0), 100);

  // Rundumschlag am Pfahl: trifft beide Feinde daneben mit dem Tag der Fähigkeit, nicht die Verbündete
  const kampf = miniSpiel(["#####", "#...#", "#...#", "#####"], {
    skills: spiel.daten.skills, effekte: spiel.daten.effekte, faehigkeiten: spiel.daten.faehigkeiten, gegenstaende: spiel.daten.gegenstaende,
  });
  const kaempferin = lernendeSpielerin(kampf, 2, 1, { eigenschaften: { koerperlichkeit: 15 } });
  Object.assign(kaempferin, { inventar: [], plaetze: { hand: 2 } });
  akteurEinreihen(kampf.zustand, kaempferin.id, 0);
  const waffe = gegenstandTragen(kampf, kaempferin, { typ: "pruefzweihaender", ...structuredClone(spiel.daten.gegenstaende.pruefzweihaender) });
  kaempferin.ausgeruestet = [waffe.id];
  const links = wesen(kampf, 1, 1, "feinde", 1000), rechts = wesen(kampf, 3, 2, "feinde", 1000), freundin = wesen(kampf, 2, 2, "ninkasi", 1000);
  const meldungen = meldungenMitschneiden(kampf);
  assert.equal(befehlGeben(kampf, { art: "faehigkeit", faehigkeit: "rundumschlag" }).ok, true);
  const getroffen = meldungen.filter((meldung) => meldung.art === "schaden" || meldung.art === "verfehlt").map((meldung) => meldung.ziel.id);
  assert.deepEqual([...getroffen].sort(), [links.id, rechts.id].sort());
  assert.equal(freundin.werte.lp.aktuell, 1000);
});

test("Grundgerüst Zwei Waffen: drei Tiers bauen den Abzug der zweiten Hand ganz ab, göttlich schlägt nach einem Krit die andere Hand", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "zwei_waffen");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  assert.deepEqual([lehrling, meister].map((name) => skillVon(spiel, name).voraussetzungen), [[{ skill: "nahkampf_allgemein_lehrling", stufe: 3 }], [{ skill: "nahkampf_allgemein_geselle", stufe: 3 }]], "gestaffelt an Nahkampf allgemein");
  const voll = (name) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  // zwei Dolche: der vom Start und ein zweiter
  const zweiter = gegenstandTragen(spiel, ninkasi, { typ: "dolch", ...structuredClone(spiel.daten.gegenstaende.dolch) });
  ninkasi.ausgeruestet = [ninkasi.ausgeruestet.find((id) => spiel.zustand.entitaeten[id].typ === "dolch"), zweiter.id];
  const zweiteHand = { tags: ["nahkampf", "kurze_klinge", "zwei_waffen", "zweite_hand"] };
  const abzug = spiel.daten.regeln.kampf.zweiteHand;
  const wert = (ziel) => modifiziert(spiel, ninkasi, ziel, 100, zweiteHand);
  assert.deepEqual([wert("genauigkeit"), wert("schaden"), wert("kosten.nahkampf")], [100 - abzug.genauigkeit, 100 - abzug.schaden, 100 + abzug.kosten], "ohne Skill der volle Abzug");
  voll(lehrling);
  assert.equal(wert("genauigkeit"), 100, "Lehrling voll: die zweite Hand trifft wie die erste");
  voll(geselle);
  assert.equal(wert("schaden"), 100, "Geselle voll: sie schlägt so stark");
  voll(meister);
  assert.equal(wert("kosten.nahkampf"), 100, "Meister voll: die Aktion kostet wie die langsamere Waffe");

  // göttlich am Pfahl: jeder Treffer ein Krit, so schlägt nach jedem die andere Hand, gedämpft je Kettenstufe
  const kampf = miniSpiel(["#####", "#...#", "#####"], {
    skills: spiel.daten.skills, effekte: spiel.daten.effekte, gegenstaende: spiel.daten.gegenstaende, zustaende: spiel.daten.zustaende,
  });
  const kaempferin = lernendeSpielerin(kampf, 1, 1);
  Object.assign(kaempferin, { inventar: [], plaetze: { hand: 2 }, modifikatoren: [{ ziel: "kritchance", art: "plus", betrag: 100000 }] });
  kaempferin.ausgeruestet = [0, 1].map(() => gegenstandTragen(kampf, kaempferin, { typ: "dolch", ...structuredClone(spiel.daten.gegenstaende.dolch) }).id);
  const pfahl = wesen(kampf, 2, 1, "feinde", 1000000);
  const meldungen = meldungenMitschneiden(kampf);
  const schlaegeJeAktion = () => {
    meldungen.length = 0;
    let schlaege = 0;
    for (let i = 0; i < 200; i++) {
      nahkampf(kampf, kaempferin, pfahl);
      vorgangAbschliessen(kampf);
    }
    schlaege = meldungen.filter((meldung) => meldung.art === "schaden" || meldung.art === "verfehlt").length;
    return schlaege / 200;
  };
  assert.equal(schlaegeJeAktion(), 2, "ohne göttlich schlagen beide Hände einmal");
  kaempferin.skills = { [goettlich]: { lernpunkte: schwellenVon(spiel, skillVon(spiel, goettlich))[4], rest: 0 } };
  assert.ok(schlaegeJeAktion() > 3, "göttlich voll: nach jedem Krit schlägt die andere Hand noch einmal");
});

test("Grundgerüst Fechten: mit freier Hand weicht Ninkasi aus und pariert, die Finte täuscht das Ziel, göttlich krittet sie Getäuschte", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "fechten");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  assert.deepEqual([lehrling, meister].map((name) => skillVon(spiel, name).voraussetzungen), [[{ skill: "nahkampf_allgemein_lehrling", stufe: 3 }], [{ skill: "nahkampf_allgemein_geselle", stufe: 3 }]], "gestaffelt an Nahkampf allgemein");
  const voll = (name) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  // der Dolch vom Start in der einen Hand, die andere frei; eine Laterne dazu belegt sie
  const laterne = gegenstandTragen(spiel, ninkasi, { typ: "laterne", ...structuredClone(spiel.daten.gegenstaende.laterne) });
  const mitLaterne = (abfrage) => {
    ninkasi.ausgeruestet.push(laterne.id);
    const wert = abfrage();
    ninkasi.ausgeruestet.pop();
    return wert;
  };
  const verteidigung = () => [kampfwert(spiel, ninkasi, "ausweichen"), kampfwert(spiel, ninkasi, "parieren")];
  const ohneSkill = verteidigung();
  voll(lehrling);
  assert.equal(verteidigung()[0], ohneSkill[0] + 15, "Lehrling: +15 Ausweichen mit freier Hand");
  assert.deepEqual(mitLaterne(verteidigung), ohneSkill, "die Laterne macht die Hand nicht frei");
  voll(geselle);
  assert.ok(verteidigung()[1] > ohneSkill[1], "Geselle: mehr Parieren mit freier Hand");
  assert.deepEqual(mitLaterne(verteidigung), ohneSkill);

  // Meister und göttlich am Pfahl: die Finte täuscht mit 25 %, ein getäuschtes Ziel krittet göttlich +50
  const kampf = miniSpiel(["#####", "#...#", "#####"], {
    skills: spiel.daten.skills, zustaende: spiel.daten.zustaende,
    effekte: { ...spiel.daten.effekte, stich: { schritte: [{ baustein: "schaden", art: "schnitt", menge: 1 }] } },
  });
  const fechterin = wesen(kampf, 1, 1, "ninkasi", 100, { angriffe: [{ name: "degen", genauigkeit: 80, effekt: "stich", tags: ["nahkampf", "einhand_frei"] }] });
  fechterin.skills = { [meister]: { lernpunkte: schwellenVon(spiel, skillVon(spiel, meister))[4], rest: 0 } };
  const pfahl = wesen(kampf, 2, 1, "feinde", 100000, { kampfwerte: { ausweichen: 40, blocken: 20 } });
  const getaeuscht = () => Boolean(pfahl.zustaende?.some((instanz) => instanz.name === "getaeuscht"));
  let finten = 0;
  for (let i = 0; i < 1000; i++) {
    delete pfahl.zustaende;
    nahkampf(kampf, fechterin, pfahl);
    vorgangAbschliessen(kampf);
    if (getaeuscht()) finten += 1;
  }
  assert.ok(finten > 210 && finten < 290, `Meister: jeder vierte Angriff, Treffer oder nicht, gemessen ${finten} von 1000`);
  zustandSetzen(kampf, pfahl, "getaeuscht");
  assert.deepEqual([kampfwert(kampf, pfahl, "ausweichen"), kampfwert(kampf, pfahl, "blocken")], [20, 10], "getäuscht: Verteidigung halb");
  const kritchance = () => kampfwert(kampf, fechterin, "kritchance", { gegenueberId: pfahl.id, tags: ["nahkampf"] });
  const ohneBloesse = kritchance();
  fechterin.skills[goettlich] = { lernpunkte: schwellenVon(spiel, skillVon(spiel, goettlich))[4], rest: 0 };
  assert.equal(kritchance(), ohneBloesse + 50, "göttlich: +50 Kritchance gegen Getäuschte");
  delete fechterin.skills[meister]; // ohne neue Finte
  nahkampf(kampf, fechterin, pfahl);
  vorgangAbschliessen(kampf);
  assert.equal(getaeuscht(), false, "nach dem Angriff ist die Täuschung verbraucht");
  assert.equal(kritchance(), ohneBloesse, "die Blöße mit ihr");
});

test("Grundgerüst Waffenwechsel: vier Tiers machen den Wechsel billiger, den Angriff danach genauer und ihn einmal je Abklingzeit frei", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "waffenwechsel");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.equal(tiers.some((name) => skillVon(spiel, name).voraussetzungen), false, "steht allein, ohne Grundset");
  const kosten = (tags, grundkosten) => modifiziert(spiel, ninkasi, "kosten.anlegen", grundkosten, { tags });
  const genauigkeit = () => modifiziert(spiel, ninkasi, "genauigkeit", 80, { tags: ["nahkampf"] });
  const abklingzeit = spiel.daten.regeln.kampf.wechselAbklingzeit;
  const [lehrling, geselle, meister, goettlich] = tiers;
  const voll = (name) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  voll(lehrling);
  assert.deepEqual([kosten(["waffenwechsel"], 200), kosten([], 200)], [140, 200], "Lehrling: zwei Dolche tauschen 200 → 140, Rüstung bleibt");
  voll(geselle);
  assert.equal(kosten(["waffenwechsel", "fern_nah"], 300), 126, "Geselle: Schwert und Schild gegen den Bogen 300 → 126");
  voll(meister);
  ninkasi.letzteAktion = "bewegen";
  const ohneWechsel = genauigkeit();
  ninkasi.letzteAktion = "waffenwechsel";
  assert.equal(genauigkeit(), ohneWechsel + 20, "Meister: +20 direkt nach dem Wechsel");
  assert.equal(modifiziert(spiel, ninkasi, "wechselOhneZeit", 0), 0, "ohne göttlich kein freier Wechsel");
  stufeSetzen(ninkasi, goettlich, schwellenVon(spiel, skillVon(spiel, goettlich))[0]);
  assert.equal(modifiziert(spiel, ninkasi, "wechselOhneZeit", 0), 1, "göttlich ab Stufe 1");
  voll(goettlich);
  assert.equal(modifiziert(spiel, ninkasi, "abklingzeit", abklingzeit, { tags: ["waffenwechsel"] }), abklingzeit / 2, "göttlich: Abklingzeit halbiert");
  assert.equal(modifiziert(spiel, ninkasi, "abklingzeit", abklingzeit, { tags: ["sprint"] }), abklingzeit, "der Sprint bleibt");
});

test("Grundgerüst Letzter Stand: ein Tier, ab Stufe 1 bereit, die Abklingzeit sinkt von etwa drei auf etwa anderthalb gründliche Ebenen", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "letzter_stand");
  assert.deepEqual(tiers, ["letzter_stand"]);
  assert.equal(skillVon(spiel, "letzter_stand").rang, 4);
  assert.equal(letzterStandBereit(spiel, ninkasi), false, "ohne Skill nie");
  const grund = spiel.daten.regeln.kampf.letzterStandAbklingzeit;
  const betrag = skillVon(spiel, "letzter_stand").jeStufe.find((modifikator) => modifikator.ziel === "abklingzeit").betrag;
  const schwellen = schwellenVon(spiel, skillVon(spiel, "letzter_stand"));
  const ebene = 177000; // gründlich gespielte Ebene, Median des räumenden Bots (docs/Entwicklung.md, Messwerte)
  stufeSetzen(ninkasi, "letzter_stand", schwellen[0]);
  assert.equal(letzterStandBereit(spiel, ninkasi), true, "ab Stufe 1");
  assert.equal(letzterStandAbklingzeit(spiel, ninkasi), (grund * (100 + betrag)) / 100);
  assert.equal(Math.round(letzterStandAbklingzeit(spiel, ninkasi) / ebene), 3, "Stufe 1: etwa drei Ebenen");
  stufeSetzen(ninkasi, "letzter_stand", schwellen[4]);
  assert.equal(letzterStandAbklingzeit(spiel, ninkasi), (grund * (100 + 5 * betrag)) / 100);
  assert.equal(Math.round((2 * letzterStandAbklingzeit(spiel, ninkasi)) / ebene), 3, "Stufe 5: etwa anderthalb Ebenen");
});

test("Grundgerüst Bestreichen: vier Tiers machen den Anstrich haltbarer, schneller aufgetragen, reich an Munition und kritisch stärker", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "bestreichen");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.equal(tiers.some((name) => skillVon(spiel, name).voraussetzungen), false, "steht allein, ohne Grundset");
  const grundTreffer = spiel.daten.regeln.bestreichen.treffer, grundKosten = spiel.daten.aktionen.bestreichen;
  const waffe = { ausruestung: { platz: "hand", angriffe: [{ name: "hieb" }] } };
  const pfeile = { stapelbar: true, geschoss: { sorte: "pfeil" } };
  const krit = { kritisch: true, tags: ["nahkampf", "anstrich"] };
  const [lehrling, geselle, meister, goettlich] = tiers;
  const voll = (name) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  assert.deepEqual([anstrichTreffer(spiel, ninkasi, waffe), anstrichTreffer(spiel, ninkasi, pfeile)], [grundTreffer, grundTreffer]);
  voll(lehrling);
  assert.deepEqual([anstrichTreffer(spiel, ninkasi, waffe), anstrichTreffer(spiel, ninkasi, pfeile)], [grundTreffer + 5, grundTreffer + 5], "Lehrling: 3 → 8 Treffer bzw. Stück");
  voll(geselle);
  assert.equal(modifiziert(spiel, ninkasi, "kosten.bestreichen", grundKosten), 60, "Geselle: Auftragen 150 → 60");
  voll(meister);
  assert.deepEqual([anstrichTreffer(spiel, ninkasi, waffe), anstrichTreffer(spiel, ninkasi, pfeile)], [8, 48], "Meister: nur Munition, 8 → 48 Stück je Fläschchen");
  assert.equal(anstrichStaerke(spiel, ninkasi, { grad: 3 }, krit), 3, "ohne göttlich wirkt ein Krit nicht auf den Anstrich");
  stufeSetzen(ninkasi, goettlich, schwellenVon(spiel, skillVon(spiel, goettlich))[0]);
  assert.deepEqual([anstrichStaerke(spiel, ninkasi, { grad: 1 }, krit), anstrichStaerke(spiel, ninkasi, { grad: 3 }, krit)], [2, 4], "göttlich Stufe 1: x1,2, mindestens eine Stärke mehr");
  voll(goettlich);
  assert.deepEqual([anstrichStaerke(spiel, ninkasi, { grad: 3 }, krit), anstrichStaerke(spiel, ninkasi, { grad: 3 }, { ...krit, kritisch: false })], [6, 3], "göttlich Stufe 5: x2, nur bei einem Krit");
});

test("Grundgerüst Fallengespür: Lehrling verdreifacht Entdecken, Geselle verdoppelt die Reichweite, Meister ahnt, göttlich ertastet jede Tarnung", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "fallengespuer");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const regeln = spiel.daten.regeln.fallen;
  const [lehrling, geselle, meister, goettlich] = tiers;
  const voll = (name) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  assert.deepEqual([entdeckenVon(spiel, ninkasi), reichweiteEntdecken(spiel, ninkasi), reichweiteWarnung(spiel, ninkasi), tastsinnVon(spiel, ninkasi)], [regeln.entdeckenVorgabe, regeln.reichweite, 0, 0]);
  voll(lehrling);
  assert.equal(entdeckenVon(spiel, ninkasi), 3 * regeln.entdeckenVorgabe, "Lehrling: 30 → 90");
  voll(geselle);
  assert.equal(reichweiteEntdecken(spiel, ninkasi), 2 * regeln.reichweite, "Geselle: 5 → 10 Felder");
  voll(meister);
  assert.equal(reichweiteWarnung(spiel, ninkasi), regeln.reichweite, "Meister: Ahnung so weit wie das Entdecken ohne Geselle");
  stufeSetzen(ninkasi, goettlich, schwellenVon(spiel, skillVon(spiel, goettlich))[0]);
  assert.equal(tastsinnVon(spiel, ninkasi), 20, "göttlich Stufe 1: plumpe Fallen");
  voll(goettlich);
  const hoechsteTarnung = Math.max(...Object.values(spiel.daten.fallen).map((falle) => falle.falle.tarnung));
  assert.equal(tastsinnVon(spiel, ninkasi), 100, "göttlich Stufe 5: jede erlaubte Tarnung");
  assert.ok(tastsinnVon(spiel, ninkasi) >= hoechsteTarnung);
});

test("Grundgerüst Kennerschaft: Lehrling erkennt schneller, Geselle spürt jeden Fluch, Meister halbiert Verschleiß und Verderben", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "kennerschaft");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3], "göttlich folgt mit den Affixen");
  const [lehrling, geselle, meister] = tiers;
  const werte = () => [kennerschaftVon(spiel, ninkasi), fluchGespuerVon(spiel, ninkasi), pflegeVon(spiel, ninkasi)];
  assert.deepEqual(werte(), [0, 0, 0]);
  stufeSetzen(ninkasi, geselle, schwellenVon(spiel, skillVon(spiel, geselle))[0]);
  assert.equal(fluchGespuerVon(spiel, ninkasi), 20, "Geselle Stufe 1: nur manchmal");
  for (const name of tiers) stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  const [kennerschaft, fluchGespuer, pflege] = werte();
  const schwierigkeit = 50;
  assert.equal(kennerschaft, 60, "Lehrling: 0 → 60");
  assert.ok(kennerschaft / (kennerschaft + schwierigkeit) > 1 / 2, "ein Absud mit Schwierigkeit 50 wird beim Aufheben meist erkannt");
  assert.equal(fluchGespuer, 100, "Geselle Stufe 5: jeder Fluch beim Aufheben");
  assert.equal(pflege, 50, "Meister: halb so viel Abnutzen, Verderben halb so schnell");
  assert.equal(skillVon(spiel, meister).primaer, "sinnlichkeit");
  assert.equal(skillVon(spiel, lehrling).sekundaer, "braukunde");
});

test("Grundgerüst Schildkampf: der Schild wird leichter, blockt öfter, deckt gegen Flächen, schlägt härter und wirft zurück", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "schildkampf");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.ok(tiers.every((name) => !skillVon(spiel, name).voraussetzungen), "steht allein");
  const [lehrling, geselle, meister, goettlich] = tiers;
  const voll = (name) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  // ohne den Dolch vom Start, nur der Prüfschild
  const vorlage = spiel.daten.gegenstaende.pruefschild;
  const pruefschild = gegenstandTragen(spiel, ninkasi, { typ: "pruefschild", ...structuredClone(vorlage) });
  ninkasi.ausgeruestet = [pruefschild.id];
  const halbwert = spiel.daten.regeln.kampf.halbwertBlocken;
  const grundblocken = vorlage.ausruestung.schild.blocken;
  const nahkampf = { tags: ["nahkampf"] };
  const flaeche = { tags: ["flaeche"] };
  const werte = () => ({
    blocken: schildBlocken(spiel, ninkasi, nahkampf),
    deckung: modifiziert(spiel, ninkasi, "widerstand", 0, flaeche),
    schildschlag: modifiziert(spiel, ninkasi, "schaden", 100, { tags: ["schildschlag", "nahkampf"] }),
    zurueckwerfen: modifiziert(spiel, ninkasi, "zurueckwerfen", 0),
    gewicht: gefuehltesGewicht(spiel, ninkasi, pruefschild),
    ausweichabzug: ausweichabzugDes(spiel, ninkasi, pruefschild),
  });
  const ohne = werte();
  assert.deepEqual(ohne, { blocken: grundblocken, deckung: 20, schildschlag: 100, zurueckwerfen: 0, gewicht: vorlage.gewicht, ausweichabzug: vorlage.ausruestung.ausweichabzug });
  assert.equal(schildBlocken(spiel, ninkasi, { tags: ["magie"] }), 0, "Magie blockt der Prüfschild nicht");
  for (const name of tiers) voll(name);
  const mit = werte();
  assert.equal(mit.blocken, grundblocken + 5 * 4, "Lehrling: +20 Blocken");
  assert.equal(Math.round((mit.blocken * 100) / (mit.blocken + halbwert)), 44, "der Schild blockt 44 statt 29 %");
  assert.equal(mit.deckung, 100, "Geselle: mit dem Schild halber Flächenschaden");
  assert.equal(mit.schildschlag, 200, "Meister: Schildschlag mal 2");
  assert.equal(mit.zurueckwerfen, 50, "göttlich: jedes zweite geblockte Geschoss fliegt zurück");
  assert.equal(mit.gewicht, Math.round(vorlage.gewicht * 0.75 ** 4), "je Tier -25 %, vier Tiers mal 0,32");
  assert.equal(mit.ausweichabzug, 1);
  assert.ok(verlangsamungDes(spiel, ninkasi, pruefschild) < 4, "bremst weniger als ohne Skill");
  // die Deckung des Gesellen gilt nur mit Schild
  ninkasi.ausgeruestet = [];
  assert.equal(modifiziert(spiel, ninkasi, "widerstand", 0, flaeche), 0);
  assert.equal(modifiziert(spiel, ninkasi, "schaden", 100, nahkampf), 100, "der Meister stärkt nur den Schildschlag");
  assert.deepEqual([lehrling, geselle, meister, goettlich].map((name) => skillVon(spiel, name).primaer), Array(4).fill("koerperlichkeit"));
});

test("Grundgerüst Brauen allgemein: vier Tiers, halb so oft verdorben, anderthalbfache Wirkung, anderthalbfache Haltbarkeit, göttlich aus der Hand", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "brauen_allgemein");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.deepEqual(spiel.daten.skillgruppen.brauen.sets, ["brauen_allgemein", "hygiene", "getreide", "fruechte", "honig_und_zucker", "kraeuter_und_wuerze", "hefen_und_kulturen", "sumerische_tradition", "spontane_gaerung", "reinheitsgebot", "rezeptur"]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  const voll = (name) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  const verderben = spiel.daten.regeln.brauen.verderben, misslingen = spiel.daten.regeln.brauen.absud.misslingen;
  assert.equal(modifiziert(spiel, ninkasi, "brauen.verderben", verderben), verderben);
  voll(lehrling);
  assert.equal(modifiziert(spiel, ninkasi, "brauen.verderben", verderben), verderben / 2, "Lehrling: der Sud verdirbt halb so oft");
  assert.equal(modifiziert(spiel, ninkasi, "brauen.misslingen", misslingen), misslingen / 2, "und der Absud misslingt halb so oft");
  const namen = wirkungsnamenVon(spiel.daten);
  assert.deepEqual(wirkungDerBrauerin(spiel, ninkasi, {}), {}, "ohne Geselle wirkt der Sud wie gebraut");
  voll(geselle);
  assert.deepEqual(wirkungDerBrauerin(spiel, ninkasi, {}), Object.fromEntries(namen.map((name) => [name, 150])), "Geselle: jede Wirkung 150 %");
  assert.deepEqual(wirkungDerBrauerin(spiel, ninkasi, { schule: "irgendeine" }), Object.fromEntries(namen.map((name) => [name, 150])), "unabhängig von der Schule");
  assert.equal(modifiziert(spiel, ninkasi, "brauen.maechtigkeit", 100), 150, "der Absud anderthalbmal so mächtig");
  voll(meister);
  assert.equal(modifiziert(spiel, ninkasi, "brauen.haltbarkeit", 1000), 1500, "Meister: jede Stufe des Reifens anderthalbmal so lang");

  // göttlich: ohne echten Kessel braut Ninkasi aus der Hand, Stufe 1 eine Portion, Stufe 5 fünf
  assert.deepEqual(kesselUm(spiel, ninkasi), [], "zu Beginn kein Kessel in der Nähe");
  stufeSetzen(ninkasi, goettlich, schwellenVon(spiel, skillVon(spiel, goettlich))[0]);
  const { x, y } = ninkasi.position;
  assert.deepEqual(kesselUm(spiel, ninkasi), [{ x, y, kessel: { portionen: 1 }, hand: true }]);
  voll(goettlich);
  assert.equal(kesselUm(spiel, ninkasi)[0].kessel.portionen, 5);
});

test("Grundgerüst Hygiene: zwei Tiers, mit Brauen allgemein ein Viertel des Verderbens, der Geselle rettet drei Viertel ins Saure", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "hygiene");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2]);
  const [lehrling, geselle] = tiers;
  assert.deepEqual([skillVon(spiel, lehrling).primaer, skillVon(spiel, lehrling).sekundaer], ["klugheit", "braukunde"]);
  const voll = (name) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[4]);
  voll(lehrling);
  assert.equal(modifiziert(spiel, ninkasi, "brauen.verderben", 100), 50, "Lehrling: halb so oft verdorben");
  voll("brauen_allgemein_lehrling");
  assert.equal(modifiziert(spiel, ninkasi, "brauen.verderben", 100), 25, "mit Brauen allgemein multipliziert: ein Viertel");
  assert.equal(modifiziert(spiel, ninkasi, "brauen.retten", 0), 0, "ohne Geselle wird nichts gerettet");
  stufeSetzen(ninkasi, geselle, schwellenVon(spiel, skillVon(spiel, geselle))[0]);
  const jeStufe = skillVon(spiel, geselle).jeStufe[0].betrag;
  assert.equal(modifiziert(spiel, ninkasi, "brauen.retten", 0), jeStufe, "Geselle 1");
  voll(geselle);
  assert.equal(modifiziert(spiel, ninkasi, "brauen.retten", 0), 5 * jeStufe, "Geselle 5");
  assert.ok(5 * jeStufe < 100, "ein Restrisiko bleibt");
});

test("Grundgerüst Sumerische Tradition: vier Tiers, nur mit der Schule; seltener verdorben und sauer, stärker, höhere Güte, zweite Portionen", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const schule = "sumerische_tradition";
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "sumerische_tradition");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  assert.deepEqual([skillVon(spiel, lehrling).primaer, skillVon(spiel, lehrling).sekundaer], ["braukunde", "sinnlichkeit"]);
  assert.deepEqual(skillVon(spiel, lehrling).voraussetzungen, [{ skill: "brauen_allgemein_lehrling", stufe: 3 }]);
  assert.deepEqual(skillVon(spiel, meister).voraussetzungen, [{ skill: "brauen_allgemein_geselle", stufe: 3 }]);
  assert.ok(spiel.daten.brauschulen[schule], "die Schule, deren Name der Tag ist, gibt es");
  const stufe = (name, zahl) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[zahl - 1]);
  const mit = (ziel, grund) => modifiziert(spiel, ninkasi, ziel, grund, { tags: [schule] });

  stufe(lehrling, 1);
  assert.deepEqual([mit("brauen.verderben", 100), mit("brauen.sauer", 100)], [90, 90], "Lehrling 1");
  stufe(lehrling, 5);
  assert.deepEqual([mit("brauen.verderben", 100), mit("brauen.sauer", 100)], [50, 50], "Lehrling 5: halb so oft verdorben und sauer");
  assert.equal(modifiziert(spiel, ninkasi, "brauen.verderben", 100, { tags: ["reinheitsgebot"] }), 100, "mit einer anderen Schule nichts");

  stufe(geselle, 5);
  assert.equal(wirkungDerBrauerin(spiel, ninkasi, { schule }).mp, 125, "Geselle 5: ein Viertel stärker");
  assert.deepEqual(wirkungDerBrauerin(spiel, ninkasi, {}), {}, "frei gebraut nichts");

  stufe(meister, 1);
  assert.equal(gueteDerBrauerin(spiel, ninkasi, 60, schule), 63);
  stufe(meister, 5);
  assert.equal(gueteDerBrauerin(spiel, ninkasi, 60, schule), 75);
  assert.equal(gueteDerBrauerin(spiel, ninkasi, 90, schule), 100, "höchstens 100");
  assert.equal(gueteDerBrauerin(spiel, ninkasi, 60), 60, "frei gebraut nichts");

  stufe(goettlich, 1);
  assert.equal(ueberflussChance(spiel, ninkasi, schule), 10);
  stufe(goettlich, 5);
  assert.equal(ueberflussChance(spiel, ninkasi, schule), 50);
  assert.equal(ueberflussChance(spiel, ninkasi), 0, "frei gebraut nichts");
});

test("Grundgerüst Rezeptur: vier Tiers, halbe Streuung und mehr Güte, Abwandeln, Nachsteuern, Eigene Handschrift", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "rezeptur");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  assert.deepEqual([skillVon(spiel, lehrling).primaer, skillVon(spiel, lehrling).sekundaer], ["klugheit", "braukunde"]);
  assert.deepEqual(skillVon(spiel, lehrling).voraussetzungen, [{ skill: "brauen_allgemein_lehrling", stufe: 3 }]);
  assert.deepEqual(skillVon(spiel, meister).voraussetzungen, [{ skill: "brauen_allgemein_geselle", stufe: 3 }]);
  const stufe = (name, zahl) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[zahl - 1]);
  const jeStufe = (name, wert) => [1, 5].map((zahl) => (stufe(name, zahl), wert()));

  assert.deepEqual([abwandelnAnteil(spiel, ninkasi), modifiziert(spiel, ninkasi, "brauen.nachsteuern", 0), handschriftChance(spiel, ninkasi)], [0, 0, 0]);
  assert.deepEqual(jeStufe(lehrling, () => [modifiziert(spiel, ninkasi, "brauen.unschaerfe", 100), gueteDerBrauerin(spiel, ninkasi, 80), gueteDerBrauerin(spiel, ninkasi, 80, "sumerische_tradition")]), [[90, 82, 82], [50, 90, 90]], "mit jeder Schule und ohne");
  assert.equal(gueteDerBrauerin(spiel, ninkasi, 95), 100, "höchstens 100");
  assert.deepEqual(jeStufe(geselle, () => abwandelnAnteil(spiel, ninkasi)), [20, 100]);
  assert.deepEqual(jeStufe(meister, () => modifiziert(spiel, ninkasi, "brauen.nachsteuern", 0)), [2, 10]);
  assert.deepEqual(jeStufe(goettlich, () => handschriftChance(spiel, ninkasi)), [20, 100]);
});

test("Grundgerüst Getreide: vier Tiers; mehr Extrakt, Wirkung und Güte nach Anteil, rohe Gerste wird stark wie Malz", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "getreide");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  assert.deepEqual([skillVon(spiel, lehrling).primaer, skillVon(spiel, lehrling).sekundaer], ["braukunde", "klugheit"]);
  assert.deepEqual(skillVon(spiel, lehrling).voraussetzungen, [{ skill: "brauen_allgemein_lehrling", stufe: 3 }]);
  assert.deepEqual(skillVon(spiel, meister).voraussetzungen, [{ skill: "brauen_allgemein_geselle", stufe: 3 }]);
  const stufe = (name, zahl) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[zahl - 1]);
  const jeStufe = (name, wert) => [1, 5].map((zahl) => (stufe(name, zahl), wert()));
  const extrakt = (typ) => extraktDerBrauerin(spiel, ninkasi, typ);
  const { gerstenmalz, gerste, datteln } = spiel.daten.gegenstaende;
  const rein = [{ typ: "gerstenmalz", menge: 2 }], gemischt = [{ typ: "bierbrot", menge: 2 }, { typ: "datteln", menge: 1 }];

  assert.deepEqual(jeStufe(goettlich, () => extrakt("gerste")), [32, gerste.zutat.vermaelzt], "rohe Gerste holt auf Malz auf");
  assert.equal(extrakt("gerstenmalz"), gerstenmalz.zutat.extrakt, "Malz ist schon vermälzt");
  assert.deepEqual(jeStufe(lehrling, () => extrakt("gerstenmalz")), [84, 100]);
  assert.deepEqual([extrakt("gerste"), extrakt("datteln")], [100, datteln.zutat.extrakt], "erst die Stärke, dann die Ausbeute; Früchte bleiben");
  const wirkung = () => [rein, gemischt].map((zutaten) => rohstoffModifikatoren(spiel, ninkasi, zutaten)[0]?.betrag ?? 0);
  assert.deepEqual(wirkung(), [0, 0]);
  assert.deepEqual(jeStufe(geselle, wirkung), [[5, 3], [25, 16]]);
  assert.deepEqual(jeStufe(meister, () => [rein, gemischt].map((zutaten) => gueteDerBrauerin(spiel, ninkasi, 80, null, null, zutaten))), [[82, 81], [90, 86]]);
});

test("Grundgerüst Früchte: vier Tiers; mehr Extrakt, Wirkung, Güte und MP nach Anteil, auch als Beigabe ab Stufe 1", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "fruechte");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  assert.deepEqual([skillVon(spiel, lehrling).primaer, skillVon(spiel, lehrling).sekundaer], ["braukunde", "sinnlichkeit"]);
  assert.deepEqual(skillVon(spiel, lehrling).voraussetzungen, [{ skill: "brauen_allgemein_lehrling", stufe: 3 }]);
  assert.deepEqual(skillVon(spiel, meister).voraussetzungen, [{ skill: "brauen_allgemein_geselle", stufe: 3 }]);
  const jeStufe = (name, wert) => [1, 5].map((zahl) => (stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[zahl - 1]), wert()));
  const { gerstenmalz } = spiel.daten.gegenstaende;
  const drittel = [{ typ: "bierbrot", menge: 2 }, { typ: "datteln", menge: 1 }], viel = [{ typ: "gerstenmalz", menge: 1 }, { typ: "granataepfel", menge: 2 }];
  const einzelne = [{ typ: "gerstenmalz", menge: 8 }, { typ: "datteln", menge: 1 }];
  const wirkung = (ziel) => [drittel, viel].map((zutaten) => rohstoffModifikatoren(spiel, ninkasi, zutaten).find((modifikator) => modifikator.ziel === ziel)?.betrag ?? 0);

  assert.deepEqual(jeStufe(lehrling, () => ["datteln", "feigen", "granataepfel", "gerstenmalz"].map((typ) => extraktDerBrauerin(spiel, ninkasi, typ))),
    [[95, 74, 53, gerstenmalz.zutat.extrakt], [113, 88, 63, gerstenmalz.zutat.extrakt]], "nur Früchte");
  assert.deepEqual(jeStufe(geselle, () => wirkung("brauen.wirkung")), [[1, 3], [8, 16]]);
  assert.deepEqual(jeStufe(meister, () => [drittel, viel].map((zutaten) => gueteDerBrauerin(spiel, ninkasi, 80, null, null, zutaten))), [[81, 82], [85, 90]]);
  assert.deepEqual(wirkung("brauen.wirkung.mp"), [0, 0]);
  assert.deepEqual(jeStufe(goettlich, () => wirkung("brauen.wirkung.mp")), [[6, 13], [33, 66]]);
  assert.equal(rohstoffModifikatoren(spiel, ninkasi, einzelne).find(({ ziel }) => ziel === "brauen.wirkung.mp").betrag, 11, "eine einzelne Dattel hebt keinen ganzen Sud");
});

test("Grundgerüst Honig und Zucker: vier Tiers; mehr Extrakt, Wirkung, Güte und Heilung über die Zeit nach Anteil", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "honig_und_zucker");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  assert.deepEqual([skillVon(spiel, lehrling).primaer, skillVon(spiel, lehrling).sekundaer], ["braukunde", "trinkfestigkeit"]);
  assert.deepEqual(skillVon(spiel, lehrling).voraussetzungen, [{ skill: "brauen_allgemein_lehrling", stufe: 3 }]);
  assert.deepEqual(skillVon(spiel, meister).voraussetzungen, [{ skill: "brauen_allgemein_geselle", stufe: 3 }]);
  const jeStufe = (name, wert) => [1, 5].map((zahl) => (stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[zahl - 1]), wert()));
  const { datteln } = spiel.daten.gegenstaende;
  const drittel = [{ typ: "gerstenmalz", menge: 2 }, { typ: "honig", menge: 1 }], viel = [{ typ: "gerstenmalz", menge: 1 }, { typ: "dattelsirup", menge: 2 }];
  const wirkung = (ziel) => [drittel, viel].map((zutaten) => rohstoffModifikatoren(spiel, ninkasi, zutaten).find((modifikator) => modifikator.ziel === ziel)?.betrag ?? 0);

  assert.deepEqual(jeStufe(lehrling, () => ["honig", "dattelsirup", "datteln"].map((typ) => extraktDerBrauerin(spiel, ninkasi, typ))),
    [[105, 116, datteln.zutat.extrakt], [125, 138, datteln.zutat.extrakt]], "Sirup ist Zucker, Datteln sind Früchte");
  assert.deepEqual(jeStufe(geselle, () => wirkung("brauen.wirkung")), [[1, 3], [8, 16]]);
  assert.deepEqual(jeStufe(meister, () => [drittel, viel].map((zutaten) => gueteDerBrauerin(spiel, ninkasi, 80, null, null, zutaten))), [[81, 82], [85, 90]]);
  assert.deepEqual(wirkung("brauen.wirkung.gestaerkt"), [0, 0]);
  assert.deepEqual(jeStufe(goettlich, () => wirkung("brauen.wirkung.gestaerkt")), [[6, 13], [33, 66]]);
});

test("Grundgerüst Kräuter und Würze: vier Tiers; Kräuterkunde und PP, Gehalt der festen Wirkung, Güte, eine zweite Wirkung", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "kraeuter_und_wuerze");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  assert.deepEqual([skillVon(spiel, lehrling).primaer, skillVon(spiel, lehrling).sekundaer], ["braukunde", "sinnlichkeit"]);
  assert.deepEqual(skillVon(spiel, lehrling).voraussetzungen, [{ skill: "brauen_allgemein_lehrling", stufe: 3 }]);
  assert.deepEqual(skillVon(spiel, meister).voraussetzungen, [{ skill: "brauen_allgemein_geselle", stufe: 3 }]);
  const jeStufe = (name, wert) => [1, 5].map((zahl) => (stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[zahl - 1]), wert()));
  const gruit = [{ typ: "gerstenmalz", menge: 2 }, { typ: "senfsaat", menge: 1 }], kraeftig = [{ typ: "gerstenmalz", menge: 2 }, { typ: "wacholder", menge: 1 }, { typ: "kuemmel", menge: 1 }];
  const umfeld = { zutaten: ["gerstenmalz", "senfsaat", "kuemmel"] };
  const zusaetze = () => zusaetzeDerBrauerin(spiel, ninkasi, { ...umfeld, gehalte: { angefeuert: 20, witterung: 10 } });
  const { angefeuert, witterung } = spiel.daten.zustaende;

  assert.deepEqual(jeStufe(lehrling, () => [kraeuterkundeVon(spiel, ninkasi), wirkungDerBrauerin(spiel, ninkasi, umfeld)]), [[20, { pp: 110 }], [100, { pp: 150 }]]);
  assert.deepEqual(jeStufe(geselle, () => modifiziert(spiel, ninkasi, "brauen.zusatzgehalt", 100)), [110, 150]);
  assert.deepEqual(jeStufe(meister, () => [gruit, kraeftig].map((zutaten) => gueteDerBrauerin(spiel, ninkasi, 80, null, null, zutaten))), [[81, 82], [86, 90]]);
  assert.deepEqual(zusaetze(), { angefeuert: { gehalt: 20, dauer: angefeuert.dauer } }, "ohne den göttlichen Tier nur die stärkste");
  assert.deepEqual(jeStufe(goettlich, () => zusaetze().witterung.dauer), [witterung.dauer / 5, witterung.dauer]);
});

test("Grundgerüst Hefen und Kulturen: vier Tiers; mehr Vergärung und Alkohol, Veredeln, Güte nur mit eigener Kultur, Mutation", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  ninkasi.kulturen = ["wilde_hefe"];
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === "hefen_und_kulturen");
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  assert.deepEqual([skillVon(spiel, lehrling).primaer, skillVon(spiel, lehrling).sekundaer], ["braukunde", "sinnlichkeit"]);
  assert.deepEqual(skillVon(spiel, lehrling).voraussetzungen, [{ skill: "brauen_allgemein_lehrling", stufe: 3 }]);
  assert.deepEqual(skillVon(spiel, meister).voraussetzungen, [{ skill: "brauen_allgemein_geselle", stufe: 3 }]);
  const stufe = (name, zahl) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[zahl - 1]);
  const jeStufe = (name, wert) => [1, 5].map((zahl) => (stufe(name, zahl), wert()));

  const grund = spiel.daten.kulturen.wilde_hefe;
  const gaerung = () => { const { vergaerung, vertraegt } = kulturDerBrauerin(spiel, ninkasi, "wilde_hefe"); return [vergaerung, vertraegt]; };
  assert.deepEqual(gaerung(), [grund.vergaerung, grund.vertraegt]);
  assert.deepEqual(jeStufe(lehrling, gaerung), [[63, 66], [75, 90]]);
  const flora = { vergaerung: 90, vertraegt: 50, verderben: 5, aromen: {} };
  assert.deepEqual([kulturDerBrauerin(spiel, ninkasi, "spontan", { flora })].map(({ vergaerung, vertraegt }) => [vergaerung, vertraegt]), [[100, 75]], "auch die Flora, höchstens 100 %");

  ninkasi.kulturgebrauch = { wilde_hefe: 1000 };
  assert.equal(veredelungVon(spiel, ninkasi, "wilde_hefe").grad, 0, "ohne Geselle schläft der Gebrauch");
  assert.deepEqual(jeStufe(geselle, () => veredelungVon(spiel, ninkasi, "wilde_hefe").grad), [1, 5]);
  const veredelt = kulturDerBrauerin(spiel, ninkasi, "wilde_hefe");
  assert.deepEqual([veredelt.verderben, veredelt.modifikatoren.at(-1).betrag], [grund.verderben - 5, 25]);

  assert.deepEqual(jeStufe(meister, () => ["wilde_hefe", "spontan", null].map((kultur) => gueteDerBrauerin(spiel, ninkasi, 80, null, kultur))), [[82, 80, 80], [90, 80, 80]], "nur mit eigener Kultur");
  assert.equal(mutationsChance(spiel, ninkasi), 0);
  assert.deepEqual(jeStufe(goettlich, () => mutationsChance(spiel, ninkasi)), [3, 15]);
});

test("Grundgerüst Reinheitsgebot: vier Tiers, nur mit der Schule; seltener sauer, stärker, höhere Güte, göttlich über 100", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const schule = "reinheitsgebot", andere = "sumerische_tradition";
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === schule);
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  assert.deepEqual([skillVon(spiel, lehrling).primaer, skillVon(spiel, lehrling).sekundaer], ["braukunde", "klugheit"]);
  assert.deepEqual(skillVon(spiel, lehrling).voraussetzungen, [{ skill: "brauen_allgemein_lehrling", stufe: 3 }]);
  assert.deepEqual(skillVon(spiel, meister).voraussetzungen, [{ skill: "brauen_allgemein_geselle", stufe: 3 }]);
  assert.ok(spiel.daten.brauschulen[schule], "die Schule, deren Name der Tag ist, gibt es");
  const stufe = (name, zahl) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[zahl - 1]);
  const jeStufe = (name, wert) => [1, 5].map((zahl) => (stufe(name, zahl), wert()));
  const mit = (ziel, tag) => modifiziert(spiel, ninkasi, ziel, 100, { tags: [tag] });
  const guete = (grund, tag = schule) => gueteDerBrauerin(spiel, ninkasi, grund, tag);

  assert.deepEqual(jeStufe(lehrling, () => [mit("brauen.sauer", schule), mit("brauen.verderben", schule), mit("brauen.sauer", andere)]), [[85, 100, 100], [25, 100, 100]], "nur das Sauerwerden, nur mit der Schule");
  assert.deepEqual(jeStufe(geselle, () => wirkungDerBrauerin(spiel, ninkasi, { schule }).mp), [105, 125]);
  assert.deepEqual(wirkungDerBrauerin(spiel, ninkasi, {}), {}, "frei gebraut nichts");
  assert.deepEqual(jeStufe(meister, () => [guete(60), guete(95), guete(60, andere)]), [[64, 99, 60], [80, 100, 60]], "bis zum Meister höchstens 100");
  assert.deepEqual(jeStufe(goettlich, () => [guete(60), guete(100), guete(100, andere), guete(100, null)]), [[85, 105, 100, 100], [105, 125, 100, 100]], "die Grenze steigt nur mit der Schule");
});

test("Grundgerüst Spontane Gärung: vier Tiers, nur mit der Schule; seltener verdorben, prächtiger, öfter prächtig, Launen", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const schule = "spontane_gaerung";
  const tiers = Object.keys(spiel.daten.skills).filter((name) => skillVon(spiel, name).set === schule);
  assert.deepEqual(tiers.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  const [lehrling, geselle, meister, goettlich] = tiers;
  assert.deepEqual([skillVon(spiel, lehrling).primaer, skillVon(spiel, lehrling).sekundaer], ["braukunde", "trinkfestigkeit"]);
  assert.deepEqual(skillVon(spiel, lehrling).voraussetzungen, [{ skill: "brauen_allgemein_lehrling", stufe: 3 }]);
  assert.deepEqual(skillVon(spiel, meister).voraussetzungen, [{ skill: "brauen_allgemein_geselle", stufe: 3 }]);
  const stufe = (name, zahl) => stufeSetzen(ninkasi, name, schwellenVon(spiel, skillVon(spiel, name))[zahl - 1]);
  const chancen = () => ausreisserDerSchule(spiel, ninkasi, schule);

  assert.deepEqual(chancen(), { praechtig: 25, fade: 25, plus: 50, minus: 50, laune: 0 }, "ohne Skill im Mittel ausgeglichen");
  stufe(lehrling, 5);
  assert.equal(modifiziert(spiel, ninkasi, "brauen.verderben", 100, { tags: [schule] }), 50, "Lehrling 5: halb so oft verdorben");
  assert.equal(modifiziert(spiel, ninkasi, "brauen.verderben", 100, { tags: ["sumerische_tradition"] }), 100, "mit einer anderen Schule nichts");
  stufe(geselle, 1);
  assert.equal(chancen().plus, 70);
  stufe(geselle, 5);
  assert.deepEqual([chancen().plus, chancen().minus], [150, 50], "fade Sude bleiben, wie sie sind");
  stufe(meister, 1);
  assert.deepEqual([chancen().praechtig, chancen().fade], [28, 22]);
  stufe(meister, 5);
  assert.deepEqual([chancen().praechtig, chancen().fade], [40, 10], "die Zahl der Ausreißer bleibt");
  stufe(goettlich, 1);
  assert.equal(chancen().laune, 20);
  stufe(goettlich, 5);
  assert.equal(chancen().laune, 100);
  assert.equal(ausreisserDerSchule(spiel, ninkasi, "sumerische_tradition"), null, "andere Schulen kennen keine Ausreißer");
  assert.equal(ausreisserDerSchule(spiel, ninkasi, null), null);
});
