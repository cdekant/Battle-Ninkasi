// Fähigkeiten (siehe docs/Wirkungen.md, Fähigkeiten): Magie, Psi, Fernkampf und körpereigene Aktionen als Daten.
// Daten (datenproben/faehigkeiten.js):
//   name: { text, beschreibung?, art?, tags?, verbrauch?, material?, zeit?, abklingzeit?, voraussetzungen?, ziel?, wirkung?, zustand?, risiko?,
//           skill?, anforderung?, ausbau? }
//   beschreibung:    Textschlüssel, was sie tut, in Worten ohne Zahlen (Fähigkeitenfenster); im Spielinhalt hat sie jede
//   art:             "aktiv" (Vorgabe) wirkt einmal; "aufrecht" setzt den Zustand an der Wirkenden, erneutes Benutzen beendet ihn
//   verbrauch:       { mp: 10, pp: 5, pegel: 20 } Vorräte; Modifikatoren auf verbrauch.<wert> und verbrauch.alle mit den Tags;
//                    fehlen MP oder PP, deckt der Pegel bis zu mpAusPegel bzw. ppAusPegel Prozent ihrer Kosten, zu
//                    regeln.faehigkeiten.pegelJeMp bzw. pegelJePp je Punkt (Magie allgemein und Psi allgemein, göttlich;
//                    bezahlungVon)
//   material:        [{ typ, anzahl }] Gegenstände aus dem Inventar, werden verbraucht
//   zeit:            Grundkosten in Zeiteinheiten (Vorgabe kosten.faehigkeit der Wirkenden, sonst aktionen.faehigkeit);
//                    Modifikatoren auf kosten.faehigkeit, kosten.alle
//   abklingzeit:     Zeiteinheiten Weltzeit ab dem Wirken, bis die Fähigkeit wieder bereit ist; Modifikatoren auf abklingzeit
//   ohneZeit:        true kostet keine Zeit (Sprint): kein Zug, die Wirkende ist sofort wieder an der Reihe; zwischen
//                    zwei Aktionen mit Zeit höchstens eine ohne (Ablehnung schon_ohne_zeit, Merker ohneZeitGenutzt in
//                    kern/spiel.js befehlAusfuehren); nicht mit dauer
//   voraussetzungen: [{ bedingung, ...parameter }] aus dem Register "modifikatorbedingungen", z.B. pegel_unter (nüchtern)
//   ziel:            Zielart wie in zielAufloesen (systeme/zielauswahl.js); bei "aktiv" Pflicht
//                    Modifikatoren auf reichweite und radius (des Musters) mit den Tags, siehe zielartVon
//   wirkung:         benannter Effekt; mit muster im Ziel auf jede betroffene Entität, bei durchdringendem
//                    Geschoss auf jedes Wesen der Bahn, sonst einmal auf das Ziel (oder das Feld); mit muster trägt sie
//                    den Tag flaeche, mit einer Bahn den Tag geschoss, wie die Bausteine fuer_jedes_ziel und geschoss
//                    (systeme/zielbausteine.js; Deckung und Blocken des Schilds, Entrinnen)
//   zustand:         bei "aufrecht" der Zustand, meist mit unterhalt (MP je Welttick, siehe systeme/zustaende.js)
//   risiko:          Name einer Risikotabelle (daten/risiken.js, datenproben/risiken.js), gewürfelt vor der Wirkung über den Pegel
//   skill:           { name, stufe, risiko } der Skill, den die Fähigkeit verlangt; die Tabelle risiko wird über die
//                    fehlenden Stufen gewürfelt (Fundstück ohne passenden Skill, systeme/skills.js)
//   anforderung:     { eigenschaften: { koerperlichkeit: 15 }, risiko } weiche Anforderung; die Tabelle wird über die
//                    Summe der fehlenden Punkte (wirksame Werte) gewürfelt
//                    Reihenfolge der Würfe: skill, anforderung, risiko; der erste Ausgang mit wirkt: false beendet
//                    Modifikator risiko.<ausgang>: Plus oder Prozent auf die Chance eines Ausgangs (risikochance);
//                    Modifikator risikoverschiebung.<ausgang>: Plus verschiebt die Kurve des Ausgangs nach rechts, x zählt
//                    um so viel weniger (Magie allgemein, Lehrling: Verpatzen erst bei höherem Pegel); beide mit den Tags
//                    Modifikator risikostaerke.<ausgang>: Prozent auf die Stärke des Effekts eines Ausgangs (Ablage
//                    werte.staerkeProzent, Vorgabe 100; wirkt auf Schritte mit mitStaerke, Selbstbeherrschung);
//                    Modifikator risikoumlenkung.<ausgang>: Chance in Prozent, dass der Effekt das einzelne Ziel der
//                    Fähigkeit trifft statt die Wirkende, mit voller Stärke (Selbstbeherrschung, göttlich); beide mit den Tags
//                    Modifikator risikoerstattung.<ausgang>: Prozent des bezahlten Verbrauchs, den ein Ausgang mit
//                    wirkt: false zurückgibt (höchstens 100; Psi allgemein, Meister); Zeit, Abklingzeit und Glimmer
//                    bleiben, Meldung risiko_erstattet
//   ausbau:          [{ wenn, aendert }] Ausbau durch Skills: gilt wenn (Bedingungen an der Wirkenden, z.B. skill_ab),
//                    legt sich aendert flach über die Definition, in Datenreihenfolge (faehigkeitFuer)
//   dauer:           { schritte } lange Aktion (Ritual, Kanalisieren): bezahlt wird am Anfang, jeder Schritt kostet zeit,
//                    Risiko und Wirkung kommen nach dem letzten Schritt (siehe systeme/laufendeAktionen.js); das Ziel
//                    wird dann neu aufgelöst, passt es nicht mehr, verpufft die Wirkung (Meldung "verpufft")
//   beimAbbruch:     Effekt auf die Wirkende, wenn eine lange Aktion abgebrochen wird
//   ankuendigung:    Textschlüssel für den Beginn einer langen Aktion (angekündigter Angriff); die Meldung
//                    "aktion_beginnt" nennt dazu faehigkeit, ankuendigung und die Zielfelder (felder) beim Beginn
//   unterbrechbar:   Liste der Gründe, die die lange Aktion abbrechen: "schaden", "versetzt"; true heißt ["schaden"]
//                    (systeme/laufendeAktionen.js)
// Befehl: { art: "faehigkeit", faehigkeit, ziel?: { x, y } | { id } | { dx, dy } }
// Wesen kennen ihre eigenen Fähigkeiten als Liste: faehigkeiten: ["name"]; dazu kommen gewährte aus dem Register
//   "faehigkeitsquellen" (angelegte Gegenstände mit ausruestung.faehigkeiten, Zustände mit faehigkeiten, Skills mit techniken), solange die
//   Quelle besteht; alle zusammen liefert faehigkeitenVon, nie wesen.faehigkeiten direkt lesen.
//   Abklingen in Weltzeit, je Fähigkeit und nicht je Quelle; schnelles Handeln beschleunigt es nicht:
//   abklingendBis: { name: zeitpunkt } ab diesem Zeitpunkt (zustand.zeit) wieder bereit
// Aufrecht: die Instanz des Zustands merkt sich ausFaehigkeit; fällt die Fähigkeit weg (Gegenstand abgelegt, Zustand
//   vorbei), beendet die Zustandsprüfung "aufrecht_ohne_quelle" sie mit dem Grund "entfernt".
// Lange Aktion: ist die Fähigkeit beim letzten Schritt nicht mehr da, verpufft sie (Grund "nicht_gelernt").
// Baustein faehigkeit_lehren { faehigkeit }: nimmt die Fähigkeit dauerhaft in die eigene Liste des Ziels auf (Meldung
//   faehigkeit_gelernt, schon eigen: faehigkeit_schon_bekannt); nur an Wesen mit einer Liste faehigkeiten.
// Baustein abklingen_beenden { tag }: abklingende Fähigkeiten des Ziels mit diesem Tag sind sofort wieder bereit
//   (Braupaddel, göttlich); Meldung wieder_bereit je Fähigkeit.
// Risikotabelle: [{ name, chance: Kurve in Prozent, wirkt, effekt? }]; ein Wurf, die Ausgänge liegen
//   hintereinander; wirkt: false heißt, die Fähigkeit selbst wirkt nicht; der Verbrauch ist in jedem Fall bezahlt.

