// Rasten bis voll: Ninkasi wartet Schritt für Schritt, bis die Vorräte aus einstellungen.rastenBis voll sind.
// Wie die Reise ohne Timer und ohne DOM, jeder Schritt ist ein gewöhnlicher Befehl "warten"; die Logik kennt kein Rasten.
// Ablauf: { lage, schrittzahl, durst }; durst: Name der Stufe des Dursts beim Beginn (systeme/durst.js), sonst null

import { gesteuerteEntitaet } from "../kern/zustand.js";
import { hoechstwert, hatWert } from "../kern/werte.js";
import { lageErfassen, selbstWahrgenommeneFeinde } from "../systeme/gefahr.js";
import { istHandlungsunfaehig } from "../systeme/zustaende.js";
import { durststufe } from "../systeme/durst.js";
import { rateBeimPegel } from "../systeme/stoffwechsel.js";
import { gefahrAuf } from "../systeme/schichten.js";
import { unterwegsPruefen } from "./reise.js";

// Nüchtern bleibt der Pegel bei 0: ein Vorrat, der dort nicht regeneriert (MP), füllt sich durch Warten nie mehr
function ruhtNuechtern(spiel, gesteuerte, wertName) {
  if (!gesteuerte.stoffwechsel?.regeneration?.[wertName] || gesteuerte.werte.pegel?.aktuell !== 0) return false;
  return rateBeimPegel(spiel, gesteuerte, wertName) <= 0;
}

// Gibt null zurück, solange Warten noch einen Vorrat füllt, sonst "voll" oder "nuechtern" (es fehlt noch etwas, das ohne
// Pegel nicht zurückkommt)
function endeDesRastens(spiel, einstellungen) {
  const gesteuerte = gesteuerteEntitaet(spiel.zustand);
  const offen = einstellungen.rastenBis.filter((wertName) => hatWert(gesteuerte, wertName) && gesteuerte.werte[wertName].aktuell < hoechstwert(spiel, gesteuerte, wertName));
  if (!offen.length) return "voll";
  return offen.every((wertName) => ruhtNuechtern(spiel, gesteuerte, wertName)) ? "nuechtern" : null;
}

// Gibt { ablauf } oder { grund } zurück; grund: "vorbei" | "feinde_in_sicht" (nur ohne rastenTrotzFeinden) | "schon_voll"
// | "nuechtern" (nur noch Vorräte offen, die ohne Pegel nicht zurückkommen) | "gefahr" (auf dem eigenen Feld liegt eine Gefahr: Feuer, gefährliche Oberfläche, Gas ab ihrer Grenze)
// Mit Feinden in Sicht hält es wie die Reise erst bei einem neuen Feind oder bei Schaden (rastenHalt)
export function rastenBeginnen(spiel, einstellungen) {
  if (spiel.zustand.vorbei) return { grund: "vorbei" };
  if (!einstellungen.rastenTrotzFeinden && selbstWahrgenommeneFeinde(spiel).length) return { grund: "feinde_in_sicht" };
  const ende = endeDesRastens(spiel, einstellungen);
  if (ende) return { grund: ende === "voll" ? "schon_voll" : ende };
  const gesteuerte = gesteuerteEntitaet(spiel.zustand);
  if (gefahrAuf(spiel, gesteuerte, gesteuerte.position)) return { grund: "gefahr" };
  return { ablauf: { lage: lageErfassen(spiel), schrittzahl: 0, durst: stufeDesDursts(spiel) } };
}

const stufeDesDursts = (spiel) => durststufe(gesteuerteEntitaet(spiel.zustand))?.name ?? null;

// Gibt { befehl } oder { halt } zurück; halt: "voll", "nuechtern", "vorbei", "handlungsunfaehig", "durst" (eine neue Stufe des Dursts
// beginnt: Rasten macht nur durstiger), "zu_lang" oder eine Gefahrenprüfung
export function naechsterRastschritt(spiel, ablauf, einstellungen) {
  if (spiel.zustand.vorbei) return { halt: "vorbei" };
  if (istHandlungsunfaehig(spiel, gesteuerteEntitaet(spiel.zustand))) return { halt: "handlungsunfaehig" };
  const halt = unterwegsPruefen(spiel, ablauf, einstellungen.rastenHalt);
  if (halt) return { halt };
  const ende = endeDesRastens(spiel, einstellungen);
  if (ende) return { halt: ende };
  if (stufeDesDursts(spiel) !== (ablauf.durst ?? null)) return { halt: "durst" };
  if (ablauf.schrittzahl >= einstellungen.rastenHoechstens) return { halt: "zu_lang" };
  ablauf.schrittzahl++;
  return { befehl: { art: "warten" } };
}
