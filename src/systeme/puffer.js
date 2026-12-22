// Puffer (siehe docs/Wirkungen.md, Zustände; Schild der Schule Segen und Fluch, datenproben/zustaende.js): ein Zustand mit
// fasst fängt Schaden ab, bis er leer ist, und endet dann mit dem Grund "verbraucht". Anders als eine Ersatzwirkung
// (systeme/ersatz.js), die ganze Treffer abfängt, zählt hier jeder Punkt; was nicht mehr hineinpasst, kommt durch.
// Am Haken vor_schaden nach Rüstung und Widerstand, vor Ersatzwirkungen und Bierbauch (RANG_PUFFER): nur echter Schaden
// leert ihn, und ein ganz gepufferter Treffer verbraucht nichts weiter. Den Marker unblockbar achtet er. Mehrere Puffer
// leeren sich in der Reihenfolge der Zustände. Die abgefangene Menge steht im Kontext als aufPuffer und geht mit der
// Meldung schaden ins Log.

import { anmelden } from "../kern/register.js";
import { RANG_PUFFER } from "../kern/hakenkatalog.js";
import { zustandBeenden } from "./zustaende.js";

anmelden("haken", "vor_schaden", (spiel, kontext) => {
  if (kontext.abgebrochen || kontext.menge <= 0 || (kontext.tags || []).includes("unblockbar")) return;
  const ziel = spiel.zustand.entitaeten[kontext.zielId];
  for (const instanz of [...(ziel?.zustaende || [])]) {
    if (instanz.puffer === undefined || kontext.menge <= 0) continue;
    const abgefangen = Math.min(instanz.puffer, kontext.menge);
    instanz.puffer -= abgefangen;
    kontext.menge -= abgefangen;
    kontext.aufPuffer = (kontext.aufPuffer ?? 0) + abgefangen;
    if (instanz.puffer <= 0) zustandBeenden(spiel, ziel, instanz, "verbraucht", kontext.kettentiefe ?? 0);
  }
}, { rang: RANG_PUFFER });
