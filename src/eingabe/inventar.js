// Inventarfenster (siehe docs/Bedienung.md, Eingabe): reine Tastenlogik ohne DOM, damit sie testbar ist.
// Fenster-Zustand der Anzeige (nicht im Spielzustand): null (zu) oder
//   { gewaehlt: null | gegenstandId, absicht?, absud?, reiter?, sortierung?, kultur? }
//   absicht:    "fallenlassen", "werfen" oder "bestreichen" (dann ist absud der Absud, den die Wahl aufträgt)
//   reiter:     "alles" (Vorgabe), "getraenke" (trinkbar) oder "kulturen" (die Kulturen der gesteuerten
//               Entität, nur zum Lesen, kultur ist die gewählte); Pfeile links und rechts wechseln, mit Absicht ohne
//               Kulturen; Buchstaben, Pfeile und Klicks zählen in der Liste des Reiters
//   sortierung: der Getränke, "gepaeck" (Vorgabe), "wirkung" (nach der stärksten Wirkung gruppiert) oder "menge"
//               (absteigend); Umschalt+S wechselt im Reiter Getränke
//   leiste:     true nach Umschalt+Q: die nächste Ziffer legt den gewählten Gegenstand auf diesen Platz der aktiven
//               Leiste, jede andere Taste bricht ab
//   zu:                 Taste i öffnet; d und w öffnen mit absicht "fallenlassen" bzw. "werfen"
//   offen:              a bis z, dann 0 bis 9 wählen immer den Gegenstand an dieser Stelle des Reiters (36 Stellen,
//                       INVENTARTASTEN; ein Inventar hat keine Höchstzahl an Stapeln, darüber nur Pfeile und Klicks),
//                       auch wenn schon einer gewählt ist; Esc nimmt die Wahl zurück, dann schließt es (i schließt nicht,
//                       i ist die 9. Stelle); im Reiter Getränke wechselt Umschalt+S die Sortierung;
//                       mit absicht lässt die Taste den Gegenstand gleich fallen bzw. wirft ihn; nach dem
//                       Fallenlassen bleibt das Fenster mit der Absicht offen, für das nächste Stück
//   offen, gewählt:     Handlungen mit Umschalt: T trinken, L lesen, A anlegen oder ablegen (je nachdem), F fallen lassen
//                       (der ganze Stapel), W werfen (schließt und gibt die Auswahl für den Zielmodus zurück,
//                       eingabe/zielmodus.js), B auf einem Absud: bestreichen, das Fenster wählt dann mit Absicht
//                       "bestreichen" das Stück (systeme/bestreichen.js), X auf einem bestrichenen Stück: den Anstrich
//                       abwischen, Q und dann eine Ziffer legt die Art auf diesen Platz der aktiven Leiste, Entf nimmt
//                       sie von allen Leisten (ergebnis.leiste, eingabe/schnellleiste.js), Enter die Standardhandlung
//                       (trinken, wenn trinkbar, lesen, wenn lesbar, sonst anlegen oder ablegen, wenn ausrüstbar);
//                       lesen, anlegen und ablegen lassen das Fenster offen und den Gegenstand gewählt, fallen lassen
//                       lässt es offen ohne Wahl, trinken schließt es; liegt der gewählte Gegenstand nicht mehr im
//                       Gepäck (die letzte Rolle ist gelesen, der Stapel liegt am Boden), gilt nichts als gewählt
// Pfeile hoch und runter wählen den nächsten Gegenstand (rundum, eingabe/liste.js), Leertaste wirkt wie Enter; mit Absicht
//   wählen die Pfeile nur, Enter oder Leertaste lassen den gewählten fallen bzw. werfen ihn, Buchstaben und Ziffern wirken
//   gleich
// Maus (klick mit { stelle }): wählt die Zeile; mit Absicht wirkt sie gleich; die schon gewählte Zeile wirkt wie Enter;
//   { reiter } wechselt den Reiter, { gegenstandId } (ein Platz im Schema der Ausrüstung) wählt das angelegte Stück
// Buchstaben gelten nach dem Zeichen der Taste (KeyboardEvent.key), so passen sie zu jeder Tastaturbelegung;
// ohne Zeichen (Tests, Bot) nach dem Tastencode der US-Belegung, groß mit Umschalt. Groß ist eine Handlung, nie eine Stelle,
// so gibt es keine Überschneidung zwischen Wählen und Handeln.

