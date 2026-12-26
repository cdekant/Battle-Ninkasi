// Brauen (src/systeme/sud.js und src/systeme/brauen.js): Profil aus Zutaten, Verfahren und Kultur, Zielgebiet und Güte,
// Runden, Wirkung beim Trinken, der Befehl am Kessel mit Wurf und Verderben, Ablehnungen, Braufenster und Klickregel
// (src/eingabe/brauen.js, src/eingabe/maus.js) und die Datenprüfung.
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { miniSpiel, wesen, meldungenMitschneiden, gegenstandTragen, weltLaufenLassen, lernendeSpielerin } from "./hilfen.js";
import { befehlGeben } from "../src/kern/spiel.js";
import { rohdaten } from "../src/inhalt.js";
import { vorbereiten } from "../src/kern/daten.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { entitaetMitId, ausDatenErzeugen } from "../src/kern/zustand.js";
import { werteAusDaten } from "../src/kern/werte.js";
import { zufallErzeugen } from "../src/kern/zufall.js";
import sude from "../daten/sude.js";
import effekte from "../daten/effekte.js";
import zustaende from "../daten/zustaende.js";
import { profilBerechnen, gaerungBerechnen, zielgebietFinden, profilRunden, wirkungBerechnen } from "../src/systeme/sud.js";
import { spinnennetzSvg } from "../src/anzeige/spinnennetz.js";
import { sudVorbereiten, kesselBei, kesselUm, zutatenIm } from "../src/systeme/brauen.js";
import { fensterKlick } from "../src/eingabe/fenster.js";
import { braufensterOeffnen, brauTaste, brauenMitTaste, kesselInRichtung } from "../src/eingabe/brauen.js";
import { klickDeuten } from "../src/eingabe/maus.js";
import { anstossDeuten } from "../src/eingabe/anstossen.js";
import { reiseBeginnen, naechsterReiseschritt } from "../src/eingabe/reise.js";
import vorgaben from "../src/eingabe/einstellungen.js";

const RAUM = [
  "######",
  "#..u.#",
  "#....#",
  "######",
];

const GEGENSTAENDE = {
  ...sude,
  malz: { text: "g.malz", aufhebbar: true, stapelbar: true, gewicht: 500, zutat: { art: "grundstoff", extrakt: 80, farbe: 4, aromen: { malz: 80, suesse: 20 } } },
  kraut: { text: "g.kraut", aufhebbar: true, stapelbar: true, gewicht: 100, zutat: { art: "gewuerz", bitter: 20, aromen: { kraeuter: 100 } } },
  flasche: { text: "g.flasche", aufhebbar: true, stapelbar: true, gewicht: 400, gefaess: true },
  krug: { text: "g.krug", aufhebbar: true, gewicht: 0, kultur: "schwach" },
  // Kessel als Gegenstand: braut nur am Boden, fasst zwei Portionen zu je zwei Stück
  topf: { text: "g.topf", aufhebbar: true, gewicht: 3000, kessel: { portionen: 2, stueckeJePortion: 2, unschaerfe: 0 } },
};
const KULTUREN = {
  hefe: { text: "k.hefe", vergaerung: 75, vertraegt: 90, aromen: { frucht: 10 } },
  schwach: { text: "k.schwach", vergaerung: 60, vertraegt: 40 },
};
const ZIELGEBIETE = {
  weit: { text: "z.weit", familie: "test", spannen: { malz: [0, 100] } },
  helles: { text: "z.helles", familie: "test", spannen: { farbe: [0, 20], malz: [50, 100] }, bonus: 150 },
};
// Kessel ohne Unschärfe: der Sud landet genau in der Mitte der Vorschau
const KESSEL = { kessel: { text: "g.kessel", kennung: "u", passierbar: false, durchsichtig: true, kessel: { portionen: 4, unschaerfe: 0 } } };

function spielBauen({ regeln = {}, kessel = KESSEL, x = 2, y = 1, karte = RAUM } = {}) {
  const spiel = miniSpiel(karte, { gelaende: kessel, effekte, zustaende, gegenstaende: GEGENSTAENDE, kulturen: KULTUREN, zielgebiete: ZIELGEBIETE, regeln: { brauen: { verderben: 0, schwach: { chance: 0, plus: 20 }, ...regeln } } });
  const ninkasi = wesen(spiel, x, y, "ninkasi", 100, {
    werte: werteAusDaten({ lp: { grundwert: 100, anfangswert: 50 }, mp: { grundwert: 100, anfangswert: 50 }, pegel: { anfangswert: 0 } }),
    kulturen: ["hefe"], inventar: [],
  });
  spiel.zustand.spielerinId = ninkasi.id;
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  return { spiel, ninkasi, meldungen: meldungenMitschneiden(spiel) };
}

const tragen = (spiel, ninkasi, typ, anzahl = 1) => gegenstandTragen(spiel, ninkasi, { typ, ...structuredClone(GEGENSTAENDE[typ]), ...(anzahl > 1 && { anzahl }) });
const brauen = (spiel, zutaten, zusatz = {}) => befehlGeben(spiel, { art: "brauen", zutaten, kultur: "hefe", ...zusatz });
const daten = () => spielBauen().spiel.daten;
const VERFAHREN_WARM = { gewuerz: "frueh" };

