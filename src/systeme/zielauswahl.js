// Zielmuster und Zielauswahl (siehe docs/Wirkungen.md, Zielauswahl).
// Zielmuster im Register "zielmuster": (spiel, auswahl, parameter) => [{x, y}]
//   auswahl = { ursprung, zielpunkt, quelleId }; in den Daten z.B. muster: { art: "kreis", radius: 1 }
//   jedes Muster beschreibt seine Parameter in "parameter" für die Datenprüfung (wie die Bausteine)
//   Kreis, Kegel, Quadrat und angrenzend nur mit Sichtlinie vom Ursprung (keine Explosion um die Ecke),
//   abschaltbar mit durchWaende: true; Linie und Strahl enden an undurchsichtigen Feldern
// Getroffen werden Entitäten auf den Feldern nach trifft, aus Sicht der Urheberin:
//   "alle" (auch Gegenstände), "wesen", "feinde", "verbuendete" (nach der Beziehung, systeme/fraktionen.js)
// Zielarten für Fähigkeiten und Vorschau: siehe zielAufloesen.

import { anmelden, holen } from "../kern/register.js";
import { entitaetenAuf, fraktionVon, istWesen, istGesteuert } from "../kern/zustand.js";
import { aufDerKarte, feldBekannt } from "../welt/karte.js";
import { kreis, kegel, flugbahn, sichtlinieFrei, felderOrdnen, gleichesFeld, inReichweite, abstandQuadrat, KEGEL_OEFFNUNGEN } from "../welt/geometrie.js";
import { modifiziert } from "../kern/werte.js";
import { beziehungZwischen } from "./fraktionen.js";
import { istSichtbar, kandidatenInSicht, sieht } from "./sicht.js";
import { spuertGeist } from "./telepathie.js";

function musterAnmelden(name, parameterBeschreibung, funktion) {
  funktion.parameter = parameterBeschreibung;
  anmelden("zielmuster", name, funktion);
}

const DURCH_WAENDE = { durchWaende: "wahrheitswert?" };

function vomUrsprungErreichbar(spiel, auswahl, parameter, felder) {
  if (parameter.durchWaende) return felder;
  return felder.filter((feld) => sichtlinieFrei(spiel, auswahl.ursprung, feld));
}

// Felder einer Linie ab dem Ursprung in Richtung Zielpunkt, ohne den Ursprung; Wesen halten nicht auf
function linienfelder(spiel, auswahl, laenge) {
  if (gleichesFeld(auswahl.ursprung, auswahl.zielpunkt)) return [];
  return flugbahn(spiel, auswahl.ursprung, auswahl.zielpunkt, { reichweite: laenge, durchdringend: true, ueberZielHinaus: true }).felder;
}

musterAnmelden("selbst", {}, (spiel, auswahl) => [auswahl.ursprung]);
musterAnmelden("feld", {}, (spiel, auswahl) => [auswahl.zielpunkt]);
musterAnmelden("angrenzend", DURCH_WAENDE, (spiel, auswahl, parameter) =>
  vomUrsprungErreichbar(spiel, auswahl, parameter, kreis(auswahl.ursprung, 1).filter((feld) => !gleichesFeld(feld, auswahl.ursprung))));
musterAnmelden("kreis", { radius: "ganzzahl", ...DURCH_WAENDE }, (spiel, auswahl, parameter) =>
  vomUrsprungErreichbar(spiel, auswahl, parameter, kreis(auswahl.ursprung, parameter.radius)));
