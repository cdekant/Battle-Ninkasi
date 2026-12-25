// Sichtfeld von Ninkasi: PreciseShadowcasting aus rot.js.
// Fremde Augen (Hellsicht, göttlich): trägt ein Wesen den Zustand ZUSTAND_AUGEN der gesteuerten Entität, sieht sie auch, was
//   es sieht: eigener Schattenwurf von seinem Feld aus, mit seiner Sichtweite und Sicht je Lichtstufe; schläft es oder ist
//   es handlungsunfähig, nur sein Feld. sichtbareFelder enthält beides; zustand.fremdeSicht: { quellen, felder } gibt es nur
//   mit solchen Augen: quellen beschreibt die Trägerinnen (augenBeschreiben), felder sind die Indizes, die sie nur durch
//   fremde Augen sieht (istSelbstSichtbar). Bewegt sich eine Trägerin, rechnet systeme/bewegung.js neu, sonst die
//   Zustandsprüfung fremde_augen (Beginn, Ende, Tod, Schlaf, andere Sichtweite); Gelände siehe feldInSichtweite.
// Ergebnis im Zustand: zustand.sichtbareFelder (Feldindizes), zustand.ebene.erkundet und die Erinnerung der Karte
// (systeme/erinnerung.js).
// Komponente in den Daten: sicht: { reichweite: 6, imFinstern? } (imFinstern: so weit sieht das Wesen auf finstere
// Felder mindestens, Vorgabe regeln.licht.imFinstern; Modifikatorziel sichtImFinstern); auf Felder jeder Lichtstufe
// sieht es den Anteil stufe.sichtAnteil seiner Sichtweite (Modifikatorziel sichtAnteil.<stufe>, die Dämmersicht auf
// dämmrig und dunkel, die Nachtsicht auf finster);
// Licht siehe systeme/licht.js

import PreciseShadowcasting from "../../lib/rot/fov/precise-shadowcasting.js";
import { feldIndex, aufDerKarte, abstand } from "../welt/karte.js";
import { sichtdurchlaessig } from "../welt/schichten.js";
import { sichtlinieFrei } from "../welt/geometrie.js";
import { modifiziert } from "../kern/werte.js";
import { gesteuerteEntitaet, istGesteuert, sichtVon, kiVon, entitaetenMitPosition, entitaetenImUmkreis } from "../kern/zustand.js";
import { traegerinnenIds } from "../kern/raumindex.js";
import { alle, anmelden } from "../kern/register.js";
import { erinnerungAuffrischen } from "./erinnerung.js";
import { lichtWirkt, lichtstufeAuf, lichtVon } from "./licht.js";

export const ZUSTAND_AUGEN = "fremde_augen";

export function reichweiteSicht(spiel, entitaet) {
  return modifiziert(spiel, entitaet, "reichweiteSicht", sichtVon(entitaet)?.reichweite ?? 0);
}

export function sichtImFinstern(spiel, entitaet) {
  return modifiziert(spiel, entitaet, "sichtImFinstern", sichtVon(entitaet)?.imFinstern ?? spiel.daten.regeln.licht.imFinstern);
}

// Wie weit ein Wesen auf Felder einer Lichtstufe sieht: der Anteil stufe.sichtAnteil seiner Sichtweite in Prozent, mit
// Modifikatoren auf sichtAnteil.<stufe> (Dämmersicht, Nachtsicht) höchstens 100, abgerundet, nie unter sichtImFinstern
export function sichtAufStufe(spiel, entitaet, stufe) {
  const anteil = stufe.sichtAnteil >= 100 ? 100 : Math.min(100, modifiziert(spiel, entitaet, `sichtAnteil.${stufe.name}`, stufe.sichtAnteil));
  return Math.max(sichtImFinstern(spiel, entitaet), Math.floor((reichweiteSicht(spiel, entitaet) * anteil) / 100));
}

// Sicht eines Wesens je Lichtstufe: { <stufe>: Abstand }
export function sichtJeStufe(spiel, entitaet) {
  return Object.fromEntries(spiel.daten.regeln.licht.stufen.map((stufe) => [stufe.name, sichtAufStufe(spiel, entitaet, stufe)]));
}

