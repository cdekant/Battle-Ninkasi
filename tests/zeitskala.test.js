// Zeitskala (siehe docs/Grundlagen.md, Zeit und Tempo): Aktionen ohne Zeit, Betäubung und abnehmende Kontrolle,
// wehrlos, Kampfzustand als Bedingung, Verlangsamung und gefühltes Gewicht der Rüstung, Wechselzeit, Türen
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { miniSpiel, wesen, spielerinSetzen, gegenstandTragen, meldungenMitschneiden, allesSichtbar, rohdatenMitTesteintraegen } from "./hilfen.js";
import { vorbereiten } from "../src/kern/daten.js";
import { befehlGeben, befehlAusfuehren, zeitkosten, spielerinAmZug } from "../src/kern/spiel.js";
import { akteurEinreihen, akteurVerschieben, ersterEintrag } from "../src/kern/zeit.js";
import { neuerZustand } from "../src/kern/zustand.js";
import { effektAnwenden } from "../src/kern/effekte.js";
import { vorgangAbschliessen } from "../src/kern/vorgang.js";
import { holen } from "../src/kern/register.js";
import { bedingungenErfuellt, modifikatorHinzufuegen } from "../src/kern/werte.js";
import { kontrollDauer, zustandSetzen, istWehrlos } from "../src/systeme/zustaende.js";
import { trefferwurf, kampfwert } from "../src/systeme/kampf.js";
import { trefferchanceVorschau } from "../src/systeme/vorschau.js";
import { verlangsamungVon } from "../src/systeme/ausruestung.js";
import { lastVon } from "../src/systeme/inventar.js";

const RAUM = ["########", "#......#", "#......#", "########"];
const SEHR_VIEL = 100000;

const EFFEKTE = {
  hieb: { schritte: [{ baustein: "schaden", art: "stumpf", menge: 10 }] },
  sprint: { schritte: [{ baustein: "zustand_setzen", zustand: "sprint" }] },
  betaeuben: { schritte: [{ baustein: "betaeuben", dauer: 200, zustand: "betaeubt" }] },
};
const ZUSTAENDE = {
  sprint: { text: "z.sprint", dauer: 750, modifikatoren: [{ ziel: "kosten.bewegen", art: "prozent", betrag: -50 }] },
  betaeubt: { text: "z.betaeubt", tags: ["kontrolle", "wehrlos", "betaeubung"] },
  gefesselt: { text: "z.gefesselt", dauer: 400, tags: ["kontrolle"] },
};
const FAEHIGKEITEN = {
  sprint: { text: "f.sprint", ohneZeit: true, ziel: { art: "selbst" }, wirkung: "sprint" },
  ruhig: { text: "f.ruhig", ohneZeit: true, ziel: { art: "selbst" }, wirkung: "sprint" },
  ritual: { text: "f.ritual", voraussetzungen: [{ bedingung: "ausser_kampf" }], dauer: { schritte: 3 }, ziel: { art: "selbst" }, wirkung: "hieb" },
};

function aufstellen() {
  const spiel = miniSpiel(RAUM, { effekte: EFFEKTE, zustaende: ZUSTAENDE, faehigkeiten: FAEHIGKEITEN });
  const ninkasi = spielerinSetzen(spiel, 1, 1);
  Object.assign(ninkasi, { inventar: [], plaetze: { hand: 2, brust: 1, kopf: 1 }, faehigkeiten: ["sprint", "ruhig", "ritual"], kosten: { bewegen: 120 } });
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  allesSichtbar(spiel);
  return { spiel, ninkasi, meldungen: meldungenMitschneiden(spiel) };
}

const kontext = (spiel, quelle, ziel) => ({ quelleId: quelle.id, urheberId: quelle.id, zielId: ziel.id, kettentiefe: 0, ursache: "test" });

