// Kampf (siehe docs/Wesen.md, Kampfwerte): Trefferwurf, Blocken, Parieren, Krit, Nahkampf und die Schadensrechnung
// über Rüstung, Widerstand und Immunität.
//
// Angriffsprofile in den Daten: angriffe: [{ name, genauigkeit, effekt, kosten?, chance?, tags?, kritchance?, muster?, trifft?, reichweite? }]
//   Eine Angriffsaktion führt die Profile nacheinander in der Reihenfolge der Daten aus, jedes mit eigenem Wurf;
//   ein Profil mit chance (Prozent, Modifikatorziel profilchance) wird nur so oft mitgenommen, kommt keines zum Zug, das erste.
//   kosten: Zeitkosten des Profils (Vorgabe kosten.nahkampf des Wesens, sonst aktionen.nahkampf); die Aktion kostet so
//   viel wie ihr langsamstes Profil,
//   Modifikatoren auf kosten.nahkampf und kosten.alle wirken darauf, mit den Tags dieses Profils als Umständen
//   (bei gleich langsamen Profilen die Tags aller), so wirkt das Tempo einer Gattung (Tag wucht, kurze_klinge ...).
//   muster (siehe systeme/zielauswahl.js) vom Angreifer in Richtung des Ziels, z.B. Rundumschlag
//   { art: "angrenzend" } oder Speer { art: "linie", laenge: 2 }; jedes getroffene Wesen bekommt einen
//   eigenen Trefferwurf, in der Reihenfolge der Felder; trifft Vorgabe "wesen", der Angreifer nie selbst.
//   Wessen Lebenswert schon bei 0 liegt, wird von weiteren Profilen derselben Aktion nicht mehr angegriffen.
//   reichweite (Vorgabe 1, Maß der Reichweiten wie beim Kreis, welt/geometrie.js): wie weit das Ziel stehen darf, z.B.
//   2 für den Speer; ein Ziel weiter weg braucht eine Bahn, auf der es das erste Wesen ist (angriffsbahnFrei), und den
//   Befehl angreifen; eine Aktion führt nur die Profile aus, die das Ziel erreichen.
//   Vor jedem einzelnen Angriff läuft der Haken vor_angriff; ein Abbruch lässt diesen Angriff aus.
// Zugriff auf die Profile nur über angriffeVon: angelegte Waffen ersetzen die eigenen Profile (systeme/ausruestung.js).
// Kampfwerte am Wesen: kampfwerte: { ausweichen?, willenskraft?, blocken?, parieren?, reaktion?, ruestung?, kritchance?, heimlichkeit? } als Punkte
//   (Vorgabe 0, reaktion siehe systeme/reaktion.js, heimlichkeit siehe systeme/wahrnehmung.js, entdecken siehe systeme/fallen.js, kennerschaft siehe systeme/kennen.js,
//   kraeuterkunde siehe systeme/absud.js),
//   abgefragt über Modifikatoren mit gleichnamigem Ziel; widerstaende: { saeure: 100, feuer: -50 }; immun: ["psi"]
// Punkte werden über einen Halbwert zu Anteilen, die sich 100 % nur annähern: punkte / (punkte + halbwert).
//   Trefferchance: genauigkeit / (genauigkeit + verteidigung + grundverteidigung)
//   Widerstand R:  menge × H / (H + R), negativ menge × (H − 2R) / (H − R), nähert sich also dem Doppelten
// Blocken: Punkte im Kampfwert blocken, dazu die angelegter Schilde gegen die Tags des Angriffs (systeme/ausruestung.js
//   schildBlocken; ein Angriff aus einem Profil zählt dabei immer als nahkampf), mit dem Angreifer als Gegenüber und den
//   Tags des Angriffs, Halbwert regeln.kampf.halbwertBlocken
// Marker als Tags an Angriff oder Effekt: verfehlt_nie, unblockbar, ignoriert_ruestung
// Parieren (pariert): nur bei Angriffen im Nahkampf (Angriffsprofile, nie Schüsse, Würfe oder der Baustein trefferwurf),
//   nach dem Blocken und nur mit einer Nahkampfwaffe in der Hand (systeme/ausruestung.js nahkampfwaffenInDerHand), nicht
//   gegen unblockbar; Punkte im Kampfwert parieren mit dem Angreifer als Gegenüber und den Tags des Angriffs, Halbwert
//   regeln.kampf.halbwertParieren, Wurf "parieren" (bei 0 Punkten keiner). Nach einer gelungenen Parade ist die
//   Verteidigerin erst ab paradeBereitAb (Merker, Zeitpunkt) wieder bereit: regeln.kampf.paradeErholung Prozent der
//   Kosten des schnellsten Profils ihrer Waffen in der Hand, mit Modifikatoren auf abklingzeit mit dem Tag parieren.
//   Ergebnis "pariert" wie "geblockt" ohne Schaden. Waffen tragen ihre Eignung als Modifikatoren auf parieren.
// Riposte: nach einer Parade schlägt die Verteidigerin mit der Chance aus Modifikatoren auf "riposte" (Prozent, Basis 0,
//   Angreifer als Gegenüber, Tags des Angriffs; Wurf "riposte", bei 100 keiner) ohne Zeit mit ihren Profilen mit dem
//   Tag nahkampf zurück, die den Angreifer erreichen, eine Kettenstufe tiefer (Meldung riposte); die Profile tragen
//   dabei den Tag riposte, auf eine Riposte folgt keine weitere. Z.B. das Set Parieren (daten/skills.js)
// Modifikatoren der Angreiferin auf die Abwehr des Ziels, mit den Tags des Angriffs und dem Ziel als Gegenüber:
//   ausweichen_des_ziels auf das Ausweichen des Ziels (nicht auf die Grundverteidigung), ruestung_des_ziels auf seine
//   Rüstung bei jedem Treffer, ruestung_bei_krit danach nur bei einem Krit, widerstand_bei_krit bei einem Krit auf seinen
//   positiven Widerstand (Verwundbarkeit und Immunität bleiben); z.B. Präzision, Faustkampf und Schärfe (daten/skills.js)
// Ablenken: träfe ein Geschoss (Tag aus GESCHOSSTAGS, weder strahl noch flaeche, nicht verfehlt_nie), lenkt das Ziel es mit
//   der Chance aus Modifikatoren auf ablenken ab (Prozent, Basis 0, höchstens 100, Quelle als Gegenüber, Tags des Angriffs;
//   Wurf "ablenken", bei 0 und 100 keiner), nach dem Trefferwurf und vor dem Blocken; Ergebnis "abgelenkt" wie
//   "geblockt" ohne Schaden, das Geschoss fliegt weiter wie ein Fehlschuss (systeme/flug.js). Aus dem Hinterhalt und
//   wehrlos nie. Z.B. Psychokinese, Meister (daten/skills.js)
// Entrinnen: ist das Ziel einem Trefferwurf mit dem Tag flaeche ausgewichen (nicht geblockt, pariert oder reagiert),
//   entfällt dessen Effekt sonst mit der Chance aus Modifikatoren auf entrinnenChance (Prozent, Basis 0, Quelle als
//   Gegenüber, Tags des Angriffs; Wurf "entrinnen", bei 0 keiner; Meldung entronnen); sonst wirkt er mit dem Tag
//   entrinnen, und Schaden mit diesem Tag mindert entrinnenSchaden des Ziels (am Haken vor_schaden mit RANG_ENTRINNEN,
//   vor Rüstung und Widerstand); z.B. das Set Entrinnen (daten/skills.js)
// Lautloser Tod (lautloserTod): eine Angriffsaktion, die nur Ahnungslose angreift und alle tötet, bleibt mit Chance ohne
//   Lärm; die Angriffsaktion gibt dann letzteAktion "lautlos" zurück (kern/spiel.js, Heimlichkeit ohne Kampfaufschlag)
// Regelwerte in daten/regeln.js (kampf).

