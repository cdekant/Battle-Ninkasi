import { test } from "node:test";
import assert from "node:assert/strict";
import { miniSpiel } from "./hilfen.js";
import { entitaetErzeugen } from "../src/kern/zustand.js";
import { werteAusDaten, modifikatorHinzufuegen, modifiziert } from "../src/kern/werte.js";
import { wertAendern, effektAnwenden } from "../src/kern/effekte.js";
import { holen } from "../src/kern/register.js";
import { hoererAnmelden } from "../src/kern/ereignisse.js";
import { vorgangAbschliessen } from "../src/kern/vorgang.js";
import { hakenAusloesen } from "../src/kern/ereignisse.js";
import "../src/systeme/tod.js";
import "../src/systeme/kampfzustand.js";
import { rateBeimPegel, optimalerPegel, wirksameRate, gewinnJeTreffer, rauschstufe, rauschchance } from "../src/systeme/stoffwechsel.js";
import { rohdaten, texteDe as texte } from "../src/inhalt.js";
import { datenLaden, neuesSpiel } from "../src/kern/spiel.js";
import { spielerin } from "../src/kern/zustand.js";
import { nahkampf } from "../src/systeme/kampf.js";
import { wertAufKurve, stelleDesHoechstwerts } from "../src/kern/kurven.js";

const welttick = (spiel, anzahl = 1) => {
  for (let i = 0; i < anzahl; i++) holen("welttick", "stoffwechsel")(spiel);
};

function spielMitTrinkerin({ pegel = 0, lp = 50, mp = 50, pp = 50, regeneration = {}, abbauHundertstel = 0, stufen = [], rausch, imKampf, schwundImKampf, kampfgewinn } = {}) {
  const spiel = { ...miniSpiel(["###", "#.#", "###"]), hoerer: [] };
  const trinkerin = entitaetErzeugen(spiel.zustand, {
    fraktion: "feinde",
    position: { x: 1, y: 1 },
    werte: werteAusDaten({
      lp: { grundwert: 100, anfangswert: lp },
      mp: { grundwert: 100, anfangswert: mp },
      pp: { grundwert: 100, anfangswert: pp },
      pegel: { anfangswert: pegel },
    }),
    stoffwechsel: { abbauHundertstel, stufen, rausch, regeneration, imKampf, schwundImKampf, kampfgewinn },
  });
  const meldungen = [];
  hoererAnmelden(spiel, (meldung) => meldungen.push(meldung));
  return { spiel, trinkerin, meldungen };
}

const LP_KURVE = [[0, 30], [150, 80], [400, 30]];

test("Regeneration folgt der Kurve am aktuellen Pegel", () => {
  const { spiel, trinkerin } = spielMitTrinkerin({ pegel: 150, regeneration: { lp: LP_KURVE } });
  welttick(spiel, 5);
  assert.equal(trinkerin.werte.lp.aktuell, 54);
  const nuechtern = spielMitTrinkerin({ pegel: 0, regeneration: { lp: LP_KURVE } });
  welttick(nuechtern.spiel, 10);
  assert.equal(nuechtern.trinkerin.werte.lp.aktuell, 53);
});

test("Negative Kurvenwerte sind Schwund, nie unter 0", () => {
  const { spiel, trinkerin } = spielMitTrinkerin({ pegel: 0, pp: 2, regeneration: { pp: [[0, -30], [50, 0]] } });
  welttick(spiel, 4);
  assert.equal(trinkerin.werte.pp.aktuell, 1);
  welttick(spiel, 20);
  assert.equal(trinkerin.werte.pp.aktuell, 0);
});

