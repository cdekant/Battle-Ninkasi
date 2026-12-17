// Gespür für Magie (siehe docs/Welt.md, Sicht und Erinnerung, und docs/Wesen.md, Wahrnehmung): was magisch ist,
// gespürte magische Gegenstände in der Erinnerung der Karte, gedämpft durch Festes, Sehen ersetzt das Gespürte,
// magische Wesen als eigene Art der Wahrnehmung vor dem Spüren, Untersuchen und Laufen.
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { miniSpiel, spielerinSetzen, wesen, gegenstandTragen } from "./hilfen.js";
import { holen } from "../src/kern/register.js";
import { entitaetErzeugen, entitaetEntfernen } from "../src/kern/zustand.js";
import { feldIndex } from "../src/welt/karte.js";
import { istMagisch, reichweiteMagie } from "../src/systeme/magiegespuer.js";
import { wahrnehmungsart } from "../src/systeme/sinne.js";
import { erinnerungAuffrischen, erinnerteDingeAuf } from "../src/systeme/erinnerung.js";
import { feldBeschreiben } from "../src/systeme/untersuchen.js";
import { bemerkenswerteNachbarn } from "../src/eingabe/laufen.js";

// Zwei Kammern, getrennt durch eine Wand: Ninkasi links, rechts hinter der Wand Felder für Gegenstände und Wesen
const KARTE = [
  "###########",
  "#...#.....#",
  "###########",
];
const FAEHIGKEITEN = {
  feuerball: { text: "x", tags: ["magie"] },
  biss: { text: "x", tags: ["koerper"] },
};
const ZUSTAENDE = {
  verzaubert: { text: "x", tags: ["magie"] },
  verflucht: { text: "x", tags: ["fluch"] },
};
const AMULETT = { aufhebbar: true, text: "x", tags: ["magie"], ausruestung: { platz: "hals" } };
const ZAUBERSTAB = { aufhebbar: true, text: "x", ausruestung: { platz: "hand", faehigkeiten: ["feuerball"] } };
const KNUEPPEL = { aufhebbar: true, text: "x", ausruestung: { platz: "hand", faehigkeiten: ["biss"] } };

function aufbau({ magie = 0 } = {}) {
  const spiel = miniSpiel(KARTE, { faehigkeiten: FAEHIGKEITEN, zustaende: ZUSTAENDE });
  const ninkasi = spielerinSetzen(spiel, 1, 1);
  ninkasi.modifikatoren = [{ ziel: "reichweiteMagie", art: "plus", betrag: magie }];
  spiel.zustand.sichtbareFelder = [];
  return { spiel, ninkasi, ebene: spiel.zustand.ebene };
}

const legen = (spiel, x, y, komponenten = AMULETT) => entitaetErzeugen(spiel.zustand, { ...komponenten, position: { x, y } });
const spueren = (spiel) => holen("nachSicht", "magiegespuer")(spiel);
const magieAuf = (ebene, x, y) => erinnerteDingeAuf(ebene, feldIndex(ebene, x, y)).gespuerteMagie;

test("Gespür für Magie: magisch sind Stücke mit Tag oder magischer Fähigkeit, Wesen mit magischer Fähigkeit, Stück oder Zustand; ein Fluch allein nicht", () => {
  const { spiel } = aufbau();
  assert.equal(istMagisch(spiel, legen(spiel, 6, 1)), true, "Tag magie am Stück");
  assert.equal(istMagisch(spiel, legen(spiel, 6, 1, ZAUBERSTAB)), true, "gewährt eine magische Fähigkeit");
  assert.equal(istMagisch(spiel, legen(spiel, 6, 1, KNUEPPEL)), false, "gewährt eine Fähigkeit ohne Magie");
  assert.equal(istMagisch(spiel, legen(spiel, 6, 1, { aufhebbar: true, text: "x", verflucht: true })), false, "ein Fluch allein ist keine Magie");

  assert.equal(istMagisch(spiel, wesen(spiel, 7, 1, "feinde", 10, { faehigkeiten: ["biss"] })), false);
  assert.equal(istMagisch(spiel, wesen(spiel, 7, 1, "feinde", 10, { faehigkeiten: ["feuerball"] })), true, "kennt einen Zauber");
  assert.equal(istMagisch(spiel, wesen(spiel, 7, 1, "feinde", 10, { zustaende: [{ name: "verzaubert" }] })), true, "trägt einen magischen Zustand");
  assert.equal(istMagisch(spiel, wesen(spiel, 7, 1, "feinde", 10, { zustaende: [{ name: "verflucht" }] })), false);
  const traegerin = wesen(spiel, 8, 1);
  const amulett = gegenstandTragen(spiel, traegerin, AMULETT);
  assert.equal(istMagisch(spiel, traegerin), false, "im Gepäck zählt das Amulett nicht");
  traegerin.plaetze = { hals: 1 };
  traegerin.ausgeruestet = [amulett.id];
  assert.equal(istMagisch(spiel, traegerin), true, "angelegt schon");
  const stabtraegerin = wesen(spiel, 9, 1);
  const stab = gegenstandTragen(spiel, stabtraegerin, ZAUBERSTAB);
  stabtraegerin.plaetze = { hand: 2 };
  stabtraegerin.ausgeruestet = [stab.id];
  assert.equal(istMagisch(spiel, stabtraegerin), true, "der angelegte Stab gewährt den Zauber");
});

