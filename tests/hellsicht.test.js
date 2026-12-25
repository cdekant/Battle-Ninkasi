// Schule Hellsicht (daten/skills.js) mit den Zaubern des Probeinhalts (src/systeme/hellsicht.js) und den Fremden Augen
// (src/systeme/sicht.js): Karte, Orten, Sichtfeld aus mehreren Quellen, Zielen, Gefahr und Wechsel der Ebene
import { test } from "node:test";
import assert from "node:assert/strict";
import { rohdaten, texteDe as texte } from "../src/inhalt.js";
import { miniSpiel, wesen, spielerinSetzen, weltLaufenLassen } from "./hilfen.js";
import { datenLaden, neuesSpiel, befehlGeben } from "../src/kern/spiel.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { effektAnwenden } from "../src/kern/effekte.js";
import { vorgangAbschliessen } from "../src/kern/vorgang.js";
import { spielerin, entitaetErzeugen, entitaetEntfernen } from "../src/kern/zustand.js";
import { feldIndex } from "../src/welt/karte.js";
import { hatZustand, zustandBeenden, zustandSetzen } from "../src/systeme/zustaende.js";
import { wahrnehmungsart } from "../src/systeme/sinne.js";
import { sichtfeldAktualisieren, istSichtbar, istSelbstSichtbar, reichweiteSicht } from "../src/systeme/sicht.js";
import { wahrgenommeneFeinde, selbstWahrgenommeneFeinde, lageErfassen, gefahrPruefen } from "../src/systeme/gefahr.js";
import { erinnerteDingeAuf } from "../src/systeme/erinnerung.js";
import { feldBeschreiben } from "../src/systeme/untersuchen.js";
import { versetzen } from "../src/systeme/bewegung.js";
import { ebeneWechseln } from "../src/systeme/ebenen.js";
import { verbrauchVon, faehigkeitenVon, faehigkeitPruefen } from "../src/systeme/faehigkeiten.js";
import { verbesserndeSkills } from "../src/systeme/verbesserung.js";
import { schwellenVon, skillVon } from "../src/systeme/skills.js";
import { zielmodusBeginnen, zielmodusVorschau, zielmodusBestaetigen, zieleInSicht, cursorSetzen } from "../src/eingabe/zielmodus.js";
import { rastenBeginnen } from "../src/eingabe/rasten.js";

const DATEN = datenLaden(rohdaten, { texte });
const TIERS = ["lehrling", "geselle", "meister", "goettlich"].map((tier) => `hellsicht_${tier}`);
const ZAUBER = ["hellsicht_karte", "hellsicht_schaetze", "hellsicht_magie"];
const AUGEN = DATEN.faehigkeiten.fremde_augen;
const TAGS = AUGEN.tags;
// Ninkasi links; Spalte 6 trennt den zweiten Raum ab, Spalten 11 bis 13 sind massiv, dahinter ein dritter
const KARTE = ["####################", "#.....#....###.....#", "#..........###.....#", "#.....#....###.....#", "####################"];

function aufbau({ goettlich = 0, geselle = 0, meister = 0, karte = KARTE } = {}) {
  const spiel = miniSpiel(karte, {
    zustaende: DATEN.zustaende, effekte: DATEN.effekte, skills: DATEN.skills,
    faehigkeiten: { ...DATEN.faehigkeiten, fremde_augen: { ...AUGEN, risiko: undefined, verbrauch: undefined, abklingzeit: undefined } },
  });
  const ninkasi = spielerinSetzen(spiel, 1, 2);
  ninkasi.sicht = { reichweite: 3, imFinstern: 2 };
  ninkasi.skills = {};
  for (const [name, stufe] of [["hellsicht_goettlich", goettlich], ["hellsicht_geselle", geselle], ["hellsicht_meister", meister]]) lernen(spiel, ninkasi, name, stufe);
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  const { ebene } = spiel.zustand;
  ebene.erkundet.fill(0);
  ebene.erinnerung.fill(null);
  sichtfeldAktualisieren(spiel);
  return { spiel, ninkasi, ebene };
}

function lernen(spiel, ninkasi, name, stufe) {
  if (stufe) ninkasi.skills[name] = { lernpunkte: schwellenVon(spiel, skillVon(spiel, name))[stufe - 1], rest: 0 };
}