test("Modifikatoren: Regeneration, Schwund und Kurvenverschiebung wirken getrennt", () => {
  const { spiel, trinkerin } = spielMitTrinkerin({ pegel: 150, regeneration: { lp: LP_KURVE, pp: [[0, -30], [50, 0]] } });
  trinkerin.werte.pegel.aktuell = 0;
  assert.equal(rateBeimPegel(spiel, trinkerin, "pp"), -30);
  modifikatorHinzufuegen(trinkerin, { ziel: "regeneration.pp", art: "prozent", betrag: 100, quelle: "falsch" });
  assert.equal(rateBeimPegel(spiel, trinkerin, "pp"), -30, "Bonus auf Regeneration verstärkt keinen Schwund");
  modifikatorHinzufuegen(trinkerin, { ziel: "schwund.pp", art: "prozent", betrag: -50, quelle: "geistesanker" });
  assert.equal(rateBeimPegel(spiel, trinkerin, "pp"), -15);

  trinkerin.werte.pegel.aktuell = 150;
  modifikatorHinzufuegen(trinkerin, { ziel: "regeneration.lp", art: "prozent", betrag: 50, quelle: "heilschlaf" });
  assert.equal(rateBeimPegel(spiel, trinkerin, "lp"), 120);
  modifikatorHinzufuegen(trinkerin, { ziel: "kurvenverschiebung.lp", art: "plus", betrag: 100, quelle: "trinkfestigkeit" });
  trinkerin.werte.pegel.aktuell = 250;
  assert.equal(rateBeimPegel(spiel, trinkerin, "lp"), 120);
  assert.equal(optimalerPegel(spiel, trinkerin, "lp"), 250);
});

test("Abbau des Pegels je Welttick, mit Modifikator, nie unter 0", () => {
  const { spiel, trinkerin } = spielMitTrinkerin({ pegel: 10, abbauHundertstel: 100 });
  welttick(spiel);
  assert.equal(trinkerin.werte.pegel.aktuell, 9);
  modifikatorHinzufuegen(trinkerin, { ziel: "abbau.pegel", art: "prozent", betrag: 100, quelle: "trinkfestigkeit" });
  welttick(spiel);
  assert.equal(trinkerin.werte.pegel.aktuell, 7);
  welttick(spiel, 10);
  assert.equal(trinkerin.werte.pegel.aktuell, 0);
});

test("Raten gelten für den Pegel vor dem Abbau", () => {
  const { spiel, trinkerin } = spielMitTrinkerin({ pegel: 1, abbauHundertstel: 100, regeneration: { mp: [[0, 0], [1, 100]] } });
  welttick(spiel);
  assert.equal(trinkerin.werte.mp.aktuell, 51);
  assert.equal(trinkerin.werte.pegel.aktuell, 0);
});

test("Stufen und Nüchternheit werden in beide Richtungen gemeldet, mit der Stufe danach", () => {
  const stufen = [{ name: "angeheitert", ab: 100 }, { name: "beschwipst", ab: 200 }];
  const { spiel, trinkerin, meldungen } = spielMitTrinkerin({ pegel: 101, abbauHundertstel: 100, stufen });
  assert.equal(rauschstufe(trinkerin), "angeheitert");
  welttick(spiel);
  assert.deepEqual(meldungen.map((meldung) => meldung.art), []);
  welttick(spiel);
  assert.deepEqual(meldungen.map((meldung) => [meldung.art, meldung.schwelle, meldung.stufe]), [["pegel_sinkt", 100, "nuechtern"]]);
  assert.equal(rauschstufe(trinkerin), "nuechtern");
  wertAendern(spiel, trinkerin, "pegel", 250);
  assert.deepEqual(meldungen.slice(-2).map((meldung) => [meldung.art, meldung.stufe]), [["pegel_steigt", "angeheitert"], ["pegel_steigt", "beschwipst"]]);
  wertAendern(spiel, trinkerin, "pegel", -300);
  assert.deepEqual(meldungen.slice(-2).map((meldung) => [meldung.art, meldung.stufe]), [["pegel_sinkt", "angeheitert"], ["pegel_sinkt", "nuechtern"]]);
  trinkerin.werte.pegel.aktuell = 1;
  welttick(spiel);
  assert.equal(meldungen.at(-1).art, "nuechtern");
});

