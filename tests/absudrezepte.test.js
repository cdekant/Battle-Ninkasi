// Rezepte des Absuds (src/systeme/rezepte.js, src/systeme/absud.js, der Befehl brauen ohne Kultur in
// src/systeme/brauen.js): Lernen ohne Zielgebiet, Erkennen nach Pol und Verhältnis, der Kniff in der Rechnung, die
// wahre Vorschau nach Rezept, Gelingen mit EP und dem Effekt beim Trinken, kein Kniff beim Umschlagen, Hausrezepte je
// Richtung und Pol, Rezeptbuch und Braufenster mit dem Probeinhalt und die Datenprüfung.
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { miniSpiel, meldungenMitschneiden, gegenstandTragen, lernendeSpielerin } from "./hilfen.js";
import { befehlGeben, datenLaden, neuesSpiel } from "../src/kern/spiel.js";
import { rohdaten, texteDe } from "../src/inhalt.js";
import { vorbereiten } from "../src/kern/daten.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { entitaetMitId, spielerin } from "../src/kern/zustand.js";
import regeln from "../daten/regeln.js";
import sude from "../daten/sude.js";
import effekte from "../daten/effekte.js";
import zustaende from "../daten/zustaende.js";
import { sudVorbereiten } from "../src/systeme/brauen.js";
import { nachAbsudRezept, nachRezept, aufgedeckteZielgebiete } from "../src/systeme/rezepte.js";
import { etikettenZuordnen } from "../src/systeme/kennen.js";
import { gelaendeSetzen } from "../src/systeme/gelaende.js";
import { braufensterOeffnen, brauTaste, rezepteImBuch } from "../src/eingabe/brauen.js";
import { rezeptbuchOeffnen } from "../src/eingabe/rezeptbuch.js";
import { fensterOeffnen } from "../src/eingabe/fenster.js";
import { fensterHtml } from "../src/anzeige/fenster.js";
import "../src/anzeige/braufenster.js";
import { erstelleTexte } from "../src/anzeige/texte.js";
import { erstelleGrammatik } from "../src/anzeige/grammatik.js";
import grammatikDe from "../sprache/de/grammatik.js";

const RAUM = ["########", "#..u...#", "#......#", "########"];
const absudGetraenk = (text, richtung, pol) => ({
  text, aufhebbar: true, stapelbar: true, gewicht: 900, absud: { richtung, pol, grad: 1 },
  trinkbar: { effekt: "absud_trinken" }, wurf: { effekt: "absud_zerspringt" }, unbekannt: { gruppe: "absude", schwierigkeit: 50 },
});
const GEGENSTAENDE = {
  ...sude,
  malz: { text: "g.malz", aufhebbar: true, stapelbar: true, gewicht: 500, zutat: { art: "grundstoff", extrakt: 80 } },
  senf: { text: "g.senf", aufhebbar: true, stapelbar: true, gewicht: 100, zutat: { art: "gewuerz", richtungen: { feuer: 30 } } },
  // unbekannt; ohne Kräuterkunde und Grund vermutet Ninkasi es beim Feuer
  bilsen: { text: "g.bilsen", aufhebbar: true, stapelbar: true, gewicht: 100, zutat: { art: "gewuerz", richtungen: { sicht: 30 }, schwierigkeit: 60 } },
  flasche: { text: "g.flasche", aufhebbar: true, stapelbar: true, gewicht: 400, gefaess: true },
  tafel: { text: "g.tafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lerne_feuerschutz" } },
  feuerelixier: absudGetraenk("g.feuerelixier", "feuer", "elixier"),
  feuergift: absudGetraenk("g.feuergift", "feuer", "gift"),
  sichtelixier: absudGetraenk("g.sichtelixier", "sicht", "elixier"),
  sichtgift: absudGetraenk("g.sichtgift", "sicht", "gift"),
};
const RICHTUNGEN = {
  feuer: { text: "r.feuer", elixier: { abstufungen: [{ ab: 1, zustand: "schutz" }] }, gift: { abstufungen: [{ ab: 1, zustand: "brand" }] } },
  sicht: { text: "r.sicht", elixier: { abstufungen: [{ ab: 1, zustand: "klar" }] }, gift: { abstufungen: [{ ab: 1, zustand: "trug" }] } },
};
const ZUSTAENDE = { ...zustaende, schutz: { text: "z.schutz" }, brand: { text: "z.brand" }, klar: { text: "z.klar" }, trug: { text: "z.trug" }, kniffig: { text: "z.kniffig" } };
const REZEPTE = {
  // zwei Malz und ein Senf auf eine Portion: Extrakt 160, Stärke 2, mit dem Kniff 3
  feuerschutz: { text: "r.feuerschutz", richtung: "feuer", pol: "elixier", portionen: 1, zutaten: [{ typ: "malz", menge: 2 }, { typ: "senf", menge: 1 }], kniff: { absicht: 20, misslingen: -5, grad: 1, effekt: "kniff_wirkt" }, ep: 40 },
  sichtrezept: { text: "r.sicht", richtung: "sicht", pol: "elixier", portionen: 1, zutaten: [{ typ: "bilsen", menge: 1 }], ep: 0 },
};
const TEST_EFFEKTE = {
  ...effekte,
  kniff_wirkt: { schritte: [{ baustein: "zustand_setzen", zustand: "kniffig", dauer: 10000 }] },
  lerne_feuerschutz: { schritte: [{ baustein: "rezept_lernen", rezept: "feuerschutz" }] },
  lerne_sicht: { schritte: [{ baustein: "rezept_lernen", rezept: "sichtrezept" }] },
};
const KESSEL = { kessel: { text: "g.kessel", kennung: "u", passierbar: false, durchsichtig: true, kessel: { portionen: 4 } } };
// gelingt sicher: kein Misslingen, Absicht immer; schlaegt um: die Absicht nie
const SICHER = { misslingen: 0, absicht: { grund: 100, mindestens: 0, hoechstens: 100 } };
const SCHLAEGT_UM = { misslingen: 0, absicht: { grund: 0, mindestens: 0, hoechstens: 0 } };