import { gesteuerteEntitaet, entitaetMitId } from "../kern/zustand.js";
import { wirkungBerechnen } from "../systeme/sud.js";
import { istAngelegt } from "../systeme/ausruestung.js";
import { fensterartAnmelden } from "./fenster.js";
import { platzDerTaste } from "./aktionskatalog.js";
import { BESTAETIGEN, LEERTASTE, richtungDerTaste, stelleVerschieben } from "./liste.js";

export const ABSICHTEN = ["fallenlassen", "werfen", "bestreichen"];

export const REITER = ["alles", "getraenke", "kulturen"];

export const SORTIERUNGEN = ["gepaeck", "wirkung", "menge"];

export const BUCHSTABEN = "abcdefghijklmnopqrstuvwxyz";

// Stellen im Inventar und bei den Kulturen: erst die Buchstaben, dann die Ziffern 0 bis 9
export const INVENTARTASTEN = `${BUCHSTABEN}0123456789`;

// Buchstabe a bis z einer Taste oder null; zeichen ist KeyboardEvent.key
export function buchstabeDerTaste(tastencode, zeichen) {
  if (typeof zeichen === "string" && zeichen.length === 1) {
    const klein = zeichen.toLowerCase();
    return BUCHSTABEN.includes(klein) ? klein : null;
  }
  return /^Key([A-Z])$/.exec(tastencode)?.[1]?.toLowerCase() ?? null;
}

// Stelle in INVENTARTASTEN einer Taste oder -1: nach dem Zeichen (ein großer Buchstabe ist keine Stelle); ohne Zeichen
// nach dem Tastencode (KeyA bis KeyZ ohne Umschalt, Digit0 bis Digit9)
export function inventarstelleDerTaste(tastencode, zeichen, umschalt = false) {
  if (typeof zeichen === "string" && zeichen.length === 1) return INVENTARTASTEN.indexOf(zeichen);
  const buchstabe = /^Key([A-Z])$/.exec(tastencode)?.[1];
  if (buchstabe) return umschalt ? -1 : BUCHSTABEN.indexOf(buchstabe.toLowerCase());
  const ziffer = /^Digit([0-9])$/.exec(tastencode)?.[1];
  return ziffer && !umschalt ? INVENTARTASTEN.indexOf(ziffer) : -1;
}

// Handlung einer Taste mit Umschalt als kleiner Buchstabe a bis z oder null: nach dem Zeichen ein großer Buchstabe,
// ohne Zeichen KeyA bis KeyZ mit Umschalt
export function handlungDerTaste(tastencode, zeichen, umschalt = false) {
  if (typeof zeichen === "string" && zeichen.length === 1) {
    const klein = zeichen.toLowerCase();
    return zeichen !== klein && BUCHSTABEN.includes(klein) ? klein : null;
  }
  const buchstabe = /^Key([A-Z])$/.exec(tastencode)?.[1];
  return buchstabe && umschalt ? buchstabe.toLowerCase() : null;
}

const reiterVon = (fenster) => fenster.reiter ?? "alles";

const istGetraenk = (gegenstand) => Boolean(gegenstand.trinkbar);

// Stärkste Wirkung und Summe der Wirkungen eines Getränks für die Sortierung: ein Sud nach seinen Mengen
// (systeme/sud.js), ein Absud nach Richtung, Pol und Stärke, alles andere ohne
function wirkungZumSortieren(spiel, gegenstand) {
  if (gegenstand.absud) return { art: `absud:${gegenstand.absud.richtung}:${gegenstand.absud.pol}`, menge: gegenstand.absud.grad };
  if (!gegenstand.sud) return { art: null, menge: 0 };
  const wirkung = wirkungBerechnen(spiel.daten, gegenstand.sud);
  const mengen = [...Object.entries(wirkung.mengen), ...wirkung.zustaende.map(({ zustand, menge }) => [zustand, menge])];
  const staerkste = mengen.reduce((beste, eintrag) => (!beste || eintrag[1] > beste[1] ? eintrag : beste), null);
  return { art: staerkste?.[0] ?? null, menge: mengen.reduce((summe, [, menge]) => summe + menge, 0) };
}

// Getränke in der gewählten Sortierung; bei Gleichstand bleibt die Reihenfolge des Gepäcks
function getraenkeSortiert(spiel, gegenstaende, sortierung) {
  if (sortierung !== "wirkung" && sortierung !== "menge") return gegenstaende;
  const mitWirkung = gegenstaende.map((gegenstand) => ({ gegenstand, ...wirkungZumSortieren(spiel, gegenstand) }));
  const nachMenge = (a, b) => b.menge - a.menge;
  // nach Wirkung: gruppiert nach der stärksten, Getränke ohne Wirkung zuletzt, in der Gruppe die stärksten zuerst
  const nachWirkung = (a, b) => (a.art === b.art ? nachMenge(a, b) : a.art === null ? 1 : b.art === null ? -1 : a.art < b.art ? -1 : 1);
  return mitWirkung.sort(sortierung === "wirkung" ? nachWirkung : nachMenge).map(({ gegenstand }) => gegenstand);
}

