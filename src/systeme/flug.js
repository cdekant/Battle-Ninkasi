// Flug eines Geschosses mit Trefferwurf (siehe docs/Wesen.md, Fernkampf), gemeinsam für Schüsse (systeme/fernkampf.js)
// und Wurfwaffen (systeme/werfen.js): Abzug auf die Genauigkeit nach der Entfernung und Weiterflug nach einem Fehlschuss.
//
// Abzug nach Entfernung: bis frei Felder keiner, danach wächst er gleichmäßig, bis er am Rand der Grundreichweite amRand
//   beträgt, und darüber hinaus im selben Takt weiter (eine Reichweite aus Skills macht die Waffe nicht genauer):
//   Abzug = amRand x (Entfernung - frei) / max(1, Grundreichweite - frei), abgerundet
//   Wer weiter reicht, bleibt so länger genau. Vorgabe regeln.fernkampf.entfernung { frei, amRand }; die Waffe kann
//   beides in schuss.entfernung bzw. wurf.entfernung überschreiben (Schrotflinte: kurz und steil). Danach Modifikatoren
//   auf "entfernungsabzug" mit den Tags des Angriffs, nie unter 0. Entfernung im Maß der Reichweiten (welt/geometrie.js).
// Weiterflug: ein Geschoss, das sein Ziel verfehlt, fliegt auf der verlängerten Linie zum Zielfeld weiter, bis zur
//   Reichweite oder vor die Wand; das nächste Wesen darauf (auch ein Verbündetes) bekommt einen eigenen Trefferwurf mit
//   dem Abzug seiner Entfernung. Verfehlte Wesen fliegt es über. Jedes Stück der Bahn ist eine Meldung "geschoss".

import { modifiziert } from "../kern/werte.js";
import { melden, bezugAuf } from "../kern/ereignisse.js";
import { entfernung, flugbahn } from "../welt/geometrie.js";

// Abzug auf die Genauigkeit gegen dieses Ziel; flug: { grundreichweite, entfernung?: { frei?, amRand? }, tags }
export function entfernungsabzug(spiel, quelle, ziel, flug) {
  if (!quelle?.position || !ziel?.position) return 0;
  const vorgabe = spiel.daten.regeln.fernkampf.entfernung;
  const frei = flug.entfernung?.frei ?? vorgabe.frei;
  const amRand = flug.entfernung?.amRand ?? vorgabe.amRand;
  const ueberFrei = entfernung(quelle.position, ziel.position) - frei;
  if (ueberFrei <= 0 || amRand <= 0) return 0;
  const abzug = Math.floor((amRand * ueberFrei) / Math.max(1, flug.grundreichweite - frei));
  return Math.max(0, modifiziert(spiel, quelle, "entfernungsabzug", abzug, { gegenueberId: ziel.id, tags: flug.tags || [] }));
}

// Genauigkeit gegen dieses Ziel nach dem Abzug der Entfernung, nie unter 0
export function genauigkeitAufEntfernung(spiel, quelle, ziel, genauigkeit, flug) {
  return Math.max(0, genauigkeit - entfernungsabzug(spiel, quelle, ziel, flug));
}

// Bahn des Weiterflugs: auf der verlängerten Linie vom Start durch das Zielfeld bis zur Reichweite, über die verfehlten
// Wesen hinweg; mit durchdringend alle Felder bis zur Reichweite (für die Vorschau)
function weiterflugbahn(spiel, start, zielfeld, reichweite, verfehlt, durchdringend = false) {
  return flugbahn(spiel, start, zielfeld, { reichweite, ueberZielHinaus: true, durchdringend, ueberspringen: (wesen) => verfehlt.has(wesen.id) });
}

// Felder hinter dem ersten Wesen der Bahn, über die ein Fehlschuss weiterfliegen kann (für die Vorschau); leer ohne Wesen
export function weiterflugFelder(spiel, start, zielfeld, reichweite, bahn) {
  const erstesId = bahn.getroffene[0];
  if (erstesId === undefined) return [];
  const weiter = weiterflugbahn(spiel, start, zielfeld, reichweite, new Set([erstesId]), true);
  return weiter.felder.slice(bahn.felder.length);
}

// Lässt ein Geschoss fliegen: Trefferwurf auf das erste Wesen der Bahn, nach einem Fehlschuss auf das nächste dahinter.
// flug: { start, zielfeld, reichweite, bahn }; trefferwurfAuf(zielId) würfelt und gibt das Ergebnis zurück ("treffer",
// "ausgewichen", "geblockt"). Gibt { bahn, getroffenId } zurück: die ganze geflogene Bahn und wer getroffen wurde (null)
export function geschossFliegen(spiel, akteur, flug, trefferwurfAuf) {
  const { start, zielfeld, reichweite } = flug;
  let bahn = flug.bahn;
  melden(spiel, "geschoss", { quelle: bezugAuf(akteur), bahn: bahn.felder, aufschlag: { ...bahn.aufschlag } });
  const verfehlt = new Set();
  for (;;) {
    const zielId = bahn.getroffene.find((id) => !verfehlt.has(id));
    if (zielId === undefined) return { bahn, getroffenId: null };
    if (trefferwurfAuf(zielId) === "treffer") return { bahn, getroffenId: zielId };
    verfehlt.add(zielId);
    const weiter = weiterflugbahn(spiel, start, zielfeld, reichweite, verfehlt);
    const neueFelder = weiter.felder.slice(bahn.felder.length);
    if (!neueFelder.length) return { bahn, getroffenId: null };
    melden(spiel, "geschoss", { quelle: bezugAuf(akteur), bahn: neueFelder, aufschlag: { ...weiter.aufschlag } });
    bahn = weiter;
  }
}