test("Profil: Kennzahlen je Portion, Aromen nach Menge gemittelt, Kultur kommt dazu", () => {
  const profil = profilBerechnen(daten(), { zutaten: [{ typ: "malz", menge: 8 }], verfahren: VERFAHREN_WARM, kultur: "hefe", portionen: 4 });
  // Vergärung 75 %, Alkohol 160 x 75 % x 50 % = 60; Süße 20 aus dem Malz, Frucht aus der Hefe
  assert.deepEqual(profil, { stammwuerze: 160, alkohol: 60, bittere: 0, farbe: 8, malz: 80, roest: 0, frucht: 10, kraeuter: 0, saeure: 0, suesse: 20 });
  const halb = profilBerechnen(daten(), { zutaten: [{ typ: "malz", menge: 4 }], verfahren: VERFAHREN_WARM, kultur: "hefe", portionen: 4 });
  assert.equal(halb.stammwuerze, 80, "halb so viel auf dieselben Portionen, halb so stark");
});

test("Profil: ohne Kultur kein Alkohol; Gewürz früh bitter, spät Aroma", () => {
  const eingabe = (gewuerz) => ({ zutaten: [{ typ: "malz", menge: 4 }, { typ: "kraut", menge: 2 }], verfahren: { gewuerz }, kultur: null, portionen: 4 });
  const frueh = profilBerechnen(daten(), eingabe("frueh")), spaet = profilBerechnen(daten(), eingabe("spaet"));
  assert.equal(frueh.alkohol, 0);
  assert.deepEqual([frueh.bittere, frueh.kraeuter], [10, 16]);
  assert.deepEqual([spaet.bittere, spaet.kraeuter], [3, 33]);
});

test("Gärung: weniger Portionen geben einen stärkeren Sud; was die Kultur nicht verträgt, bleibt als Restzucker und wird süß", () => {
  const stark = profilBerechnen(daten(), { zutaten: [{ typ: "malz", menge: 8 }], verfahren: VERFAHREN_WARM, kultur: "schwach", portionen: 2 });
  // 8 x 80 / 2 = 320, begrenzt auf 250; vergärbar 320 x 50 % = 160, die Kultur verträgt 4 %, also vergoren 80
  assert.deepEqual(gaerungBerechnen(daten(), { stammwuerze: 320, verfahren: VERFAHREN_WARM, kultur: "schwach" }), { vergaerung: 60, vergoren: 80, restzucker: 112, alkohol: 40 });
  assert.deepEqual([stark.stammwuerze, stark.alkohol, stark.suesse], [250, 40, 76], "Süße 20 aus dem Malz, dazu aus dem Restzucker");
  const mehr = gaerungBerechnen(daten(), { stammwuerze: 320, verfahren: VERFAHREN_WARM, kultur: "schwach", vertraegt: 80 });
  assert.deepEqual([mehr.alkohol, mehr.restzucker], [80, 32], "verträgt sie mehr (Modifikator brauen.vertraegt), gärt mehr, der Rest bleibt süß");
  assert.deepEqual(gaerungBerechnen(daten(), { stammwuerze: 320, verfahren: VERFAHREN_WARM, kultur: null }), { vergaerung: 0, vergoren: 0, restzucker: 0, alkohol: 0 });
});

test("Zielgebiet: das wirksamste gewinnt, bei gleicher Wirkung das engste, Güte 100 in der Mitte und gueteAmRand am Rand; Runden auf die Stufen", () => {
  const profil = { stammwuerze: 160, alkohol: 52, bittere: 0, farbe: 8, malz: 80, roest: 0, frucht: 10, kraeuter: 0, saeure: 0, suesse: 30 };
  assert.deepEqual(zielgebietFinden(daten(), profil), { name: "helles", guete: 94 });
  assert.deepEqual(zielgebietFinden(daten(), { ...profil, farbe: 20 }), { name: "helles", guete: 70 });
  assert.deepEqual(zielgebietFinden(daten(), { ...profil, farbe: 30 }).name, "weit");
  assert.equal(zielgebietFinden(daten(), { ...profil, malz: 100, farbe: 30 }).name, "weit");
  // zwei überlappende Gebiete: am Rand des engen gewinnt das weite, in dessen Mitte der Sud liegt
  const mit = (zielgebiete) => ({ ...daten(), zielgebiete });
  const eng = { text: "z", familie: "test", spannen: { alkohol: [50, 60] } }, breit = { text: "z", familie: "test", spannen: { malz: [60, 100] } };
  assert.equal(zielgebietFinden(mit({ eng, breit }), profil).name, "breit");
  assert.equal(zielgebietFinden(mit({ eng: { ...eng, bonus: 150 }, breit }), profil).name, "eng", "der Bonus zählt mit");
  assert.equal(zielgebietFinden(mit({ breit, eng }), { ...profil, alkohol: 55 }).name, "eng", "bei gleicher Wirkung das engste");
  assert.equal(zielgebietFinden(mit({ breit, eng: { ...eng, bedingungen: { schule: ["s"] } } }), profil, { schule: "s", zutaten: [] }).name, "eng", "erfüllte Bedingungen gehen vor");
  assert.deepEqual(profilRunden(daten(), profil), { stammwuerze: 160, alkohol: 50, bittere: 0, farbe: 10, malz: 80, roest: 0, frucht: 10, kraeuter: 0, saeure: 0, suesse: 30 });
});

