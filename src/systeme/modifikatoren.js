// Bedingungen am Modifikator und Auren als Modifikatorquelle (siehe docs/Wirkungen.md, Modifikatoren).
//
// Bedingungen (Register "modifikatorbedingungen"): (spiel, entitaet, parameter, umstaende) => true, wenn der Modifikator gilt.
// Jede Bedingung beschreibt ihre Parameter in "parameter" für die Datenprüfung. Bedingungen lesen nur Rohwerte
// (aktuell, grundwert) und rufen modifiziert nicht auf, sonst greift der Schutz in kern/werte.js; Ausnahmen sind
// wert_unter_anteil und die Bedingungen auf Eigenschaften, deren Kreise die Datenprüfung verbietet.
//   pegel_ab { wert }               Pegel mindestens wert (100 = 1 ‰)
//   pegel_unter { wert }            Pegel unter wert, z.B. "nüchtern"
//   wert_unter_prozent { wert, prozent }  aktueller Wert unter prozent des Grundwerts (ohne Modifikatoren)
//   wert_unter_anteil { wert, prozent }   aktueller Wert unter prozent des Höchstwerts mit Skills, Gegenständen und
//                                   Zuständen, wie ihn die Leiste zeigt; nicht an einem Modifikator auf denselben Wert
//   gegenueber_tag { tag }          das Gegenüber der Abfrage (umstaende.gegenueberId) trägt den Tag
//   gegenueber_ahnungslos {}        das Gegenüber ist ahnungslos oder überrascht (istHinterhalt, systeme/wahrnehmung.js)
//   gegenueber_zustand { zustand }  das Gegenüber trägt den Zustand, z.B. Fechten (göttlich) gegen getäuschte Ziele
//   hat_tag { tag }                 die Entität trägt den Tag (tags in den Daten)
//   ohne_tag { tag }                die Entität trägt den Tag nicht, z.B. Gas wirkt nur auf Wesen ohne "anaerob"
//   traegt_tag { tag, anzahl? }     mindestens anzahl (Vorgabe 1) angelegte Gegenstände tragen den Tag (Sets)
//   hat_zustand { zustand }         die Entität trägt den Zustand
//   letzte_aktion { aktion }        die letzte Aktion mit Zeit war diese (letzteAktion, kern/spiel.js), z.B. waffenwechsel
//   ohne_zustand { zustand }        die Entität trägt den Zustand nicht, z.B. damit eine Bossphase nur einmal beginnt
//   anzahl_unter { anzahl, wesen?, linie? }  weniger als anzahl Wesen vom Typ wesen (Vorgabe der eigene) auf der
//                                   Ebene, mit linie: true nur der eigenen Abstammungslinie (topfId, systeme/lernen.js);
//                                   z.B. Obergrenze einer Art für die Teilung
// Bedingungen des Skillsystems (skill_ab, eigenschaft_ab, eigenschaft_unter) stehen in systeme/skills.js; die
// beiden zu Eigenschaften lesen als Ausnahme den wirksamen Wert samt Modifikatoren. waffenlos {} (alle Angriffe tragen
// den Tag waffenlos, keine Waffe in der Hand außer Waffen für die Faust) steht in systeme/kampf.js, handhabung { tag }
// (die Hände halten, was der Tag der Handhabung sagt, etwa einhand_frei) in systeme/ausruestung.js.
//
// Auren (Modifikatorquelle "auren"): an Wesen und Zuständen
//   auren: [{ reichweite, trifft, selbst?, sichtlinie?, modifikatoren }]
//   reichweite: Kreis wie in der Zielauswahl (dx² + dy² <= r·(r+1)), ohne Modifikatoren
//   trifft:     aus Sicht der Trägerin, wie in der Zielauswahl: "feinde" | "verbuendete" | "wesen" | "alle"
//   selbst:     auch die Trägerin (Vorgabe false); sichtlinie: nur mit freier Sichtlinie (Vorgabe false, wirkt durch Wände)
//   In Zuständen skalieren die Modifikatoren der Aura mit Stärke und Verlauf wie die übrigen.
// Quelle der Modifikatoren: "aura:<id der Trägerin>" bzw. "aura:zustand:<nummer>".

