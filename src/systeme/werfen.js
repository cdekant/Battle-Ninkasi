// Befehl "werfen" (siehe docs/Wesen.md, Bewegung): einen getragenen Gegenstand entlang der Flugbahn werfen.
// Befehl: { art: "werfen", gegenstandId, ziel: { x, y } | { id } }
// Die Bahn ist die eines Geschosses (zielAufloesen mit Zielart geschoss): sie endet am ersten Wesen oder vor der Wand.
// Reichweite (wurfReichweite): wurf.reichweite am Gegenstand, sonst nach seinem Gewicht auf der Kurve
//   regeln.werfen.reichweiteNachGewicht, danach Modifikatoren auf "reichweite" mit dem Tag "wurf" und den Tags des
//   Gegenstands (ein Skill wirft so etwa nur Tränke weiter); mindestens 1.
// Zeitkosten: wurf.kosten am Gegenstand, sonst aktionen.werfen.
// Daten am Gegenstand: wurf: { effekt?, reichweite?, genauigkeit?, kritchance?, kosten?, bruchchance?, entfernung? }
//   mit effekt und ohne genauigkeit zerspringt er am Aufschlag (Meldung "zerbrochen") und der Effekt wirkt dort: Ziel
//   ist das getroffene Wesen, sonst wirkt er nur aufs Feld (Ursache "wurf"); ob er treffen muss, sagen seine Daten
//   (trefferwurf); ein solcher Wurf streut (streuung)
//   mit effekt und genauigkeit ist er eine Wurfwaffe (Vorbild Brogue): Trefferwurf gegen das erste Wesen der Bahn (Tag
//   "wurf", systeme/kampf.js trefferwurfMitFolgen) mit dem Abzug nach Entfernung (systeme/flug.js, Grundreichweite die
//   ohne Modifikatoren, entfernung überschreibt die Vorgabe), ein Treffer wirkt den Effekt, ein Fehlwurf fliegt weiter
//   zum nächsten Wesen; danach landet sie, nach einem Treffer unter dem Ziel, oder zerbricht nach bruchchance (Vorgabe
//   regeln.fernkampf.bruchchance, landenOderBrechen)
//   ohne effekt landet der Gegenstand auf dem Aufschlagfeld (Meldung "gelandet"), ist es nicht passierbar, auf dem letzten
//   passierbaren Feld der Bahn davor
// Streuung: ein zerspringender Wurf geht mit regeln.werfen.streuung.chance (Prozent, Modifikator "streuung.chance" mit
//   den Tags wie bei der Reichweite) daneben, 1 bis streuung.weite Felder (Modifikator "streuung.weite") in eine gewürfelte Richtung
//   (Würfe "streuung", "streuung_weite", "streuung_richtung"), Meldung "streut"; die Vorschau zeigt den Bereich (streufelder)
// Doppelwurf (nur Wurfwaffen): danach fliegt mit der Chance aus Modifikatoren auf "doppelwurf" (Prozent, Basis 0, Tags wie
//   bei der Reichweite; Wurf "doppelwurf", bei 100 keiner) ohne Zeit ein zweites Stück desselben Stapels auf dasselbe
//   Ziel, eine Kettenstufe tiefer und nur, wenn noch eins da ist und die Bahn steht; es folgt kein dritter (Meldung
//   "doppelwurf"); z.B. der göttliche Tier von Werfen (daten/skills.js)
// Zeitkosten mit den Umständen des Wurfs (Tag "wurf" und Tags des Gegenstands), so wirken Modifikatoren auf kosten.werfen
//   nur für bestimmte Würfe
// Nutzung für die KI (Register "nutzungen", ki/nutzen.js): wurf.zweck sagt, wozu ein Wesen den Gegenstand auf seine Beute
//   wirft; nur wenn die Bahn die Beute als erstes Wesen trifft (kein Verbündeter davor)
// Am Aufschlag entsteht Lärm (regeln.wahrnehmung.laermWurf): Wache gehen ihm nach, so taugt ein Wurf als Ablenkung.