// Ob genug Licht auf dem Feld liegt, dass der Betrachter es aus seinem Abstand sieht (sichtAufStufe); weiten:
// sichtJeStufe, falls schon bekannt
export function hellGenug(spiel, betrachter, feld, weiten = null) {
  if (!lichtWirkt(spiel)) return true;
  const stufe = lichtstufeAuf(spiel, feld.x, feld.y);
  const weite = weiten ? weiten[stufe.name] : sichtAufStufe(spiel, betrachter, stufe);
  return abstand(betrachter.position, feld) <= weite;
}

// Leiht das Wesen der gesteuerten Entität seine Augen?
export function leihtAugen(spiel, wesen) {
  const gesteuerteId = gesteuerteEntitaet(spiel.zustand)?.id;
  return (wesen.zustaende || []).some((instanz) => instanz.name === ZUSTAND_AUGEN && instanz.quelleId === gesteuerteId);
}

// Die Wesen der Ebene, durch deren Augen die gesteuerte Entität sieht, IDs aufsteigend
export function fremdeAugen(spiel) {
  return traegerinnenIds(spiel.zustand).map((id) => spiel.zustand.entitaeten[id]).filter((wesen) => wesen?.position && leihtAugen(spiel, wesen));
}

// Offen sind die Augen eines Wesens, das weder schläft noch handlungsunfähig ist
function augenOffen(spiel, wesen) {
  return kiVon(wesen)?.wachzustand !== "schlaeft" && !(wesen.zustaende || []).some((instanz) => spiel.daten.zustaende[instanz.name].handlungsunfaehig);
}

const augenweite = (spiel, wesen) => (augenOffen(spiel, wesen) ? reichweiteSicht(spiel, wesen) : 0);

// Wer mit welcher Sichtweite Augen leiht, als Text, damit die Zustandsprüfung eine Änderung erkennt
const augenBeschreiben = (spiel, augen) => augen.map((wesen) => `${wesen.id}:${augenweite(spiel, wesen)}`).join(" ");

// Ob ein Feld in der Sichtweite der gesteuerten Entität oder ihrer fremden Augen liegt (ohne Sichtlinie und Licht)
export function feldInSichtweite(spiel, feld) {
  const gesteuerte = gesteuerteEntitaet(spiel.zustand);
  if (!gesteuerte?.position) return false;
  return abstand(gesteuerte.position, feld) <= reichweiteSicht(spiel, gesteuerte)
    || fremdeAugen(spiel).some((wesen) => abstand(wesen.position, feld) <= augenweite(spiel, wesen));
}

export function sichtfeldAktualisieren(spiel) {
  const zustand = spiel.zustand;
  const ebene = zustand.ebene;
  const gesteuerte = gesteuerteEntitaet(zustand);
  const sichtbareFelder = new Set();
  // Gelände und dichter Rauch (welt/schichten.js) halten die Sicht auf
  const lichtDurchlaessig = (x, y) => aufDerKarte(ebene, x, y) && sichtdurchlaessig(spiel, x, y);
  const schattenwurf = new PreciseShadowcasting(lichtDurchlaessig, { topology: 8 });
  // dunkle Felder sieht ein Wesen nur aus der Nähe (hellGenug)
  const felderSammeln = (wesen, reichweite, sammeln) => {
    const weiten = lichtWirkt(spiel) ? sichtJeStufe(spiel, wesen) : null;
    schattenwurf.compute(wesen.position.x, wesen.position.y, reichweite, (x, y) => {
      if (aufDerKarte(ebene, x, y) && hellGenug(spiel, wesen, { x, y }, weiten)) sammeln(feldIndex(ebene, x, y));
    });
  };
  felderSammeln(gesteuerte, reichweiteSicht(spiel, gesteuerte), (index) => sichtbareFelder.add(index));
  const augen = fremdeAugen(spiel);
  if (augen.length) {
    const nurFremde = new Set();
    const fremdSammeln = (index) => { if (!sichtbareFelder.has(index)) nurFremde.add(index); };
    for (const wesen of augen) {
      fremdSammeln(feldIndex(ebene, wesen.position.x, wesen.position.y));
      const weite = augenweite(spiel, wesen);
      if (weite > 0) felderSammeln(wesen, weite, fremdSammeln);
    }
    for (const index of nurFremde) sichtbareFelder.add(index);
    zustand.fremdeSicht = { quellen: augenBeschreiben(spiel, augen), felder: [...nurFremde].sort((indexA, indexB) => indexA - indexB) };
  } else delete zustand.fremdeSicht;
  // die bisher sichtbaren Felder halten fest, wie Ninkasi sie zuletzt gesehen hat, die jetzt sichtbaren den heutigen Stand
  const bisher = zustand.sichtbareFelder.filter((index) => !sichtbareFelder.has(index));
  zustand.sichtbareFelder = [...sichtbareFelder].sort((indexA, indexB) => indexA - indexB);
  erinnerungAuffrischen(spiel, bisher);
  erinnerungAuffrischen(spiel, zustand.sichtbareFelder);
  // erkundet heißt einmal wirklich gesehen (für das Auto-Erkunden, eingabe/erkunden.js); ein kartiertes Feld
  // (systeme/erinnerung.js) ist nur erinnert, nicht erkundet
  for (const index of zustand.sichtbareFelder) ebene.erkundet[index] = 1;
  // was nach dem Sehen geschieht, etwa die Wissens-EP für neu gesehene Wesenarten (systeme/wissen.js)
  for (const [, handler] of alle("nachSicht")) handler(spiel);
}