import { wurfAnteil, wurfProzent } from "../kern/wurf.js";
import { modifiziert, lebenswertName } from "../kern/werte.js";
import { effektAnwenden, beteiligteAus } from "../kern/effekte.js";
import { anstrichTags, anstrichNachTreffer } from "./bestreichen.js";
import { bausteinAnmelden } from "../kern/bausteine.js";
import { anmelden } from "../kern/register.js";
import { melden, bezugAuf, hakenAusloesen } from "../kern/ereignisse.js";
import { fraktionVon, istWesen, eigeneAngriffeVon, grundkostenVon, entitaetMitId } from "../kern/zustand.js";

export { istWesen };
import { musterFelder, entitaetenAufFeldern } from "./zielauswahl.js";
import { beziehungZwischen, urheberVon } from "./fraktionen.js";
import { istAhnungslos, istHinterhalt, laermMachen } from "./wahrnehmung.js";
import { istWehrlos, zustaendeNachAngriffBeenden } from "./zustaende.js";
import { entgehtUeberraschung } from "./reaktion.js";
import { bedingungAnmelden } from "./modifikatoren.js";
import { abstand } from "../welt/karte.js";
import { flugbahn, inReichweite } from "../welt/geometrie.js";
import { waffenprofile, ausweichabzugVon, nahkampfwaffenInDerHand, schildBlocken } from "./ausruestung.js";

export const KAMPFWERTE = ["ausweichen", "willenskraft", "blocken", "parieren", "reaktion", "ruestung", "kritchance", "heimlichkeit", "entdecken", "kennerschaft", "kraeuterkunde"];
export const VERTEIDIGUNGEN = ["ausweichen", "willenskraft"];
// Tags, an denen ein Angriff als Geschoss gilt (Ablenken, Zurückwerfen in systeme/schild.js)
export const GESCHOSSTAGS = ["fernkampf", "wurf", "geschoss"];
export const MARKER = ["verfehlt_nie", "unblockbar", "ignoriert_ruestung"];

// Ränge der Schadensrechnung am Haken vor_schaden stehen in kern/hakenkatalog.js
import { RANG_ANGREIFER, RANG_RUESTUNG, RANG_WIDERSTAND, RANG_ENTRINNEN } from "../kern/hakenkatalog.js";
export { RANG_ANGREIFER, RANG_RUESTUNG, RANG_WIDERSTAND };

// Feindlich nach der Beziehung (systeme/fraktionen.js), mit Zorn
export function feindlich(spiel, erstesWesen, zweitesWesen) {
  return istWesen(erstesWesen) && istWesen(zweitesWesen) && beziehungZwischen(spiel, urheberVon(erstesWesen), zweitesWesen) === "feind";
}

const kampfregeln = (spiel) => spiel.daten.regeln.kampf;

// Kampfwert eines Wesens aus Daten und Modifikatoren, nie unter 0; zusatz kommt zur Basis (z.B. kritchance am Angriff),
// beim Ausweichen geht der Abzug der angelegten Stücke von ihr ab (systeme/ausruestung.js ausweichabzugVon)
export function kampfwert(spiel, wesen, name, umstaende = {}, zusatz = 0) {
  const abzug = name === "ausweichen" ? ausweichabzugVon(spiel, wesen) : 0;
  return Math.max(0, modifiziert(spiel, wesen, name, (wesen.kampfwerte?.[name] ?? 0) + zusatz - abzug, umstaende));
}

// Anteil in Prozent, gerundet; nur für Anzeige und Vorschau, gewürfelt wird exakt (mitAnteil)
export function anteilInProzent(zaehler, nenner) {
  return nenner > 0 ? Math.round((Math.max(0, zaehler) * 100) / nenner) : 0;
}

