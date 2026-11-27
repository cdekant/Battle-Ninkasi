// Eigene Zielgebiete der Rezepte (Bedingung rezept, src/systeme/sud.js bedingungenVerfehlt), der verborgene Hinweis
// (src/systeme/brauschulen.js bedingungHinweis), Kräuter im Sud kennenlernen (src/systeme/brauen.js), das Rezeptbuch
// als Fenster (src/eingabe/rezeptbuch.js, src/anzeige/braufenster.js) und die Marke im Spinnennetz.
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { miniSpiel, meldungenMitschneiden, gegenstandTragen, lernendeSpielerin } from "./hilfen.js";
import { befehlGeben, datenLaden, neuesSpiel } from "../src/kern/spiel.js";
import { rohdaten, texteDe } from "../src/inhalt.js";
import { vorbereiten } from "../src/kern/daten.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { entitaetMitId, spielerin } from "../src/kern/zustand.js";
import sude from "../daten/sude.js";
import effekte from "../daten/effekte.js";
import zustaende from "../daten/zustaende.js";
import { aufgedeckteZielgebiete } from "../src/systeme/rezepte.js";
import { trockenbierIm } from "../src/systeme/trockenbier.js";
import { gelaendeSetzen } from "../src/systeme/gelaende.js";
import { rezeptbuchOeffnen, rezeptbuchTaste } from "../src/eingabe/rezeptbuch.js";
import { braufensterOeffnen } from "../src/eingabe/brauen.js";
import { fensterOeffnen } from "../src/eingabe/fenster.js";
import { fensterHtml } from "../src/anzeige/fenster.js";
import "../src/anzeige/braufenster.js";
import { spinnennetzSvg } from "../src/anzeige/spinnennetz.js";
import { bedingungHinweisText } from "../src/anzeige/logzeilen.js";
import { erstelleTexte } from "../src/anzeige/texte.js";
import { erstelleGrammatik } from "../src/anzeige/grammatik.js";
import grammatikDe from "../sprache/de/grammatik.js";

const RAUM = ["######", "#..u.#", "#....#", "######"];
const GEGENSTAENDE = {
  ...sude,
  malz: { text: "g.malz", aufhebbar: true, stapelbar: true, gewicht: 500, zutat: { art: "grundstoff", extrakt: 80, farbe: 4, aromen: { malz: 80, suesse: 20 } } },
  // ein Kraut, das Ninkasi zu Beginn nicht kennt
  kraut: { text: "g.kraut", aufhebbar: true, stapelbar: true, gewicht: 100, zutat: { art: "gewuerz", aromen: { malz: 80 }, schwierigkeit: 20 } },
  flasche: { text: "g.flasche", aufhebbar: true, stapelbar: true, gewicht: 400, gefaess: true },
  tafel: { text: "g.tafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lerne_eigenes" } },
};
// das eigene Gebiet liegt genau auf dem hellen, ist aber nur nach seinem Rezept erreichbar
const ZIELGEBIETE = {
  helles: { text: "z.helles", familie: "test", spannen: { farbe: [0, 20], malz: [50, 100] } },
  eigenes: { text: "z.eigenes", familie: "test", spannen: { farbe: [0, 20], malz: [50, 100] }, bonus: 150, bedingungen: { rezept: ["eigenes_rezept"] } },
};
const WARM = { maische: "warm", gewuerz: "frueh" };
const REZEPTE = { eigenes_rezept: { text: "r.eigenes", zielgebiet: "eigenes", portionen: 1, zutaten: [{ typ: "malz", menge: 2 }], verfahren: WARM, kultur: "hefe", kniff: { bonus: 20 }, ep: 50 } };
const TROCKENBIER = { gegenstand: "trockenbier", haltbarkeit: 500, muffig: "adjektiv.muffig", anruehren: { imKampfAb: 2, imKampf: { 2: 200, 3: 100 }, hitzeProzent: 75 } };

function spielBauen() {
  const kessel = { kessel: { text: "g.kessel", kennung: "u", passierbar: false, durchsichtig: true, kessel: { portionen: 4, unschaerfe: 0 } } };
  const spiel = miniSpiel(RAUM, {
    gelaende: kessel, effekte: { ...effekte, lerne_eigenes: { schritte: [{ baustein: "rezept_lernen", rezept: "eigenes_rezept" }] } }, zustaende, gegenstaende: GEGENSTAENDE, zielgebiete: ZIELGEBIETE,
    kulturen: { hefe: { text: "k.hefe", vergaerung: 75, vertraegt: 90 }, andere: { text: "k.andere", vergaerung: 75, vertraegt: 90 } },
    regeln: { brauen: { verderben: 0, schwach: { chance: 0, plus: 20 }, trockenbier: TROCKENBIER } },
  });
  spiel.daten.rezepte = REZEPTE;
  const ninkasi = lernendeSpielerin(spiel, 2, 1);
  Object.assign(ninkasi, { inventar: [], kulturen: ["hefe", "andere"] });
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  return { spiel, ninkasi, meldungen: meldungenMitschneiden(spiel) };
}
const tragen = (spiel, ninkasi, typ, anzahl = 1) => gegenstandTragen(spiel, ninkasi, { typ, ...structuredClone(GEGENSTAENDE[typ]), ...(anzahl > 1 && { anzahl }) });
const getraenkIm = (spiel, ninkasi) => ninkasi.inventar.map((id) => entitaetMitId(spiel.zustand, id)).filter((stueck) => stueck?.sud).at(-1);
function brauen(spiel, ninkasi, malz, befehl = {}) {
  const stapel = tragen(spiel, ninkasi, "malz", malz);
  tragen(spiel, ninkasi, "flasche");
  const ergebnis = befehlGeben(spiel, { art: "brauen", zutaten: [{ gegenstandId: stapel.id, menge: malz }], portionen: 1, kultur: "hefe", verfahren: WARM, ...befehl });
  assert.equal(ergebnis.ok, true, ergebnis.grund);
  return getraenkIm(spiel, ninkasi);
}

