// Nebel und Rezeptbuch (src/systeme/rezepte.js): Vorwissen beim Start, Aufdecken, Zählregel und Vorwissen aus der
// Chronik (src/eingabe/chronik.js), Rezept lernen über die Tontafel, Erkennen nach dem Verhältnis, enge Vorschau, Kniff
// nur beim Treffer, EP beim ersten Gelingen, Hausrezepte, die Rezeptliste im Braufenster, Rezeptur
// (Abwandeln, Nachsteuern, Eigene Handschrift) und die Datenprüfung.
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { miniSpiel, meldungenMitschneiden, gegenstandTragen, lernendeSpielerin } from "./hilfen.js";
import { befehlGeben, datenLaden, neuesSpiel } from "../src/kern/spiel.js";
import { rohdaten, texteDe as texte } from "../src/inhalt.js";
import { vorbereiten } from "../src/kern/daten.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { entitaetMitId, spielerin } from "../src/kern/zustand.js";
import sude from "../daten/sude.js";
import effekte from "../daten/effekte.js";
import zustaende from "../daten/zustaende.js";
import { modifikatorHinzufuegen } from "../src/kern/werte.js";
import { wirkungBerechnen } from "../src/systeme/sud.js";

import { sudVorbereiten } from "../src/systeme/brauen.js";
import { nachRezept, aufgedeckteZielgebiete } from "../src/systeme/rezepte.js";
import { wissenVon } from "../src/systeme/wissen.js";
import { wurfGanzzahl } from "../src/kern/wurf.js";
import { braufensterOeffnen, brauTaste, braubefehl, rezepteImBuch } from "../src/eingabe/brauen.js";
import { neueChronik, meldungZaehlen, vorwissenAusChronik } from "../src/eingabe/chronik.js";

const RAUM = ["######", "#..u.#", "#....#", "######"];
const GEGENSTAENDE = {
  ...sude,
  dunkelmalz: { text: "g.dunkelmalz", aufhebbar: true, stapelbar: true, gewicht: 500, tags: ["malz"], zutat: { art: "grundstoff", extrakt: 80, farbe: 8, aromen: { malz: 80, suesse: 20 } } },
  malz: { text: "g.malz", aufhebbar: true, stapelbar: true, gewicht: 500, tags: ["malz"], zutat: { art: "grundstoff", extrakt: 80, farbe: 4, aromen: { malz: 80, suesse: 20 } } },
  kraut: { text: "g.kraut", aufhebbar: true, stapelbar: true, gewicht: 100, zutat: { art: "gewuerz", bitter: 20, aromen: { kraeuter: 100 } } },
  flasche: { text: "g.flasche", aufhebbar: true, stapelbar: true, gewicht: 400, gefaess: true },
  tafel: { text: "g.tafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lerne_helles" } },
};
const ZIELGEBIETE = {
  weit: { text: "z.weit", familie: "test", spannen: { malz: [0, 100] } },
  helles: { text: "z.helles", familie: "test", spannen: { farbe: [0, 20], malz: [50, 100] }, bonus: 150 },
};
const WARM = { gewuerz: "frueh" };
const REZEPTE = {
  helles_rezept: { text: "r.helles", zielgebiet: "helles", portionen: 2, zutaten: [{ typ: "malz", menge: 4 }], verfahren: WARM, kultur: "hefe", kniff: { bonus: 50 }, ep: 70 },
  // trifft mit Malz und Kraut das wirksamere helle Bier, nicht sein eigenes Zielgebiet: kein Kniff
  weit_rezept: { text: "r.weit", zielgebiet: "weit", portionen: 1, zutaten: [{ typ: "malz", menge: 2 }, { typ: "kraut", menge: 1 }], verfahren: WARM, kultur: "hefe", kniff: { bonus: 50 }, ep: 30 },
};
const TEST_EFFEKTE = {
  ...effekte,
  lerne_helles: { schritte: [{ baustein: "rezept_lernen", rezept: "helles_rezept" }] },
  lerne_weit: { schritte: [{ baustein: "rezept_lernen", rezept: "weit_rezept" }] },
};

// unschaerfe 0: der Sud landet genau in der Mitte der Vorschau
function spielBauen({ unschaerfe = 0 } = {}) {
  const kessel = { kessel: { text: "g.kessel", kennung: "u", passierbar: false, durchsichtig: true, kessel: { portionen: 4, unschaerfe } } };
  const spiel = miniSpiel(RAUM, {
    gelaende: kessel, effekte: TEST_EFFEKTE, zustaende, gegenstaende: GEGENSTAENDE, zielgebiete: ZIELGEBIETE,
    kulturen: { hefe: { text: "k.hefe", vergaerung: 75, vertraegt: 90 } }, regeln: { brauen: { verderben: 0, schwach: { chance: 0, plus: 20 } } },
  });
  spiel.daten.rezepte = REZEPTE;
  const ninkasi = lernendeSpielerin(spiel, 2, 1);
  Object.assign(ninkasi, { inventar: [], kulturen: ["hefe"] });
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  return { spiel, ninkasi, meldungen: meldungenMitschneiden(spiel) };
}
const tragen = (spiel, ninkasi, typ, anzahl = 1) => gegenstandTragen(spiel, ninkasi, { typ, ...structuredClone(GEGENSTAENDE[typ]), ...(anzahl > 1 && { anzahl }) });
const lernen = (spiel, ninkasi, effekt) => befehlGeben(spiel, { art: "lesen", gegenstandId: gegenstandTragen(spiel, ninkasi, { typ: "tafel", ...structuredClone(GEGENSTAENDE.tafel), lesbar: { effekt } }).id });
const brauen = (spiel, zutaten, zusatz = {}) => befehlGeben(spiel, { art: "brauen", zutaten, kultur: "hefe", verfahren: WARM, ...zusatz });
const getraenke = (spiel, ninkasi) => ninkasi.inventar.map((id) => entitaetMitId(spiel.zustand, id)).filter((gegenstand) => gegenstand.sud);