import { anmelden, alle } from "../kern/register.js";
import { bausteinAnmelden, wirkungVorab } from "../kern/bausteine.js";
import { modifiziert, hatWert, bedingungenErfuellt, prozentVon } from "../kern/werte.js";
import { effektAnwenden, wertAendern } from "../kern/effekte.js";
import { melden, bezugAuf, hakenAusloesen } from "../kern/ereignisse.js";
import { entitaetMitId, entitaetEntfernen, fraktionVon, grundkostenVon } from "../kern/zustand.js";
import { traegerinnenIds } from "../kern/raumindex.js";
import { wurfGanzzahl, wurfProzent } from "../kern/wurf.js";
import { wertAufKurve } from "../kern/kurven.js";
import { zielAufloesen, entitaetenAufFeldern, zusatzzieleVon } from "./zielauswahl.js";
import { zustandSetzen, zustandBeenden } from "./zustaende.js";
import { aktionBeginnen } from "./laufendeAktionen.js";
import { anzahlVon, einenAbnehmen } from "./inventar.js";
import { stufeVon, fehlendePunkte } from "./skills.js";

export const FAEHIGKEITSARTEN = ["aktiv", "aufrecht"];

export function faehigkeitVon(spiel, name) {
  return spiel.daten.faehigkeiten?.[name] ?? null;
}

// Die Definition, wie sie für diese Wirkende gilt: zutreffende Einträge aus ausbau flach darübergelegt
export function faehigkeitFuer(spiel, wesen, name) {
  const definition = faehigkeitVon(spiel, name);
  if (!definition?.ausbau || !wesen) return definition;
  let ergebnis = definition;
  for (const { wenn, aendert } of definition.ausbau) {
    if (bedingungenErfuellt(spiel, wesen, wenn, umstaendeVon(definition))) ergebnis = { ...ergebnis, ...aendert };
  }
  return ergebnis;
}