const wirken = (spiel, ninkasi, effekt, ziel = ninkasi) => {
  effektAnwenden(spiel, effekt, { quelleId: ninkasi.id, urheberId: ninkasi.id, zielId: ziel.id, tags: TAGS });
  vorgangAbschliessen(spiel);
};
const spaeherin = (spiel, x, y, zusatz = {}) => wesen(spiel, x, y, "feinde", 100, { sicht: { reichweite: 7 }, ...zusatz });
const gegenstand = (spiel, x, y, zusatz = {}) => entitaetErzeugen(spiel.zustand, { typ: "bier", text: "gegenstand.bier", aufhebbar: true, position: { x, y }, ...zusatz });

test("Grundgerüst Hellsicht: vier Tiers an Magie allgemein, der göttliche lehrt Fremde Augen", () => {
  const spiel = neuesSpiel(DATEN, 1), ninkasi = spielerin(spiel.zustand);
  assert.deepEqual(Object.keys(DATEN.skills).filter((name) => skillVon(spiel, name).set === "hellsicht"), TIERS);
  assert.deepEqual(TIERS.map((name) => skillVon(spiel, name).tier), [1, 2, 3, 4]);
  assert.deepEqual(skillVon(spiel, TIERS[0]).voraussetzungen, [{ skill: "magie_allgemein_lehrling", stufe: 3 }]);
  assert.deepEqual(skillVon(spiel, TIERS[2]).voraussetzungen, [{ skill: "magie_allgemein_geselle", stufe: 3 }]);
  const kennt = () => faehigkeitenVon(spiel, ninkasi).some((eintrag) => (eintrag.faehigkeit ?? eintrag) === "fremde_augen");
  assert.equal(kennt(), false);
  lernen(spiel, ninkasi, TIERS[3], 1);
  assert.equal(kennt(), true);
  const namen = (faehigkeit) => verbesserndeSkills(spiel, ninkasi, DATEN.faehigkeiten[faehigkeit]).map(({ name }) => name).filter((name) => TIERS.includes(name));
  for (const zauber of ZAUBER) assert.deepEqual(namen(zauber), TIERS.slice(0, 3), zauber);
  assert.deepEqual(namen("fremde_augen"), [TIERS[0], TIERS[2], TIERS[3]], "die Kraft ändert an den Augen nichts");
});

test("Lehrling, Geselle, Meister: billiger, größerer Umkreis, längere Dauer", () => {
  const spiel = neuesSpiel(DATEN, 1), ninkasi = spielerin(spiel.zustand);
  const { mp } = verbrauchVon(spiel, ninkasi, DATEN.faehigkeiten.hellsicht_karte);
  lernen(spiel, ninkasi, TIERS[0], 5);
  assert.ok(verbrauchVon(spiel, ninkasi, DATEN.faehigkeiten.hellsicht_karte).mp < mp);
  const { dauer, modifikatoren: [{ betrag }] } = DATEN.zustaende.hellsicht_karte;
  const weit = `#${".".repeat(48)}#`;
  const gezeigt = (stufen) => {
    const { spiel: klein, ninkasi: seherin, ebene } = aufbau({ ...stufen, karte: ["#".repeat(50), weit, weit, weit, "#".repeat(50)] });
    wirken(klein, seherin, "hellsicht_karte");
    const instanz = seherin.zustaende.find(({ name }) => name === "hellsicht_karte");
    let weite = 0;
    for (let x = 0; x < 50; x++) if (ebene.erinnerung[feldIndex(ebene, x, 2)] !== null) weite = x - seherin.position.x;
    return { weite, dauer: instanz.ende - instanz.beginn };
  };
  assert.deepEqual(gezeigt({}), { weite: betrag, dauer });
  const voll = gezeigt({ geselle: 5, meister: 5 });
  assert.ok(voll.weite >= Math.floor(betrag * 1.4) && voll.weite <= Math.ceil(betrag * 1.5), `${voll.weite}`);
  assert.equal(voll.dauer, dauer * 2);
  assert.ok(gezeigt({ geselle: 1 }).weite > betrag, "schon Stufe 1 reicht weiter");
});

