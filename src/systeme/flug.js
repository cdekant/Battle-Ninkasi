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
// Durchschuss: wie viele Wesen ein Geschoss nach einem Treffer noch durchschlägt (Vorgabe 0). Solange davon übrig ist,
//   fliegt es nach einem Treffer über das Getroffene weiter wie nach einem Fehlschuss, und jeder Treffer verbraucht
//   einen; ein Fehlschuss verbraucht keinen. Ein großer Wert trifft so alles auf der Linie.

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

// Bahn des Weiterflugs: auf der verlängerten Linie vom Start durch das Zielfeld bis zur Reichweite, über die schon
// überflogenen Wesen hinweg (verfehlt oder durchschlagen); mit durchdringend alle Felder bis zur Reichweite (für die Vorschau)
function weiterflugbahn(spiel, start, zielfeld, reichweite, ueberflogen, durchdringend = false) {
  return flugbahn(spiel, start, zielfeld, { reichweite, ueberZielHinaus: true, durchdringend, ueberspringen: (wesen) => ueberflogen.has(wesen.id) });
}

// Wesen, die ein Geschoss mit diesem Durchschuss treffen kann: die ersten 1 + durchschuss der Linie bis zur
// Reichweite, in ihrer Reihenfolge (für die Vorschau)
export function erreichbareWesen(spiel, start, zielfeld, reichweite, durchschuss) {
  return weiterflugbahn(spiel, start, zielfeld, reichweite, new Set(), true).getroffene.slice(0, 1 + durchschuss);
}

// Felder hinter den ersten Wesen der Bahn (anzahl, Vorgabe 1), über die ein Fehlschuss weiterfliegen kann (für die
// Vorschau); leer ohne Wesen
export function weiterflugFelder(spiel, start, zielfeld, reichweite, bahn, ueberflogenIds = bahn.getroffene.slice(0, 1)) {
  if (!ueberflogenIds.length) return [];
  const weiter = weiterflugbahn(spiel, start, zielfeld, reichweite, new Set(ueberflogenIds), true);
  const letztes = spiel.zustand.entitaeten[ueberflogenIds[ueberflogenIds.length - 1]].position;
  const abHier = weiter.felder.findIndex((feld) => feld.x === letztes.x && feld.y === letztes.y);
  return weiter.felder.slice(abHier + 1);
}

// Lässt ein Geschoss fliegen: Trefferwurf auf das erste Wesen der Bahn, nach einem Fehlschuss auf das nächste dahinter,
// nach einem Treffer ebenso, solange Durchschuss übrig ist. flug: { start, zielfeld, reichweite, bahn, durchschuss? };
// trefferwurfAuf(zielId) würfelt und gibt das Ergebnis zurück ("treffer", "reagiert", "ausgewichen", "abgelenkt", "geblockt"). Gibt
// { bahn, getroffeneIds } zurück: die ganze geflogene Bahn und wer getroffen wurde, in der Reihenfolge der Treffer
export function geschossFliegen(spiel, akteur, flug, trefferwurfAuf) {
  const { start, zielfeld, reichweite } = flug;
  let durchschuss = flug.durchschuss ?? 0;
  let bahn = flug.bahn;
  melden(spiel, "geschoss", { quelle: bezugAuf(akteur), bahn: bahn.felder, aufschlag: { ...bahn.aufschlag } });
  const ueberflogen = new Set();
  const getroffeneIds = [];
  for (;;) {
    const zielId = bahn.getroffene.find((id) => !ueberflogen.has(id));
    if (zielId === undefined) return { bahn, getroffeneIds };
    if (trefferwurfAuf(zielId) === "treffer") {
      getroffeneIds.push(zielId);
      if (durchschuss <= 0) return { bahn, getroffeneIds };
      durchschuss--;
    }
    ueberflogen.add(zielId);
    const weiter = weiterflugbahn(spiel, start, zielfeld, reichweite, ueberflogen);
    const neueFelder = weiter.felder.slice(bahn.felder.length);
    if (!neueFelder.length) return { bahn, getroffeneIds };
    melden(spiel, "geschoss", { quelle: bezugAuf(akteur), bahn: neueFelder, aufschlag: { ...weiter.aufschlag } });
    bahn = weiter;
  }
}