// Gewährte Fähigkeiten aller Quellen in der Reihenfolge der Anmeldung: [{ faehigkeit, quelle, gegenstandId? | zustand? }]
export function gewaehrteFaehigkeiten(spiel, wesen) {
  const ergebnis = [];
  for (const [, quelle] of alle("faehigkeitsquellen")) ergebnis.push(...quelle(spiel, wesen));
  return ergebnis;
}

// Alle Fähigkeiten, die das Wesen jetzt kennt: zuerst die eigenen, dann die gewährten, jede einmal
export function faehigkeitenVon(spiel, wesen) {
  const namen = [...(wesen.faehigkeiten || [])];
  for (const { faehigkeit } of gewaehrteFaehigkeiten(spiel, wesen)) if (!namen.includes(faehigkeit)) namen.push(faehigkeit);
  return namen;
}

export function kenntFaehigkeit(spiel, wesen, name) {
  return (wesen.faehigkeiten || []).includes(name) || gewaehrteFaehigkeiten(spiel, wesen).some((eintrag) => eintrag.faehigkeit === name);
}

// Woher eine Fähigkeit kommt: { eigen, quellen: [Einträge der gewährten] } (Anzeige)
export function herkunftDer(spiel, wesen, name) {
  return {
    eigen: (wesen.faehigkeiten || []).includes(name),
    quellen: gewaehrteFaehigkeiten(spiel, wesen).filter((eintrag) => eintrag.faehigkeit === name),
  };
}

const tagsVon = (definition) => definition.tags || [];
const umstaendeVon = (definition) => ({ tags: tagsVon(definition) });

// Zielart einer Fähigkeit für die Wirkende: eine Kopie von definition.ziel, deren reichweite und den radius ihres
// Musters Modifikatoren mit den Tags der Fähigkeit ändern (Zerstörung, göttlich), dazu zusatzziele, wenn sie ein einzelnes
// Wesen oder die Wirkende trifft und Modifikatoren weitere Ziele geben (Basis 0; Segen und Fluch, göttlich); ohne passende Modifikatoren gleich
// den Daten, ohne ziel undefined. Ein Feld als Ziel bekommt durchDieWand, die Weite, in der ein bekanntes Feld ohne Sicht
// genügt (Modifikatorziel durchDieWand, Basis 0; Ortswechsel, göttlich), ein Wesen als Ziel ohneSicht, die Weite, in der ein
// telepathisch gespürtes Wesen ohne Sicht genügt (Modifikatorziel ohneSicht, Basis 0; Telepathie, göttlich). Jeder Leser der Zielart (Prüfen, Wirken, KI, Zielmodus, Vorschau, Ankündigungen) fragt hier.
export function zielartVon(spiel, wesen, definition) {
  const zielart = definition.ziel;
  if (!zielart) return zielart;
  const umstaende = umstaendeVon(definition);
  const ergebnis = { ...zielart };
  if (zielart.reichweite !== undefined) ergebnis.reichweite = Math.max(0, modifiziert(spiel, wesen, "reichweite", zielart.reichweite, umstaende));
  if (zielart.muster?.radius !== undefined) ergebnis.muster = { ...zielart.muster, radius: Math.max(0, modifiziert(spiel, wesen, "radius", zielart.muster.radius, umstaende)) };
  if (zielart.art === "feld") {
    const durchDieWand = modifiziert(spiel, wesen, "durchDieWand", 0, umstaende);
    if (durchDieWand > 0) ergebnis.durchDieWand = durchDieWand;
  }
  if (zielart.art === "wesen") {
    const ohneSicht = modifiziert(spiel, wesen, "ohneSicht", 0, umstaende);
    if (ohneSicht > 0) ergebnis.ohneSicht = ohneSicht;
  }
  if (["selbst", "wesen"].includes(zielart.art) && !zielart.muster) {
    const zusatzziele = modifiziert(spiel, wesen, "zusatzziele", 0, umstaende);
    if (zusatzziele > 0) ergebnis.zusatzziele = zusatzziele;
  }
  return ergebnis;
}

// Verbrauch nach Modifikatoren, z.B. { mp: 9 }
export function verbrauchVon(spiel, wesen, definition) {
  const ergebnis = {};
  for (const [wertName, menge] of Object.entries(definition.verbrauch || {})) {
    ergebnis[wertName] = Math.max(0, modifiziert(spiel, wesen, [`verbrauch.${wertName}`, "verbrauch.alle"], menge, umstaendeVon(definition)));
  }
  return ergebnis;
}

// Vorräte, deren Fehlen der Pegel decken kann: Modifikatorziel des Anteils und Regelwert des Pegels je Punkt
// (regeln.faehigkeiten); Magie allgemein und Psi allgemein, göttlich
const VORRAETE_AUS_PEGEL = [
  { wertName: "mp", anteilZiel: "mpAusPegel", pegelJePunkt: "pegelJeMp" },
  { wertName: "pp", anteilZiel: "ppAusPegel", pegelJePunkt: "pegelJePp" },
];

