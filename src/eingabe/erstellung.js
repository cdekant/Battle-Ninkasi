// Charaktererstellung (siehe docs/Charakter.md, Charaktererstellung, und docs/Bedienung.md, Fenster):
// reine Tastenlogik ohne DOM. Fensterart "erstellung" im Fensterstapel (eingabe/fenster.js), Zustand
// { eigenschaften: { name: wert }, makel: [name], gewaehlt }: die Zeilen sind erst die Eigenschaften, dann die Makel aus
// daten.makel (systeme/makel.js); Pfeil hoch und runter wählen die Zeile, Pfeil links und rechts oder - und + ändern
// die Eigenschaft bzw. nehmen den Makel ab und an (ein Klick auf den Makel schaltet ihn um), A holt die ausgewogene
// Vorgabe der Eigenschaften aus den Daten zurück, Enter startet, sobald alle Punkte verteilt sind (ergebnis.start =
// { eigenschaften, makel }, Startoptionen für neuesSpiel). Esc tut nichts: ohne Ninkasi kein Lauf.
// Grenzen aus regeln.lernen (eigenschaftStart, eigenschaftPunkte, eigenschaftHoechstens), geprüft mit eigenschaftenPruefen.

import { eigenschaftenPruefen } from "../systeme/skills.js";
import { makelPruefen, makelPunkte } from "../systeme/makel.js";
import { buchstabeDerTaste } from "./inventar.js";
import { fensterartAnmelden } from "./fenster.js";

const TASTEN_BESTAETIGEN = ["Enter", "NumpadEnter"];
const TASTEN_MEHR = ["ArrowRight", "NumpadAdd"];
const TASTEN_WENIGER = ["ArrowLeft", "NumpadSubtract"];

export const namenDerEigenschaften = (daten) => Object.keys(daten.eigenschaften);
export const namenDerMakel = (daten) => Object.keys(daten.makel ?? {});
const anzahlZeilen = (daten) => namenDerEigenschaften(daten).length + namenDerMakel(daten).length;

// Die ausgewogene Vorgabe: die Eigenschaften Ninkasis aus den Daten
export function vorgabeEigenschaften(daten) {
  return { ...daten.wesen.ninkasi.eigenschaften };
}

// Punkte, die zu verteilen sind; einzige Stelle der Rechnung (Makel geben Punkte, später kosten Vorzüge welche,
// siehe docs/Charakter.md): regeln.lernen.eigenschaftPunkte und die Punkte der gewählten Makel
export function punkteZuVerteilen(daten, makel = []) {
  return daten.regeln.lernen.eigenschaftPunkte + makelPunkte(daten, makel);
}

// Noch zu verteilende Punkte
export function restpunkte(daten, eigenschaften, makel = []) {
  const { eigenschaftStart } = daten.regeln.lernen;
  const summe = namenDerEigenschaften(daten).reduce((zwischensumme, name) => zwischensumme + (eigenschaften[name] ?? 0), 0);
  return eigenschaftStart * namenDerEigenschaften(daten).length + punkteZuVerteilen(daten, makel) - summe;
}

// Werte für die Platzhalter im Hilfetext der Erstellung (hilfe.thema.erstellung): {start}, {punkte}, {hoechstens}
export function erstellungHilfewerte(daten) {
  const { eigenschaftStart, eigenschaftHoechstens } = daten.regeln.lernen;
  return { start: eigenschaftStart, punkte: punkteZuVerteilen(daten), hoechstens: eigenschaftHoechstens };
}

// Zustand beim Öffnen; gültige frühere Makel und eine dazu passende frühere Verteilung (aus dem Browser) werden
// übernommen, sonst keine Makel bzw. die Vorgabe (mit Makeln bleiben dann deren Punkte zu verteilen)
export function erstellungOeffnen(daten, frueher, frueherMakel = []) {
  const makel = frueherMakel && !makelPruefen(daten, frueherMakel) ? [...frueherMakel] : [];
  const gueltig = frueher && !eigenschaftenPruefen(daten, frueher, makelPunkte(daten, makel));
  return { eigenschaften: gueltig ? { ...frueher } : vorgabeEigenschaften(daten), makel, gewaehlt: 0 };
}