// Trefferchance als Bruch { zaehler, nenner }; verfehlt_nie ergibt 1/1
// wurf: { quelle?, ziel, genauigkeit, gegen?, tags? }; ohne Quelle (Falle) gilt die Genauigkeit ohne Modifikatoren
export function trefferanteil(spiel, { quelle, ziel, genauigkeit, gegen = "ausweichen", tags = [] }) {
  if (tags.includes("verfehlt_nie")) return { zaehler: 1, nenner: 1 };
  const wirksameGenauigkeit = Math.max(0, quelle ? modifiziert(spiel, quelle, "genauigkeit", genauigkeit, { gegenueberId: ziel.id, tags }) : genauigkeit);
  let verteidigung = kampfwert(spiel, ziel, gegen, { gegenueberId: quelle?.id, tags });
  if (quelle && gegen === "ausweichen") verteidigung = Math.max(0, modifiziert(spiel, quelle, "ausweichen_des_ziels", verteidigung, { gegenueberId: ziel.id, tags }));
  verteidigung += kampfregeln(spiel).grundverteidigung;
  return { zaehler: wirksameGenauigkeit, nenner: wirksameGenauigkeit + verteidigung };
}

// Lenkt das Ziel das Geschoss ab, das es sonst träfe? (siehe oben, Ablenken)
function lenktAb(spiel, quelle, ziel, tags) {
  if (!tags.some((tag) => GESCHOSSTAGS.includes(tag)) || ["strahl", "flaeche", "verfehlt_nie"].some((tag) => tags.includes(tag))) return false;
  const chance = Math.min(100, Math.max(0, modifiziert(spiel, ziel, "ablenken", 0, { gegenueberId: quelle?.id, tags })));
  return chance === 100 || (chance > 0 && wurfProzent(spiel, "ablenken", chance));
}

// Rettungswurf gegen eine Überraschung (systeme/reaktion.js), Trefferwurf, Ablenken, Blocken, Parieren und Krit nacheinander;
// gibt { ergebnis: "treffer" | "reagiert" | "ausgewichen" | "abgelenkt" | "geblockt" | "pariert",
// kritisch, hinterhalt, trefferchance } zurück (trefferchance in Prozent vor dem Blocken, nur für die Anzeige im Log)
// wurf wie bei trefferanteil, dazu kritchance? (Punkte zusätzlich zu denen der Quelle) und nahkampf? (true: ein Angriff
// im Nahkampf, nur der darf pariert werden)
// Hinterhalt: ein ahnungsloses oder überraschtes Ziel (istHinterhalt, systeme/wahrnehmung.js) wird sicher getroffen, nicht geblockt und kritisch;
// ein wehrloses (systeme/zustaende.js istWehrlos) sicher und nicht geblockt, aber nicht von selbst kritisch, auch von
// einer Falle: den Krit würfelt nur der Modifikator kritchance_wehrlos der Quelle (Vorgabe 0, z.B. Dolch, Geselle)
// sichererKrit der Quelle (Modifikator, Basis 0) über 0 macht jeden Treffer ohne Wurf kritisch (systeme/abschied.js)
// Danach enden die Zustände des Ziels mit endetNachAngriff (systeme/zustaende.js), etwa getäuscht durch die Finte
export function trefferwurf(spiel, wurf) {
  const ergebnis = trefferwurfWuerfeln(spiel, wurf);
  zustaendeNachAngriffBeenden(spiel, wurf.ziel);
  return ergebnis;
}

function trefferwurfWuerfeln(spiel, wurf) {
  const { quelle, ziel, tags = [] } = wurf;
  if (istHinterhalt(spiel, quelle, ziel, tags)) {
    melden(spiel, "hinterhalt", { quelle: bezugAuf(quelle), ziel: bezugAuf(ziel) });
    return { ergebnis: "treffer", kritisch: true, hinterhalt: true, trefferchance: 100 };
  }
  const regeln = kampfregeln(spiel);
  const sichererKrit = quelle ? modifiziert(spiel, quelle, "sichererKrit", 0, { gegenueberId: ziel.id, tags }) > 0 : false;
  if (istWehrlos(spiel, ziel)) {
    const kritchance = quelle ? Math.max(0, modifiziert(spiel, quelle, "kritchance_wehrlos", 0, { gegenueberId: ziel.id, tags })) : 0;
    const kritisch = sichererKrit || (kritchance > 0 && wurfAnteil(spiel, "kritisch", kritchance, kritchance + regeln.halbwertKritchance));
    return { ergebnis: "treffer", kritisch, hinterhalt: false, trefferchance: 100 };
  }
  const { zaehler, nenner } = trefferanteil(spiel, wurf);
  const trefferchance = anteilInProzent(zaehler, nenner);
  if (entgehtUeberraschung(spiel, quelle, ziel, tags)) return { ergebnis: "reagiert", kritisch: false, hinterhalt: false, trefferchance };
  if (!wurfAnteil(spiel, "treffer", zaehler, nenner)) return { ergebnis: "ausgewichen", kritisch: false, hinterhalt: false, trefferchance };
  if (lenktAb(spiel, quelle, ziel, tags)) return { ergebnis: "abgelenkt", kritisch: false, hinterhalt: false, trefferchance };
  if (!tags.includes("unblockbar")) {
    // die Schilde zählen zur Grundlage, so wirken Modifikatoren auf blocken (getäuscht) auch auf sie; ein Angriff aus
    // einem Profil (wurf.nahkampf) gilt dem Schild als nahkampf, auch wenn das Profil den Tag nicht trägt (Gegner)
    const umstaende = { gegenueberId: quelle?.id, tags };
    const schildTags = wurf.nahkampf && !tags.includes("nahkampf") ? [...tags, "nahkampf"] : tags;
    const blocken = kampfwert(spiel, ziel, "blocken", umstaende, schildBlocken(spiel, ziel, { ...umstaende, tags: schildTags }));
    if (wurfAnteil(spiel, "blocken", blocken, blocken + regeln.halbwertBlocken)) return { ergebnis: "geblockt", kritisch: false, hinterhalt: false, trefferchance };
    if (wurf.nahkampf && pariert(spiel, quelle, ziel, tags)) return { ergebnis: "pariert", kritisch: false, hinterhalt: false, trefferchance };
  }
  const kritchance = quelle ? kampfwert(spiel, quelle, "kritchance", { gegenueberId: ziel.id, tags }, wurf.kritchance ?? 0) : 0;
  return { ergebnis: "treffer", kritisch: sichererKrit || wurfAnteil(spiel, "kritisch", kritchance, kritchance + regeln.halbwertKritchance), hinterhalt: false, trefferchance };
}