test("Warteschlange: akteurVerschieben rückt den Eintrag nach hinten, ohne Eintrag null", () => {
  const zustand = neuerZustand(1);
  akteurEinreihen(zustand, 1, 100);
  akteurEinreihen(zustand, 2, 150);
  assert.equal(akteurVerschieben(zustand, 1, 100), 200);
  assert.equal(ersterEintrag(zustand).akteurId, 2);
  assert.equal(akteurVerschieben(zustand, 3, 100), null);
});

test("Ohne Zeit: der Sprint kostet keine Zeit und keinen Zug, eine zweite Aktion ohne Zeit erst nach einer mit Zeit", () => {
  const { spiel, ninkasi } = aufstellen();
  assert.equal(befehlGeben(spiel, { art: "faehigkeit", faehigkeit: "sprint" }).ok, true);
  assert.equal(spiel.zustand.zeit, 0);
  assert.equal(ninkasi.zuege ?? 0, 0);
  assert.ok(spielerinAmZug(spiel), "sofort wieder an der Reihe");
  assert.equal(zeitkosten(spiel, ninkasi, "bewegen"), 60, "Bewegen in der halben Zeit");
  assert.equal(befehlGeben(spiel, { art: "faehigkeit", faehigkeit: "ruhig" }).grund, "schon_ohne_zeit");
  assert.equal(befehlGeben(spiel, { art: "bewegen", dx: 1, dy: 0 }).ok, true);
  assert.equal(ersterEintrag(spiel.zustand).zeit, 60);
  assert.equal(ninkasi.zuege, 1);
  assert.equal(befehlGeben(spiel, { art: "faehigkeit", faehigkeit: "ruhig" }).ok, true);
});

test("Abnehmende Kontrolle: 100, 50 und 25 %, dann immun; nach der Erholung beginnt die Folge neu", () => {
  const { spiel } = aufstellen();
  const ziel = wesen(spiel, 3, 1, "feinde", 50);
  const meldungen = meldungenMitschneiden(spiel);
  assert.deepEqual([kontrollDauer(spiel, ziel, 200), kontrollDauer(spiel, ziel, 200), kontrollDauer(spiel, ziel, 200), kontrollDauer(spiel, ziel, 200)], [200, 100, 50, 0]);
  assert.equal(meldungen.filter((meldung) => meldung.art === "kontrolle_immun").length, 1);
  const { erholung } = spiel.daten.regeln.kontrolle;
  spiel.zustand.zeit = 200 + erholung - 1;
  assert.equal(kontrollDauer(spiel, ziel, 200), 0, "noch nicht erholt");
  spiel.zustand.zeit = 200 + erholung;
  assert.equal(kontrollDauer(spiel, ziel, 200), 200);
});

test("Abnehmende Kontrolle gilt für jeden Zustand mit dem Tag kontrolle", () => {
  const { spiel, ninkasi } = aufstellen();
  const ziel = wesen(spiel, 3, 1, "feinde", 50);
  const erste = zustandSetzen(spiel, ziel, "gefesselt", { quelleId: ninkasi.id });
  assert.equal(erste.ende - erste.beginn, 400);
  ziel.zustaende = [];
  const zweite = zustandSetzen(spiel, ziel, "gefesselt", { quelleId: ninkasi.id, dauer: 300 });
  assert.equal(zweite.ende - zweite.beginn, 150);
  ziel.zustaende = [];
  zustandSetzen(spiel, ziel, "gefesselt", { quelleId: ninkasi.id });
  ziel.zustaende = [];
  assert.equal(zustandSetzen(spiel, ziel, "gefesselt", { quelleId: ninkasi.id }), null, "immun");
});