// Was die Wirkende jetzt bezahlt, z.B. { mp: 9 } oder mit fehlenden MP { mp: 4, pegel: 100 }; null, wenn es nicht reicht.
// Fehlende MP bzw. PP deckt der Pegel bis zu mpAusPegel bzw. ppAusPegel Prozent ihrer Kosten (höchstens 100), je Punkt
// regeln.faehigkeiten.pegelJeMp bzw. pegelJePp; der Pegel muss für alles zusammen reichen, auch einen eigenen Verbrauch
export function bezahlungVon(spiel, wesen, definition) {
  const bezahlung = verbrauchVon(spiel, wesen, definition);
  for (const { wertName, anteilZiel, pegelJePunkt } of VORRAETE_AUS_PEGEL) {
    const kosten = bezahlung[wertName] ?? 0;
    const vorhanden = hatWert(wesen, wertName) ? wesen.werte[wertName].aktuell : 0;
    if (kosten <= vorhanden) continue;
    const anteil = Math.min(100, Math.max(0, modifiziert(spiel, wesen, anteilZiel, 0, umstaendeVon(definition))));
    const fehlend = kosten - vorhanden;
    if (fehlend > Math.floor((kosten * anteil) / 100) || !hatWert(wesen, "pegel")) return null;
    bezahlung[wertName] = vorhanden;
    bezahlung.pegel = (bezahlung.pegel ?? 0) + fehlend * spiel.daten.regeln.faehigkeiten[pegelJePunkt];
  }
  for (const [wertName, menge] of Object.entries(bezahlung)) {
    if (menge > 0 && (!hatWert(wesen, wertName) || wesen.werte[wertName].aktuell < menge)) return null;
  }
  return bezahlung;
}

// Wie viele Zeiteinheiten die Fähigkeit noch abklingt (0 = bereit)
export function zeitBisBereit(spiel, wesen, name) {
  const bereitAb = wesen.abklingendBis?.[name];
  return bereitAb === undefined ? 0 : Math.max(0, bereitAb - spiel.zustand.zeit);
}

// Abklingzeit nach Modifikatoren, 0 ohne
export function abklingzeitVon(spiel, wesen, definition) {
  return Math.max(0, modifiziert(spiel, wesen, "abklingzeit", definition.abklingzeit ?? 0, umstaendeVon(definition)));
}

function abklingenLassen(spiel, wesen, name, definition) {
  const abklingzeit = abklingzeitVon(spiel, wesen, definition);
  if (abklingzeit === 0) return;
  if (!wesen.abklingendBis) wesen.abklingendBis = {};
  wesen.abklingendBis[name] = spiel.zustand.zeit + abklingzeit;
}

export function voraussetzungenErfuellt(spiel, wesen, definition) {
  return bedingungenErfuellt(spiel, wesen, definition.voraussetzungen, umstaendeVon(definition));
}

// Material: je Eintrag so viele Stück aus dem Gepäck (Stapel zählen mit ihrer Anzahl), in der Reihenfolge des Inventars;
// gibt [{ id, stueck }] zurück oder null, wenn etwas fehlt; angelegte Gegenstände sind kein Material
function materialAuswaehlen(spiel, wesen, definition) {
  const gewaehlt = [];
  for (const { typ, anzahl } of definition.material || []) {
    let offen = anzahl;
    for (const id of wesen.inventar || []) {
      const gegenstand = entitaetMitId(spiel.zustand, id);
      if (offen <= 0 || gegenstand?.typ !== typ || (wesen.ausgeruestet || []).includes(id)) continue;
      const stueck = Math.min(offen, anzahlVon(gegenstand));
      gewaehlt.push({ id, stueck });
      offen -= stueck;
    }
    if (offen > 0) return null;
  }
  return gewaehlt;
}

// Der Zustand einer aufrechterhaltenen Fähigkeit, den die Wirkende selbst gesetzt hat
function aufrechteInstanz(wesen, definition) {
  return (wesen.zustaende || []).find((instanz) => instanz.name === definition.zustand && instanz.quelleId === wesen.id) || null;
}