test("Schwund der LP tötet nach dem Vorgang, Ursache ist der Schwund", () => {
  const { spiel, trinkerin, meldungen } = spielMitTrinkerin({ lp: 1, regeneration: { lp: [[0, -100]] } });
  welttick(spiel);
  assert.equal(trinkerin.werte.lp.aktuell, 0);
  vorgangAbschliessen(spiel);
  assert.equal(spiel.zustand.entitaeten[trinkerin.id], undefined);
  assert.equal(meldungen.at(-1).art, "tod");
  assert.equal(meldungen.at(-1).ursache, "schwund.lp");
});

test("Im Kampf gilt der Anteil aus imKampf, ein Modifikator hebt ihn auch über 100, danach wirkt wieder die volle Rate", () => {
  const { spiel, trinkerin } = spielMitTrinkerin({ regeneration: { lp: [[0, 100]], mp: [[0, 100]], pp: [[0, -100]] }, imKampf: { lp: 0 }, schwundImKampf: { pp: 0 } });
  spiel.daten.regeln.kampf = { ...spiel.daten.regeln.kampf, nachwirkung: 500 };
  trinkerin.kampfZuletzt = spiel.zustand.zeit;
  welttick(spiel);
  assert.deepEqual([trinkerin.werte.lp.aktuell, trinkerin.werte.mp.aktuell, trinkerin.werte.pp.aktuell], [50, 51, 50], "ohne Eintrag gilt die volle Rate");
  modifikatorHinzufuegen(trinkerin, { ziel: "imKampf.lp", art: "plus", betrag: 25, quelle: "rauschheilung" });
  assert.equal(wirksameRate(spiel, trinkerin, "lp"), 25);
  modifikatorHinzufuegen(trinkerin, { ziel: "imKampf.lp", art: "plus", betrag: 200, quelle: "zweiter_wind" });
  assert.equal(wirksameRate(spiel, trinkerin, "lp"), 225, "mehr als die volle Rate");
  modifikatorHinzufuegen(trinkerin, { ziel: "imKampf.lp", art: "plus", betrag: -500, quelle: "gelaehmt" });
  assert.equal(wirksameRate(spiel, trinkerin, "lp"), 0, "nie unter 0");
  spiel.zustand.zeit += 500;
  assert.equal(wirksameRate(spiel, trinkerin, "lp"), 100, "außerhalb des Kampfes zählt der Anteil nicht");
  assert.equal(wirksameRate(spiel, trinkerin, "pp"), -100, "nach der Nachwirkung gilt die Kurve");
});

test("Ninkasis PP: nur der Schwund ruht im Kampf, bei hohem Pegel kommen sie im Kampf wie in der Ruhe zurück", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const raten = (pegel) => {
    ninkasi.werte.pegel.aktuell = pegel;
    delete ninkasi.kampfZuletzt;
    const inRuhe = wirksameRate(spiel, ninkasi, "pp");
    ninkasi.kampfZuletzt = spiel.zustand.zeit;
    return [inRuhe, wirksameRate(spiel, ninkasi, "pp")];
  };
  const [ruheNuechtern, kampfNuechtern] = raten(0), [ruheRausch, kampfRausch] = raten(1600);
  assert.ok(ruheNuechtern < 0);
  assert.equal(kampfNuechtern, 0, "im Kampf kein Schwund");
  assert.ok(ruheRausch > 0, "im Rausch kommen sie zurück");
  assert.equal(kampfRausch, ruheRausch);
  ninkasi.werte.pegel.aktuell = 0;
  const nuechtern = gewinnJeTreffer(spiel, ninkasi, "pp");
  assert.ok(nuechtern > 0, "jeder Treffer bringt PP, auch nüchtern");
  ninkasi.werte.pegel.aktuell = 600;
  assert.ok(gewinnJeTreffer(spiel, ninkasi, "pp") > nuechtern, "mit Pegel mehr");
});

function zweiImKampf({ pegel }) {
  const { spiel, trinkerin } = spielMitTrinkerin({ pegel, pp: 0, kampfgewinn: { pp: { jeTreffer: 200, kurve: [[50, 0], [150, 100], [400, 200]] } } });
  const gegner = entitaetErzeugen(spiel.zustand, { fraktion: "freunde", position: { x: 1, y: 1 }, werte: werteAusDaten({ lp: { grundwert: 10 } }) });
  return { spiel, trinkerin, gegner };
}