test("Eigenes Zielgebiet: frei der Stil darum herum ohne Hinweis, nach dem Rezept sein Gebiet mit Kniff, danach frei mit Hinweis", () => {
  const { spiel, ninkasi, meldungen } = spielBauen();
  assert.equal(brauen(spiel, ninkasi, 2).sud.zielgebiet, "helles", "ohne Rezept zählt das eigene Gebiet nicht");
  assert.ok(!meldungen.some((meldung) => meldung.art === "bedingung_verfehlt"), "verborgen verrät es sich nicht");
  befehlGeben(spiel, { art: "lesen", gegenstandId: tragen(spiel, ninkasi, "tafel").id });
  assert.ok(aufgedeckteZielgebiete(spiel).includes("eigenes"), "das Rezept deckt sein Gebiet auf");
  const bier = brauen(spiel, ninkasi, 2);
  assert.deepEqual([bier.sud.zielgebiet, bier.sud.rezept], ["eigenes", "eigenes_rezept"]);
  assert.equal(spiel.zustand.rezepte.eigenes_rezept.gelungen, true);
  assert.equal(brauen(spiel, ninkasi, 3).sud.zielgebiet, "helles", "ein anderes Verhältnis ist nicht nach Rezept");
  const hinweis = meldungen.filter((meldung) => meldung.art === "bedingung_verfehlt").at(-1);
  assert.deepEqual([hinweis.zielgebiet.name, hinweis.fehlt], ["eigenes", { art: "rezept", verlangt: ["eigenes_rezept"] }]);
});

test("Trockenbier: nach dem Rezept abgefüllt trifft es sein Gebiet nur mit der Kultur des Rezepts", () => {
  const { spiel, ninkasi } = spielBauen();
  befehlGeben(spiel, { art: "lesen", gegenstandId: tragen(spiel, ninkasi, "tafel").id });
  const malz = tragen(spiel, ninkasi, "malz", 4);
  tragen(spiel, ninkasi, "flasche", 2);
  assert.equal(befehlGeben(spiel, { art: "brauen", zutaten: [{ gegenstandId: malz.id, menge: 4 }], portionen: 2, kultur: null, verfahren: WARM, abfuellen: "trocken" }).ok, true);
  const [stueck] = trockenbierIm(spiel, ninkasi);
  assert.equal(stueck.trockenbier.rezept, "eigenes_rezept");
  assert.equal(befehlGeben(spiel, { art: "anruehren", gegenstandId: stueck.id, kultur: "andere" }).ok, true);
  assert.equal(getraenkIm(spiel, ninkasi).sud.zielgebiet, "helles");
  assert.equal(befehlGeben(spiel, { art: "anruehren", gegenstandId: trockenbierIm(spiel, ninkasi)[0].id, kultur: "hefe" }).ok, true);
  assert.equal(getraenkIm(spiel, ninkasi).sud.zielgebiet, "eigenes");
});

test("Kräuter: ein Sud am Kessel macht ein unbekanntes Kraut bekannt", () => {
  const { spiel, ninkasi, meldungen } = spielBauen();
  const malz = tragen(spiel, ninkasi, "malz", 2), kraut = tragen(spiel, ninkasi, "kraut");
  tragen(spiel, ninkasi, "flasche");
  assert.equal(befehlGeben(spiel, { art: "brauen", zutaten: [{ gegenstandId: malz.id, menge: 2 }, { gegenstandId: kraut.id, menge: 1 }], portionen: 1, kultur: "hefe", verfahren: WARM }).ok, true);
  assert.deepEqual(spiel.zustand.wissen.kraeuter, ["kraut"]);
  assert.ok(meldungen.some((meldung) => meldung.art === "kraut_erkannt"));
});