// Ob die Verteidigerin eine Nahkampfwaffe in der Hand hat und nicht mehr in der Abklingzeit einer Parade ist
export function paradeBereit(spiel, wesen) {
  return (wesen.paradeBereitAb ?? 0) <= spiel.zustand.zeit && nahkampfwaffenInDerHand(spiel, wesen).length > 0;
}

// Abklingzeit nach einer Parade: paradeErholung Prozent der Kosten des schnellsten Profils der Waffen in der Hand
export function paradeAbklingzeit(spiel, wesen) {
  const kosten = nahkampfwaffenInDerHand(spiel, wesen).flatMap((waffe) => waffe.ausruestung.angriffe.map((profil) => kostenDesProfils(spiel, wesen, profil)));
  if (kosten.length === 0) return 0;
  const erholung = Math.floor((Math.min(...kosten) * kampfregeln(spiel).paradeErholung) / 100);
  return Math.max(0, modifiziert(spiel, wesen, "abklingzeit", erholung, { tags: ["parieren"] }));
}

// Parierwurf (siehe oben, Parieren); setzt nach einer gelungenen Parade die Abklingzeit
function pariert(spiel, quelle, ziel, tags) {
  if (!paradeBereit(spiel, ziel)) return false;
  const parieren = kampfwert(spiel, ziel, "parieren", { gegenueberId: quelle?.id, tags });
  if (!wurfAnteil(spiel, "parieren", parieren, parieren + kampfregeln(spiel).halbwertParieren)) return false;
  ziel.paradeBereitAb = spiel.zustand.zeit + paradeAbklingzeit(spiel, ziel);
  return true;
}

// Riposte nach einer Parade (siehe oben); verteidigerin schlägt den Angreifer
function riposte(spiel, verteidigerin, angreifer, tags, kettentiefe) {
  if (tags.includes("riposte") || !lebenswertUeberNull(verteidigerin) || !lebenswertUeberNull(angreifer)) return;
  const chance = Math.min(100, Math.max(0, modifiziert(spiel, verteidigerin, "riposte", 0, { gegenueberId: angreifer.id, tags })));
  if (chance === 0 || angriffsgrund(spiel, verteidigerin, angreifer)) return;
  const profile = profileInReichweite(spiel, verteidigerin, angreifer).filter((profil) => (profil.tags || []).includes("nahkampf"));
  if (profile.length === 0) return;
  if (chance < 100 && !wurfProzent(spiel, "riposte", chance)) return;
  melden(spiel, "riposte", { quelle: bezugAuf(verteidigerin), ziel: bezugAuf(angreifer) });
  const ausgefuehrt = profileDerAktion(spiel, verteidigerin, profile).map((profil) => ({ ...profil, tags: [...profil.tags, "riposte"] }));
  if (ausgefuehrt.length > 0) profileAusfuehren(spiel, verteidigerin, angreifer, ausgefuehrt, kettentiefe + 1);
}

const tagsDesEffekts = (spiel, effektName) => spiel.daten.effekte?.[effektName]?.tags || [];

// Die Angriffsprofile eines Wesens; einziger Zugriff. Angelegte Waffen ersetzen die eigenen Profile (die Faust),
// siehe systeme/ausruestung.js
export function angriffeVon(spiel, wesen) {
  return waffenprofile(spiel, wesen) ?? eigeneAngriffeVon(wesen);
}

// Waffenlos kämpft, wessen Angriffe alle den Tag waffenlos tragen: keine Waffe in der Hand außer Waffen für die Faust;
// Bedingung waffenlos für Modifikatoren und Auslöser (z.B. Trunkene Faust)
export function kaempftWaffenlos(spiel, wesen) {
  const angriffe = angriffeVon(spiel, wesen);
  return angriffe.length > 0 && angriffe.every((profil) => (profil.tags || []).includes("waffenlos"));
}

bedingungAnmelden("waffenlos", {}, (spiel, entitaet) => kaempftWaffenlos(spiel, entitaet));

export function kannAngreifen(spiel, wesen) {
  return angriffeVon(spiel, wesen).length > 0;
}

// Grundkosten eines Profils in Zeiteinheiten für den Angreifer
export function kostenDesProfils(spiel, angreifer, profil) {
  return profil.kosten ?? grundkostenVon(spiel, angreifer, "nahkampf");
}

// Dauer einer Aktion mit diesen Profilen: { grundkosten, umstaende } nach dem langsamsten Profil, umstaende.tags
// die Tags der langsamsten Profile (vereinigt), für die Modifikatoren auf kosten.nahkampf in kern/spiel.js zeitkosten
function dauerDerProfile(spiel, angreifer, profile) {
  const kosten = profile.map((profil) => kostenDesProfils(spiel, angreifer, profil));
  const grundkosten = Math.max(...kosten);
  const tags = new Set(profile.filter((profil, nummer) => kosten[nummer] === grundkosten).flatMap((profil) => profil.tags || []));
  return { grundkosten, umstaende: { tags: [...tags] } };
}

// Dauer eines Angriffs mit allen Profilen ohne Wurf: { grundkosten, umstaende } wie dauerDerProfile, null ohne Profile
export function angriffsdauer(spiel, angreifer) {
  const profile = angriffeVon(spiel, angreifer);
  return profile.length === 0 ? null : dauerDerProfile(spiel, angreifer, profile);
}

// Grundkosten eines Angriffs mit allen Profilen ohne Wurf (das langsamste), null ohne Profile; für die Anzeige
export function angriffskosten(spiel, angreifer) {
  return angriffsdauer(spiel, angreifer)?.grundkosten ?? null;
}

