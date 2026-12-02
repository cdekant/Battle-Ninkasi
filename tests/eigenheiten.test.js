// Eigenheiten der Charaktererstellung (src/systeme/eigenheiten.js): Makel geben Punkte für die Eigenschaften, Vorzüge
// kosten welche; Zustand beim Laufbeginn, Prüfung der Wahl und der Daten, die Probe Aldehyd-Dehydrogenase-Mangel
// (ein Vorzug: kein Abbau des Pegels von selbst), die Zeilen der Eigenheiten im Fenster der Charaktererstellung
// (src/eingabe/erstellung.js); ein Makel kommt als Testeintrag dazu
import { test } from "node:test";
import assert from "node:assert/strict";
import { rohdaten, texteDe } from "../src/inhalt.js";
import grammatikDe from "../sprache/de/grammatik.js";
import { datenLaden, neuesSpiel, spielstand, nachspielen } from "../src/kern/spiel.js";
import { spielerin } from "../src/kern/zustand.js";
import { wertAendern } from "../src/kern/effekte.js";
import { erstelleGrammatik } from "../src/anzeige/grammatik.js";
import { eigenheitenPunkte } from "../src/systeme/eigenheiten.js";
import { erstellungOeffnen, erstellungTaste, erstellungKlick, erstellungVorschau, restpunkte, namenDerEigenschaften, namenDerEigenheiten, vorgabeEigenschaften } from "../src/eingabe/erstellung.js";
import { weltLaufenLassen } from "./hilfen.js";

const grammatik = erstelleGrammatik(grammatikDe);
const laden = (roh) => datenLaden(roh, { texte: texteDe, nomenPruefen: grammatik.pruefen });
const daten = laden(rohdaten);
const VORZUG = "aldh_mangel";
const MAKEL = "testmakel";
// Der Probeinhalt hat nur einen Vorzug; ein Makel als Testeintrag mit einem vorhandenen Zustand und Text
const datenMitMakel = laden({
  ...rohdaten,
  eigenheiten: { ...rohdaten.eigenheiten, [MAKEL]: { text: "eigenheit.aldh_mangel", beschreibung: "eigenheit.aldh_mangel.beschreibung", punkte: 2, zustand: "gelassen" } },
});

// Die Vorgabe, dazu die Punkte der Eigenheiten: Makelpunkte auf die erste Eigenschaft, Vorzugspunkte reihum von den
// Eigenschaften über dem Startwert
function eigenschaftenMit(datenDesLaufs, eigenheiten) {
  const eigenschaften = vorgabeEigenschaften(datenDesLaufs);
  let punkte = eigenheitenPunkte(datenDesLaufs, eigenheiten);
  const namen = namenDerEigenschaften(datenDesLaufs);
  if (punkte > 0) eigenschaften[namen[0]] += punkte;
  for (const name of namen) {
    while (punkte < 0 && eigenschaften[name] > datenDesLaufs.regeln.lernen.eigenschaftStart) { eigenschaften[name]--; punkte++; }
  }
  return eigenschaften;
}

const mitVorzug = () => ({ eigenschaften: eigenschaftenMit(daten, [VORZUG]), eigenheiten: [VORZUG] });

// Pegel nach einer Weile ohne Handeln, ausgehend von 10 ‰
function pegelNachWarten(spiel) {
  const ninkasi = spielerin(spiel.zustand);
  ninkasi.werte.pegel.aktuell = 1000;
  weltLaufenLassen(spiel, spiel.zustand.zeit + 2000);
  return ninkasi.werte.pegel.aktuell;
}

test("Eigenheiten: der Zustand der Eigenheit liegt beim Laufbeginn an Ninkasi, ohne Dauer", () => {
  const ninkasi = spielerin(neuesSpiel(daten, 7, mitVorzug()).zustand);
  const instanz = ninkasi.zustaende.find((zustand) => zustand.name === daten.eigenheiten[VORZUG].zustand);
  assert.ok(instanz, "der Zustand liegt an");
  assert.equal(instanz.ende, null, "ohne Dauer");
  assert.ok(!(spielerin(neuesSpiel(daten, 7).zustand).zustaende ?? []).some((zustand) => zustand.name === daten.eigenheiten[VORZUG].zustand));
});

