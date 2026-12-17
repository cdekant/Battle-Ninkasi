// Letzter Stand (src/systeme/letzterstand.js): Rettung auf 1 LP, Schutz bis nach der nächsten eigenen Aktion
// (Zustandsfeld endetNachZug), Abklingzeit, Vorrang rettender Gegenstände; mit den echten Daten
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Ersatzwirkungen an
import { rohdaten, texteDe as texte } from "../src/inhalt.js";
import { datenLaden, neuesSpiel, befehlAusfuehren } from "../src/kern/spiel.js";
import { spielerin } from "../src/kern/zustand.js";
import { wertAendern } from "../src/kern/effekte.js";
import { vorgangAbschliessen } from "../src/kern/vorgang.js";
import { hatZustand, zustandSetzen } from "../src/systeme/zustaende.js";
import { schwellenVon, skillVon } from "../src/systeme/skills.js";
import { letzterStandBereit, letzterStandAbklingzeit } from "../src/systeme/letzterstand.js";
import { gegenstandTragen, meldungenMitschneiden } from "./hilfen.js";

function aufstellen(stufe = 1) {
  const spiel = neuesSpiel(datenLaden(rohdaten, { texte }), 1);
  const ninkasi = spielerin(spiel.zustand);
  if (stufe > 0) ninkasi.skills.letzter_stand = { lernpunkte: schwellenVon(spiel, skillVon(spiel, "letzter_stand"))[stufe - 1], rest: 0 };
  return { spiel, ninkasi };
}

const toedlich = (spiel, ninkasi) => {
  wertAendern(spiel, ninkasi, "lp", -10 * ninkasi.werte.lp.aktuell - 50);
  vorgangAbschliessen(spiel);
};
const zug = (spiel, ninkasi) => befehlAusfuehren(spiel, ninkasi, { art: "warten" });

test("Letzter Stand: ein tödlicher Treffer lässt Ninkasi mit 1 LP stehen, ohne Skill stirbt sie", () => {
  const ohne = aufstellen(0);
  toedlich(ohne.spiel, ohne.ninkasi);
  assert.equal(ohne.spiel.zustand.vorbei, true);

  const { spiel, ninkasi } = aufstellen();
  const meldungen = meldungenMitschneiden(spiel);
  toedlich(spiel, ninkasi);
  assert.equal(spiel.zustand.vorbei, false);
  assert.equal(ninkasi.werte.lp.aktuell, 1);
  assert.equal(hatZustand(ninkasi, "letzter_stand"), true);
  assert.equal(meldungen.find((meldung) => meldung.art === "ersatz_gewirkt").text, "log.letzter_stand");
  assert.equal(ninkasi.letzterStandBereitAb, spiel.zustand.zeit + letzterStandAbklingzeit(spiel, ninkasi));
});

test("Letzter Stand: bis nach ihrer nächsten Aktion fängt der Zustand jeden weiteren Tod ab, danach stirbt sie", () => {
  const { spiel, ninkasi } = aufstellen();
  toedlich(spiel, ninkasi);
  toedlich(spiel, ninkasi);
  toedlich(spiel, ninkasi);
  assert.equal(spiel.zustand.vorbei, false, "zweiter und dritter Gegner vor ihrem Zug");
  assert.equal(ninkasi.werte.lp.aktuell, 1);
  zug(spiel, ninkasi);
  assert.equal(hatZustand(ninkasi, "letzter_stand"), false, "nach ihrer Aktion endet der Schutz");
  assert.equal(letzterStandBereit(spiel, ninkasi), false, "die Abklingzeit läuft");
  toedlich(spiel, ninkasi);
  assert.equal(spiel.zustand.vorbei, true);
});

test("Letzter Stand: gesetzt während ihrer eigenen Aktion, hält der Schutz bis nach der nächsten", () => {
  const { spiel, ninkasi } = aufstellen();
  // die Rettung fällt in ihre Aktion (wie eine Falle unter dem eigenen Schritt): vor_befehl kam vor dem Setzen
  befehlAusfuehren(spiel, ninkasi, { art: "warten" });
  zustandSetzen(spiel, ninkasi, "letzter_stand");
  assert.equal(hatZustand(ninkasi, "letzter_stand"), true);
  zug(spiel, ninkasi);
  assert.equal(hatZustand(ninkasi, "letzter_stand"), false);
});

test("Letzter Stand: nach der Abklingzeit rettet er wieder", () => {
  const { spiel, ninkasi } = aufstellen();
  toedlich(spiel, ninkasi);
  zug(spiel, ninkasi);
  spiel.zustand.zeit = ninkasi.letzterStandBereitAb;
  assert.equal(letzterStandBereit(spiel, ninkasi), true);
  toedlich(spiel, ninkasi);
  assert.equal(spiel.zustand.vorbei, false);
  assert.equal(ninkasi.werte.lp.aktuell, 1);
});

test("Letzter Stand: ein rettender Gegenstand geht vor, der Letzte Stand bleibt bereit", () => {
  const { spiel, ninkasi } = aufstellen();
  spiel.daten.effekte.phoenix_test = { schritte: [{ baustein: "heilen", menge: 10 }] };
  gegenstandTragen(spiel, ninkasi, { typ: "phoenixbier_test", stapelbar: true, anzahl: 1, ersatz: [{ bei: "vor_tod", effekt: "phoenix_test", verbrauchen: true }] });
  ninkasi.werte.lp.aktuell = 1;
  wertAendern(spiel, ninkasi, "lp", -1);
  vorgangAbschliessen(spiel);
  assert.equal(ninkasi.werte.lp.aktuell, 10);
  assert.equal(hatZustand(ninkasi, "letzter_stand"), false);
  assert.equal(letzterStandBereit(spiel, ninkasi), true);
});