const DATEN = datenLaden(rohdaten, { texte });

test("Nebel: Vorwissen aus den Startoptionen, nur vorhandene Zielgebiete; allmächtig kennt alle; die Chronik zählt das Aufdecken", () => {
  const spiel = neuesSpiel(DATEN, 3, { vorwissen: { zielgebiete: ["dunkles_bier", "gibt_es_nicht", "dunkles_bier"] } });
  assert.deepEqual(aufgedeckteZielgebiete(spiel), ["dunkles_bier"]);
  assert.deepEqual(aufgedeckteZielgebiete(neuesSpiel(DATEN, 3)), [], "ohne Vorwissen im Nebel");
  assert.deepEqual(aufgedeckteZielgebiete(neuesSpiel(DATEN, 3, { spielart: "allmaechtig" })), Object.keys(DATEN.zielgebiete));

  const chronik = neueChronik();
  meldungZaehlen(chronik, spiel, { art: "zielgebiet_entdeckt", zielgebiet: { name: "starkes_bier" } });
  meldungZaehlen(chronik, spiel, { art: "zielgebiet_entdeckt", zielgebiet: { name: "starkes_bier" } });
  assert.equal(chronik.zaehler["entdeckt.starkes_bier"], 2);
  assert.deepEqual(vorwissenAusChronik(chronik), { zielgebiete: ["starkes_bier"], kraeuter: [] });
});

test("Rezept lernen: die Tontafel des Probeinhalts lehrt ein Rezept, deckt sein Zielgebiet auf, und es liegt darin", () => {
  const spiel = neuesSpiel(DATEN, 3);
  const ninkasi = spielerin(spiel.zustand);
  const tafel = gegenstandTragen(spiel, ninkasi, { typ: "tontafel_dunkles_bier", ...structuredClone(DATEN.gegenstaende.tontafel_dunkles_bier) });
  assert.equal(befehlGeben(spiel, { art: "lesen", gegenstandId: tafel.id }).ok, true);
  const rezept = spiel.zustand.rezepte.dunkles_bier;
  assert.deepEqual([rezept.art, rezept.zielgebiet, rezept.gelungen], ["gefunden", "dattelbier", false]);
  assert.ok(rezept.guete >= 80, `der bewährte Weg liegt gut im Zielgebiet (Güte ${rezept.guete})`);
  assert.deepEqual(aufgedeckteZielgebiete(spiel), ["dattelbier"]);
});

test("Nach Rezept: dasselbe Verhältnis zu den Portionen, gleiche Kultur und gleiches Verfahren", () => {
  const rezept = { ...REZEPTE.helles_rezept };
  const eingabe = (menge, portionen, zusatz = {}) => ({ zutaten: [{ typ: "malz", menge }], verfahren: WARM, kultur: "hefe", portionen, ...zusatz });
  assert.equal(nachRezept(rezept, eingabe(2, 1)), true);
  assert.equal(nachRezept(rezept, eingabe(6, 3)), true);
  assert.equal(nachRezept(rezept, { ...eingabe(0, 3), zutaten: [{ typ: "malz", menge: 4 }, { typ: "malz", menge: 2 }] }), true, "zwei Stapel derselben Art zählen zusammen");
  assert.equal(nachRezept(rezept, eingabe(3, 1)), false);
  assert.equal(nachRezept(rezept, eingabe(2, 1, { kultur: null })), false);
  assert.equal(nachRezept(rezept, eingabe(2, 1, { verfahren: { gewuerz: "spaet" } })), false);
  assert.equal(nachRezept(rezept, { ...eingabe(2, 1), zutaten: [{ typ: "malz", menge: 2 }, { typ: "kraut", menge: 1 }] }), false);
});

