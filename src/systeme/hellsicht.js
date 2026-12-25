// Hellsicht (siehe docs/Welt.md, Sicht und Erinnerung, und docs/Wesen.md, Wahrnehmung; Spieldesign in docs/Skills.md, Magie,
// Hellsicht): was die Zauber der Schule Ninkasi zeigen, solange ihr Zustand an ihr hält. Er wandert mit ihr mit und wirkt
// ungedämpft durch Wände und ohne Licht, in Feldern Abstand. Modifikatorziele, Vorgabe 0 (die Zustände der Zauber geben sie,
// zustandskraft skaliert sie):
//   hellsichtKarte:    das Gelände im Umkreis wird bekannt, nicht erkundet (kartieren in systeme/erinnerung.js); Festes nur,
//                      wo es an Offenes grenzt, damit massiver Fels unbekannt bleibt
//   hellsichtSchaetze: aufhebbare Gegenstände, ohne ihre Art, als gespürte in die Erinnerung der Karte (die Art, die das
//                      Gespür für Schätze schon kennt, bleibt stehen)
//   hellsichtMagie:    magische Gegenstände ebenso als gespürte Magie; magische Wesen als Sinn hellsicht (Art "geortet"),
//                      angemeldet in systeme/sinne.js als letzter; nur Geortetes ist keine Gefahr (systeme/gefahr.js)
// Geschrieben wird nach jeder Aktualisierung des Sichtfelds (Register nachSicht, vor den Gespüren, die ihre Reichweite
// genauer kennen) und beim Beginn eines Zustands an der gesteuerten Entität. Kein Wurf, keine Meldung.
// Die Fremden Augen (göttlich) stehen in systeme/sicht.js.

// Nur Module, die systeme/sinne.js ohnehin lädt (wie systeme/magiegespuer.js)
import { anmelden } from "../kern/register.js";
import { modifiziert } from "../kern/werte.js";
import { gesteuerteEntitaet, istGesteuert, istWesen, entitaetenImUmkreis } from "../kern/zustand.js";
import { abstand, feldIndex, aufDerKarte } from "../welt/karte.js";
import { feldVonIndex } from "../welt/schichten.js";
import { ACHT_RICHTUNGEN } from "../welt/geometrie.js";
import { istSichtbar } from "./sicht.js";
import { kartieren, gespuertesSetzen } from "./erinnerung.js";
import { gegenstandMagisch, wesenMagisch } from "./magiegespuer.js";
import { offenFuerSpueren } from "./sinne.js";

const weiteVon = (spiel, wesen, ziel) => Math.max(0, modifiziert(spiel, wesen, ziel, 0));

export const reichweiteHellsichtKarte = (spiel, wesen) => weiteVon(spiel, wesen, "hellsichtKarte");
export const reichweiteHellsichtSchaetze = (spiel, wesen) => weiteVon(spiel, wesen, "hellsichtSchaetze");
export const reichweiteHellsichtMagie = (spiel, wesen) => weiteVon(spiel, wesen, "hellsichtMagie");

// Ortet der Betrachter das Wesen ziel als magisch? Innerhalb seiner Reichweite, ungedämpft
export function ortetMagie(spiel, betrachter, ziel) {
  if (!betrachter.position || !ziel.position || betrachter.id === ziel.id || !istWesen(ziel)) return false;
  const entfernung = abstand(betrachter.position, ziel.position);
  return entfernung <= reichweiteHellsichtMagie(spiel, betrachter) && wesenMagisch(spiel, ziel);
}

// Feldindizes im Quadrat um position, auf der Karte
function felderImUmkreis(ebene, position, weite) {
  const felder = [];
  for (let y = Math.max(0, position.y - weite); y <= Math.min(ebene.hoehe - 1, position.y + weite); y++) {
    for (let x = Math.max(0, position.x - weite); x <= Math.min(ebene.breite - 1, position.x + weite); x++) felder.push(feldIndex(ebene, x, y));
  }
  return felder;
}

function karteZeigen(spiel, position, weite) {
  const ebene = spiel.zustand.ebene;
  const lohnt = (index) => {
    const { x, y } = feldVonIndex(ebene, index);
    return offenFuerSpueren(spiel, x, y)
      || ACHT_RICHTUNGEN.some(({ dx, dy }) => aufDerKarte(ebene, x + dx, y + dy) && offenFuerSpueren(spiel, x + dx, y + dy));
  };
  kartieren(spiel, felderImUmkreis(ebene, position, weite).filter(lohnt));
}

// Gegenstände, für die passt gilt, unter feld in die Erinnerung; alsEintrag(anzahl, bisher) gibt den neuen Eintrag. Wie bei
// den Gespüren bleibt ein Feld mit erinnertem Gesehenem beim Gesehenen, ein Feld ohne Stück verliert den Eintrag
function gegenstaendeOrten(spiel, position, weite, feld, passt, alsEintrag) {
  const { zustand } = spiel;
  const ebene = zustand.ebene;
  ebene.erinnerteDinge ??= {};
  const anzahlen = new Map();
  for (const gegenstand of entitaetenImUmkreis(zustand, position, weite)) {
    if (!gegenstand.aufhebbar || !passt(gegenstand)) continue;
    const index = feldIndex(ebene, gegenstand.position.x, gegenstand.position.y);
    anzahlen.set(index, (anzahlen.get(index) ?? 0) + 1);
  }
  for (const index of felderImUmkreis(ebene, position, weite)) {
    const { x, y } = feldVonIndex(ebene, index);
    const bisher = ebene.erinnerteDinge[index];
    if (istSichtbar(zustand, x, y) || bisher?.gegenstaende) continue;
    const anzahl = anzahlen.get(index) ?? 0;
    gespuertesSetzen(ebene, index, feld, anzahl ? alsEintrag(anzahl, bisher?.[feld]) : null);
  }
}

// Schreibt, was die Hellsicht der gesteuerten Entität gerade zeigt
export function hellsichtZeigen(spiel) {
  const gesteuerte = gesteuerteEntitaet(spiel.zustand);
  if (!gesteuerte?.position) return;
  const karte = reichweiteHellsichtKarte(spiel, gesteuerte);
  if (karte > 0) karteZeigen(spiel, gesteuerte.position, karte);
  const schaetze = reichweiteHellsichtSchaetze(spiel, gesteuerte);
  if (schaetze > 0) {
    gegenstaendeOrten(spiel, gesteuerte.position, schaetze, "gespuerteGegenstaende", () => true,
      (anzahl, bisher) => (bisher?.length === anzahl ? bisher : Array.from({ length: anzahl }, () => ({ art: null }))));
  }
  const magie = reichweiteHellsichtMagie(spiel, gesteuerte);
  if (magie > 0) gegenstaendeOrten(spiel, gesteuerte.position, magie, "gespuerteMagie", (gegenstand) => gegenstandMagisch(spiel, gegenstand), (anzahl) => anzahl);
}

anmelden("nachSicht", "hellsicht", hellsichtZeigen);

// Ein Zauber zeigt sofort etwas, nicht erst nach dem nächsten Schritt
anmelden("haken", "zustand_beginnt", (spiel, kontext) => {
  if (istGesteuert(spiel.zustand, spiel.zustand.entitaeten[kontext.zielId])) hellsichtZeigen(spiel);
});
