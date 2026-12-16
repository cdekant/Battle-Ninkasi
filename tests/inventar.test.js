// Inventar: Stapel, Ladungen, Behälter, Gewicht und Überladung, Fallenlassen, Material aus Stapeln
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { miniSpiel, spielerinSetzen, allesSichtbar, rohdatenMitTesteintraegen, meldungenMitschneiden } from "./hilfen.js";
import { befehlGeben, zeitkosten } from "../src/kern/spiel.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { entitaetErzeugen, entitaetenAuf, alleEntitaeten } from "../src/kern/zustand.js";
import { modifikatorHinzufuegen } from "../src/kern/werte.js";
import { lastVon, lastZuschlag, laststufeVon, einzelgewicht } from "../src/systeme/inventar.js";
import { inventarTaste, gewaehlterGegenstand } from "../src/eingabe/inventar.js";
import { vorbereiten } from "../src/kern/daten.js";

const RAUM = ["#######", "#.....#", "#.....#", "#######"];
const EFFEKTE = { schluck: { schritte: [{ baustein: "heilen", wertName: "lp", menge: 1 }] }, nichts: { schritte: [{ baustein: "heilen", wertName: "lp", menge: 0 }] }, weisheit: { schritte: [{ baustein: "heilen", wertName: "lp", menge: 1 }] } };
const GEGENSTAENDE = {
  testbier: { typ: "testbier", text: "g.testbier", aufhebbar: true, stapelbar: true, gewicht: 900, trinkbar: { effekt: "schluck" }, wirdZu: "testflasche" },
  testflasche: { text: "g.testflasche", aufhebbar: true, stapelbar: true, gewicht: 400 },
  testfass: { typ: "testfass", text: "g.testfass", aufhebbar: true, gewicht: 2000, ladungen: { hoechstens: 20, gewichtJe: 500 }, trinkbar: { effekt: "schluck" }, wirdZu: "testleerfass" },
  testleerfass: { text: "g.testleerfass", aufhebbar: true, gewicht: 2000 },
  testrolle: { text: "g.testrolle", aufhebbar: true, stapelbar: true, lesbar: { effekt: "weisheit" } },
  testbuch: { text: "g.testbuch", aufhebbar: true, lesbar: { effekt: "weisheit", bleibt: true } },
};

function aufstellen() {
  const spiel = miniSpiel(RAUM, { effekte: EFFEKTE, gegenstaende: GEGENSTAENDE });
  const ninkasi = spielerinSetzen(spiel, 1, 1);
  ninkasi.inventar = [];
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  allesSichtbar(spiel);
  return { spiel, ninkasi };
}

const hinlegen = (spiel, x, y, typ, zusatz = {}) => entitaetErzeugen(spiel.zustand, { ...structuredClone(GEGENSTAENDE[typ]), typ, position: { x, y }, ...zusatz });
const imGepaeck = (spiel, ninkasi) => ninkasi.inventar.map((id) => spiel.zustand.entitaeten[id]).map((gegenstand) => [gegenstand.typ, gegenstand.anzahl ?? 1]);

test("Stapel: Gleiches fließt beim Aufheben zusammen, Trinken nimmt eins und lässt die Flasche zurück", () => {
  const { spiel, ninkasi } = aufstellen();
  hinlegen(spiel, 1, 1, "testbier");
  hinlegen(spiel, 1, 1, "testbier", { anzahl: 2 });
  befehlGeben(spiel, { art: "aufheben" });
  befehlGeben(spiel, { art: "aufheben" });
  assert.deepEqual(imGepaeck(spiel, ninkasi), [["testbier", 3]]);
  const bier = spiel.zustand.entitaeten[ninkasi.inventar[0]];
  befehlGeben(spiel, { art: "trinken", gegenstandId: bier.id });
  assert.deepEqual(imGepaeck(spiel, ninkasi), [["testbier", 2], ["testflasche", 1]]);
  befehlGeben(spiel, { art: "trinken", gegenstandId: bier.id });
  befehlGeben(spiel, { art: "trinken", gegenstandId: bier.id });
  assert.deepEqual(imGepaeck(spiel, ninkasi), [["testflasche", 3]], "die Flaschen stapeln sich");
  assert.equal(spiel.zustand.entitaeten[bier.id], undefined);
});