import { anmelden } from "../kern/register.js";
import { entitaetMitId, entitaetEntfernen, positionSetzen, grundkostenVon } from "../kern/zustand.js";
import { einenAbnehmen, einzelgewicht, ablageDesGetraenks } from "./inventar.js";
import { fluchHindert } from "./ausruestung.js";
import { effektAnwenden, kontextVervollstaendigen } from "../kern/effekte.js";
import { trefferwurfMitFolgen } from "./kampf.js";
import { melden, bezugAuf, hakenAusloesen } from "../kern/ereignisse.js";
import { zielAufloesen } from "./zielauswahl.js";
import { laermMachen } from "./wahrnehmung.js";
import { passierbar, aufDerKarte } from "../welt/karte.js";
import { flugbahn } from "../welt/geometrie.js";
import { modifiziert, lebenswertName } from "../kern/werte.js";
import { wertAufKurve } from "../kern/kurven.js";
import { wurfProzent, wurfGanzzahl } from "../kern/wurf.js";
import { genauigkeitAufEntfernung, geschossFliegen } from "./flug.js";

// Richtungen der Streuung in fester Reihenfolge, im Uhrzeigersinn ab Norden
const RICHTUNGEN = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
// Umstände der Modifikatoren eines Wurfs: der Tag "wurf" und die Tags des Gegenstands
const umstaendeDesWurfs = (gegenstand) => ({ tags: ["wurf", ...(gegenstand?.tags || [])] });

// Das anvisierte Feld einer Zielangabe: das Feld des Wesens bzw. das Feld selbst (auch systeme/fernkampf.js)
export function anvisiertesFeld(spiel, zielangabe) {
  const ziel = zielangabe?.id !== undefined ? entitaetMitId(spiel.zustand, zielangabe.id) : null;
  return ziel?.position ? { x: ziel.position.x, y: ziel.position.y } : { x: zielangabe.x, y: zielangabe.y };
}

function geworfenerGegenstand(spiel, akteur, befehl) {
  if (!Number.isInteger(befehl.gegenstandId) || !(akteur.inventar || []).includes(befehl.gegenstandId)) return null;
  return entitaetMitId(spiel.zustand, befehl.gegenstandId);
}

// Wo ein ganzer Gegenstand liegen bleibt: am Aufschlag, ist das Feld nicht passierbar (ein Gärbottich ist durchsichtig
// und lässt Geschosse durch), auf dem letzten passierbaren Feld der Bahn davor, sonst bei der Werferin
function landefeld(spiel, akteur, bahn) {
  const felder = [akteur.position, ...bahn.felder, bahn.aufschlag];
  for (let i = felder.length - 1; i >= 0; i--) if (passierbar(spiel, felder[i].x, felder[i].y)) return { x: felder[i].x, y: felder[i].y };
  return { x: akteur.position.x, y: akteur.position.y };
}

// Ein geworfenes oder verschossenes Stück nach dem Flug (auch systeme/fernkampf.js): es zerbricht nach bruchchance
// (Prozent, Wurf "bruch"; 0 und 100 würfeln nicht, Meldung "zerbrochen" außer bei 100) oder landet (Meldung "gelandet");
// gibt das Landefeld zurück, null, wenn es zerbrochen ist
export function landenOderBrechen(spiel, akteur, gegenstand, bahn, bruchchance) {
  const bricht = bruchchance >= 100 || (bruchchance > 0 && wurfProzent(spiel, "bruch", bruchchance));
  if (bricht) {
    entitaetEntfernen(spiel.zustand, gegenstand.id);
    if (bruchchance < 100) melden(spiel, "zerbrochen", { was: bezugAuf(gegenstand), feld: { x: bahn.aufschlag.x, y: bahn.aufschlag.y } });
    return null;
  }
  const feld = landefeld(spiel, akteur, bahn);
  positionSetzen(spiel.zustand, gegenstand, feld);
  melden(spiel, "gelandet", { was: bezugAuf(gegenstand), feld });
  return feld;
}