test("Wirkung: Budget aus Stammwürze, Güte und Bonus, anteilig auf die Aromen; Pegel aus dem Alkohol", () => {
  const profil = { stammwuerze: 160, alkohol: 50, bittere: 0, farbe: 10, malz: 80, roest: 0, frucht: 10, kraeuter: 0, saeure: 0, suesse: 30 };
  // Budget 160 x 20 % x 90 % x 150 % = 43; Malz 28 heilt LP sofort, Süße 10 x 150 % über die Zeit, Frucht 3 füllt MP
  assert.deepEqual(wirkungBerechnen(daten(), { profil, zielgebiet: "helles", guete: 90 }), { mengen: { lp: 28, mp: 3 }, zustaende: [{ zustand: "gestaerkt", menge: 15 }], pegel: 50, effekte: [], zusaetze: [] });
  const ohneAroma = { ...profil, malz: 0, frucht: 0, suesse: 0 };
  assert.deepEqual(wirkungBerechnen(daten(), { profil: ohneAroma, zielgebiet: null, guete: 100 }).mengen, { lp: 32 }, "alles an wirkungOhneAroma");
});

test("Brauen am Kessel: Zutaten und Gefäße verbraucht, Portionen stapeln mit Namen des Zielgebiets, Trinken wirkt", () => {
  const { spiel, ninkasi, meldungen } = spielBauen();
  const malz = tragen(spiel, ninkasi, "malz", 6);
  tragen(spiel, ninkasi, "flasche", 3);
  assert.equal(brauen(spiel, [{ gegenstandId: malz.id, menge: 6 }]).ok, true, "ohne Angabe so viele Portionen wie Flaschen");
  const gepaeck = ninkasi.inventar.map((id) => entitaetMitId(spiel.zustand, id));
  assert.equal(gepaeck.length, 1, "Malz und Flaschen sind fort");
  const [bier] = gepaeck;
  assert.deepEqual([bier.typ, bier.anzahl, bier.text, bier.wirdZu, bier.gewicht], ["sud", 3, "z.helles", "flasche", 900]);
  assert.deepEqual([bier.sud.zielgebiet, bier.sud.guete, bier.sud.profil.alkohol], ["helles", 90, 60]);
  const meldung = meldungen.find((eintrag) => eintrag.art === "gebraut_getroffen");
  assert.deepEqual([meldung.anzahl, meldung.zielgebiet], [3, "helles"]);
  assert.equal(spiel.zustand.warteschlange.find((eintrag) => eintrag.akteurId === ninkasi.id).zeit, 100, "ein Sud kostet eine Aktion");

  assert.equal(befehlGeben(spiel, { art: "trinken", gegenstandId: bier.id }).ok, true);
  assert.deepEqual([ninkasi.werte.lp.aktuell, ninkasi.werte.mp.aktuell, ninkasi.werte.pegel.aktuell], [81, 53, 60], "Malz heilt sofort");
  const [gestaerkt] = ninkasi.zustaende;
  assert.deepEqual([gestaerkt.name, gestaerkt.ende - spiel.zustand.zeit], ["gestaerkt", 1001], "Süße 10 Weltticks lang");
  weltLaufenLassen(spiel, spiel.zustand.zeit + 2000);
  assert.equal(ninkasi.werte.lp.aktuell, 91, "je Welttick 1 LP, zusammen 10");
  const typen = ninkasi.inventar.map((id) => entitaetMitId(spiel.zustand, id).typ);
  assert.deepEqual(typen, ["sud", "flasche"], "die Flasche kommt zurück");
});

test("Brauen: der Wurf setzt den Punkt im Bereich der Vorschau, ein verdorbener Sud wird sauer und schwach", () => {
  const { spiel, ninkasi } = spielBauen({ kessel: { kessel: { ...KESSEL.kessel, kessel: { portionen: 4 } } } });
  const malz = tragen(spiel, ninkasi, "malz", 2);
  tragen(spiel, ninkasi, "flasche", 1);
  const vorschau = sudVorbereiten(spiel, ninkasi, { zutaten: [{ gegenstandId: malz.id, menge: 2 }], kultur: "hefe" });
  assert.deepEqual(vorschau.bereich.malz, [72, 88]);
  assert.deepEqual(vorschau.erreichbar, [], "im Nebel ist nichts erreichbar");
  spiel.zustand.wissen = { zielgebiete: ["helles", "weit"] };
  assert.deepEqual(sudVorbereiten(spiel, ninkasi, { zutaten: [{ gegenstandId: malz.id, menge: 2 }], kultur: "hefe" }).erreichbar, ["weit", "helles"], "aufgedeckt, in der Reihenfolge der Daten");
  spiel.wurfquelle = { art: "grenzen", mengen: "groesste", zufallszustand: zufallErzeugen(1) };
  brauen(spiel, [{ gegenstandId: malz.id, menge: 2 }]);
  const bier = entitaetMitId(spiel.zustand, ninkasi.inventar[0]);
  assert.equal(bier.sud.profil.malz, 90, "88 gerundet");

  const verdorben = spielBauen({ regeln: { verderben: 100 } });
  const malz2 = tragen(verdorben.spiel, verdorben.ninkasi, "malz", 2);
  tragen(verdorben.spiel, verdorben.ninkasi, "flasche", 1);
  brauen(verdorben.spiel, [{ gegenstandId: malz2.id, menge: 2 }]);
  const sauer = entitaetMitId(verdorben.spiel.zustand, verdorben.ninkasi.inventar[0]);
  assert.deepEqual([sauer.typ, sauer.sud.zielgebiet, sauer.sud.guete, sauer.sud.profil.saeure], ["sud_verdorben", null, 30, 40]);
  assert.ok(verdorben.meldungen.some((eintrag) => eintrag.art === "gebraut_verdorben"));
});