test("Kampfespegel: jeder Treffer bringt Gewinn nach der Kurve über dem Pegel, ausgeteilt wie erlitten", () => {
  const { spiel, trinkerin, gegner } = zweiImKampf({ pegel: 150 });
  hakenAusloesen(spiel, "nach_treffer", { quelleId: trinkerin.id, urheberId: trinkerin.id, zielId: gegner.id, tags: [] });
  hakenAusloesen(spiel, "nach_treffer", { quelleId: gegner.id, urheberId: gegner.id, zielId: trinkerin.id, tags: [] });
  assert.equal(trinkerin.werte.pp.aktuell, 4);
  hakenAusloesen(spiel, "nach_treffer", { quelleId: trinkerin.id, urheberId: trinkerin.id, zielId: trinkerin.id, tags: [] });
  assert.equal(trinkerin.werte.pp.aktuell, 4, "kein Gewinn aus Treffern an sich selbst");

  trinkerin.werte.pegel.aktuell = 40;
  assert.equal(gewinnJeTreffer(spiel, trinkerin, "pp"), 0, "unter 0,5 ‰ nichts");
  trinkerin.werte.pegel.aktuell = 400;
  assert.equal(gewinnJeTreffer(spiel, trinkerin, "pp"), 400);
  modifikatorHinzufuegen(trinkerin, { ziel: "kampfgewinn.pp", art: "prozent", betrag: 50, quelle: "ekstase" });
  assert.equal(gewinnJeTreffer(spiel, trinkerin, "pp"), 600);
});

test("Kampfespegel: ein Modifikator mit Tag ausgeteilt oder erlitten wirkt nur auf diese Seite, die Kurve gilt auch für sein Plus", () => {
  const { spiel, trinkerin, gegner } = zweiImKampf({ pegel: 150 });
  trinkerin.stoffwechsel.kampfgewinn.pegel = { jeTreffer: 0, kurve: [[99, 0], [100, 100]] };
  modifikatorHinzufuegen(trinkerin, { ziel: "kampfgewinn.pegel", tag: "ausgeteilt", art: "plus", betrag: 1000, quelle: "test" });
  hakenAusloesen(spiel, "nach_treffer", { quelleId: gegner.id, urheberId: gegner.id, zielId: trinkerin.id, tags: [] });
  assert.equal(trinkerin.werte.pegel.aktuell, 150, "erlitten: nichts");
  hakenAusloesen(spiel, "nach_treffer", { quelleId: trinkerin.id, urheberId: trinkerin.id, zielId: gegner.id, tags: [] });
  assert.equal(trinkerin.werte.pegel.aktuell, 160, "ausgeteilt: 10 Pegelpunkte");
  modifikatorHinzufuegen(trinkerin, { ziel: "kampfgewinn.pegel", tag: "erlitten", art: "plus", betrag: 500, quelle: "test" });
  hakenAusloesen(spiel, "nach_treffer", { quelleId: gegner.id, urheberId: gegner.id, zielId: trinkerin.id, tags: [] });
  assert.equal(trinkerin.werte.pegel.aktuell, 165);
  assert.equal(gewinnJeTreffer(spiel, trinkerin, "pegel"), 0, "ohne Seite wirkt keiner der beiden");

  trinkerin.werte.pegel.aktuell = 50;
  assert.equal(gewinnJeTreffer(spiel, trinkerin, "pegel", undefined, false, "ausgeteilt"), 0, "unter der Schwelle der Kurve auch kein Plus");
  modifikatorHinzufuegen(trinkerin, { ziel: "kurvenverschiebung.kampfgewinn.pegel", art: "plus", betrag: -50, quelle: "test" });
  assert.equal(gewinnJeTreffer(spiel, trinkerin, "pegel", undefined, false, "ausgeteilt"), 1000);
});

