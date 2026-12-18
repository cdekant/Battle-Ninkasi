// Nachrückende Gegner (siehe docs/Welt.md, Nachrückende Gegner): Takt je Ebene, Felder außer Sicht und mit Abstand,
// gezieltes Anrücken, Höchstzahl, Modifikatoren an Ninkasi, kein Unbewegliches, EP-Faktor, Ruhen der Ebene, Hinweis, Wiederholbarkeit, Datenprüfung
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { rohdaten, texteDe } from "../src/inhalt.js";
import grammatikDe from "../sprache/de/grammatik.js";
import { datenLaden, neuesSpiel } from "../src/kern/spiel.js";
import { vorbereiten } from "../src/kern/daten.js";
import { modifikatorHinzufuegen } from "../src/kern/werte.js";
import { spielerin, entitaetenMitPosition, istWesen, entitaetEntfernen } from "../src/kern/zustand.js";
import { hoererAnmelden } from "../src/kern/ereignisse.js";
import { abstand, feldIndex } from "../src/welt/karte.js";
import { ebeneWechseln } from "../src/systeme/ebenen.js";
import { nachrueckenEinstellungen } from "../src/systeme/nachruecken.js";
import { zeilenAusMeldung } from "../src/anzeige/logzeilen.js";
import { erstelleTexte } from "../src/anzeige/texte.js";
import { erstelleGrammatik } from "../src/anzeige/grammatik.js";
import { weltLaufenLassen, meldungenMitschneiden, rohdatenMitTesteintraegen, langsam } from "./hilfen.js";

const DATEN = datenLaden(rohdaten, { texte: texteDe });
const WELTTICK = 100;

// Daten mit Änderungen an einer Kopie der Rohdaten
function datenMit(aendern) {
  const roh = structuredClone(rohdaten);
  aendern(roh);
  return datenLaden(roh, { texte: texteDe });
}

const nachgerueckte = (spiel) => entitaetenMitPosition(spiel.zustand).filter((entitaet) => entitaet.nachgerueckt && istWesen(entitaet));

test("Nachrücken: die Probeebene rückt im Takt nach, außer Sicht, mit Abstand, wach und gezielt zu Ninkasi", () => {
  const spiel = neuesSpiel(DATEN, 1);
  const ninkasi = spielerin(spiel.zustand);
  const einstellungen = nachrueckenEinstellungen(spiel);
  assert.deepEqual(einstellungen.abstand, [80, 160], "die Probeebene überschreibt die Vorgabe");
  const meldungen = meldungenMitschneiden(spiel);
  // gleich beim Nachrücken eingereiht (weltLaufenLassen nimmt Akteure danach heraus, ohne sie handeln zu lassen)
  const eingereiht = [];
  hoererAnmelden(spiel, (meldung) => {
    if (meldung.art !== "nachgerueckt") return;
    for (const id of meldung.ids) if (spiel.zustand.warteschlange.some((eintrag) => eintrag.art === "akteur" && eintrag.akteurId === id)) eingereiht.push(id);
  });
  const sichtbar = new Set(spiel.zustand.sichtbareFelder);
  // vor dem ersten Abstand rückt nichts nach
  weltLaufenLassen(spiel, spiel.zustand.zeit + (einstellungen.abstand[0] - 1) * WELTTICK);
  assert.equal(meldungen.filter((meldung) => meldung.art === "nachgerueckt").length, 0);
  assert.ok(spiel.zustand.ebene.nachruecken.rest > 0);
  weltLaufenLassen(spiel, spiel.zustand.zeit + einstellungen.abstand[1] * WELTTICK);
  const nachgerueckt = meldungen.filter((meldung) => meldung.art === "nachgerueckt");
  assert.ok(nachgerueckt.length >= 1, "spätestens nach dem größten Abstand ein Rudel");
  const neue = nachgerueckt[0].ids.map((id) => spiel.zustand.entitaeten[id]);
  assert.equal(neue.length, nachgerueckt[0].anzahl);
  const ebene = spiel.zustand.ebene;
  for (const wesen of neue) {
    assert.equal(wesen.nachgerueckt, true);
    assert.equal(wesen.ki.wachzustand, "wach");
    assert.ok(!sichtbar.has(feldIndex(ebene, wesen.position.x, wesen.position.y)), "außer Sicht");
    assert.ok(abstand(wesen.position, ninkasi.position) >= einstellungen.mindestAbstand, "mit Abstand");
    assert.equal(wesen.ep, Math.floor((DATEN.wesen[wesen.typ].ep * einstellungen.epFaktor) / 100), "EP mit dem Faktor");
    assert.ok(eingereiht.includes(wesen.id), "eingereiht");
  }
  // die Anführerin zieht zuerst zum Wegpunkt, der Ninkasi am nächsten liegt
  const wegpunkte = ebene.wegpunkte;
  const naechster = Math.min(...wegpunkte.map((wegpunkt) => abstand(wegpunkt, ninkasi.position)));
  const ziel = neue[0].ki.wanderung.ziel;
  assert.equal(abstand(wegpunkte[ziel], ninkasi.position), naechster);
  assert.equal(wegpunkte.findIndex((wegpunkt) => abstand(wegpunkt, ninkasi.position) === naechster), ziel, "bei Gleichstand der frühere");
  // der Hinweis der Probeebene, ohne Ort, im Log gekennzeichnet
  const hinweis = meldungen.find((meldung) => meldung.art === "nachruecken_hinweis");
  assert.equal(hinweis.wesenart.anzahl, nachgerueckt[0].anzahl);
  const texte = erstelleTexte(texteDe, erstelleGrammatik(grammatikDe));
  const [zeile] = zeilenAusMeldung({ spiel, texte, zustandsname: (name) => name }, hinweis);
  assert.equal(zeile.art, "hinweis");
  assert.match(zeile.text, /^\[Probe\] .+ (rückt|rücken) nach\.$/);
});