// Reichweite eines Profils (Vorgabe 1) und die größte aller Profile eines Wesens (0 ohne Profile)
export const reichweiteDesProfils = (profil) => profil.reichweite ?? 1;
export function groessteReichweite(spiel, wesen) {
  return Math.max(0, ...angriffeVon(spiel, wesen).map(reichweiteDesProfils));
}

// Die Profile, deren Reichweite das Ziel erreicht
export function profileInReichweite(spiel, angreifer, ziel) {
  if (!angreifer?.position || !ziel?.position) return [];
  return angriffeVon(spiel, angreifer).filter((profil) => inReichweite(angreifer.position, ziel.position, reichweiteDesProfils(profil)));
}

// Ob das Ziel auf der Bahn vom Angreifer das erste Wesen ist (Wände und Wandecken halten auf wie bei Geschossen);
// daneben immer
export function angriffsbahnFrei(spiel, angreifer, ziel) {
  if (abstand(angreifer.position, ziel.position) <= 1) return true;
  return flugbahn(spiel, angreifer.position, ziel.position).getroffene[0] === ziel.id;
}

// Grund, warum der Angreifer dieses Ziel nicht angreifen kann, oder null (Befehl angreifen, Baustein angreifen)
export function angriffsgrund(spiel, angreifer, ziel) {
  if (!ziel?.position || !istWesen(ziel) || ziel.id === angreifer.id) return "kein_ziel";
  if (!angreifer.position || !kannAngreifen(spiel, angreifer)) return "ungueltig";
  if (profileInReichweite(spiel, angreifer, ziel).length === 0) return "zu_weit";
  return angriffsbahnFrei(spiel, angreifer, ziel) ? null : "keine_sichtlinie";
}

// Für KI und Taktik: der Befehl angreifen gegen eine Beute auf Abstand (ab 2) in Reichweite, sonst null
export function angriffAufAbstand(spiel, wesen, beute) {
  if (!wesen?.position || !beute?.position || abstand(wesen.position, beute.position) < 2) return null;
  return angriffsgrund(spiel, wesen, beute) ? null : { art: "angreifen", zielId: beute.id };
}

// Welche Profile eine Aktion ausführt: ohne chance immer, sonst nach Wurf; kommt keines zum Zug, das erste.
// Die chance verrechnet Modifikatoren auf "profilchance" mit den Tags des Profils (z.B. Trunkene Faust, Geselle, für
// den Tritt); bei 0 und ab 100 wird nicht gewürfelt, so kostet ein Profil mit chance 0 keinen Wurf
function profileDerAktion(spiel, angreifer, profile) {
  const gewaehlt = profile.filter((profil) => profil.chance === undefined || profilKommtZumZug(spiel, angreifer, profil));
  return gewaehlt.length > 0 ? gewaehlt : profile.slice(0, 1);
}

function profilKommtZumZug(spiel, angreifer, profil) {
  const chance = modifiziert(spiel, angreifer, "profilchance", profil.chance, { tags: profil.tags || [] });
  if (chance <= 0) return false;
  return chance >= 100 || wurfProzent(spiel, "angriffsprofil", chance);
}

function angriffsziele(spiel, angreifer, profil, ziel) {
  if (!profil.muster) return [ziel];
  const auswahl = { ursprung: { ...angreifer.position }, zielpunkt: { ...ziel.position }, quelleId: angreifer.id };
  const felder = musterFelder(spiel, profil.muster, auswahl);
  return entitaetenAufFeldern(spiel, felder, { trifft: profil.trifft ?? "wesen", urheberId: angreifer.id, urheberFraktion: fraktionVon(angreifer), ohneUrheber: true });
}

const lebenswertUeberNull = (wesen) => (wesen.werte?.[lebenswertName(wesen)]?.aktuell ?? 0) > 0;

// Lautloser Tod: hat die Aktion nur ahnungslose Ziele angegriffen und alle getötet, bleibt sie mit der Chance aus
// Modifikatoren auf "lautloserTod" (Prozent, Basis 0, Tags der Profile, das erste Ziel als Gegenüber; Wurf
// "lautloser_tod", bei 100 keiner) ohne Lärm und zählt für die Heimlichkeit nicht als Kampf; z.B. der göttliche Tier
// von Schleichen (daten/skills.js)
function lautloserTod(spiel, angreifer, angegriffene, ausgefuehrt) {
  if (angegriffene.length === 0 || !angegriffene.every(({ wesen, ahnungslos }) => ahnungslos && !lebenswertUeberNull(wesen))) return false;
  const tags = [...new Set(ausgefuehrt.flatMap((profil) => profil.tags || []))];
  const chance = Math.min(100, Math.max(0, modifiziert(spiel, angreifer, "lautloserTod", 0, { tags, gegenueberId: angegriffene[0].wesen.id })));
  return chance >= 100 || (chance > 0 && wurfProzent(spiel, "lautloser_tod", chance));
}

// Führt die Profile gegen ein Ziel aus (Kettentiefe für Angriffe aus Auslösern) und macht Lärm, außer beim lautlosen
// Tod; gibt zurück, ob die Aktion lautlos blieb
function profileAusfuehren(spiel, angreifer, ziel, ausgefuehrt, kettentiefe, zusatzTags = []) {
  const angegriffene = [];
  ausgefuehrt.forEach((profil, nummer) => {
    for (const getroffenes of angriffsziele(spiel, angreifer, profil, ziel)) {
      if (!spiel.zustand.entitaeten[getroffenes.id]) continue;
      if (nummer > 0 && !lebenswertUeberNull(getroffenes)) continue;
      if (!angegriffene.some(({ wesen }) => wesen.id === getroffenes.id)) angegriffene.push({ wesen: getroffenes, ahnungslos: istAhnungslos(getroffenes) });
      einzelangriff(spiel, angreifer, profil, getroffenes, kettentiefe, zusatzTags);
    }
  });
  if (lautloserTod(spiel, angreifer, angegriffene, ausgefuehrt)) return true;
  laermMachen(spiel, angreifer.position, spiel.daten.regeln.wahrnehmung.laermNahkampf, angreifer.id, "nahkampf");
  return false;
}

