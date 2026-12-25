// Erinnerung der Karte (siehe docs/Welt.md, Sicht und Erinnerung): was Ninkasi über Felder weiß, die sie gerade nicht sieht.
// Daten an der Ebene:
//   erinnerung:     je Feld die Kennung des zuletzt gesehenen (oder kartierten) Geländes, null für unbekannt
//   erinnerteDinge: { feldindex: { oberflaeche?: art, gegenstaende?: [{ typ, text, anzahl }], fallen?: [{ typ, text }],
//                   gespuerteGegenstaende?: [{ art }], gespuerteMagie?: Anzahl } }
//                   nur Felder mit etwas darauf; gespürte Gegenstände schreibt das Gespür für Schätze
//                   (systeme/schatzgespuer.js), gespürte Magie das Gespür für Magie (systeme/magiegespuer.js), auch auf
//                   unbekannte Felder, Sehen ersetzt sie; gespeichert wird das Aussehen, nie eine ID, damit die Anzeige über die
//                   Erinnerung nicht den heutigen Zustand nachschlagen kann; Wesen, Gas und Feuer sind flüchtig und
//                   werden nicht erinnert
// erkundet (einmal wirklich gesehen, bringt die EP) bleibt davon getrennt: Kartieren setzt nur die Erinnerung, Vergessen
// löscht nur die Erinnerung; so bringt ein kartiertes Feld erst beim Sehen EP und ein vergessenes nicht noch einmal.
// Nachgeführt wird bei jeder Neuberechnung der Sicht (systeme/sicht.js) für die Felder, die bis dahin sichtbar waren,
// und für die jetzt sichtbaren: so hält die Erinnerung den letzten Stand fest, den Ninkasi gesehen hat.

import { entitaetenAuf, istWesen, istGesteuert } from "../kern/zustand.js";
import { bausteinAnmelden } from "../kern/bausteine.js";
import { modifiziert } from "../kern/werte.js";
import { wurfAuswahl, wurfGanzzahl } from "../kern/wurf.js";
import { feldVonIndex } from "../welt/schichten.js";
import { anzahlVon } from "./inventar.js";
import { istBekannt } from "./fallen.js";

// Legt die Erinnerung einer Ebene an, falls sie fehlt (neue Ebenen bekommen sie beim Anlegen)
function erinnerungVon(ebene) {
  if (!ebene.erinnerung) ebene.erinnerung = new Array(ebene.breite * ebene.hoehe).fill(null);
  if (!ebene.erinnerteDinge) ebene.erinnerteDinge = {};
  return ebene;
}

// Was gerade auf einem Feld liegt, als Aussehen; null, wenn nichts zu erinnern ist
function dingeAuf(spiel, ebene, index) {
  const { x, y } = feldVonIndex(ebene, index);
  const dinge = {};
  const oberflaeche = ebene.schichten?.oberflaeche?.[index];
  if (oberflaeche) dinge.oberflaeche = oberflaeche.art;
  for (const entitaet of entitaetenAuf(spiel.zustand, x, y)) {
    if (istWesen(entitaet)) continue;
    if (entitaet.falle) {
      if (istBekannt(entitaet)) (dinge.fallen ??= []).push({ typ: entitaet.typ, text: entitaet.text });
      continue;
    }
    (dinge.gegenstaende ??= []).push({ typ: entitaet.typ, text: entitaet.text, anzahl: anzahlVon(entitaet) });
  }
  return Object.keys(dinge).length ? dinge : null;
}

// Schreibt den heutigen Stand der Felder in die Erinnerung (Gelände und Dinge); feldIndizes: Indizes der aktuellen Ebene
export function erinnerungAuffrischen(spiel, feldIndizes) {
  const ebene = erinnerungVon(spiel.zustand.ebene);
  for (const index of feldIndizes) {
    const { x, y } = feldVonIndex(ebene, index);
    ebene.erinnerung[index] = ebene.felder[y][x];
    const dinge = dingeAuf(spiel, ebene, index);
    if (dinge) ebene.erinnerteDinge[index] = dinge;
    else delete ebene.erinnerteDinge[index];
  }
}

// Macht Felder bekannt, ohne dass Ninkasi sie sieht (Kartierung): das Gelände, mit mitDingen auch was darauf liegt;
// erkundet bleibt unberührt, die EP kommen erst beim Sehen
export function kartieren(spiel, feldIndizes, { mitDingen = false } = {}) {
  const ebene = erinnerungVon(spiel.zustand.ebene);
  for (const index of feldIndizes) {
    if (mitDingen) {
      erinnerungAuffrischen(spiel, [index]);
      continue;
    }
    const { x, y } = feldVonIndex(ebene, index);
    ebene.erinnerung[index] = ebene.felder[y][x];
  }
}

