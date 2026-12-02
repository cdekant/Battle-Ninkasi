// Charaktererstellung (siehe docs/Charakter.md, Charaktererstellung, und docs/Bedienung.md, Fenster):
// reine Tastenlogik ohne DOM. Fensterart "erstellung" im Fensterstapel (eingabe/fenster.js), Zustand
// { eigenschaften: { name: wert }, eigenheiten: [name], gewaehlt }: die Zeilen sind erst die Eigenschaften, dann die
// Eigenheiten (Makel und Vorzüge) aus daten.eigenheiten (systeme/eigenheiten.js); Pfeil hoch und runter wählen die Zeile, Pfeil links und rechts oder - und + ändern
// die Eigenschaft bzw. nehmen die Eigenheit ab und an (ein Klick auf sie schaltet sie um; ein Vorzug nur, wenn seine
// Punkte noch frei sind, sonst Grund zu_wenig_punkte), A holt die ausgewogene
// Vorgabe der Eigenschaften aus den Daten zurück, Enter startet, sobald alle Punkte verteilt sind (ergebnis.start =
// { eigenschaften, eigenheiten }, Startoptionen für neuesSpiel). Esc tut nichts: ohne Ninkasi kein Lauf.
// Grenzen aus regeln.lernen (eigenschaftStart, eigenschaftPunkte, eigenschaftHoechstens), geprüft mit eigenschaftenPruefen.

import { eigenschaftenPruefen } from "../systeme/skills.js";
import { eigenheitenPruefen, eigenheitenPunkte } from "../systeme/eigenheiten.js";
import { buchstabeDerTaste } from "./inventar.js";
import { fensterartAnmelden } from "./fenster.js";

const TASTEN_BESTAETIGEN = ["Enter", "NumpadEnter"];
const TASTEN_MEHR = ["ArrowRight", "NumpadAdd"];
const TASTEN_WENIGER = ["ArrowLeft", "NumpadSubtract"];

export const namenDerEigenschaften = (daten) => Object.keys(daten.eigenschaften);
export const namenDerEigenheiten = (daten) => Object.keys(daten.eigenheiten ?? {});
const anzahlZeilen = (daten) => namenDerEigenschaften(daten).length + namenDerEigenheiten(daten).length;

// Die ausgewogene Vorgabe: die Eigenschaften Ninkasis aus den Daten
export function vorgabeEigenschaften(daten) {
  return { ...daten.wesen.ninkasi.eigenschaften };
}

// Punkte, die zu verteilen sind; einzige Stelle der Rechnung (Makel geben Punkte, Vorzüge kosten welche, siehe
// docs/Charakter.md): regeln.lernen.eigenschaftPunkte und die Punkte der gewählten Eigenheiten
export function punkteZuVerteilen(daten, eigenheiten = []) {
  return daten.regeln.lernen.eigenschaftPunkte + eigenheitenPunkte(daten, eigenheiten);
}

// Noch zu verteilende Punkte
export function restpunkte(daten, eigenschaften, eigenheiten = []) {
  const { eigenschaftStart } = daten.regeln.lernen;
  const summe = namenDerEigenschaften(daten).reduce((zwischensumme, name) => zwischensumme + (eigenschaften[name] ?? 0), 0);
  return eigenschaftStart * namenDerEigenschaften(daten).length + punkteZuVerteilen(daten, eigenheiten) - summe;
}

// Werte für die Platzhalter im Hilfetext der Erstellung (hilfe.thema.erstellung): {start}, {punkte}, {hoechstens}
export function erstellungHilfewerte(daten) {
  const { eigenschaftStart, eigenschaftHoechstens } = daten.regeln.lernen;
  return { start: eigenschaftStart, punkte: punkteZuVerteilen(daten), hoechstens: eigenschaftHoechstens };
}

// Zustand beim Öffnen; gültige frühere Eigenheiten und eine dazu passende frühere Verteilung (aus dem Browser) werden
// übernommen; passt die Verteilung nicht, beginnt die Wahl mit der Vorgabe und ohne Eigenheiten (ein Vorzug ließe
// sonst ein Minus an Punkten)
export function erstellungOeffnen(daten, frueher, fruehereEigenheiten = []) {
  const eigenheiten = fruehereEigenheiten && !eigenheitenPruefen(daten, fruehereEigenheiten) ? [...fruehereEigenheiten] : [];
  const gueltig = frueher && !eigenschaftenPruefen(daten, frueher, eigenheitenPunkte(daten, eigenheiten));
  return gueltig ? { eigenschaften: { ...frueher }, eigenheiten, gewaehlt: 0 } : { eigenschaften: vorgabeEigenschaften(daten), eigenheiten: [], gewaehlt: 0 };
}

