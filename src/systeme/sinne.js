// Sinne (siehe docs/Wesen.md, Wahrnehmung): wie ein Betrachter ein Ziel wahrnimmt, als Art statt ja oder nein.
// Register "sinne": { art, reichweite(spiel, betrachter), nimmtWahr(spiel, betrachter, ziel) }; die Anmeldereihenfolge
// ist der Vorrang, die erste Art, die wahrnimmt, gilt. Hier angemeldet: sehen (Art "gesehen", systeme/sicht.js), magie
// (Art "magisch", magische Wesen, systeme/magiegespuer.js), spueren (Art "gespuert") und telepathie (Art "telepathisch",
// Wesen mit Psi, ungedämpft, systeme/telepathie.js) und hellsicht (Art "geortet", magische Wesen, ungedämpft,
// systeme/hellsicht.js); Gegenstände spüren das Gespür für Schätze und das für Magie über die Erinnerung der Karte
// (systeme/schatzgespuer.js, systeme/magiegespuer.js).
// Spüren: Komponente spueren: { reichweite } (Modifikatorziel reichweiteSpueren, ohne Komponente 0); ohne Licht, bis
//   zur Reichweite als Kosten über Nachbarfelder: ein offenes Feld (offenFuerSpueren) kostet 1, ein festes (Wand,
//   geschlossene Tür) regeln.wahrnehmung.spuerkostenFest; so spürt es durch Festes, nur weniger weit.
// Spürkarte: für die gesteuerte Entität sucht das Spüren nicht je Ziel, sondern einmal je Feld (spuerkarte, im
//   zwischenspeicher bis zum nächsten Schritt, zur nächsten Ebene, zu einer größeren Reichweite oder bis gelaendeSetzen
//   sie verwirft); alle Gespüre der Ninkasi (Wesen, Schätze, Magie, Fallen) lesen daraus.

import { anmelden, alle } from "../kern/register.js";
import { modifiziert } from "../kern/werte.js";
import { spuerenVon, istGesteuert, istWesen, entitaetenMitPosition, entitaetenImUmkreis } from "../kern/zustand.js";
import { abstand, aufDerKarte, feldIndex, fest } from "../welt/karte.js";
import { gasdurchlaessig } from "../welt/schichten.js";
import { ACHT_RICHTUNGEN, gleichesFeld } from "../welt/geometrie.js";
import { sieht, reichweiteSicht } from "./sicht.js";
import { reichweiteMagie, spuertMagie } from "./magiegespuer.js";
import { reichweiteTelepathie, spuertGeist } from "./telepathie.js";
import { reichweiteHellsichtMagie, ortetMagie } from "./hellsicht.js";

export const WAHRNEHMUNGSARTEN = ["gesehen", "magisch", "gespuert", "telepathisch", "geortet"];

export function reichweiteSpueren(spiel, entitaet) {
  return modifiziert(spiel, entitaet, "reichweiteSpueren", spuerenVon(entitaet)?.reichweite ?? 0);
}

// Offen für das Spüren ist ein Feld, das Gas durchlässt oder für irgendeine Bewegungsart passierbar ist (Wasser,
// Abgrund); fest und gasdicht sind Wände und geschlossene Türen
export function offenFuerSpueren(spiel, x, y) {
  return gasdurchlaessig(spiel, x, y) || !fest(spiel, x, y);
}

// Was es kostet, ein Feld zu spüren: ein offenes 1, ein festes regeln.wahrnehmung.spuerkostenFest (Wand, geschlossene Tür)
function spuerkosten(spiel, x, y) {
  return offenFuerSpueren(spiel, x, y) ? 1 : spiel.daten.regeln.wahrnehmung.spuerkostenFest;
}

