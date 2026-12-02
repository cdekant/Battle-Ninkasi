// Eigenheiten (siehe docs/Wesen.md, Skills und Lernen; Spieldesign in docs/Charakter.md, Charaktererstellung): in der
// Charaktererstellung gewählte Makel und Vorzüge. Ein Makel bringt Punkte für die Eigenschaften (punkte > 0), ein Vorzug
// kostet welche (punkte < 0); beide dürfen zweischneidig sein. Eine Eigenheit ist ein Eintrag in
// daten.eigenheiten { text, beschreibung, punkte, zustand }; der Lauf nimmt die Wahl als Startoption
// eigenheiten: [name] mit (kern/spiel.js neuesSpiel), beim Laufbeginn bekommt Ninkasi je Eigenheit ihren Zustand ohne
// Dauer. Was die Eigenheit tut, steht allein im Zustand (Modifikatoren, Auslöser), so braucht eine neue keinen Code.

import { anmelden } from "../kern/register.js";
import { zustandSetzen } from "./zustaende.js";

// Grund der Ablehnung einer Wahl oder null; eigenheiten: Liste von Namen aus daten.eigenheiten, jeder höchstens einmal
export function eigenheitenPruefen(daten, eigenheiten) {
  if (!Array.isArray(eigenheiten) || eigenheiten.some((name) => typeof name !== "string")) return "eigenheiten muss eine Liste von Namen sein";
  const unbekannt = eigenheiten.filter((name) => !daten.eigenheiten?.[name]);
  if (unbekannt.length) return `unbekannte Eigenheit ${unbekannt.join(", ")}`;
  if (new Set(eigenheiten).size !== eigenheiten.length) return "eine Eigenheit ist doppelt gewählt";
  return null;
}

// Punkte für die Eigenschaften aus den gewählten Eigenheiten: Makel geben, Vorzüge nehmen
export function eigenheitenPunkte(daten, eigenheiten = []) {
  return eigenheiten.reduce((summe, name) => summe + (daten.eigenheiten?.[name]?.punkte ?? 0), 0);
}

// Beim Laufbeginn: je gewählter Eigenheit ihr Zustand an Ninkasi, ohne Dauer (geprüft schon in systeme/lernen.js)
anmelden("laufbeginn", "eigenheiten", (spiel, ninkasi) => {
  for (const name of spiel.optionen?.eigenheiten ?? []) {
    zustandSetzen(spiel, ninkasi, spiel.daten.eigenheiten[name].zustand, { quelleId: ninkasi.id });
  }
});