test("Brauen: Ablehnungen", () => {
  const { spiel, ninkasi } = spielBauen();
  const malz = tragen(spiel, ninkasi, "malz", 10);
  const flasche = tragen(spiel, ninkasi, "flasche", 2);
  const grund = (zutaten, zusatz) => brauen(spiel, zutaten, zusatz).grund;
  const alles = [{ gegenstandId: malz.id, menge: 2 }];
  assert.equal(grund([]), "keine_zutaten");
  assert.equal(grund([{ gegenstandId: flasche.id, menge: 1 }]), "keine_zutat");
  assert.equal(grund([{ gegenstandId: malz.id, menge: 11 }]), "zu_viel");
  assert.equal(grund([{ gegenstandId: malz.id, menge: 9 }]), "kessel_voll");
  assert.equal(grund([{ gegenstandId: malz.id, menge: 1 }, { gegenstandId: malz.id, menge: 1 }]), "ungueltig");
  assert.equal(grund([{ gegenstandId: malz.id, menge: 0 }]), "ungueltig");
  assert.equal(grund(alles, { verfahren: { gewuerz: "lauwarm" } }), "ungueltig");
  assert.equal(grund(alles, { kultur: "fremd" }), "kultur_unbekannt");
  assert.equal(grund(alles, { kessel: { x: 1, y: 1 } }), "kein_kessel");
  ninkasi.kampfZuletzt = spiel.zustand.zeit;
  assert.equal(grund(alles), "im_kampf");
  delete ninkasi.kampfZuletzt;
  assert.equal(grund(alles, { portionen: 5 }), "zu_viele_portionen");
  assert.equal(grund(alles, { portionen: 0 }), "ungueltig");
  assert.equal(grund(alles, { portionen: 3 }), "keine_gefaesse", "zwei Flaschen für drei Portionen");
  ninkasi.inventar = ninkasi.inventar.filter((id) => id !== flasche.id);
  assert.equal(grund(alles), "keine_gefaesse");

  const fern = spielBauen({ x: 1, y: 2 });
  const malz3 = tragen(fern.spiel, fern.ninkasi, "malz", 2);
  assert.equal(brauen(fern.spiel, [{ gegenstandId: malz3.id, menge: 2 }]).grund, "kein_kessel");
});

test("Datenprüfung: Regeln, Kulturen, Zielgebiete, Zutaten, Kessel an Gelände und Gegenstand, Kessel im Hub und Kulturen der Wesen", () => {
  const fehlerMit = (aendern, teil) => {
    const roh = structuredClone(rohdaten);
    aendern(roh);
    return vorbereiten(roh).fehler.some((meldung) => meldung.includes(teil));
  };
  assert.ok(!fehlerMit(() => {}, "brauen"), "der Inhalt ist gültig");
  assert.ok(!fehlerMit(() => {}, "zielgebiete"));
  assert.ok(fehlerMit((roh) => { roh.regeln.brauen.verfahren.gewuerz = "lauwarm"; }, "regeln.brauen.verfahren"));
  assert.ok(fehlerMit((roh) => { delete roh.regeln.brauen.achsen.farbe; }, "Kennzahl farbe fehlt"));
  assert.ok(fehlerMit((roh) => { roh.regeln.brauen.getraenk = "dolch"; }, "regeln.brauen.getraenk"));
  assert.ok(fehlerMit((roh) => { roh.kulturen.bierhefe.vergaerung = 120; }, "kulturen.bierhefe: vergaerung"));
  assert.ok(fehlerMit((roh) => { roh.zielgebiete.starkes_bier.spannen.alkohol = [90, 80]; }, "zielgebiete.starkes_bier.spannen.alkohol"));
  assert.ok(fehlerMit((roh) => { roh.zielgebiete.starkes_bier.spannen.hopfen = [0, 10]; }, "Achse \"hopfen\""));
  assert.ok(fehlerMit((roh) => { roh.gegenstaende.honig.zutat.art = "zucker"; }, "gegenstaende.honig: zutat muss"));
  assert.ok(fehlerMit((roh) => { roh.gegenstaende.honig.zutat.aromen.umami = 5; }, "Aromaachse \"umami\""));
  assert.ok(fehlerMit((roh) => { roh.gelaende.tonkessel.kessel.portionen = 0; }, "gelaende.tonkessel: kessel muss"));
  assert.ok(fehlerMit((roh) => { roh.gegenstaende.kupferkessel.kessel.stueckeJePortion = 0; }, "gegenstaende.kupferkessel: kessel muss"));
  const hubkessel = rohdaten.gelaende.braukessel;
  assert.ok(hubkessel.kessel && rohdaten.ebenen.hub.karte.some((zeile) => zeile.includes(hubkessel.kennung)), "im Hub steht ein Kessel");
  assert.ok(fehlerMit((roh) => { roh.wesen.ninkasi.kulturen = ["kefir"]; }, "Kultur \"kefir\""));
  assert.ok(fehlerMit((roh) => { roh.gegenstaende.hefekrug.kultur = "kefir"; }, "gegenstaende.hefekrug: Kultur \"kefir\""));
  assert.ok(fehlerMit((roh) => { roh.regeln.brauen.wirkungen.suesse = { zustand: "fremd", prozent: 100 }; }, "regeln.brauen.wirkungen.suesse"));
  assert.ok(fehlerMit((roh) => { roh.regeln.brauen.stueckeJePortion = 0; }, "regeln.brauen.stueckeJePortion"));
});

