// Bestreichen (src/systeme/bestreichen.js): Befehle bestreichen und abwischen, Anstrich auf Waffe, Munition und
// Wurfwaffe, Wirkung und Verbrauch je Treffer, Fehlschuss ohne Verbrauch, Magazin, Tag "anstrich", Stärke bei einem Krit,
// Bedienung im Inventarfenster.
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { miniSpiel, wesen, spielerinSetzen, meldungenMitschneiden, allesSichtbar, gegenstandTragen, hakenFuerTest } from "./hilfen.js";
import { befehlGeben } from "../src/kern/spiel.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { entitaetMitId } from "../src/kern/zustand.js";
import { modifikatorHinzufuegen } from "../src/kern/werte.js";
import { anstrichStaerke, anstrichTreffer, bestreichbarAls } from "../src/systeme/bestreichen.js";
import { inventarTaste } from "../src/eingabe/inventar.js";
import effekte from "../daten/effekte.js";

const RAUM = [
  "##########",
  "#........#",
  "#........#",
  "##########",
];

const EFFEKTE = {
  ...effekte,
  treffer: { schritte: [{ baustein: "schaden", art: "schnitt", menge: 1 }] },
};
const ZUSTAENDE = {
  brand: { text: "z.brand", stapeln: "erneuern" },
  schutz: { text: "z.schutz", stapeln: "erneuern" },
};
const RICHTUNGEN = {
  feuer: { text: "r.feuer", elixier: { abstufungen: [{ ab: 1, zustand: "schutz" }] }, gift: { abstufungen: [{ ab: 1, zustand: "brand" }] } },
};
const absud = (pol, grad = 1) => ({ text: `g.feuer${pol}`, aufhebbar: true, stapelbar: true, gewicht: 900, absud: { richtung: "feuer", pol, grad }, trinkbar: { effekt: "absud_trinken" }, wurf: { effekt: "absud_zerspringt" }, wirdZu: "flasche" });
const schuss = (zusatz = {}) => ({ name: "schuss", genauigkeit: 100000, effekt: "treffer", reichweite: 8, tags: ["fernkampf"], ...zusatz });
const GEGENSTAENDE = {
  feuergift: absud("gift"),
  feuerelixier: absud("elixier"),
  flasche: { text: "g.flasche", aufhebbar: true, stapelbar: true, gewicht: 400, gefaess: true },
  dolch: { text: "g.dolch", aufhebbar: true, ausruestung: { platz: "hand", angriffe: [{ name: "stich", genauigkeit: 100000, effekt: "treffer", tags: ["nahkampf"] }] } },
  bogen: { text: "g.bogen", aufhebbar: true, ausruestung: { platz: "hand", schuss: schuss({ sorte: "pfeil" }) } },
  schielbogen: { text: "g.schielbogen", aufhebbar: true, ausruestung: { platz: "hand", schuss: schuss({ sorte: "pfeil", genauigkeit: -100000 }) } },
  armbrust: { text: "g.armbrust", aufhebbar: true, ausruestung: { platz: "hand", schuss: schuss({ sorte: "bolzen", magazin: { fasst: 2, nachladen: 200 } }) } },
  pfeil: { text: "g.pfeil", aufhebbar: true, stapelbar: true, gewicht: 30, geschoss: { sorte: "pfeil", bruchchance: 0 } },
  bolzen: { text: "g.bolzen", aufhebbar: true, stapelbar: true, gewicht: 50, geschoss: { sorte: "bolzen", bruchchance: 0 } },
  wurfmesser: { text: "g.wurfmesser", aufhebbar: true, stapelbar: true, gewicht: 300, wurf: { effekt: "treffer", genauigkeit: 100000, reichweite: 5, bruchchance: 0 } },
  stein: { text: "g.stein", aufhebbar: true, stapelbar: true, gewicht: 300 },
};

function spielBauen() {
  const spiel = miniSpiel(RAUM, { effekte: EFFEKTE, zustaende: ZUSTAENDE, gegenstaende: GEGENSTAENDE, absudrichtungen: RICHTUNGEN });
  const ninkasi = spielerinSetzen(spiel, 1, 1);
  ninkasi.inventar = [];
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  allesSichtbar(spiel);
  const gegner = wesen(spiel, 2, 1, "feinde", 1000);
  return { spiel, ninkasi, gegner, meldungen: meldungenMitschneiden(spiel) };
}