test("Kampfespegel: Verschiebung der Kurve des Gewinns, auch zu niedrigerem Pegel, und Gewinn bei Krits", () => {
  const { spiel, trinkerin, gegner } = zweiImKampf({ pegel: 0 });
  assert.equal(gewinnJeTreffer(spiel, trinkerin, "pp"), 0);
  modifikatorHinzufuegen(trinkerin, { ziel: "kurvenverschiebung.kampfgewinn.pp", art: "plus", betrag: -100, quelle: "rauschgeist" });
  assert.equal(gewinnJeTreffer(spiel, trinkerin, "pp"), 100, "nüchtern wie sonst bei 1 ‰");
  trinkerin.werte.pegel.aktuell = 400;
  assert.equal(gewinnJeTreffer(spiel, trinkerin, "pp"), 400, "über dem Ende der Kurve ihr letzter Wert");

  trinkerin.werte.pegel.aktuell = 0;
  assert.equal(gewinnJeTreffer(spiel, trinkerin, "pp", undefined, true), 100, "ohne Modifikator zählt ein Krit wie ein Treffer");
  modifikatorHinzufuegen(trinkerin, { ziel: "kampfgewinnKrit.pp", art: "prozent", betrag: 200, quelle: "rauschgeist" });
  assert.equal(gewinnJeTreffer(spiel, trinkerin, "pp", undefined, true), 300);
  hakenAusloesen(spiel, "nach_treffer", { quelleId: gegner.id, urheberId: gegner.id, zielId: trinkerin.id, tags: [], kritisch: true });
  assert.equal(trinkerin.werte.pp.aktuell, 3, "auch ein erlittener Krit");
  hakenAusloesen(spiel, "nach_treffer", { quelleId: trinkerin.id, urheberId: trinkerin.id, zielId: gegner.id, tags: [] });
  assert.equal(trinkerin.werte.pp.aktuell, 4);
});

test("Kampfespegel: der Gewinn wächst mit der Dauer des Schlags, je Zeit gleich für schnelle und schwere Waffen", () => {
  const { spiel, trinkerin, gegner } = zweiImKampf({ pegel: 150 });
  hakenAusloesen(spiel, "nach_treffer", { quelleId: trinkerin.id, urheberId: trinkerin.id, zielId: gegner.id, tags: [], dauer: 50 });
  assert.equal(trinkerin.werte.pp.aktuell, 1, "ein Dolchstich (50) bringt die Hälfte der Norm");
  hakenAusloesen(spiel, "nach_treffer", { quelleId: gegner.id, urheberId: gegner.id, zielId: trinkerin.id, tags: [], dauer: 200 });
  assert.equal(trinkerin.werte.pp.aktuell, 5, "erlitten zählt die Dauer des Schlags der Angreiferin");
  assert.equal(gewinnJeTreffer(spiel, trinkerin, "pp", 50) * 2, gewinnJeTreffer(spiel, trinkerin, "pp", 100), "zwei schnelle Schläge wie ein normaler");
});

test("Kampfespegel: der Nahkampf gibt die Kosten des Profils als Dauer des Schlags mit", () => {
  const spiel = miniSpiel(["####", "#..#", "####"], { effekte: { stich: { schritte: [{ baustein: "schaden", art: "stumpf", menge: 1 }] } } });
  const kampfgewinn = { pp: { jeTreffer: 200, kurve: [[0, 100]] } };
  const werte = () => werteAusDaten({ lp: { grundwert: 100 }, pp: { grundwert: 100, anfangswert: 0 }, pegel: { anfangswert: 0 } });
  const profil = (kosten) => [{ name: "stich", genauigkeit: 100, effekt: "stich", kosten, tags: ["verfehlt_nie"] }];
  const dolch = entitaetErzeugen(spiel.zustand, { fraktion: "ninkasi", position: { x: 1, y: 1 }, werte: werte(), angriffe: profil(50), stoffwechsel: { kampfgewinn } });
  const zweihaender = entitaetErzeugen(spiel.zustand, { fraktion: "feinde", position: { x: 2, y: 1 }, werte: werte(), angriffe: profil(100), stoffwechsel: { kampfgewinn } });
  nahkampf(spiel, dolch, zweihaender);
  assert.deepEqual([dolch.werte.pp.aktuell, zweihaender.werte.pp.aktuell], [1, 1], "Dolchstich: beide nach seiner Dauer");
  nahkampf(spiel, zweihaender, dolch);
  assert.deepEqual([dolch.werte.pp.aktuell, zweihaender.werte.pp.aktuell], [3, 3], "Zweihandhieb: beide nach der Norm");
});