// Angriff ohne Zeitkosten mit den genannten Profilen (z.B. das Zuvorkommen, systeme/zuvorkommen.js), auf der Kettentiefe
// der Aufruferin; ohne Prüfung von Reichweite und Bahn; Profile mit chance nur nach ihrem Wurf wie in jeder Aktion
export function freierAngriff(spiel, angreifer, ziel, profile, kettentiefe) {
  if (profile.length > 0) profileAusfuehren(spiel, angreifer, ziel, profileDerAktion(spiel, angreifer, profile), kettentiefe);
}

// Angriffsaktion gegen ein Ziel mit allen Profilen; gibt { grundkosten, umstaende } nach den ausgeführten Profilen
// zurück (dauerDerProfile), für das Ergebnis eines Befehls (kern/spiel.js)
export function nahkampfAusfuehren(spiel, angreifer, ziel) {
  const profile = profileInReichweite(spiel, angreifer, ziel);
  if (profile.length === 0) return { grundkosten: grundkostenVon(spiel, angreifer, "nahkampf"), umstaende: {} };
  const ausgefuehrt = profileDerAktion(spiel, angreifer, profile);
  const lautlos = profileAusfuehren(spiel, angreifer, ziel, ausgefuehrt, 0);
  const dauer = dauerDerProfile(spiel, angreifer, ausgefuehrt);
  return lautlos ? { ...dauer, letzteAktion: "lautlos" } : dauer;
}

// Befehl { art: "angreifen", zielId }: Angriffsaktion gegen ein Wesen in Reichweite (auch daneben, dann wie
// Hineinlaufen mit angreifen: true, systeme/bewegung.js), jedes Wesen, Feind oder nicht; mit freier Bahn
anmelden("befehle", "angreifen", {
  pruefen(spiel, akteur, befehl) {
    if (!Number.isInteger(befehl.zielId)) return "ungueltig";
    return angriffsgrund(spiel, akteur, spiel.zustand.entitaeten[befehl.zielId]);
  },
  ausfuehren(spiel, akteur, befehl) {
    return { aktion: "nahkampf", ...nahkampfAusfuehren(spiel, akteur, spiel.zustand.entitaeten[befehl.zielId]) };
  },
});

// Angriffsaktion wie nahkampfAusfuehren; gibt nur die Grundkosten zurück (das langsamste ausgeführte Profil)
export function nahkampf(spiel, angreifer, ziel) {
  return nahkampfAusfuehren(spiel, angreifer, ziel).grundkosten;
}

function einzelangriff(spiel, angreifer, profil, ziel, kettentiefe = 0, zusatzTags = []) {
  const tags = [...(profil.tags || [])];
  for (const tag of zusatzTags) if (!tags.includes(tag)) tags.push(tag);
  for (const tag of tagsDesEffekts(spiel, profil.effekt)) if (!tags.includes(tag)) tags.push(tag);
  // die Waffe des Profils, wenn sie bestrichen ist (systeme/bestreichen.js)
  const waffe = profil.gegenstandId !== undefined ? entitaetMitId(spiel.zustand, profil.gegenstandId) : null;
  for (const tag of anstrichTags(waffe)) if (!tags.includes(tag)) tags.push(tag);
  const mittel = { art: "angriff", name: profil.name };
  const urheberId = angreifer.beschworenVon ?? angreifer.id;
  const vorher = hakenAusloesen(spiel, "vor_angriff", { quelleId: angreifer.id, urheberId, zielId: ziel.id, ursache: "nahkampf", kettentiefe, mittel, tags, angriff: profil.name, abgebrochen: false });
  if (vorher.abgebrochen) return;
  const { ergebnis, kritisch, trefferchance } = trefferwurf(spiel, { quelle: angreifer, ziel, genauigkeit: profil.genauigkeit, tags, kritchance: profil.kritchance, nahkampf: true });
  const beteiligte = { quelleId: angreifer.id, urheberId, zielId: ziel.id, ursache: "nahkampf", kettentiefe, mittel, tags, kritisch, trefferchance, dauer: kostenDesProfils(spiel, angreifer, profil) };
  if (ergebnis === "treffer") {
    effektAnwenden(spiel, profil.effekt, beteiligte);
    anstrichNachTreffer(spiel, beteiligte, waffe);
    hakenAusloesen(spiel, "nach_treffer", { ...beteiligte });
  } else {
    melden(spiel, "verfehlt", { quelle: bezugAuf(angreifer), ziel: bezugAuf(ziel), grund: ergebnis, trefferchance });
    hakenAusloesen(spiel, "verfehlt", { ...beteiligte, grund: ergebnis });
    if (ergebnis === "pariert") riposte(spiel, ziel, angreifer, tags, kettentiefe);
  }
}

// Angriff als Baustein, z.B. Konter aus einem Auslöser: { baustein: "angreifen", profil?, tag?, mitTags? }
//   Die Quelle greift das Ziel mit ihren Angriffsprofilen an wie bei einer Angriffsaktion, ohne Zeitkosten;
//   mit profil nur dieses eine Profil, mit tag nur die Profile der Aktion mit diesem Tag (Nachsetzen der langen
//   Klinge, nicht die zweite Waffe); fehlt ein passendes, passiert nichts. Nur gegen ein Ziel in Reichweite der
//   Profile mit freier Bahn (angriffsgrund).
//   Die Angriffe laufen auf der Kettentiefe des Effekts, so enden gegenseitige Konter an der höchsten Kettentiefe.
//   mitTags: true gibt den Angriffen die Tags des Effekts dazu (die Tags der Fähigkeit, etwa rundumschlag, für die
//   Modifikatoren auf Schaden und Genauigkeit); ohne bleiben es die Tags der Profile.
bausteinAnmelden("angreifen", { profil: "text?", tag: "text?", mitTags: "wahrheitswert?" }, (spiel, kontext, parameter) => {
  const entitaeten = spiel.zustand.entitaeten;
  const angreifer = entitaeten[kontext.quelleId], ziel = entitaeten[kontext.zielId];
  if (!angreifer || angriffsgrund(spiel, angreifer, ziel)) return;
  const profile = profileInReichweite(spiel, angreifer, ziel);
  let ausgefuehrt = parameter.profil === undefined ? profileDerAktion(spiel, angreifer, profile) : profile.filter((profil) => profil.name === parameter.profil);
  if (parameter.tag !== undefined) ausgefuehrt = ausgefuehrt.filter((profil) => (profil.tags || []).includes(parameter.tag));
  if (ausgefuehrt.length === 0) return;
  profileAusfuehren(spiel, angreifer, ziel, ausgefuehrt, kontext.kettentiefe ?? 0, parameter.mitTags ? kontext.tags || [] : []);
}, { brauchtZiel: true });