test("Rezeptbuch: Taste q öffnet, Buchstaben und Pfeile wählen, Esc schließt", () => {
  const { spiel, ninkasi } = spielBauen();
  befehlGeben(spiel, { art: "lesen", gegenstandId: tragen(spiel, ninkasi, "tafel").id });
  brauen(spiel, ninkasi, 3); // ein Hausrezept des hellen Biers dazu
  const zustand = rezeptbuchOeffnen();
  assert.deepEqual(rezeptbuchTaste(zustand, { code: "KeyB", zeichen: "b" }, spiel).zustand, { gewaehlt: 1 });
  assert.deepEqual(rezeptbuchTaste(zustand, { code: "KeyC", zeichen: "c" }, spiel).zustand, zustand, "hinter dem letzten nichts");
  assert.deepEqual(rezeptbuchTaste({ gewaehlt: 1 }, { code: "ArrowDown" }, spiel).zustand, { gewaehlt: 1 });
  assert.deepEqual(rezeptbuchTaste({ gewaehlt: 1 }, { code: "ArrowUp" }, spiel).zustand, { gewaehlt: 0 });
  assert.equal(rezeptbuchTaste(zustand, { code: "Escape" }, spiel).zustand, null);
});

test("Anzeige: Rezeptbuch und Braufenster nach Rezept mit Marke, Hinweis auf das Rezept, Spinnennetz mit Marke", () => {
  const grammatik = erstelleGrammatik(grammatikDe);
  const texte = erstelleTexte(texteDe, grammatik);
  const daten = datenLaden(rohdaten, { texte: texteDe, nomenPruefen: grammatik.pruefen });
  const spiel = neuesSpiel(daten, 5);
  const ninkasi = spielerin(spiel.zustand);
  ninkasi.kulturen = ["wilde_hefe"];
  ninkasi.inventar = [];
  const tragenAus = (typ, anzahl = 1) => gegenstandTragen(spiel, ninkasi, { typ, ...structuredClone(daten.gegenstaende[typ]), ...(anzahl > 1 && { anzahl }) });
  befehlGeben(spiel, { art: "lesen", gegenstandId: tragenAus("tontafel_dunkles_bier").id });
  const buch = fensterHtml({ spiel, daten, texte, version: "test" }, fensterOeffnen([], "rezeptbuch", rezeptbuchOeffnen()));
  assert.match(buch, /Dunkles Bier nach Art des Tempels/);
  assert.match(buch, /Gefundenes Rezept/);
  assert.match(buch, /Ziel: Dattelbier/);
  assert.match(buch, /1 Portion: 2 Bierbrote, Dattelbeutel/);
  assert.match(buch, /Verlangt: Rezept/);
  assert.match(buch, /Kniff: Wirkung \+20 %/);
  assert.match(buch, /netz-marke/);
  // am Kessel nach Rezept steht die Marke im Netz
  gelaendeSetzen(spiel, { x: ninkasi.position.x + 1, y: ninkasi.position.y }, "tonkessel");
  const brot = tragenAus("bierbrot", 2), datteln = tragenAus("datteln");
  tragenAus("leere_flasche");
  const { zustand } = braufensterOeffnen(spiel);
  const offen = fensterHtml({ spiel, daten, texte, version: "test" }, fensterOeffnen([], "brauen", { ...zustand, mengen: { [brot.id]: 2, [datteln.id]: 1 }, portionen: 1, kultur: "wilde_hefe", maische: "warm", gewuerz: "frueh" }));
  assert.match(offen, /nach Rezept/i);
  assert.match(offen, /netz-marke/);
  const text = bedingungHinweisText(spiel, texte, { zielgebiet: { name: "dattelbier", text: daten.zielgebiete.dattelbier.text }, fehlt: { art: "rezept", verlangt: ["dunkles_bier"] } });
  assert.equal(text, "Dattelbier gelingt nur nach Rezept: Dunkles Bier nach Art des Tempels.");
  const achsen = { a: { hoechstens: 100 }, b: { hoechstens: 100 }, c: { hoechstens: 100 } };
  assert.equal((spinnennetzSvg(achsen, { marke: { a: 50, b: 50, c: 50 } }).match(/netz-markenpunkt/g) ?? []).length, 3);
  assert.doesNotMatch(spinnennetzSvg(achsen, {}), /netz-marke/);
});

test("Datenprüfung: Bedingung rezept nennt Rezepte, die es gibt; ein Rezept erreicht sein Zielgebiet", () => {
  const fehlerMit = (aendern, teil) => {
    const roh = structuredClone(rohdaten);
    aendern(roh);
    return vorbereiten(roh).fehler.some((meldung) => meldung.includes(teil));
  };
  assert.ok(!fehlerMit(() => {}, "rezept"), "der Inhalt ist gültig");
  assert.ok(fehlerMit((roh) => { roh.zielgebiete.dattelbier.bedingungen.rezept = ["fremd"]; }, 'zielgebiete.dattelbier.bedingungen.rezept: "fremd" gibt es nicht'));
  assert.ok(fehlerMit((roh) => { roh.zielgebiete.dattelbier.bedingungen.rezept = ["anderes"]; roh.rezepte.anderes = { ...roh.rezepte.dunkles_bier }; }, 'rezepte.dunkles_bier: Zielgebiet "dattelbier" ist nur nach anderes erreichbar'));
});