// null, wenn die Fähigkeit jetzt benutzbar ist, sonst der Grund
export function faehigkeitPruefen(spiel, wesen, name, zielangabe) {
  const definition = faehigkeitFuer(spiel, wesen, name);
  if (!definition || !kenntFaehigkeit(spiel, wesen, name)) return "nicht_gelernt";
  if (definition.art === "aufrecht" && aufrechteInstanz(wesen, definition)) return null; // Beenden geht immer
  if (zeitBisBereit(spiel, wesen, name) > 0) return "abklingend";
  if (definition.ohneZeit && wesen.ohneZeitGenutzt) return "schon_ohne_zeit";
  if (!voraussetzungenErfuellt(spiel, wesen, definition)) return "voraussetzung";
  if (!bezahlungVon(spiel, wesen, definition)) {
    for (const [wertName, menge] of Object.entries(verbrauchVon(spiel, wesen, definition))) {
      if (menge > 0 && (!hatWert(wesen, wertName) || wesen.werte[wertName].aktuell < menge)) return `zu_wenig_${wertName}`;
    }
    return "zu_wenig_pegel"; // die MP reichen mit dem Pegel nicht, der Pegel selbst nicht für den Rest
  }
  if (!materialAuswaehlen(spiel, wesen, definition)) return "material_fehlt";
  if (definition.ziel) {
    const aufloesung = zielAufloesen(spiel, wesen, zielartVon(spiel, wesen, definition), zielangabe);
    if (!aufloesung.ok) return aufloesung.grund;
    if (definition.wirkung) {
      const kontext = { quelleId: wesen.id, zielId: aufloesung.zielId ?? null, ursprung: aufloesung.ursprung, zielfeld: aufloesung.zielpunkt };
      const grund = wirkungVorab(spiel, definition.wirkung, kontext);
      if (grund) return grund;
    }
  }
  return null;
}

// Bezahlt Verbrauch und Material; gibt den bezahlten Verbrauch zurück ({ wert: menge })
function kostenBezahlen(spiel, wesen, name, definition) {
  const ursprung = { urheberId: wesen.id, ursache: "faehigkeit", mittel: { art: "faehigkeit", name }, kettentiefe: 0 };
  const bezahlt = {};
  for (const [wertName, menge] of Object.entries(bezahlungVon(spiel, wesen, definition))) {
    if (menge <= 0) continue;
    wertAendern(spiel, wesen, wertName, -menge, ursprung);
    bezahlt[wertName] = menge;
  }
  for (const { id, stueck } of materialAuswaehlen(spiel, wesen, definition)) {
    for (let i = 0; i < stueck; i++) entitaetEntfernen(spiel.zustand, einenAbnehmen(spiel, wesen, entitaetMitId(spiel.zustand, id)).id);
  }
  return bezahlt;
}

// Chance eines Ausgangs in Prozent bei x, die Kurve verschoben um risikoverschiebung.<ausgang> (Magie allgemein), die Chance
// mit dem Modifikator risiko.<ausgang> (Standfestigkeit, Selbstbeherrschung); umstaende mit den Tags der Fähigkeit
export function risikochance(spiel, wesen, ausgang, x, umstaende = {}) {
  const stelle = x - modifiziert(spiel, wesen, `risikoverschiebung.${ausgang.name}`, 0, umstaende);
  const grundchance = Math.max(0, wertAufKurve(ausgang.chance, stelle));
  return grundchance === 0 ? 0 : Math.max(0, modifiziert(spiel, wesen, `risiko.${ausgang.name}`, grundchance, umstaende));
}

// Würfelt eine Risikotabelle über x (Vorgabe: der Pegel der Wirkenden); gibt den Ausgang zurück oder null (nichts passiert)
export function risikoWuerfeln(spiel, wesen, tabellenName, x = undefined, umstaende = {}) {
  const tabelle = spiel.daten.risiken?.[tabellenName];
  if (!tabelle) throw new Error(`Unbekannte Risikotabelle "${tabellenName}"`);
  const wert = x ?? (hatWert(wesen, "pegel") ? wesen.werte.pegel.aktuell : 0);
  const chancen = tabelle.map((ausgang) => risikochance(spiel, wesen, ausgang, wert, umstaende));
  if (chancen.every((chance) => chance === 0)) return null;
  let wurf = wurfGanzzahl(spiel, "risiko", 1, 100);
  for (let i = 0; i < tabelle.length; i++) {
    if (wurf <= chancen[i]) return tabelle[i];
    wurf -= chancen[i];
  }
  return null;
}

// Fehlende Stufen des verlangten Skills
export function fehlendeStufen(spiel, wesen, definition) {
  return definition.skill ? Math.max(0, definition.skill.stufe - stufeVon(spiel, wesen, definition.skill.name)) : 0;
}

// Die Würfe vor der Wirkung in ihrer Reihenfolge: [{ tabelle, x, wegen }]
function risikenDer(spiel, wesen, definition) {
  const liste = [];
  if (definition.skill) liste.push({ tabelle: definition.skill.risiko, x: fehlendeStufen(spiel, wesen, definition), wegen: "skill" });
  if (definition.anforderung) liste.push({ tabelle: definition.anforderung.risiko, x: fehlendePunkte(spiel, wesen, definition.anforderung.eigenschaften), wegen: "anforderung" });
  if (definition.risiko) liste.push({ tabelle: definition.risiko, x: undefined, wegen: "risiko" });
  return liste;
}

// Worauf die Wirkung angewandt wird: je betroffene Entität (Muster, durchdringendes Geschoss) oder auf das Ziel und die
// Zusatzziele; auch die Vorschau fragt hier
export function wirkungsziele(spiel, wesen, zielart, aufloesung) {
  if (zielart.muster) {
    const optionen = { trifft: zielart.trifft ?? "alle", urheberId: wesen.id, urheberFraktion: fraktionVon(wesen), ohneUrheber: Boolean(zielart.ohneUrheber) };
    return entitaetenAufFeldern(spiel, aufloesung.felder, optionen).map((entitaet) => entitaet.id);
  }
  if (aufloesung.bahn && zielart.durchdringend) return [...aufloesung.bahn.getroffene];
  return [aufloesung.zielId, ...zusatzzieleVon(spiel, wesen, zielart, aufloesung)];
}

