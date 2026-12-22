// Fensterstapel (eingabe/fenster.js), Skillfenster (eingabe/charakter.js), Charaktererstellung (eingabe/erstellung.js)
// und die Anzeige aller Fenster mit dem Spielinhalt (anzeige/fenster.js, anzeige/charakterfenster.js)
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { rohdaten, texteDe } from "../src/inhalt.js";
import grammatikDe from "../sprache/de/grammatik.js";
import belegung from "../src/eingabe/belegung.js";
import { miniSpiel, lernendeSpielerin, gegenstandTragen } from "./hilfen.js";
import { datenLaden, neuesSpiel, befehlGeben } from "../src/kern/spiel.js";
import { spielerin, positionSetzen } from "../src/kern/zustand.js";
import { modifikatorHinzufuegen } from "../src/kern/werte.js";
import { gelaendeAuf } from "../src/welt/karte.js";
import { braufensterOeffnen } from "../src/eingabe/brauen.js";
import "../src/anzeige/braufenster.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { skillUebersicht, stufeVon, bezahlbareStufe, eigenschaftenPruefen } from "../src/systeme/skills.js";
import { fensterartAnmelden, fensterOeffnen, fensterTaste, oberstesFenster } from "../src/eingabe/fenster.js";
import "../src/eingabe/inventar.js";
import "../src/eingabe/faehigkeiten.js";
import "../src/eingabe/hilfe.js";
import { charakterTaste, charakterfensterOeffnen, zielstufe, skillzeilen, skillgliederung } from "../src/eingabe/charakter.js";
import { erstellungOeffnen, erstellungTaste, restpunkte, vorgabeEigenschaften } from "../src/eingabe/erstellung.js";
import { fensterHtml } from "../src/anzeige/fenster.js";
import "../src/anzeige/charakterfenster.js";
import { erstelleTexte } from "../src/anzeige/texte.js";
import { erstelleGrammatik } from "../src/anzeige/grammatik.js";

const grammatik = erstelleGrammatik(grammatikDe);
const texte = erstelleTexte(texteDe, grammatik);
const daten = datenLaden(rohdaten, { texte: texteDe, nomenPruefen: grammatik.pruefen });

const taste = (code, zeichen, umschalt = false) => ({ code, zeichen, umschalt });

// Testfensterart: zählt Tasten, Esc schließt, O legt ein zweites auf, W gibt eine Auswahl zurück
fensterartAnmelden("testfenster", {
  taste(zustand, eingabe) {
    if (eingabe.code === "Escape") return { zustand: null };
    if (eingabe.code === "KeyO") return { zustand, oeffnen: { art: "testfenster", zustand: { tasten: 0 } } };
    if (eingabe.code === "KeyW") return { zustand, auswahl: { zweck: "test" } };
    return { zustand: { tasten: zustand.tasten + 1 }, befehl: { art: "warten" } };
  },
});

test("Fensterstapel: das oberste bekommt die Taste, null schließt, oeffnen legt auf, Auswahl leert den Stapel", () => {
  let stapel = fensterOeffnen([], "testfenster", { tasten: 0 });
  let ergebnis = fensterTaste(stapel, taste("KeyA", "a"), {});
  assert.deepEqual(ergebnis, { stapel: [{ art: "testfenster", zustand: { tasten: 1 } }], befehl: { art: "warten" } });
  stapel = fensterTaste(ergebnis.stapel, taste("KeyO", "o"), {}).stapel;
  assert.equal(stapel.length, 2);
  assert.deepEqual(oberstesFenster(stapel).zustand, { tasten: 0 });
  stapel = fensterTaste(stapel, taste("Escape"), {}).stapel;
  assert.deepEqual(stapel, [{ art: "testfenster", zustand: { tasten: 1 } }], "nur das oberste schließt");
  stapel = fensterTaste(fensterTaste(stapel, taste("KeyO", "o"), {}).stapel, taste("KeyW", "w"), {});
  assert.deepEqual(stapel, { stapel: [], auswahl: { zweck: "test" } });
  assert.deepEqual(fensterTaste([], taste("KeyA", "a"), {}), { stapel: [] });
  assert.equal(oberstesFenster([]), null);
  assert.throws(() => fensterOeffnen([], "gibt_es_nicht"), /Unbekannte Fensterart/);
});

