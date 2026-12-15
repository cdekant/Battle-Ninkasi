// Schilde (siehe docs/Gegenstaende.md, Ausrüstung, und docs/Wesen.md, Kampfwerte): Blocken nach den Tags des Angriffs,
// Strahlen nur nach den Daten, Gewicht als eigene Art, der Tag flaeche für die Deckung, der Tag geschoss, Zurückwerfen
// und die Datenprüfung
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { miniSpiel, wesen, lernendeSpielerin, gegenstandTragen, meldungenMitschneiden, rohdatenMitTesteintraegen, allesSichtbar } from "./hilfen.js";
import { befehlGeben } from "../src/kern/spiel.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { vorbereiten } from "../src/kern/daten.js";
import { effektAnwenden, kontextVervollstaendigen } from "../src/kern/effekte.js";
import { trefferwurfMitFolgen, trefferwurf } from "../src/systeme/kampf.js";
import { schildBlocken, blocktSchild, verlangsamungDes, ausweichabzugDes } from "../src/systeme/ausruestung.js";

const KARTE = ["#######", "#.....#", "#.....#", "#######"];
const PLAETZE = { hand: 2 };
const EFFEKTE = {
  pfeil: { schritte: [{ baustein: "schaden", art: "stich", menge: 5 }] },
  spucke: { schritte: [{ baustein: "trefferwurf", genauigkeit: 100, effekt: "pfeil" }] },
  spucken: { schritte: [{ baustein: "geschoss", reichweite: 6, effekt: "spucke" }] },
  explosion: { schritte: [{ baustein: "fuer_jedes_ziel", muster: { art: "kreis", radius: 1 }, effekt: "glut" }] },
  glut: { schritte: [{ baustein: "schaden", art: "feuer", menge: 60 }] },
};
// blockt fast sicher; gegen nach Bedarf
const schild = (gegen = ["nahkampf", "fernkampf", "wurf", "geschoss"], blocken = 1000000) => ({
  typ: "schild", text: "g.schild", tags: ["schild"], gewicht: 4000,
  ausruestung: { platz: "hand", ausweichabzug: 3, schild: { blocken, gegen }, modifikatoren: [{ ziel: "widerstand", tag: "flaeche", art: "plus", betrag: 100 }] },
});

function aufstellen(...vorlagen) {
  const spiel = miniSpiel(KARTE, { effekte: EFFEKTE });
  const ninkasi = lernendeSpielerin(spiel, 1, 1);
  Object.assign(ninkasi, { inventar: [], plaetze: { ...PLAETZE } });
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  for (const vorlage of vorlagen) ausruesten(spiel, ninkasi, vorlage);
  return { spiel, ninkasi };
}

function ausruesten(spiel, traegerin, vorlage) {
  const gegenstand = gegenstandTragen(spiel, traegerin, structuredClone(vorlage));
  traegerin.ausgeruestet = [...(traegerin.ausgeruestet || []), gegenstand.id];
  return gegenstand;
}

// Ein Schuss der Schützin auf das Ziel mit diesen Tags, wie aus systeme/fernkampf.js
function schuss(spiel, schuetzin, ziel, tags) {
  const kontext = kontextVervollstaendigen(spiel, { quelleId: schuetzin.id, zielId: ziel.id, tags, ursache: "schuss" });
  return trefferwurfMitFolgen(spiel, kontext, { genauigkeit: 1000000, effekt: "pfeil" });
}

test("Blocken des Schilds: nur gegen die Tags aus gegen, Strahlen nur, wenn gegen sie nennt, gesteigert über blocken.schild", () => {
  const { spiel, ninkasi } = aufstellen(schild(undefined, 20));
  const blocken = (tags) => schildBlocken(spiel, ninkasi, { tags });
  assert.equal(blocken(["nahkampf", "wucht"]), 20);
  assert.equal(blocken(["fernkampf", "spann"]), 20);
  assert.equal(blocken(["magie"]), 0, "keine Magie");
  assert.equal(blocken(["fernkampf", "energie", "strahl"]), 0, "kein Strahl");
  assert.equal(blocktSchild({ ausruestung: { schild: { blocken: 1, gegen: ["fernkampf", "strahl"] } } }, ["fernkampf", "strahl"]), true, "ein besonderer Schild schon");
  ninkasi.modifikatoren = [{ ziel: "blocken.schild", art: "plus", betrag: 4 }];
  assert.equal(blocken(["nahkampf"]), 24);
  assert.equal(blocken(["magie"]), 0, "der Skill hebt nur, was der Schild blockt");
  ninkasi.ausgeruestet = [];
  assert.equal(blocken(["nahkampf"]), 0, "nur angelegt");
});