musterAnmelden("linie", { laenge: "ganzzahl" }, (spiel, auswahl, parameter) => linienfelder(spiel, auswahl, parameter.laenge));
musterAnmelden("strahl", { laenge: "ganzzahl?" }, (spiel, auswahl, parameter) => linienfelder(spiel, auswahl, parameter.laenge ?? Infinity));
// Öffnung in Grad, Vorgabe 90
musterAnmelden("kegel", { laenge: "ganzzahl", oeffnung: Object.keys(KEGEL_OEFFNUNGEN).map(Number), ...DURCH_WAENDE }, (spiel, auswahl, parameter) => {
  const richtung = { dx: auswahl.zielpunkt.x - auswahl.ursprung.x, dy: auswahl.zielpunkt.y - auswahl.ursprung.y };
  if (richtung.dx === 0 && richtung.dy === 0) return [];
  return vomUrsprungErreichbar(spiel, auswahl, parameter, kegel(auswahl.ursprung, richtung, parameter.laenge, parameter.oeffnung ?? 90));
});

// Felder eines Musters auf der Karte in fester Reihenfolge (Abstand zum Ursprung, dann Feldindex)
export function musterFelder(spiel, muster, auswahl) {
  const { art, ...parameter } = muster;
  const felder = holen("zielmuster", art)(spiel, auswahl, parameter);
  return felderOrdnen(spiel.zustand.ebene, auswahl.ursprung, felder);
}

// Muster eines Bausteins für die Quelle des Kontexts: der radius mit ihren Modifikatoren auf "radius" und den Tags des
// Kontexts (Alchemie, Meister, mit dem Tag gebrautes), nie unter 0; ohne Radius oder Quelle unverändert. Jeder Baustein
// mit Muster fragt hier; die Zielart einer Fähigkeit verrechnet zielartVon (systeme/faehigkeiten.js).
export function musterDesMittels(spiel, kontext, muster) {
  const quelle = spiel.zustand.entitaeten[kontext.quelleId];
  if (!quelle || muster?.radius === undefined) return muster;
  return { ...muster, radius: Math.max(0, modifiziert(spiel, quelle, "radius", muster.radius, { tags: kontext.tags || [] })) };
}

// Quadrat mit der Kantenlänge kante, eine Ecke am Zielpunkt, nach der Seite, die von der Wirkenden (quelleId) weg zeigt;
// steht sie in einer Achse des Zielpunkts oder fehlt sie, zur positiven Seite; nur mit Sichtlinie vom Ursprung
musterAnmelden("quadrat", { kante: "ganzzahl", ...DURCH_WAENDE }, (spiel, auswahl, parameter) => {
  const wirkende = spiel.zustand.entitaeten[auswahl.quelleId]?.position;
  const seite = (zielwert, eigenerWert) => (wirkende && zielwert < eigenerWert ? -1 : 1);
  const richtungX = seite(auswahl.zielpunkt.x, wirkende?.x), richtungY = seite(auswahl.zielpunkt.y, wirkende?.y);
  const felder = [];
  for (let dy = 0; dy < parameter.kante; dy++) {
    for (let dx = 0; dx < parameter.kante; dx++) felder.push({ x: auswahl.zielpunkt.x + dx * richtungX, y: auswahl.zielpunkt.y + dy * richtungY });
  }
  return vomUrsprungErreichbar(spiel, auswahl, parameter, felder);
});

export const TRIFFT_ARTEN =["alle", "wesen", "feinde", "verbuendete"];

// urheber: { id, fraktion }; feinde und verbuendete nach der Beziehung (systeme/fraktionen.js), Neutrale sind keins von beiden
export function trifftZu(spiel, trifft, urheber, entitaet) {
  if (trifft === "alle") return true;
  if (!istWesen(entitaet)) return false;
  if (trifft === "wesen") return true;
  if (urheber.fraktion == null) return false;
  const beziehung = beziehungZwischen(spiel, urheber, entitaet);
  return trifft === "feinde" ? beziehung === "feind" : beziehung === "verbuendet";
}

// Für die Flugbahn (ueberVerbuendete): überspringt Wesen, die aus Sicht der Urheberin verbündet sind; urheber: { id, fraktion }
export function verbuendeteUeberspringen(spiel, urheber) {
  return (wesen) => wesen.id !== urheber.id && trifftZu(spiel, "verbuendete", urheber, wesen);
}