// Startoptionen für den Lauf hinter dem Fenster: die Wahl, wenn alle Punkte verteilt sind, sonst die Vorgabe ohne
// Eigenheiten; die Erzeugung der Ebene hängt von beidem nicht ab
export function erstellungVorschau(daten, zustand) {
  if (restpunkte(daten, zustand.eigenschaften, zustand.eigenheiten) === 0) return { eigenschaften: { ...zustand.eigenschaften }, eigenheiten: [...zustand.eigenheiten] };
  return { eigenschaften: vorgabeEigenschaften(daten), eigenheiten: [] };
}

// Nimmt eine Eigenheit an (richtung > 0) oder ab; die Wahl bleibt in der Reihenfolge der Daten. Ändert sich der Rest
// dabei ins Minus (einen Vorzug annehmen, einen Makel abnehmen), müssen die Punkte vorher aus den Eigenschaften frei sein
function eigenheitAendern(daten, zustand, name, richtung) {
  const gewaehlt = zustand.eigenheiten.includes(name);
  if ((richtung > 0) === gewaehlt) return { zustand };
  const aenderung = (richtung > 0 ? 1 : -1) * daten.eigenheiten[name].punkte;
  if (aenderung < 0 && restpunkte(daten, zustand.eigenschaften, zustand.eigenheiten) + aenderung < 0) return { zustand, grund: "zu_wenig_punkte" };
  const ohne = zustand.eigenheiten.filter((eintrag) => eintrag !== name);
  const eigenheiten = richtung > 0 ? namenDerEigenheiten(daten).filter((eintrag) => eintrag === name || ohne.includes(eintrag)) : ohne;
  return { zustand: { ...zustand, eigenheiten } };
}

function aendern(daten, zustand, richtung) {
  const { eigenschaftStart, eigenschaftHoechstens } = daten.regeln.lernen;
  const eigenschaften = namenDerEigenschaften(daten);
  if (zustand.gewaehlt >= eigenschaften.length) return eigenheitAendern(daten, zustand, namenDerEigenheiten(daten)[zustand.gewaehlt - eigenschaften.length], richtung);
  const name = eigenschaften[zustand.gewaehlt];
  const neu = zustand.eigenschaften[name] + richtung;
  if (neu < eigenschaftStart || neu > eigenschaftHoechstens || (richtung > 0 && restpunkte(daten, zustand.eigenschaften, zustand.eigenheiten) <= 0)) return { zustand };
  return { zustand: { ...zustand, eigenschaften: { ...zustand.eigenschaften, [name]: neu } } };
}

// Verarbeitet eine Taste; gibt { zustand, start?, grund? } zurück
export function erstellungTaste(zustand, taste, daten) {
  const anzahl = anzahlZeilen(daten);
  if (TASTEN_BESTAETIGEN.includes(taste.code)) {
    const zusatzpunkte = eigenheitenPunkte(daten, zustand.eigenheiten);
    if (restpunkte(daten, zustand.eigenschaften, zustand.eigenheiten) !== 0 || eigenschaftenPruefen(daten, zustand.eigenschaften, zusatzpunkte)) return { zustand, grund: "punkte_uebrig" };
    return { zustand: null, start: { eigenschaften: { ...zustand.eigenschaften }, eigenheiten: [...zustand.eigenheiten] } };
  }
  if (taste.code === "ArrowDown") return { zustand: { ...zustand, gewaehlt: (zustand.gewaehlt + 1) % anzahl } };
  if (taste.code === "ArrowUp") return { zustand: { ...zustand, gewaehlt: (zustand.gewaehlt + anzahl - 1) % anzahl } };
  if (TASTEN_MEHR.includes(taste.code) || taste.zeichen === "+") return aendern(daten, zustand, 1);
  if (TASTEN_WENIGER.includes(taste.code) || taste.zeichen === "-") return aendern(daten, zustand, -1);
  if (buchstabeDerTaste(taste.code, taste.zeichen) === "a") return { zustand: { ...zustand, eigenschaften: vorgabeEigenschaften(daten) } };
  return { zustand };
}

// Klick ({ stelle, aendern? }): wählt die Zeile, aendern -1 oder +1 ändert sie danach wie - und +; ein Klick auf einen
// Eigenheit schaltet sie um
export function erstellungKlick(zustand, ziel, daten) {
  const anzahlEigenschaften = namenDerEigenschaften(daten).length;
  if (!(ziel.stelle >= 0 && ziel.stelle < anzahlZeilen(daten))) return { zustand };
  const gewaehlt = { ...zustand, gewaehlt: ziel.stelle };
  if (ziel.stelle >= anzahlEigenschaften && !ziel.aendern) {
    const name = namenDerEigenheiten(daten)[ziel.stelle - anzahlEigenschaften];
    return eigenheitAendern(daten, gewaehlt, name, zustand.eigenheiten.includes(name) ? -1 : 1);
  }
  return ziel.aendern ? aendern(daten, gewaehlt, ziel.aendern > 0 ? 1 : -1) : { zustand: gewaehlt };
}

fensterartAnmelden("erstellung", {
  taste: (zustand, taste, { daten }) => erstellungTaste(zustand, taste, daten),
  klick: (zustand, ziel, { daten }) => erstellungKlick(zustand, ziel, daten),
});