test("Betäubung: schiebt den nächsten Zug hinaus, wehrlos bis dahin, bricht eine lange Aktion ab", () => {
  const { spiel, ninkasi } = aufstellen();
  const ziel = wesen(spiel, 3, 1, "feinde", 50);
  akteurEinreihen(spiel.zustand, ziel.id, 30);
  ziel.faehigkeiten = ["ritual"];
  ziel.laufendeAktion = { art: "faehigkeit", faehigkeit: "ritual", schritteGesamt: 3, schritteErledigt: 1 };
  const meldungen = meldungenMitschneiden(spiel);
  effektAnwenden(spiel, "betaeuben", kontext(spiel, ninkasi, ziel));
  vorgangAbschliessen(spiel);
  assert.equal(spiel.zustand.warteschlange.find((eintrag) => eintrag.akteurId === ziel.id).zeit, 230);
  const instanz = ziel.zustaende.find((kandidat) => kandidat.name === "betaeubt");
  assert.equal(instanz.ende, 230, "bis zum nächsten Zug");
  assert.ok(istWehrlos(spiel, ziel));
  assert.equal(ziel.laufendeAktion, undefined);
  assert.equal(meldungen.find((meldung) => meldung.art === "aktion_abgebrochen").grund, "betaeubt");
  assert.equal(ziel.kontrolle.anzahl, 1, "zählt einmal, nicht noch einmal über den Zustand");
});

test("Betäubung ohne Eintrag (sie handelt gerade): der Aufschub kommt beim Wiedereinreihen dazu", () => {
  const { spiel, ninkasi } = aufstellen();
  const ziel = wesen(spiel, 3, 1, "feinde", 50);
  effektAnwenden(spiel, "betaeuben", kontext(spiel, ninkasi, ziel));
  assert.equal(ziel.aufschub, 200);
  const kosten = befehlAusfuehren(spiel, ziel, { art: "warten" });
  assert.equal(kosten, 100);
  assert.equal(spiel.zustand.warteschlange.find((eintrag) => eintrag.akteurId === ziel.id).zeit, 300);
  assert.equal(ziel.aufschub, undefined);
});

test("Betäubung: Modifikatoren des Ziels auf dauer.zustand mit den Tags des Zustands kürzen sie vor der abnehmenden Kontrolle", () => {
  const { spiel, ninkasi } = aufstellen();
  const ziel = wesen(spiel, 3, 1, "feinde", 50);
  akteurEinreihen(spiel.zustand, ziel.id, 30);
  modifikatorHinzufuegen(ziel, { ziel: "dauer.zustand", tag: "betaeubung", art: "prozent", betrag: -50, quelle: "test" });
  modifikatorHinzufuegen(ziel, { ziel: "dauer.zustand", tag: "gift", art: "prozent", betrag: -50, quelle: "test" });
  effektAnwenden(spiel, "betaeuben", kontext(spiel, ninkasi, ziel));
  vorgangAbschliessen(spiel);
  assert.equal(spiel.zustand.warteschlange.find((eintrag) => eintrag.akteurId === ziel.id).zeit, 130, "200 halbiert, der fremde Tag zählt nicht");
  delete ziel.zustaende;
  effektAnwenden(spiel, "betaeuben", kontext(spiel, ninkasi, ziel));
  assert.equal(spiel.zustand.warteschlange.find((eintrag) => eintrag.akteurId === ziel.id).zeit, 180, "die zweite in Folge wirkt nach der Kürzung zur Hälfte");
});

