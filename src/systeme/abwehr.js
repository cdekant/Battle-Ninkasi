// Vorrat aus Widerstand (siehe docs/Wesen.md, Stoffwechsel, Vorrat aus Widerstand; Spieldesign in docs/Skills.md,
// Abwehr, Willenskraft und Magieabwehr): was der Widerstand vom Schaden abhält, füllt einen Vorrat, den Pegel (Set
// Abwehr, göttlich), die PP (Set Willenskraft, göttlich) oder die MP (Set Magieabwehr, göttlich, daten/skills.js).
//   Je Vorrat ein Modifikatorziel <vorrat>AusWiderstand mit dem Anteil in Prozent des abgewehrten Schadens (Basis 0,
//   höchstens 100) und eine Umrechnung je LP aus regeln.kampf (VORRAETE_AUS_WIDERSTAND); der Pegel rechnet wie der
//   Bierbauch, ohne dessen Modifikatoren.
//   Abgewehrt ist, was Widerstand und Immunität im Kontext als widerstanden hinterlassen; umgerechnet wird abgerundet.
//   Umstände der Modifikatoren: Tags des Treffers und Schadensart, die Quelle als Gegenüber.
// Am Haken vor_schaden gleich nach dem Widerstand (RANG_ABWEHR), je Vorrat nur für Wesen, die ihn haben; den Vorrat
// hebt wertAendern, die Menge steht im Kontext unter dem Namen des Modifikatorziels (pegelAusWiderstand,
// ppAusWiderstand, mpAusWiderstand).

import { anmelden } from "../kern/register.js";
import { RANG_ABWEHR } from "../kern/hakenkatalog.js";
import { modifiziert } from "../kern/werte.js";
import { wertAendern } from "../kern/effekte.js";

// je Vorrat: Name des Werts, Modifikatorziel des Anteils, Regelwert in regeln.kampf für die Menge je abgewehrtem LP
export const VORRAETE_AUS_WIDERSTAND = [
  { wertName: "pegel", ziel: "pegelAusWiderstand", jeLpRegel: "pegelJeSchaden" },
  { wertName: "pp", ziel: "ppAusWiderstand", jeLpRegel: "ppJeSchaden" },
  { wertName: "mp", ziel: "mpAusWiderstand", jeLpRegel: "mpJeSchaden" },
];

// Anteil in Prozent des abgewehrten Schadens, der den Vorrat wertName füllt; für Anzeige und Tests
export function anteilAusWiderstand(spiel, wesen, wertName, umstaende = {}) {
  const vorrat = VORRAETE_AUS_WIDERSTAND.find((eintrag) => eintrag.wertName === wertName);
  return Math.min(100, Math.max(0, modifiziert(spiel, wesen, vorrat.ziel, 0, umstaende)));
}

anmelden("haken", "vor_schaden", (spiel, kontext) => {
  const widerstanden = kontext.widerstanden ?? 0;
  if (widerstanden <= 0) return;
  const ziel = spiel.zustand.entitaeten[kontext.zielId];
  if (!ziel?.werte) return;
  const umstaende = { gegenueberId: kontext.quelleId ?? null, tags: kontext.schadensart ? [...(kontext.tags || []), kontext.schadensart] : kontext.tags || [] };
  for (const { wertName, ziel: modifikatorziel, jeLpRegel } of VORRAETE_AUS_WIDERSTAND) {
    if (!ziel.werte[wertName]) continue;
    const anteil = anteilAusWiderstand(spiel, ziel, wertName, umstaende);
    if (anteil <= 0) continue;
    const menge = Math.floor((widerstanden * anteil) / 100) * spiel.daten.regeln.kampf[jeLpRegel];
    if (menge <= 0) continue;
    kontext[modifikatorziel] = wertAendern(spiel, ziel, wertName, menge);
  }
}, { rang: RANG_ABWEHR });
