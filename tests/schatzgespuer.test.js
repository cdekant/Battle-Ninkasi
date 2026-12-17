// Gespür für Schätze (siehe docs/Welt.md, Sicht und Erinnerung): gespürte Gegenstände in der Erinnerung der Karte,
// gedämpft durch Festes, die Art nur bis reichweiteSchatzart, Sehen ersetzt das Gespürte, Untersuchen und Laufen.
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { miniSpiel, spielerinSetzen } from "./hilfen.js";
import { holen } from "../src/kern/register.js";
import { entitaetErzeugen, entitaetEntfernen } from "../src/kern/zustand.js";
import { feldIndex } from "../src/welt/karte.js";
import { schatzartVon, SCHATZARTEN } from "../src/systeme/schatzgespuer.js";
import { erinnerungAuffrischen, erinnerteDingeAuf } from "../src/systeme/erinnerung.js";
import { feldBeschreiben } from "../src/systeme/untersuchen.js";
import ausruestung from "../datenproben/ausruestung.js";
import fernwaffen from "../datenproben/fernwaffen.js";
import getraenke from "../datenproben/getraenke.js";
import zutaten from "../datenproben/zutaten.js";
import kessel from "../datenproben/kessel.js";
import wurfgegenstaende from "../datenproben/wurfgegenstaende.js";

// Zwei Kammern, getrennt durch eine Wand: Ninkasi links, rechts hinter der Wand Felder für Gegenstände
const KARTE = [
  "###########",
  "#...#.....#",
  "###########",
];
const SCHWERT = { aufhebbar: true, text: "x", ausruestung: { platz: "hand", angriffe: [{ name: "schwert" }] } };

function aufbau({ schaetze = 0, art = 0 } = {}) {
  const spiel = miniSpiel(KARTE);
  const ninkasi = spielerinSetzen(spiel, 1, 1);
  ninkasi.modifikatoren = [{ ziel: "reichweiteSchaetze", art: "plus", betrag: schaetze }, { ziel: "reichweiteSchatzart", art: "plus", betrag: art }];
  spiel.zustand.sichtbareFelder = [];
  return { spiel, ninkasi, ebene: spiel.zustand.ebene };
}

const legen = (spiel, x, y, komponenten = SCHWERT) => entitaetErzeugen(spiel.zustand, { ...komponenten, position: { x, y } });
const spueren = (spiel) => holen("nachSicht", "schatzgespuer")(spiel);
const gespuerteAuf = (ebene, x, y) => erinnerteDingeAuf(ebene, feldIndex(ebene, x, y)).gespuerteGegenstaende;

test("Gespür für Schätze: ohne Reichweite nichts, gedämpft durch die Wand, die Art nur bis reichweiteSchatzart", () => {
  const fest = miniSpiel(KARTE).daten.regeln.wahrnehmung.spuerkostenFest;
  // bis (6, 1): zwei offene Felder, die Wand, zwei offene
  const kosten = 2 + fest + 2;
  const ohne = aufbau();
  legen(ohne.spiel, 6, 1);
  spueren(ohne.spiel);
  assert.deepEqual(ohne.ebene.erinnerteDinge, {}, "ohne Skill spürt sie keine Gegenstände");

  const knapp = aufbau({ schaetze: kosten - 1 });
  legen(knapp.spiel, 6, 1);
  spueren(knapp.spiel);
  assert.deepEqual(gespuerteAuf(knapp.ebene, 6, 1), [], "einen Schritt zu kurz");

  const { spiel, ebene } = aufbau({ schaetze: kosten, art: kosten - 1 });
  legen(spiel, 6, 1);
  legen(spiel, 3, 1, getraenke.bier);
  legen(spiel, 5, 1, { text: "x", fest: true }); // nicht aufhebbar: kein Schatz
  spueren(spiel);
  assert.deepEqual(gespuerteAuf(ebene, 6, 1), [{ art: null }], "dort liegt etwas, die Art reicht nicht so weit");
  assert.deepEqual(gespuerteAuf(ebene, 3, 1), [{ art: "getraenk" }], "nah genug für die Art");
  assert.deepEqual(gespuerteAuf(ebene, 5, 1), []);
  spiel.zustand.entitaeten[spiel.zustand.spielerinId].modifikatoren[1].betrag = kosten;
  spueren(spiel);
  assert.deepEqual(gespuerteAuf(ebene, 6, 1), [{ art: "waffe" }]);
});