// Gegenstände in der Liste des Reiters, in der Reihenfolge der Anzeige (im Reiter Kulturen keine)
export function gegenstaendeImReiter(spiel, fenster) {
  const gesteuerte = gesteuerteEntitaet(spiel.zustand);
  const alle = (gesteuerte.inventar || []).map((id) => entitaetMitId(spiel.zustand, id)).filter(Boolean);
  const reiter = reiterVon(fenster);
  if (reiter === "kulturen") return [];
  if (reiter === "getraenke") return getraenkeSortiert(spiel, alle.filter(istGetraenk), fenster.sortierung);
  return alle;
}

// Kulturen der gesteuerten Entität (Schlüssel, siehe docs/Sude.md, Kulturen)
export const kulturenImReiter = (spiel) => gesteuerteEntitaet(spiel.zustand).kulturen ?? [];

// Gegenstand an einer Stelle der Liste des Reiters oder null
export function gegenstandAnStelle(spiel, stelle, fenster = {}) {
  return gegenstaendeImReiter(spiel, fenster)[stelle] ?? null;
}

// Der gewählte Gegenstand, solange er im Gepäck der gesteuerten Entität liegt, sonst null
export function gewaehlterGegenstand(fenster, spiel) {
  if (fenster.gewaehlt === null) return null;
  const imGepaeck = (gesteuerteEntitaet(spiel.zustand).inventar || []).includes(fenster.gewaehlt);
  return imGepaeck ? entitaetMitId(spiel.zustand, fenster.gewaehlt) : null;
}

// Fensterzustand ohne Auswahl, die nicht mehr im Gepäck liegt
function auswahlBereinigt(fenster, spiel) {
  return fenster.gewaehlt !== null && !gewaehlterGegenstand(fenster, spiel) ? { ...fenster, gewaehlt: null } : fenster;
}

// Verarbeitet eine Taste (KeyboardEvent.code, dazu KeyboardEvent.key) bei offenem Fenster;
// gibt { fenster, befehl?, auswahl?, leiste? } zurück
export function inventarTaste(fensterVorher, tastencode, spiel, zeichen, belegung, umschalt = false) {
  const fenster = auswahlBereinigt(fensterVorher, spiel);
  if (reiterVon(fenster) === "kulturen") return kulturenTaste(fenster, tastencode, spiel, zeichen, umschalt);
  // nach Umschalt+Q: eine Ziffer legt auf die Leiste, jede andere Taste bricht nur ab
  if (fenster.leiste) {
    const { leiste, ...ohneLeiste } = fenster;
    const typ = gewaehlterGegenstand(fenster, spiel)?.typ;
    const stelle = typ && belegung ? platzDerTaste(belegung, tastencode) : null;
    return stelle !== null ? { fenster: ohneLeiste, leiste: { belegen: { stelle, platz: { art: "gegenstand", typ } } } } : { fenster: ohneLeiste };
  }
  if (tastencode === "Escape") return { fenster: fenster.gewaehlt !== null ? { ...fenster, gewaehlt: null } : null };
  const richtung = richtungDerTaste({ code: tastencode });
  if (richtung === "links" || richtung === "rechts") return { fenster: reiterWechseln(fenster, richtung) };
  if (richtung === "hoch" || richtung === "runter") {
    const liste = gegenstaendeImReiter(spiel, fenster).map(({ id }) => id);
    const stelle = stelleVerschieben(fenster.gewaehlt === null ? null : liste.indexOf(fenster.gewaehlt), liste.length, richtung);
    return { fenster: stelle === null ? fenster : { ...fenster, gewaehlt: liste[stelle] } };
  }
  if ((zeichen === "S" || (zeichen === undefined && tastencode === "KeyS" && umschalt)) && reiterVon(fenster) === "getraenke") return { fenster: sortierungWechseln(fenster) };
  const wirken = BESTAETIGEN.includes(tastencode) || tastencode === LEERTASTE;
  if (fenster.gewaehlt !== null && wirken) return fenster.absicht ? absichtAusfuehren(fenster, fenster.gewaehlt) : standardhandlung(fenster, spiel);
  if (fenster.gewaehlt !== null && !fenster.absicht) {
    const typ = entitaetMitId(spiel.zustand, fenster.gewaehlt)?.typ;
    if (typ && (tastencode === "Delete" || tastencode === "Backspace")) return { fenster, leiste: { entfernen: { art: "gegenstand", typ } } };
  }
  const buchstabe = handlungDerTaste(tastencode, zeichen, umschalt);
  if (buchstabe === null) return stelleWaehlen(fenster, spiel, inventarstelleDerTaste(tastencode, zeichen, umschalt));
  if (fenster.gewaehlt === null || fenster.absicht) return { fenster };
  const gesteuerte = gesteuerteEntitaet(spiel.zustand);
  if (buchstabe === "q") return { fenster: { ...fenster, leiste: true } };
  if (buchstabe === "t") return { fenster: null, befehl: { art: "trinken", gegenstandId: fenster.gewaehlt } };
  if (buchstabe === "l") return { fenster, befehl: { art: "lesen", gegenstandId: fenster.gewaehlt } };
  if (buchstabe === "w") return { fenster: null, auswahl: { zweck: "werfen", gegenstandId: fenster.gewaehlt } };
  if (buchstabe === "f") return { fenster: { ...fenster, gewaehlt: null }, befehl: { art: "fallenlassen", gegenstandId: fenster.gewaehlt } };
  const gegenstand = entitaetMitId(spiel.zustand, fenster.gewaehlt);
  if (buchstabe === "b" && gegenstand?.absud) return { fenster: { ...fenster, gewaehlt: null, absicht: "bestreichen", absud: gegenstand.id } };
  if (buchstabe === "x" && gegenstand?.bestrichen) return { fenster, befehl: { art: "abwischen", gegenstandId: gegenstand.id } };
  if (buchstabe === "a") {
    const art = istAngelegt(gesteuerte, fenster.gewaehlt) ? "ablegen" : "anlegen";
    return { fenster, befehl: { art, gegenstandId: fenster.gewaehlt } };
  }
  return { fenster };
}

