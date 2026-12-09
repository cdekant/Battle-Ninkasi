// Übersetzt Tastendrücke über Belegung und Aktionskatalog (eingabe/aktionskatalog.js) in Aktionen und Befehle.
// Liest den Zustand nur, um Befehle zu vervollständigen (z.B. welches Getränk).

import { gesteuerteEntitaet } from "../kern/zustand.js";
import { erstesGetraenk } from "../systeme/inventar.js";
import { groessteReichweite, angriffsgrund } from "../systeme/kampf.js";
import { istSichtbar } from "../systeme/sicht.js";
import { flugbahn, wesenAufFeld } from "../welt/geometrie.js";
import { aktionDerTaste, befehlDerAktion } from "./aktionskatalog.js";

// Gibt { aktion, befehl? } oder null zurück; befehl nur bei Aktionen mit Vorlage.
// Umschalt plus eine Bewegungstaste wird zur Aktion belegung.umschaltBewegen mit { richtung: { dx, dy } } (Laufen).
export function uebersetzen(tastenereignis, belegung, spiel) {
  if (tastenereignis.ctrlKey || tastenereignis.altKey || tastenereignis.metaKey) return null;
  const aktion = aktionDerTaste(belegung, tastenereignis.code, tastenereignis.key, tastenereignis.shiftKey);
  if (!aktion) return null;
  const vorlage = befehlDerAktion(aktion);
  if (vorlage?.art === "bewegen" && tastenereignis.shiftKey && belegung.umschaltBewegen) {
    return { aktion: belegung.umschaltBewegen, richtung: { dx: vorlage.dx, dy: vorlage.dy } };
  }
  return aktionsergebnis(aktion, spiel);
}

// Vorsatz "angreifen": aus dem Ergebnis der nächsten Taste wird ein Angriff in ihre Richtung auf jedes Wesen dort
// (bewegen mit angreifen: true, systeme/bewegung.js); ist das Feld daneben leer und reicht eine Waffe weiter
// (systeme/kampf.js, reichweite), auf das erste sichtbare Wesen in dieser Richtung in Reichweite (Befehl angreifen);
// jede andere Taste bricht ab (null)
export function angriffInRichtung(ergebnis, spiel) {
  if (ergebnis?.befehl?.art !== "bewegen") return null;
  const weit = spiel ? angriffWeitInRichtung(spiel, ergebnis.befehl) : null;
  return { aktion: "angreifen", befehl: weit ?? { ...ergebnis.befehl, angreifen: true } };
}

function angriffWeitInRichtung(spiel, { dx, dy }) {
  const gesteuerte = gesteuerteEntitaet(spiel.zustand);
  const position = gesteuerte?.position;
  if (!position) return null;
  if (wesenAufFeld(spiel, { x: position.x + dx, y: position.y + dy }).length) return null;
  const reichweite = groessteReichweite(spiel, gesteuerte);
  if (reichweite < 2) return null;
  const fern = { x: position.x + dx * reichweite, y: position.y + dy * reichweite };
  const zielId = flugbahn(spiel, position, fern, { reichweite }).getroffene[0];
  const ziel = zielId === undefined ? null : spiel.zustand.entitaeten[zielId];
  if (!ziel || !istSichtbar(spiel.zustand, ziel.position.x, ziel.position.y)) return null;
  return angriffsgrund(spiel, gesteuerte, ziel) ? null : { art: "angreifen", zielId };
}

// { aktion, befehl? } zu einer Aktion, der Befehl vervollständigt (z.B. welches Getränk); auch für die Befehlszeile
export function aktionsergebnis(aktion, spiel) {
  const befehl = befehlDerAktion(aktion);
  if (!befehl) return { aktion };
  if (befehl.art === "trinken" && befehl.gegenstandId === undefined && spiel) {
    const getraenkId = erstesGetraenk(spiel.zustand, gesteuerteEntitaet(spiel.zustand));
    if (getraenkId !== null) befehl.gegenstandId = getraenkId;
  }
  return { aktion, befehl };
}