const tragen = (spiel, ninkasi, typ, anzahl = 1) => gegenstandTragen(spiel, ninkasi, { typ, ...structuredClone(GEGENSTAENDE[typ]), ...(anzahl > 1 && { anzahl }) });
function anlegen(spiel, ninkasi, typ) {
  const waffe = tragen(spiel, ninkasi, typ);
  ninkasi.ausgeruestet = [...(ninkasi.ausgeruestet || []), waffe.id];
  return waffe;
}
const imGepaeck = (spiel, ninkasi, typ) => ninkasi.inventar.map((id) => entitaetMitId(spiel.zustand, id)).filter((gegenstand) => gegenstand.typ === typ);
const zustandVon = (wesen, name) => (wesen.zustaende || []).find((instanz) => instanz.name === name) ?? null;
const naechsterZug = (spiel, ninkasi) => spiel.zustand.warteschlange.find((eintrag) => eintrag.akteurId === ninkasi.id).zeit;
const bestreichen = (spiel, absudStueck, ziel) => befehlGeben(spiel, { art: "bestreichen", gegenstandId: absudStueck.id, zielId: ziel.id });

test("Was sich bestreichen lässt: Nahkampfwaffe, Munition, Wurfwaffe; Ablehnungen", () => {
  const { spiel, ninkasi } = spielBauen();
  const gift = tragen(spiel, ninkasi, "feuergift"), stein = tragen(spiel, ninkasi, "stein"), dolch = tragen(spiel, ninkasi, "dolch");
  assert.deepEqual(["dolch", "pfeil", "wurfmesser", "stein", "bogen", "feuergift"].map((typ) => bestreichbarAls({ typ, ...GEGENSTAENDE[typ] })), ["waffe", "stueck", "stueck", null, null, null]);
  assert.equal(bestreichen(spiel, gift, stein).grund, "nicht_bestreichbar");
  assert.equal(bestreichen(spiel, stein, dolch).grund, "kein_absud");
  assert.equal(befehlGeben(spiel, { art: "bestreichen", gegenstandId: gift.id, zielId: 999 }).grund, "nicht_im_gepaeck");
  assert.equal(befehlGeben(spiel, { art: "abwischen", gegenstandId: dolch.id }).grund, "nicht_bestrichen");
});

test("Waffe: ein Fläschchen gibt den Anstrich für drei Treffer, kostet aktionen.bestreichen, die Flasche bleibt", () => {
  const { spiel, ninkasi, meldungen } = spielBauen();
  const gift = tragen(spiel, ninkasi, "feuergift", 2), dolch = anlegen(spiel, ninkasi, "dolch");
  const vorher = naechsterZug(spiel, ninkasi);
  assert.equal(bestreichen(spiel, gift, dolch).ok, true);
  assert.equal(naechsterZug(spiel, ninkasi) - vorher, spiel.daten.aktionen.bestreichen);
  assert.deepEqual(dolch.bestrichen, { richtung: "feuer", pol: "gift", grad: 1, treffer: spiel.daten.regeln.bestreichen.treffer });
  assert.equal(gift.anzahl, 1);
  assert.equal(imGepaeck(spiel, ninkasi, "flasche").length, 1);
  assert.ok(meldungen.some((meldung) => meldung.art === "bestrichen"));
});

test("Nahkampf: jeder Treffer trägt den Tag anstrich, wirkt den Absud aufs Ziel und verbraucht einen Treffer", (t) => {
  const { spiel, ninkasi, gegner, meldungen } = spielBauen();
  const dolch = anlegen(spiel, ninkasi, "dolch");
  dolch.bestrichen = { richtung: "feuer", pol: "gift", grad: 2, treffer: 2 };
  const tags = [];
  hakenFuerTest(t, "vor_schaden", (_, kontext) => tags.push(kontext.tags.includes("anstrich")));
  befehlGeben(spiel, { art: "angreifen", zielId: gegner.id });
  assert.equal(zustandVon(gegner, "brand").staerke, 2, "Stärke ist der Grad");
  assert.equal(dolch.bestrichen.treffer, 1);
  befehlGeben(spiel, { art: "angreifen", zielId: gegner.id });
  assert.equal(dolch.bestrichen, undefined, "aufgebraucht");
  assert.ok(meldungen.some((meldung) => meldung.art === "anstrich_verbraucht"));
  befehlGeben(spiel, { art: "angreifen", zielId: gegner.id });
  assert.deepEqual(tags, [true, true, false]);
});