test("Karte: Gelände durch Wände bekannt, nicht erkundet, massiver Fels bleibt unbekannt; sie wandert mit und endet", () => {
  const { spiel, ninkasi, ebene } = aufbau({ karte: [KARTE[0] + "#".repeat(10), ...KARTE.slice(1, 4).map((zeile) => `${zeile.slice(0, 19)}........###`), KARTE[4] + "#".repeat(10)] });
  const bekannt = (x, y = 2) => ebene.erinnerung[feldIndex(ebene, x, y)] !== null;
  assert.equal(bekannt(9), false);
  wirken(spiel, ninkasi, "hellsicht_karte");
  assert.equal(bekannt(9), true);
  assert.equal(bekannt(15), true, "hinter der dicken Wand");
  assert.equal(bekannt(12), false, "Fels ohne offenen Nachbarn");
  assert.equal(ebene.erkundet[feldIndex(ebene, 9, 2)], 0);
  assert.equal(bekannt(18), false, "außerhalb des Umkreises");
  versetzen(spiel, ninkasi, { x: 3, y: 2 }, "schritt");
  assert.equal(bekannt(18), true, "der Umkreis wandert mit");
  zustandBeenden(spiel, ninkasi, ninkasi.zustaende[0], "abgelaufen");
  versetzen(spiel, ninkasi, { x: 5, y: 2 }, "schritt");
  assert.equal(bekannt(20), false);
});

test("Schätze und Magie orten: nur der Ort, durch Wände; Verschwundenes verschwindet, Magisches ist keine Gefahr", () => {
  const { spiel, ninkasi, ebene } = aufbau();
  const bier = gegenstand(spiel, 15, 2), amulett = gegenstand(spiel, 16, 2, { tags: ["magie"] });
  const hexe = wesen(spiel, 15, 1, "feinde", 10, { faehigkeiten: ["bann_schlaf"] }), dumpf = wesen(spiel, 15, 3);
  const dinge = (stueck) => erinnerteDingeAuf(ebene, feldIndex(ebene, stueck.position.x, stueck.position.y));
  wirken(spiel, ninkasi, "hellsicht_schaetze");
  assert.deepEqual([dinge(bier).gespuerteGegenstaende, dinge(amulett).gespuerteMagie], [[{ art: null }], 0]);
  assert.equal(wahrnehmungsart(spiel, ninkasi, hexe), null);
  wirken(spiel, ninkasi, "hellsicht_magie");
  assert.deepEqual([dinge(bier).gespuerteMagie, dinge(amulett).gespuerteMagie], [0, 1]);
  assert.equal(wahrnehmungsart(spiel, ninkasi, hexe), "geortet");
  assert.equal(wahrnehmungsart(spiel, ninkasi, dumpf), null);
  assert.deepEqual(wahrgenommeneFeinde(spiel), []);
  assert.deepEqual([feldBeschreiben(spiel, hexe.position).magisch, feldBeschreiben(spiel, hexe.position).wesen], [1, []]);
  // eine Art, die das Gespür für Schätze schon kennt, bleibt stehen
  ebene.erinnerteDinge[feldIndex(ebene, 15, 2)].gespuerteGegenstaende = [{ art: "getraenk" }];
  entitaetEntfernen(spiel.zustand, amulett.id);
  versetzen(spiel, ninkasi, { x: 2, y: 2 }, "schritt");
  assert.deepEqual(erinnerteDingeAuf(ebene, feldIndex(ebene, 15, 2)).gespuerteGegenstaende, [{ art: "getraenk" }]);
  assert.equal(ebene.erinnerteDinge[feldIndex(ebene, 16, 2)], undefined);
});