// Tags der Wirkung: die der Fähigkeit, dazu flaeche bei einem Muster und geschoss bei einer Bahn
function tagsDerWirkung(definition, aufloesung) {
  const tags = [...tagsVon(definition)];
  const dazu = [definition.ziel.muster ? "flaeche" : null, aufloesung.bahn ? "geschoss" : null];
  for (const tag of dazu) if (tag && !tags.includes(tag)) tags.push(tag);
  return tags;
}

// Ablage für die Auslöser an faehigkeit_vollendet: der bezahlte Verbrauch je Wert (mp → verbrauchMp)
const ablageAusVerbrauch = (verbrauch) => Object.fromEntries(Object.entries(verbrauch || {}).map(([wertName, menge]) => [`verbrauch${wertName[0].toUpperCase()}${wertName.slice(1)}`, menge]));

// Wirkung auf die Ziele, danach der Haken faehigkeit_vollendet mit kritisch, wenn ein Trefferwurf der Wirkung kritisch
// war (systeme/kampf.js vermerkt das in der gemeinsamen Ablage), z.B. für Fokus (göttlich)
function wirkungAnwenden(spiel, wesen, name, definition, zielangabe, verbrauch) {
  const zielart = zielartVon(spiel, wesen, definition);
  const aufloesung = zielAufloesen(spiel, wesen, zielart, zielangabe);
  if (!aufloesung.ok) {
    melden(spiel, "verpufft", { wer: bezugAuf(wesen), faehigkeit: name, grund: aufloesung.grund });
    return;
  }
  if (aufloesung.bahn) melden(spiel, "geschoss", { quelle: bezugAuf(wesen), bahn: aufloesung.bahn.felder, aufschlag: aufloesung.bahn.aufschlag });
  else if (zielart.muster) melden(spiel, "flaeche", { quelle: bezugAuf(wesen), felder: aufloesung.felder });
  const grundkontext = {
    quelleId: wesen.id, ursprung: aufloesung.ursprung, zielfeld: aufloesung.zielpunkt,
    ursache: "faehigkeit", kettentiefe: 0, mittel: { art: "faehigkeit", name }, tags: tagsDerWirkung(definition, aufloesung), werte: {},
  };
  for (const zielId of wirkungsziele(spiel, wesen, zielart, aufloesung)) {
    if (zielId !== null && !spiel.zustand.entitaeten[zielId]) continue;
    const ziel = zielId === null ? null : spiel.zustand.entitaeten[zielId];
    effektAnwenden(spiel, definition.wirkung, { ...grundkontext, zielId, zielfeld: ziel?.position ? { ...ziel.position } : grundkontext.zielfeld });
  }
  if (!spiel.zustand.entitaeten[wesen.id]) return;
  hakenAusloesen(spiel, "faehigkeit_vollendet", {
    quelleId: wesen.id, urheberId: wesen.id, zielId: wesen.id, ursache: "faehigkeit", kettentiefe: 0, mittel: grundkontext.mittel,
    tags: [...grundkontext.tags], faehigkeit: name, verbrauch: { ...(verbrauch || {}) }, kritisch: Boolean(grundkontext.werte.kritischGetroffen),
    ablage: ablageAusVerbrauch(verbrauch),
  });
}

// Zeitkosten einer Fähigkeit bzw. eines Schritts ihrer langen Aktion
function zeitergebnis(spiel, wesen, definition) {
  return { aktion: "faehigkeit", grundkosten: definition.zeit ?? grundkostenVon(spiel, wesen, "faehigkeit"), umstaende: umstaendeVon(definition), ohneZeit: Boolean(definition.ohneZeit) };
}

// Ziel, auf das ein Ausgang umgelenkt wird (risikoumlenkung.<ausgang>), oder null: nur ein einzelnes, lebendes Ziel
// außer der Wirkenden; gewürfelt wird nur bei einer Chance über 0
function umlenkzielVon(spiel, wesen, ausgang, definition, zielangabe) {
  const chance = modifiziert(spiel, wesen, `risikoumlenkung.${ausgang.name}`, 0, umstaendeVon(definition));
  if (chance <= 0 || !definition.ziel || definition.ziel.muster) return null;
  const aufloesung = zielAufloesen(spiel, wesen, zielartVon(spiel, wesen, definition), zielangabe);
  const ziel = aufloesung.ok && aufloesung.zielId ? spiel.zustand.entitaeten[aufloesung.zielId] : null;
  if (!ziel || ziel.id === wesen.id) return null;
  return wurfProzent(spiel, "risikoumlenkung", Math.min(100, chance)) ? ziel : null;
}

