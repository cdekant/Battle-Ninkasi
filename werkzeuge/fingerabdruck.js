// Fingerabdruck der Ebenen (siehe docs/Entwicklung.md, Bot und Werkzeuge): erzeugt für feste Startwerte die Ebenen der
// Tiefen 2, 3 und 0 und fasst Karte, abgelegte Ebenen und Entitäten in einem Hash zusammen; tests/ebenen.test.js
// vergleicht ihn mit festgehaltenen Werten.
// Aufruf: node werkzeuge/fingerabdruck.js [--ohne pfad]...
//   ohne --ohne die heutigen Fingerabdrücke; mit --ohne zusätzlich die Fingerabdrücke der Daten ohne diese Felder, um zu
//   prüfen, dass ein neues Feld (z.B. an Ninkasi) die Ebenen nur durch sein Dasein ändert: stimmen sie mit den Werten
//   im Test überein, dürfen die neuen festgehalten werden
//   pfad: Schlüssel mit Punkten in den Rohdaten (src/inhalt.js), in einer Liste ein Index oder der name eines Eintrags,
//   z.B. wesen.ninkasi.angriffe.tritt oder wesen.ninkasi.stoffwechsel.kampfgewinn.pegel

import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { rohdaten, texteDe as texte } from "../src/inhalt.js";
import { datenLaden, neuesSpiel } from "../src/kern/spiel.js";
import { ebeneWechseln } from "../src/systeme/ebenen.js";

export const STARTWERTE = [1, 2, 3, 42, 4711];

// Die Erinnerung der Karte ist Wissen Ninkasis und der Duft ihre Spur, beides nicht Teil der Erzeugung
const ohneErinnerung = (karte) => { const { erinnerung, erinnerteDinge, duft, ...rest } = karte; return rest; };

// Fingerabdruck eines Spiels nach dem Wechsel auf die Tiefen 2, 3 und 0
export function fingerabdruckVon(spiel) {
  for (const tiefe of [2, 3, 0]) ebeneWechseln(spiel, tiefe);
  const { ebene, abgelegteEbenen, entitaeten } = spiel.zustand;
  const abgelegt = Object.fromEntries(Object.entries(abgelegteEbenen).map(([tiefe, eintrag]) => [tiefe, { ...eintrag, ebene: ohneErinnerung(eintrag.ebene) }]));
  return createHash("sha256").update(JSON.stringify({ ebene: ohneErinnerung(ebene), abgelegt, entitaeten })).digest("hex").slice(0, 16);
}

// Fingerabdrücke je Startwert für geladene Daten: { 1: "…", 2: "…", … }
export function fingerabdruecke(daten) {
  return Object.fromEntries(STARTWERTE.map((startwert) => [startwert, fingerabdruckVon(neuesSpiel(daten, startwert))]));
}

// Kopie der Rohdaten ohne das Feld am Pfad; Fehler, wenn es den Pfad nicht gibt
export function ohneFeld(roh, pfad) {
  const kopie = structuredClone(roh);
  const teile = pfad.split(".");
  let behaelter = kopie;
  for (const [nummer, teil] of teile.entries()) {
    const stelle = Array.isArray(behaelter) ? stelleInListe(behaelter, teil) : (Object.hasOwn(behaelter ?? {}, teil) ? teil : undefined);
    if (stelle === undefined) throw new Error(`${pfad}: "${teil}" gibt es nicht`);
    if (nummer === teile.length - 1) {
      if (Array.isArray(behaelter)) behaelter.splice(stelle, 1);
      else delete behaelter[stelle];
    } else behaelter = behaelter[stelle];
  }
  return kopie;
}

function stelleInListe(liste, teil) {
  if (/^\d+$/.test(teil)) return Number(teil) < liste.length ? Number(teil) : undefined;
  const stelle = liste.findIndex((eintrag) => eintrag?.name === teil);
  return stelle >= 0 ? stelle : undefined;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const pfade = process.argv.slice(2).flatMap((argument, nummer, liste) => (liste[nummer - 1] === "--ohne" ? [argument] : []));
  const ausgeben = (titel, werte) => console.log(`${titel}\n${Object.entries(werte).map(([startwert, wert]) => `  ${startwert}: ${wert}`).join("\n")}`);
  ausgeben("heute:", fingerabdruecke(datenLaden(rohdaten, { texte })));
  if (pfade.length > 0) {
    const ohne = pfade.reduce((roh, pfad) => ohneFeld(roh, pfad), rohdaten);
    ausgeben(`ohne ${pfade.join(", ")}:`, fingerabdruecke(datenLaden(ohne, { texte })));
  }
}
