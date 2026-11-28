// Spielmenü, Bestätigung und das Fenster nach dem Lauf (siehe docs/Oberflaeche.md, Fenster und Unterbrechungen):
// reine Tastenlogik ohne DOM. Alle drei sind Fensterarten im Fensterstapel (eingabe/fenster.js); was sie auslösen,
// geben sie als ergebnis.aktion zurück, src/main.js führt es aus (die Logik kennt kein Menü).
//   menue:        Zustand { gewaehlt }; Pfeile oder j/k bewegen, Enter oder Leertaste bestätigt, ein Klick wählt den
//                 Eintrag gleich, Esc schließt; ohne Buchstaben
//   bestaetigung: Zustand { frage, werte?, aktion }; j oder Enter bestätigt (gibt aktion zurück), n oder Esc schließt;
//                 aktion ist ein Name oder ein Objekt { art, ... } (z.B. { art: "neuesSpiel", stelle })
//   ende:         nach dem Tod Ninkasis: neuer Lauf, zum Titel, Verlauf; in der Arena (nach Sieg oder Tod) statt des
//                 neuen Laufs "nochmal" (dieselbe Aufstellung, nächster Startwert); Esc schließt, Enter öffnet es wieder
// Neustart fragt nach (abschaltbar, Einstellung neustartNachfragen); Hilfe und Einstellungen legen sich über das Menü.

import { BUCHSTABEN, buchstabeDerTaste } from "./inventar.js";
import { fensterartAnmelden } from "./fenster.js";
import { BESTAETIGEN, LEERTASTE, richtungDerTaste, stelleVerschieben } from "./liste.js";
import { einstellungsfensterOeffnen } from "./einstellungsfenster.js";
import { verlaufOeffnen } from "./verlauf.js";
import { istArena } from "../systeme/arena.js";

export const MENUE_EINTRAEGE = ["fortsetzen", "hilfe", "einstellungen", "neustart", "zum_titel", "beenden"];
export const ENDE_EINTRAEGE = ["neustart", "zum_titel", "verlauf"];
export const ENDE_EINTRAEGE_ARENA = ["nochmal", "zum_titel", "verlauf"];

export const endeEintraege = (spiel) => (spiel && istArena(spiel) ? ENDE_EINTRAEGE_ARENA : ENDE_EINTRAEGE);

// Bedienung einer senkrechten Liste wie im Spielmenü (eingabe/liste.js): Pfeile oder j/k bewegen (rundum), Enter oder
// Leertaste wählt das Markierte, mit buchstaben wählt ein Buchstabe seine Zeile direkt (außer j und k).
// Gibt { gewaehlt, waehlen } zurück; waehlen ist die gewählte Stelle oder null.
export function listeBedienen(gewaehlt, anzahl, taste, { buchstaben = true } = {}) {
  const jetzt = Math.min(Math.max(gewaehlt, 0), anzahl - 1);
  const richtung = richtungDerTaste(taste, { vi: true });
  if (richtung === "hoch" || richtung === "runter") return { gewaehlt: stelleVerschieben(jetzt, anzahl, richtung), waehlen: null };
  if (BESTAETIGEN.includes(taste.code) || taste.code === LEERTASTE) return { gewaehlt: jetzt, waehlen: jetzt };
  const buchstabe = buchstaben ? buchstabeDerTaste(taste.code, taste.zeichen) : null;
  const stelle = buchstabe ? BUCHSTABEN.indexOf(buchstabe) : -1;
  if (stelle < 0 || stelle >= anzahl) return { gewaehlt: jetzt, waehlen: null };
  return { gewaehlt: stelle, waehlen: stelle };
}

export function menueOeffnen() {
  return { gewaehlt: 0 };
}

// Was ein Eintrag tut: Ergebnis im Format von fensterTaste; kontext.einstellungen (neustartNachfragen)
function eintragWaehlen(zustand, eintrag, kontext = {}) {
  if (eintrag === "fortsetzen") return { zustand: null };
  if (eintrag === "hilfe") return { zustand, oeffnen: { art: "hilfe", zustand: {} } };
  if (eintrag === "einstellungen") return { zustand, oeffnen: { art: "einstellungen", zustand: einstellungsfensterOeffnen() } };
  if (eintrag === "neustart") {
    if (kontext.einstellungen?.neustartNachfragen === false) return { zustand: null, aktion: "neustart" };
    return { zustand, oeffnen: { art: "bestaetigung", zustand: { frage: "menue.neustart_frage", aktion: "neustart" } } };
  }
  return { zustand: null, aktion: eintrag };
}

export function menueTaste(zustand, taste, kontext = {}) {
  if (taste.code === "Escape") return { zustand: null };
  const { gewaehlt, waehlen } = listeBedienen(zustand.gewaehlt, MENUE_EINTRAEGE.length, taste, { buchstaben: false });
  if (waehlen === null) return { zustand: { gewaehlt } };
  return eintragWaehlen({ gewaehlt }, MENUE_EINTRAEGE[waehlen], kontext);
}

// Klick auf einen Eintrag ({ stelle }): wählt ihn gleich
export function menueKlick(zustand, ziel, kontext = {}) {
  const eintrag = MENUE_EINTRAEGE[ziel.stelle];
  return eintrag ? eintragWaehlen({ gewaehlt: ziel.stelle }, eintrag, kontext) : { zustand };
}

export function bestaetigungTaste(zustand, taste) {
  if (taste.code === "Escape" || taste.code === "KeyN") return { zustand: null };
  if (taste.code === "KeyJ" || taste.code === "KeyY" || BESTAETIGEN.includes(taste.code)) return { zustand: null, aktion: zustand.aktion };
  return { zustand };
}

export function endeOeffnen() {
  return { gewaehlt: 0 };
}

// kontext.spiel: in der Arena andere Einträge (endeEintraege)
export function endeTaste(zustand, taste, kontext = {}) {
  if (taste.code === "Escape") return { zustand: null };
  const eintraege = endeEintraege(kontext.spiel);
  const { gewaehlt, waehlen } = listeBedienen(zustand.gewaehlt, eintraege.length, taste);
  if (waehlen === null) return { zustand: { gewaehlt } };
  if (eintraege[waehlen] === "verlauf") return { zustand: { gewaehlt }, oeffnen: { art: "verlauf", zustand: verlaufOeffnen() } };
  return { zustand: null, aktion: eintraege[waehlen] };
}

fensterartAnmelden("menue", { taste: (zustand, taste, kontext) => menueTaste(zustand, taste, kontext), klick: (zustand, ziel, kontext) => menueKlick(zustand, ziel, kontext) });
fensterartAnmelden("bestaetigung", { taste: (zustand, taste) => bestaetigungTaste(zustand, taste) });
fensterartAnmelden("ende", { taste: (zustand, taste, kontext) => endeTaste(zustand, taste, kontext) });