test("Nachrücken: höchstens so viele Nachgerückte leben zugleich; wer fällt, macht Platz", langsam, () => {
  const spiel = neuesSpiel(DATEN, 2);
  const { hoechstens, abstand: [, groessterAbstand] } = nachrueckenEinstellungen(spiel);
  weltLaufenLassen(spiel, spiel.zustand.zeit + 60 * groessterAbstand * WELTTICK);
  assert.equal(nachgerueckte(spiel).length, hoechstens);
  const meldungen = meldungenMitschneiden(spiel);
  for (const wesen of nachgerueckte(spiel)) entitaetEntfernen(spiel.zustand, wesen.id); // wie gefallen
  weltLaufenLassen(spiel, spiel.zustand.zeit + 2 * groessterAbstand * WELTTICK);
  assert.ok(meldungen.some((meldung) => meldung.art === "nachgerueckt"), "es rückt wieder nach");
  assert.ok(nachgerueckte(spiel).length <= hoechstens);
});

test("Nachrücken: Modifikatoren an Ninkasi strecken den Abstand, senken die Höchstzahl (nie unter 1) und rücken weiter weg", langsam, () => {
  const spiel = neuesSpiel(DATEN, 2);
  const ninkasi = spielerin(spiel.zustand);
  const vorher = nachrueckenEinstellungen(spiel);
  modifikatorHinzufuegen(ninkasi, { ziel: "nachruecken.abstand", art: "prozent", betrag: 100, quelle: "test" });
  modifikatorHinzufuegen(ninkasi, { ziel: "nachruecken.hoechstens", art: "prozent", betrag: -50, quelle: "test" });
  modifikatorHinzufuegen(ninkasi, { ziel: "nachruecken.mindestAbstand", art: "plus", betrag: 10, quelle: "test" });
  const nachher = nachrueckenEinstellungen(spiel);
  assert.deepEqual(nachher.abstand, vorher.abstand.map((grenze) => 2 * grenze));
  assert.equal(nachher.hoechstens, vorher.hoechstens / 2);
  assert.equal(nachher.mindestAbstand, vorher.mindestAbstand + 10);
  // wirkt im Lauf: höchstens die Hälfte, alle weiter weg
  weltLaufenLassen(spiel, spiel.zustand.zeit + 60 * nachher.abstand[1] * WELTTICK);
  assert.equal(nachgerueckte(spiel).length, nachher.hoechstens);
  modifikatorHinzufuegen(ninkasi, { ziel: "nachruecken.hoechstens", art: "prozent", betrag: -100, quelle: "test" });
  assert.equal(nachrueckenEinstellungen(spiel).hoechstens, 1, "die Uhr steht nie still");
});

test("Nachrücken: neue Rudel halten den gestreckten Mindestabstand", () => {
  const spiel = neuesSpiel(DATEN, 1);
  const ninkasi = spielerin(spiel.zustand);
  modifikatorHinzufuegen(ninkasi, { ziel: "nachruecken.mindestAbstand", art: "plus", betrag: 10, quelle: "test" });
  const { mindestAbstand, abstand: [, groessterAbstand] } = nachrueckenEinstellungen(spiel);
  const meldungen = meldungenMitschneiden(spiel);
  weltLaufenLassen(spiel, spiel.zustand.zeit + 3 * groessterAbstand * WELTTICK);
  const nachgerueckt = meldungen.filter((meldung) => meldung.art === "nachgerueckt");
  assert.ok(nachgerueckt.length >= 1);
  // weltLaufenLassen lässt Akteure nicht handeln: die Rudel stehen, wo sie erschienen
  for (const id of nachgerueckt.flatMap((meldung) => meldung.ids)) {
    const wesen = spiel.zustand.entitaeten[id];
    if (wesen?.position) assert.ok(abstand(wesen.position, ninkasi.position) >= mindestAbstand);
  }
});