test("Gespür für Magie: ohne Reichweite nichts, gedämpft durch die Wand, nur magische Stücke, gezählt je Feld", () => {
  const fest = miniSpiel(KARTE).daten.regeln.wahrnehmung.spuerkostenFest;
  // bis (6, 1): zwei offene Felder, die Wand, zwei offene
  const kosten = 2 + fest + 2;
  const ohne = aufbau();
  legen(ohne.spiel, 6, 1);
  spueren(ohne.spiel);
  assert.equal(reichweiteMagie(ohne.spiel, ohne.ninkasi), 0);
  assert.deepEqual(ohne.ebene.erinnerteDinge, {}, "ohne Skill spürt sie keine Magie");

  const knapp = aufbau({ magie: kosten - 1 });
  legen(knapp.spiel, 6, 1);
  spueren(knapp.spiel);
  assert.equal(magieAuf(knapp.ebene, 6, 1), 0, "einen Schritt zu kurz");

  const { spiel, ebene } = aufbau({ magie: kosten });
  legen(spiel, 6, 1);
  legen(spiel, 6, 1, ZAUBERSTAB);
  legen(spiel, 3, 1, KNUEPPEL);
  spueren(spiel);
  assert.equal(magieAuf(ebene, 6, 1), 2, "zwei magische Stücke hinter der Wand");
  assert.equal(magieAuf(ebene, 3, 1), 0, "kein magisches Stück");
  assert.equal(erinnerteDingeAuf(ebene, feldIndex(ebene, 6, 1)).gespuerteGegenstaende.length, 0, "was für Stücke, sagt nur das Gespür für Schätze");
});

test("Gespür für Magie: Gesehenes geht vor, ein Feld ohne Magie verliert das Gespürte, Sehen ersetzt es", () => {
  const { spiel, ebene } = aufbau({ magie: 20 });
  const amulett = legen(spiel, 7, 1);
  legen(spiel, 8, 1);
  ebene.erinnerteDinge[feldIndex(ebene, 8, 1)] = { gegenstaende: [{ typ: "dolch", text: "x", anzahl: 1 }] };
  spiel.zustand.sichtbareFelder = [feldIndex(ebene, 3, 1)];
  legen(spiel, 3, 1);
  spueren(spiel);
  assert.equal(magieAuf(ebene, 8, 1), 0, "das erinnerte Gesehene bleibt");
  assert.equal(magieAuf(ebene, 3, 1), 0, "was sie sieht, spürt sie nicht");
  assert.equal(magieAuf(ebene, 7, 1), 1);

  const index = feldIndex(ebene, 7, 1);
  ebene.erinnerteDinge[index].oberflaeche = "bier";
  entitaetEntfernen(spiel.zustand, amulett.id);
  spueren(spiel);
  assert.deepEqual(ebene.erinnerteDinge[index], { oberflaeche: "bier" }, "keine Magie mehr, die Oberfläche bleibt");

  legen(spiel, 6, 1);
  spueren(spiel);
  assert.equal(magieAuf(ebene, 6, 1), 1);
  erinnerungAuffrischen(spiel, [feldIndex(ebene, 6, 1)]);
  assert.equal(magieAuf(ebene, 6, 1), 0, "gesehen ersetzt gespürt");
});

test("Gespür für Magie: ein magisches Wesen gilt als magisch vor dem Spüren, ein gewöhnliches bleibt gespürt", () => {
  const { spiel, ninkasi } = aufbau({ magie: 20 });
  ninkasi.spueren = { reichweite: 20 };
  const zauberin = wesen(spiel, 6, 1, "feinde", 10, { faehigkeiten: ["feuerball"] });
  const beisser = wesen(spiel, 7, 1, "feinde", 10, { faehigkeiten: ["biss"] });
  assert.equal(wahrnehmungsart(spiel, ninkasi, zauberin), "magisch");
  assert.equal(wahrnehmungsart(spiel, ninkasi, beisser), "gespuert");
  ninkasi.modifikatoren = [];
  assert.equal(wahrnehmungsart(spiel, ninkasi, zauberin), "gespuert", "ohne Gespür für Magie nur gespürt");
  ninkasi.spueren = { reichweite: 0 };
  assert.equal(wahrnehmungsart(spiel, ninkasi, zauberin), null);
  ninkasi.modifikatoren = [{ ziel: "reichweiteMagie", art: "plus", betrag: 20 }];
  assert.equal(wahrnehmungsart(spiel, ninkasi, zauberin), "magisch", "Magie spürt sie auch ohne das Spüren der Wesen");
  assert.equal(wahrnehmungsart(spiel, ninkasi, beisser), null);
});

test("Gespür für Magie: auch auf unbekannten Feldern, Untersuchen zählt Stücke und Wesen, Laufen hält daneben", () => {
  const { spiel, ebene } = aufbau({ magie: 20 });
  const index = feldIndex(ebene, 6, 1);
  ebene.erinnerung[index] = null;
  legen(spiel, 6, 1);
  assert.equal(feldBeschreiben(spiel, { x: 6, y: 1 }), null, "unbekannt und nichts gespürt");
  spueren(spiel);
  const beschreibung = feldBeschreiben(spiel, { x: 6, y: 1 });
  assert.equal(beschreibung.gelaende, null, "das Gelände bleibt unbekannt");
  assert.equal(beschreibung.erinnert.gespuerteMagie, 1);
  assert.equal(beschreibung.magisch, 0);

  wesen(spiel, 8, 1, "feinde", 10, { faehigkeiten: ["feuerball"] });
  assert.equal(feldBeschreiben(spiel, { x: 8, y: 1 }).magisch, 1);
  assert.equal(feldBeschreiben(spiel, { x: 8, y: 1 }).gespuert, 0, "magisch, nicht zusätzlich gespürt");

  legen(spiel, 2, 1);
  spiel.zustand.ebene.erinnerung[feldIndex(ebene, 2, 1)] = null;
  spueren(spiel);
  assert.deepEqual(bemerkenswerteNachbarn(spiel), ["2,1"], "gespürte Magie neben ihr ist bemerkenswert");
});