// Effekt eines Ausgangs: auf die Wirkende mit der Stärke aus risikostaerke.<ausgang>, umgelenkt auf das Ziel mit
// voller Stärke
function ausgangAnwenden(spiel, wesen, ausgang, name, definition, umgelenktAuf) {
  const getroffen = umgelenktAuf ?? wesen;
  const position = getroffen.position ? { ...getroffen.position } : null;
  const staerkeProzent = umgelenktAuf ? 100 : Math.max(0, modifiziert(spiel, wesen, `risikostaerke.${ausgang.name}`, 100, umstaendeVon(definition)));
  effektAnwenden(spiel, ausgang.effekt, {
    quelleId: wesen.id, zielId: getroffen.id, ursprung: wesen.position ? { ...wesen.position } : null, zielfeld: position, ursache: "risiko",
    mittel: { art: "faehigkeit", name }, tags: [...tagsVon(definition)], werte: { staerkeProzent },
  });
}

// Ein Ausgang mit wirkt: false gibt risikoerstattung.<ausgang> Prozent des bezahlten Verbrauchs zurück (Psi allgemein,
// Meister); nur Vorräte, die die Wirkende noch hat
function verbrauchErstatten(spiel, wesen, ausgang, name, definition, verbrauch) {
  const anteil = Math.min(100, Math.max(0, modifiziert(spiel, wesen, `risikoerstattung.${ausgang.name}`, 0, umstaendeVon(definition))));
  if (anteil === 0) return;
  const erstattet = {};
  for (const [wertName, menge] of Object.entries(verbrauch || {})) {
    const zurueck = prozentVon(menge, anteil);
    if (zurueck <= 0 || !hatWert(wesen, wertName)) continue;
    const geaendert = wertAendern(spiel, wesen, wertName, zurueck);
    if (geaendert !== 0) erstattet[wertName] = geaendert;
  }
  if (Object.keys(erstattet).length > 0) melden(spiel, "risiko_erstattet", { wer: bezugAuf(wesen), faehigkeit: name, ausgang: ausgang.name, erstattet });
}

// Risiko und Wirkung, sofort oder nach dem letzten Schritt einer langen Aktion; verbrauch ist der bezahlte
function faehigkeitWirken(spiel, wesen, name, definition, zielangabe, verbrauch) {
  melden(spiel, "faehigkeit", { wer: bezugAuf(wesen), faehigkeit: name, text: definition.text });
  for (const { tabelle, x, wegen } of risikenDer(spiel, wesen, definition)) {
    const ausgang = risikoWuerfeln(spiel, wesen, tabelle, x, umstaendeVon(definition));
    if (!ausgang) continue;
    const umgelenktAuf = ausgang.effekt ? umlenkzielVon(spiel, wesen, ausgang, definition, zielangabe) : null;
    melden(spiel, "risiko", { wer: bezugAuf(wesen), faehigkeit: name, ausgang: ausgang.name, wegen, aufZiel: umgelenktAuf ? bezugAuf(umgelenktAuf) : null });
    if (ausgang.effekt) ausgangAnwenden(spiel, wesen, ausgang, name, definition, umgelenktAuf);
    if (!ausgang.wirkt) {
      if (spiel.zustand.entitaeten[wesen.id]) verbrauchErstatten(spiel, wesen, ausgang, name, definition, verbrauch);
      return;
    }
  }
  if (definition.art === "aufrecht") {
    const instanz = zustandSetzen(spiel, wesen, definition.zustand, { quelleId: wesen.id, urheberId: wesen.id });
    if (instanz) instanz.ausFaehigkeit = name;
  } else wirkungAnwenden(spiel, wesen, name, definition, zielangabe, verbrauch);
}

anmelden("laufendeaktionen", "faehigkeit", {
  schrittkosten: (spiel, akteur, aktion) => zeitergebnis(spiel, akteur, faehigkeitFuer(spiel, akteur, aktion.faehigkeit)),
  abschliessen(spiel, akteur, aktion) {
    // die Quelle einer gewährten Fähigkeit kann während der langen Aktion weggefallen sein
    if (!kenntFaehigkeit(spiel, akteur, aktion.faehigkeit)) {
      melden(spiel, "verpufft", { wer: bezugAuf(akteur), faehigkeit: aktion.faehigkeit, grund: "nicht_gelernt" });
      return;
    }
    faehigkeitWirken(spiel, akteur, aktion.faehigkeit, faehigkeitFuer(spiel, akteur, aktion.faehigkeit), aktion.ziel, aktion.verbrauch);
  },
  abbrechen(spiel, akteur, aktion) {
    const definition = faehigkeitFuer(spiel, akteur, aktion.faehigkeit);
    if (!definition.beimAbbruch) return;
    const position = akteur.position ? { ...akteur.position } : null;
    effektAnwenden(spiel, definition.beimAbbruch, { quelleId: akteur.id, zielId: akteur.id, ursprung: position, zielfeld: position, ursache: "abbruch", mittel: { art: "faehigkeit", name: aktion.faehigkeit }, tags: [...tagsVon(definition)] });
  },
});

