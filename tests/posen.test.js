import { test } from "node:test";
import assert from "node:assert/strict";
import { poseBildnummer, posenPruefen, aktionsartenDerPosen, aussehenDesTiles, schichtTiles, schichtenPruefen } from "../src/anzeige/posen.js";
import posen from "../grafik/posen.js";
import schichten from "../grafik/schichten.js";
import tileset from "../grafik/tileset.js";
import { pflichtgroessen } from "../src/anzeige/tilebilder.js";
import { rohdaten } from "../src/inhalt.js";

const probe = {
  held: { bilder: { 1: "held", 2: "held_2", 3: "held_3", 4: "held_hieb" }, folgen: { vorgabe: [1, 2, 3, 2], nahkampf: [4, 1] } },
};

test("poseBildnummer: jeder Zug schaltet ein Bild weiter, die Folge beginnt nach dem Laden gleich", () => {
  const bilder = [0, 1, 2, 3, 4, 5].map((zuege) => poseBildnummer(probe.held, { zuege }));
  assert.deepEqual(bilder, [1, 2, 3, 2, 1, 2]);
  assert.equal(poseBildnummer(probe.held, {}), 1, "ohne Zugzähler das erste Bild");
  assert.equal(poseBildnummer(undefined, { zuege: 3 }), null);
});

test("poseBildnummer: die letzte Aktion wählt ihre Folge, unbekannte Aktionen die Vorgabe", () => {
  assert.equal(poseBildnummer(probe.held, { zuege: 2, letzteAktion: "nahkampf" }), 4);
  assert.equal(poseBildnummer(probe.held, { zuege: 3, letzteAktion: "nahkampf" }), 1);
  assert.equal(poseBildnummer(probe.held, { zuege: 2, letzteAktion: "bewegen" }), 3);
});

test("posenPruefen: fehlende Tiles, unbekannte Aktionen und Lücken in den Folgen", () => {
  const kleinesTileset = { saetze: { 16: { held: {} }, 64: { held: {}, held_2: {} } } };
  const fehler = posenPruefen({
    held: { bilder: { 1: "held", 2: "held_2", 3: "held_fehlt" }, folgen: { vorgabe: [1, 2, 4], tanzen: [1], warten: [] } },
    ohne: { bilder: { 1: "held" }, folgen: {} },
  }, kleinesTileset, ["warten"]);
  assert.deepEqual(fehler, [
    'posen.held: Bild 3 "held_fehlt" ist kein Tile',
    'posen.held: Folge "vorgabe" nennt fehlendes Bild 4',
    'posen.held: Folge "tanzen" ist keine Aktionsart',
    'posen.held: Folge "warten" ist leer',
    'posen.ohne: ohne Folge "vorgabe"',
  ]);
});

test("grafik/posen.js passt zu Tileset und Aktionsarten, jedes Bild in jedem Satz", () => {
  assert.deepEqual(posenPruefen(posen, tileset, aktionsartenDerPosen(rohdaten)), []);
  for (const satzGroesse of pflichtgroessen(tileset)) {
    const satz = tileset.saetze[satzGroesse];
    for (const pose of Object.values(posen)) {
      for (const tile of Object.values(pose.bilder)) assert.ok(satz[tile], `${tile} fehlt im Satz ${satzGroesse}`);
    }
  }
});

const probeschichten = {
  reihenfolge: ["beine", "brust", "kopf"],
  stuecke: {
    hose: { held: { 1: "hose_held", 2: "hose_held_2", 3: "hose_held_2", 4: "hose_held" } },
    hemd: { held: { 1: "hemd_held", 2: "hemd_held", 3: "hemd_held", 4: "hemd_held" } },
    helm: { held: { 1: "helm_held", 2: "helm_held", 3: "helm_held", 4: "helm_held" }, schleim: { 1: "helm_schleim" } },
  },
};