test("Eigenheiten: mit dem Aldehyd-Dehydrogenase-Mangel baut sich der Pegel nicht von selbst ab", () => {
  assert.ok(pegelNachWarten(neuesSpiel(daten, 7)) < 1000, "ohne ihn sinkt der Pegel");
  assert.equal(pegelNachWarten(neuesSpiel(daten, 7, mitVorzug())), 1000);
});

test("Eigenheiten: auch ein Modifikator, der den Abbau beschleunigt, hilft nicht; was den Pegel senkt, wirkt", () => {
  const spiel = neuesSpiel(daten, 7, mitVorzug());
  const ninkasi = spielerin(spiel.zustand);
  ninkasi.modifikatoren = [...(ninkasi.modifikatoren ?? []), { ziel: "abbau.pegel", art: "prozent", betrag: 200, quelle: "test" }];
  assert.equal(pegelNachWarten(spiel), 1000);
  wertAendern(spiel, ninkasi, "pegel", -400); // Pegel in Hundertstel Promille
  assert.equal(ninkasi.werte.pegel.aktuell, 600);
});

test("Eigenheiten: ein Vorzug kostet Punkte, ein Makel gibt welche, zusammen zählt die Summe; die Wahl wird geprüft", () => {
  assert.ok(daten.eigenheiten[VORZUG].punkte < 0 && datenMitMakel.eigenheiten[MAKEL].punkte > 0);
  assert.throws(() => neuesSpiel(daten, 7, { eigenschaften: vorgabeEigenschaften(daten), eigenheiten: [VORZUG] }), /Eigenschaften ungültig/, "ohne die Punkte abzugeben");
  assert.ok(neuesSpiel(daten, 7, mitVorzug()));
  assert.ok(neuesSpiel(datenMitMakel, 7, { eigenschaften: eigenschaftenMit(datenMitMakel, [MAKEL]), eigenheiten: [MAKEL] }));
  const beide = [MAKEL, VORZUG];
  assert.equal(eigenheitenPunkte(datenMitMakel, beide), 2 + daten.eigenheiten[VORZUG].punkte);
  assert.ok(neuesSpiel(datenMitMakel, 7, { eigenschaften: eigenschaftenMit(datenMitMakel, beide), eigenheiten: beide }));
  assert.throws(() => neuesSpiel(daten, 7, { eigenheiten: ["gibt_es_nicht"] }), /Eigenheiten ungültig: unbekannte Eigenheit/);
  assert.throws(() => neuesSpiel(daten, 7, { ...mitVorzug(), eigenheiten: [VORZUG, VORZUG] }), /doppelt/);
});

test("Eigenheiten: ein Lauf mit Eigenheit lässt sich nachspielen", () => {
  const spiel = neuesSpiel(daten, 7, mitVorzug());
  const nachgespielt = nachspielen(daten, JSON.parse(JSON.stringify(spielstand(spiel))));
  assert.deepEqual(nachgespielt.optionen.eigenheiten, [VORZUG]);
  assert.ok(spielerin(nachgespielt.zustand).zustaende.some((zustand) => zustand.name === daten.eigenheiten[VORZUG].zustand));
});

test("Eigenheiten: die Datenprüfung meldet Punkte 0 und einen fehlenden Zustand", () => {
  const kaputt = { ...rohdaten, eigenheiten: { schlecht: { text: "eigenheit.aldh_mangel", beschreibung: "eigenheit.aldh_mangel.beschreibung", punkte: 0, zustand: "gibt_es_nicht" } } };
  assert.throws(() => laden(kaputt), (fehler) => {
    const text = String(fehler.meldungen ?? fehler.message);
    return text.includes("eigenheiten.schlecht: punkte") && text.includes('eigenheiten.schlecht: Zustand "gibt_es_nicht"');
  });
});

