// Brauschulen (siehe docs/Sude.md, Brauschulen; Spieldesign in docs/Brauen.md, Brauschulen): eine Schule wählt die
// Brauerin am Kessel unter denen, die sie kennt (wesen.brauschulen: [name]); ohne Schule braut sie frei.
// Daten: brauschulen: { <name>: { text, aromen?, modifikatoren? } }; aromen verschieben das Profil wie die einer Kultur
//   (systeme/sud.js sudRechnen), modifikatoren wirken mit dem Namen der Schule als Tag, also nur beim Brauen mit ihr
//   (Abfragen mit schulumstaende, systeme/brauen.js und systeme/trockenbier.js); Skills können später Modifikatoren
//   mit demselben Tag beisteuern.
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
import { aufgedeckteZielgebiete } from "./rezepte.js";

// Umstände einer Abfrage beim Brauen mit einer Schule: ihr Name als Tag (kern/werte.js modifiziert)
export const schulumstaende = (schule) => (schule ? { tags: [schule] } : {});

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