test("Nach Rezept gebraut: enge Vorschau, Kniff beim Treffer, EP nur beim ersten Gelingen", () => {
  const { spiel, ninkasi, meldungen } = spielBauen({ unschaerfe: 100 });
  const malz = tragen(spiel, ninkasi, "malz", 8);
  tragen(spiel, ninkasi, "flasche", 4);
  const frei = sudVorbereiten(spiel, ninkasi, { zutaten: [{ gegenstandId: malz.id, menge: 2 }], kultur: "hefe", verfahren: WARM, portionen: 1 });
  assert.deepEqual([frei.rezept, frei.bereich.malz], [null, [72, 88]]);
  lernen(spiel, ninkasi, "lerne_helles");
  assert.ok(meldungen.some((meldung) => meldung.art === "rezept_gelernt"));
  assert.deepEqual(aufgedeckteZielgebiete(spiel), ["helles"]);
  const eng = sudVorbereiten(spiel, ninkasi, { zutaten: [{ gegenstandId: malz.id, menge: 2 }], kultur: "hefe", verfahren: WARM, portionen: 1 });
  assert.deepEqual([eng.rezept, eng.bereich.malz], ["helles_rezept", [78, 82]], "Unschärfe 8 x 30 % = 2");
  assert.deepEqual(eng.erreichbar, ["helles"], "nur Aufgedecktes ist erreichbar");

  const vorher = ninkasi.epGuthaben;
  brauen(spiel, [{ gegenstandId: malz.id, menge: 2 }], { portionen: 1 });
  const [bier] = getraenke(spiel, ninkasi);
  assert.deepEqual([bier.sud.zielgebiet, bier.sud.rezept], ["helles", "helles_rezept"]);
  assert.equal(ninkasi.epGuthaben, vorher + 70);
  assert.ok(spiel.zustand.rezepte.helles_rezept.gelungen);
  const mitKniff = wirkungBerechnen(spiel.daten, bier.sud), ohneKniff = wirkungBerechnen(spiel.daten, { ...bier.sud, rezept: undefined });
  assert.ok(mitKniff.mengen.lp > ohneKniff.mengen.lp, "der Kniff hebt das Budget");
  brauen(spiel, [{ gegenstandId: ninkasi.inventar.map((id) => entitaetMitId(spiel.zustand, id)).find((g) => g.typ === "malz").id, menge: 2 }], { portionen: 1 });
  assert.equal(ninkasi.epGuthaben, vorher + 70, "das zweite Gelingen bringt nichts");
  assert.equal(spiel.zustand.rezepte["haus:helles"], undefined, "nach einem gefundenen Rezept entsteht kein Hausrezept");
});

test("Kniff nur, wenn der Sud das Zielgebiet seines Rezepts trifft", () => {
  const { spiel, ninkasi } = spielBauen();
  const malz = tragen(spiel, ninkasi, "malz", 2), kraut = tragen(spiel, ninkasi, "kraut");
  tragen(spiel, ninkasi, "flasche");
  lernen(spiel, ninkasi, "lerne_weit");
  const vorher = ninkasi.epGuthaben;
  brauen(spiel, [{ gegenstandId: malz.id, menge: 2 }, { gegenstandId: kraut.id, menge: 1 }], { portionen: 1 });
  const [bier] = getraenke(spiel, ninkasi);
  assert.deepEqual([bier.sud.zielgebiet, bier.sud.rezept], ["helles", undefined], "das wirksamere helle Bier gewinnt");
  assert.equal(ninkasi.epGuthaben, vorher);
  assert.equal(spiel.zustand.rezepte.weit_rezept.gelungen, false);
});

test("Hausrezept: ein freier Treffer kommt ins Buch, ein besserer ersetzt ihn, ein schlechterer nicht", () => {
  const { spiel, ninkasi, meldungen } = spielBauen();
  tragen(spiel, ninkasi, "flasche", 3);
  const malzUndKraut = () => {
    const malz = tragen(spiel, ninkasi, "malz", 2), kraut = tragen(spiel, ninkasi, "kraut");
    return [{ gegenstandId: malz.id, menge: 2 }, { gegenstandId: kraut.id, menge: 1 }];
  };
  brauen(spiel, malzUndKraut(), { portionen: 1 });
  const erstes = spiel.zustand.rezepte["haus:helles"];
  assert.deepEqual([erstes.art, erstes.portionen, erstes.zutaten], ["haus", 1, [{ typ: "malz", menge: 2 }, { typ: "kraut", menge: 1 }]]);
  assert.ok(meldungen.some((meldung) => meldung.art === "hausrezept" && meldung.zielgebiet.name === "helles"));
  assert.deepEqual(aufgedeckteZielgebiete(spiel), ["helles"], "der Treffer deckt sein Zielgebiet auf");
  assert.ok(meldungen.some((meldung) => meldung.art === "zielgebiet_entdeckt" && meldung.wie === "getroffen"));

  const malz = tragen(spiel, ninkasi, "malz", 2);
  brauen(spiel, [{ gegenstandId: malz.id, menge: 2 }], { portionen: 1 });
  const besser = spiel.zustand.rezepte["haus:helles"];
  assert.ok(besser.guete > erstes.guete);
  assert.deepEqual(besser.zutaten, [{ typ: "malz", menge: 2 }]);
  assert.ok(meldungen.some((meldung) => meldung.art === "hausrezept_besser"));

  brauen(spiel, malzUndKraut(), { portionen: 1 });
  assert.deepEqual(spiel.zustand.rezepte["haus:helles"].zutaten, [{ typ: "malz", menge: 2 }], "das schlechtere ersetzt nichts");
  assert.equal(sudVorbereiten(spiel, ninkasi, { zutaten: [{ gegenstandId: tragen(spiel, ninkasi, "malz", 4).id, menge: 4 }], kultur: "hefe", verfahren: WARM, portionen: 2 }).rezept, "haus:helles", "nach Hausrezept");
});