test("Wehrlos: sicher getroffen und nicht geblockt, aber ohne Krit; die Vorschau zeigt 100 %; Bedingung gegenueber_wehrlos", () => {
  const { spiel, ninkasi } = aufstellen();
  ninkasi.kampfwerte = { kritchance: SEHR_VIEL };
  const ziel = wesen(spiel, 2, 1, "feinde", 50, { kampfwerte: { ausweichen: SEHR_VIEL, blocken: SEHR_VIEL } });
  assert.equal(trefferwurf(spiel, { quelle: ninkasi, ziel, genauigkeit: 10 }).ergebnis, "ausgewichen");
  assert.equal(bedingungenErfuellt(spiel, ninkasi, [{ bedingung: "gegenueber_wehrlos" }], { gegenueberId: ziel.id }), false);
  zustandSetzen(spiel, ziel, "betaeubt", { quelleId: ninkasi.id, dauer: 100, kontrolleGeprueft: true });
  assert.deepEqual(trefferwurf(spiel, { quelle: ninkasi, ziel, genauigkeit: 10 }), { ergebnis: "treffer", kritisch: false, hinterhalt: false, trefferchance: 100 });
  assert.deepEqual(trefferwurf(spiel, { ziel, genauigkeit: 0 }).ergebnis, "treffer", "auch ohne Quelle (Falle)");
  spiel.daten.effekte.angriff = { schritte: [{ baustein: "trefferwurf", genauigkeit: 10, effekt: "hieb" }] };
  assert.deepEqual(trefferchanceVorschau(spiel, ninkasi, ziel, "angriff"), { prozent: 100 });
  assert.equal(bedingungenErfuellt(spiel, ninkasi, [{ bedingung: "gegenueber_wehrlos" }], { gegenueberId: ziel.id }), true);
});

test("Wehrlos und kritchance_wehrlos: nur dieser Modifikator der Quelle würfelt den Krit, mit den Tags des Angriffs", () => {
  const { spiel, ninkasi } = aufstellen();
  const ziel = wesen(spiel, 2, 1, "feinde", 50);
  zustandSetzen(spiel, ziel, "betaeubt", { quelleId: ninkasi.id, dauer: 100, kontrolleGeprueft: true });
  ninkasi.modifikatoren = [{ ziel: "kritchance_wehrlos", tag: "kurze_klinge", art: "plus", betrag: SEHR_VIEL, quelle: "test" }];
  assert.equal(trefferwurf(spiel, { quelle: ninkasi, ziel, genauigkeit: 10, tags: ["nahkampf", "kurze_klinge"] }).kritisch, true);
  assert.equal(trefferwurf(spiel, { quelle: ninkasi, ziel, genauigkeit: 10, tags: ["nahkampf", "wucht"] }).kritisch, false, "ohne den Tag kein Krit");
  ninkasi.modifikatoren = [{ ziel: "kritchance_wehrlos", art: "plus", betrag: 50, quelle: "test" }];
  const krits = Array.from({ length: 400 }, () => trefferwurf(spiel, { quelle: ninkasi, ziel, genauigkeit: 10 }).kritisch).filter(Boolean).length;
  assert.ok(krits > 160 && krits < 240, `50 Punkte bei Halbwert 50 krittet etwa jeder zweite Treffer (${krits} von 400)`);
});

test("Kampfzustand als Voraussetzung: ausser_kampf und im_kampf", () => {
  const { spiel, ninkasi } = aufstellen();
  const pruefen = () => holen("befehle", "faehigkeit").pruefen(spiel, ninkasi, { art: "faehigkeit", faehigkeit: "ritual" });
  assert.equal(pruefen(), null);
  assert.equal(bedingungenErfuellt(spiel, ninkasi, [{ bedingung: "im_kampf" }]), false);
  ninkasi.kampfZuletzt = spiel.zustand.zeit;
  assert.equal(pruefen(), "voraussetzung");
  assert.equal(bedingungenErfuellt(spiel, ninkasi, [{ bedingung: "im_kampf" }]), true);
  spiel.zustand.zeit += spiel.daten.regeln.kampf.nachwirkung;
  assert.equal(pruefen(), null);
});

const LEDER = { typ: "leder", text: "g.leder", gewicht: 6000, tags: ["ruestung_leicht"], ausruestung: { platz: "brust", zeit: 200, ausweichabzug: 5 } };
const HELM = { typ: "helm", text: "g.helm", gewicht: 7000, tags: ["ruestung_schwer"], ausruestung: { platz: "kopf" } };
const KEULE = { typ: "keule", text: "g.keule", gewicht: 4000, ausruestung: { platz: "hand", ausweichabzug: 2 } };
const DOLCH = { typ: "dolch", text: "g.dolch", ausruestung: { platz: "hand", zeit: 50 } };
const ZWEIHAENDER = { typ: "zweihaender", text: "g.zweihaender", ausruestung: { platz: "hand", belegt: 2, zeit: 150 } };