test("Eigenheiten: einen Vorzug im Fenster nur wählen, wenn seine Punkte frei sind", () => {
  const anzahlEigenschaften = namenDerEigenschaften(daten).length;
  const stelleVorzug = anzahlEigenschaften + namenDerEigenheiten(daten).indexOf(VORZUG);
  let zustand = erstellungOeffnen(daten, null);
  assert.equal(restpunkte(daten, zustand.eigenschaften, zustand.eigenheiten), 0);
  const abgelehnt = erstellungKlick(zustand, { stelle: stelleVorzug }, daten);
  assert.equal(abgelehnt.grund, "zu_wenig_punkte");
  assert.deepEqual(abgelehnt.zustand.eigenheiten, []);
  // die Punkte aus der ersten Eigenschaft zurücknehmen, dann geht es
  zustand = { ...zustand, gewaehlt: 0 };
  for (let i = 0; i < -daten.eigenheiten[VORZUG].punkte; i++) zustand = erstellungTaste(zustand, { code: "ArrowLeft" }, daten).zustand;
  zustand = erstellungKlick(zustand, { stelle: stelleVorzug }, daten).zustand;
  assert.deepEqual(zustand.eigenheiten, [VORZUG]);
  assert.equal(restpunkte(daten, zustand.eigenschaften, zustand.eigenheiten), 0);
  const ergebnis = erstellungTaste(zustand, { code: "Enter" }, daten);
  assert.deepEqual(ergebnis.start.eigenheiten, [VORZUG]);
  assert.equal(neuesSpiel(daten, 7, ergebnis.start).optionen.eigenheiten[0], VORZUG);
  // abwählen gibt die Punkte zurück
  const ohne = erstellungTaste({ ...zustand, gewaehlt: stelleVorzug }, { code: "ArrowLeft" }, daten).zustand;
  assert.deepEqual(ohne.eigenheiten, []);
  assert.equal(restpunkte(daten, ohne.eigenschaften, ohne.eigenheiten), -daten.eigenheiten[VORZUG].punkte);
});

test("Eigenheiten: einen Makel an- und abwählen, die Punkte wandern mit; verteilte Makelpunkte binden ihn", () => {
  const anzahlEigenschaften = namenDerEigenschaften(datenMitMakel).length;
  const stelleMakel = anzahlEigenschaften + namenDerEigenheiten(datenMitMakel).indexOf(MAKEL);
  let zustand = erstellungKlick(erstellungOeffnen(datenMitMakel, null), { stelle: stelleMakel }, datenMitMakel).zustand;
  assert.deepEqual(zustand.eigenheiten, [MAKEL]);
  assert.equal(restpunkte(datenMitMakel, zustand.eigenschaften, zustand.eigenheiten), 2);
  assert.equal(erstellungTaste(zustand, { code: "Enter" }, datenMitMakel).grund, "punkte_uebrig");
  assert.deepEqual(erstellungVorschau(datenMitMakel, zustand).eigenheiten, [], "die Vorschau nimmt die Vorgabe, solange Punkte übrig sind");
  zustand = { ...zustand, gewaehlt: 0 };
  for (let i = 0; i < 2; i++) zustand = erstellungTaste(zustand, { code: "ArrowRight" }, datenMitMakel).zustand;
  assert.deepEqual(erstellungTaste(zustand, { code: "Enter" }, datenMitMakel).start, { eigenschaften: eigenschaftenMit(datenMitMakel, [MAKEL]), eigenheiten: [MAKEL] });
  const gebunden = erstellungKlick(zustand, { stelle: stelleMakel }, datenMitMakel);
  assert.equal(gebunden.grund, "zu_wenig_punkte", "seine Punkte sind schon verteilt");
  assert.deepEqual(gebunden.zustand.eigenheiten, [MAKEL]);
});

test("Eigenheiten: die frühere Wahl wird mit der passenden Verteilung übernommen, eine ungültige verworfen", () => {
  const mit = erstellungOeffnen(daten, eigenschaftenMit(daten, [VORZUG]), [VORZUG]);
  assert.deepEqual(mit, { eigenschaften: eigenschaftenMit(daten, [VORZUG]), eigenheiten: [VORZUG], gewaehlt: 0 });
  const ohne = erstellungOeffnen(daten, eigenschaftenMit(daten, [VORZUG]), []);
  assert.deepEqual(ohne.eigenschaften, vorgabeEigenschaften(daten), "ohne den Vorzug passt die Verteilung nicht");
  assert.deepEqual(erstellungOeffnen(daten, null, ["gibt_es_nicht"]).eigenheiten, []);
  assert.deepEqual(erstellungOeffnen(daten, vorgabeEigenschaften(daten), [VORZUG]), { eigenschaften: vorgabeEigenschaften(daten), eigenheiten: [], gewaehlt: 0 }, "passt die Verteilung nicht, ohne Eigenheiten, damit kein Minus bleibt");
});