test("Stapeln: freie Sude sind Einzelstücke mit ihrer Charge, nach Rezept und als Hausrezept stapeln sie", () => {
  const { spiel, ninkasi } = spielBauen();
  tragen(spiel, ninkasi, "flasche", 6);
  const malzUndKraut = (faktor = 1) => {
    const malz = tragen(spiel, ninkasi, "malz", 2 * faktor), kraut = tragen(spiel, ninkasi, "kraut", faktor);
    return [{ gegenstandId: malz.id, menge: 2 * faktor }, { gegenstandId: kraut.id, menge: faktor }];
  };
  const nurMalz = () => [{ gegenstandId: tragen(spiel, ninkasi, "malz", 2).id, menge: 2 }];
  brauen(spiel, malzUndKraut(), { portionen: 1 });
  const [erstes] = getraenke(spiel, ninkasi);
  assert.deepEqual([erstes.sud.rezept, erstes.sud.charge], ["haus:helles", undefined], "der Sud, der Hausrezept wird, trägt dessen Schlüssel");
  brauen(spiel, nurMalz(), { portionen: 1 });
  brauen(spiel, malzUndKraut(2), { portionen: 2 });
  brauen(spiel, malzUndKraut(), { portionen: 1 });
  brauen(spiel, nurMalz(), { portionen: 1 });
  const stapel = getraenke(spiel, ninkasi);
  assert.deepEqual(stapel.map((gegenstand) => [gegenstand.anzahl ?? 1, gegenstand.sud.rezept ?? null]),
    [[1, "haus:helles"], [2, "haus:helles"], [2, null], [1, null]], "nach Hausrezept stapelt mit dem Sud, der es wurde; freie nur mit ihren eigenen Portionen");
  assert.deepEqual([stapel[2].sud.charge, stapel[3].sud.charge], [3, 4], "jeder freie Sud hat seine eigene Charge, auch die zwei, die Hausrezept wurden, zogen eine");
});

test("Braufenster: Pfeil rechts zeigt die Rezepte, ein Buchstabe verteilt die Zutaten für passende Portionen", () => {
  const { spiel, ninkasi } = spielBauen();
  const malz = tragen(spiel, ninkasi, "malz", 5);
  tragen(spiel, ninkasi, "flasche", 3);
  lernen(spiel, ninkasi, "lerne_helles");
  let { zustand } = braufensterOeffnen(spiel);
  assert.equal(zustand.portionen, 3);
  zustand = brauTaste({ ...zustand, kultur: null }, { code: "ArrowRight" }, spiel).zustand;
  assert.equal(zustand.liste, "rezepte");
  assert.deepEqual(rezepteImBuch(spiel).map(([schluessel]) => schluessel), ["helles_rezept"]);
  zustand = brauTaste(zustand, { code: "KeyA", zeichen: "a" }, spiel).zustand;
  assert.deepEqual([zustand.liste, zustand.portionen, zustand.mengen[malz.id], zustand.kultur], ["zutaten", 3, 5, "hefe"], "3 Portionen brauchen 6, da sind nur 5");
  assert.equal(sudVorbereiten(spiel, ninkasi, { art: "brauen", ...zustandBefehl(zustand, malz) }).rezept, null, "mit 5 von 6 nicht nach Rezept");
  zustand = brauTaste({ ...zustand, portionen: 2, liste: "rezepte" }, { code: "KeyA", zeichen: "a" }, spiel).zustand;
  assert.deepEqual([zustand.portionen, zustand.mengen[malz.id]], [2, 4]);
  assert.equal(sudVorbereiten(spiel, ninkasi, zustandBefehl(zustand, malz)).rezept, "helles_rezept");
});
const zustandBefehl = (zustand, malz) => ({ zutaten: [{ gegenstandId: malz.id, menge: zustand.mengen[malz.id] }], kultur: zustand.kultur, verfahren: { maische: zustand.maische, gewuerz: zustand.gewuerz }, portionen: zustand.portionen });

const koennen = (ninkasi, ziel, betrag) => modifikatorHinzufuegen(ninkasi, { ziel, art: "plus", betrag, quelle: "test" });
const vorschau = (spiel, ninkasi, zutaten, portionen = 1) => sudVorbereiten(spiel, ninkasi, { zutaten, kultur: "hefe", verfahren: WARM, portionen });

