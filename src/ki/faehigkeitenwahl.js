// Handlung "faehigkeit" der KI (siehe docs/Wesen.md, KI; Wahl und Eintrag in ki/handlungen.js): der Befehl, mit dem ein
// Wesen eine Fähigkeit gegen ein Ziel einsetzt, oder null. Abstand, wenn und chance prüft die Wahl; hier zählt, ob die
// Fähigkeit zum Ziel passt, benutzbar ist (faehigkeitPruefen) und keine Verbündeten trifft.
//   Ziel: die Zielart selbst passt nur zum Wesen selbst; trifft die Zielart "verbuendete", passt jedes verbündete Wesen
//   (auch das Wesen selbst); sonst nur die Beute.
//   Verbündete: zählt ein betroffenes Wesen außer der Wirkenden selbst als verbündet, unterbleibt die Fähigkeit,
//   außer die Zielart trifft ausdrücklich "verbuendete"; ueberVerbuendete an der Zielart lässt Geschosse darüber fliegen.
// Zielangabe nach Zielart: wesen und geschoss das Ziel ({ id }), feld dessen Feld (angekündigte Angriffe zielen so
// auf das Feld beim Beginn), selbst keine, richtung zum Ziel, nur wenn es daneben steht. Mit dem Zweck absetzen (Blinzeln
// als Flucht) ist ein Feld das am weitesten vom nächsten sichtbaren Feind entfernte in Reichweite, bei Gleichstand das
// erste von oben links; ohne ein besseres als das eigene kein Befehl.

import { fraktionVon, istWesen } from "../kern/zustand.js";
import { abstand, betretbar } from "../welt/karte.js";
import { kreis, wesenAufFeld } from "../welt/geometrie.js";
import { kandidatenInSicht, sieht } from "../systeme/sicht.js";
import { faehigkeitFuer, faehigkeitPruefen, zielartVon } from "../systeme/faehigkeiten.js";
import { zielAufloesen, trifftZu } from "../systeme/zielauswahl.js";

const sichtVon = (wesen) => ({ id: wesen.id, fraktion: fraktionVon(wesen) ?? null });

function zielPasst(spiel, wesen, zielart, ziel, beute) {
  if (zielart?.art === "selbst") return ziel.id === wesen.id;
  if (zielart?.trifft === "verbuendete") return trifftZu(spiel, "verbuendete", sichtVon(wesen), ziel);
  return ziel.id === beute.id;
}

function zielangabeFuer(wesen, zielart, ziel) {
  switch (zielart?.art) {
    case "wesen":
    case "geschoss":
      return { id: ziel.id };
    case "feld":
      return { x: ziel.position.x, y: ziel.position.y };
    case "richtung":
      return abstand(wesen.position, ziel.position) === 1 ? { dx: ziel.position.x - wesen.position.x, dy: ziel.position.y - wesen.position.y } : null;
    default:
      return undefined;
  }
}

function trifftVerbuendete(spiel, wesen, zielart, zielangabe) {
  if (!zielart || zielart.trifft === "verbuendete") return false;
  const aufloesung = zielAufloesen(spiel, wesen, zielart, zielangabe);
  if (!aufloesung.ok) return false;
  const sicht = sichtVon(wesen);
  return aufloesung.betroffene.some((id) => id !== wesen.id && trifftZu(spiel, "verbuendete", sicht, spiel.zustand.entitaeten[id]));
}

function absetzfeld(spiel, wesen, zielart) {
  const sicht = sichtVon(wesen);
  const feinde = kandidatenInSicht(spiel, wesen).filter((kandidat) => kandidat.id !== wesen.id && kandidat.position && istWesen(kandidat)
    && trifftZu(spiel, "feinde", sicht, kandidat) && sieht(spiel, wesen, kandidat));
  if (!feinde.length) return null;
  const entfernung = (feld) => Math.min(...feinde.map((feind) => abstand(feld, feind.position)));
  let bestes = null, weiteste = entfernung(wesen.position);
  for (const feld of kreis(wesen.position, zielart.reichweite)) {
    if (entfernung(feld) <= weiteste || !zielAufloesen(spiel, wesen, zielart, feld).ok) continue;
    if (!betretbar(spiel, wesen, feld) || wesenAufFeld(spiel, feld).length) continue;
    bestes = feld;
    weiteste = entfernung(feld);
  }
  return bestes;
}

// Befehl für die Fähigkeit name gegen das Ziel oder null; beute: die Beute des Wesens (Vorgabe das Ziel); zweck: wozu
// (regeln.ki.zwecke), nur absetzen ändert die Zielangabe
export function faehigkeitsbefehl(spiel, wesen, name, ziel, beute = ziel, zweck = null) {
  const definition = faehigkeitFuer(spiel, wesen, name);
  if (!definition) return null;
  const zielart = zielartVon(spiel, wesen, definition);
  if (!zielPasst(spiel, wesen, zielart, ziel, beute)) return null;
  const zielangabe = zweck === "absetzen" && zielart?.art === "feld" ? absetzfeld(spiel, wesen, zielart) : zielangabeFuer(wesen, zielart, ziel);
  if (zielangabe === null) return null;
  if (faehigkeitPruefen(spiel, wesen, name, zielangabe)) return null;
  if (trifftVerbuendete(spiel, wesen, zielart, zielangabe)) return null;
  const befehl = { art: "faehigkeit", faehigkeit: name };
  if (zielangabe !== undefined) befehl.ziel = zielangabe;
  return befehl;
}