// Suche nach Kosten vom Feld von aus bis weite (ein Eimer je Kostenstand): jeder Schritt auf ein Nachbarfeld, auch
// schräg, kostet, was das betretene Feld kostet (spuerkosten), nie weiter als weite Felder vom Start. Ruft beimSchritt(x,
// y, kosten) für jeden Schritt von einem fertigen Feld (mit dessen Kosten) aufs Nachbarfeld; gibt es true zurück, endet
// die Suche mit true. Gibt die fertigen Felder als Map feldindex → Kosten zurück, sonst.
function spuersuche(spiel, von, weite, beimSchritt) {
  const ebene = spiel.zustand.ebene;
  const kostenBis = new Map([[feldIndex(ebene, von.x, von.y), 0]]);
  const eimer = Array.from({ length: weite + 1 }, () => []);
  eimer[0].push(von);
  for (let kosten = 0; kosten <= weite; kosten++) {
    for (const feld of eimer[kosten]) {
      if (kostenBis.get(feldIndex(ebene, feld.x, feld.y)) !== kosten) continue; // später billiger erreicht
      for (const { dx, dy } of ACHT_RICHTUNGEN) {
        const x = feld.x + dx, y = feld.y + dy;
        if (!aufDerKarte(ebene, x, y) || abstand({ x, y }, von) > weite) continue;
        if (beimSchritt?.(x, y, kosten)) return true;
        const neu = kosten + spuerkosten(spiel, x, y);
        const index = feldIndex(ebene, x, y);
        if (neu > weite || (kostenBis.has(index) && kostenBis.get(index) <= neu)) continue;
        kostenBis.set(index, neu);
        eimer[neu].push({ x, y });
      }
    }
  }
  return beimSchritt ? false : kostenBis;
}

// Ob das Spüren vom Feld von das Feld nach mit höchstens weite Kosten erreicht: offene Felder kosten 1, feste mehr
// (spuerkosten), so spürt es durch Wände, nur weniger weit; das Zielfeld selbst kostet immer 1, es muss nicht offen sein;
// auch für die Ahnung von Fallen (systeme/fallen.js)
export function spuerweg(spiel, von, nach, weite) {
  if (gleichesFeld(von, nach)) return true;
  if (abstand(von, nach) > weite) return false;
  return spuersuche(spiel, von, weite, (x, y, kosten) => x === nach.x && y === nach.y && kosten + 1 <= weite);
}

// Alle Felder, die das Spüren vom Feld von mit höchstens weite Kosten erreicht, als Map feldindex → Kosten, der Start
// mit 0 eingeschlossen (wie spuerweg, nur jedes Feld zu seinen eigenen Kosten)
export function spuerfelder(spiel, von, weite) {
  return spuersuche(spiel, von, Math.max(0, weite));
}

// Die Spürkarte vom Feld von: spuerfelder mit mindestens weite, im zwischenspeicher gehalten, solange das Feld, die
// Ebene und das Gelände gleich bleiben (gelaendeSetzen verwirft sie, systeme/gelaende.js) und keine größere Reichweite
// gefragt ist. Die Karte kann weiter reichen als gefragt: Leserinnen vergleichen die Kosten selbst mit ihrer weite.
// Die Kosten bis weite sind in jeder größeren Karte dieselben, denn ein Weg kostet mindestens seinen Abstand, und so
// führt keiner mit höchstens weite Kosten aus dem Umkreis weite hinaus. Nur für ein Feld zugleich gedacht, das der
// gesteuerten Entität; Wesen mit kleinem Spüren suchen je Ziel (spuerweg).
export function spuerkarte(spiel, von, weite) {
  const ebene = spiel.zustand.ebene;
  const gespeichert = spiel.zwischenspeicher.spuerkarte;
  if (gespeichert?.ebene === ebene && gleichesFeld(gespeichert.von, von) && gespeichert.weite >= weite) return gespeichert.felder;
  const felder = spuerfelder(spiel, von, weite);
  spiel.zwischenspeicher.spuerkarte = { ebene, von: { x: von.x, y: von.y }, weite, felder };
  return felder;
}

// spuerweg über die Spürkarte: dieselbe Antwort, ohne neue Suche, solange die Karte gilt; ein Ziel ist erreicht, wenn
// ein Nachbarfeld höchstens weite - 1 kostet (das Zielfeld selbst kostet immer 1)
export function spuerwegUeberKarte(spiel, von, nach, weite) {
  if (gleichesFeld(von, nach)) return true;
  if (weite <= 0 || abstand(von, nach) > weite) return false;
  const ebene = spiel.zustand.ebene;
  const felder = spuerkarte(spiel, von, weite);
  for (const { dx, dy } of ACHT_RICHTUNGEN) {
    const x = nach.x + dx, y = nach.y + dy;
    if (!aufDerKarte(ebene, x, y)) continue;
    const kosten = felder.get(feldIndex(ebene, x, y));
    if (kosten !== undefined && kosten + 1 <= weite) return true;
  }
  return false;
}