test("Nur wirklich Gleiches stapelt sich: andere Komponenten bleiben getrennt", () => {
  const { spiel, ninkasi } = aufstellen();
  hinlegen(spiel, 1, 1, "testbier");
  hinlegen(spiel, 1, 1, "testbier", { verdorben: true });
  befehlGeben(spiel, { art: "aufheben" });
  befehlGeben(spiel, { art: "aufheben" });
  assert.deepEqual(imGepaeck(spiel, ninkasi), [["testbier", 1], ["testbier", 1]]);
});

test("Gleiches stapelt auch, wenn seine Felder in anderer Reihenfolge gesetzt wurden", () => {
  const { spiel, ninkasi } = aufstellen();
  hinlegen(spiel, 1, 1, "testbier", { sud: { guete: 90, stufe: "frisch", rezept: "haus:helles" } });
  hinlegen(spiel, 1, 1, "testbier", { sud: { guete: 90, rezept: "haus:helles", stufe: "frisch" } });
  befehlGeben(spiel, { art: "aufheben" });
  befehlGeben(spiel, { art: "aufheben" });
  assert.deepEqual(imGepaeck(spiel, ninkasi), [["testbier", 2]]);
});

test("Ladungen: das Fass gibt 20 Schlucke, wird mit jedem leichter, danach bleibt das leere Fass", () => {
  const { spiel, ninkasi } = aufstellen();
  hinlegen(spiel, 1, 1, "testfass");
  befehlGeben(spiel, { art: "aufheben" });
  const fass = spiel.zustand.entitaeten[ninkasi.inventar[0]];
  assert.equal(einzelgewicht(fass), 12000);
  befehlGeben(spiel, { art: "trinken", gegenstandId: fass.id });
  assert.deepEqual([fass.ladungen.aktuell, lastVon(spiel, ninkasi)], [19, 11500]);
  fass.ladungen.aktuell = 1;
  befehlGeben(spiel, { art: "trinken", gegenstandId: fass.id });
  assert.deepEqual(imGepaeck(spiel, ninkasi), [["testleerfass", 1]]);
});

test("Kampftrinken: der zweite Schluck nimmt ein zweites Stück, solange eins da ist; ohne Chance kein Wurf", () => {
  const { spiel, ninkasi } = aufstellen();
  hinlegen(spiel, 1, 1, "testbier", { anzahl: 3 });
  befehlGeben(spiel, { art: "aufheben" });
  const bier = spiel.zustand.entitaeten[ninkasi.inventar[0]];
  const meldungen = meldungenMitschneiden(spiel);
  const zufall = structuredClone(spiel.zustand.zufallszustand);
  befehlGeben(spiel, { art: "trinken", gegenstandId: bier.id });
  assert.equal(bier.anzahl, 2);
  assert.deepEqual(spiel.zustand.zufallszustand, zufall, "ohne Modifikator wird nicht gewürfelt");
  modifikatorHinzufuegen(ninkasi, { ziel: "zweiterSchluck", art: "plus", betrag: 100, quelle: "probe" });
  befehlGeben(spiel, { art: "trinken", gegenstandId: bier.id });
  assert.deepEqual(imGepaeck(spiel, ninkasi), [["testflasche", 3]], "zwei Schlucke in einer Aktion, der Stapel ist leer");
  assert.deepEqual(meldungen.filter((meldung) => ["getrunken", "zweiter_schluck"].includes(meldung.art)).map((meldung) => meldung.art), ["getrunken", "getrunken", "zweiter_schluck"]);
});

test("Kampftrinken: ein Getränk ohne Zeit, höchstens eins zwischen zwei Aktionen mit Zeit", () => {
  const { spiel, ninkasi } = aufstellen();
  hinlegen(spiel, 1, 1, "testfass");
  befehlGeben(spiel, { art: "aufheben" });
  const fass = spiel.zustand.entitaeten[ninkasi.inventar[0]];
  modifikatorHinzufuegen(ninkasi, { ziel: "trinkenOhneZeit", art: "plus", betrag: 100, quelle: "probe" });
  const zuege = ninkasi.zuege;
  befehlGeben(spiel, { art: "trinken", gegenstandId: fass.id });
  assert.deepEqual([ninkasi.zuege, ninkasi.ohneZeitGenutzt], [zuege, true], "kostet keine Zeit und keinen Zug");
  befehlGeben(spiel, { art: "trinken", gegenstandId: fass.id });
  assert.deepEqual([ninkasi.zuege, ninkasi.ohneZeitGenutzt], [zuege + 1, undefined], "das zweite kostet wieder Zeit");
  assert.equal(fass.ladungen.aktuell, 18);
});