test("Trefferwurf: der Schild blockt Schüsse, Magie trifft; getäuscht mindert auch das Blocken des Schilds", () => {
  const { spiel, ninkasi } = aufstellen(schild());
  const schuetzin = wesen(spiel, 4, 1, "feinde", 100);
  assert.equal(schuss(spiel, schuetzin, ninkasi, ["fernkampf"]), "geblockt");
  assert.equal(ninkasi.werte.lp.aktuell, 100);
  assert.equal(schuss(spiel, schuetzin, ninkasi, ["magie"]), "treffer");
  assert.equal(ninkasi.werte.lp.aktuell, 95);
  ninkasi.modifikatoren = [{ ziel: "blocken", art: "prozent", betrag: -100 }];
  assert.equal(schuss(spiel, schuetzin, ninkasi, ["fernkampf"]), "treffer", "Modifikatoren auf blocken wirken auf den Schild");
});

test("Trefferwurf: ein Angriff aus einem Profil zählt dem Schild als Nahkampf, auch ohne den Tag (Gegnerprofile)", () => {
  const { spiel, ninkasi } = aufstellen(schild(["nahkampf"]));
  const gegner = wesen(spiel, 2, 1, "feinde", 100);
  assert.equal(trefferwurf(spiel, { quelle: gegner, ziel: ninkasi, genauigkeit: 1000000, tags: [], nahkampf: true }).ergebnis, "geblockt");
  assert.equal(trefferwurf(spiel, { quelle: gegner, ziel: ninkasi, genauigkeit: 1000000, tags: [] }).ergebnis, "treffer", "ohne Profil nicht");
});

test("Gewicht: der Schild bremst als eigene Art wie leichte Rüstung, gewicht.schild und ausweichabzug.schild mindern", () => {
  const { spiel, ninkasi } = aufstellen(schild());
  const stueck = spiel.zustand.entitaeten[ninkasi.ausgeruestet[0]];
  const faktor = spiel.daten.regeln.ausruestung.verlangsamungJeKg.schild;
  assert.equal(verlangsamungDes(spiel, ninkasi, stueck), Math.round((4000 * faktor) / 10000));
  assert.equal(ausweichabzugDes(spiel, ninkasi, stueck), 3);
  ninkasi.modifikatoren = [{ ziel: "gewicht.schild", art: "prozent", betrag: -50 }, { ziel: "ausweichabzug.schild", art: "prozent", betrag: -100 }];
  assert.equal(verlangsamungDes(spiel, ninkasi, stueck), Math.round((2000 * faktor) / 10000));
  assert.equal(ausweichabzugDes(spiel, ninkasi, stueck), 0);
});

test("Flächen tragen den Tag flaeche: die Deckung des Schilds halbiert den Schaden, wer keinen trägt, nimmt alles", () => {
  const { spiel, ninkasi } = aufstellen(schild());
  const daneben = wesen(spiel, 2, 1, "feinde", 100);
  const werferin = wesen(spiel, 5, 2, "feinde", 100);
  effektAnwenden(spiel, "explosion", kontextVervollstaendigen(spiel, { quelleId: werferin.id, zielId: null, ursprung: { x: 1, y: 1 }, zielfeld: { x: 1, y: 1 } }));
  assert.equal(ninkasi.werte.lp.aktuell, 100 - 30);
  assert.equal(daneben.werte.lp.aktuell, 100 - 60);
});

test("Geschosse aus dem Baustein geschoss tragen den Tag geschoss und prallen am Schild ab", () => {
  const { spiel, ninkasi } = aufstellen(schild(["geschoss"]));
  const spuckerin = wesen(spiel, 4, 1, "feinde", 100);
  const meldungen = meldungenMitschneiden(spiel);
  effektAnwenden(spiel, "spucken", kontextVervollstaendigen(spiel, { quelleId: spuckerin.id, zielId: ninkasi.id }));
  assert.equal(meldungen.find((meldung) => meldung.art === "verfehlt")?.grund, "geblockt");
  assert.equal(ninkasi.werte.lp.aktuell, 100);
});