export const bruchchanceVorgabe = (spiel) => spiel.daten.regeln.fernkampf.bruchchance;

// Reichweite eines Wurfs ohne Modifikatoren: wurf.reichweite, sonst nach dem Gewicht
function wurfGrundreichweite(spiel, gegenstand) {
  return gegenstand.wurf?.reichweite ?? wertAufKurve(spiel.daten.regeln.werfen.reichweiteNachGewicht, einzelgewicht(gegenstand));
}

// Reichweite eines Wurfs für diese Werferin
export function wurfReichweite(spiel, akteur, gegenstand) {
  return Math.max(1, modifiziert(spiel, akteur, "reichweite", wurfGrundreichweite(spiel, gegenstand), umstaendeDesWurfs(gegenstand)));
}

// Angaben des Flugs für den Abzug nach Entfernung (systeme/flug.js)
export function wurfflug(spiel, gegenstand) {
  return { grundreichweite: wurfGrundreichweite(spiel, gegenstand), entfernung: gegenstand.wurf?.entfernung, tags: umstaendeDesWurfs(gegenstand).tags };
}

export function wurfbahn(spiel, akteur, gegenstand, zielangabe) {
  return zielAufloesen(spiel, akteur, { art: "geschoss", reichweite: wurfReichweite(spiel, akteur, gegenstand) }, zielangabe);
}

const zerspringt = (gegenstand) => Boolean(gegenstand.wurf?.effekt) && gegenstand.wurf.genauigkeit === undefined;

// Streuung dieser Werferin: { chance, weite } nach Regelwert und Modifikatoren, nie unter 0
function streuungVon(spiel, akteur, gegenstand) {
  const regel = spiel.daten.regeln.werfen.streuung;
  const umstaende = umstaendeDesWurfs(gegenstand);
  return {
    chance: Math.max(0, modifiziert(spiel, akteur, "streuung.chance", regel.chance, umstaende)),
    weite: Math.max(0, modifiziert(spiel, akteur, "streuung.weite", regel.weite, umstaende)),
  };
}

// Felder, auf die ein Wurf streuen kann (für die Vorschau): um den Aufschlag bis zur Weite, auf der Karte; leer, wenn
// der Gegenstand nicht zerspringt oder der Wurf nicht streut
export function streufelder(spiel, akteur, gegenstand, bahn) {
  if (!gegenstand || !zerspringt(gegenstand) || !bahn) return [];
  const { chance, weite } = streuungVon(spiel, akteur, gegenstand);
  if (chance <= 0 || weite <= 0) return [];
  const felder = [];
  for (let dy = -weite; dy <= weite; dy++) {
    for (let dx = -weite; dx <= weite; dx++) {
      const x = bahn.aufschlag.x + dx, y = bahn.aufschlag.y + dy;
      if ((dx || dy) && aufDerKarte(spiel.zustand.ebene, x, y)) felder.push({ x, y });
    }
  }
  return felder;
}

// Bahn eines streuenden Wurfs: mit der Chance zu einem Punkt neben dem Aufschlag, sonst die anvisierte
function gestreuteBahn(spiel, akteur, gegenstand, bahn) {
  const { chance, weite } = streuungVon(spiel, akteur, gegenstand);
  if (chance <= 0 || weite <= 0) return bahn;
  if (chance < 100 && !wurfProzent(spiel, "streuung", chance)) return bahn;
  const entfernung = wurfGanzzahl(spiel, "streuung_weite", 1, weite);
  const [dx, dy] = RICHTUNGEN[wurfGanzzahl(spiel, "streuung_richtung", 0, RICHTUNGEN.length - 1)];
  const ebene = spiel.zustand.ebene;
  const punkt = {
    x: Math.min(ebene.breite - 1, Math.max(0, bahn.aufschlag.x + dx * entfernung)),
    y: Math.min(ebene.hoehe - 1, Math.max(0, bahn.aufschlag.y + dy * entfernung)),
  };
  if (punkt.x === akteur.position.x && punkt.y === akteur.position.y) return bahn;
  const gestreut = flugbahn(spiel, akteur.position, punkt, { reichweite: wurfReichweite(spiel, akteur, gegenstand) + weite });
  melden(spiel, "streut", { was: bezugAuf(gegenstand), feld: { x: gestreut.aufschlag.x, y: gestreut.aufschlag.y } });
  return gestreut;
}