test("Abwandeln: eine verwandte Zutat statt der des Rezepts, der Kniff bleibt anteilig, ohne Können ein freier Sud", () => {
  const { spiel, ninkasi } = spielBauen({ unschaerfe: 100 });
  const dunkel = tragen(spiel, ninkasi, "dunkelmalz", 8), malz = tragen(spiel, ninkasi, "malz", 2), kraut = tragen(spiel, ninkasi, "kraut", 2);
  tragen(spiel, ninkasi, "flasche", 4);
  lernen(spiel, ninkasi, "lerne_helles");
  const ersatz = [{ gegenstandId: dunkel.id, menge: 2 }];
  assert.equal(vorschau(spiel, ninkasi, ersatz).rezept, null, "ohne Können frei");
  koennen(ninkasi, "rezept.abwandeln", 60);
  const abgewandelt = vorschau(spiel, ninkasi, ersatz);
  assert.deepEqual([abgewandelt.rezept, abgewandelt.kniffanteil], ["helles_rezept", 60]);
  assert.deepEqual(abgewandelt.unschaerfe, vorschau(spiel, ninkasi, [{ gegenstandId: malz.id, menge: 2 }]).unschaerfe, "so eng wie nach dem Rezept");
  assert.equal(vorschau(spiel, ninkasi, [{ gegenstandId: malz.id, menge: 2 }]).kniffanteil, undefined, "genau nach Rezept bleibt der Kniff ganz");
  assert.equal(vorschau(spiel, ninkasi, [{ gegenstandId: dunkel.id, menge: 3 }]).rezept, null, "die Menge muss stimmen");
  assert.equal(vorschau(spiel, ninkasi, [{ gegenstandId: kraut.id, menge: 2 }]).rezept, null, "ein Kraut ist nicht verwandt");

  const vorher = ninkasi.epGuthaben;
  brauen(spiel, ersatz, { portionen: 1 });
  const [bier] = getraenke(spiel, ninkasi);
  assert.deepEqual([bier.sud.rezept, bier.sud.kniffanteil], ["helles_rezept", 60]);
  assert.equal(ninkasi.epGuthaben - vorher, REZEPTE.helles_rezept.ep, "auch abgewandelt gelingt das Rezept zum ersten Mal");
  const wirkung = (sud) => wirkungBerechnen(spiel.daten, sud).mengen.lp;
  const { rezept, kniffanteil, ...ohne } = bier.sud;
  assert.ok(wirkung(ohne) < wirkung(bier.sud) && wirkung(bier.sud) < wirkung({ ...ohne, rezept }), "zwischen ohne Kniff und mit ganzem");
  koennen(ninkasi, "rezept.abwandeln", 40);
  brauen(spiel, [{ gegenstandId: dunkel.id, menge: 2 }], { portionen: 1 });
  assert.equal(getraenke(spiel, ninkasi).at(-1).sud.kniffanteil, undefined, "bei 100 % wie das Rezept selbst");
});

test("Abwandeln: der Effekt eines Kniffs bleibt nur ganz, ein besseres abgewandeltes Hausrezept ersetzt das alte", () => {
  const { spiel, ninkasi, meldungen } = spielBauen();
  spiel.daten.rezepte = { ...REZEPTE, mit_effekt: { ...REZEPTE.helles_rezept, kniff: { effekt: "lerne_weit" } } };
  const sud = { profil: { stammwuerze: 100, alkohol: 0, bittere: 0, farbe: 0, malz: 50, roest: 0, frucht: 0, kraeuter: 0, saeure: 0, suesse: 0 }, zielgebiet: "helles", guete: 100, rezept: "mit_effekt" };
  assert.deepEqual(wirkungBerechnen(spiel.daten, sud).effekte, ["lerne_weit"]);
  assert.deepEqual(wirkungBerechnen(spiel.daten, { ...sud, kniffanteil: 80 }).effekte, []);

  // farbe 16 mit dem dunklen Malz liegt näher am Rand von [0, 20] als 8 mit dem hellen
  tragen(spiel, ninkasi, "flasche", 2);
  koennen(ninkasi, "rezept.abwandeln", 20);
  brauen(spiel, [{ gegenstandId: tragen(spiel, ninkasi, "dunkelmalz", 2).id, menge: 2 }], { portionen: 1 });
  const erstes = spiel.zustand.rezepte["haus:helles"];
  brauen(spiel, [{ gegenstandId: tragen(spiel, ninkasi, "malz", 2).id, menge: 2 }], { portionen: 1 });
  const besser = spiel.zustand.rezepte["haus:helles"];
  assert.ok(besser.guete > erstes.guete && meldungen.some((meldung) => meldung.art === "hausrezept_besser"));
  assert.equal(besser.zutaten[0].typ, "malz");
  assert.equal(getraenke(spiel, ninkasi).at(-1).sud.kniffanteil, undefined, "der Sud, der es wurde, gilt als genau nach ihm");
});

