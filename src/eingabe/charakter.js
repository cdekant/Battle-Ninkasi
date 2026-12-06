// Charakter- und Skillfenster (Taste C; siehe docs/Bedienung.md, Fenster): reine Tastenlogik ohne DOM.
// Fensterart "charakter" im Fensterstapel (eingabe/fenster.js), Zustand { gewaehlt }:
//   gewaehlt: Schlüssel der gewählten Zeile ("set:<set>" oder "skill:<name>", siehe skillzeilen) oder null für den
//   ersten Skill.
// Die Liste zeigt die Skillgruppen als Überschriften (auch leer), darunter je Set eine Kopfzeile und, wenn das Set
//   offen ist, seine sichtbaren Skills (skillgliederung).
//   Pfeil hoch und runter (auch k, j) wählen, Bild auf und ab springen zum vorigen bzw. nächsten Set, Pos1 und Ende an
//   Anfang und Ende; links (h) klappt das Set der Zeile zu, rechts (l) klappt es auf, Enter auf einer Kopfzeile
//   schaltet um; g zeigt oder verbirgt gesperrte Skills, v vollendete. Klappzustand und beide Schalter sind
//   Einstellungen (skillsetsOffen, gesperrteSkillsZeigen, vollendeteSkillsZeigen) und bleiben über Läufe erhalten.
//   EP gibt es nur für volle Stufen: Enter lernt bis zur nächsten Stufe, Umschalt+Enter bis zur höchsten, die die EP
//   bezahlen (Befehl lernen, ohne Spielzeit), die Leertaste wie Enter; reichen die EP nicht, nennt das Log den Grund.
//   Esc schließt. Was Enter täte, zeigt das Fenster vorher (zielstufe, lernvorschau in systeme/skills.js).

import { spielerin } from "../kern/zustand.js";
import { skillUebersicht, bezahlbareStufe, lernenGrund, HOECHSTE_STUFE } from "../systeme/skills.js";
import { richtungDerTaste } from "./liste.js";
import { fensterartAnmelden } from "./fenster.js";

const TASTEN_BESTAETIGEN = ["Enter", "NumpadEnter", "Space"];

export function charakterfensterOeffnen() {
  return { gewaehlt: null };
}

// Sichtbar ist ein Skill, der nicht gesperrt ist; vollendete und gesperrte nur mit der Einstellung. Nicht gefundene
// (freischaltung) fehlen schon in der Übersicht und erscheinen nie.
export function skillSichtbar(eintrag, einstellungen = {}) {
  if (!eintrag.gesperrt) return true;
  if (eintrag.gesperrt === "hoechststufe") return Boolean(einstellungen.vollendeteSkillsZeigen);
  return Boolean(einstellungen.gesperrteSkillsZeigen);
}

// Offen ist ein Set nach der gemerkten Wahl, ohne Wahl, wenn darin schon ein Skill gelernt ist
function setOffen(set, eintraegeDesSets, einstellungen) {
  return einstellungen.skillsetsOffen?.[set] ?? eintraegeDesSets.some((eintrag) => eintrag.stufe > 0);
}

// Zeilen eines Sets: { art: "set", schluessel, set, offen, gelernt, anzahl, verborgen }, darunter bei offenem Set
// { art: "skill", schluessel, set, eintrag } für jeden sichtbaren Skill. anzahl zählt die gefundenen Skills des Sets,
// gelernt die mit Stufe über 0, verborgen die nicht sichtbaren.
function zeilenDesSets(set, eintraege, einstellungen) {
  const sichtbare = eintraege.filter((eintrag) => skillSichtbar(eintrag, einstellungen));
  const offen = setOffen(set, eintraege, einstellungen);
  const kopf = {
    art: "set", schluessel: `set:${set}`, set, offen,
    gelernt: eintraege.filter((eintrag) => eintrag.stufe > 0).length,
    anzahl: eintraege.length,
    verborgen: eintraege.length - sichtbare.length,
  };
  return [kopf, ...(offen ? sichtbare.map((eintrag) => ({ art: "skill", schluessel: `skill:${eintrag.name}`, set, eintrag })) : [])];
}