function spielBauen(absud = {}) {
  const spiel = miniSpiel(RAUM, {
    gelaende: KESSEL, effekte: TEST_EFFEKTE, zustaende: ZUSTAENDE, gegenstaende: GEGENSTAENDE, absudrichtungen: RICHTUNGEN,
    etiketten: { absude: ["e.a", "e.b", "e.c", "e.d"] },
    regeln: { brauen: { stueckeJePortion: 8, absud: { ...regeln.brauen.absud, vermutung: { grund: 0 }, ...absud } } },
  });
  spiel.daten.rezepte = REZEPTE;
  const ninkasi = lernendeSpielerin(spiel, 2, 1);
  Object.assign(ninkasi, { inventar: [], kulturen: [] });
  spiel.optionen = { spielart: "normal" };
  etikettenZuordnen(spiel);
  spiel.zustand.wissen.kraeuter = [];
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  return { spiel, ninkasi, meldungen: meldungenMitschneiden(spiel) };
}
const tragen = (spiel, ninkasi, typ, anzahl = 1) => gegenstandTragen(spiel, ninkasi, { typ, ...structuredClone(GEGENSTAENDE[typ]), ...(anzahl > 1 && { anzahl }) });
const lernen = (spiel, ninkasi, effekt) => befehlGeben(spiel, { art: "lesen", gegenstandId: gegenstandTragen(spiel, ninkasi, { typ: "tafel", ...structuredClone(GEGENSTAENDE.tafel), lesbar: { effekt } }).id });
// freie EP aus Rezepten (andere Quellen wie das Wissen zählen nicht)
const rezeptEp = (meldungen) => meldungen.filter((meldung) => meldung.art === "ep_frei" && meldung.quelle === "rezept").reduce((summe, meldung) => summe + meldung.ep, 0);
const imGepaeck = (spiel, ninkasi, typ) => ninkasi.inventar.map((id) => entitaetMitId(spiel.zustand, id)).filter((gegenstand) => gegenstand.typ === typ);
const vorschau = (spiel, ninkasi, zutaten, zusatz = {}) => sudVorbereiten(spiel, ninkasi, { art: "brauen", zutaten, kultur: null, portionen: 1, ...zusatz });
const brauen = (spiel, zutaten, zusatz = {}) => befehlGeben(spiel, { art: "brauen", zutaten, kultur: null, portionen: 1, ...zusatz });