test("Abwandeln im Braufenster: fehlt eine Zutat des Rezepts, tritt die verwandte ein; mit den Feigen gelingt das Dattelbier", () => {
  const spiel = neuesSpiel(DATEN, 3);
  const ninkasi = spielerin(spiel.zustand);
  const nehmen = (typ, anzahl) => gegenstandTragen(spiel, ninkasi, { typ, ...structuredClone(DATEN.gegenstaende[typ]), anzahl });
  const lesen = nehmen("tontafel_dunkles_bier", 1);
  befehlGeben(spiel, { art: "lesen", gegenstandId: lesen.id });
  const brot = nehmen("bierbrot", 4), feigen = nehmen("feigen", 2);
  ninkasi.kulturen = ["wilde_hefe"];
  modifikatorHinzufuegen(ninkasi, { ziel: "handkessel", art: "plus", betrag: 2, quelle: "test" });
  const waehlen = () => {
    const { zustand } = braufensterOeffnen(spiel);
    return brauTaste({ ...zustand, liste: "rezepte" }, { code: "KeyA", zeichen: "a" }, spiel).zustand;
  };
  assert.deepEqual(waehlen().mengen, { [brot.id]: 2 }, "ohne Können fehlt die Dattel");
  koennen(ninkasi, "rezept.abwandeln", 40);
  const zustand = waehlen();
  assert.deepEqual(zustand.mengen, { [brot.id]: 2, [feigen.id]: 1 });
  const vorbereitet = sudVorbereiten(spiel, ninkasi, braubefehl(spiel, zustand));
  assert.deepEqual([vorbereitet.rezept, vorbereitet.kniffanteil, vorbereitet.erreichbar], ["dunkles_bier", 40, ["dattelbier"]]);
});

test("Nachsteuern: ein knapp verfehltes, aufgedecktes Zielgebiet zieht den freien Sud heran, auch das Hausrezept danach", () => {
  const { spiel, ninkasi } = spielBauen();
  spiel.daten.zielgebiete = { helles: ZIELGEBIETE.helles };
  tragen(spiel, ninkasi, "flasche", 4);
  // Malz und Kraut halb und halb: malz 40, das helle Bier verlangt mindestens 50
  const mischung = () => [{ gegenstandId: tragen(spiel, ninkasi, "malz", 1).id, menge: 1 }, { gegenstandId: tragen(spiel, ninkasi, "kraut").id, menge: 1 }];
  koennen(ninkasi, "brauen.nachsteuern", 10);
  const verborgen = vorschau(spiel, ninkasi, mischung());
  assert.deepEqual([verborgen.mitte.malz, verborgen.nachgesteuert], [40, undefined], "ein unentdecktes Zielgebiet verrät sich nicht");
  wissenVon(spiel.zustand).zielgebiete = ["helles"];
  const gezogen = vorschau(spiel, ninkasi, mischung());
  assert.deepEqual([gezogen.mitte.malz, gezogen.nachgesteuert], [50, "helles"], "bis an den Rand, nicht weiter");
  assert.equal(gezogen.mitte.stammwuerze, verborgen.mitte.stammwuerze, "die übrigen Achsen bleiben");
  koennen(ninkasi, "brauen.nachsteuern", -1);
  assert.equal(vorschau(spiel, ninkasi, mischung()).nachgesteuert, undefined, "9 % reichen nicht für 10");
  koennen(ninkasi, "brauen.nachsteuern", 1);

  brauen(spiel, mischung(), { portionen: 1 });
  const rezept = spiel.zustand.rezepte["haus:helles"];
  assert.deepEqual([rezept.punkt.malz, rezept.guete], [50, 70], "Hausrezept mit der nachgesteuerten Mitte");
  brauen(spiel, mischung(), { portionen: 1 });
  assert.deepEqual(getraenke(spiel, ninkasi).map(({ anzahl, sud }) => [anzahl, sud.zielgebiet, sud.rezept]), [[2, "helles", "haus:helles"]], "nach dem Hausrezept trifft er wieder");
});

test("Eigene Handschrift: ein Hausrezept bekommt einen zufälligen Kniff, der Sud trägt ihn, das bessere Rezept behält ihn", () => {
  const zustand = Object.keys(zustaende).find((name) => Number.isInteger(zustaende[name].dauer));
  const gesehen = new Set();
  for (let startwert = 1; startwert <= 12; startwert++) {
    const { spiel, ninkasi, meldungen } = spielBauen();
    for (let i = 0; i < startwert; i++) wurfGanzzahl(spiel, "test", 1, 100); // je Durchlauf eine andere Stelle im Zufall
    spiel.daten.regeln = { ...spiel.daten.regeln, brauen: { ...spiel.daten.regeln.brauen, handschrift: { boni: [10, 20], gehalt: 20, zustaende: [zustand] } } };
    koennen(ninkasi, "hausrezept.kniff", 100);
    tragen(spiel, ninkasi, "flasche", 3);
    brauen(spiel, [{ gegenstandId: tragen(spiel, ninkasi, "dunkelmalz", 2).id, menge: 2 }], { portionen: 1 });
    const { kniff } = spiel.zustand.rezepte["haus:helles"];
    const [bier] = getraenke(spiel, ninkasi);
    if (kniff.bonus) {
      gesehen.add("bonus");
      assert.ok([10, 20].includes(kniff.bonus) && bier.sud.kniffbonus === kniff.bonus);
      assert.ok(meldungen.some((meldung) => meldung.art === "handschrift_bonus" && meldung.bonus === kniff.bonus));
      const { kniffbonus, ...ohne } = bier.sud;
      assert.ok(wirkungBerechnen(spiel.daten, bier.sud).mengen.lp > wirkungBerechnen(spiel.daten, ohne).mengen.lp, "er wirkt stärker");
    } else {
      gesehen.add("zusatz");
      assert.deepEqual(kniff, { zustand, gehalt: 20 });
      assert.deepEqual(Object.keys(bier.sud.zusaetze), [zustand]);
      assert.ok(meldungen.some((meldung) => meldung.art === "handschrift_zusatz" && meldung.zustand === zustand));
    }
    brauen(spiel, [{ gegenstandId: tragen(spiel, ninkasi, "dunkelmalz", 2).id, menge: 2 }], { portionen: 1 });
    assert.equal(getraenke(spiel, ninkasi)[0].anzahl, 2, "nach dem Hausrezept gebraut trägt er dasselbe und stapelt");
    brauen(spiel, [{ gegenstandId: tragen(spiel, ninkasi, "malz", 2).id, menge: 2 }], { portionen: 1 });
    const besser = spiel.zustand.rezepte["haus:helles"];
    assert.deepEqual([besser.zutaten[0].typ, besser.kniff], ["malz", kniff], "das bessere behält den Kniff");
    assert.equal(meldungen.filter((meldung) => meldung.art.startsWith("handschrift")).length, 1);
  }
  assert.equal(gesehen.size, 2, "beide Arten kommen vor");
});