test("Zurückwerfen: ein geblocktes Geschoss trifft die Schützin, nie im Nahkampf, nie ohne Schild, nie ein zweites Mal", () => {
  const { spiel, ninkasi } = aufstellen(schild());
  ninkasi.modifikatoren = [{ ziel: "zurueckwerfen", art: "plus", betrag: 100 }];
  const schuetzin = wesen(spiel, 4, 1, "feinde", 100);
  const meldungen = meldungenMitschneiden(spiel);
  assert.equal(schuss(spiel, schuetzin, ninkasi, ["fernkampf"]), "geblockt");
  assert.equal(schuetzin.werte.lp.aktuell, 95, "derselbe Effekt trifft die Schützin");
  assert.deepEqual(meldungen.filter((meldung) => meldung.art === "zurueckgeworfen").map((meldung) => [meldung.quelle.id, meldung.ziel.id]), [[ninkasi.id, schuetzin.id]]);

  // im Nahkampf nicht
  schuss(spiel, schuetzin, ninkasi, ["nahkampf"]);
  assert.equal(schuetzin.werte.lp.aktuell, 95);

  // trägt auch die Schützin einen Schild und dieselbe Chance, fliegt es kein zweites Mal
  ausruesten(spiel, schuetzin, schild());
  Object.assign(schuetzin, { plaetze: { ...PLAETZE }, modifikatoren: [{ ziel: "zurueckwerfen", art: "plus", betrag: 100 }] });
  const vorher = meldungen.length;
  schuss(spiel, schuetzin, ninkasi, ["fernkampf"]);
  const neu = meldungen.slice(vorher);
  assert.equal(neu.filter((meldung) => meldung.art === "zurueckgeworfen").length, 1);
  assert.equal(neu.filter((meldung) => meldung.art === "verfehlt" && meldung.grund === "geblockt").length, 2, "Ninkasi blockt, die Schützin blockt den Rückflug");

  // natürliches Blocken (ohne Schild) wirft nichts zurück
  const { spiel: zweites, ninkasi: ohneSchild } = aufstellen();
  Object.assign(ohneSchild, { kampfwerte: { blocken: 1000000 }, modifikatoren: [{ ziel: "zurueckwerfen", art: "plus", betrag: 100 }] });
  const andere = wesen(zweites, 4, 1, "feinde", 100);
  assert.equal(schuss(zweites, andere, ohneSchild, ["fernkampf"]), "geblockt");
  assert.equal(andere.werte.lp.aktuell, 100);
});

test("Datenprüfung: schild { blocken, gegen } nur an einem Stück mit dem Tag schild", () => {
  const fehlerMit = (tags, schild) => {
    const daten = rohdatenMitTesteintraegen();
    Object.assign(daten.gegenstaende.testgegenstand, { tags, ausruestung: { platz: "hand", schild } });
    return vorbereiten(daten).fehler;
  };
  assert.deepEqual(fehlerMit(["schild"], { blocken: 10, gegen: ["nahkampf"] }), []);
  assert.match(fehlerMit([], { blocken: 10, gegen: ["nahkampf"] }).join("\n"), /Tag schild/);
  assert.match(fehlerMit(["schild"], { blocken: 10, gegen: [] }).join("\n"), /schild muss/);
  assert.match(fehlerMit(["schild"], { blocken: -1, gegen: ["nahkampf"] }).join("\n"), /schild muss/);
});

test("Schildschlag des Prüfschilds: Fähigkeit mit dem Schild, trifft und stößt ein Wesen daneben weg", async () => {
  const { rohdaten } = await import("../src/inhalt.js");
  const spiel = miniSpiel(KARTE, { effekte: rohdaten.effekte, faehigkeiten: rohdaten.faehigkeiten, gegenstaende: rohdaten.gegenstaende });
  const ninkasi = lernendeSpielerin(spiel, 1, 1);
  Object.assign(ninkasi, { inventar: [], plaetze: { ...PLAETZE } });
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  ausruesten(spiel, ninkasi, { typ: "pruefschild", ...rohdaten.gegenstaende.pruefschild });
  const ziel = wesen(spiel, 2, 1, "feinde", 1000);
  allesSichtbar(spiel);
  assert.equal(befehlGeben(spiel, { art: "faehigkeit", faehigkeit: "schildschlag", ziel: { id: ziel.id } }).ok, true);
  assert.deepEqual(ziel.position, { x: 3, y: 1 }, "ein Feld weit gestoßen");
  assert.ok(ziel.werte.lp.aktuell <= 1000 - 3, "1W4+2 Schaden");
});
