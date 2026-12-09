// Zuvorkommen (src/systeme/zuvorkommen.js): tritt ein Feind in die Reichweite eines Profils, sticht die Trägerin mit der
// Chance aus Modifikatoren auf zuvorkommen sofort zu; dazu herkunft am Haken betritt_feld (src/systeme/bewegung.js)
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { miniSpiel, wesen, spielerinSetzen, allesSichtbar, meldungenMitschneiden, hakenFuerTest } from "./hilfen.js";
import { versetzen, plaetzeTauschen } from "../src/systeme/bewegung.js";
import { zustandSetzen } from "../src/systeme/zustaende.js";
import { vorgangAbschliessen } from "../src/kern/vorgang.js";

const KARTE = [
  "##########",
  "#........#",
  "#........#",
  "##########",
];

const EFFEKTE = { stoss: { schritte: [{ baustein: "schaden", art: "stich", menge: 10 }] } };
const ZUSTAENDE = { gelaehmt: { text: "zustand.betaeubt", tags: ["wehrlos"] } };
const SPEER = { name: "speer", genauigkeit: 100, effekt: "stoss", reichweite: 2, tags: ["stange", "verfehlt_nie"] };
const FAUST = { name: "faust", genauigkeit: 100, effekt: "stoss", tags: ["waffenlos", "verfehlt_nie"] };
const zuvorkommenMit = (betrag) => [{ ziel: "zuvorkommen", tag: "stange", art: "plus", betrag }];

function aufstellen({ angriffe = [SPEER], modifikatoren = zuvorkommenMit(100), feindFraktion = "feinde" } = {}) {
  const spiel = miniSpiel(KARTE, { effekte: EFFEKTE, zustaende: ZUSTAENDE });
  const ninkasi = spielerinSetzen(spiel, 1, 1);
  ninkasi.angriffe = angriffe;
  ninkasi.modifikatoren = modifikatoren;
  allesSichtbar(spiel);
  const feind = wesen(spiel, 5, 1, feindFraktion, 100);
  return { spiel, ninkasi, feind };
}

const lp = (wesen) => wesen.werte.lp.aktuell;
const schreiten = (spiel, wesen, x, y) => { versetzen(spiel, wesen, { x, y }, "schritt"); vorgangAbschliessen(spiel); };

test("Tritt ein Feind in die Reichweite, sticht sie sofort zu; bleibt er darin, nicht noch einmal", () => {
  const { spiel, feind } = aufstellen();
  const meldungen = meldungenMitschneiden(spiel);
  schreiten(spiel, feind, 4, 1);
  assert.equal(lp(feind), 100, "drei Felder weit ist außer Reichweite");
  schreiten(spiel, feind, 3, 1);
  assert.equal(lp(feind), 90, "auf zwei Felder kommt sie ihm zuvor");
  assert.ok(meldungen.some((meldung) => meldung.art === "zuvorgekommen"));
  schreiten(spiel, feind, 2, 1);
  assert.equal(lp(feind), 90, "von zwei auf eins war er schon in Reichweite");
  schreiten(spiel, feind, 2, 2);
  assert.equal(lp(feind), 90, "daneben bleibt daneben");
});

test("Ohne Chance, mit einem Profil ohne den Tag, gegen Verbündete oder wehrlos kommt sie nicht zuvor", () => {
  const ohne = aufstellen({ modifikatoren: [] });
  schreiten(ohne.spiel, ohne.feind, 3, 1);
  assert.equal(lp(ohne.feind), 100, "ohne Modifikator");
  const faust = aufstellen({ angriffe: [FAUST] });
  schreiten(faust.spiel, faust.feind, 2, 1);
  assert.equal(lp(faust.feind), 100, "die Faust trägt den Tag stange nicht");
  const freund = aufstellen({ feindFraktion: "ninkasi" });
  schreiten(freund.spiel, freund.feind, 3, 1);
  assert.equal(lp(freund.feind), 100, "Verbündete sind kein Ziel");
  const wehrlos = aufstellen();
  zustandSetzen(wehrlos.spiel, wehrlos.ninkasi, "gelaehmt", { dauer: 1000 });
  schreiten(wehrlos.spiel, wehrlos.feind, 3, 1);
  assert.equal(lp(wehrlos.feind), 100, "wehrlos sticht sie nicht");
});

test("Die Chance kommt aus den Modifikatoren: 20 trifft rund jedes fünfte Mal", () => {
  let gestochen = 0;
  for (let startwert = 1; startwert <= 500; startwert++) {
    const spiel = miniSpiel(KARTE, { effekte: EFFEKTE, startwert });
    const ninkasi = spielerinSetzen(spiel, 1, 1);
    ninkasi.angriffe = [SPEER];
    ninkasi.modifikatoren = zuvorkommenMit(20);
    allesSichtbar(spiel);
    const feind = wesen(spiel, 4, 1, "feinde", 100);
    schreiten(spiel, feind, 3, 1);
    if (lp(feind) < 100) gestochen += 1;
  }
  assert.ok(gestochen > 70 && gestochen < 130, `gemessen ${gestochen} von 500`);
});

test("betritt_feld nennt die herkunft, auch beim Platztausch", (t) => {
  const { spiel, ninkasi, feind } = aufstellen({ modifikatoren: [] });
  const gesehen = [];
  hakenFuerTest(t, "betritt_feld", (spielHier, kontext) => gesehen.push([kontext.zielId, kontext.herkunft]));
  versetzen(spiel, feind, { x: 4, y: 1 }, "schritt");
  const freund = wesen(spiel, 1, 2, "ninkasi", 100);
  plaetzeTauschen(spiel, ninkasi, freund);
  assert.deepEqual(gesehen, [[feind.id, { x: 5, y: 1 }], [ninkasi.id, { x: 1, y: 1 }], [freund.id, { x: 1, y: 2 }]]);
});