// Entitäten auf den Feldern, in der Reihenfolge der Felder, je Feld nach Entitäts-ID.
// optionen: { trifft (Vorgabe "alle"), urheberId, urheberFraktion (Vorgabe die der Urheberin), ohneUrheber }
export function entitaetenAufFeldern(spiel, felder, { trifft = "alle", urheberId = null, urheberFraktion, ohneUrheber = false } = {}) {
  const zustand = spiel.zustand;
  const fraktion = urheberFraktion !== undefined ? urheberFraktion : fraktionVon(zustand.entitaeten[urheberId]) ?? null;
  const ergebnis = [];
  for (const feld of felder) {
    for (const entitaet of entitaetenAuf(zustand, feld.x, feld.y)) {
      if (ohneUrheber && entitaet.id === urheberId) continue;
      if (trifftZu(spiel, trifft, { id: urheberId, fraktion }, entitaet)) ergebnis.push(entitaet);
    }
  }
  return ergebnis;
}

export const ZIELARTEN = ["selbst", "wesen", "feld", "richtung", "geschoss"];

const istVersatz = (wert) => Number.isInteger(wert) && wert >= -1 && wert <= 1;
const istFeldangabe = (angabe) => Number.isInteger(angabe?.x) && Number.isInteger(angabe?.y);

// Wesen als Ziel: per ID, mit Position
function zielwesen(spiel, zielangabe) {
  if (!Number.isInteger(zielangabe?.id)) return null;
  const entitaet = spiel.zustand.entitaeten[zielangabe.id];
  return entitaet && entitaet.position && istWesen(entitaet) ? entitaet : null;
}

// Ob die Akteurin das Wesen ohne Sicht anzielen darf: mit ohneSicht (Zielart wesen, aus zielartVon; Telepathie, göttlich)
// innerhalb dieser Weite, wenn sie seinen Geist spürt (systeme/telepathie.js)
export function ohneSichtErreichbar(spiel, akteur, zielart, wesen) {
  return zielart?.ohneSicht > 0 && Boolean(wesen?.position) && inReichweite(akteur.position, wesen.position, zielart.ohneSicht) && spuertGeist(spiel, akteur, wesen);
}

// Ob die Akteurin von einem Wesen weiß, das eine Wirkung trifft: die gesteuerte Entität nur von Gesehenen und denen, die
// sie ohne Sicht erreicht; die Anzeige (Zielmodus, Vorschau) fragt hier, damit sie nichts Ungespürtes verrät
export function alsZielBekannt(spiel, akteur, zielart, wesen) {
  return !istGesteuert(spiel.zustand, akteur) || istSichtbar(spiel.zustand, wesen.position.x, wesen.position.y) || ohneSichtErreichbar(spiel, akteur, zielart, wesen);
}

// Ziel prüfen, das die Akteurin sehen und erreichen muss; null, wenn alles passt, sonst der Grund. Mit durchDieWand
// (Zielart feld, aus zielartVon) genügt der gesteuerten Entität innerhalb dieser Weite ein bekanntes Feld, ohne Sicht
function zielpunktPruefen(spiel, akteur, zielart, zielpunkt, sichtlinieNoetig) {
  const zustand = spiel.zustand;
  if (!aufDerKarte(zustand.ebene, zielpunkt.x, zielpunkt.y)) return "ungueltig";
  const durchDieWand = zielart.durchDieWand > 0 && istGesteuert(zustand, akteur) && inReichweite(akteur.position, zielpunkt, zielart.durchDieWand);
  if (durchDieWand && feldBekannt(zustand.ebene, zielpunkt.x, zielpunkt.y)) return null;
  if (istGesteuert(zustand, akteur) && !istSichtbar(zustand, zielpunkt.x, zielpunkt.y)) return "nicht_sichtbar";
  if (zielart.reichweite !== undefined && !inReichweite(akteur.position, zielpunkt, zielart.reichweite)) return "zu_weit";
  if (sichtlinieNoetig && !sichtlinieFrei(spiel, akteur.position, zielpunkt)) return "keine_sichtlinie";
  return null;
}