test("Rüstung bremst angelegt nach Gewicht und Faktor ihrer Art statt zur Last zu zählen; gewicht je Tag mindert das", () => {
  const { spiel, ninkasi } = aufstellen();
  const { ruestung_leicht: faktorLeicht, ruestung_schwer: faktorSchwer } = spiel.daten.regeln.ausruestung.verlangsamungJeKg;
  const leder = gegenstandTragen(spiel, ninkasi, structuredClone(LEDER));
  const helm = gegenstandTragen(spiel, ninkasi, structuredClone(HELM));
  const keule = gegenstandTragen(spiel, ninkasi, structuredClone(KEULE));
  assert.equal(lastVon(spiel, ninkasi), 17000, "im Gepäck zählt alles voll");
  ninkasi.ausgeruestet = [leder.id, helm.id, keule.id];
  assert.equal(lastVon(spiel, ninkasi), 4000, "angelegte Rüstung zählt nicht zur Last, die Keule schon");
  const verlangsamung = Math.round((6000 * faktorLeicht) / 10000) + Math.round((7000 * faktorSchwer) / 10000);
  assert.equal(verlangsamungVon(spiel, ninkasi), verlangsamung);
  assert.equal(zeitkosten(spiel, ninkasi, "warten"), 100 + verlangsamung);
  ninkasi.modifikatoren = [
    { ziel: "gewicht.ruestung_leicht", art: "prozent", betrag: -50, quelle: "test" },
    { ziel: "gewicht.ruestung_schwer", art: "plus", betrag: -20000, quelle: "test" },
  ];
  assert.equal(verlangsamungVon(spiel, ninkasi), Math.round((3000 * faktorLeicht) / 10000), "halb so schwer, die schwere nie unter 0");
  assert.equal(lastVon(spiel, ninkasi), 4000);
});

test("Ausweichabzug: angelegt weniger Ausweichen, Modifikatoren je Tag mindern ihn, nie unter 0, voll auch angefressen", () => {
  const { spiel, ninkasi } = aufstellen();
  ninkasi.kampfwerte = { ...ninkasi.kampfwerte, ausweichen: 20 };
  const leder = gegenstandTragen(spiel, ninkasi, { ...structuredClone(LEDER), haltbarkeit: { hoechstens: 20, aktuell: 5 } });
  const keule = gegenstandTragen(spiel, ninkasi, structuredClone(KEULE));
  assert.equal(kampfwert(spiel, ninkasi, "ausweichen"), 20, "im Gepäck kein Abzug");
  ninkasi.ausgeruestet = [leder.id, keule.id];
  assert.equal(kampfwert(spiel, ninkasi, "ausweichen"), 13, "angefressen bleibt der Nachteil voll");
  ninkasi.modifikatoren = [{ ziel: "ausweichabzug.ruestung_leicht", art: "prozent", betrag: -40, quelle: "test" }];
  assert.equal(kampfwert(spiel, ninkasi, "ausweichen"), 15, "nur der Abzug der leichten Rüstung sinkt");
  ninkasi.modifikatoren = [{ ziel: "ausweichabzug.ruestung_leicht", art: "plus", betrag: -10, quelle: "test" }];
  assert.equal(kampfwert(spiel, ninkasi, "ausweichen"), 18, "nie unter 0");
  ninkasi.kampfwerte.ausweichen = 1;
  assert.equal(kampfwert(spiel, ninkasi, "ausweichen"), 0, "Ausweichen nie unter 0");
});