test("Gespür für Schätze: Gesehenes geht vor, ein leeres Feld verliert das Gespürte, Sehen ersetzt es", () => {
  const { spiel, ebene } = aufbau({ schaetze: 20, art: 20 });
  const schwert = legen(spiel, 7, 1);
  legen(spiel, 8, 1);
  const index = feldIndex(ebene, 8, 1);
  ebene.erinnerteDinge[index] = { gegenstaende: [{ typ: "dolch", text: "x", anzahl: 1 }] };
  spiel.zustand.sichtbareFelder = [feldIndex(ebene, 3, 1)];
  legen(spiel, 3, 1);
  spueren(spiel);
  assert.deepEqual(gespuerteAuf(ebene, 8, 1), [], "das erinnerte Gesehene bleibt");
  assert.deepEqual(gespuerteAuf(ebene, 3, 1), [], "was sie sieht, spürt sie nicht");
  assert.deepEqual(gespuerteAuf(ebene, 7, 1), [{ art: "waffe" }]);

  const oberflaeche = feldIndex(ebene, 7, 1);
  ebene.erinnerteDinge[oberflaeche].oberflaeche = "bier";
  entitaetEntfernen(spiel.zustand, schwert.id);
  spueren(spiel);
  assert.deepEqual(ebene.erinnerteDinge[oberflaeche], { oberflaeche: "bier" }, "nichts mehr gespürt, die Oberfläche bleibt");

  legen(spiel, 6, 1);
  spueren(spiel);
  assert.equal(gespuerteAuf(ebene, 6, 1).length, 1);
  erinnerungAuffrischen(spiel, [feldIndex(ebene, 6, 1)]);
  assert.deepEqual(erinnerteDingeAuf(ebene, feldIndex(ebene, 6, 1)).gespuerteGegenstaende, [], "gesehen ersetzt gespürt");
  assert.equal(erinnerteDingeAuf(ebene, feldIndex(ebene, 6, 1)).gegenstaende.length, 1);
});

test("Gespür für Schätze: auch auf unbekannten Feldern, Untersuchen nennt die Arten", () => {
  const { spiel, ebene } = aufbau({ schaetze: 20, art: 20 });
  const index = feldIndex(ebene, 6, 1);
  ebene.erinnerung[index] = null;
  legen(spiel, 6, 1);
  legen(spiel, 6, 1, getraenke.bier);
  assert.equal(feldBeschreiben(spiel, { x: 6, y: 1 }), null, "unbekannt und nichts gespürt");
  spueren(spiel);
  const beschreibung = feldBeschreiben(spiel, { x: 6, y: 1 });
  assert.equal(beschreibung.gelaende, null, "das Gelände bleibt unbekannt");
  assert.deepEqual(beschreibung.erinnert.gespuerteGegenstaende, ["waffe", "getraenk"]);
});

test("Arten der Schätze nach Komponenten: die erste passende gilt, sonst gegenstand", () => {
  assert.equal(schatzartVon(fernwaffen.schleuderstein), "munition", "Munition vor Wurf");
  assert.equal(schatzartVon(ausruestung.fackel), "waffe", "eine Fackel ist eine Waffe, auch wenn sie leuchtet");
  assert.equal(schatzartVon(fernwaffen.kurzbogen), "waffe");
  assert.equal(schatzartVon(wurfgegenstaende.wurfmesser), "waffe");
  assert.equal(schatzartVon(ausruestung.laterne), "ausruestung");
  assert.equal(schatzartVon(ausruestung.lederschuerze), "ausruestung");
  assert.equal(schatzartVon(getraenke.bier), "getraenk");
  assert.equal(schatzartVon(zutaten.gerstenmalz), "zutat");
  assert.equal(schatzartVon(zutaten.hefekrug), "zutat", "Kulturproben zählen zu den Zutaten");
  assert.equal(schatzartVon(zutaten.tontafel_dunkles_bier), "schrift");
  assert.equal(schatzartVon(kessel.holzkessel), "kessel");
  assert.equal(schatzartVon(getraenke.leere_flasche), "gegenstand");
  assert.equal(new Set(SCHATZARTEN.map(([art]) => art)).size, SCHATZARTEN.length);
});