// Ursprung und Zielpunkt je Zielart: { ursprung, zielpunkt, zielId, bahn } oder { grund }
//   selbst:   beides die Akteurin
//   wesen:    beides das Wesen (smite auf ein Wesen); zielangabe { id }
//   feld:     beides das Feld (smite); zielangabe { x, y }
//   richtung: Ursprung die Akteurin, Zielpunkt ein Feld weiter; zielangabe { dx, dy }
//   geschoss: Bahn von der Akteurin zum Ziel, beides der Aufschlag; zielangabe { x, y } oder { id };
//             mit ueberVerbuendete fliegt das Geschoss über Verbündete der Akteurin hinweg
function auswahlBestimmen(spiel, akteur, zielart, zielangabe) {
  const position = { x: akteur.position.x, y: akteur.position.y };
  const sichtlinieNoetig = zielart.brauchtSichtlinie ?? true;
  switch (zielart.art) {
    case "selbst":
      return { ursprung: position, zielpunkt: position, zielId: akteur.id };
    case "wesen": {
      const ziel = zielwesen(spiel, zielangabe);
      if (!ziel) return { grund: "kein_ziel" };
      const zielpunkt = { x: ziel.position.x, y: ziel.position.y };
      const grund = ohneSichtErreichbar(spiel, akteur, zielart, ziel) ? null : zielpunktPruefen(spiel, akteur, zielart, zielpunkt, sichtlinieNoetig);
      return grund ? { grund } : { ursprung: zielpunkt, zielpunkt, zielId: ziel.id };
    }
    case "feld": {
      if (!istFeldangabe(zielangabe)) return { grund: "ungueltig" };
      const zielpunkt = { x: zielangabe.x, y: zielangabe.y };
      const grund = zielpunktPruefen(spiel, akteur, zielart, zielpunkt, sichtlinieNoetig);
      return grund ? { grund } : { ursprung: zielpunkt, zielpunkt, zielId: null };
    }
    case "richtung": {
      if (!istVersatz(zielangabe?.dx) || !istVersatz(zielangabe?.dy) || (zielangabe.dx === 0 && zielangabe.dy === 0)) return { grund: "ungueltig" };
      return { ursprung: position, zielpunkt: { x: position.x + zielangabe.dx, y: position.y + zielangabe.dy }, zielId: null };
    }
    case "geschoss": {
      const ziel = zielwesen(spiel, zielangabe);
      const anvisiert = ziel ? { x: ziel.position.x, y: ziel.position.y } : istFeldangabe(zielangabe) ? { x: zielangabe.x, y: zielangabe.y } : null;
      if (!anvisiert) return { grund: "ungueltig" };
      if (gleichesFeld(anvisiert, position)) return { grund: "kein_ziel" };
      // die Bahn selbst entscheidet über Wände, eine eigene Sichtlinie braucht es nicht
      const grund = zielpunktPruefen(spiel, akteur, zielart, anvisiert, false);
      if (grund) return { grund };
      const ueberspringen = zielart.ueberVerbuendete ? verbuendeteUeberspringen(spiel, { id: akteur.id, fraktion: fraktionVon(akteur) ?? null }) : null;
      const bahn = flugbahn(spiel, position, anvisiert, { reichweite: zielart.reichweite, durchdringend: zielart.durchdringend, ueberZielHinaus: zielart.ueberZielHinaus, ueberspringen });
      return { ursprung: bahn.aufschlag, zielpunkt: bahn.aufschlag, zielId: bahn.getroffene[0] ?? null, bahn };
    }
    default:
      return { grund: "ungueltig" };
  }
}