test("Nachrücken: nie unbewegliche Wesen; ohne Nachrücken auf der Ebene oder im Hub nichts", () => {
  const nurUnbeweglich = datenMit((roh) => {
    roh.wesen.essigbakterium.bewegung = "unbeweglich";
    roh.populationen.pilze_test = [{ typ: "essigbakterium", gewicht: 1, tiefe: [0, 9] }];
    roh.ebenen.keller.nachruecken = { ...roh.ebenen.keller.nachruecken, tabelle: "pilze_test" };
  });
  const ohne = datenMit((roh) => { roh.ebenen.keller.nachruecken = false; });
  for (const daten of [nurUnbeweglich, ohne]) {
    const spiel = neuesSpiel(daten, 1);
    weltLaufenLassen(spiel, spiel.zustand.zeit + 2000 * WELTTICK);
    assert.equal(nachgerueckte(spiel).length, 0);
  }
  const spiel = neuesSpiel(DATEN, 1);
  ebeneWechseln(spiel, 0);
  assert.equal(nachrueckenEinstellungen(spiel), null, "der Hub hat keine Population");
});

test("Nachrücken: der Stand liegt an der Ebene und ruht mit ihr; derselbe Startwert rückt gleich nach", () => {
  const ablauf = () => {
    const spiel = neuesSpiel(DATEN, 3);
    weltLaufenLassen(spiel, spiel.zustand.zeit + 300 * WELTTICK);
    return spiel;
  };
  const spiel = ablauf();
  const stand = structuredClone(spiel.zustand.ebene.nachruecken);
  assert.ok(stand.schlag >= 1);
  const wieder = ablauf();
  assert.deepEqual(wieder.zustand.ebene.nachruecken, stand);
  assert.deepEqual(nachgerueckte(wieder).map((wesen) => [wesen.typ, wesen.position]), nachgerueckte(spiel).map((wesen) => [wesen.typ, wesen.position]));
  // hinauf in den Hub, dort vergeht Zeit, zurück: die Uhr der Ebene ist nicht weitergelaufen
  ebeneWechseln(spiel, 0);
  weltLaufenLassen(spiel, spiel.zustand.zeit + 5000 * WELTTICK);
  ebeneWechseln(spiel, 1);
  assert.deepEqual(spiel.zustand.ebene.nachruecken, stand);
});

test("Datenprüfung: regeln.nachruecken und nachruecken an der Ebene", () => {
  const pruefen = (aendern) => {
    const daten = rohdatenMitTesteintraegen();
    aendern(daten);
    return vorbereiten(daten).fehler;
  };
  assert.deepEqual(pruefen(() => {}), []);
  const erwartet = [
    [(daten) => { daten.regeln.nachruecken.abstand = [9, 3]; }, "regeln.nachruecken.abstand"],
    [(daten) => { daten.regeln.nachruecken.hoechstens = -1; }, "regeln.nachruecken.hoechstens"],
    [(daten) => { delete daten.regeln.nachruecken.epFaktor; }, "regeln.nachruecken.epFaktor"],
    [(daten) => { daten.regeln.nachruecken.hinweis = true; }, 'unbekanntes Feld "hinweis"'],
    [(daten) => { daten.ebenen.testebene.nachruecken = 5; }, "nachruecken muss false oder"],
    [(daten) => { daten.ebenen.testebene.nachruecken = { tabelle: "zoo" }; }, 'Tabelle "zoo"'],
    [(daten) => { daten.ebenen.testebene.nachruecken = { hinweis: "ja" }; }, "hinweis muss true oder false"],
    [(daten) => { daten.ebenen.testebene.nachruecken = { tempo: 3 }; }, 'unbekanntes Feld "tempo"'],
    [(daten) => { daten.ebenen.testkarte.nachruecken = {}; }, "ohne population braucht es eine tabelle"],
  ];
  for (const [aendern, teil] of erwartet) {
    const fehler = pruefen(aendern);
    assert.ok(fehler.some((meldung) => meldung.includes(teil)), `erwartet "${teil}", bekommen: ${fehler.join(" | ")}`);
  }
});