test("Kessel als Gegenstand: braut am Boden, nicht im Gepäck, mit eigenen Stück je Portion; Gelände geht auf seinem Feld vor", () => {
  const { spiel, ninkasi } = spielBauen();
  const topf = tragen(spiel, ninkasi, "topf");
  const malz = tragen(spiel, ninkasi, "malz", 5);
  tragen(spiel, ninkasi, "flasche", 2);
  assert.deepEqual(kesselBei(spiel, ninkasi), { x: 3, y: 1, kessel: KESSEL.kessel.kessel, gelaende: spiel.daten.gelaende.kessel }, "im Gepäck zählt er nicht");
  assert.equal(befehlGeben(spiel, { art: "fallenlassen", gegenstandId: topf.id }).ok, true);
  assert.deepEqual(kesselBei(spiel, ninkasi), { x: 2, y: 1, kessel: topf.kessel, gegenstandId: topf.id }, "das eigene Feld zuerst");
  assert.equal(kesselBei(spiel, ninkasi, { x: 3, y: 1 }).gelaende, spiel.daten.gelaende.kessel, "mit Feld der Kessel dort");
  assert.equal(braufensterOeffnen(spiel).zustand.portionen, 2, "so viele Portionen, wie der Topf hergibt");
  const amTopf = { kessel: { x: 2, y: 1 } };
  assert.equal(brauen(spiel, [{ gegenstandId: malz.id, menge: 2 }], { ...amTopf, portionen: 3 }).grund, "zu_viele_portionen");
  assert.equal(brauen(spiel, [{ gegenstandId: malz.id, menge: 5 }], amTopf).grund, "kessel_voll", "zwei Portionen zu je zwei Stück");
  assert.equal(sudVorbereiten(spiel, ninkasi, { zutaten: [{ gegenstandId: malz.id, menge: 4 }], kultur: "hefe", ...amTopf }).fassen, 4);
  assert.equal(brauen(spiel, [{ gegenstandId: malz.id, menge: 4 }], amTopf).ok, true);

  const ohneGelaende = spielBauen({ karte: ["######", "#....#", "#....#", "######"] });
  const topf2 = tragen(ohneGelaende.spiel, ohneGelaende.ninkasi, "topf");
  befehlGeben(ohneGelaende.spiel, { art: "fallenlassen", gegenstandId: topf2.id });
  befehlGeben(ohneGelaende.spiel, { art: "bewegen", dx: 1, dy: 0 });
  assert.deepEqual(klickDeuten(ohneGelaende.spiel, { x: 2, y: 1 }), { aktion: "brauen", feld: { x: 2, y: 1 } }, "ein Klick auf den Kessel daneben öffnet das Fenster");
  befehlGeben(ohneGelaende.spiel, { art: "bewegen", dx: 1, dy: 0 });
  assert.equal(kesselBei(ohneGelaende.spiel, ohneGelaende.ninkasi), null, "zu weit weg");
});

test("Aus der Hand (Brauen allgemein, göttlich): ohne echten Kessel ein Kessel auf dem eigenen Feld, nur über die Taste", () => {
  const { spiel, ninkasi } = spielBauen({ karte: ["######", "#....#", "#....#", "######"] });
  const malz = tragen(spiel, ninkasi, "malz", 6);
  tragen(spiel, ninkasi, "flasche", 3);
  assert.equal(kesselBei(spiel, ninkasi), null, "ohne Modifikator kein Kessel");
  assert.equal(brauen(spiel, [{ gegenstandId: malz.id, menge: 2 }]).grund, "kein_kessel");
  ninkasi.modifikatoren = [{ ziel: "handkessel", art: "plus", betrag: 2 }];
  assert.deepEqual(kesselBei(spiel, ninkasi), { x: 2, y: 1, kessel: { portionen: 2 }, hand: true });
  assert.deepEqual(brauenMitTaste(spiel), { feld: { x: 2, y: 1 } }, "die Taste braut aus der Hand");
  assert.equal(braufensterOeffnen(spiel).zustand.portionen, 2, "so viele Portionen wie der Modifikator");
  assert.equal(klickDeuten(spiel, { x: 2, y: 1 })?.aktion, undefined, "ein Klick aufs eigene Feld braut nicht");
  assert.equal(brauen(spiel, [{ gegenstandId: malz.id, menge: 2 }], { portionen: 3 }).grund, "zu_viele_portionen");
  assert.equal(brauen(spiel, [{ gegenstandId: malz.id, menge: 4 }], { portionen: 2 }).ok, true);

  const topf = tragen(spiel, ninkasi, "topf");
  befehlGeben(spiel, { art: "fallenlassen", gegenstandId: topf.id });
  assert.deepEqual(kesselUm(spiel, ninkasi).map((kessel) => kessel.gegenstandId), [topf.id], "ein echter Kessel geht vor");
});