test("Fremde Augen: Ninkasi sieht mit, das eigene Sichtfeld bleibt, das fremde wandert und endet mit Band und Tod", () => {
  const { spiel, ninkasi, ebene } = aufbau({ goettlich: 2 });
  const eigenes = [...spiel.zustand.sichtbareFelder];
  assert.equal("fremdeSicht" in spiel.zustand, false);
  const feind = spaeherin(spiel, 2, 2);
  assert.ok(reichweiteSicht(spiel, feind) > reichweiteSicht(spiel, ninkasi));
  wirken(spiel, ninkasi, "fremde_augen", feind);
  assert.ok(eigenes.every((index) => spiel.zustand.sichtbareFelder.includes(index)));
  assert.ok(istSichtbar(spiel.zustand, 9, 2) && !istSelbstSichtbar(spiel.zustand, 9, 2));
  assert.ok(istSelbstSichtbar(spiel.zustand, 3, 2));
  assert.equal(ebene.erkundet[feldIndex(ebene, 9, 2)], 1, "wirklich gesehen");
  assert.equal(istSichtbar(spiel.zustand, 10, 2), false, "weiter sieht auch sie nicht");
  versetzen(spiel, feind, { x: 9, y: 2 }, "schritt");
  assert.ok(istSichtbar(spiel.zustand, 10, 2), "das Bild geht mit");
  weltLaufenLassen(spiel, DATEN.zustaende.fremde_augen.dauer + 100);
  assert.equal(hatZustand(feind, "fremde_augen"), false);
  assert.deepEqual(spiel.zustand.sichtbareFelder, eigenes, "nach dem Ablauf wieder nur das eigene");
  assert.equal("fremdeSicht" in spiel.zustand, false);
  wirken(spiel, ninkasi, "fremde_augen", feind);
  assert.ok(istSichtbar(spiel.zustand, 10, 2));
  entitaetEntfernen(spiel.zustand, feind.id);
  vorgangAbschliessen(spiel);
  assert.deepEqual(spiel.zustand.sichtbareFelder, eigenes);
});

test("Fremde Augen: Schlafende zeigen nur ihr Feld, bis sie erwachen; das Band einer anderen nützt nichts", () => {
  const { spiel, ninkasi } = aufbau({ goettlich: 1 });
  const feind = spaeherin(spiel, 9, 2, { ki: { modul: "jagen", wachzustand: "schlaeft" } });
  const fremde = wesen(spiel, 8, 1);
  zustandSetzen(spiel, feind, "fremde_augen", { quelleId: fremde.id });
  vorgangAbschliessen(spiel);
  assert.equal(istSichtbar(spiel.zustand, 9, 2), false);
  wirken(spiel, ninkasi, "fremde_augen", feind);
  assert.deepEqual([istSichtbar(spiel.zustand, 9, 2), istSichtbar(spiel.zustand, 9, 1)], [true, false]);
  feind.ki.wachzustand = "wach";
  vorgangAbschliessen(spiel);
  assert.equal(istSichtbar(spiel.zustand, 9, 1), true);
  zustandSetzen(spiel, feind, "schlaf", { quelleId: ninkasi.id });
  vorgangAbschliessen(spiel);
  assert.equal(istSichtbar(spiel.zustand, 9, 1), false);
});

test("Fremde Augen: je Stufe ein Wesen mehr, das älteste Band weicht dem neuen", () => {
  for (const stufe of [1, 2, 5]) {
    const { spiel, ninkasi } = aufbau({ goettlich: stufe });
    const alle = [1, 2, 3].flatMap((y) => [3, 4].map((x) => spaeherin(spiel, x, y)));
    for (const [nummer, feind] of alle.entries()) {
      spiel.zustand.zeit = nummer * 10;
      wirken(spiel, ninkasi, "fremde_augen", feind);
    }
    assert.deepEqual(alle.map((feind) => hatZustand(feind, "fremde_augen")), alle.map((_, nummer) => nummer >= alle.length - stufe), `Stufe ${stufe}`);
  }
});

test("Fremde Augen über den Zielmodus: der Befehl gelingt; Ziele nur mit Reichweite und Sichtlinie von Ninkasi aus", () => {
  const { spiel, ninkasi } = aufbau({ goettlich: 1 });
  const feind = spaeherin(spiel, 4, 2);
  const { modus } = zielmodusBeginnen(spiel, { zweck: "faehigkeit", faehigkeit: "fremde_augen" });
  assert.deepEqual(modus.cursor, feind.position);
  assert.ok(befehlGeben(spiel, zielmodusBestaetigen(spiel, modus).befehl).ok);
  assert.ok(hatZustand(feind, "fremde_augen"));
  versetzen(spiel, feind, { x: 9, y: 2 }, "schritt");
  const inLinie = wesen(spiel, 8, 2), umDieEcke = wesen(spiel, 9, 1);
  assert.deepEqual(new Set(zieleInSicht(spiel).map(({ id }) => id)), new Set([feind.id, inLinie.id, umDieEcke.id]));
  assert.equal(faehigkeitPruefen(spiel, ninkasi, "fremde_augen", { id: inLinie.id }), null, "weiter als ihre eigene Sicht");
  assert.equal(faehigkeitPruefen(spiel, ninkasi, "fremde_augen", { id: umDieEcke.id }), "keine_sichtlinie");
  // was auch durch fremde Augen niemand sieht, verrät die Vorschau nicht
  const leer = cursorSetzen(spiel, modus, { x: 15, y: 2 });
  const ohneWesen = zielmodusVorschau(spiel, leer);
  wesen(spiel, 15, 2);
  assert.deepEqual(zielmodusVorschau(spiel, leer), ohneWesen);
});