test("Elixier: hilft dem Getroffenen; Abwischen nimmt den Anstrich ab und kostet aktionen.abwischen", () => {
  const { spiel, ninkasi, gegner } = spielBauen();
  const elixier = tragen(spiel, ninkasi, "feuerelixier"), dolch = anlegen(spiel, ninkasi, "dolch");
  bestreichen(spiel, elixier, dolch);
  befehlGeben(spiel, { art: "angreifen", zielId: gegner.id });
  assert.ok(zustandVon(gegner, "schutz"));
  const vorher = naechsterZug(spiel, ninkasi);
  assert.equal(befehlGeben(spiel, { art: "abwischen", gegenstandId: dolch.id }).ok, true);
  assert.equal(naechsterZug(spiel, ninkasi) - vorher, spiel.daten.aktionen.abwischen);
  assert.equal(dolch.bestrichen, undefined);
  assert.ok(ninkasi.ausgeruestet.includes(dolch.id), "bleibt angelegt");
});

test("Munition: ein Fläschchen bestreicht so viele Stück wie Treffer, eigener Stapel; Abwischen fließt zurück", () => {
  const { spiel, ninkasi } = spielBauen();
  const gift = tragen(spiel, ninkasi, "feuergift"), pfeile = tragen(spiel, ninkasi, "pfeil", 5);
  bestreichen(spiel, gift, pfeile);
  const stapel = imGepaeck(spiel, ninkasi, "pfeil");
  assert.deepEqual(stapel.map((stueck) => [stueck.anzahl ?? 1, stueck.bestrichen?.treffer ?? 0]), [[2, 0], [3, 1]]);
  befehlGeben(spiel, { art: "abwischen", gegenstandId: stapel[1].id });
  assert.deepEqual(imGepaeck(spiel, ninkasi, "pfeil").map((stueck) => [stueck.anzahl, stueck.bestrichen]), [[5, undefined]]);
});

test("Mehr Stück als im Stapel: der ganze Stapel ist bestrichen, ein weiterer Anstrich ersetzt den alten", () => {
  const { spiel, ninkasi } = spielBauen();
  const gift = tragen(spiel, ninkasi, "feuergift"), elixier = tragen(spiel, ninkasi, "feuerelixier"), pfeile = tragen(spiel, ninkasi, "pfeil", 2);
  bestreichen(spiel, gift, pfeile);
  bestreichen(spiel, elixier, imGepaeck(spiel, ninkasi, "pfeil")[0]);
  assert.deepEqual(imGepaeck(spiel, ninkasi, "pfeil").map((stueck) => [stueck.anzahl, stueck.bestrichen.pol]), [[2, "elixier"]]);
});

test("Schuss: ein Treffer wirkt und verbraucht den Anstrich des Stücks, ein Fehlschuss landet bestrichen", () => {
  const { spiel, ninkasi, gegner } = spielBauen();
  const bogen = anlegen(spiel, ninkasi, "bogen");
  const pfeile = tragen(spiel, ninkasi, "pfeil", 2);
  pfeile.bestrichen = { richtung: "feuer", pol: "gift", grad: 1, treffer: 1 };
  befehlGeben(spiel, { art: "schiessen", ziel: { id: gegner.id } });
  assert.ok(zustandVon(gegner, "brand"));
  const gelandet = () => Object.values(spiel.zustand.entitaeten).filter((entitaet) => entitaet.typ === "pfeil" && entitaet.position);
  assert.equal(gelandet()[0].bestrichen, undefined);
  ninkasi.ausgeruestet = ninkasi.ausgeruestet.filter((id) => id !== bogen.id);
  anlegen(spiel, ninkasi, "schielbogen");
  gegner.zustaende = [];
  befehlGeben(spiel, { art: "schiessen", ziel: { id: gegner.id } });
  assert.equal(zustandVon(gegner, "brand"), null);
  assert.ok(gelandet().some((pfeil) => pfeil.bestrichen?.treffer === 1), "der Fehlschuss behält den Anstrich");
});