const KARTE = ["#######", "#.....#", "#######"];
const SKILLS = {
  kraft_grund: { text: "s.kraft", set: "kraft", tier: 1, primaer: "koerperlichkeit", sekundaer: "gewandtheit", jeStufe: [{ ziel: "lp", art: "prozent", betrag: 5 }] },
  kraft_experte: { text: "s.kraft2", set: "kraft", tier: 2, primaer: "koerperlichkeit", sekundaer: "gewandtheit" },
  geheim: { text: "s.geheim", set: "geheim", tier: 1, primaer: "braukunde", sekundaer: "klugheit", freischaltung: true },
};

function aufstellen() {
  const spiel = miniSpiel(KARTE, { skills: SKILLS });
  const ninkasi = lernendeSpielerin(spiel, 1, 1);
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  return { spiel, ninkasi };
}

// Einstellungen des Skillfensters: Set kraft offen, gesperrte Skills sichtbar
const KRAFT_OFFEN = { skillsetsOffen: { kraft: true }, gesperrteSkillsZeigen: true };

test("Skillfenster: wählen mit Pfeilen, Enter bis zur nächsten Stufe, Umschalt+Enter bis Stufe 5", () => {
  const { spiel, ninkasi } = aufstellen();
  let zustand = charakterfensterOeffnen();
  assert.deepEqual(skillUebersicht(spiel, ninkasi).map((eintrag) => eintrag.name), ["kraft_grund", "kraft_experte"], "nicht freigeschaltet bleibt unsichtbar");
  zustand = charakterTaste(zustand, taste("ArrowDown"), spiel, KRAFT_OFFEN).zustand;
  assert.equal(zustand.gewaehlt, "skill:kraft_experte", "ohne Wahl gilt der erste Skill als gewählt");
  zustand = charakterTaste(zustand, taste("KeyJ", "j"), spiel, KRAFT_OFFEN).zustand;
  assert.equal(zustand.gewaehlt, "skill:kraft_experte", "am Ende bleibt die Wahl stehen");
  assert.equal(charakterTaste(zustand, taste("Enter"), spiel, KRAFT_OFFEN).grund, "skill_voraussetzung", "gesperrt: nichts verteilt");
  zustand = charakterTaste(zustand, taste("KeyK", "k"), spiel, KRAFT_OFFEN).zustand;
  assert.equal(zustand.gewaehlt, "skill:kraft_grund");
  const naechste = charakterTaste(zustand, taste("Enter"), spiel, KRAFT_OFFEN);
  assert.deepEqual(naechste.befehl, { art: "lernen", skill: "kraft_grund", stufe: 1 });
  assert.ok(befehlGeben(spiel, naechste.befehl).ok);
  assert.equal(stufeVon(spiel, ninkasi, "kraft_grund"), 1);
  const alles = charakterTaste(zustand, taste("Enter", undefined, true), spiel, KRAFT_OFFEN);
  assert.equal(alles.befehl.stufe, bezahlbareStufe(spiel, ninkasi, "kraft_grund"), "Umschalt+Enter: die höchste bezahlbare Stufe");
  assert.ok(alles.befehl.stufe < 5, "300 Start-EP reichen nicht bis Stufe 5");
});

test("Skillfenster: Zeilen nach Set, verborgen sind gesperrte und auf Wunsch vollendete, offen nach Wahl oder Gelerntem", () => {
  const eintrag = (name, set, stufe, gesperrt = null) => ({ name, set, stufe, gesperrt });
  const uebersicht = [eintrag("a1", "a", 1), eintrag("a2", "a", 0, "skill_voraussetzung"), eintrag("a3", "a", 5, "hoechststufe"), eintrag("b1", "b", 0)];
  const schluessel = (einstellungen) => skillzeilen(uebersicht, einstellungen).map((zeile) => zeile.schluessel);
  assert.deepEqual(schluessel({}), ["set:a", "skill:a1", "set:b"], "a offen (gelernt), b zu; gesperrte und vollendete verborgen");
  assert.deepEqual(schluessel({ vollendeteSkillsZeigen: true }), ["set:a", "skill:a1", "skill:a3", "set:b"]);
  assert.deepEqual(schluessel({ gesperrteSkillsZeigen: true, vollendeteSkillsZeigen: true, skillsetsOffen: { a: false, b: true } }), ["set:a", "set:b", "skill:b1"], "die gemerkte Wahl geht vor");
  const gruppen = { leer: { text: "g.leer", sets: [] }, zweite: { text: "g.zweite", sets: ["b", "a"] } };
  assert.deepEqual(skillgliederung(uebersicht, {}, gruppen).map((gruppe) => [gruppe.gruppe, gruppe.zeilen.map((zeile) => zeile.schluessel)]),
    [["leer", []], ["zweite", ["set:b", "set:a", "skill:a1"]]], "Gruppen in ihrer Reihenfolge, auch leer, die Sets nach der Gruppe");
  assert.equal(skillgliederung(uebersicht, {}, { leer: gruppen.leer }).at(-1).gruppe, null, "Sets ohne Gruppe zuletzt");
  const kopf = skillzeilen(uebersicht, {})[0];
  assert.deepEqual([kopf.gelernt, kopf.anzahl, kopf.verborgen], [2, 3, 2]);
});