test("Lernen: ein Rezept des Absuds kommt ohne Zielgebiet ins Buch, mit Richtung, Pol und Zutaten", () => {
  const { spiel, ninkasi, meldungen } = spielBauen();
  assert.equal(lernen(spiel, ninkasi, "lerne_feuerschutz").ok, true);
  assert.deepEqual(spiel.zustand.rezepte.feuerschutz, { art: "gefunden", richtung: "feuer", pol: "elixier", portionen: 1, zutaten: REZEPTE.feuerschutz.zutaten, gelungen: false });
  const gelernt = meldungen.find((meldung) => meldung.art === "rezept_gelernt");
  assert.equal(gelernt.rezept.name, "feuerschutz");
  assert.equal(gelernt.zielgebiet, undefined);
  assert.deepEqual(aufgedeckteZielgebiete(spiel), []);
});

test("Nach Rezept: Pol als Absicht und die Zutaten im Verhältnis; ein Rezept des Biers passt nie zum Absud und umgekehrt", () => {
  const rezept = REZEPTE.feuerschutz;
  const eingabe = (malz, senf, portionen, absicht = "elixier") => ({ zutaten: [{ typ: "malz", menge: malz }, { typ: "senf", menge: senf }], portionen, absicht });
  assert.equal(nachAbsudRezept(rezept, eingabe(2, 1, 1)), true);
  assert.equal(nachAbsudRezept(rezept, eingabe(6, 3, 3)), true);
  assert.equal(nachAbsudRezept(rezept, eingabe(2, 1, 1, "gift")), false, "die Absicht muss der Pol sein");
  assert.equal(nachAbsudRezept(rezept, eingabe(3, 1, 1)), false);
  assert.equal(nachRezept(rezept, { ...eingabe(2, 1, 1), verfahren: { gewuerz: "frueh" }, kultur: null }), false);
  const bier = { zielgebiet: "x", portionen: 1, zutaten: [{ typ: "malz", menge: 2 }], verfahren: { gewuerz: "frueh" }, kultur: "hefe" };
  assert.equal(nachAbsudRezept(bier, { zutaten: [{ typ: "malz", menge: 2 }], portionen: 1, absicht: "elixier" }), false);
});

test("Kniff in der Rechnung: Stärke, Absicht und Misslingen eines gefundenen Rezepts; nach Rezept zeigt die Vorschau die Wahrheit", () => {
  const { spiel, ninkasi } = spielBauen();
  const malz = tragen(spiel, ninkasi, "malz", 2), senf = tragen(spiel, ninkasi, "senf", 1), bilsen = tragen(spiel, ninkasi, "bilsen", 1);
  tragen(spiel, ninkasi, "flasche", 2);
  const zutaten = [{ gegenstandId: malz.id, menge: 2 }, { gegenstandId: senf.id, menge: 1 }];
  const frei = vorschau(spiel, ninkasi, zutaten);
  assert.equal(frei.rezept, null);
  lernen(spiel, ninkasi, "lerne_feuerschutz");
  const nach = vorschau(spiel, ninkasi, zutaten);
  assert.equal(nach.rezept, "feuerschutz");
  assert.equal(nach.wahr.grad, frei.wahr.grad + 1);
  assert.equal(nach.wahr.absicht, Math.min(regeln.brauen.absud.absicht.hoechstens, frei.wahr.absicht + 20));
  // der Kniff senkt das Misslingen um 5, der um einen Grad höhere Absud hebt es um 5 (misslingenJeGrad)
  assert.equal(nach.wahr.chancen.misslungen, frei.wahr.chancen.misslungen);
  assert.equal(vorschau(spiel, ninkasi, zutaten, { absicht: "gift" }).rezept, null, "als Gift nicht nach diesem Rezept");

  // das unbekannte Bilsenkraut: frei vermutet beim Feuer, nach Rezept die wahre Richtung
  const bilsenZutaten = [{ gegenstandId: bilsen.id, menge: 1 }];
  assert.equal(vorschau(spiel, ninkasi, bilsenZutaten).vermutet.fuehrend, "feuer");
  lernen(spiel, ninkasi, "lerne_sicht");
  const bewaehrt = vorschau(spiel, ninkasi, bilsenZutaten);
  assert.equal(bewaehrt.rezept, "sichtrezept");
  assert.equal(bewaehrt.vermutet.fuehrend, "sicht");
  assert.deepEqual(bewaehrt.unbekannt, ["bilsen"], "kennen lernt Ninkasi das Kraut erst beim Brauen");
});