// Den Gegenstand an dieser Stelle des Reiters wählen (auch statt eines schon gewählten), mit Absicht gleich fallen
// lassen oder werfen
function stelleWaehlen(fenster, spiel, stelle) {
  const gegenstand = stelle >= 0 ? gegenstandAnStelle(spiel, stelle, fenster) : null;
  if (!gegenstand) return { fenster };
  if (fenster.absicht) return absichtAusfuehren(fenster, gegenstand.id);
  return { fenster: { ...fenster, gewaehlt: gegenstand.id } };
}

// Nächster Reiter nach links oder rechts, rundum; mit Absicht ohne Kulturen (dort gibt es nichts zu werfen); die
// Auswahl beginnt neu, die Sortierung bleibt
function reiterWechseln(fenster, richtung) {
  const reiter = fenster.absicht ? REITER.filter((name) => name !== "kulturen") : REITER;
  const jetzt = reiter.indexOf(reiterVon(fenster));
  const neu = reiter[(jetzt + (richtung === "rechts" ? 1 : reiter.length - 1)) % reiter.length];
  const { kultur, ...ohneKultur } = fenster;
  return { ...ohneKultur, reiter: neu, gewaehlt: null };
}

// Nächste Sortierung der Getränke, rundum
function sortierungWechseln(fenster) {
  const jetzt = SORTIERUNGEN.indexOf(fenster.sortierung ?? "gepaeck");
  return { ...fenster, sortierung: SORTIERUNGEN[(jetzt + 1) % SORTIERUNGEN.length] };
}

// Reiter Kulturen: nur zum Lesen; Buchstaben und Pfeile wählen eine Kultur, Esc nimmt die Wahl zurück, dann schließt es
function kulturenTaste(fenster, tastencode, spiel, zeichen, umschalt) {
  const kulturen = kulturenImReiter(spiel);
  const kultur = kulturen.includes(fenster.kultur) ? fenster.kultur : null;
  if (tastencode === "Escape") {
    if (!kultur) return { fenster: null };
    const { kultur: weg, ...ohneKultur } = fenster;
    return { fenster: ohneKultur };
  }
  const richtung = richtungDerTaste({ code: tastencode });
  if (richtung === "links" || richtung === "rechts") return { fenster: reiterWechseln(fenster, richtung) };
  if (richtung === "hoch" || richtung === "runter") {
    const stelle = stelleVerschieben(kultur === null ? null : kulturen.indexOf(kultur), kulturen.length, richtung);
    return { fenster: stelle === null ? fenster : { ...fenster, kultur: kulturen[stelle] } };
  }
  const stelle = inventarstelleDerTaste(tastencode, zeichen, umschalt);
  const gewaehlt = stelle >= 0 ? kulturen[stelle] : undefined;
  return { fenster: gewaehlt ? { ...fenster, kultur: gewaehlt } : fenster };
}

