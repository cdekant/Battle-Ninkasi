// Reise: Ninkasi geht Schritt für Schritt zu einem Zielfeld.
// Kern ohne Timer und ohne DOM, damit Browser und Bots ihn gleich benutzen.
// Jeder Schritt ist ein gewöhnlicher Befehl "bewegen"; die Logik kennt keine Reise.
// Reise: { ziel: { x, y }, lage, schrittzahl, danach? }
// Später: automatisches Erkunden ist dieselbe Reise mit anderer Zielwahl.

import { gesteuerteEntitaet, entitaetenAuf, istWesen, bewegungVon } from "../kern/zustand.js";
import { feldBekannt, gelaendeBetretbarFuer, bekanntesGelaendeAuf, oeffnetTueren, abstand } from "../welt/karte.js";
import { naechstesWegfeld, naechstesFeldMit } from "../welt/wege.js";
import { lageErfassen, selbstWahrgenommeneFeinde, gefahrPruefen } from "../systeme/gefahr.js";
import { istHandlungsunfaehig } from "../systeme/zustaende.js";
import { fallenMeiden } from "../systeme/fallen.js";
import { platztauschMoeglich } from "../systeme/bewegung.js";
import { gefahrenMeiden, meidenZusammen } from "../systeme/schichten.js";

// Wege nur über Bekanntes und nach dem bekannten Gelände, nach der wirksamen Bewegungsart der gesteuerten Entität
const wegOptionen = (spiel) => ({ nurBekannt: true, bewegung: bewegungVon(gesteuerteEntitaet(spiel.zustand)), meiden: meidenZusammen(fallenMeiden(spiel, { nurBekannte: true }), gefahrenMeiden(spiel, gesteuerteEntitaet(spiel.zustand))) });

// Gibt { reise } oder { grund } zurück; grund: "kein_weg" | "feinde_in_sicht" | "vorbei".
// neben: das Ziel selbst ist nicht betretbar (etwa ein Kessel), die Reise geht zum nächsten erreichbaren Feld daneben
// (oder bleibt, wo sie ist, wenn sie schon daneben steht); danach: ein Ergebnis { aktion, feld? } wie aus den Klickregeln, das die Anzeige nur bei
// der Ankunft ausführt, nicht nach einem Halt
export function reiseBeginnen(spiel, ziel, einstellungen, { neben = false, danach = null } = {}) {
  const zustand = spiel.zustand;
  if (zustand.vorbei) return { grund: "vorbei" };
  const gesteuerte = gesteuerteEntitaet(zustand);
  if (neben) {
    if (!feldBekannt(zustand.ebene, ziel.x, ziel.y)) return { grund: "kein_weg" };
    const nachbar = naechstesFeldMit(spiel, gesteuerte.position, (x, y) => abstand({ x, y }, ziel) <= 1, { ...wegOptionen(spiel), mitStart: true });
    if (!nachbar) return { grund: "kein_weg" };
    ziel = nachbar;
  }
  // das Ziel muss bekannt und nach dem bekannten Gelände betretbar sein (systeme/erinnerung.js)
  const zielBetretbar = gelaendeBetretbarFuer(spiel, bekanntesGelaendeAuf(spiel, ziel.x, ziel.y), bewegungVon(gesteuerte), oeffnetTueren(gesteuerte));
  if (!feldBekannt(zustand.ebene, ziel.x, ziel.y) || !zielBetretbar) return { grund: "kein_weg" };
  if (!einstellungen.reiseTrotzFeinden && selbstWahrgenommeneFeinde(spiel).length) return { grund: "feinde_in_sicht" };
  const schonDa = neben && gesteuerte.position.x === ziel.x && gesteuerte.position.y === ziel.y;
  if (!schonDa && !naechstesWegfeld(spiel, gesteuerte.position, ziel, wegOptionen(spiel))) return { grund: "kein_weg" };
  return { reise: { ziel: { x: ziel.x, y: ziel.y }, lage: lageErfassen(spiel), schrittzahl: 0, ...(danach && { danach }) } };
}

// Prüfung nach jedem Schritt eines Ablaufs (Reise, Erkunden, Rasten); ablauf: { lage, schrittzahl }.
// Gibt den Haltegrund zurück (Gefahrenprüfung oder "gegenstand", je nach haltgruende) oder null und merkt die Lage.
export function unterwegsPruefen(spiel, ablauf, haltgruende) {
  if (ablauf.schrittzahl === 0) return null;
  const lageJetzt = lageErfassen(spiel);
  const gefahr = gefahrPruefen(ablauf.lage, lageJetzt, haltgruende);
  if (gefahr) return gefahr;
  ablauf.lage = lageJetzt;
  const position = gesteuerteEntitaet(spiel.zustand).position;
  const gegenstandHier = entitaetenAuf(spiel.zustand, position.x, position.y).some((entitaet) => entitaet.aufhebbar);
  if (haltgruende.includes("gegenstand") && gegenstandHier) return "gegenstand";
  return null;
}

// Gibt { befehl } oder { halt } zurück; halt: "angekommen", "vorbei", "kein_weg", "versperrt", "handlungsunfaehig",
// "gegenstand" oder der Name einer Gefahrenprüfung
export function naechsterReiseschritt(spiel, reise, einstellungen) {
  const zustand = spiel.zustand;
  if (zustand.vorbei) return { halt: "vorbei" };
  if (istHandlungsunfaehig(spiel, gesteuerteEntitaet(zustand))) return { halt: "handlungsunfaehig" };
  const position = gesteuerteEntitaet(zustand).position;
  if (position.x === reise.ziel.x && position.y === reise.ziel.y) return { halt: "angekommen" };

  const halt = unterwegsPruefen(spiel, reise, einstellungen.reiseHalt);
  if (halt) return { halt };

  const naechstesFeld = naechstesWegfeld(spiel, position, reise.ziel, wegOptionen(spiel));
  if (!naechstesFeld) return { halt: "kein_weg" };
  // ein Wesen im Weg versperrt, außer Ninkasi kann mit ihm den Platz tauschen (systeme/bewegung.js)
  if (entitaetenAuf(zustand, naechstesFeld.x, naechstesFeld.y).some((wesen) => istWesen(wesen) && !platztauschMoeglich(spiel, gesteuerteEntitaet(zustand), wesen))) return { halt: "versperrt" };
  reise.schrittzahl++;
  return { befehl: { art: "bewegen", dx: naechstesFeld.x - position.x, dy: naechstesFeld.y - position.y } };
}