test("Hausrezept ohne Eigene Handschrift: kein Kniff und kein Wurf", () => {
  const { spiel, ninkasi } = spielBauen();
  tragen(spiel, ninkasi, "flasche");
  brauen(spiel, [{ gegenstandId: tragen(spiel, ninkasi, "malz", 2).id, menge: 2 }], { portionen: 1 });
  assert.equal(spiel.zustand.rezepte["haus:helles"].kniff, undefined);
});

test("Datenprüfung: Handschrift der Hausrezepte", () => {
  const pruefen = (handschrift) => vorbereiten({ ...rohdaten, regeln: { ...rohdaten.regeln, brauen: { ...rohdaten.regeln.brauen, handschrift } } }).fehler.filter((zeile) => zeile.includes("handschrift"));
  assert.deepEqual(pruefen(rohdaten.regeln.brauen.handschrift), []);
  assert.equal(pruefen({ boni: [], gehalt: 20, zustaende: [] }).length, 1);
  assert.equal(pruefen({ boni: [10], gehalt: 20, zustaende: ["gibt_es_nicht"] }).length, 1);
});

test("Datenprüfung: Rezepte und der Baustein rezept_lernen", () => {
  const fehlerMit = (aendern, teil) => {
    const roh = structuredClone(rohdaten);
    aendern(roh);
    return vorbereiten(roh).fehler.some((meldung) => meldung.includes(teil));
  };
  assert.ok(!fehlerMit(() => {}, "rezepte"), "der Inhalt ist gültig");
  assert.ok(fehlerMit((roh) => { roh.rezepte.dunkles_bier.zielgebiet = "fremd"; }, "rezepte.dunkles_bier: Zielgebiet"));
  assert.ok(fehlerMit((roh) => { roh.rezepte.dunkles_bier.kultur = "fremd"; }, "rezepte.dunkles_bier: Kultur"));
  assert.ok(fehlerMit((roh) => { roh.rezepte.dunkles_bier.portionen = 0; }, "rezepte.dunkles_bier: portionen"));
  assert.ok(fehlerMit((roh) => { roh.rezepte.dunkles_bier.zutaten.push({ typ: "dolch", menge: 1 }); }, "\"dolch\" ist keine Zutat"));
  assert.ok(fehlerMit((roh) => { roh.rezepte.dunkles_bier.kniff = { bonus: -5 }; }, "rezepte.dunkles_bier: kniff"));
  assert.ok(fehlerMit((roh) => { roh.effekte.rezept_dunkles_bier.schritte[0].rezept = "fremd"; }, "Rezept \"fremd\""));
  assert.ok(fehlerMit((roh) => { roh.regeln.brauen.rezeptUnschaerfe = 120; }, "regeln.brauen.rezeptUnschaerfe"));
});

// Hefen und Kulturen (src/systeme/kulturen.js), hier mit dem Aufbau zum Brauen
const MERKMALE = {
  herb: { text: "z.herb", adjektiv: "a.herb", kulturmerkmal: [{ art: "aroma", achse: "kraeuter", wert: 20 }] },
  zaeh: { text: "z.zaeh", adjektiv: "a.zaeh", kulturmerkmal: [{ art: "plus", feld: "vertraegt", wert: 40 }] },
};
function kulturspielBauen(modifikatoren = {}) {
  const aufbau = spielBauen();
  aufbau.spiel.daten.zustaende = { ...aufbau.spiel.daten.zustaende, ...MERKMALE };
  for (const [ziel, betrag] of Object.entries(modifikatoren)) modifikatorHinzufuegen(aufbau.ninkasi, { ziel, art: "plus", betrag, quelle: "probe" });
  const sud = (portionen = 4, zusatz = {}) => {
    const { spiel, ninkasi } = aufbau;
    const malz = tragen(spiel, ninkasi, "malz", 2 * portionen);
    tragen(spiel, ninkasi, "flasche", portionen);
    const befehl = { art: "brauen", zutaten: [{ gegenstandId: malz.id, menge: 2 * portionen }], portionen, kultur: "hefe", verfahren: WARM, ...zusatz };
    const vorschau = sudVorbereiten(spiel, ninkasi, befehl);
    assert.equal(befehlGeben(spiel, befehl).ok, true);
    return vorschau;
  };
  return { ...aufbau, sud };
}