// Gliederung der Liste nach Skillgruppen (daten.skillgruppen, in ihrer Reihenfolge, auch ohne Sets):
// [{ gruppe, text, zeilen }], die Sets einer Gruppe in deren Reihenfolge; Sets ohne Gruppe (nur in Tests) folgen in
// einer letzten Gruppe ohne Namen (gruppe und text null). Gewählt werden nur die Zeilen, die Gruppen sind Überschriften.
export function skillgliederung(uebersicht, einstellungen = {}, skillgruppen = {}) {
  const sets = [];
  for (const eintrag of uebersicht) if (!sets.includes(eintrag.set)) sets.push(eintrag.set);
  const zeilenZu = (setsDerGruppe) => setsDerGruppe.filter((set) => sets.includes(set))
    .flatMap((set) => zeilenDesSets(set, uebersicht.filter((eintrag) => eintrag.set === set), einstellungen));
  const gliederung = Object.entries(skillgruppen).map(([gruppe, eintrag]) => ({ gruppe, text: eintrag.text, zeilen: zeilenZu(eintrag.sets || []) }));
  const ohneGruppe = sets.filter((set) => !Object.values(skillgruppen).some((eintrag) => (eintrag.sets || []).includes(set)));
  if (ohneGruppe.length) gliederung.push({ gruppe: null, text: null, zeilen: zeilenZu(ohneGruppe) });
  return gliederung;
}

// Alle wählbaren Zeilen der Liste in der Reihenfolge der Anzeige
export function skillzeilen(uebersicht, einstellungen = {}, skillgruppen = {}) {
  return skillgliederung(uebersicht, einstellungen, skillgruppen).flatMap((gruppe) => gruppe.zeilen);
}

// Stelle der gewählten Zeile: ohne Wahl der erste Skill (sonst die erste Zeile); ist der gewählte Skill verborgen oder
// sein Set zu, die Kopfzeile seines Sets (das Set steht in der Übersicht)
export function gewaehlteStelle(zeilen, gewaehlt, uebersicht = []) {
  if (!zeilen.length) return null;
  if (gewaehlt === null || gewaehlt === undefined) return Math.max(0, zeilen.findIndex((zeile) => zeile.art === "skill"));
  const stelle = zeilen.findIndex((zeile) => zeile.schluessel === gewaehlt);
  if (stelle >= 0) return stelle;
  const set = uebersicht.find((eintrag) => `skill:${eintrag.name}` === gewaehlt)?.set;
  return Math.max(0, zeilen.findIndex((zeile) => zeile.art === "set" && zeile.set === set));
}

// Zeilen des Fensters im Spiel und die Stelle der gewählten: { uebersicht, gliederung, zeilen, stelle }
export function fensterzeilen(spiel, zustand, einstellungen = {}) {
  const uebersicht = skillUebersicht(spiel, spielerin(spiel.zustand));
  const gliederung = skillgliederung(uebersicht, einstellungen, spiel.daten.skillgruppen);
  const zeilen = gliederung.flatMap((gruppe) => gruppe.zeilen);
  return { uebersicht, gliederung, zeilen, stelle: gewaehlteStelle(zeilen, zustand.gewaehlt, uebersicht) };
}

// Stufe, bis zu der Enter lernt: die nächste, mit Umschalt die höchste bezahlbare (reicht es für keine, die nächste,
// dann lehnt der Befehl mit zu_wenig_ep ab); höchstens Stufe 5
export function zielstufe(spiel, wesen, eintrag, bisHoechste) {
  const naechste = Math.min(eintrag.stufe + 1, HOECHSTE_STUFE);
  return bisHoechste ? Math.max(naechste, bezahlbareStufe(spiel, wesen, eintrag.name)) : naechste;
}

