// Brauschulen (siehe docs/Sude.md, Brauschulen; Spieldesign in docs/Brauen.md, Brauschulen): eine Schule wählt die
// Brauerin am Kessel unter denen, die sie kennt (wesen.brauschulen: [name]); ohne Schule braut sie frei.
// Daten: brauschulen: { <name>: { text, aromen?, modifikatoren?, gaerungsarten?, nurZutaten?, ausreisser?, launen? } }; aromen verschieben das Profil wie die einer Kultur
//   (systeme/sud.js sudRechnen), modifikatoren wirken mit dem Namen der Schule als Tag, also nur beim Brauen mit ihr
//   (Abfragen mit schulumstaende, systeme/brauen.js); Skills steuern Modifikatoren mit demselben Tag bei.
//   gaerungsarten: nur mit einer Kultur dieser Gärungsarten braut die Schule (Ablehnung schule_gaerungsart), ohne Angabe
//   mit jeder.
//   nurZutaten: Tags; jede Zutat trägt einen davon, sonst braut die Schule nicht (Ablehnung schule_zutaten), ohne
//   Angabe mit allen.
//   ausreisser { chance, praechtig, plus, minus }: ein nicht verdorbener Sud wird mit chance Prozent ein Ausreißer, davon
//   praechtig Prozent nach oben (Wirkung +plus Prozent), der Rest fade (-minus Prozent); Modifikatoren der Brauerin auf
//   ausreisser.praechtig (Punkte) und ausreisser.plus (Punkte).
//   launen { gehalt, zustaende }: ein prächtiger Sud ohne Zusatz trägt mit ausreisser.laune Prozent (Grundwert 0) einen
//   zufälligen dieser Zustände als Zusatz mit diesem Gehalt; gewürfelt in systeme/brauen.js.
// Baustein brauschule_lernen { brauschule }: die Schule kommt zu wesen.brauschulen (Meldung brauschule_gelernt oder
//   brauschule_bekannt).
// Hinweis nach dem Sud: liegt der Punkt in einem Zielgebiet, dessen Bedingungen der Sud verfehlt, meldet
//   bedingungHinweisMelden das erste solche Gebiet als bedingung_verfehlt { wer, zielgebiet (nur aufgedeckt, sonst
//   null), fehlt: { art, verlangt, fremde? } } (die erste fehlende Bedingung); ein verborgenes Gebiet mit der
//   Bedingung rezept zählt nicht, damit sich ein unbekanntes Rezept nicht verrät.

import { anmelden } from "../kern/register.js";
import { melden, bezugAuf } from "../kern/ereignisse.js";
import { bausteinAnmelden } from "../kern/bausteine.js";
import { entitaetMitId } from "../kern/zustand.js";
import { modifiziert } from "../kern/werte.js";
import { aufgedeckteZielgebiete } from "./rezepte.js";
import { fremdeZutaten } from "./sud.js";

// Umstände einer Abfrage beim Brauen mit einer Schule: ihr Name als Tag (kern/werte.js modifiziert)
export const schulumstaende = (schule) => (schule ? { tags: [schule] } : {});

const prozentGrenzen = (wert) => Math.max(0, Math.min(100, wert));

// Ob eine Schule mit dieser Gärungsart braut (siehe Kopf, gaerungsarten); ohne Schule immer
export function schulePasstZurGaerung(daten, schule, gaerungsart) {
  const verlangt = schule ? daten.brauschulen[schule].gaerungsarten : undefined;
  return !verlangt || verlangt.includes(gaerungsart);
}

// Ob eine Schule mit diesen Zutatenarten braut (siehe Kopf, nurZutaten); ohne Schule immer
export function schulePasstZuZutaten(daten, schule, zutatentypen) {
  const verlangt = schule ? daten.brauschulen[schule].nurZutaten : undefined;
  return !verlangt || fremdeZutaten(daten, zutatentypen, verlangt).length === 0;
}

// Ausreißer der Schule mit den Modifikatoren der Brauerin: { praechtig, fade } als Chancen in Prozent je nicht
// verdorbenem Sud, plus und minus in Prozent der Wirkung, laune die Chance in Prozent je prächtigem Sud; null ohne
export function ausreisserDerSchule(spiel, wesen, schule) {
  const schuldaten = schule ? spiel.daten.brauschulen?.[schule] : null;
  if (!schuldaten?.ausreisser) return null;
  const { chance, praechtig, plus, minus } = schuldaten.ausreisser;
  const wert = (ziel, grund) => modifiziert(spiel, wesen, ziel, grund, schulumstaende(schule));
  const nachOben = Math.floor((chance * prozentGrenzen(wert("ausreisser.praechtig", praechtig))) / 100);
  return {
    praechtig: nachOben, fade: chance - nachOben, plus: Math.max(0, wert("ausreisser.plus", plus)), minus,
    laune: schuldaten.launen ? prozentGrenzen(wert("ausreisser.laune", 0)) : 0,
  };
}

export const brauschuleBezug = (daten, name) => ({ name, text: daten.brauschulen[name].text });

// Lernt eine Schule; false, wenn die Brauerin sie schon kennt
export function brauschuleLernen(spiel, wesen, name) {
  const neu = !(wesen.brauschulen || []).includes(name);
  if (neu) wesen.brauschulen = [...(wesen.brauschulen || []), name];
  melden(spiel, neu ? "brauschule_gelernt" : "brauschule_bekannt", { wer: bezugAuf(wesen), brauschule: brauschuleBezug(spiel.daten, name) });
  return neu;
}

bausteinAnmelden("brauschule_lernen", { brauschule: "brauschule" }, (spiel, kontext, parameter) => {
  const wesen = entitaetMitId(spiel.zustand, kontext.zielId);
  if (wesen) brauschuleLernen(spiel, wesen, parameter.brauschule);
}, { brauchtZiel: true });

// Modifikatoren der bekannten Schulen, je mit dem Namen der Schule als Tag
anmelden("modifikatorquellen", "brauschulen", (spiel, wesen) => {
  if (!wesen.brauschulen?.length) return [];
  const ergebnis = [];
  for (const name of wesen.brauschulen) {
    for (const modifikator of spiel.daten.brauschulen?.[name]?.modifikatoren ?? []) ergebnis.push({ ...modifikator, tag: name, quelle: `brauschule:${name}` });
  }
  return ergebnis;
});

// Hinweis zum ersten verfehlten Zielgebiet, das einen geben darf (siehe Kopf): { zielgebiet (Bezug oder null, wenn
// verborgen), fehlt } oder null; verfehlt aus systeme/sud.js verfehlteZielgebiete; auch für die Vorschau
export function bedingungHinweis(spiel, verfehlt) {
  const aufgedeckt = aufgedeckteZielgebiete(spiel);
  const erstes = (verfehlt ?? []).find(({ name }) => aufgedeckt.includes(name) || !spiel.daten.zielgebiete[name].bedingungen?.rezept);
  if (!erstes) return null;
  const zielgebiet = aufgedeckt.includes(erstes.name) ? { name: erstes.name, text: spiel.daten.zielgebiete[erstes.name].text } : null;
  return { zielgebiet, fehlt: structuredClone(erstes.fehlt[0]) };
}

// Meldet den Hinweis (bedingungHinweis) nach dem Sud
export function bedingungHinweisMelden(spiel, wesen, verfehlt) {
  const hinweis = bedingungHinweis(spiel, verfehlt);
  if (hinweis) melden(spiel, "bedingung_verfehlt", { wer: bezugAuf(wesen), ...hinweis });
}