// Trefferwurf als Baustein für Fernkampf, Magie, Psi und Flächen:
//   { baustein: "trefferwurf", genauigkeit, effekt, gegen?, sonst?, kritchance? }
//   gegen: Verteidigung des Ziels (Vorgabe "ausweichen", Psi z.B. "willenskraft");
//   sonst: Effekt bei Fehlschlag, z.B. halber Schaden bei einer Explosion
bausteinAnmelden("trefferwurf", { genauigkeit: "ganzzahl", effekt: "effekt", gegen: VERTEIDIGUNGEN, sonst: "effekt?", kritchance: "ganzzahl?" }, (spiel, kontext, parameter) => {
  trefferwurfMitFolgen(spiel, kontext, parameter);
}, { brauchtZiel: true });

// Der Trefferwurf mit seinen Folgen (Effekt, Meldung, Haken), für den Baustein, für Wurfwaffen (systeme/werfen.js) und
// Schüsse (systeme/fernkampf.js); kontext ist ein vollständiger Effektkontext mit zielId, gibt das Ergebnis zurück
// ("treffer", "reagiert", "ausgewichen", "abgelenkt", "geblockt"); parameter.dazu wirkt bei einem Treffer nach effekt (die Wirkung der Munition),
// parameter.anstrich ist der Träger eines Anstrichs (das fliegende Stück, systeme/bestreichen.js), mit Tag "anstrich"
export function trefferwurfMitFolgen(spiel, kontextVorher, parameter) {
  const anstrich = parameter.anstrich ?? null;
  const kontext = anstrich?.bestrichen ? { ...kontextVorher, tags: [...kontextVorher.tags, ...anstrichTags(anstrich)] } : kontextVorher;
  const entitaeten = spiel.zustand.entitaeten;
  const ziel = entitaeten[kontext.zielId];
  const quelle = entitaeten[kontext.quelleId];
  const tags = [...kontext.tags];
  for (const tag of tagsDesEffekts(spiel, parameter.effekt)) if (!tags.includes(tag)) tags.push(tag);
  const { ergebnis, kritisch, trefferchance } = trefferwurf(spiel, { quelle, ziel, genauigkeit: parameter.genauigkeit, gegen: parameter.gegen, tags, kritchance: parameter.kritchance });
  if (ergebnis === "treffer") {
    // ein Krit bleibt in der gemeinsamen Ablage vermerkt, z.B. für faehigkeit_vollendet (systeme/faehigkeiten.js)
    if (kritisch && kontext.werte) kontext.werte.kritischGetroffen = true;
    effektAnwenden(spiel, parameter.effekt, { ...kontext, kritisch, trefferchance });
    if (parameter.dazu && spiel.zustand.entitaeten[kontext.zielId]) effektAnwenden(spiel, parameter.dazu, { ...kontext, kritisch, trefferchance });
    anstrichNachTreffer(spiel, { ...kontext, kritisch, trefferchance }, anstrich);
    hakenAusloesen(spiel, "nach_treffer", { ...beteiligteAus(kontext), kritisch });
    return ergebnis;
  }
  melden(spiel, "verfehlt", { quelle: quelle ? bezugAuf(quelle) : null, ziel: bezugAuf(ziel), grund: ergebnis, trefferchance });
  // trefferwurfDaten: was geflogen ist, damit ein Schild es zurückwerfen kann (systeme/schild.js)
  const trefferwurfDaten = { genauigkeit: parameter.genauigkeit, effekt: parameter.effekt, dazu: parameter.dazu ?? null, kritchance: parameter.kritchance ?? 0 };
  hakenAusloesen(spiel, "verfehlt", { ...beteiligteAus(kontext), kritisch: false, grund: ergebnis, trefferwurfDaten });
  if (parameter.sonst) sonstAnwenden(spiel, kontext, parameter.sonst, ergebnis, tags);
  return ergebnis;
}

// Effekt sonst eines verfehlten Trefferwurfs, nach einem Ausweichen gegen eine Fläche mit Entrinnen (siehe oben)
function sonstAnwenden(spiel, kontext, sonst, ergebnis, tags) {
  const ziel = spiel.zustand.entitaeten[kontext.zielId];
  if (ergebnis !== "ausgewichen" || !ziel || !tags.includes("flaeche")) {
    effektAnwenden(spiel, sonst, { ...kontext, kritisch: false });
    return;
  }
  const chance = Math.max(0, modifiziert(spiel, ziel, "entrinnenChance", 0, { gegenueberId: kontext.quelleId, tags }));
  if (chance > 0 && wurfProzent(spiel, "entrinnen", chance)) {
    const quelle = spiel.zustand.entitaeten[kontext.quelleId];
    melden(spiel, "entronnen", { quelle: quelle ? bezugAuf(quelle) : null, ziel: bezugAuf(ziel) });
    return;
  }
  effektAnwenden(spiel, sonst, { ...kontext, kritisch: false, tags: [...kontext.tags, "entrinnen"] });
}

// Schadensrechnung am Haken vor_schaden; kontext: { quelleId, zielId, tags, kritisch, schadensart, menge }
const umstaendeDesSchadens = (kontext, gegenueberId) => ({ gegenueberId, tags: kontext.schadensart ? [...kontext.tags, kontext.schadensart] : kontext.tags });