// Flug einer Wurfwaffe: Trefferwurf gegen das erste Wesen der Bahn, nach einem Fehlwurf gegen das nächste dahinter
// (systeme/flug.js), danach landet sie oder zerbricht; kettentiefe für die Auslöser ihrer Treffer
function wurfwaffeFliegt(spiel, akteur, gegenstand, bahn, anvisiert, kettentiefe) {
  const wurf = gegenstand.wurf;
  const flugdaten = wurfflug(spiel, gegenstand);
  const trefferwurfAuf = (zielId) => {
    const ziel = entitaetMitId(spiel.zustand, zielId);
    if (!ziel?.position) return "ausgewichen";
    const zielfeld = { x: ziel.position.x, y: ziel.position.y };
    return trefferwurfMitFolgen(spiel, kontextVervollstaendigen(spiel, {
      quelleId: akteur.id, zielId, ursprung: zielfeld, zielfeld, tags: ["wurf"], kettentiefe,
      ursache: "wurf", mittel: { art: "gegenstand", name: gegenstand.typ }, dauer: wurf.kosten ?? grundkostenVon(spiel, akteur, "werfen"),
    }), { genauigkeit: genauigkeitAufEntfernung(spiel, akteur, ziel, wurf.genauigkeit, flugdaten), effekt: wurf.effekt, kritchance: wurf.kritchance, anstrich: gegenstand });
  };
  const start = { x: akteur.position.x, y: akteur.position.y };
  const reichweite = wurfReichweite(spiel, akteur, gegenstand);
  const flug = geschossFliegen(spiel, akteur, { start, zielfeld: anvisiert, reichweite, bahn }, trefferwurfAuf);
  landenOderBrechen(spiel, akteur, gegenstand, flug.bahn, wurf.bruchchance ?? bruchchanceVorgabe(spiel));
  laermMachen(spiel, { x: flug.bahn.aufschlag.x, y: flug.bahn.aufschlag.y }, spiel.daten.regeln.wahrnehmung.laermWurf, akteur.id, "aufschlag");
}

// Das Ziel steht noch und lebt (der erste Wurf kann es gefällt haben, der Tod folgt erst nach dem Befehl)
function lebtNoch(spiel, zielId) {
  const ziel = entitaetMitId(spiel.zustand, zielId);
  return Boolean(ziel?.position) && (ziel.werte?.[lebenswertName(ziel)]?.aktuell ?? 1) > 0;
}

// Chance auf den Doppelwurf in Prozent, 0 bis 100
export const doppelwurfchance = (spiel, akteur, gegenstand) =>
  Math.min(100, Math.max(0, modifiziert(spiel, akteur, "doppelwurf", 0, umstaendeDesWurfs(gegenstand))));

// Nach dem Wurf einer Wurfwaffe mit der Chance ein zweites Stück desselben Stapels auf dasselbe Ziel, ohne Zeit
function doppelwurf(spiel, akteur, befehl) {
  const stapel = geworfenerGegenstand(spiel, akteur, befehl);
  if (!stapel || !akteur.position || fluchHindert(spiel, akteur, stapel.id)) return;
  const chance = doppelwurfchance(spiel, akteur, stapel);
  if (chance <= 0) return;
  if (befehl.ziel?.id !== undefined && !lebtNoch(spiel, befehl.ziel.id)) return;
  const aufloesung = wurfbahn(spiel, akteur, stapel, befehl.ziel);
  if (!aufloesung.ok) return;
  if (chance < 100 && !wurfProzent(spiel, "doppelwurf", chance)) return;
  const gegenstand = einenAbnehmen(spiel, akteur, stapel);
  melden(spiel, "doppelwurf", { wer: bezugAuf(akteur), was: bezugAuf(gegenstand) });
  hakenAusloesen(spiel, "gegenstand_benutzt", { quelleId: akteur.id, zielId: akteur.id, gegenstandId: gegenstand.id, art: "werfen", kettentiefe: 1 });
  wurfwaffeFliegt(spiel, akteur, gegenstand, aufloesung.bahn, anvisiertesFeld(spiel, befehl.ziel), 1);
}

