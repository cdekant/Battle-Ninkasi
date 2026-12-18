// Meditation (siehe docs/Wirkungen.md, Meditation; Spieldesign in docs/Skills.md, Meditation): die Technik meditieren
// (daten/faehigkeiten.js) fasst den Pegel in einen Zustand ohne Dauer, der sich später in einen Buff entlädt.
//   Baustein meditieren { zustand, jePromille, hoechstens } auf das Ziel (die Wirkende selbst): nimmt ihren Pegel bis
//   hoechstens (Hundertstel ‰) und setzt den Zustand mit der Stärke jePromille je ‰ (abgerundet), verrechnet mit den
//   Modifikatoren auf sammlungsstaerke der Trägerin (Meditation, Lehrling); käme keine Stärke heraus, lehnt die
//   Vorabprüfung mit "kein_pegel" ab und nichts geschieht
//   Entladung über die Zustandsfelder entlaedtZu (Zustand) und entlaedtBei (Tag): beim ersten Schaden, den die
//   Trägerin erleidet (Haken nach_schaden), oder bei der ersten Fähigkeit, die sie mit dem Tag wirkt (Haken
//   faehigkeit_gewirkt, vor der Wirkung, also wirkt der Buff schon auf diese Fähigkeit), endet der Zustand mit dem Grund
//   "entladen" und setzt den Zustand aus entlaedtZu mit derselben Stärke

import { anmelden } from "../kern/register.js";
import { modifiziert, hatWert } from "../kern/werte.js";
import { wertAendern, ursprungAus } from "../kern/effekte.js";
import { bausteinAnmelden } from "../kern/bausteine.js";
import { definitionVon, zustandSetzen, zustandBeenden } from "./zustaende.js";

const pegelVon = (wesen) => (hatWert(wesen, "pegel") ? wesen.werte.pegel.aktuell : 0);

// Gefasster Pegel und Stärke der Sammlung, wenn die Trägerin jetzt meditiert
export function sammlungVon(spiel, wesen, parameter) {
  const pegel = Math.min(Math.max(0, pegelVon(wesen)), parameter.hoechstens);
  const grund = Math.floor((pegel * parameter.jePromille) / 100);
  return { pegel, staerke: grund > 0 ? modifiziert(spiel, wesen, "sammlungsstaerke", grund) : 0 };
}

function meditierenVorab(spiel, kontext, parameter) {
  const wesen = spiel.zustand.entitaeten[kontext.zielId];
  return wesen && sammlungVon(spiel, wesen, parameter).staerke > 0 ? null : "kein_pegel";
}

bausteinAnmelden("meditieren", { zustand: "zustand", jePromille: "ganzzahl", hoechstens: "ganzzahl" }, (spiel, kontext, parameter) => {
  const wesen = spiel.zustand.entitaeten[kontext.zielId];
  const { pegel, staerke } = sammlungVon(spiel, wesen, parameter);
  if (staerke <= 0) return;
  wertAendern(spiel, wesen, "pegel", -pegel, ursprungAus(kontext));
  zustandSetzen(spiel, wesen, parameter.zustand, { quelleId: wesen.id, urheberId: wesen.id, staerke, kettentiefe: kontext.kettentiefe });
}, { brauchtZiel: true, vorab: meditierenVorab });

// Entlädt die Zustände der Trägerin mit entlaedtZu; mitTags: nur die, deren entlaedtBei unter den Tags steht
function entladen(spiel, wesen, kettentiefe, mitTags = null) {
  for (const instanz of [...(wesen?.zustaende || [])]) {
    const definition = definitionVon(spiel, instanz.name);
    if (!definition.entlaedtZu || (mitTags && !mitTags.includes(definition.entlaedtBei))) continue;
    zustandBeenden(spiel, wesen, instanz, "entladen", kettentiefe);
    if (!spiel.zustand.entitaeten[wesen.id]) return;
    zustandSetzen(spiel, wesen, definition.entlaedtZu, { quelleId: wesen.id, urheberId: wesen.id, staerke: instanz.staerke, kettentiefe });
  }
}

anmelden("haken", "nach_schaden", (spiel, kontext) => entladen(spiel, spiel.zustand.entitaeten[kontext.zielId], kontext.kettentiefe ?? 0));
anmelden("haken", "faehigkeit_gewirkt", (spiel, kontext) => entladen(spiel, spiel.zustand.entitaeten[kontext.quelleId], kontext.kettentiefe ?? 0, kontext.tags || []));
