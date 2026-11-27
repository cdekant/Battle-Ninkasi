// Rezeptbuch (Taste q; siehe docs/Bedienung.md, Fenster): das Buch des Laufs außerhalb des Kessels, nur zum Lesen;
// reine Tastenlogik ohne DOM. Fensterart "rezeptbuch" im Fensterstapel (eingabe/fenster.js), Zustand { gewaehlt }:
//   gewaehlt: Stelle in rezepteImBuch (eingabe/brauen.js), gefundene vor den Hausrezepten
//   a bis z wählt, Pfeil hoch und runter wählen, Esc schließt; ein Klick auf eine Zeile wählt sie.
// Den Inhalt zeichnet anzeige/braufenster.js.

import { rezepteImBuch } from "./brauen.js";
import { BUCHSTABEN, buchstabeDerTaste } from "./inventar.js";
import { fensterartAnmelden } from "./fenster.js";

export function rezeptbuchOeffnen() {
  return { gewaehlt: 0 };
}

const gewaehltBei = (spiel, stelle) => ({ gewaehlt: Math.max(0, Math.min(rezepteImBuch(spiel).length - 1, stelle)) });

// Verarbeitet eine Taste; gibt { zustand } zurück, null schließt
export function rezeptbuchTaste(zustand, taste, spiel) {
  if (taste.code === "Escape") return { zustand: null };
  if (taste.code === "ArrowDown") return { zustand: gewaehltBei(spiel, zustand.gewaehlt + 1) };
  if (taste.code === "ArrowUp") return { zustand: gewaehltBei(spiel, zustand.gewaehlt - 1) };
  const buchstabe = buchstabeDerTaste(taste.code, taste.zeichen);
  const stelle = buchstabe ? BUCHSTABEN.indexOf(buchstabe) : -1;
  return { zustand: stelle >= 0 && stelle < rezepteImBuch(spiel).length ? { gewaehlt: stelle } : zustand };
}

fensterartAnmelden("rezeptbuch", {
  taste: (zustand, taste, { spiel }) => rezeptbuchTaste(zustand, taste, spiel),
  klick: (zustand, ziel, { spiel }) => ({ zustand: ziel.stelle >= 0 && ziel.stelle < rezepteImBuch(spiel).length ? { gewaehlt: ziel.stelle } : zustand }),
});