test("Skillfenster: links und rechts klappen, Enter auf dem Kopf schaltet um, g und v schalten die Einstellungen", () => {
  const { spiel } = aufstellen();
  const zu = charakterTaste(charakterfensterOeffnen(), taste("ArrowLeft"), spiel, KRAFT_OFFEN);
  assert.equal(zu.zustand.gewaehlt, "set:kraft", "die Wahl springt auf den Kopf");
  assert.equal(zu.einstellungen.skillsetsOffen.kraft, false);
  const auf = charakterTaste(zu.zustand, taste("Enter"), spiel, zu.einstellungen);
  assert.equal(auf.einstellungen.skillsetsOffen.kraft, true);
  assert.equal(charakterTaste(zu.zustand, taste("KeyL", "l"), spiel, zu.einstellungen).einstellungen.skillsetsOffen.kraft, true);
  assert.equal(charakterTaste(charakterfensterOeffnen(), taste("KeyG", "g"), spiel, KRAFT_OFFEN).einstellungen.gesperrteSkillsZeigen, false);
  assert.equal(charakterTaste(charakterfensterOeffnen(), taste("KeyV", "v"), spiel, {}).einstellungen.vollendeteSkillsZeigen, true);
  const ohneGesperrte = { skillsetsOffen: { kraft: true } };
  assert.equal(charakterTaste({ gewaehlt: "skill:kraft_experte", eingabe: "" }, taste("ArrowUp"), spiel, ohneGesperrte).zustand.gewaehlt, "set:kraft", "verborgener Skill: die Wahl steht auf dem Kopf seines Sets");
});

test("Skillfenster: reichen die EP nicht für die nächste Stufe, wird nichts verteilt; Esc schließt", () => {
  const { spiel, ninkasi } = aufstellen();
  ninkasi.epGuthaben = 66;
  assert.equal(charakterTaste(charakterfensterOeffnen(), taste("Enter"), spiel, KRAFT_OFFEN).grund, "zu_wenig_ep", "67 EP bis Stufe 1");
  assert.equal(charakterTaste(charakterfensterOeffnen(), taste("Enter", undefined, true), spiel, KRAFT_OFFEN).grund, "zu_wenig_ep");
  assert.equal(charakterTaste(charakterfensterOeffnen(), taste("Digit5", "5"), spiel, KRAFT_OFFEN).zustand.eingabe, undefined, "keine Zahl mehr");
  assert.equal(charakterTaste(charakterfensterOeffnen(), taste("Escape"), spiel, KRAFT_OFFEN).zustand, null);
});

test("Skillfenster: Bild auf und ab springen von Set zu Set, Pos1 und Ende an die Ränder", () => {
  const viele = Object.fromEntries(Array.from({ length: 6 }, (_, nummer) => [`s${nummer}`, { text: `s.${nummer}`, set: `set${nummer % 3}`, tier: 1, primaer: "klugheit", sekundaer: "braukunde" }]));
  const spiel = miniSpiel(KARTE, { skills: viele });
  lernendeSpielerin(spiel, 1, 1);
  const offen = { skillsetsOffen: { set0: true, set1: true, set2: true } };
  let zustand = charakterTaste(charakterfensterOeffnen(), taste("PageDown"), spiel, offen).zustand;
  assert.equal(zustand.gewaehlt, "set:set1");
  zustand = charakterTaste(zustand, taste("PageDown"), spiel, offen).zustand;
  assert.equal(zustand.gewaehlt, "set:set2");
  assert.equal(charakterTaste(zustand, taste("PageDown"), spiel, offen).zustand.gewaehlt, "skill:s5", "nach dem letzten Set ans Ende");
  assert.equal(charakterTaste(zustand, taste("PageUp"), spiel, offen).zustand.gewaehlt, "set:set1");
  assert.equal(charakterTaste(zustand, taste("Home"), spiel, offen).zustand.gewaehlt, "set:set0");
  assert.equal(charakterTaste(zustand, taste("End"), spiel, offen).zustand.gewaehlt, "skill:s5");
});