// Mit Absicht: den Gegenstand werfen (Zielmodus) oder mit dem gewählten Absud bestreichen, beides schließt das Fenster;
// oder fallen lassen, das Fenster bleibt mit der Absicht und ohne Wahl offen für das nächste Stück
function absichtAusfuehren(fenster, gegenstandId) {
  if (fenster.absicht === "werfen") return { fenster: null, auswahl: { zweck: "werfen", gegenstandId } };
  if (fenster.absicht === "bestreichen") return { fenster: null, befehl: { art: "bestreichen", gegenstandId: fenster.absud, zielId: gegenstandId } };
  return { fenster: { ...fenster, gewaehlt: null }, befehl: { art: "fallenlassen", gegenstandId } };
}

// Enter auf einem gewählten Gegenstand: trinken, wenn trinkbar, lesen, wenn lesbar, sonst anlegen oder ablegen
function standardhandlung(fenster, spiel) {
  const gegenstand = gewaehlterGegenstand(fenster, spiel);
  if (!gegenstand) return { fenster };
  if (gegenstand.trinkbar) return { fenster: null, befehl: { art: "trinken", gegenstandId: gegenstand.id } };
  if (gegenstand.lesbar) return { fenster, befehl: { art: "lesen", gegenstandId: gegenstand.id } };
  if (gegenstand.ausruestung) {
    const art = istAngelegt(gesteuerteEntitaet(spiel.zustand), gegenstand.id) ? "ablegen" : "anlegen";
    return { fenster, befehl: { art, gegenstandId: gegenstand.id } };
  }
  return { fenster };
}

// Klick auf eine Zeile des Gepäcks; gibt dasselbe zurück wie inventarTaste
export function inventarKlick(fensterVorher, ziel, spiel, belegung) {
  const fenster = auswahlBereinigt(fensterVorher, spiel);
  if (ziel.reiter) {
    if (ziel.reiter === reiterVon(fenster) || !REITER.includes(ziel.reiter)) return { fenster };
    const { kultur, ...ohneKultur } = fenster;
    return { fenster: { ...ohneKultur, reiter: ziel.reiter, gewaehlt: null } };
  }
  if (reiterVon(fenster) === "kulturen") {
    const kultur = kulturenImReiter(spiel)[ziel.stelle];
    return { fenster: kultur ? { ...fenster, kultur } : fenster };
  }
  // ein Platz im Schema der Ausrüstung: das angelegte Stück wie eine Zeile der Liste
  const gegenstand = ziel.gegenstandId !== undefined
    ? gewaehlterGegenstand({ gewaehlt: ziel.gegenstandId }, spiel)
    : gegenstandAnStelle(spiel, ziel.stelle, fenster);
  if (!gegenstand) return { fenster };
  if (fenster.gewaehlt === gegenstand.id) return standardhandlung(fenster, spiel);
  if (ziel.gegenstandId !== undefined) return fenster.absicht ? absichtAusfuehren(fenster, gegenstand.id) : { fenster: { ...fenster, gewaehlt: gegenstand.id } };
  if (fenster.absicht) return absichtAusfuehren(fenster, gegenstand.id);
  return { fenster: { ...fenster, gewaehlt: gegenstand.id } };
}

// Als Fensterart im Fensterstapel (eingabe/fenster.js); Zustand { gewaehlt }
fensterartAnmelden("inventar", {
  taste(zustand, taste, { spiel, belegung }) {
    const { fenster, befehl, auswahl, leiste, oeffnen } = inventarTaste(zustand, taste.code, spiel, taste.zeichen, belegung, Boolean(taste.umschalt));
    return { zustand: fenster, ...(befehl && { befehl }), ...(auswahl && { auswahl }), ...(leiste && { leiste }), ...(oeffnen && { oeffnen }) };
  },
  klick(zustand, ziel, { spiel, belegung }) {
    const { fenster, befehl, auswahl, leiste, oeffnen } = inventarKlick(zustand, ziel, spiel, belegung);
    return { zustand: fenster, ...(befehl && { befehl }), ...(auswahl && { auswahl }), ...(leiste && { leiste }), ...(oeffnen && { oeffnen }) };
  },
});