import { anmelden } from "../kern/register.js";
import { fraktionVon, istWesen } from "../kern/zustand.js";
import { modifikatorSkaliert, hatWert, hatHoechstwert, hoechstwert } from "../kern/werte.js";
import { traegerinnenIds } from "../kern/raumindex.js";
import { inReichweite, kreis, sichtlinieFrei } from "../welt/geometrie.js";
import { entitaetenAufFeldern, trifftZu } from "./zielauswahl.js";
import { staerkeProzent, istWehrlos } from "./zustaende.js";
import { imKampf } from "./kampfzustand.js";
import { istHinterhalt } from "./wahrnehmung.js";

export function bedingungAnmelden(name, parameterBeschreibung, funktion) {
  funktion.parameter = parameterBeschreibung;
  anmelden("modifikatorbedingungen", name, funktion);
}

const pegelVon = (entitaet) => (hatWert(entitaet, "pegel") ? entitaet.werte.pegel.aktuell : 0);

bedingungAnmelden("pegel_ab", { wert: "ganzzahl" }, (spiel, entitaet, { wert }) => pegelVon(entitaet) >= wert);

bedingungAnmelden("pegel_unter", { wert: "ganzzahl" }, (spiel, entitaet, { wert }) => pegelVon(entitaet) < wert);

bedingungAnmelden("wert_unter_prozent", { wert: "text", prozent: "ganzzahl" }, (spiel, entitaet, parameter) => {
  const wert = entitaet.werte?.[parameter.wert];
  if (!wert || wert.grundwert === undefined) return false;
  return wert.aktuell * 100 < wert.grundwert * parameter.prozent;
});

bedingungAnmelden("wert_unter_anteil", { wert: "text", prozent: "ganzzahl" }, (spiel, entitaet, parameter) => {
  if (!hatWert(entitaet, parameter.wert) || !hatHoechstwert(entitaet, parameter.wert)) return false;
  return entitaet.werte[parameter.wert].aktuell * 100 < hoechstwert(spiel, entitaet, parameter.wert) * parameter.prozent;
});

bedingungAnmelden("gegenueber_tag", { tag: "text" }, (spiel, entitaet, parameter, umstaende) => {
  const gegenueber = spiel.zustand.entitaeten[umstaende.gegenueberId];
  return Boolean(gegenueber?.tags?.includes(parameter.tag));
});

bedingungAnmelden("gegenueber_zustand", { zustand: "zustand" }, (spiel, entitaet, parameter, umstaende) => {
  const gegenueber = spiel.zustand.entitaeten[umstaende.gegenueberId];
  return Boolean(gegenueber && traegtZustand(gegenueber, parameter.zustand));
});

bedingungAnmelden("gegenueber_ahnungslos", {}, (spiel, entitaet, parameter, umstaende) => istHinterhalt(spiel, entitaet, spiel.zustand.entitaeten[umstaende.gegenueberId], umstaende.tags));

bedingungAnmelden("gegenueber_wehrlos", {}, (spiel, entitaet, parameter, umstaende) => istWehrlos(spiel, spiel.zustand.entitaeten[umstaende.gegenueberId]));

// Kampfzustand (systeme/kampfzustand.js), z.B. Rituale nur außerhalb des Kampfes
bedingungAnmelden("im_kampf", {}, (spiel, entitaet) => imKampf(spiel, entitaet));

bedingungAnmelden("ausser_kampf", {}, (spiel, entitaet) => !imKampf(spiel, entitaet));

bedingungAnmelden("hat_tag", { tag: "text" }, (spiel, entitaet, parameter) => Boolean(entitaet.tags?.includes(parameter.tag)));

bedingungAnmelden("ohne_tag", { tag: "text" }, (spiel, entitaet, parameter) => !entitaet.tags?.includes(parameter.tag));

bedingungAnmelden("traegt_tag", { tag: "text", anzahl: "ganzzahl?" }, (spiel, entitaet, parameter) => {
  const mitTag = (entitaet.ausgeruestet || []).filter((id) => spiel.zustand.entitaeten[id]?.tags?.includes(parameter.tag)).length;
  return mitTag >= (parameter.anzahl ?? 1);
});