test("Braufenster: öffnet nur am Kessel, Portionen nach Flaschen und Kessel, Buchstaben füllen, Ziffern wechseln, Enter gibt den Befehl", () => {
  const { spiel, ninkasi } = spielBauen();
  const malz = tragen(spiel, ninkasi, "malz", 2);
  tragen(spiel, ninkasi, "kraut", 1);
  tragen(spiel, ninkasi, "flasche", 1);
  let { zustand } = braufensterOeffnen(spiel);
  assert.deepEqual(zustand, { kessel: { x: 3, y: 1 }, portionen: 1, mengen: {}, gewuerz: "frueh", kultur: "hefe", absicht: "elixier", schule: null, liste: "zutaten", markiert: 0, schalter: "gewuerz" }, "so viele Portionen wie Flaschen");
  const taste = (code, zusatz = {}) => (zustand = brauTaste(zustand, { code, ...zusatz }, spiel).zustand);
  for (let i = 0; i < 5; i++) taste("NumpadAdd");
  assert.equal(zustand.portionen, 4, "höchstens die Portionen des Kessels");
  taste("Slash", { zeichen: "-" }); taste("Slash", { zeichen: "-" }); taste("Slash", { zeichen: "-" }); taste("Slash", { zeichen: "-" });
  assert.equal(zustand.portionen, 1, "mindestens eine");
  taste("KeyA"); taste("KeyA"); taste("KeyA");
  assert.equal(zustand.mengen[malz.id], 2, "nicht mehr, als Ninkasi trägt");
  taste("KeyA", { zeichen: "A", umschalt: true });
  assert.equal(zustand.mengen[malz.id], 1);
  taste("Digit4"); taste("Digit1");
  assert.deepEqual([zustand.gewuerz, zustand.kultur], ["spaet", null]);
  taste("Digit2");
  assert.equal(zustand.absicht, "gift", "2 wechselt die Absicht");
  taste("Digit2");
  taste("Digit1");
  const ende = brauTaste(zustand, { code: "Enter" }, spiel);
  assert.equal(ende.zustand, null);
  assert.deepEqual(ende.befehl, { art: "brauen", kessel: { x: 3, y: 1 }, portionen: 1, zutaten: [{ gegenstandId: malz.id, menge: 1 }], verfahren: { gewuerz: "spaet" }, kultur: "hefe", absicht: "elixier" });
  assert.equal(befehlGeben(spiel, ende.befehl).ok, true);
  assert.deepEqual(klickDeuten(spiel, { x: 3, y: 1 }), { aktion: "brauen", feld: { x: 3, y: 1 } }, "ein Klick auf den Kessel daneben öffnet das Fenster");

  // Pfeile und Leertaste: hoch und runter markieren, Leertaste gibt die markierte Zutat dazu (mit Umschalt heraus),
  // links und rechts wechseln die Liste, Tab tut nichts mehr
  let markiert = braufensterOeffnen(spiel).zustand;
  markiert = brauTaste(markiert, { code: "ArrowDown" }, spiel).zustand;
  assert.equal(markiert.markiert, 1);
  const zweite = zutatenIm(spiel, ninkasi)[1];
  markiert = brauTaste(markiert, { code: "Space" }, spiel).zustand;
  assert.equal(markiert.mengen[zweite.id], 1, "Leertaste gibt die markierte Zutat dazu");
  assert.equal(brauTaste(markiert, { code: "Space", umschalt: true }, spiel).zustand.mengen[zweite.id], 0, "mit Umschalt heraus");
  assert.equal(brauTaste(markiert, { code: "KeyJ", zeichen: "j" }, spiel).zustand.markiert, 1, "j ist hier ein Buchstabe, keine Richtung");
  const rezepte = brauTaste(markiert, { code: "ArrowRight" }, spiel).zustand;
  assert.deepEqual([rezepte.liste, rezepte.markiert], ["rezepte", 0], "rechts zu den Rezepten, Markierung oben");
  assert.equal(brauTaste(rezepte, { code: "ArrowLeft" }, spiel).zustand.liste, "zutaten");
  assert.equal(brauTaste(markiert, { code: "Tab" }, spiel).zustand, markiert, "Tab tut nichts");
  assert.equal(fensterKlick([{ art: "brauen", zustand: markiert }], { reiter: "rezepte" }, { spiel }).stapel[0].zustand.liste, "rezepte", "ein Klick auf den Reiter");

  const fern = spielBauen({ x: 1, y: 2 });
  assert.deepEqual(braufensterOeffnen(fern.spiel), { grund: "kein_kessel" });
  assert.deepEqual(klickDeuten(fern.spiel, { x: 3, y: 1 }), { reise: { x: 3, y: 1 }, neben: true, danach: { aktion: "brauen", feld: { x: 3, y: 1 } } }, "zu weit weg: hinlaufen, dann brauen");
});

test("Zwei Kessel nebeneinander: Klick und Anstoßen öffnen das Fenster am angesteuerten, die Taste fragt nach der Richtung", () => {
  const { spiel, ninkasi } = spielBauen();
  const topf = tragen(spiel, ninkasi, "topf");
  befehlGeben(spiel, { art: "fallenlassen", gegenstandId: topf.id });
  befehlGeben(spiel, { art: "bewegen", dx: 0, dy: 1 });
  assert.deepEqual(braufensterOeffnen(spiel).zustand.kessel, { x: 2, y: 1 }, "ohne Feld der erste: der Topf");
  const geklickt = klickDeuten(spiel, { x: 3, y: 1 });
  assert.deepEqual(geklickt, { aktion: "brauen", feld: { x: 3, y: 1 } });
  assert.deepEqual(braufensterOeffnen(spiel, geklickt.feld).zustand.kessel, { x: 3, y: 1 }, "ein Klick auf den Kessel daneben");
  const angestossen = anstossDeuten(spiel, { aktion: "schritt", befehl: { art: "bewegen", dx: 1, dy: -1 } });
  assert.deepEqual(braufensterOeffnen(spiel, angestossen.feld).zustand.kessel, { x: 3, y: 1 }, "ein Schritt gegen den Kessel");
  assert.deepEqual(braufensterOeffnen(spiel, klickDeuten(spiel, { x: 2, y: 1 }).feld).zustand.kessel, { x: 2, y: 1 }, "ein Klick auf den Topf");
  assert.deepEqual(braufensterOeffnen(spiel, { x: 1, y: 3 }), { grund: "kein_kessel" }, "ein Feld ohne Kessel");
  assert.deepEqual(brauenMitTaste(spiel), { richtungFragen: true }, "die Taste fragt bei zwei Kesseln");
  const richtung = (befehl) => kesselInRichtung(spiel, { aktion: "x", befehl });
  assert.deepEqual(richtung({ art: "bewegen", dx: 1, dy: -1 }), { x: 3, y: 1 }, "die Richtung wählt den Kessel");
  assert.deepEqual(richtung({ art: "bewegen", dx: 0, dy: -1 }), { x: 2, y: 1 });
  assert.equal(richtung({ art: "bewegen", dx: -1, dy: 0 }), null, "dort steht keiner");
  assert.equal(richtung({ art: "warten" }), null, "warten meint das eigene Feld, dort steht keiner");
  assert.equal(kesselInRichtung(spiel, { aktion: "inventar" }), null, "jede andere Taste bricht ab");
  befehlGeben(spiel, { art: "bewegen", dx: 0, dy: -1 });
  assert.deepEqual(kesselInRichtung(spiel, { aktion: "warten", befehl: { art: "warten" } }), { x: 2, y: 1 }, "auf dem Topf: warten wählt ihn");

  const einer = spielBauen();
  assert.deepEqual(brauenMitTaste(einer.spiel), { feld: { x: 3, y: 1 } }, "ein einziger Kessel ohne Frage");
  assert.deepEqual(brauenMitTaste(spielBauen({ x: 1, y: 2 }).spiel), { grund: "kein_kessel" });
});