function verteilen(spiel, zustand, eintrag, umschalt) {
  const ninkasi = spielerin(spiel.zustand);
  const stufe = zielstufe(spiel, ninkasi, eintrag, umschalt);
  const grund = lernenGrund(spiel, ninkasi, eintrag.name, stufe);
  if (grund) return { zustand, grund };
  return { zustand, befehl: { art: "lernen", skill: eintrag.name, stufe } };
}

// Set auf- oder zuklappen: neue Einstellungen mit der gemerkten Wahl; die Wahl springt auf die Kopfzeile des Sets
function klappen(zustand, einstellungen, set, offen) {
  const skillsetsOffen = { ...(einstellungen.skillsetsOffen || {}), [set]: offen };
  return { zustand: { ...zustand, gewaehlt: `set:${set}` }, einstellungen: { ...einstellungen, skillsetsOffen } };
}

function schalten(zustand, einstellungen, name) {
  return { zustand, einstellungen: { ...einstellungen, [name]: !einstellungen[name] } };
}

// Verarbeitet eine Taste; gibt { zustand, befehl?, grund?, einstellungen? } zurück
export function charakterTaste(zustand, taste, spiel, einstellungen = {}) {
  const { zeilen, stelle } = fensterzeilen(spiel, zustand, einstellungen);
  const zeile = stelle === null ? null : zeilen[stelle];
  const waehlen = (neueStelle) => {
    if (!zeilen.length) return { zustand };
    return { zustand: { ...zustand, gewaehlt: zeilen[Math.max(0, Math.min(zeilen.length - 1, neueStelle))].schluessel } };
  };
  const kopfstellen = zeilen.flatMap((andere, andereStelle) => (andere.art === "set" ? [andereStelle] : []));
  if (taste.code === "Escape") return { zustand: null };
  if (TASTEN_BESTAETIGEN.includes(taste.code)) {
    if (!zeile) return { zustand };
    if (zeile.art === "set") return klappen(zustand, einstellungen, zeile.set, !zeile.offen);
    return verteilen(spiel, zustand, zeile.eintrag, Boolean(taste.umschalt));
  }
  const richtung = richtungDerTaste(taste, { vi: true });
  if (richtung === "runter") return waehlen(stelle + 1);
  if (richtung === "hoch") return waehlen(stelle - 1);
  if (richtung === "links" && zeile) return klappen(zustand, einstellungen, zeile.set, false);
  if (richtung === "rechts" && zeile) return klappen(zustand, einstellungen, zeile.set, true);
  if (taste.code === "PageDown") return waehlen(kopfstellen.find((kopf) => kopf > stelle) ?? zeilen.length - 1);
  if (taste.code === "PageUp") return waehlen(kopfstellen.findLast((kopf) => kopf < stelle) ?? 0);
  if (taste.code === "Home") return waehlen(0);
  if (taste.code === "End") return waehlen(zeilen.length - 1);
  if (taste.code === "KeyG") return schalten(zustand, einstellungen, "gesperrteSkillsZeigen");
  if (taste.code === "KeyV") return schalten(zustand, einstellungen, "vollendeteSkillsZeigen");
  return { zustand };
}

// Klick auf eine Zeile ({ zeile: Schlüssel }): eine Kopfzeile klappt um, ein Skill wird gewählt, der schon gewählte
// verteilt wie Enter
export function charakterKlick(zustand, ziel, spiel, einstellungen = {}) {
  const { zeilen, stelle } = fensterzeilen(spiel, zustand, einstellungen);
  const zeile = zeilen.find((andere) => andere.schluessel === ziel.zeile);
  if (!zeile) return { zustand };
  if (zeile.art === "set") return klappen(zustand, einstellungen, zeile.set, !zeile.offen);
  if (zeilen[stelle] === zeile) return verteilen(spiel, zustand, zeile.eintrag, false);
  return { zustand: { ...zustand, gewaehlt: zeile.schluessel } };
}

fensterartAnmelden("charakter", {
  taste: (zustand, taste, { spiel, einstellungen }) => charakterTaste(zustand, taste, spiel, einstellungen),
  klick: (zustand, ziel, { spiel, einstellungen }) => charakterKlick(zustand, ziel, spiel, einstellungen),
});
