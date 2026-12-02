// Makel (siehe docs/Wesen.md, Skills und Lernen; Spieldesign in docs/Charakter.md, Charaktererstellung): in der
// Charaktererstellung gewählte Nachteile gegen zusätzliche Punkte für die Eigenschaften. Ein Makel ist ein Eintrag in
// daten.makel { text, beschreibung, punkte, zustand }; der Lauf nimmt die Wahl als Startoption makel: [name] mit
// (kern/spiel.js neuesSpiel), beim Laufbeginn bekommt Ninkasi je Makel seinen Zustand ohne Dauer. Was der Makel tut,
// steht allein im Zustand (Modifikatoren, Auslöser), so braucht ein neuer Makel keinen Code.

import { anmelden } from "../kern/register.js";
import { zustandSetzen } from "./zustaende.js";

// Grund der Ablehnung einer Wahl oder null; makel: Liste von Namen aus daten.makel, jeder höchstens einmal
export function makelPruefen(daten, makel) {
  if (!Array.isArray(makel) || makel.some((name) => typeof name !== "string")) return "makel muss eine Liste von Namen sein";
  const unbekannt = makel.filter((name) => !daten.makel?.[name]);
  if (unbekannt.length) return `unbekannter Makel ${unbekannt.join(", ")}`;
  if (new Set(makel).size !== makel.length) return "ein Makel ist doppelt gewählt";
  return null;
}

// Zusätzliche Punkte für die Eigenschaften aus den gewählten Makeln
export function makelPunkte(daten, makel = []) {
  return makel.reduce((summe, name) => summe + (daten.makel?.[name]?.punkte ?? 0), 0);
}

// Beim Laufbeginn: je gewähltem Makel sein Zustand an Ninkasi, ohne Dauer (geprüft schon in systeme/lernen.js)
anmelden("laufbeginn", "makel", (spiel, ninkasi) => {
  for (const name of spiel.optionen?.makel ?? []) {
    zustandSetzen(spiel, ninkasi, spiel.daten.makel[name].zustand, { quelleId: ninkasi.id });
  }
});
