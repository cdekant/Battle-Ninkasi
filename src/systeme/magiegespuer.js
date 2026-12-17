// Gespür für Magie (siehe docs/Welt.md, Sicht und Erinnerung, und docs/Wesen.md, Wahrnehmung; Spieldesign in
// docs/Skills.md, Gespür für Magie): Ninkasi spürt Gegenstände und Wesen mit magischen Wirkungen auf Feldern, die sie
// nicht sieht, wie das Spüren der Wesen (spuerkarte in systeme/sinne.js: offene Felder kosten 1, feste
// regeln.wahrnehmung.spuerkostenFest, ohne Licht, gedämpft durch Festes); sie spürt, wo Magie ist, nie welche.
//   reichweiteMagie: Modifikatorziel, Vorgabe 0 (ohne Skill spürt sie keine Magie); bis zu diesen Kosten spürt sie
// Magisch ist (istMagisch):
//   ein Gegenstand mit dem Tag magie oder mit einer gewährten Fähigkeit (ausruestung.faehigkeiten) mit dem Tag magie;
//   ein Wesen, das eine Fähigkeit mit dem Tag magie kennt (eigen oder gewährt, faehigkeitenVon), ein magisches Stück
//   angelegt hat oder einen Zustand mit dem Tag magie trägt. Ein Fluch allein macht nichts magisch (das erkennt die
//   Kennerschaft, systeme/kennen.js).
// Gegenstände: nach jeder Aktualisierung des Sichtfelds (Register nachSicht) schreibt sie die Anzahl der gespürten
//   magischen Stücke in die Erinnerung der Karte (erinnerteDinge[feldindex].gespuerteMagie), auch auf unbekannte Felder;
//   wie beim Gespür für Schätze (systeme/schatzgespuer.js) bleibt ein Feld, auf das sie Gesehenes erinnert, beim
//   Gesehenen, ein gespürtes ohne Magie verliert den Eintrag, und Sehen ersetzt ihn (systeme/erinnerung.js).
// Wesen: der Sinn magie (Art "magisch") im Register sinne, angemeldet in systeme/sinne.js zwischen Sehen und Spüren,
//   damit ein magisches Wesen als magisch gilt, nicht nur als gespürt. Kein Wurf, keine Meldung.

// Nur Module, die systeme/sinne.js ohnehin lädt: sinne.js importiert diese Datei und wird früh geladen, jeder weitere
// Import verschöbe die Reihenfolge der Anmeldungen in allen Registern (Fähigkeiten, Ausrüstung und Zustände daher über
// das Register faehigkeitsquellen und die Daten, nicht über ihre Module)
import { anmelden, alle } from "../kern/register.js";
import { modifiziert } from "../kern/werte.js";
import { gesteuerteEntitaet, entitaetenImUmkreis, entitaetMitId, istWesen } from "../kern/zustand.js";
import { feldIndex } from "../welt/karte.js";
import { feldVonIndex } from "../welt/schichten.js";
import { spuerkarte, spuerwegVon } from "./sinne.js";
import { istSichtbar } from "./sicht.js";

const MAGIE = "magie";

export function reichweiteMagie(spiel, wesen) {
  return Math.max(0, modifiziert(spiel, wesen, "reichweiteMagie", 0));
}

const faehigkeitMagisch = (spiel, name) => (spiel.daten.faehigkeiten?.[name]?.tags || []).includes(MAGIE);

// Ein Gegenstand mit dem Tag magie oder einer gewährten magischen Fähigkeit
export function gegenstandMagisch(spiel, gegenstand) {
  return (gegenstand.tags || []).includes(MAGIE) || (gegenstand.ausruestung?.faehigkeiten || []).some((name) => faehigkeitMagisch(spiel, name));
}

// Ein Wesen mit magischer Fähigkeit (eigen oder gewährt, wie faehigkeitenVon in systeme/faehigkeiten.js), magischem
// Stück am Leib (wie ausgeruestete in systeme/ausruestung.js) oder magischem Zustand
export function wesenMagisch(spiel, wesen) {
  if ((wesen.faehigkeiten || []).some((name) => faehigkeitMagisch(spiel, name))) return true;
  for (const [, quelle] of alle("faehigkeitsquellen")) {
    if (quelle(spiel, wesen).some((eintrag) => faehigkeitMagisch(spiel, eintrag.faehigkeit))) return true;
  }
  if ((wesen.ausgeruestet || []).some((id) => {
    const stueck = entitaetMitId(spiel.zustand, id);
    return stueck?.ausruestung && gegenstandMagisch(spiel, stueck);
  })) return true;
  return (wesen.zustaende || []).some((instanz) => (spiel.daten.zustaende?.[instanz.name]?.tags || []).includes(MAGIE));
}

export function istMagisch(spiel, entitaet) {
  return istWesen(entitaet) ? wesenMagisch(spiel, entitaet) : gegenstandMagisch(spiel, entitaet);
}

// Spürt der Betrachter Magie am Wesen ziel? Innerhalb seiner Reichweite an Kosten, ohne Licht, gedämpft durch Festes
export function spuertMagie(spiel, betrachter, ziel) {
  if (!betrachter.position || !ziel.position || betrachter.id === ziel.id || !istWesen(ziel)) return false;
  const weite = reichweiteMagie(spiel, betrachter);
  return weite > 0 && wesenMagisch(spiel, ziel) && spuerwegVon(spiel, betrachter, ziel.position, weite);
}

// Die Anzahl gespürter magischer Stücke auf einem Feld der Erinnerung setzen (0: entfernen); ein Feld ohne alles fällt weg
function gespuerteMagieSetzen(ebene, index, anzahl) {
  const dinge = ebene.erinnerteDinge[index];
  if (anzahl > 0) {
    ebene.erinnerteDinge[index] = { ...dinge, gespuerteMagie: anzahl };
    return;
  }
  if (!dinge?.gespuerteMagie) return;
  const { gespuerteMagie, ...rest } = dinge;
  if (Object.keys(rest).length) ebene.erinnerteDinge[index] = rest;
  else delete ebene.erinnerteDinge[index];
}

anmelden("nachSicht", "magiegespuer", (spiel) => {
  const zustand = spiel.zustand;
  const gesteuerte = gesteuerteEntitaet(zustand);
  if (!gesteuerte?.position) return;
  const weite = reichweiteMagie(spiel, gesteuerte);
  if (weite === 0) return;
  const ebene = zustand.ebene;
  ebene.erinnerteDinge ??= {};
  // die Spürkarte kann weiter reichen, als dieses Gespür spürt (sinne.js): nur Felder bis weite zählen
  const felder = spuerkarte(spiel, gesteuerte.position, weite);
  // je Feld die Anzahl magischer Stücke (entitaetenImUmkreis liefert getragene nicht, sie haben keine Position)
  const gespuert = new Map();
  for (const gegenstand of entitaetenImUmkreis(zustand, gesteuerte.position, weite)) {
    if (!gegenstand.aufhebbar || !gegenstandMagisch(spiel, gegenstand)) continue;
    const index = feldIndex(ebene, gegenstand.position.x, gegenstand.position.y);
    const kosten = felder.get(index);
    if (kosten === undefined || kosten > weite) continue;
    gespuert.set(index, (gespuert.get(index) ?? 0) + 1);
  }
  for (const [index, kosten] of felder) {
    if (kosten > weite) continue;
    const { x, y } = feldVonIndex(ebene, index);
    if (istSichtbar(zustand, x, y) || ebene.erinnerteDinge[index]?.gegenstaende) continue;
    gespuerteMagieSetzen(ebene, index, gespuert.get(index) ?? 0);
  }
});
