// Abschiedsschlag der Beschworenen (siehe docs/Wirkungen.md, Zustände; Beschwörung, göttlich, daten/skills.js): stirbt ein
// beschworenes Wesen oder läuft seine Zeit ab, greift es ein letztes Mal an.
//   Stärke:  Modifikator "abschiedsschlag" der Beschwörerin (Prozent des gewöhnlichen Schadens, Basis 0: kein Schlag)
//   Krit:    Modifikator "abschiedskrit" der Beschwörerin (Basis 0), darüber ist der Schlag sicher kritisch, wenn er trifft
//   Ziel:    wer es getötet hat, sonst der nächste Feind, bei Gleichstand die kleinere ID; nur lebende Feinde in
//            Reichweite seiner Angriffe, sonst fällt der Schlag aus
//   Anlass:  der Tod (Haken nach_tod, das Wesen steht noch auf seinem Feld) und der Ablauf eines Zustands mit dem Tag
//            BESCHWOERUNG (Haken zustand_endet, Grund "abgelaufen", vor dem Verschwinden); wird es ersetzt oder endet es
//            mit seiner Beschwörerin, schlägt es nicht zu
// Der Schlag ist ein gewöhnlicher Angriff ohne Zeitkosten (Baustein angreifen), zugerechnet der Beschwörerin. Meldung
// abschiedsschlag { wer, ziel } davor.

import { anmelden, holen } from "../kern/register.js";
import { alleEntitaeten, fraktionVon, istWesen } from "../kern/zustand.js";
import { modifiziert, lebenswertName } from "../kern/werte.js";
import { melden, bezugAuf } from "../kern/ereignisse.js";
import { abstand } from "../welt/karte.js";
import { definitionVon } from "./zustaende.js";
import { trifftZu } from "./zielauswahl.js";
import { angriffsgrund } from "./kampf.js";

const BESCHWOERUNG = "beschwoerung";

const lebt = (wesen) => (wesen.werte?.[lebenswertName(wesen)]?.aktuell ?? 0) > 0;

function zielDesAbschieds(spiel, wesen, moerderId) {
  const sicht = { id: wesen.id, fraktion: fraktionVon(wesen) ?? null };
  let naechstes = null;
  for (const kandidat of alleEntitaeten(spiel.zustand)) {
    if (!istWesen(kandidat) || !kandidat.position || kandidat.id === wesen.id || !lebt(kandidat)) continue;
    if (!trifftZu(spiel, "feinde", sicht, kandidat) || angriffsgrund(spiel, wesen, kandidat)) continue;
    if (kandidat.id === moerderId) return kandidat;
    if (!naechstes || abstand(wesen.position, kandidat.position) < abstand(wesen.position, naechstes.position)) naechstes = kandidat;
  }
  return naechstes;
}

function abschiedsschlag(spiel, wesen, moerderId, kettentiefe) {
  const beschwoererin = spiel.zustand.entitaeten[wesen?.beschworenVon];
  if (!beschwoererin || !wesen.position) return;
  const staerke = modifiziert(spiel, beschwoererin, "abschiedsschlag", 0);
  if (staerke <= 0) return;
  const ziel = zielDesAbschieds(spiel, wesen, moerderId);
  if (!ziel) return;
  melden(spiel, "abschiedsschlag", { wer: bezugAuf(wesen), ziel: bezugAuf(ziel) });
  // nur für diesen Schlag; danach verschwindet das Wesen
  const vorher = wesen.modifikatoren;
  wesen.modifikatoren = [...(vorher || []), { ziel: "schaden", art: "mal", betrag: staerke }];
  if (modifiziert(spiel, beschwoererin, "abschiedskrit", 0) > 0) wesen.modifikatoren.push({ ziel: "sichererKrit", art: "plus", betrag: 1 });
  holen("bausteine", "angreifen")(spiel, { quelleId: wesen.id, urheberId: beschwoererin.id, zielId: ziel.id, kettentiefe: kettentiefe + 1, tags: [] }, {});
  if (vorher) wesen.modifikatoren = vorher;
  else delete wesen.modifikatoren;
}

anmelden("haken", "nach_tod", (spiel, kontext) => abschiedsschlag(spiel, spiel.zustand.entitaeten[kontext.zielId], kontext.quelleId, kontext.kettentiefe ?? 0));

anmelden("haken", "zustand_endet", (spiel, kontext) => {
  if (kontext.grund !== "abgelaufen" || !definitionVon(spiel, kontext.zustand).tags?.includes(BESCHWOERUNG)) return;
  abschiedsschlag(spiel, spiel.zustand.entitaeten[kontext.zielId], null, kontext.kettentiefe ?? 0);
});