test("aussehenDesTiles: Bilder einer Pose gehören zu ihrem Aussehen, Schichten zu ihrem Stück, Varianten zum Gelände", () => {
  assert.equal(aussehenDesTiles("held_hieb", { posen: probe }), "held");
  assert.equal(aussehenDesTiles("schleim", { posen: probe }), "schleim");
  assert.equal(aussehenDesTiles("hose_held_2", { posen: probe, schichten: probeschichten }), "hose");
  assert.equal(aussehenDesTiles("moos", { varianten: { boden: [{ tile: "boden", gewicht: 9 }, { tile: "moos", gewicht: 1 }] } }), "boden");
});

test("schichtTiles: von unten nach oben nach Platz, je Bild der Pose, ohne Pose Bild 1", () => {
  const angelegt = [{ aussehen: "helm", platz: "kopf" }, { aussehen: "ring", platz: "finger" }, { aussehen: "hose", platz: "beine" }, { aussehen: "hemd", platz: "brust" }];
  assert.deepEqual(schichtTiles(probeschichten, "held", 2, angelegt), ["hose_held_2", "hemd_held", "helm_held"]);
  assert.deepEqual(schichtTiles(probeschichten, "held", 1, angelegt), ["hose_held", "hemd_held", "helm_held"]);
  assert.deepEqual(schichtTiles(probeschichten, "schleim", null, angelegt), ["helm_schleim"], "ohne Pose Bild 1, ohne Schicht nichts");
  assert.deepEqual(schichtTiles({}, "held", 1, angelegt), []);
});

test("schichtenPruefen: Tiles, Gegenstände, Plätze und Bilder der Pose", () => {
  const kleinesTileset = { saetze: { 64: { held: {}, hose_held: {}, helm_schleim: {} } } };
  const daten = {
    regeln: { ausruestung: { plaetze: ["kopf", "beine", "hand"] } },
    gegenstaende: { hose: { ausruestung: { platz: "beine" } }, schwert: { ausruestung: { platz: "hand" } }, helm: { ausruestung: { platz: "kopf" } } },
  };
  const fehler = schichtenPruefen({
    reihenfolge: ["beine", "kopf", "schwanz"],
    stuecke: {
      hose: { held: { 1: "hose_held", 2: "hose_held", 3: "hose_held", 9: "hose_held" } },
      schwert: { schleim: { 1: "helm_schleim" } },
      mantel: { schleim: { 1: "helm_schleim" } },
      helm: { schleim: { 1: "helm_schleim" }, held: { 1: "helm_held", 2: "helm_held", 3: "helm_held", 4: "helm_held" } },
    },
  }, kleinesTileset, probe, daten);
  assert.deepEqual(fehler, [
    'schichten.reihenfolge: "schwanz" ist kein Platz',
    "schichten.hose.held: Bild 4 fehlt",
    "schichten.hose.held: Bild 9 gibt es nicht",
    'schichten.schwert: Platz "hand" fehlt in der Reihenfolge',
    "schichten.mantel: kein Gegenstand zum Anlegen",
    'schichten.helm.held: Bild 1 "helm_held" ist kein Tile',
    'schichten.helm.held: Bild 2 "helm_held" ist kein Tile',
    'schichten.helm.held: Bild 3 "helm_held" ist kein Tile',
    'schichten.helm.held: Bild 4 "helm_held" ist kein Tile',
  ]);
});

test("grafik/schichten.js passt zu Tileset, Posen und Inhalt, jedes Tile in jedem Satz", () => {
  assert.deepEqual(schichtenPruefen(schichten, tileset, posen, rohdaten), []);
  for (const satzGroesse of pflichtgroessen(tileset)) {
    const satz = tileset.saetze[satzGroesse];
    for (const jeTraeger of Object.values(schichten.stuecke)) {
      for (const bilder of Object.values(jeTraeger)) for (const tile of Object.values(bilder)) assert.ok(satz[tile], `${tile} fehlt im Satz ${satzGroesse}`);
    }
  }
});