test("Gelungen nach Rezept: die Portion trägt das Rezept, EP nur beim ersten Gelingen, der Effekt des Kniffs beim Trinken", () => {
  const { spiel, ninkasi, meldungen } = spielBauen(SICHER);
  const malz = tragen(spiel, ninkasi, "malz", 4), senf = tragen(spiel, ninkasi, "senf", 2);
  tragen(spiel, ninkasi, "flasche", 2);
  lernen(spiel, ninkasi, "lerne_feuerschutz");
  assert.equal(brauen(spiel, [{ gegenstandId: malz.id, menge: 2 }, { gegenstandId: senf.id, menge: 1 }]).ok, true);
  const [elixier] = imGepaeck(spiel, ninkasi, "feuerelixier");
  assert.deepEqual(elixier.absud, { richtung: "feuer", pol: "elixier", grad: 3, rezept: "feuerschutz" });
  assert.equal(spiel.zustand.rezepte.feuerschutz.gelungen, true);
  assert.equal(rezeptEp(meldungen), 40);
  assert.equal(brauen(spiel, [{ gegenstandId: malz.id, menge: 2 }, { gegenstandId: senf.id, menge: 1 }]).ok, true);
  assert.equal(rezeptEp(meldungen), 40, "das zweite Gelingen bringt keine EP");
  assert.equal(imGepaeck(spiel, ninkasi, "feuerelixier")[0].anzahl, 2, "Portionen desselben Rezepts stapeln");
  assert.ok(!Object.keys(spiel.zustand.rezepte).some((schluessel) => schluessel.startsWith("haus:")), "nach Rezept kein Hausrezept");

  befehlGeben(spiel, { art: "trinken", gegenstandId: imGepaeck(spiel, ninkasi, "feuerelixier")[0].id });
  const namen = ninkasi.zustaende.map((zustand) => zustand.name);
  assert.ok(namen.includes("schutz") && namen.includes("kniffig"), "Zustand der Stufe und Effekt des Kniffs");
});

test("Umgeschlagen nach Rezept: kein Kniff an der Portion, kein Gelingen, keine EP", () => {
  const { spiel, ninkasi, meldungen } = spielBauen(SCHLAEGT_UM);
  const malz = tragen(spiel, ninkasi, "malz", 2), senf = tragen(spiel, ninkasi, "senf", 1);
  tragen(spiel, ninkasi, "flasche", 1);
  lernen(spiel, ninkasi, "lerne_feuerschutz");
  assert.equal(brauen(spiel, [{ gegenstandId: malz.id, menge: 2 }, { gegenstandId: senf.id, menge: 1 }]).ok, true);
  assert.ok(meldungen.some((meldung) => meldung.art === "absud_umgeschlagen"));
  const [gift] = imGepaeck(spiel, ninkasi, "feuergift");
  assert.equal(gift.absud.rezept, undefined);
  assert.equal(gift.absud.grad, 3, "die Stärke des Kniffs bleibt, sie stand vor dem Wurf fest");
  assert.equal(spiel.zustand.rezepte.feuerschutz.gelungen, false);
  assert.equal(rezeptEp(meldungen), 0);
});

