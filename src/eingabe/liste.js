// Bedienung der Listen in Fenstern (siehe docs/Bedienung.md, Fenster): Pfeile hoch und runter bewegen die Markierung,
// links und rechts wechseln den Reiter, wo ein Fenster Reiter hat und die Pfeile dort nichts anderes tun; die
// vi-Tasten (k, j, h, l) gelten zusätzlich nur in Fenstern, deren Einträge nicht über Buchstaben gewählt werden.
// Die Leertaste wirkt auf die markierte Zeile wie ihr Buchstabe; Enter behält seine Bedeutung im Fenster und wirkt dort,
// wo es keine eigene hat, wie die Leertaste. Reine Tastenlogik ohne DOM.

export const BESTAETIGEN = ["Enter", "NumpadEnter"];
export const LEERTASTE = "Space";

const PFEILE = { ArrowUp: "hoch", ArrowDown: "runter", ArrowLeft: "links", ArrowRight: "rechts" };
const VI_TASTEN = { KeyK: "hoch", KeyJ: "runter", KeyH: "links", KeyL: "rechts" };

// "hoch", "runter", "links", "rechts" oder null; vi: auch k, j, h, l
export function richtungDerTaste(taste, { vi = false } = {}) {
  return PFEILE[taste.code] ?? (vi ? VI_TASTEN[taste.code] ?? null : null);
}

// Stelle nach einem Schritt hoch oder runter, rundum; ohne Markierung (null) beginnt runter oben und hoch unten;
// eine leere Liste hat keine Stelle (null)
export function stelleVerschieben(jetzt, anzahl, richtung) {
  if (!anzahl) return null;
  if (jetzt === null || jetzt === undefined || jetzt < 0 || jetzt >= anzahl) return richtung === "hoch" ? anzahl - 1 : 0;
  return richtung === "hoch" ? (jetzt + anzahl - 1) % anzahl : (jetzt + 1) % anzahl;
}