// spuerweg für einen Betrachter: die gesteuerte Entität über ihre Spürkarte, alle anderen mit eigener Suche
export function spuerwegVon(spiel, betrachter, nach, weite) {
  return istGesteuert(spiel.zustand, betrachter)
    ? spuerwegUeberKarte(spiel, betrachter.position, nach, weite)
    : spuerweg(spiel, betrachter.position, nach, weite);
}

// Spürt der Betrachter das Ziel? Innerhalb seiner Reichweite an Kosten, ohne Licht, gedämpft durch Festes
export function spuert(spiel, betrachter, ziel) {
  if (!betrachter.position || !ziel.position || betrachter.id === ziel.id) return false;
  const weite = reichweiteSpueren(spiel, betrachter);
  return weite > 0 && spuerwegVon(spiel, betrachter, ziel.position, weite);
}

anmelden("sinne", "sehen", {
  art: "gesehen",
  // Ninkasi sieht, was in ihrem Sichtfeld liegt; ihre Kandidaten sind ohnehin alle mit Position
  reichweite: (spiel, betrachter) => reichweiteSicht(spiel, betrachter),
  nimmtWahr: sieht,
});

// vor dem Spüren, damit ein magisches Wesen als magisch gilt (systeme/magiegespuer.js)
anmelden("sinne", "magie", {
  art: "magisch",
  reichweite: reichweiteMagie,
  nimmtWahr: spuertMagie,
});

anmelden("sinne", "spueren", {
  art: "gespuert",
  reichweite: reichweiteSpueren,
  nimmtWahr: spuert,
});

// nur was Ninkasi sonst nicht wahrnimmt, gilt als telepathisch gespürt (systeme/gefahr.js)
anmelden("sinne", "telepathie", {
  art: "telepathisch",
  reichweite: reichweiteTelepathie,
  nimmtWahr: spuertGeist,
});

// zuletzt, ebenso ohne Gefahr
anmelden("sinne", "hellsicht", {
  art: "geortet",
  reichweite: reichweiteHellsichtMagie,
  nimmtWahr: ortetMagie,
});

// Wie nimmt der Betrachter das Ziel wahr? Die Art des ersten Sinns, der es wahrnimmt ("gesehen", "magisch",
// "gespuert", "telepathisch", "geortet"), sonst null
export function wahrnehmungsart(spiel, betrachter, ziel) {
  for (const [, sinn] of alle("sinne")) if (sinn.nimmtWahr(spiel, betrachter, ziel)) return sinn.art;
  return null;
}

// Nimmt der Betrachter das Ziel auf irgendeine Art wahr?
export function nimmtWahr(spiel, betrachter, ziel) {
  return wahrnehmungsart(spiel, betrachter, ziel) !== null;
}

// Wen ein Betrachter überhaupt wahrnehmen könnte: für die gesteuerte Entität alle mit Position, für alle anderen die
// innerhalb der größten Reichweite ihrer Sinne (räumlicher Index); wahrgenommen ist damit noch nichts
export function kandidatenWahrnehmbar(spiel, betrachter) {
  if (istGesteuert(spiel.zustand, betrachter)) return entitaetenMitPosition(spiel.zustand);
  let weite = 0;
  for (const [, sinn] of alle("sinne")) weite = Math.max(weite, sinn.reichweite(spiel, betrachter));
  return entitaetenImUmkreis(spiel.zustand, betrachter.position, weite);
}

// Die Wesen, die der Betrachter gerade auf genau diese Art wahrnimmt (z.B. "gespuert" für die Anzeige)
export function wesenMitWahrnehmungsart(spiel, betrachter, art) {
  return kandidatenWahrnehmbar(spiel, betrachter)
    .filter((kandidat) => istWesen(kandidat) && kandidat.id !== betrachter.id && wahrnehmungsart(spiel, betrachter, kandidat) === art);
}