test("Werfen nimmt einen vom Stapel, Fallenlassen den ganzen Stapel, Angelegtes wird dabei abgelegt", () => {
  const { spiel, ninkasi } = aufstellen();
  hinlegen(spiel, 1, 1, "testbier", { anzahl: 3 });
  befehlGeben(spiel, { art: "aufheben" });
  const stapel = spiel.zustand.entitaeten[ninkasi.inventar[0]];
  assert.equal(befehlGeben(spiel, { art: "werfen", gegenstandId: stapel.id, ziel: { x: 4, y: 1 } }).ok, true);
  assert.equal(stapel.anzahl, 2);
  assert.deepEqual(entitaetenAuf(spiel.zustand, 4, 1).map((gegenstand) => [gegenstand.typ, gegenstand.anzahl ?? 1]), [["testbier", 1]]);
  assert.equal(befehlGeben(spiel, { art: "fallenlassen", gegenstandId: stapel.id }).ok, true);
  assert.deepEqual(ninkasi.inventar, []);
  assert.deepEqual(entitaetenAuf(spiel.zustand, 1, 1).filter((entitaet) => entitaet.id !== ninkasi.id).map((gegenstand) => gegenstand.anzahl), [2]);

  const ring = entitaetErzeugen(spiel.zustand, { typ: "testring", text: "g.ring", ausruestung: { platz: "finger" }, getragenVon: ninkasi.id });
  ninkasi.inventar.push(ring.id);
  ninkasi.ausgeruestet = [ring.id];
  befehlGeben(spiel, { art: "fallenlassen", gegenstandId: ring.id });
  assert.deepEqual(ninkasi.ausgeruestet, []);
  assert.equal(befehlGeben(spiel, { art: "fallenlassen", gegenstandId: ring.id }).grund, "nicht_im_gepaeck");
});

test("Werfen auf ein durchsichtiges, nicht passierbares Feld: der Gegenstand bleibt davor liegen", () => {
  const spiel = miniSpiel(["#######", "#...O.#", "#######"], { effekte: EFFEKTE, gegenstaende: GEGENSTAENDE, gelaende: { bottich: { text: "g.bottich", kennung: "O", passierbar: false, durchsichtig: true } } });
  const ninkasi = spielerinSetzen(spiel, 1, 1);
  ninkasi.inventar = [];
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  allesSichtbar(spiel);
  hinlegen(spiel, 1, 1, "testbier");
  befehlGeben(spiel, { art: "aufheben" });
  assert.equal(befehlGeben(spiel, { art: "werfen", gegenstandId: ninkasi.inventar[0], ziel: { x: 4, y: 1 } }).ok, true);
  const liegtAuf = (x) => entitaetenAuf(spiel.zustand, x, 1).filter((entitaet) => entitaet.typ === "testbier").length;
  assert.deepEqual([liegtAuf(4), liegtAuf(3)], [0, 1]);
});

test("Überladung verteuert das Bewegen in Stufen; mehr Tragkraft hebt sie auf", () => {
  const { spiel, ninkasi } = aufstellen();
  ninkasi.tragkraft = 10000;
  const fass = entitaetErzeugen(spiel.zustand, { ...structuredClone(GEGENSTAENDE.testfass), typ: "testfass", getragenVon: ninkasi.id });
  ninkasi.inventar.push(fass.id);
  assert.equal(lastZuschlag(spiel, ninkasi), 25, "12 kg bei 10 kg Tragkraft");
  assert.equal(laststufeVon(spiel, ninkasi), 1);
  assert.equal(zeitkosten(spiel, ninkasi, "bewegen"), 125);
  assert.equal(zeitkosten(spiel, ninkasi, "warten"), 100, "nur das Bewegen wird teurer");
  ninkasi.tragkraft = 8000;
  assert.equal(zeitkosten(spiel, ninkasi, "bewegen"), 200, "ab 150 %");
  assert.equal(laststufeVon(spiel, ninkasi), 2);
  modifikatorHinzufuegen(ninkasi, { ziel: "tragkraft", art: "plus", betrag: 6000, quelle: "test" });
  assert.equal(lastZuschlag(spiel, ninkasi), 0);
  assert.equal(laststufeVon(spiel, ninkasi), 0);
});