test("Kessel ohne Maus: ein Schritt dagegen öffnet das Braufenster, eine Reise führt daneben und trägt die Aktion für danach", () => {
  const { spiel, ninkasi } = spielBauen();
  const schritt = (dx, dy, zusatz = {}) => ({ aktion: "schritt", befehl: { art: "bewegen", dx, dy, ...zusatz } });
  assert.deepEqual(anstossDeuten(spiel, schritt(1, 0)), { aktion: "brauen", feld: { x: 3, y: 1 } }, "gegen den Kessel");
  assert.deepEqual(anstossDeuten(spiel, schritt(0, 1)), schritt(0, 1), "daneben ein gewöhnlicher Schritt");
  assert.deepEqual(anstossDeuten(spiel, schritt(1, 0, { angreifen: true })), schritt(1, 0, { angreifen: true }), "ein Angriff stößt nicht an");
  assert.deepEqual(anstossDeuten(spiel, { aktion: "inventar" }), { aktion: "inventar" }, "andere Aktionen bleiben");
  const topf = tragen(spiel, ninkasi, "topf");
  befehlGeben(spiel, { art: "fallenlassen", gegenstandId: topf.id });
  befehlGeben(spiel, { art: "bewegen", dx: 0, dy: 1 });
  assert.deepEqual(anstossDeuten(spiel, schritt(0, -1)), schritt(0, -1), "über einen Kessel am Boden hinweg");

  const fern = spielBauen({ x: 1, y: 2 });
  const { reise } = reiseBeginnen(fern.spiel, { x: 3, y: 1 }, vorgaben, { neben: true, danach: { aktion: "brauen", feld: { x: 3, y: 1 } } });
  assert.deepEqual(reise.danach, { aktion: "brauen", feld: { x: 3, y: 1 } });
  assert.equal(Math.max(Math.abs(reise.ziel.x - 3), Math.abs(reise.ziel.y - 1)), 1, "das Ziel liegt neben dem Kessel");
  let halt = null;
  for (let i = 0; i < 10 && !halt; i++) {
    const naechster = naechsterReiseschritt(fern.spiel, reise, vorgaben);
    halt = naechster.halt ?? null;
    if (naechster.befehl) befehlGeben(fern.spiel, naechster.befehl);
  }
  assert.equal(halt, "angekommen");
  assert.ok(braufensterOeffnen(fern.spiel).zustand, "angekommen am Kessel");
  const schonDa = reiseBeginnen(fern.spiel, { x: 3, y: 1 }, vorgaben, { neben: true, danach: "brauen" });
  assert.equal(naechsterReiseschritt(fern.spiel, schonDa.reise, vorgaben).halt, "angekommen", "schon daneben: gleich angekommen");
  assert.equal(reiseBeginnen(fern.spiel, { x: 3, y: 1 }, vorgaben).grund, "kein_weg", "ohne neben ist der Kessel kein Ziel");
});

test("Kulturen und Zutaten aufheben: die Probe gibt ihre Kultur und vergeht, beim ersten Mal gibt es Wissens-EP", () => {
  const spiel = miniSpiel(RAUM, { gegenstaende: GEGENSTAENDE, kulturen: KULTUREN, zielgebiete: ZIELGEBIETE });
  const ninkasi = lernendeSpielerin(spiel, 1, 1);
  ninkasi.inventar = [];
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  const meldungen = meldungenMitschneiden(spiel);
  const { wissenKultur, wissenZutat } = spiel.daten.regeln.lernen;
  const vorher = ninkasi.epGuthaben;
  ausDatenErzeugen(spiel, "gegenstaende", "krug", { x: 1, y: 1 });
  assert.equal(befehlGeben(spiel, { art: "aufheben" }).ok, true);
  assert.deepEqual(ninkasi.kulturen, ["schwach"]);
  assert.deepEqual(ninkasi.inventar, [], "der Krug vergeht");
  assert.equal(ninkasi.epGuthaben, vorher + wissenKultur);
  assert.ok(meldungen.some((meldung) => meldung.art === "kultur_gewonnen"));
  ausDatenErzeugen(spiel, "gegenstaende", "krug", { x: 1, y: 1 });
  befehlGeben(spiel, { art: "aufheben" });
  assert.deepEqual([ninkasi.kulturen, ninkasi.epGuthaben], [["schwach"], vorher + wissenKultur], "dieselbe Kultur zweimal: nichts Neues");
  assert.ok(meldungen.some((meldung) => meldung.art === "kultur_bekannt"));
  for (let i = 0; i < 2; i++) {
    ausDatenErzeugen(spiel, "gegenstaende", "malz", { x: 1, y: 1 });
    befehlGeben(spiel, { art: "aufheben" });
  }
  assert.equal(ninkasi.epGuthaben, vorher + wissenKultur + wissenZutat, "je Zutatenart einmal im Lauf");
});