test("Zielstufe: Enter die nächste, Umschalt die höchste bezahlbare, mindestens die nächste, höchstens 5", () => {
  const { spiel, ninkasi } = aufstellen();
  const eintrag = skillUebersicht(spiel, ninkasi)[0];
  ninkasi.epGuthaben = 0;
  assert.deepEqual([zielstufe(spiel, ninkasi, eintrag, false), zielstufe(spiel, ninkasi, eintrag, true)], [1, 1]);
  ninkasi.epGuthaben = 100000;
  assert.deepEqual([zielstufe(spiel, ninkasi, eintrag, false), zielstufe(spiel, ninkasi, eintrag, true)], [1, 5]);
  assert.equal(zielstufe(spiel, ninkasi, { ...eintrag, stufe: 5 }, false), 5);
});

test("Charaktererstellung: Grenzen, Restpunkte, ausgewogene Vorgabe, Start nur ohne Rest", () => {
  let zustand = erstellungOeffnen(daten, null);
  assert.deepEqual(zustand.eigenschaften, vorgabeEigenschaften(daten));
  assert.equal(restpunkte(daten, zustand.eigenschaften), 0, "die Vorgabe verteilt alle Punkte");
  assert.equal(erstellungTaste(zustand, taste("ArrowRight"), daten).zustand, zustand, "ohne Rest kein Punkt mehr");
  zustand = erstellungTaste(zustand, taste("ArrowLeft"), daten).zustand;
  assert.equal(zustand.eigenschaften.koerperlichkeit, 13);
  assert.equal(erstellungTaste(zustand, taste("Enter"), daten).grund, "punkte_uebrig");
  zustand = erstellungTaste(zustand, taste("ArrowDown"), daten).zustand;
  zustand = erstellungTaste(zustand, taste("BracketRight", "+"), daten).zustand;
  assert.equal(zustand.eigenschaften.trinkfestigkeit, 15);
  const start = erstellungTaste(zustand, taste("Enter"), daten);
  assert.equal(start.zustand, null);
  assert.equal(eigenschaftenPruefen(daten, start.start.eigenschaften), null);
  assert.equal(erstellungTaste(zustand, taste("ArrowUp"), daten).zustand.gewaehlt, 0);
  // rundherum auf die letzte Zeile, unter den sechs Eigenschaften die Eigenheiten (tests/eigenheiten.test.js)
  const zeilen = Object.keys(daten.eigenschaften).length + Object.keys(daten.eigenheiten).length;
  assert.equal(erstellungTaste({ ...zustand, gewaehlt: 0 }, taste("ArrowUp"), daten).zustand.gewaehlt, zeilen - 1, "rundherum");
  const zurueck = erstellungTaste(zustand, taste("KeyA", "a"), daten).zustand;
  assert.deepEqual(zurueck.eigenschaften, vorgabeEigenschaften(daten));
  const unten = { eigenschaften: { ...zustand.eigenschaften, gewandtheit: 10 }, gewaehlt: 2 };
  assert.equal(erstellungTaste(unten, taste("ArrowLeft"), daten).zustand, unten, "nicht unter 10");
  assert.equal(erstellungTaste(zustand, taste("Escape"), daten).zustand, zustand, "Esc tut nichts");
});

test("Charaktererstellung: eine gültige frühere Verteilung wird übernommen, eine ungültige nicht", () => {
  const frueher = { koerperlichkeit: 20, trinkfestigkeit: 20, gewandtheit: 10, sinnlichkeit: 10, klugheit: 10, braukunde: 10 };
  assert.deepEqual(erstellungOeffnen(daten, frueher).eigenschaften, frueher);
  assert.deepEqual(erstellungOeffnen(daten, { ...frueher, braukunde: 19 }).eigenschaften, vorgabeEigenschaften(daten));
  assert.deepEqual(erstellungOeffnen(daten, "Unsinn").eigenschaften, vorgabeEigenschaften(daten));
});