test("Modifikatoren auf ueberladung mildern den Zuschlag, die Stufe der Überladung bleibt", () => {
  const { spiel, ninkasi } = aufstellen();
  ninkasi.tragkraft = 8000;
  const fass = entitaetErzeugen(spiel.zustand, { ...structuredClone(GEGENSTAENDE.testfass), typ: "testfass", getragenVon: ninkasi.id });
  ninkasi.inventar.push(fass.id);
  modifikatorHinzufuegen(ninkasi, { ziel: "ueberladung", art: "prozent", betrag: -50, quelle: "test" });
  assert.equal(lastZuschlag(spiel, ninkasi), 50, "die Hälfte von 100");
  assert.equal(zeitkosten(spiel, ninkasi, "bewegen"), 150);
  assert.equal(laststufeVon(spiel, ninkasi), 2, "die Anzeige färbt weiter nach der Stufe");
  modifikatorHinzufuegen(ninkasi, { ziel: "ueberladung", art: "prozent", betrag: -100, quelle: "test2" });
  assert.equal(lastZuschlag(spiel, ninkasi), 0, "nie unter 0");
});

test("Material für Fähigkeiten kommt auch aus Stapeln", () => {
  const spiel = miniSpiel(RAUM, { effekte: EFFEKTE, gegenstaende: GEGENSTAENDE, faehigkeiten: { brauen: { text: "f.brauen", material: [{ typ: "testbier", anzahl: 2 }], ziel: { art: "selbst" }, wirkung: "nichts" } } });
  const ninkasi = spielerinSetzen(spiel, 1, 1);
  Object.assign(ninkasi, { inventar: [], faehigkeiten: ["brauen"] });
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  const stapel = entitaetErzeugen(spiel.zustand, { ...structuredClone(GEGENSTAENDE.testbier), typ: "testbier", anzahl: 3, getragenVon: ninkasi.id });
  ninkasi.inventar.push(stapel.id);
  assert.equal(befehlGeben(spiel, { art: "faehigkeit", faehigkeit: "brauen" }).ok, true);
  assert.equal(stapel.anzahl, 1);
  assert.equal(alleEntitaeten(spiel.zustand).filter((entitaet) => entitaet.typ === "testbier").length, 1, "keine verwaisten Abspaltungen");
  assert.equal(befehlGeben(spiel, { art: "faehigkeit", faehigkeit: "brauen" }).grund, "material_fehlt");
});

test("Lesen: eine Rolle vom Stapel ist verbraucht, ein Buch bleibt; der Effekt trifft die Leserin", () => {
  const { spiel, ninkasi } = aufstellen();
  ninkasi.werte.lp.aktuell = 50;
  hinlegen(spiel, 1, 1, "testrolle", { anzahl: 2 });
  befehlGeben(spiel, { art: "aufheben" });
  hinlegen(spiel, 1, 1, "testbuch");
  befehlGeben(spiel, { art: "aufheben" });
  const [rolle, buch] = ninkasi.inventar;
  assert.equal(befehlGeben(spiel, { art: "lesen", gegenstandId: rolle }).ok, true);
  assert.deepEqual(imGepaeck(spiel, ninkasi), [["testrolle", 1], ["testbuch", 1]]);
  assert.equal(befehlGeben(spiel, { art: "lesen", gegenstandId: buch }).ok, true);
  assert.deepEqual(imGepaeck(spiel, ninkasi), [["testrolle", 1], ["testbuch", 1]], "das Buch bleibt");
  assert.equal(ninkasi.werte.lp.aktuell, 52);
  hinlegen(spiel, 1, 1, "testbier");
  befehlGeben(spiel, { art: "aufheben" });
  assert.equal(befehlGeben(spiel, { art: "lesen", gegenstandId: ninkasi.inventar.at(-1) }).grund, "nicht_lesbar");
  assert.equal(befehlGeben(spiel, { art: "lesen", gegenstandId: 999 }).grund, "nicht_im_gepaeck");
  assert.deepEqual(inventarTaste({ gewaehlt: buch }, "KeyL", spiel, "L"), { fenster: { gewaehlt: buch }, befehl: { art: "lesen", gegenstandId: buch } }, "bleibt offen und gewählt");
  assert.deepEqual(inventarTaste({ gewaehlt: buch }, "Enter", spiel).befehl, { art: "lesen", gegenstandId: buch });
});