// Setzt, was auf einem Feld gespürt oder geortet ist, in der Erinnerung: feld "gespuerteGegenstaende" (Liste) oder
// "gespuerteMagie" (Anzahl), eintrag null entfernt es; ein Feld ohne alles fällt weg
export function gespuertesSetzen(ebene, index, feld, eintrag) {
  const dinge = ebene.erinnerteDinge[index];
  if (eintrag !== null) {
    ebene.erinnerteDinge[index] = { ...dinge, [feld]: eintrag };
    return;
  }
  if (!dinge?.[feld]) return;
  const { [feld]: _, ...rest } = dinge;
  if (Object.keys(rest).length) ebene.erinnerteDinge[index] = rest;
  else delete ebene.erinnerteDinge[index];
}

// Löscht die Erinnerung an Felder (Filmriss); erkundet bleibt, ein Wiedersehen bringt keine EP mehr. Gerade sichtbare
// Felder kommen mit der nächsten Neuberechnung der Sicht wieder in die Erinnerung.
export function vergessen(spiel, feldIndizes) {
  const ebene = erinnerungVon(spiel.zustand.ebene);
  for (const index of feldIndizes) {
    ebene.erinnerung[index] = null;
    delete ebene.erinnerteDinge[index];
  }
}

// Erinnerte Felder in zufälligen zusammenhängenden Brocken: je Brocken ein Startfeld, das zu bis zu groesse Feldern
// wächst, je Schritt an einer zufälligen Stelle seines Rands (organisch statt eckig); so lange, bis anzahl Felder
// gewählt sind oder keines mehr übrig ist. Nachbarn sind die vier geraden, gewählt wird nur unter den kandidaten.
function brockenWaehlen(spiel, ebene, kandidaten, anzahl, groesse) {
  if (anzahl >= kandidaten.length) return new Set(kandidaten);
  const gewaehlt = new Set();
  const frei = new Set(kandidaten);
  while (gewaehlt.size < anzahl && frei.size) {
    const rand = [wurfAuswahl(spiel, "erinnerung_brocken", [...frei])];
    let groesseDesBrockens = 0;
    while (rand.length && groesseDesBrockens < groesse && gewaehlt.size < anzahl) {
      const [index] = rand.splice(wurfGanzzahl(spiel, "erinnerung_wachsen", 0, rand.length - 1), 1);
      if (!frei.has(index)) continue;
      frei.delete(index);
      gewaehlt.add(index);
      groesseDesBrockens++;
      const { x, y } = feldVonIndex(ebene, index);
      if (x > 0) rand.push(index - 1);
      if (x < ebene.breite - 1) rand.push(index + 1);
      if (y > 0) rand.push(index - ebene.breite);
      if (y < ebene.hoehe - 1) rand.push(index + ebene.breite);
    }
  }
  return gewaehlt;
}

// Baustein vergessen { brocken? } auf das Ziel (Filmriss): ist es die gesteuerte Entität, vergisst sie die ganze Karte
// der Ebene bis auf die Felder, die sie gerade sieht; bei jedem anderen Ziel geschieht nichts, die Karte ist ihr Wissen.
// Der Modifikator filmriss.erinnerung (Prozent der erinnerten Felder, Vorgabe 0, bis 100; Standfestigkeit) lässt so
// viel in zufälligen Brocken von bis zu brocken Feldern (Vorgabe 25) stehen; bei 0 und 100 wird nicht gewürfelt.
bausteinAnmelden("vergessen", { brocken: "ganzzahl?" }, (spiel, kontext, parameter) => {
  const ziel = spiel.zustand.entitaeten[kontext.zielId];
  if (!istGesteuert(spiel.zustand, ziel)) return;
  const ebene = erinnerungVon(spiel.zustand.ebene);
  const sichtbar = new Set(spiel.zustand.sichtbareFelder || []);
  const erinnert = [];
  for (let index = 0; index < ebene.breite * ebene.hoehe; index++) {
    if (!sichtbar.has(index) && (ebene.erinnerung[index] !== null || ebene.erinnerteDinge[index])) erinnert.push(index);
  }
  const anteil = Math.min(100, Math.max(0, modifiziert(spiel, ziel, "filmriss.erinnerung", 0)));
  const anzahl = Math.floor((erinnert.length * anteil) / 100);
  const behalten = anzahl > 0 ? brockenWaehlen(spiel, ebene, erinnert, anzahl, Math.max(1, parameter.brocken ?? 25)) : new Set();
  vergessen(spiel, erinnert.filter((index) => !behalten.has(index)));
}, { brauchtZiel: true });

// Erinnerte Dinge auf einem Feld: { oberflaeche, gegenstaende, fallen, gespuerteGegenstaende, gespuerteMagie } (leere
// Listen, null und 0, wenn nichts)
export function erinnerteDingeAuf(ebene, index) {
  const dinge = ebene.erinnerteDinge?.[index];
  return {
    oberflaeche: dinge?.oberflaeche ?? null, gegenstaende: dinge?.gegenstaende ?? [], fallen: dinge?.fallen ?? [],
    gespuerteGegenstaende: dinge?.gespuerteGegenstaende ?? [], gespuerteMagie: dinge?.gespuerteMagie ?? 0,
  };
}