test("Hausrezept des Absuds: je Richtung und Pol, ersetzt nur durch einen stärkeren oder sichereren; danach nach Hausrezept ohne Kniff", () => {
  const { spiel, ninkasi, meldungen } = spielBauen(SICHER);
  const malz = tragen(spiel, ninkasi, "malz", 8), senf = tragen(spiel, ninkasi, "senf", 4);
  tragen(spiel, ninkasi, "flasche", 8);
  const haus = () => spiel.zustand.rezepte?.["haus:absud:feuer:elixier"];
  // ein Malz und ein Senf: Stärke 1
  brauen(spiel, [{ gegenstandId: malz.id, menge: 1 }, { gegenstandId: senf.id, menge: 1 }]);
  assert.deepEqual(haus(), { art: "haus", richtung: "feuer", pol: "elixier", portionen: 1, zutaten: [{ typ: "malz", menge: 1 }, { typ: "senf", menge: 1 }], grad: 1, gelingt: 100, gelungen: true });
  assert.equal(meldungen.filter((meldung) => meldung.art === "hausrezept_absud").length, 1);
  assert.equal(meldungen.find((meldung) => meldung.art === "hausrezept_absud").was.typ, "feuerelixier");
  // schwächer: zwei Portionen mit einem Malz und einem Senf je Flasche wäre dasselbe Verhältnis, also nach Hausrezept
  const nachHaus = vorschau(spiel, ninkasi, [{ gegenstandId: malz.id, menge: 2 }, { gegenstandId: senf.id, menge: 2 }], { portionen: 2 });
  assert.equal(nachHaus.rezept, "haus:absud:feuer:elixier");
  assert.equal(nachHaus.wahr.grad, 1, "ein Hausrezept hat keinen Kniff");
  // stärker: drei Malz und ein Senf, Stärke 4
  brauen(spiel, [{ gegenstandId: malz.id, menge: 3 }, { gegenstandId: senf.id, menge: 1 }]);
  assert.equal(haus().grad, 4);
  assert.ok(meldungen.some((meldung) => meldung.art === "hausrezept_absud_besser"));
  // schwächer frei gebraut: bleibt
  brauen(spiel, [{ gegenstandId: malz.id, menge: 2 }, { gegenstandId: senf.id, menge: 1 }]);
  assert.equal(haus().grad, 4);
});

test("Umgeschlagen oder misslungen frei gebraut: kein Hausrezept", () => {
  const um = spielBauen(SCHLAEGT_UM);
  const senf = tragen(um.spiel, um.ninkasi, "senf", 1);
  tragen(um.spiel, um.ninkasi, "flasche", 1);
  brauen(um.spiel, [{ gegenstandId: senf.id, menge: 1 }]);
  assert.deepEqual(um.spiel.zustand.rezepte ?? {}, {});
  const daneben = spielBauen({ misslingen: 100 });
  const senf2 = tragen(daneben.spiel, daneben.ninkasi, "senf", 1);
  tragen(daneben.spiel, daneben.ninkasi, "flasche", 1);
  brauen(daneben.spiel, [{ gegenstandId: senf2.id, menge: 1 }]);
  assert.deepEqual(daneben.spiel.zustand.rezepte ?? {}, {});
});

