// Makel der Charaktererstellung (src/systeme/makel.js): Zustand beim Laufbeginn, Punkte für die Eigenschaften,
// Prüfung der Wahl und der Daten, die Probe Aldehyd-Dehydrogenase-Mangel (kein Abbau des Pegels von selbst),
// die Zeilen der Makel im Fenster der Charaktererstellung (src/eingabe/erstellung.js)
import { test } from "node:test";
import assert from "node:assert/strict";
import { rohdaten, texteDe } from "../src/inhalt.js";
import grammatikDe from "../sprache/de/grammatik.js";
import { datenLaden, neuesSpiel, spielstand, nachspielen } from "../src/kern/spiel.js";
import { spielerin } from "../src/kern/zustand.js";
import { wertAendern } from "../src/kern/effekte.js";
import { erstelleGrammatik } from "../src/anzeige/grammatik.js";
import { makelPunkte } from "../src/systeme/makel.js";
import { erstellungOeffnen, erstellungTaste, erstellungKlick, erstellungVorschau, restpunkte, namenDerEigenschaften, vorgabeEigenschaften } from "../src/eingabe/erstellung.js";
import { weltLaufenLassen } from "./hilfen.js";

const grammatik = erstelleGrammatik(grammatikDe);
const daten = datenLaden(rohdaten, { texte: texteDe, nomenPruefen: grammatik.pruefen });
const MAKEL = "aldh_mangel";

// Die Vorgabe, dazu die Punkte des Makels auf die erste Eigenschaft
function eigenschaftenMitMakel() {
  const eigenschaften = vorgabeEigenschaften(daten);
  const erste = namenDerEigenschaften(daten)[0];
  eigenschaften[erste] += makelPunkte(daten, [MAKEL]);
  return eigenschaften;
}

// Pegel nach einer Weile ohne Handeln, ausgehend von 10 ‰
function pegelNachWarten(spiel) {
  const ninkasi = spielerin(spiel.zustand);
  ninkasi.werte.pegel.aktuell = 1000;
  weltLaufenLassen(spiel, spiel.zustand.zeit + 2000);
  return ninkasi.werte.pegel.aktuell;
}

test("Makel: der Zustand des Makels liegt beim Laufbeginn an Ninkasi, ohne Dauer", () => {
  const ninkasi = spielerin(neuesSpiel(daten, 7, { eigenschaften: eigenschaftenMitMakel(), makel: [MAKEL] }).zustand);
  const instanz = ninkasi.zustaende.find((zustand) => zustand.name === daten.makel[MAKEL].zustand);
  assert.ok(instanz, "der Zustand liegt an");
  assert.equal(instanz.ende, null, "ohne Dauer");
  assert.ok(!(spielerin(neuesSpiel(daten, 7).zustand).zustaende ?? []).some((zustand) => zustand.name === daten.makel[MAKEL].zustand));
});

test("Makel: mit dem Aldehyd-Dehydrogenase-Mangel baut sich der Pegel nicht von selbst ab", () => {
  assert.ok(pegelNachWarten(neuesSpiel(daten, 7)) < 1000, "ohne Makel sinkt der Pegel");
  assert.equal(pegelNachWarten(neuesSpiel(daten, 7, { eigenschaften: eigenschaftenMitMakel(), makel: [MAKEL] })), 1000);
});

test("Makel: auch ein Modifikator, der den Abbau beschleunigt, hilft nicht; was den Pegel senkt, wirkt", () => {
  const spiel = neuesSpiel(daten, 7, { eigenschaften: eigenschaftenMitMakel(), makel: [MAKEL] });
  const ninkasi = spielerin(spiel.zustand);
  ninkasi.modifikatoren = [...(ninkasi.modifikatoren ?? []), { ziel: "abbau.pegel", art: "prozent", betrag: 200, quelle: "test" }];
  assert.equal(pegelNachWarten(spiel), 1000);
  wertAendern(spiel, ninkasi, "pegel", -400); // Pegel in Hundertstel Promille
  assert.equal(ninkasi.werte.pegel.aktuell, 600);
});