test("Gefahr: ein neuer Feind durch fremde Augen unterbricht, sperrt aber den Beginn von Rast und Reise nicht", () => {
  const { spiel, ninkasi } = aufbau({ goettlich: 1 });
  ninkasi.werte.lp.aktuell = 50;
  const feind = spaeherin(spiel, 9, 2);
  wirken(spiel, ninkasi, "fremde_augen", feind);
  assert.deepEqual([wahrgenommeneFeinde(spiel), selbstWahrgenommeneFeinde(spiel)], [[feind.id], []]);
  const einstellungen = { rastenTrotzFeinden: false, rastenBis: ["lp"] };
  assert.ok(rastenBeginnen(spiel, einstellungen).ablauf);
  const vorher = lageErfassen(spiel);
  const zweiter = wesen(spiel, 9, 3);
  assert.equal(gefahrPruefen(vorher, lageErfassen(spiel), ["gegner_in_sicht"]), "gegner_in_sicht");
  versetzen(spiel, zweiter, { x: 3, y: 2 }, "schritt");
  assert.equal(rastenBeginnen(spiel, einstellungen).grund, "feinde_in_sicht", "ein selbst gesehener sperrt");
});

test("Fallen entdeckt Ninkasi nur mit eigenen Augen", () => {
  for (const x of [3, 5]) {
    const { spiel, ninkasi } = aufbau({ goettlich: 1 });
    ninkasi.modifikatoren = [{ ziel: "entdecken", art: "plus", betrag: 1000, quelle: "test" }, { ziel: "reichweiteEntdecken", art: "plus", betrag: 9, quelle: "test" }];
    const falle = entitaetErzeugen(spiel.zustand, { typ: "testfalle", text: "falle.testfalle", falle: { tarnung: 1, effekt: "betaeubender_schlag" }, position: { x, y: 3 } });
    wirken(spiel, ninkasi, "fremde_augen", spaeherin(spiel, 4, 1));
    assert.ok(istSichtbar(spiel.zustand, x, 3));
    for (let i = 0; i < 30; i++) befehlGeben(spiel, { art: "warten" });
    assert.equal(Boolean(falle.entdeckt), x === 3, `Falle in Spalte ${x}`);
  }
});

test("Wechsel der Ebene: das Band reißt beim Zurückgelassenen, wer folgt, behält es", () => {
  const spiel = neuesSpiel(DATEN, 1), ninkasi = spielerin(spiel.zustand);
  ebeneWechseln(spiel, 2);
  const feld = (dx) => ({ x: ninkasi.position.x + dx, y: ninkasi.position.y });
  const bleibt = spaeherin(spiel, feld(1).x, feld(1).y), folgt = spaeherin(spiel, feld(-1).x, feld(-1).y, { beschworenVon: ninkasi.id });
  lernen(spiel, ninkasi, "hellsicht_goettlich", 5);
  for (const wer of [bleibt, folgt]) wirken(spiel, ninkasi, "fremde_augen", wer);
  assert.ok(hatZustand(bleibt, "fremde_augen") && hatZustand(folgt, "fremde_augen"));
  ebeneWechseln(spiel, 3);
  assert.ok(spiel.zustand.entitaeten[folgt.id] && hatZustand(folgt, "fremde_augen"));
  assert.equal(hatZustand(spiel.zustand.abgelegteEbenen[2].entitaeten[bleibt.id], "fremde_augen"), false);
  assert.ok(spiel.zustand.fremdeSicht.quellen.startsWith(`${folgt.id}:`));
});

test("Probeinhalt Hellsicht: im Keller liegen die Tontafeln und ein magischer Gegenstand", () => {
  const typen = rohdaten.ebenen.keller.gegenstaende.map(({ typ }) => typ);
  for (const typ of [...ZAUBER.map((zauber) => `tontafel_${zauber}`), "segensamulett"]) assert.ok(typen.includes(typ), typ);
  assert.ok(DATEN.gegenstaende.segensamulett.tags.includes("magie"));
});