anmelden("befehle", "werfen", {
  pruefen(spiel, akteur, befehl) {
    const gegenstand = geworfenerGegenstand(spiel, akteur, befehl);
    if (!gegenstand) return "nichts_zu_werfen";
    if (fluchHindert(spiel, akteur, gegenstand.id)) return "verflucht";
    const aufloesung = wurfbahn(spiel, akteur, gegenstand, befehl.ziel);
    return aufloesung.ok ? null : aufloesung.grund;
  },
  ausfuehren(spiel, akteur, befehl) {
    const imGepaeck = geworfenerGegenstand(spiel, akteur, befehl);
    let { bahn } = wurfbahn(spiel, akteur, imGepaeck, befehl.ziel);
    const anvisiert = anvisiertesFeld(spiel, befehl.ziel);
    // vom Stapel einer, sonst der Gegenstand selbst; auch eine angelegte Waffe lässt sich werfen
    const gegenstand = einenAbnehmen(spiel, akteur, imGepaeck);
    const wurf = gegenstand.wurf;
    melden(spiel, "geworfen", { wer: bezugAuf(akteur), was: bezugAuf(gegenstand) });
    hakenAusloesen(spiel, "gegenstand_benutzt", { quelleId: akteur.id, zielId: akteur.id, gegenstandId: gegenstand.id, art: "werfen", kettentiefe: 0 });
    if (zerspringt(gegenstand)) bahn = gestreuteBahn(spiel, akteur, gegenstand, bahn);
    if (wurf?.genauigkeit !== undefined) {
      wurfwaffeFliegt(spiel, akteur, gegenstand, bahn, anvisiert, 0);
      doppelwurf(spiel, akteur, befehl);
      return { aktion: "werfen", grundkosten: wurf.kosten, umstaende: umstaendeDesWurfs(gegenstand) };
    }
    const aufschlag = { x: bahn.aufschlag.x, y: bahn.aufschlag.y };
    const getroffenId = bahn.getroffene[0] ?? null;
    melden(spiel, "geschoss", { quelle: bezugAuf(akteur), bahn: bahn.felder, aufschlag });
    if (wurf?.effekt) {
      // erst entfernen, damit der Gegenstand nicht von seiner eigenen Wirkung getroffen wird
      entitaetEntfernen(spiel.zustand, gegenstand.id);
      melden(spiel, "zerbrochen", { was: bezugAuf(gegenstand), feld: aufschlag });
      effektAnwenden(spiel, wurf.effekt, {
        quelleId: akteur.id, zielId: getroffenId, ursprung: aufschlag, zielfeld: aufschlag,
        ursache: "wurf", mittel: { art: "gegenstand", name: gegenstand.typ }, werte: ablageDesGetraenks(gegenstand),
      });
    } else {
      landenOderBrechen(spiel, akteur, gegenstand, bahn, 0);
    }
    laermMachen(spiel, aufschlag, spiel.daten.regeln.wahrnehmung.laermWurf, akteur.id, "aufschlag");
    return { aktion: "werfen", grundkosten: wurf?.kosten, umstaende: umstaendeDesWurfs(gegenstand) };
  },
});

anmelden("nutzungen", "werfen", {
  feld: "wurf",
  ziel: "beute",
  befehl(spiel, wesen, beute, gegenstand) {
    if (fluchHindert(spiel, wesen, gegenstand.id)) return null;
    const aufloesung = wurfbahn(spiel, wesen, gegenstand, { id: beute.id });
    if (!aufloesung.ok || aufloesung.bahn.getroffene[0] !== beute.id) return null;
    return { art: "werfen", gegenstandId: gegenstand.id, ziel: { id: beute.id } };
  },
});