test("Magazin: Nachladen übernimmt den Anstrich, ein anderer Anstrich kommt zurück ins Gepäck", () => {
  const { spiel, ninkasi, gegner } = spielBauen();
  const armbrust = anlegen(spiel, ninkasi, "armbrust");
  const bestrichen = tragen(spiel, ninkasi, "bolzen", 2);
  bestrichen.bestrichen = { richtung: "feuer", pol: "gift", grad: 1, treffer: 1 };
  const blank = tragen(spiel, ninkasi, "bolzen", 2);
  befehlGeben(spiel, { art: "nachladen", munitionId: bestrichen.id });
  assert.equal(armbrust.geladen.anzahl, 2);
  assert.deepEqual(armbrust.geladen.bestrichen, { richtung: "feuer", pol: "gift", grad: 1, treffer: 1 });
  befehlGeben(spiel, { art: "schiessen", ziel: { id: gegner.id } });
  assert.ok(zustandVon(gegner, "brand"));
  befehlGeben(spiel, { art: "nachladen", munitionId: blank.id });
  assert.equal(armbrust.geladen.bestrichen, undefined);
  const zurueck = imGepaeck(spiel, ninkasi, "bolzen").find((stueck) => stueck.bestrichen);
  assert.equal(zurueck.anzahl ?? 1, 1, "der eine übrige bestrichene Bolzen");
});

test("Wurfwaffe: das geworfene Stück trägt den Anstrich", () => {
  const { spiel, ninkasi, gegner } = spielBauen();
  const messer = tragen(spiel, ninkasi, "wurfmesser", 2);
  messer.bestrichen = { richtung: "feuer", pol: "gift", grad: 1, treffer: 1 };
  befehlGeben(spiel, { art: "werfen", gegenstandId: messer.id, ziel: { id: gegner.id } });
  assert.ok(zustandVon(gegner, "brand"));
  assert.equal(messer.anzahl, 1);
  assert.deepEqual(messer.bestrichen, { richtung: "feuer", pol: "gift", grad: 1, treffer: 1 }, "der Rest im Gepäck bleibt bestrichen");
});

test("Treffer je Anstrich mit Modifikatoren, nach Art des Stücks; Stärke bei einem Krit nach anstrichKritfaktor", () => {
  const { spiel, ninkasi } = spielBauen();
  const waffe = GEGENSTAENDE.dolch, pfeil = GEGENSTAENDE.pfeil;
  modifikatorHinzufuegen(ninkasi, { ziel: "anstrichTreffer", tag: "munition", art: "plus", betrag: 4, quelle: "test" });
  assert.deepEqual([anstrichTreffer(spiel, ninkasi, waffe), anstrichTreffer(spiel, ninkasi, pfeil)], [3, 7]);
  const krit = { kritisch: true, tags: [] };
  assert.equal(anstrichStaerke(spiel, ninkasi, { grad: 2 }, krit), 2, "Faktor 100: ein Krit ändert nichts");
  modifikatorHinzufuegen(ninkasi, { ziel: "anstrichKritfaktor", art: "plus", betrag: 50, quelle: "test" });
  assert.deepEqual([1, 2, 4].map((grad) => anstrichStaerke(spiel, ninkasi, { grad }, krit)), [2, 3, 6]);
  assert.equal(anstrichStaerke(spiel, ninkasi, { grad: 4 }, { kritisch: false }), 4);
});

test("Inventarfenster: Umschalt+B auf einem Absud wählt das Stück, Umschalt+X wischt ab", () => {
  const { spiel, ninkasi } = spielBauen();
  const gift = tragen(spiel, ninkasi, "feuergift"), dolch = tragen(spiel, ninkasi, "dolch");
  const erst = inventarTaste({ gewaehlt: gift.id }, "KeyB", spiel, "B");
  assert.deepEqual(erst.fenster, { gewaehlt: null, absicht: "bestreichen", absud: gift.id });
  const dann = inventarTaste(erst.fenster, "KeyB", spiel, "b");
  assert.deepEqual(dann.befehl, { art: "bestreichen", gegenstandId: gift.id, zielId: dolch.id });
  assert.equal(inventarTaste({ gewaehlt: dolch.id }, "KeyB", spiel, "B").befehl, undefined, "B nur auf einem Absud");
  dolch.bestrichen = { richtung: "feuer", pol: "gift", grad: 1, treffer: 3 };
  assert.deepEqual(inventarTaste({ gewaehlt: dolch.id }, "KeyX", spiel, "X").befehl, { art: "abwischen", gegenstandId: dolch.id });
});