test("Veredeln: der Gebrauch zählt Portionen auch ohne Skill, je Grad mehr Wirkung bis zum erlaubten Grad, mit Meldung", () => {
  const ohne = kulturspielBauen();
  ohne.sud(4);
  assert.deepEqual(ohne.ninkasi.kulturgebrauch, { hefe: 4 });
  assert.ok(!ohne.meldungen.some(({ art }) => art === "kultur_veredelt"));
  assert.equal(ohne.sud(4).wirkung.lp, undefined);

  const { spiel, ninkasi, meldungen, sud } = kulturspielBauen({ "kultur.veredeln": 2 });
  assert.equal(sud(3).wirkung.lp, undefined, "der erste Sud ist noch nicht veredelt");
  assert.equal(sud(1).wirkung.lp, undefined, "drei Portionen reichen nicht");
  assert.equal(sud(4).wirkung.lp, 105, "nach vier Portionen Grad 1");
  assert.equal(sud(4).wirkung.lp, 110);
  assert.equal(sud(4).wirkung.lp, 110, "höchstens der erlaubte Grad");
  assert.equal(getraenke(spiel, ninkasi).at(-1).sud.wirkung.lp, 110, "der Sud trägt, was die Vorschau zeigt");
  assert.deepEqual(meldungen.filter(({ art }) => art === "kultur_veredelt").map(({ grad }) => grad), [1, 2]);
});

test("Veredeln und Mutation: ein verdorbener Sud und die wilde Flora zählen nicht", () => {
  const { spiel, ninkasi, sud } = kulturspielBauen({ "kultur.veredeln": 5, "kultur.mutation": 100 });
  spiel.zustand.ebene = { ...spiel.zustand.ebene, flora: { vergaerung: 60, vertraegt: 60, verderben: 0, aromen: {} } };
  sud(4, { kultur: "spontan" });
  modifikatorHinzufuegen(ninkasi, { ziel: "brauen.verderben", art: "setzen", betrag: 100, quelle: "probe" });
  sud(4);
  assert.deepEqual([ninkasi.kulturen, ninkasi.kulturgebrauch], [["hefe"], undefined]);
});

test("Mutation: ein Merkmal mehr je Sud, die Form erbt den Gebrauch, ohne EP; keine doppelten Formen, begrenzte Merkmale", () => {
  const { spiel, ninkasi, meldungen, sud } = kulturspielBauen({ "kultur.mutation": 100 });
  const ep = ninkasi.epGuthaben;
  spiel.zustand.wissen = { ...wissenVon(spiel.zustand), zielgebiete: ["helles"] };
  sud(4);
  assert.equal(ninkasi.kulturen.length, 2, "höchstens eine Mutation je Sud");
  const [, erste] = ninkasi.kulturen;
  assert.ok(["hefe~herb", "hefe~zaeh"].includes(erste));
  assert.equal(ninkasi.kulturgebrauch[erste], 4, "erbt den Gebrauch");
  assert.equal(ninkasi.epGuthaben, ep, "keine Wissens-EP");
  assert.equal(meldungen.findLast(({ art }) => art === "kultur_mutiert").kultur.name, erste);
  sud(4);
  sud(4);
  assert.deepEqual([...ninkasi.kulturen].sort(), ["hefe", "hefe~herb", "hefe~zaeh"], "jede Form nur einmal");
  spiel.daten.regeln = { ...spiel.daten.regeln, brauen: { ...spiel.daten.regeln.brauen, veredelung: { ...spiel.daten.regeln.brauen.veredelung, hoechstMerkmale: 1 } } };
  sud(1, { kultur: erste });
  assert.equal(ninkasi.kulturen.length, 3, "eine Form mit den meisten Merkmalen mutiert nicht weiter");
});

test("Vergärung und Verträglichkeit der Brauerin: Vorschau, Sud und Hausrezept rechnen gleich", () => {
  const { spiel, ninkasi, sud } = kulturspielBauen({ "brauen.vergaerung": 15, "brauen.vertraegt": 30 });
  const vorschau = sud(4);
  assert.deepEqual([vorschau.gaerung.vergaerung, vorschau.eingabe.vertraegt], [90, 120]);
  assert.equal(vorschau.mitte.alkohol, 72, "160 Stammwürze zu 90 % vergoren");
  assert.equal(getraenke(spiel, ninkasi).at(-1).sud.profil.alkohol, 70);
  assert.equal(spiel.zustand.rezepte["haus:helles"].punkt.alkohol, 70);
});