test("Anzeige: jedes Fenster entsteht mit dem Spielinhalt ohne fehlende Texte", (t) => {
  const warnungen = [];
  t.mock.method(console, "warn", (meldung) => warnungen.push(meldung));
  const spiel = neuesSpiel(daten, 7);
  const ninkasi = spielerin(spiel.zustand);
  const kelle = gegenstandTragen(spiel, ninkasi, { text: "gegenstand.schoepfkelle", haltbarkeit: { aktuell: 3, hoechstens: 10 } });
  const umgebung = { spiel, daten, texte, belegung };
  const zeigen = (art, zustand) => fensterHtml(umgebung, fensterOeffnen([], art, zustand));
  assert.equal(fensterHtml(umgebung, []), "");
  assert.match(zeigen("inventar", { gewaehlt: null }), /Inventar/);
  assert.match(zeigen("inventar", { gewaehlt: kelle.id }), /Haltbarkeit/);
  const kupferkessel = gegenstandTragen(spiel, ninkasi, { typ: "kupferkessel", ...structuredClone(daten.gegenstaende.kupferkessel) });
  const amKessel = zeigen("inventar", { gewaehlt: kupferkessel.id });
  for (const zeile of [/Kessel: 6 Portionen zu je 5 Stück/, /Verderben -10/, /Streuung 80 %/, /Zum Brauen auf den Boden stellen/]) assert.match(amKessel, zeile);
  assert.match(zeigen("faehigkeiten", {}), /Fähigkeiten/);
  ninkasi.faehigkeiten.push("segen_kraft", "fluch_schwaeche");
  assert.match(zeigen("faehigkeiten", { gewaehlt: "segen_kraft" }), /Ninkasi selbst<.*Segen und Fluch \(göttlich\)/s);
  modifikatorHinzufuegen(ninkasi, { ziel: "zusatzziele", art: "plus", betrag: 2, quelle: "test" });
  assert.match(zeigen("faehigkeiten", { gewaehlt: "fluch_schwaeche" }), /6 Felder \(und 2 weitere Ziele\)/);
  assert.match(zeigen("hilfe", {}), /Charakter und Skills/);
  const erstellung = zeigen("erstellung", erstellungOeffnen(daten, null));
  assert.match(erstellung, /Noch zu verteilen/);
  assert.match(erstellung, /Makel und Vorzüge/);
  assert.match(erstellung, /−3 Punkte/, "ein Vorzug kostet Punkte, mit Vorzeichen");
  assert.match(erstellung, /fenster-rahmen schmal/, "ohne Einzelheiten schmal");
  assert.doesNotMatch(erstellung, /fenster-details/);
  const hilfeZurErstellung = fensterHtml(umgebung, fensterOeffnen(fensterOeffnen([], "erstellung", erstellungOeffnen(daten, null)), "hilfe", { thema: "erstellung" }));
  assert.match(hilfeZurErstellung, /Charaktererstellung › Hilfe/);
  assert.match(hilfeZurErstellung, /class="thema"/, "der Text zum Fenster");
  assert.match(hilfeZurErstellung, new RegExp(`du verteilst ${daten.regeln.lernen.eigenschaftPunkte} Punkte`), "die Punkte aus den Regeln, nicht fest im Text");
  assert.doesNotMatch(hilfeZurErstellung, /\{(start|punkte|hoechstens)\}/, "alle Platzhalter gefüllt");
  assert.doesNotMatch(hilfeZurErstellung, /fenster-fuss/, "ohne Fußzeile, ohne Erklärung der Tasten");
  assert.doesNotMatch(hilfeZurErstellung, /Charakter und Skills/, "nicht die ganze Belegung");
  assert.match(hilfeZurErstellung, /fenster-rahmen schmal/);
  const hilfeZumInventar = fensterHtml(umgebung, fensterOeffnen(fensterOeffnen([], "inventar", { gewaehlt: null }), "hilfe", { thema: "inventar" }));
  assert.doesNotMatch(hilfeZumInventar, /class="thema"/, "ohne eigenen Text");
  assert.ok(hilfeZumInventar.includes(texteDe["hilfe.fenster"]), "dafür die allgemeine Erklärung der Fenster");
  assert.match(zeigen("hilfe", {}), /Charakter und Skills/, "die allgemeine Hilfe nennt alle Tasten");
  const alleSkills = skillUebersicht(spiel, ninkasi);
  const alleOffen = { gesperrteSkillsZeigen: true, vollendeteSkillsZeigen: true, skillsetsOffen: Object.fromEntries(alleSkills.map((eintrag) => [eintrag.set, true])) };
  alleSkills.forEach((eintrag) => {
    const html = fensterHtml({ ...umgebung, einstellungen: alleOffen }, fensterOeffnen([], "charakter", { gewaehlt: `skill:${eintrag.name}` }));
    assert.match(html, /Lerntempo/);
  });
  const amKopf = zeigen("charakter", { gewaehlt: `set:${alleSkills[0].set}` });
  assert.match(amKopf, /class="fenster-details"><\/div>/, "auf einer Kopfzeile bleibt die rechte Spalte leer, aber da");
  assert.match(amKopf, /verborgen/);
  assert.match(amKopf, /<li class="skillgruppe">Psi<\/li>/, "auch eine Gruppe ohne Sets steht als Überschrift da");
  // Braufenster am Tonkessel mit Zutaten und Flasche, danach das gebraute Getränk mit seinem Profil im Inventar
  const ebene = spiel.zustand.ebene;
  let kessel = null;
  for (let y = 0; y < ebene.hoehe && !kessel; y++) for (let x = 0; x < ebene.breite && !kessel; x++) if (gelaendeAuf(spiel, x, y)?.kessel) kessel = { x, y };
  positionSetzen(spiel.zustand, ninkasi, kessel);
  ninkasi.kulturen = ["wilde_hefe"]; // Ninkasi beginnt ohne Kultur (src/systeme/kulturen.js)
  const malz = gegenstandTragen(spiel, ninkasi, { typ: "gerstenmalz", ...structuredClone(daten.gegenstaende.gerstenmalz), anzahl: 2 });
  gegenstandTragen(spiel, ninkasi, { typ: "leere_flasche", ...structuredClone(daten.gegenstaende.leere_flasche) });
  assert.doesNotMatch(zeigen("brauen", { ...braufensterOeffnen(spiel).zustand, mengen: { [malz.id]: 2 } }), /netz-umriss/, "im Nebel keine Umrisse");
  spiel.zustand.wissen.zielgebiete = ["gefiltertes_bier", "dunkles_bier"];
  const nurWasser = zeigen("brauen", braufensterOeffnen(spiel).zustand);
  assert.match(nurWasser, /<svg class="spinnennetz"/, "das Netz auch ohne Zutaten");
  assert.doesNotMatch(nurWasser, /netz-band|netz-profil|netz-umriss/, "ohne Zutaten ohne Vorschau und ohne Umriss");
  assert.match(nurWasser, /<\/svg><\/div><p class="leise">Ohne Zutaten wird das nur heißes Wasser/, "unter dem Netz der Grund");
  const braufenster = zeigen("brauen", { ...braufensterOeffnen(spiel).zustand, mengen: { [malz.id]: 2 } });
  assert.match(braufenster, /<svg class="spinnennetz"/, "die Vorschau als Spinnennetz");
  assert.match(braufenster, /netz-umriss hervorgehoben/, "mit dem Umriss des Zielgebiets im Blick");
  assert.doesNotMatch(braufenster, /netz-umriss"/, "nur dieser eine Umriss");
  assert.match(braufenster, /frei gebraut/);
  assert.match(zeigen("brauen", { ...braufensterOeffnen(spiel).zustand, liste: "rezepte" }), /Noch keine Rezepte im Buch/);
  assert.match(braufenster, /Restzucker/);
  assert.match(braufenster, /Tonkessel · 1\/4 Portionen · 2\/4 Stück/, "die Titelzeile nennt Kessel, Portionen und Stück");
  assert.match(braufenster, /<div class="fenster-mitte">.*schalter.*Gewürz/s, "in der Mitte die Schalter");
  assert.match(braufenster, /class="fenster-inhalt dreispaltig"/, "drei Spalten");
  assert.match(braufenster, /class="fenster-rahmen fest"/, "feste Größe");
  befehlGeben(spiel, { art: "brauen", zutaten: [{ gegenstandId: malz.id, menge: 2 }], kultur: "wilde_hefe" });
  const sud = ninkasi.inventar.map((id) => spiel.zustand.entitaeten[id]).find((gegenstand) => gegenstand.sud);
  const imInventar = zeigen("inventar", { gewaehlt: sud.id });
  assert.match(imInventar, /<svg class="spinnennetz"/, "das Profil eines Getränks als Spinnennetz");
  assert.match(imInventar, /Güte/);
  const doppelt = fensterHtml(umgebung, fensterOeffnen(fensterOeffnen([], "charakter", charakterfensterOeffnen()), "hilfe"));
  assert.match(doppelt, /Charakter › Hilfe/, "der Titel nennt den Weg durch den Stapel");
  assert.deepEqual(warnungen, []);
});
