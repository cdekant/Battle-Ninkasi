// Festhalten (siehe docs/Wirkungen.md, Kontrolle): Losreißen der Gehaltenen und das Ende eines Griffs, wenn die
// Haltende zur Waffe greift. Den Zustand selbst (daten/zustaende.js festgehalten) setzt die Fähigkeit festhalten
// (daten/faehigkeiten.js) oder ein Griff eines Gegners; Bindung an die Quelle und Abstand regelt systeme/zustaende.js.
//   losreissbar: true  am Zustand: ein Schritt der Trägerin wird zum Versuch, sich loszureißen (Vorbild DCSS), mit der
//                Chance regeln.kampf.losreissen und dem Modifikator "losreissen" (Plus, mit den Tags des Zustands);
//                gelingt er, enden alle losreißbaren Zustände mit dem Grund "losgerissen", einen Schritt gibt es dazu
//                nicht; misslingt er, Meldung "losreissen_misslungen"; beides kostet die Zeit eines Schritts.
//                Nur für Wesen, die sich von sich aus bewegen können (eigene Bewegungsart nicht unbeweglich).
//   endetMitWaffe: true  am Zustand: legt die Quelle etwas an und kämpft danach nicht mehr waffenlos (systeme/kampf.js
//                kaempftWaffenlos), enden ihre Zustände dieser Art mit dem Grund "losgelassen"; gehalten wird mit
//                freien Händen
// Baustein griff { effekt, loesen?, nichtSchon? } (Griffe, siehe docs/Wirkungen.md, Kontrolle): wirkt den Effekt nur
//   gegen ein Ziel, das die Quelle selbst festhält (Vorabprüfung "nicht_festgehalten"; als eigener Schritt mit
//   Untereffekt, weil eine Wirkung nur abgelehnt wird, wenn jeder Schritt ablehnt); nichtSchon: "zustand" lehnt ab,
//   solange das Ziel diesen Zustand derselben Quelle trägt (Vorabprüfung "wirkt_schon", damit niemand ein Gewürgtes
//   noch einmal würgt); mit loesen: true endet vor dem Effekt ihr Festhalten am Ziel mit dem Grund "losgelassen" und mit
//   ihm, was daran hängt (gewürgt über endetMit), etwa vor dem Stoß des Schulterwurfs

import { anmelden } from "../kern/register.js";
import { bausteinAnmelden } from "../kern/bausteine.js";
import { effektAnwenden } from "../kern/effekte.js";
import { melden, bezugAuf } from "../kern/ereignisse.js";
import { wurfProzent } from "../kern/wurf.js";
import { modifiziert } from "../kern/werte.js";
import { traegerinnenIds } from "../kern/raumindex.js";
import { eigeneBewegungVon } from "../kern/zustand.js";
import { definitionVon, zustandBeenden } from "./zustaende.js";
import { kaempftWaffenlos } from "./kampf.js";

// Die Instanzen an einem Wesen, von denen es sich losreißen kann
export function losreissbareZustaende(spiel, wesen) {
  return (wesen.zustaende || []).filter((instanz) => definitionVon(spiel, instanz.name).losreissbar);
}

// Ob ein Schritt des Wesens ein Versuch ist, sich loszureißen
export function kannLosreissen(spiel, wesen) {
  return eigeneBewegungVon(wesen) !== "unbeweglich" && losreissbareZustaende(spiel, wesen).length > 0;
}

// Chance in Prozent (0 bis 100), sich mit einem Schritt loszureißen
export function losreissChance(spiel, wesen) {
  const tags = [...new Set(losreissbareZustaende(spiel, wesen).flatMap((instanz) => definitionVon(spiel, instanz.name).tags || []))];
  const chance = modifiziert(spiel, wesen, "losreissen", spiel.daten.regeln.kampf.losreissen, { tags });
  return Math.max(0, Math.min(100, chance));
}

// Ein Versuch, sich loszureißen; true, wenn er gelingt
export function losreissen(spiel, wesen) {
  if (!wurfProzent(spiel, "losreissen", losreissChance(spiel, wesen))) {
    melden(spiel, "losreissen_misslungen", { wer: bezugAuf(wesen) });
    return false;
  }
  for (const instanz of losreissbareZustaende(spiel, wesen)) zustandBeenden(spiel, wesen, instanz, "losgerissen");
  return true;
}

// Die Instanzen des Festhaltens, mit denen die Quelle das Ziel hält
function eigeneGriffe(spiel, quelleId, ziel) {
  return (ziel?.zustaende || []).filter((instanz) => instanz.quelleId === quelleId && definitionVon(spiel, instanz.name).losreissbar);
}

function griffVorab(spiel, kontext, parameter) {
  const ziel = spiel.zustand.entitaeten[kontext.zielId];
  if (!eigeneGriffe(spiel, kontext.quelleId, ziel).length) return "nicht_festgehalten";
  const schon = parameter.nichtSchon && ziel.zustaende.some((instanz) => instanz.name === parameter.nichtSchon && instanz.quelleId === kontext.quelleId);
  return schon ? "wirkt_schon" : null;
}

bausteinAnmelden("griff", { effekt: "effekt", loesen: "wahrheitswert?", nichtSchon: "zustand?" }, (spiel, kontext, parameter) => {
  const ziel = spiel.zustand.entitaeten[kontext.zielId];
  const griffe = eigeneGriffe(spiel, kontext.quelleId, ziel);
  if (!griffe.length) return;
  if (parameter.loesen) for (const instanz of griffe) zustandBeenden(spiel, ziel, instanz, "losgelassen", kontext.kettentiefe);
  if (spiel.zustand.entitaeten[ziel.id]) effektAnwenden(spiel, parameter.effekt, kontext);
}, { brauchtZiel: true, vorab: griffVorab });

// Greift die Haltende zur Waffe, lässt sie los
anmelden("haken", "gegenstand_benutzt", (spiel, kontext) => {
  if (kontext.art !== "anlegen") return;
  const haltende = spiel.zustand.entitaeten[kontext.quelleId];
  if (!haltende || kaempftWaffenlos(spiel, haltende)) return;
  for (const traegerinId of traegerinnenIds(spiel.zustand)) {
    const traegerin = spiel.zustand.entitaeten[traegerinId];
    for (const instanz of [...(traegerin?.zustaende || [])]) {
      if (instanz.quelleId === haltende.id && definitionVon(spiel, instanz.name).endetMitWaffe) zustandBeenden(spiel, traegerin, instanz, "losgelassen");
    }
  }
});