test("Ninkasis Regeneration erfüllt die Norm in Weltticks bis zur vollen Leiste", () => {
  const ninkasi = rohdaten.wesen.ninkasi;
  const norm = rohdaten.regeln.normierung.regeneration;
  const ticksBisVoll = (wertName, pegel) => Math.ceil((ninkasi.werte[wertName].grundwert * 100) / wertAufKurve(ninkasi.stoffwechsel.regeneration[wertName], pegel));
  assert.equal(ticksBisVoll("lp", 0), norm.lp.nuechtern);
  assert.equal(ticksBisVoll("lp", stelleDesHoechstwerts(ninkasi.stoffwechsel.regeneration.lp)), norm.lp.optimum);
  assert.equal(ticksBisVoll("lp", norm.pegelRausch), norm.lp.rausch);
  assert.equal(wertAufKurve(ninkasi.stoffwechsel.regeneration.mp, 0), 0, "nüchtern kommen keine MP zurück");
  assert.equal(ticksBisVoll("mp", stelleDesHoechstwerts(ninkasi.stoffwechsel.regeneration.mp)), norm.mp.optimum);
  assert.ok(stelleDesHoechstwerts(ninkasi.stoffwechsel.regeneration.mp) < stelleDesHoechstwerts(ninkasi.stoffwechsel.regeneration.lp), "das Optimum der MP liegt bei leichterem Pegel als das der LP");
});

test("Rausch und Psi: an jeder Schwelle der Strafen wachsen Schaden und Dauer der Psi, sonst nichts", () => {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  const beiPegel = (pegel, ziel, tags) => {
    ninkasi.werte.pegel.aktuell = pegel;
    return modifiziert(spiel, ninkasi, ziel, 1000, { tags });
  };
  const schwellen = ninkasi.stoffwechsel.rausch.modifikatoren.filter(({ ziel }) => ziel === "genauigkeit").map(({ wenn }) => wenn[0].wert);
  for (const ziel of ["schaden", "zustandsdauer_wirken"]) {
    const ohneRausch = beiPegel(0, ziel, ["psi"]);
    assert.equal(beiPegel(schwellen[0] - 1, ziel, ["psi"]), ohneRausch, "unter der ersten Schwelle kein Bonus");
    let vorher = ohneRausch;
    for (const schwelle of schwellen) {
      const wert = beiPegel(schwelle, ziel, ["psi"]);
      assert.ok(wert > vorher, `${ziel} wächst bei ${schwelle}`);
      vorher = wert;
    }
    for (const tags of [["nahkampf"], ["magie"]]) assert.equal(beiPegel(schwellen.at(-1), ziel, tags), beiPegel(0, ziel, tags), `${ziel} ${tags}: unberührt`);
  }
});

test("Rausch und Psi: auch der Rückschlag trifft Ninkasi härter", () => {
  const rueckschlag = (pegel) => {
    const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1), ninkasi = spielerin(spiel.zustand);
    Object.assign(ninkasi.stoffwechsel, { regeneration: {} });
    ninkasi.werte.pegel.aktuell = pegel;
    const mengen = [];
    hoererAnmelden(spiel, (meldung) => { if (meldung.art === "schaden") mengen.push(meldung.menge); });
    for (let i = 0; i < 10; i++) effektAnwenden(spiel, "psi_rueckschlag", { quelleId: ninkasi.id, urheberId: ninkasi.id, zielId: ninkasi.id, ursprung: ninkasi.position, zielfeld: ninkasi.position, ursache: "faehigkeit", kettentiefe: 0, tags: ["psi"] });
    return mengen.reduce((summe, menge) => summe + menge, 0);
  };
  assert.ok(rueckschlag(3200) > rueckschlag(0));
});