test("Probeinhalt: die Tontafel lehrt den Sauerhonig; Rezeptbuch mit Balken, Grad und Kniff; im Braufenster verteilt das Rezept die Zutaten", () => {
  const grammatik = erstelleGrammatik(grammatikDe);
  const texte = erstelleTexte(texteDe, grammatik);
  const daten = datenLaden(rohdaten, { texte: texteDe, nomenPruefen: grammatik.pruefen });
  const spiel = neuesSpiel(daten, 5);
  const ninkasi = spielerin(spiel.zustand);
  ninkasi.kulturen = ["wilde_hefe"];
  const tafel = gegenstandTragen(spiel, ninkasi, { typ: "tontafel_saeureschutz", ...structuredClone(daten.gegenstaende.tontafel_saeureschutz) });
  assert.equal(befehlGeben(spiel, { art: "lesen", gegenstandId: tafel.id }).ok, true);
  assert.equal(spiel.zustand.rezepte.saeureschutz.richtung, "saeure");

  const buch = fensterHtml({ spiel, daten, texte, version: "test" }, fensterOeffnen([], "rezeptbuch", rezeptbuchOeffnen()));
  assert.match(buch, /Sauerhonig gegen Säure, 1 P\., Grad \d+/);
  assert.match(buch, /brau-absud/, "Balken je Richtung statt des Spinnennetzes");
  assert.match(buch, /Kniff: Grad \+1/);
  assert.match(buch, /Kniff: gelingt eher wie gewollt/);
  assert.match(buch, /noch nicht gelungen/);

  gelaendeSetzen(spiel, { x: ninkasi.position.x + 1, y: ninkasi.position.y }, "tonkessel");
  const essig = gegenstandTragen(spiel, ninkasi, { typ: "essig", ...structuredClone(daten.gegenstaende.essig), anzahl: 2 });
  const honig = gegenstandTragen(spiel, ninkasi, { typ: "honig", ...structuredClone(daten.gegenstaende.honig) });
  gegenstandTragen(spiel, ninkasi, { typ: "leere_flasche", ...structuredClone(daten.gegenstaende.leere_flasche) });
  let { zustand } = braufensterOeffnen(spiel);
  assert.equal(zustand.kultur, "wilde_hefe");
  zustand = brauTaste(zustand, { code: "ArrowRight" }, spiel).zustand;
  const stelle = rezepteImBuch(spiel).findIndex(([schluessel]) => schluessel === "saeureschutz");
  const buchstabe = "abcdefghijklmnopqrstuvwxyz"[stelle];
  zustand = brauTaste(zustand, { code: `Key${buchstabe.toUpperCase()}`, zeichen: buchstabe }, spiel).zustand;
  assert.deepEqual([zustand.kultur, zustand.absicht, zustand.portionen], [null, "elixier", 1]);
  assert.deepEqual(zustand.mengen, { [essig.id]: 2, [honig.id]: 1 });
  const fenster = fensterHtml({ spiel, daten, texte, version: "test" }, fensterOeffnen([], "brauen", zustand));
  assert.match(fenster, /nach Rezept: Sauerhonig gegen Säure/);
  const ende = brauTaste(zustand, { code: "Enter" }, spiel);
  assert.equal(befehlGeben(spiel, ende.befehl).ok, true);
});

test("Datenprüfung: Richtung, Pol, keine Felder des Biers, Kniff, Zutaten führen zur Richtung; Bedingung und Kniff des Biers", () => {
  const fehlerMit = (aendern, teil) => {
    const roh = structuredClone(rohdaten);
    aendern(roh);
    return vorbereiten(roh).fehler.some((meldung) => meldung.includes(teil));
  };
  const ort = "rezepte.saeureschutz";
  assert.ok(!fehlerMit(() => {}, ort), "der Inhalt ist gültig");
  assert.ok(fehlerMit((roh) => { roh.rezepte.saeureschutz.richtung = "wasser"; }, `${ort}: Richtung "wasser"`));
  assert.ok(fehlerMit((roh) => { roh.rezepte.saeureschutz.pol = "trank"; }, `${ort}: pol`));
  assert.ok(fehlerMit((roh) => { roh.rezepte.saeureschutz.kultur = "wilde_hefe"; }, `${ort}: ein Rezept des Absuds nennt kein kultur`));
  assert.ok(fehlerMit((roh) => { roh.rezepte.saeureschutz.kniff = { bonus: 10 }; }, `${ort}: kniff`));
  assert.ok(fehlerMit((roh) => { roh.rezepte.saeureschutz.kniff = { grad: -1 }; }, `${ort}: kniff`));
  assert.ok(fehlerMit((roh) => { roh.rezepte.saeureschutz.kniff = { effekt: "gibt_es_nicht" }; }, `${ort}.kniff`));
  assert.ok(fehlerMit((roh) => { roh.rezepte.saeureschutz.zutaten = [{ typ: "honig", menge: 1 }]; }, `${ort}: die Zutaten führen zu keiner Richtung`));
  assert.ok(fehlerMit((roh) => { roh.rezepte.saeureschutz.richtung = "feuer"; }, `${ort}: die Zutaten führen zur Richtung "saeure", nicht zu "feuer"`));
  assert.ok(fehlerMit((roh) => { roh.zielgebiete.dattelbier.bedingungen = { rezept: ["saeureschutz"] }; }, 'zielgebiete.dattelbier.bedingungen.rezept: "saeureschutz"'));
  assert.ok(fehlerMit((roh) => { roh.rezepte.dunkles_bier.kniff = { grad: 1 }; }, "rezepte.dunkles_bier: kniff"));
});