bedingungAnmelden("letzte_aktion", { aktion: "text" }, (spiel, entitaet, parameter) => entitaet.letzteAktion === parameter.aktion);

// Mindestens so viele Feinde auf den Feldern um das Wesen, z.B. damit sich ein Rundumschlag lohnt (daten/taktiken.js)
bedingungAnmelden("feinde_daneben", { anzahl: "ganzzahl" }, (spiel, entitaet, parameter) => {
  if (!entitaet.position) return false;
  const felder = kreis(entitaet.position, 1);
  return entitaetenAufFeldern(spiel, felder, { trifft: "feinde", urheberId: entitaet.id, ohneUrheber: true }).length >= parameter.anzahl;
});

const traegtZustand = (entitaet, name) => (entitaet.zustaende || []).some((instanz) => instanz.name === name);

bedingungAnmelden("hat_zustand", { zustand: "zustand" }, (spiel, entitaet, parameter) => traegtZustand(entitaet, parameter.zustand));

bedingungAnmelden("ohne_zustand", { zustand: "zustand" }, (spiel, entitaet, parameter) => !traegtZustand(entitaet, parameter.zustand));

// Eine Linie ist die topfId; wer noch keine hat, ist der Anfang seiner eigenen
const linieVon = (entitaet) => entitaet.topfId ?? entitaet.id;

bedingungAnmelden("anzahl_unter", { anzahl: "ganzzahl", wesen: "wesen?", linie: "wahrheitswert?" }, (spiel, entitaet, parameter) => {
  const typ = parameter.wesen ?? entitaet.typ;
  let gezaehlt = 0;
  for (const andere of Object.values(spiel.zustand.entitaeten)) {
    if (andere.typ !== typ || !istWesen(andere)) continue;
    if (parameter.linie && linieVon(andere) !== linieVon(entitaet)) continue;
    if (++gezaehlt >= parameter.anzahl) return false;
  }
  return true;
});

// Alle Auren einer Trägerin: eigene und die ihrer Zustände, je mit Stärke in Prozent und Quelle
function aurenVon(spiel, traegerin) {
  const ergebnis = (traegerin.auren || []).map((aura) => ({ aura, prozent: 100, quelle: `aura:${traegerin.id}` }));
  for (const instanz of traegerin.zustaende || []) {
    const auren = spiel.daten.zustaende?.[instanz.name]?.auren || [];
    for (const aura of auren) ergebnis.push({ aura, prozent: staerkeProzent(spiel, instanz), quelle: `aura:zustand:${instanz.nummer}` });
  }
  return ergebnis;
}

function auraErreicht(spiel, traegerin, aura, entitaet) {
  if (entitaet === traegerin) return aura.selbst === true;
  if (!inReichweite(traegerin.position, entitaet.position, aura.reichweite)) return false;
  if (!trifftZu(spiel, aura.trifft, { id: traegerin.id, fraktion: fraktionVon(traegerin) ?? null }, entitaet)) return false;
  return !aura.sichtlinie || sichtlinieFrei(spiel, traegerin.position, entitaet.position);
}

// Trägerinnen nach ID, ihre Auren in der Reihenfolge der Daten; die Trägerin braucht eine Position (liegt also nicht im Inventar)
anmelden("modifikatorquellen", "auren", (spiel, entitaet) => {
  if (!entitaet.position) return [];
  const ergebnis = [];
  const entitaeten = spiel.zustand.entitaeten;
  for (const traegerinId of traegerinnenIds(spiel.zustand)) {
    const traegerin = entitaeten[traegerinId];
    for (const { aura, prozent, quelle } of aurenVon(spiel, traegerin)) {
      if (!auraErreicht(spiel, traegerin, aura, entitaet)) continue;
      for (const modifikator of aura.modifikatoren) ergebnis.push({ ...modifikatorSkaliert(modifikator, prozent), quelle });
    }
  }
  return ergebnis;
});
