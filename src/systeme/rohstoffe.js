// Rohstoffarten (siehe docs/Sude.md, Rohstoffe; Spieldesign in docs/Skills.md, Rohstoffe): was die Skills der Brauerin aus
// den Grundstoffen einer Art holen. regeln.brauen.rohstoffarten: { <art>: [tag] } ordnet Zutaten über ihre Tags einer Art
// zu (die erste passende); die Art ist der Tag der Abfragen.
// Modifikatorziele:
//   rohstoff.staerke  Prozent (0 bis 100, Grundwert 0) des Rückstands auf zutat.vermaelzt, den ein unvermälzter Rohstoff aufholt
//   rohstoff.ausbeute auf den Extrakt eines Stücks, nach der Stärke; gilt für Sud und Absud
//   rohstoff.wirkung  Prozent (Grundwert 100) auf die Wirkung des Suds, nach dem Anteil der Art
//   rohstoff.wirkung.<name> ebenso, nur auf einen Namen der Wirkung (lp, gestaerkt, mp, pp; systeme/sud.js wirkungsnamenVon)
//   rohstoff.guete    Punkte (Grundwert 0) auf die Güte des Suds, nach dem Anteil der Art
// Der Anteil zählt Stück unter den Grundstoffen, Gewürze zählen nicht; so geben alle Arten der Grundstoffe zusammen nie
// mehr als die stärkste allein, und ein einzelnes Korn hebt keinen ganzen Sud. Die Güte der Gewürze zählt für sich, nach
// ihrem Anteil an allen Stücken, und kommt dazu; auf rohstoff.wirkung haben sie keinen Einfluss.

import { modifiziert } from "../kern/werte.js";
import { brauregeln, wirkungsnamenVon, WIRKUNG_BRAUEN } from "./sud.js";

// Art eines Rohstoffs oder null
export function rohstoffartVon(daten, typ) {
  const tags = daten.gegenstaende[typ]?.tags ?? [];
  return Object.entries(brauregeln(daten).rohstoffarten ?? {}).find(([, arttags]) => arttags.some((tag) => tags.includes(tag)))?.[0] ?? null;
}

// Extrakt eines Stücks, wie ihn die Brauerin herausholt
export function extraktDerBrauerin(spiel, wesen, typ) {
  const { extrakt = 0, vermaelzt = 0 } = spiel.daten.gegenstaende[typ].zutat;
  const art = rohstoffartVon(spiel.daten, typ);
  if (!art) return extrakt;
  const umstaende = { tags: [art] };
  const aufgeholt = Math.max(0, Math.min(100, modifiziert(spiel, wesen, "rohstoff.staerke", 0, umstaende)));
  const staerke = extrakt + Math.floor((Math.max(0, vermaelzt - extrakt) * aufgeholt) / 100);
  return Math.max(0, modifiziert(spiel, wesen, "rohstoff.ausbeute", staerke, umstaende));
}

// Abweichende Extrakte { <typ>: extrakt } für die Rechnung des Suds (systeme/sud.js sudRechnen); null ohne Abweichung
export function extrakteDerBrauerin(spiel, wesen, zutaten) {
  const extrakte = {};
  for (const { typ } of zutaten) {
    const extrakt = extraktDerBrauerin(spiel, wesen, typ);
    if (extrakt !== (spiel.daten.gegenstaende[typ].zutat.extrakt ?? 0)) extrakte[typ] = extrakt;
  }
  return Object.keys(extrakte).length ? extrakte : null;
}

// Mittel von wertJeArt(art) über die Stücke der Grundstoffe, zur Null hin gerundet; Grundstoffe ohne Art zählen 0
function mittelNachAnteil(daten, zutaten, wertJeArt) {
  let summe = 0, stuecke = 0;
  for (const { typ, menge } of zutaten) {
    if (daten.gegenstaende[typ].zutat.art !== "grundstoff") continue;
    const art = rohstoffartVon(daten, typ);
    if (art) summe += wertJeArt(art) * menge;
    stuecke += menge;
  }
  return stuecke ? Math.trunc(summe / stuecke) : 0;
}

// Summe von wertJeArt(art) über die Gewürze nach ihrem Anteil an allen Stücken, zur Null hin gerundet
function gewuerzNachAnteil(daten, zutaten, wertJeArt) {
  let summe = 0, stuecke = 0;
  for (const { typ, menge } of zutaten) {
    stuecke += menge;
    const art = daten.gegenstaende[typ].zutat.art === "gewuerz" ? rohstoffartVon(daten, typ) : null;
    if (art) summe += wertJeArt(art) * menge;
  }
  return stuecke ? Math.trunc(summe / stuecke) : 0;
}

// Modifikatoren der Rohstoffe auf die Wirkung eines Suds: höchstens einer auf alle Namen und einer je Name
export function rohstoffModifikatoren(spiel, wesen, zutaten) {
  return ["", ...wirkungsnamenVon(spiel.daten).map((name) => `.${name}`)].flatMap((endung) => {
    const betrag = mittelNachAnteil(spiel.daten, zutaten, (art) => modifiziert(spiel, wesen, `rohstoff.wirkung${endung}`, 100, { tags: [art] }) - 100);
    return betrag ? [{ ziel: `${WIRKUNG_BRAUEN}${endung}`, art: "prozent", betrag, quelle: "rohstoffe" }] : [];
  });
}

// Punkte der Rohstoffe auf die Güte eines Suds: die der Grundstoffe und die der Gewürze, je für sich gerundet
export function rohstoffGuete(spiel, wesen, zutaten) {
  const gueteJeArt = (art) => modifiziert(spiel, wesen, "rohstoff.guete", 0, { tags: [art] });
  return mittelNachAnteil(spiel.daten, zutaten, gueteJeArt) + gewuerzNachAnteil(spiel.daten, zutaten, gueteJeArt);
}