test("Makel: geben Punkte für die Eigenschaften, die Wahl wird geprüft", () => {
  assert.throws(() => neuesSpiel(daten, 7, { eigenschaften: eigenschaftenMitMakel() }), /Eigenschaften ungültig/);
  assert.throws(() => neuesSpiel(daten, 7, { eigenschaften: vorgabeEigenschaften(daten), makel: [MAKEL] }), /Eigenschaften ungültig/);
  assert.throws(() => neuesSpiel(daten, 7, { makel: ["gibt_es_nicht"] }), /Makel ungültig: unbekannter Makel/);
  assert.throws(() => neuesSpiel(daten, 7, { eigenschaften: eigenschaftenMitMakel(), makel: [MAKEL, MAKEL] }), /doppelt/);
});

test("Makel: ein Lauf mit Makel lässt sich nachspielen", () => {
  const spiel = neuesSpiel(daten, 7, { eigenschaften: eigenschaftenMitMakel(), makel: [MAKEL] });
  const nachgespielt = nachspielen(daten, JSON.parse(JSON.stringify(spielstand(spiel))));
  assert.deepEqual(nachgespielt.optionen.makel, [MAKEL]);
  assert.ok(spielerin(nachgespielt.zustand).zustaende.some((zustand) => zustand.name === daten.makel[MAKEL].zustand));
});

test("Makel: die Datenprüfung meldet Punkte und Zustand", () => {
  const kaputt = { ...rohdaten, makel: { schlecht: { text: "makel.aldh_mangel", beschreibung: "makel.aldh_mangel.beschreibung", punkte: 0, zustand: "gibt_es_nicht" } } };
  assert.throws(() => datenLaden(kaputt, { texte: texteDe, nomenPruefen: grammatik.pruefen }), (fehler) => {
    const text = String(fehler.meldungen ?? fehler.message);
    return text.includes("makel.schlecht: punkte") && text.includes('makel.schlecht: Zustand "gibt_es_nicht"');
  });
});

test("Makel: im Fenster der Charaktererstellung an- und abwählen, die Punkte wandern mit", () => {
  const anzahlEigenschaften = namenDerEigenschaften(daten).length;
  let zustand = erstellungOeffnen(daten, null);
  assert.deepEqual(zustand.makel, []);
  assert.equal(restpunkte(daten, zustand.eigenschaften, zustand.makel), 0);
  zustand = erstellungKlick(zustand, { stelle: anzahlEigenschaften }, daten).zustand;
  assert.deepEqual(zustand.makel, [MAKEL]);
  assert.equal(restpunkte(daten, zustand.eigenschaften, zustand.makel), makelPunkte(daten, [MAKEL]));
  assert.equal(erstellungTaste(zustand, { code: "Enter" }, daten).grund, "punkte_uebrig");
  assert.deepEqual(erstellungVorschau(daten, zustand).makel, [], "die Vorschau nimmt die Vorgabe, solange Punkte übrig sind");
  // die Punkte auf die erste Eigenschaft
  zustand = { ...zustand, gewaehlt: 0 };
  for (let i = 0; i < makelPunkte(daten, [MAKEL]); i++) zustand = erstellungTaste(zustand, { code: "ArrowRight" }, daten).zustand;
  const ergebnis = erstellungTaste(zustand, { code: "Enter" }, daten);
  assert.deepEqual(ergebnis.start, { eigenschaften: eigenschaftenMitMakel(), makel: [MAKEL] });
  // mit der Taste abwählen
  const ohne = erstellungTaste({ ...zustand, gewaehlt: anzahlEigenschaften }, { code: "ArrowLeft" }, daten).zustand;
  assert.deepEqual(ohne.makel, []);
});

test("Makel: die frühere Wahl wird mit der passenden Verteilung übernommen, eine ungültige verworfen", () => {
  const mit = erstellungOeffnen(daten, eigenschaftenMitMakel(), [MAKEL]);
  assert.deepEqual(mit, { eigenschaften: eigenschaftenMitMakel(), makel: [MAKEL], gewaehlt: 0 });
  const ohneMakel = erstellungOeffnen(daten, eigenschaftenMitMakel(), []);
  assert.deepEqual(ohneMakel.eigenschaften, vorgabeEigenschaften(daten), "ohne Makel passt die Verteilung nicht");
  assert.deepEqual(erstellungOeffnen(daten, null, ["gibt_es_nicht"]).makel, []);
});