// Löst eine Zielangabe auf, ohne etwas zu ändern oder zu würfeln: Grundlage für Befehle mit Ziel,
// den Zielmodus der Anzeige, Tooltips und die KI.
// zielart: { art, reichweite?, brauchtSichtlinie? (Vorgabe true), muster?, trifft?, ohneUrheber?, durchdringend?, ueberZielHinaus?, ueberVerbuendete?, durchDieWand?, ohneSicht? }
// Gibt { ok: true, ursprung, zielpunkt, zielId, bahn, felder, betroffene: [IDs] } oder { ok: false, grund } zurück.
// Für Ninkasi stehen in betroffene nur Entitäten auf Feldern, die sie sieht, und Wesen, die sie ohne Sicht erreicht.
export function zielAufloesen(spiel, akteur, zielart, zielangabe) {
  if (!akteur || !akteur.position || !ZIELARTEN.includes(zielart?.art)) return { ok: false, grund: "ungueltig" };
  const auswahl = auswahlBestimmen(spiel, akteur, zielart, zielangabe);
  if (auswahl.grund) return { ok: false, grund: auswahl.grund };
  const zustand = spiel.zustand;
  const { ursprung, zielpunkt, zielId, bahn = null } = auswahl;
  const trefferoptionen = { trifft: zielart.trifft ?? "alle", urheberId: akteur.id, ohneUrheber: Boolean(zielart.ohneUrheber) };
  let felder, betroffene;
  if (zielart.muster) {
    felder = musterFelder(spiel, zielart.muster, { ursprung, zielpunkt, quelleId: akteur.id });
    betroffene = entitaetenAufFeldern(spiel, felder, trefferoptionen);
  } else if (bahn) {
    felder = bahn.felder;
    betroffene = bahn.getroffene.map((id) => zustand.entitaeten[id]);
  } else {
    felder = [zielpunkt];
    betroffene = entitaetenAufFeldern(spiel, felder, trefferoptionen);
  }
  betroffene = betroffene.filter((entitaet) => alsZielBekannt(spiel, akteur, zielart, entitaet));
  return { ok: true, ursprung, zielpunkt, zielId, bahn, felder, betroffene: betroffene.map((entitaet) => entitaet.id) };
}

// Weitere Ziele einer Zielart ohne Muster auf die Wirkende selbst oder ein Wesen (zielart.zusatzziele, aus dem Modifikator
// zusatzziele über zielartVon; Segen und Fluch, göttlich): die nächsten Wesen um das erste Ziel, die die Wirkende sieht,
// in ihrer Reichweite und mit Sichtlinie; auf sich selbst oder Verbündete gewirkt Verbündete, sonst Feinde.
// Reihenfolge nach Abstand, dann Entitäts-ID; gibt IDs zurück
export function zusatzzieleVon(spiel, wirkende, zielart, aufloesung) {
  if (!zielart.zusatzziele || !aufloesung.zielId) return [];
  const trifft = zielart.art === "selbst" || zielart.trifft === "verbuendete" ? "verbuendete" : "feinde";
  const urheber = { id: wirkende.id, fraktion: fraktionVon(wirkende) ?? null };
  const abstandZumZiel = (wesen) => abstandQuadrat(aufloesung.zielpunkt, wesen.position);
  return kandidatenInSicht(spiel, wirkende)
    .filter((wesen) => wesen.id !== aufloesung.zielId && wesen.id !== wirkende.id && istWesen(wesen) && trifftZu(spiel, trifft, urheber, wesen))
    .filter((wesen) => zielart.reichweite === undefined || inReichweite(wirkende.position, wesen.position, zielart.reichweite))
    .filter((wesen) => sieht(spiel, wirkende, wesen) && sichtlinieFrei(spiel, wirkende.position, wesen.position))
    .sort((a, b) => abstandZumZiel(a) - abstandZumZiel(b) || a.id - b.id)
    .slice(0, zielart.zusatzziele)
    .map((wesen) => wesen.id);
}