test("Spinnennetz: Speichen je Achse, Band der Vorschau, Profil, Umrisse nur auf genannten Achsen", () => {
  const achsen = { a: { hoechstens: 100 }, b: { hoechstens: 100 }, c: { hoechstens: 100 }, d: { hoechstens: 100 } };
  const svg = spinnennetzSvg(achsen, {
    bereich: { a: [0, 50], b: [0, 50], c: [0, 50], d: [0, 50] }, punkt: { a: 100, b: 0, c: 0, d: 0 },
    umrisse: [{ spannen: { a: [20, 40] }, hervorgehoben: true }], beschriftungen: { a: "<A>" }, titel: "Netz",
  });
  assert.equal((svg.match(/netz-speiche/g) || []).length, 4);
  assert.equal((svg.match(/netz-ring/g) || []).length, 4);
  assert.match(svg, /class="netz-band" fill-rule="evenodd" d="M0,-50L50,0L0,50L-50,0ZM0,0L0,0L0,0L0,0Z"/);
  assert.match(svg, /<polygon class="netz-profil" points="0,-100 0,0 0,0 0,0"/, "die erste Achse zeigt nach oben");
  assert.equal((svg.match(/netz-umriss hervorgehoben/g) || []).length, 1, "ein Abschnitt für die eine genannte Achse");
  assert.match(svg, /x1="0" y1="-20" x2="0" y2="-40"/);
  assert.match(svg, /&lt;A&gt;/, "Beschriftungen werden maskiert");
  assert.match(svg, /role="img" aria-label="Netz"/);
});

test("Überfließender Kessel und Güte: zweite Portionen nur in leere Gefäße, nicht verdorben, ohne Chance kein Wurf; Güte dazu, höchstens 100", () => {
  const fall = ({ chance = 0, guete = 0, flaschen = 4, regeln = {}, zielgebiete = ZIELGEBIETE } = {}) => {
    const { spiel, ninkasi, meldungen } = spielBauen({ regeln });
    spiel.daten.zielgebiete = zielgebiete;
    ninkasi.modifikatoren = [{ ziel: "ueberfluss", art: "plus", betrag: chance }, { ziel: "brauen.guete", art: "plus", betrag: guete }];
    const malz = tragen(spiel, ninkasi, "malz", 4);
    tragen(spiel, ninkasi, "flasche", flaschen);
    assert.equal(brauen(spiel, [{ gegenstandId: malz.id, menge: 4 }], { portionen: 2 }).ok, true);
    const gegenstaende = ninkasi.inventar.map((id) => entitaetMitId(spiel.zustand, id));
    const bier = gegenstaende.find((gegenstand) => gegenstand.sud);
    const leer = gegenstaende.filter((gegenstand) => gegenstand.gefaess).reduce((summe, gefaess) => summe + (gefaess.anzahl ?? 1), 0);
    return { bier, leer, zufall: spiel.zustand.zufall, ueber: meldungen.find((meldung) => meldung.art === "kessel_fliesst_ueber"), gebraut: meldungen.find((meldung) => meldung.art.startsWith("gebraut")) };
  };
  const ohne = fall();
  assert.deepEqual([ohne.bier.anzahl, ohne.leer, ohne.ueber], [2, 2, undefined]);
  assert.ok(!JSON.stringify(ohne.zufall ?? null).includes("ueberfluss"), "ohne Chance kein Wurf");
  const sicher = fall({ chance: 100 });
  assert.deepEqual([sicher.bier.anzahl, sicher.leer, sicher.ueber.anzahl, sicher.gebraut.anzahl], [4, 0, 2, 4], "jede Portion ergibt eine zweite, alle in einem Stapel");
  assert.deepEqual(sicher.bier.sud.profil, ohne.bier.sud.profil, "nicht verdünnt");
  assert.deepEqual([fall({ chance: 100, flaschen: 3 }).bier.anzahl, fall({ chance: 100, flaschen: 3 }).ueber.anzahl], [3, 1], "nur in leere Gefäße");
  assert.equal(fall({ chance: 100, flaschen: 2 }).ueber, undefined, "ohne freies Gefäß läuft nichts über");
  const verdorben = fall({ chance: 100, guete: 15, regeln: { verderben: 100 } });
  assert.deepEqual([verdorben.bier.anzahl, verdorben.ueber, verdorben.bier.sud.guete], [2, undefined, 30], "ein verdorbener Sud läuft nicht über und gewinnt keine Güte");

  assert.deepEqual([fall({ zielgebiete: {} }).bier.sud.guete, fall({ zielgebiete: {}, guete: 15 }).bier.sud.guete], [60, 75], "auch ein freier Sud");
  assert.equal(fall({ guete: 100 }).bier.sud.guete, 100, "höchstens 100");
});