test("Inventarfenster: ist die letzte Rolle gelesen, gilt nichts mehr als gewählt", () => {
  const { spiel, ninkasi } = aufstellen();
  hinlegen(spiel, 1, 1, "testrolle");
  befehlGeben(spiel, { art: "aufheben" });
  hinlegen(spiel, 1, 1, "testbuch");
  befehlGeben(spiel, { art: "aufheben" });
  const [rolle, buch] = ninkasi.inventar;
  const { fenster, befehl } = inventarTaste({ gewaehlt: rolle }, "KeyL", spiel, "L");
  assert.equal(befehlGeben(spiel, befehl).ok, true);
  assert.equal(gewaehlterGegenstand(fenster, spiel), null);
  assert.deepEqual(inventarTaste(fenster, "KeyL", spiel), { fenster: { gewaehlt: null } }, "l wählt jetzt, was an der Stelle liegt: nichts");
  assert.deepEqual(inventarTaste(fenster, "KeyA", spiel), { fenster: { gewaehlt: buch } }, "a wählt den ersten Gegenstand");
});

test("Inventarfenster: Umschalt+F lässt fallen, das Fenster bleibt offen ohne Wahl", () => {
  const { spiel, ninkasi } = aufstellen();
  const bier = entitaetErzeugen(spiel.zustand, { ...structuredClone(GEGENSTAENDE.testbier), typ: "testbier", getragenVon: ninkasi.id });
  ninkasi.inventar.push(bier.id);
  assert.deepEqual(inventarTaste({ gewaehlt: bier.id, reiter: "getraenke" }, "KeyF", spiel, "F"), {
    fenster: { gewaehlt: null, reiter: "getraenke" }, befehl: { art: "fallenlassen", gegenstandId: bier.id },
  });
});

test("Inventarfenster: mit Absicht fallenlassen bleibt das Fenster offen für das nächste Stück, Werfen schließt", () => {
  const { spiel, ninkasi } = aufstellen();
  const stuecke = [1, 2].map(() => entitaetErzeugen(spiel.zustand, { ...structuredClone(GEGENSTAENDE.testbier), typ: "testbier", getragenVon: ninkasi.id }));
  ninkasi.inventar.push(...stuecke.map(({ id }) => id));
  const erstes = inventarTaste({ gewaehlt: null, absicht: "fallenlassen" }, "KeyA", spiel);
  assert.deepEqual(erstes, { fenster: { gewaehlt: null, absicht: "fallenlassen" }, befehl: { art: "fallenlassen", gegenstandId: stuecke[0].id } });
  assert.equal(befehlGeben(spiel, erstes.befehl).ok, true);
  assert.deepEqual(inventarTaste(erstes.fenster, "KeyA", spiel).befehl, { art: "fallenlassen", gegenstandId: stuecke[1].id }, "a ist jetzt das nächste Stück");
  assert.equal(inventarTaste(erstes.fenster, "Escape", spiel).fenster, null, "Esc schließt");
  assert.equal(inventarTaste({ gewaehlt: null, absicht: "werfen" }, "KeyA", spiel).fenster, null);
});

test("Datenprüfung: Stapel, Gewicht, Ladungen, wirdZu und Regeln des Tragens", () => {
  const pruefen = (aendern) => {
    const daten = rohdatenMitTesteintraegen();
    aendern(daten, daten.gegenstaende.testgegenstand);
    return vorbereiten(daten).fehler;
  };
  const erwartet = [
    [(daten, testgegenstand) => { testgegenstand.stapelbar = "ja"; }, "stapelbar"],
    [(daten, testgegenstand) => { testgegenstand.gewicht = -1; }, "gewicht"],
    [(daten, testgegenstand) => { testgegenstand.wirdZu = "staub"; }, 'Gegenstand "staub"'],
    [(daten, testgegenstand) => { testgegenstand.ladungen = { hoechstens: 0 }; }, "ladungen muss"],
    [(daten, testgegenstand) => { Object.assign(testgegenstand, { ladungen: { hoechstens: 3 }, stapelbar: true }); }, "nicht stapelbar"],
    [(daten) => { daten.regeln.tragen.stufen = [{ ab: 150, kosten: 100 }, { ab: 100, kosten: 25 }]; }, "aufsteigendem ab"],
    [(daten) => { delete daten.regeln.tragen; }, "regeln.tragen.tragkraft"],
    [(daten) => { daten.wesen.ninkasi.tragkraft = "viel"; }, "tragkraft"],
  ];
  for (const [aendern, teilDerMeldung] of erwartet) assert.ok(pruefen(aendern).some((meldung) => meldung.includes(teilDerMeldung)), teilDerMeldung);
});