// Angreifer: Modifikator "schaden" (mit den Tags und der Schadensart), danach der Krit; nicht beim Durchschlag, der
// trägt den Schaden, den die Modifikatoren schon gemacht haben, weiter (systeme/durchschlag.js)
anmelden("haken", "vor_schaden", (spiel, kontext) => {
  const quelle = spiel.zustand.entitaeten[kontext.quelleId];
  if (!quelle || kontext.tags.includes("durchschlag")) return;
  const umstaende = umstaendeDesSchadens(kontext, kontext.zielId);
  kontext.menge = modifiziert(spiel, quelle, "schaden", kontext.menge, umstaende);
  if (kontext.kritisch) {
    const kritfaktor = Math.max(100, modifiziert(spiel, quelle, "kritfaktor", kampfregeln(spiel).kritfaktor, umstaende));
    kontext.menge = Math.round((kontext.menge * kritfaktor) / 100);
    kontext.kritfaktor = kritfaktor;
  }
}, { rang: RANG_ANGREIFER });

// Rüstung des Ziels gegen eine Schadensart: ruestung (nur Arten mit ruestung: true) und ruestung.<art>
export function ruestungGegen(spiel, ziel, art, umstaende = {}) {
  if (!art) return 0;
  const ziele = [`ruestung.${art}`];
  let basis = 0;
  if (spiel.daten.schadensarten?.[art]?.ruestung) {
    ziele.push("ruestung");
    basis = ziel.kampfwerte?.ruestung ?? 0;
  }
  return Math.max(0, modifiziert(spiel, ziel, ziele, basis, umstaende));
}

// Entrinnen: Schaden aus dem Effekt sonst nach einem Ausweichen gegen eine Fläche (siehe oben), vor Rüstung und Widerstand
anmelden("haken", "vor_schaden", (spiel, kontext) => {
  const ziel = spiel.zustand.entitaeten[kontext.zielId];
  if (!ziel || kontext.menge <= 0 || !kontext.tags.includes("entrinnen")) return;
  kontext.menge = Math.max(0, modifiziert(spiel, ziel, "entrinnenSchaden", kontext.menge, umstaendeDesSchadens(kontext, kontext.quelleId)));
}, { rang: RANG_ENTRINNEN });

// Fester Abzug, ein Treffer mit Schaden behält mindestens mindestschadenNachRuestung; vorher mindern die Modifikatoren
// der Angreiferin die Rüstung, ruestung_des_ziels bei jedem Treffer, danach ruestung_bei_krit nur bei einem Krit
anmelden("haken", "vor_schaden", (spiel, kontext) => {
  const ziel = spiel.zustand.entitaeten[kontext.zielId];
  if (!ziel || kontext.menge <= 0 || kontext.tags.includes("ignoriert_ruestung")) return;
  let ruestung = ruestungGegen(spiel, ziel, kontext.schadensart, umstaendeDesSchadens(kontext, kontext.quelleId));
  const quelle = spiel.zustand.entitaeten[kontext.quelleId];
  if (ruestung > 0 && quelle) {
    const umstaende = umstaendeDesSchadens(kontext, kontext.zielId);
    ruestung = Math.max(0, modifiziert(spiel, quelle, "ruestung_des_ziels", ruestung, umstaende));
    if (ruestung > 0 && kontext.kritisch) ruestung = Math.max(0, modifiziert(spiel, quelle, "ruestung_bei_krit", ruestung, umstaende));
  }
  if (ruestung === 0) return;
  const nachher = Math.max(Math.min(kontext.menge, kampfregeln(spiel).mindestschadenNachRuestung), kontext.menge - ruestung);
  kontext.ruestungAbzug = kontext.menge - nachher;
  kontext.menge = nachher;
}, { rang: RANG_RUESTUNG });

export function istImmun(spiel, ziel, art, umstaende = {}) {
  return Boolean(art && (ziel.immun || []).includes(art)) || modifiziert(spiel, ziel, "immunitaet", 0, umstaende) > 0;
}

// Widerstandspunkte gegen eine Schadensart (negativ: verwundbar)
export function widerstandGegen(spiel, ziel, art, umstaende = {}) {
  return modifiziert(spiel, ziel, "widerstand", (art && ziel.widerstaende?.[art]) || 0, umstaende);
}

// Schaden nach Widerstand, einmal gerundet; nähert sich 0 (hoher Widerstand) bzw. dem Doppelten (hohe Verwundbarkeit)
export function schadenNachWiderstand(menge, widerstand, halbwert) {
  if (widerstand >= 0) return Math.round((menge * halbwert) / (halbwert + widerstand));
  return Math.round((menge * (halbwert - 2 * widerstand)) / (halbwert - widerstand));
}

anmelden("haken", "vor_schaden", (spiel, kontext) => {
  const ziel = spiel.zustand.entitaeten[kontext.zielId];
  if (!ziel || kontext.menge <= 0) return;
  const umstaende = umstaendeDesSchadens(kontext, kontext.quelleId);
  if (istImmun(spiel, ziel, kontext.schadensart, umstaende)) {
    kontext.immun = true;
    kontext.widerstanden = kontext.menge;
    kontext.menge = 0;
    return;
  }
  let widerstand = widerstandGegen(spiel, ziel, kontext.schadensart, umstaende);
  const quelle = spiel.zustand.entitaeten[kontext.quelleId];
  if (widerstand > 0 && kontext.kritisch && quelle) {
    widerstand = Math.max(0, modifiziert(spiel, quelle, "widerstand_bei_krit", widerstand, umstaendeDesSchadens(kontext, kontext.zielId)));
  }
  if (widerstand === 0) return;
  const nachher = schadenNachWiderstand(kontext.menge, widerstand, kampfregeln(spiel).halbwertWiderstand);
  kontext.widerstanden = kontext.menge - nachher;
  kontext.menge = nachher;
}, { rang: RANG_WIDERSTAND });
