// Bierbauch (siehe docs/Wesen.md, Stoffwechsel, Bierbauch; Spieldesign in docs/Skills.md, Bierbauch): ein Teil des
// Schadens senkt den Pegel statt der LP, z.B. das Set Bierbauch (daten/skills.js).
//   Anteil in Prozent über Modifikatoren auf schadenAufPegel (Basis 0, höchstens 100); bei einem Krit gilt davon nur
//   schadenAufPegelKrit Prozent (Basis 0, höchstens 100), ohne ihn fängt der Bierbauch Krits gar nicht ab.
//   Kosten je abgefangenem LP über Modifikatoren auf pegelJeSchaden (Basis regeln.kampf.pegelJeSchaden).
//   Abgefangen werden abgerundet Menge mal Anteil, höchstens so viele LP, wie der Pegel bezahlen kann; ein Rest unter
//   einem LP bleibt auf den LP. Umstände der Modifikatoren: Tags des Treffers und Schadensart, die Quelle als Gegenüber.
// Am Haken vor_schaden nach Widerstand und Ersatzwirkungen (RANG_BIERBAUCH), nur für Wesen mit dem Wert pegel;
// den Pegel senkt wertAendern (Meldungen pegel_sinkt), die abgefangene Menge steht im Kontext als aufPegel und geht
// mit der Meldung schaden ins Log.

import { anmelden } from "../kern/register.js";
import { RANG_BIERBAUCH } from "../kern/hakenkatalog.js";
import { modifiziert } from "../kern/werte.js";
import { wertAendern } from "../kern/effekte.js";

const zwischen0und100 = (wert) => Math.min(100, Math.max(0, wert));

// Anteil in Prozent, den der Bierbauch von diesem Treffer abfangen würde (Krits schon verrechnet); für Anzeige und Tests
export function bierbauchAnteil(spiel, wesen, umstaende = {}, kritisch = false) {
  const anteil = zwischen0und100(modifiziert(spiel, wesen, "schadenAufPegel", 0, umstaende));
  if (!kritisch || anteil === 0) return anteil;
  return (anteil * zwischen0und100(modifiziert(spiel, wesen, "schadenAufPegelKrit", 0, umstaende))) / 100;
}

export function pegelJeSchaden(spiel, wesen, umstaende = {}) {
  return Math.max(0, Math.round(modifiziert(spiel, wesen, "pegelJeSchaden", spiel.daten.regeln.kampf.pegelJeSchaden, umstaende)));
}

anmelden("haken", "vor_schaden", (spiel, kontext) => {
  if (kontext.abgebrochen || kontext.menge <= 0) return;
  const ziel = spiel.zustand.entitaeten[kontext.zielId];
  const pegel = ziel?.werte?.pegel?.aktuell ?? 0;
  if (pegel <= 0) return;
  const umstaende = { gegenueberId: kontext.quelleId ?? null, tags: kontext.schadensart ? [...(kontext.tags || []), kontext.schadensart] : kontext.tags || [] };
  const anteil = bierbauchAnteil(spiel, ziel, umstaende, Boolean(kontext.kritisch));
  if (anteil <= 0) return;
  const kosten = pegelJeSchaden(spiel, ziel, umstaende);
  let abgefangen = Math.floor((kontext.menge * anteil) / 100);
  if (kosten > 0) abgefangen = Math.min(abgefangen, Math.floor(pegel / kosten));
  if (abgefangen <= 0) return;
  if (kosten > 0) wertAendern(spiel, ziel, "pegel", -abgefangen * kosten);
  kontext.menge -= abgefangen;
  kontext.aufPegel = abgefangen;
}, { rang: RANG_BIERBAUCH });
