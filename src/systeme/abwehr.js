// Pegel aus Widerstand (siehe docs/Wesen.md, Stoffwechsel, Pegel aus Widerstand; Spieldesign in docs/Skills.md,
// Abwehr): was der Widerstand vom Schaden abhält, hebt den Pegel, z.B. das Set Abwehr (göttlich, daten/skills.js).
//   Anteil in Prozent des abgewehrten Schadens über Modifikatoren auf pegelAusWiderstand (Basis 0, höchstens 100),
//   je LP zu regeln.kampf.pegelJeSchaden (dieselbe Umrechnung wie der Bierbauch, ohne dessen Modifikatoren).
//   Abgewehrt ist, was Widerstand und Immunität im Kontext als widerstanden hinterlassen; umgerechnet wird abgerundet.
//   Umstände der Modifikatoren: Tags des Treffers und Schadensart, die Quelle als Gegenüber.
// Am Haken vor_schaden gleich nach dem Widerstand (RANG_ABWEHR), nur für Wesen mit dem Wert pegel; den Pegel hebt
// wertAendern (Meldungen pegel_steigt), die Menge steht im Kontext als pegelAusWiderstand.

import { anmelden } from "../kern/register.js";
import { RANG_ABWEHR } from "../kern/hakenkatalog.js";
import { modifiziert } from "../kern/werte.js";
import { wertAendern } from "../kern/effekte.js";

// Anteil in Prozent des abgewehrten Schadens, der den Pegel hebt; für Anzeige und Tests
export function pegelAusWiderstandAnteil(spiel, wesen, umstaende = {}) {
  return Math.min(100, Math.max(0, modifiziert(spiel, wesen, "pegelAusWiderstand", 0, umstaende)));
}

anmelden("haken", "vor_schaden", (spiel, kontext) => {
  const widerstanden = kontext.widerstanden ?? 0;
  if (widerstanden <= 0) return;
  const ziel = spiel.zustand.entitaeten[kontext.zielId];
  if (!ziel?.werte?.pegel) return;
  const umstaende = { gegenueberId: kontext.quelleId ?? null, tags: kontext.schadensart ? [...(kontext.tags || []), kontext.schadensart] : kontext.tags || [] };
  const anteil = pegelAusWiderstandAnteil(spiel, ziel, umstaende);
  if (anteil <= 0) return;
  const pegel = Math.floor((widerstanden * anteil) / 100) * spiel.daten.regeln.kampf.pegelJeSchaden;
  if (pegel <= 0) return;
  kontext.pegelAusWiderstand = wertAendern(spiel, ziel, "pegel", pegel);
}, { rang: RANG_ABWEHR });