// Beginn und Ende eines Bands, Tod, Schlaf und Erwachen der Trägerin oder eine andere Sichtweite ändern das Sichtfeld
anmelden("zustandspruefungen", "fremde_augen", (spiel) => {
  const { zustand } = spiel;
  if (zustand.vorbei || !gesteuerteEntitaet(zustand)?.position) return false;
  if (augenBeschreiben(spiel, fremdeAugen(spiel)) === (zustand.fremdeSicht?.quellen ?? "")) return false;
  sichtfeldAktualisieren(spiel);
  return true;
});

// Sieht die gesteuerte Entität das Feld mit eigenen Augen, nicht nur durch fremde?
export function istSelbstSichtbar(zustand, x, y) {
  return istSichtbar(zustand, x, y) && !zustand.fremdeSicht?.felder.includes(feldIndex(zustand.ebene, x, y));
}

// Menge zur Liste der sichtbaren Felder, neben dem Zustand gehalten; neu gebaut, wenn die Liste ersetzt wurde oder
// ihre Länge sich geändert hat (die Liste enthält keine doppelten Felder)
const SICHTBARE_MENGEN = new WeakMap();

export function istSichtbar(zustand, x, y) {
  const liste = zustand.sichtbareFelder;
  let eintrag = SICHTBARE_MENGEN.get(liste);
  if (!eintrag || eintrag.laenge !== liste.length) {
    eintrag = { laenge: liste.length, menge: new Set(liste) };
    SICHTBARE_MENGEN.set(liste, eintrag);
  }
  return eintrag.menge.has(feldIndex(zustand.ebene, x, y));
}

// Sieht ein Wesen ein anderes? Ninkasi sieht, was in ihrem Sichtfeld liegt; alle anderen sehen ein Ziel mit freier
// Sichtlinie innerhalb ihrer Sichtweite (auch Ninkasi), wenn genug Licht auf seinem Feld liegt (hellGenug).
export function sieht(spiel, betrachter, ziel) {
  const zustand = spiel.zustand;
  if (!betrachter.position || !ziel.position) return false;
  if (istGesteuert(zustand, betrachter)) return istSichtbar(zustand, ziel.position.x, ziel.position.y);
  const nahGenug = abstand(betrachter.position, ziel.position) <= reichweiteSicht(spiel, betrachter);
  return nahGenug && sichtlinieFrei(spiel, betrachter.position, ziel.position) && hellGenug(spiel, betrachter, ziel.position);
}

// Wen ein Betrachter überhaupt sehen könnte, nach ID: für Ninkasi alle Entitäten mit Position (ihr Sichtfeld steht in
// sichtbareFelder), für alle anderen nur die innerhalb ihrer Sichtweite (räumlicher Index); gesehen ist damit noch nichts
export function kandidatenInSicht(spiel, betrachter) {
  if (istGesteuert(spiel.zustand, betrachter)) return entitaetenMitPosition(spiel.zustand);
  return entitaetenImUmkreis(spiel.zustand, betrachter.position, reichweiteSicht(spiel, betrachter));
}

// Leuchtet die Entität selbst oder mit einem angelegten Gegenstand? (systeme/licht.js)
export function traegtLicht(spiel, entitaet) {
  if (lichtVon(entitaet)) return true;
  return (entitaet.ausgeruestet || []).some((gegenstandId) => lichtVon(spiel.zustand.entitaeten[gegenstandId]));
}