// Startoptionen für den Lauf hinter dem Fenster: die Wahl, wenn alle Punkte verteilt sind, sonst die Vorgabe ohne
// Makel; die Erzeugung der Ebene hängt von beidem nicht ab
export function erstellungVorschau(daten, zustand) {
  if (restpunkte(daten, zustand.eigenschaften, zustand.makel) === 0) return { eigenschaften: { ...zustand.eigenschaften }, makel: [...zustand.makel] };
  return { eigenschaften: vorgabeEigenschaften(daten), makel: [] };
}

// Nimmt einen Makel an (richtung > 0) oder ab; die Wahl bleibt in der Reihenfolge der Daten
function makelAendern(daten, zustand, name, richtung) {
  const ohne = zustand.makel.filter((gewaehlt) => gewaehlt !== name);
  const makel = richtung > 0 ? namenDerMakel(daten).filter((eintrag) => eintrag === name || ohne.includes(eintrag)) : ohne;
  return { zustand: { ...zustand, makel } };
}

function aendern(daten, zustand, richtung) {
  const { eigenschaftStart, eigenschaftHoechstens } = daten.regeln.lernen;
  const eigenschaften = namenDerEigenschaften(daten);
  if (zustand.gewaehlt >= eigenschaften.length) return makelAendern(daten, zustand, namenDerMakel(daten)[zustand.gewaehlt - eigenschaften.length], richtung);
  const name = eigenschaften[zustand.gewaehlt];
  const neu = zustand.eigenschaften[name] + richtung;
  if (neu < eigenschaftStart || neu > eigenschaftHoechstens || (richtung > 0 && restpunkte(daten, zustand.eigenschaften, zustand.makel) <= 0)) return { zustand };
  return { zustand: { ...zustand, eigenschaften: { ...zustand.eigenschaften, [name]: neu } } };
}

// Verarbeitet eine Taste; gibt { zustand, start?, grund? } zurück
export function erstellungTaste(zustand, taste, daten) {
  const anzahl = anzahlZeilen(daten);
  if (TASTEN_BESTAETIGEN.includes(taste.code)) {
    const zusatzpunkte = makelPunkte(daten, zustand.makel);
    if (restpunkte(daten, zustand.eigenschaften, zustand.makel) !== 0 || eigenschaftenPruefen(daten, zustand.eigenschaften, zusatzpunkte)) return { zustand, grund: "punkte_uebrig" };
    return { zustand: null, start: { eigenschaften: { ...zustand.eigenschaften }, makel: [...zustand.makel] } };
  }
  if (taste.code === "ArrowDown") return { zustand: { ...zustand, gewaehlt: (zustand.gewaehlt + 1) % anzahl } };
  if (taste.code === "ArrowUp") return { zustand: { ...zustand, gewaehlt: (zustand.gewaehlt + anzahl - 1) % anzahl } };
  if (TASTEN_MEHR.includes(taste.code) || taste.zeichen === "+") return aendern(daten, zustand, 1);
  if (TASTEN_WENIGER.includes(taste.code) || taste.zeichen === "-") return aendern(daten, zustand, -1);
  if (buchstabeDerTaste(taste.code, taste.zeichen) === "a") return { zustand: { ...zustand, eigenschaften: vorgabeEigenschaften(daten) } };
  return { zustand };
}

// Klick ({ stelle, aendern? }): wählt die Zeile, aendern -1 oder +1 ändert sie danach wie - und +; ein Klick auf einen
// Makel schaltet ihn um
export function erstellungKlick(zustand, ziel, daten) {
  const anzahlEigenschaften = namenDerEigenschaften(daten).length;
  if (!(ziel.stelle >= 0 && ziel.stelle < anzahlZeilen(daten))) return { zustand };
  const gewaehlt = { ...zustand, gewaehlt: ziel.stelle };
  if (ziel.stelle >= anzahlEigenschaften && !ziel.aendern) {
    const name = namenDerMakel(daten)[ziel.stelle - anzahlEigenschaften];
    return makelAendern(daten, gewaehlt, name, zustand.makel.includes(name) ? -1 : 1);
  }
  return ziel.aendern ? aendern(daten, gewaehlt, ziel.aendern > 0 ? 1 : -1) : { zustand: gewaehlt };
}

fensterartAnmelden("erstellung", {
  taste: (zustand, taste, { daten }) => erstellungTaste(zustand, taste, daten),
  klick: (zustand, ziel, { daten }) => erstellungKlick(zustand, ziel, daten),
});