test("Wechselzeit: jedes Stück kostet seine zeit, ein Tausch die Summe; ohne zeit die Kosten der Trägerin", () => {
  const { spiel, ninkasi } = aufstellen();
  const ersterDolch = gegenstandTragen(spiel, ninkasi, structuredClone(DOLCH));
  const zweiterDolch = gegenstandTragen(spiel, ninkasi, structuredClone(DOLCH));
  const zweihaender = gegenstandTragen(spiel, ninkasi, structuredClone(ZWEIHAENDER));
  const helm = gegenstandTragen(spiel, ninkasi, structuredClone(HELM));
  const kosten = (art, gegenstand) => befehlAusfuehren(spiel, ninkasi, { art, gegenstandId: gegenstand.id });
  assert.equal(kosten("anlegen", ersterDolch), 50);
  assert.equal(kosten("anlegen", zweiterDolch), 50);
  assert.equal(kosten("anlegen", zweihaender), 250, "150 + zweimal 50 fürs Ablegen");
  assert.equal(kosten("ablegen", zweihaender), 150);
  assert.equal(kosten("anlegen", helm), 109, "die Vorgabe 100, dazu die Verlangsamung des Helms");
});

test("Tür: der Schritt auf eine geschlossene Tür kostet den Aufschlag auf die eigenen Grundkosten", () => {
  const spiel = miniSpiel(["#####", "#.+.#", "#####"], { effekte: EFFEKTE, zustaende: ZUSTAENDE });
  const ninkasi = spielerinSetzen(spiel, 1, 1);
  ninkasi.kosten = { bewegen: 120 };
  allesSichtbar(spiel);
  const aufschlag = spiel.daten.gelaende.tuer_zu.tuer.aufschlag;
  assert.equal(befehlAusfuehren(spiel, ninkasi, { art: "bewegen", dx: 1, dy: 0 }), Math.round((120 * (100 + aufschlag)) / 100));
  assert.equal(befehlAusfuehren(spiel, ninkasi, { art: "bewegen", dx: 1, dy: 0 }), 120, "aus der offenen Tür heraus ohne Aufschlag");
});

test("Datenprüfung: ohneZeit, Wechselzeit, Ausweichabzug, Verlangsamung je kg, Aufschlag der Tür, Regeln der Kontrolle", () => {
  const pruefen = (aendern) => {
    const daten = rohdatenMitTesteintraegen();
    aendern(daten);
    return vorbereiten(daten).fehler;
  };
  assert.deepEqual(pruefen(() => {}), []);
  const erwartet = [
    [(daten) => { daten.faehigkeiten.testritual.ohneZeit = true; }, "ohneZeit gibt es nicht mit dauer"],
    [(daten) => { daten.faehigkeiten.testgeschoss.ohneZeit = "ja"; }, "ohneZeit"],
    [(daten) => { daten.gegenstaende.testkeule.ausruestung.zeit = 0; }, "zeit muss eine ganze Zahl > 0 sein"],
    [(daten) => { daten.gegenstaende.testkeule.ausruestung.ausweichabzug = -5; }, "ausweichabzug muss"],
    [(daten) => { daten.regeln.ausruestung.verlangsamungJeKg = { ruestung_leicht: -1 }; }, "verlangsamungJeKg"],
    [(daten) => { daten.gelaende.testtuer.tuer = { offen: "boden", aufschlag: -10 }; }, "aufschlag muss"],
    [(daten) => { daten.gelaende.testtuer.tuer = { zu: "boden", aufschlag: 10 }; }, "tuer muss"],
    [(daten) => { daten.regeln.kontrolle = { stufen: [100, -50], erholung: 1000 }; }, "regeln.kontrolle.stufen"],
    [(daten) => { delete daten.regeln.kontrolle; }, "regeln.kontrolle.erholung"],
    [(daten) => { daten.effekte.testeffekt.schritte = [{ baustein: "betaeuben", dauer: 100 }]; }, "zustand"],
  ];
  for (const [aendern, teilDerMeldung] of erwartet) assert.ok(pruefen(aendern).some((meldung) => meldung.includes(teilDerMeldung)), teilDerMeldung);
});