function faehigkeitAusfuehren(spiel, wesen, name, zielangabe) {
  const definition = faehigkeitFuer(spiel, wesen, name);
  const ergebnis = zeitergebnis(spiel, wesen, definition);
  if (definition.art === "aufrecht") {
    const instanz = aufrechteInstanz(wesen, definition);
    if (instanz) {
      zustandBeenden(spiel, wesen, instanz, "entfernt");
      return ergebnis;
    }
  }
  const kosten = verbrauchVon(spiel, wesen, definition);
  const verbrauch = kostenBezahlen(spiel, wesen, name, definition);
  abklingenLassen(spiel, wesen, name, definition);
  // gewirkt ist, was bezahlt ist: der Glimmer (systeme/glimmer.js) steigt auch bei einem Fehlschlag, nach den vollen
  // Kosten (kosten), auch wo der Pegel fehlende PP deckt
  hakenAusloesen(spiel, "faehigkeit_gewirkt", { quelleId: wesen.id, urheberId: wesen.id, zielId: wesen.id, ursache: "faehigkeit", kettentiefe: 0, mittel: { art: "faehigkeit", name }, tags: [...tagsVon(definition)], faehigkeit: name, verbrauch, kosten });
  if (definition.dauer) {
    const ziel = zielangabe === undefined ? null : structuredClone(zielangabe);
    const aufloesung = definition.ziel ? zielAufloesen(spiel, wesen, zielartVon(spiel, wesen, definition), zielangabe) : null;
    const meldungszusatz = { faehigkeit: name, ankuendigung: definition.ankuendigung ?? null, felder: aufloesung?.ok ? aufloesung.felder : [] };
    const aktion = { art: "faehigkeit", schritteGesamt: definition.dauer.schritte, faehigkeit: name, ziel, verbrauch: { ...verbrauch } };
    if (definition.unterbrechbar) aktion.unterbrechbar = definition.unterbrechbar === true ? ["schaden"] : [...definition.unterbrechbar];
    return aktionBeginnen(spiel, wesen, aktion, meldungszusatz);
  }
  faehigkeitWirken(spiel, wesen, name, definition, zielangabe, verbrauch);
  return ergebnis;
}

anmelden("befehle", "faehigkeit", {
  pruefen(spiel, akteur, befehl) {
    if (typeof befehl.faehigkeit !== "string") return "ungueltig";
    return faehigkeitPruefen(spiel, akteur, befehl.faehigkeit, befehl.ziel);
  },
  ausfuehren(spiel, akteur, befehl) {
    return faehigkeitAusfuehren(spiel, akteur, befehl.faehigkeit, befehl.ziel);
  },
});

// Aufrechte Zustände, deren Fähigkeit weggefallen ist (Gegenstand abgelegt, gewährender Zustand vorbei), enden;
// Kandidaten sind nur Trägerinnen von Zuständen (kern/raumindex.js)
anmelden("zustandspruefungen", "aufrecht_ohne_quelle", (spiel) => {
  let geaendert = false;
  for (const id of traegerinnenIds(spiel.zustand)) {
    const wesen = spiel.zustand.entitaeten[id];
    for (const instanz of [...(wesen?.zustaende || [])]) {
      if (!instanz.ausFaehigkeit || kenntFaehigkeit(spiel, wesen, instanz.ausFaehigkeit)) continue;
      zustandBeenden(spiel, wesen, instanz, "entfernt");
      geaendert = true;
    }
  }
  return geaendert;
});

bausteinAnmelden("abklingen_beenden", { tag: "text" }, (spiel, kontext, parameter) => {
  const wesen = spiel.zustand.entitaeten[kontext.zielId];
  for (const name of Object.keys(wesen?.abklingendBis || {})) {
    if (!faehigkeitVon(spiel, name)?.tags?.includes(parameter.tag) || zeitBisBereit(spiel, wesen, name) === 0) continue;
    delete wesen.abklingendBis[name];
    melden(spiel, "wieder_bereit", { wer: bezugAuf(wesen), faehigkeit: name, text: faehigkeitVon(spiel, name).text });
  }
}, { brauchtZiel: true });

// Lehrt eine Fähigkeit dauerhaft (Schriftrolle, HACCP-Aushang); gelernt ist gelernt, auch wenn sie schon gewährt war
bausteinAnmelden("faehigkeit_lehren", { faehigkeit: "faehigkeit" }, (spiel, kontext, parameter) => {
  const ziel = spiel.zustand.entitaeten[kontext.zielId];
  if (!ziel.faehigkeiten) return;
  const text = faehigkeitVon(spiel, parameter.faehigkeit)?.text;
  if (ziel.faehigkeiten.includes(parameter.faehigkeit)) {
    melden(spiel, "faehigkeit_schon_bekannt", { wer: bezugAuf(ziel), faehigkeit: parameter.faehigkeit, text });
    return;
  }
  ziel.faehigkeiten.push(parameter.faehigkeit);
  melden(spiel, "faehigkeit_gelernt", { wer: bezugAuf(ziel), faehigkeit: parameter.faehigkeit, text });
}, { brauchtZiel: true });
