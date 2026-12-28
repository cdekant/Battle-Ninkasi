// Brauen (siehe docs/Sude.md, Befehl und Wirkung; Spieldesign in docs/Brauen.md): ein Sud am Kessel aus Zutaten im
// Gepäck, abgefüllt in leere Gefäße; die Rechnung steht in systeme/sud.js.
// Befehl: { art: "brauen", kessel?: { x, y }, portionen?, zutaten: [{ gegenstandId, menge }], verfahren?: { gewuerz },
//           kultur? }
//   kessel:    ein Feld mit Kessel neben oder unter der Brauerin, als Gelände oder als Gegenstand am Boden (nicht im
//              Gepäck); ohne Angabe der erste in fester Reihenfolge
//   portionen: wie viele Gefäße der Sud füllt, sein Volumen; höchstens portionen des Kessels, Vorgabe so viele, wie
//              Kessel und leere Gefäße erlauben; je Portion höchstens stueckeJePortion des Kessels Stück Zutaten
//              (Vorgabe regeln.brauen.stueckeJePortion)
//   verfahren: Schlüssel aus regeln.brauen.gewuerz, Vorgabe regeln.brauen.verfahren
//   kultur:    eine Kultur der Brauerin (wesen.kulturen) oder "spontan" (die Flora der Ebene, systeme/flora.js); ohne
//              Kultur wird der Sud ein Absud (systeme/absud.js)
//   absicht:   nur für den Absud: "elixier" (Vorgabe) oder "gift"
//   schule:    eine Brauschule der Brauerin (wesen.brauschulen, systeme/brauschulen.js) oder null (Vorgabe, frei
//              gebraut); sie verschiebt das Profil, ihre Modifikatoren wirken (Tag der Schule) und sie zählt für die
//              Bedingungen der Zielgebiete (systeme/sud.js); der Absud kennt keine Schule
//   Ablehnungen: im_kampf, kein_kessel, keine_zutaten, keine_zutat, zu_viel, kessel_voll, zu_viele_portionen,
//                kultur_unbekannt, schule_unbekannt, schule_gaerungsart (die Schule braut nicht mit dieser Kultur),
//                schule_zutaten (die Schule braut nicht mit einer der Zutaten),
//                keine_flora (spontan auf einer Ebene ohne Flora), keine_gefaesse (weniger leere Gefäße als Portionen),
//                ungueltig
// Ablauf: der Wurf "brauen" setzt je Achse den Punkt im Bereich der Vorschau, der Wurf "verderben" (1 bis 100)
// entscheidet: bis zur Chance des Verderbens verdorben (dann vielleicht ein Verderber, systeme/reifen.js), bis zu ihr plus
// regeln.brauen.schwach.chance sauer (die Säure steigt um schwach.plus), sonst gelungen; brauen.retten verschiebt einen
// Anteil der Chance des Verderbens in die des Sauren; Zutaten und Gefäße sind
// verbraucht, die Portionen kommen ins Gepäck und beginnen zu reifen (systeme/reifen.js).
// Modifikatoren der Brauerin mit dem Tag der Schule: brauen.sauer auf regeln.brauen.schwach.chance, brauen.guete (Punkte)
// auf die Güte eines Suds, der nicht verdorben ist, höchstens brauen.gueteHoechstens (Grundwert 100); ueberfluss (Prozent, Grundwert 0, ohne Chance kein
// Wurf "ueberfluss"): je Portion eine zweite, solange leere Gefäße da sind, nicht bei einem verdorbenen Sud und nicht im
// Absud; Meldung kessel_fliesst_ueber mit wer und anzahl nach der des Suds.
// Ausreißer (Schulen mit ausreisser, systeme/brauschulen.js): ein Wurf "ausreisser" (1 bis 100) macht einen nicht
// verdorbenen Sud prächtig oder fade; das ändert jeden Eintrag von sud.wirkung und steht in sud.ausreisser ("praechtig"
// oder "fade", Adjektiv am Getränk, systeme/reifen.js); ein prächtiger ohne Zusatz würfelt "laune" um einen zufälligen
// Zustand aus launen. Meldungen sud_praechtig und sud_fade mit wer, danach laune_der_luft mit wer und zustand. Ohne eine
// solche Schule fällt kein Wurf.
// Rezeptur (systeme/rezepte.js): ein abgewandelter Sud trägt sud.kniffanteil, wenn weniger als 100 Prozent des Kniffs
// bleiben; Nachsteuern (brauen.nachsteuern, Prozent jeder Achse, Grundwert 0) zieht die Mitte eines freien Suds in ein
// aufgedecktes Zielgebiet, die eines Hausrezepts in seines (systeme/sud.js mitteNachsteuern), schon in der Vorschau; trifft
// ein Sud nach einem Hausrezept mit Handschrift, trägt er deren Bonus als sud.kniffbonus oder ihren Zusatz, wenn er sonst
// keinen hat, abgewandelt den Bonus anteilig und den Zusatz nur bei 100 Prozent.
// Hefen und Kulturen (systeme/kulturen.js): die Brauerin braut mit den Werten aus kulturDerBrauerin (vorbereitet.kulturdaten);
// ein nicht verdorbener Sud veredelt seine Kultur und lässt sie manchmal mutieren (kulturGebrauchen, die gebrauten
// Portionen ohne die des Überflusses); mit einer eigenen Kultur trägt die Abfrage der Güte den Tag "zuchtkultur".
// Rohstoffe (systeme/rohstoffe.js): eingabe.extrakte trägt den Extrakt je Zutat, wo die Skills der Brauerin ihn ändern;
// Wirkung und Güte steigen nach dem Anteil der Rohstoffart an den Grundstoffen.
// Meldungen: gebraut (ohne Zielgebiet), gebraut_getroffen (mit zielgebiet), gebraut_verdorben, je mit wer, was, anzahl;
// danach bedingung_verfehlt, wenn der Punkt in einem Zielgebiet liegt, dessen Bedingungen der Sud verfehlt
// (systeme/brauschulen.js)
// Unbekannte Kräuter lernt Ninkasi mit jedem Sud und Absud kennen (systeme/absud.js krautKennenlernen).
// Nach einem gefundenen Rezept trägt die Eingabe eingabe.rezept, das für die Bedingungen der Zielgebiete zählt.
// Absud: der Wurf "absud" (1 bis 100) wählt zwischen misslungen, gelungen und umgeschlagen (systeme/absud.js); die Kräuter
// darin lernt Ninkasi kennen, die Sorte erkennt sie; Meldungen absud_gelungen, absud_umgeschlagen, absud_misslungen mit
// wer, was und anzahl. Ein Absud verdirbt nicht. Nach einem Rezept des Absuds (systeme/rezepte.js) wirkt der Kniff
// eines gefundenen in der Rechnung, ein gelungener trägt absud.rezept; danach erstes Gelingen und Hausrezept.
// Wirkung (siehe docs/Sude.md, Wirkung): beim Brauen schreibt der Sud in sud.wirkung: { <name>: prozent } fest, was die
// Modifikatoren der Brauerin auf brauen.wirkung und brauen.wirkung.<name> (Schule, Skills, Zustände, Ausrüstung) mit
// denen der Kultur und der Zutaten (verdünnt nach Stück je Portion) ergeben; nur Einträge, die nicht 100 sind. Beim
// Trinken kommen die Modifikatoren der Trinkerin auf trinken.wirkung und trinken.wirkung.<name> dazu.
// Zusätze (siehe docs/Sude.md, Wirkung): die Kräuter mit zutat.zusatz geben je Zustand einen Gehalt (systeme/sud.js
// zusatzGehalte); trägt der Sud mehr Zustände als brauen.zusaetze erlaubt (Vorgabe regeln.brauen.zusatz.hoechstens,
// Modifikatoren der Brauerin, etwa einer Schule), bleiben nur die stärksten, dazu mit brauen.weitererZusatz (Kräuter und
// Würze, göttlich) der nächste mit so viel Prozent seiner Dauer; brauen.zusatzgehalt hebt den Gehalt. Der Sud schreibt
// sud.zusaetze: { <zustand>: { gehalt, dauer } } fest, die Dauer des Zustands mal brauen.zusatzdauer Prozent.
// Baustein sud_wirken: wirkt beim Trinken den Sud aus der Ablage (kontext.werte.sud, gesetzt von trinken in
// systeme/inventar.js): Heilung je Wert, Zustände über die Zeit, Pegel, Effekt des Zielgebiets, Zustände der Zusätze.
// Zutaten aufheben (Haken aufgehoben): beim ersten Aufheben einer Zutatenart im Lauf bekommt Ninkasi Wissens-EP
// (systeme/wissen.js); Kulturen gewinnen steht in systeme/kulturen.js.

import { anmelden, holen } from "../kern/register.js";
import { entitaetMitId, entitaetEntfernen, ausDatenErzeugen, ausDemInventarNehmen, entitaetenAuf } from "../kern/zustand.js";
import { melden, bezugAuf } from "../kern/ereignisse.js";
import { effektAnwenden } from "../kern/effekte.js";
import { bausteinAnmelden } from "../kern/bausteine.js";
import { modifiziert, modifikatorenAufgeschluesselt, verrechnet } from "../kern/werte.js";
import { WELTTICK } from "../kern/zeit.js";
import { wurfGanzzahl, wurfProzent } from "../kern/wurf.js";
import { gelaendeAuf } from "../welt/karte.js";
import { imKampf } from "./kampfzustand.js";
import { insInventar, anzahlVon } from "./inventar.js";
import { zutatGebucht } from "./wissen.js";
import { aufgedeckteZielgebiete, rezeptFinden, nachAbwandlung, abwandelnAnteil, nachDemSud, nachDemAbsud, nachAbsudRezept, kniffVon } from "./rezepte.js";
import { stufenBeginnen, verderberWuerfeln } from "./reifen.js";
import { POLE, gegenpol, absudregeln, absudVorbereiten, ausgangWuerfeln, getraenkFuer, krautKennenlernen } from "./absud.js";
import { erkennen } from "./kennen.js";
import { kulturDerBrauerin, kulturGebrauchen } from "./kulturen.js";
import { extrakteDerBrauerin, rohstoffModifikatoren, rohstoffGuete } from "./rohstoffe.js";
import { schulumstaende, schulePasstZurGaerung, schulePasstZuZutaten, ausreisserDerSchule, bedingungHinweisMelden } from "./brauschulen.js";
import {
  brauregeln, achsenVon, sudRechnen, unschaerfeBerechnen, SPONTAN, bereichBerechnen, zielgebietFinden, erreichbareZielgebiete,
  profilRunden, gueteRunden, wirkungBerechnen, umfeldDesSuds, verfehlteZielgebiete, wirkungsnamenVon, wirkungsziele, WIRKUNG_BRAUEN,
  WIRKUNG_TRINKEN, zutatenModifikatoren, wirkungsTagsBeimBrauen, zielgebietTags, zusatzGehalte, gaerungsartVon, mitteNachsteuern,
} from "./sud.js";

// Felder um die Brauerin in fester Reihenfolge, das eigene zuerst
const NACHBARN = [[0, 0], [-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];

// Alle Kessel { x, y, kessel, gelaende? | gegenstandId? | hand? } neben oder unter dem Wesen, je Feld einer, das eigene
// Feld zuerst, dann zeilenweise von links oben. Auf einem Feld zählt zuerst das Gelände, dann ein Kessel am Boden; einer
// im Gepäck hat keine Position und zählt nicht. Ohne echten Kessel braut ein Wesen mit dem Modifikator handkessel über 0
// (Brauen allgemein, göttlich) aus der Hand: ein Kessel auf seinem Feld mit so vielen Portionen, ohne Verderben und
// Streuung, mit hand: true.
export function kesselUm(spiel, wesen) {
  if (!wesen?.position) return [];
  const gefunden = [];
  for (const [dx, dy] of NACHBARN) {
    const x = wesen.position.x + dx, y = wesen.position.y + dy;
    const gelaende = gelaendeAuf(spiel, x, y);
    if (gelaende?.kessel) {
      gefunden.push({ x, y, kessel: gelaende.kessel, gelaende });
      continue;
    }
    const amBoden = entitaetenAuf(spiel.zustand, x, y).find((entitaet) => entitaet.kessel);
    if (amBoden) gefunden.push({ x, y, kessel: amBoden.kessel, gegenstandId: amBoden.id });
  }
  if (!gefunden.length) {
    const portionen = modifiziert(spiel, wesen, "handkessel", 0);
    if (portionen > 0) gefunden.push({ x: wesen.position.x, y: wesen.position.y, kessel: { portionen }, hand: true });
  }
  return gefunden;
}

// Ein Kessel aus kesselUm: mit feld der dort, sonst der erste; null ohne
export const kesselBei = (spiel, wesen, feld = null) =>
  kesselUm(spiel, wesen).find((kessel) => !feld || (kessel.x === feld.x && kessel.y === feld.y)) ?? null;

// Stück Zutaten, die ein Kessel je Portion höchstens nimmt: seine stueckeJePortion, sonst regeln.brauen.stueckeJePortion
export const stueckeJePortionIm = (daten, kessel) => kessel.stueckeJePortion ?? brauregeln(daten).stueckeJePortion;

const imGepaeck = (wesen, id) => Boolean(wesen.inventar) && wesen.inventar.includes(id);
const gegenstaendeIm = (spiel, wesen) => (wesen.inventar || []).map((id) => entitaetMitId(spiel.zustand, id)).filter(Boolean);

// Zutaten im Gepäck in seiner Reihenfolge
export const zutatenIm = (spiel, wesen) => gegenstaendeIm(spiel, wesen).filter((gegenstand) => gegenstand.zutat);
// Leere Gefäße im Gepäck in seiner Reihenfolge, ohne Angelegtes
export const gefaesseIm = (spiel, wesen) => gegenstaendeIm(spiel, wesen).filter((gegenstand) => gegenstand.gefaess && !(wesen.ausgeruestet || []).includes(gegenstand.id));
const anzahlGefaesse = (spiel, wesen) => gefaesseIm(spiel, wesen).reduce((summe, gefaess) => summe + anzahlVon(gefaess), 0);

// Prüft einen Befehl und rechnet seine Vorschau; { grund } oder { kessel, eingabe, mitte, gaerung, unschaerfe, bereich,
// erreichbar, fuellung, fassen, portionen, gefaesse, rezept, wirkung, zusatz, gehalte, zusaetze, kulturdaten, kniffanteil?,
// nachgesteuert? }; kulturdaten sind die Werte der Kultur mit den Skills der Brauerin; kniffanteil steht nur bei einem abgewandelten Rezept, nachgesteuert ist das Zielgebiet, das die Mitte
// heranzog; erreichbar nennt nur aufgedeckte Zielgebiete, rezept ist
// der Schlüssel des Rezepts im Buch, nach dem gebraut wird (systeme/rezepte.js), oder null; wirkung die Prozente der
// Brauerin ohne Zielgebiet (siehe Kopf, Wirkung), zusatz die Modifikatoren von Kultur und Zutaten darauf; gehalte die
// Gehalte der Zusätze je Zustand, zusaetze was die Brauerin davon festschreiben würde (nur die stärksten). Die Vorschau prüft weder den Kampf noch die Gefäße, damit das
// Fenster auch dann rechnet; fassen ist die höchste Füllung für diese Portionen. Ohne Kultur ein Absud: { art: "absud",
// kessel, eingabe: { zutaten, portionen, absicht }, wahr, vermutet, unbekannt, fuellung, fassen, portionen, gefaesse,
// rezept } (systeme/absud.js absudVorbereiten), rezept der Schlüssel eines Rezepts des Absuds im Buch oder null.
export function sudVorbereiten(spiel, wesen, befehl) {
  const regeln = brauregeln(spiel.daten);
  const kessel = kesselBei(spiel, wesen, befehl.kessel ?? null);
  if (!kessel) return { grund: "kein_kessel" };
  const verfahren = { ...regeln.verfahren, ...befehl.verfahren };
  if (!regeln.gewuerz[verfahren.gewuerz]) return { grund: "ungueltig" };
  const kultur = befehl.kultur ?? null;
  const absicht = befehl.absicht ?? POLE[0];
  if (kultur === null && !POLE.includes(absicht)) return { grund: "ungueltig" };
  const flora = spiel.zustand.ebene?.flora ?? null;
  if (kultur === SPONTAN && !flora) return { grund: "keine_flora" };
  if (kultur !== null && kultur !== SPONTAN && !(wesen.kulturen || []).includes(kultur)) return { grund: "kultur_unbekannt" };
  const schule = befehl.schule ?? null;
  if (schule !== null && !(wesen.brauschulen || []).includes(schule)) return { grund: "schule_unbekannt" };
  if (kultur !== null && !schulePasstZurGaerung(spiel.daten, schule, gaerungsartVon(spiel.daten, kultur, flora))) return { grund: "schule_gaerungsart" };
  if (!Array.isArray(befehl.zutaten) || befehl.zutaten.length === 0) return { grund: "keine_zutaten" };
  const zutaten = [], gesehen = new Set();
  let fuellung = 0;
  for (const { gegenstandId, menge } of befehl.zutaten) {
    if (!Number.isInteger(menge) || menge < 1 || gesehen.has(gegenstandId)) return { grund: "ungueltig" };
    gesehen.add(gegenstandId);
    const gegenstand = imGepaeck(wesen, gegenstandId) ? entitaetMitId(spiel.zustand, gegenstandId) : null;
    if (!gegenstand?.zutat) return { grund: "keine_zutat" };
    if (menge > anzahlVon(gegenstand)) return { grund: "zu_viel" };
    zutaten.push({ typ: gegenstand.typ, menge });
    fuellung += menge;
  }
  if (kultur !== null && !schulePasstZuZutaten(spiel.daten, schule, zutaten.map(({ typ }) => typ))) return { grund: "schule_zutaten" };
  const gefaesse = anzahlGefaesse(spiel, wesen);
  const portionen = befehl.portionen ?? Math.max(1, Math.min(kessel.kessel.portionen, gefaesse));
  if (!Number.isInteger(portionen) || portionen < 1) return { grund: "ungueltig" };
  if (portionen > kessel.kessel.portionen) return { grund: "zu_viele_portionen" };
  const fassen = portionen * stueckeJePortionIm(spiel.daten, kessel.kessel);
  if (fuellung > fassen) return { grund: "kessel_voll" };
  if (kultur === null) {
    const eingabe = { zutaten, portionen, absicht };
    const rezept = rezeptFinden(spiel, eingabe, nachAbsudRezept);
    const rechnung = absudVorbereiten(spiel, wesen, eingabe, { kniff: rezept ? kniffVon(spiel, rezept) : {}, nachRezept: Boolean(rezept) });
    return { art: "absud", kessel, eingabe, ...rechnung, fuellung, fassen, portionen, gefaesse, rezept };
  }
  const kulturdaten = kulturDerBrauerin(spiel, wesen, kultur, { flora, umstaende: schulumstaende(schule) });
  const extrakte = extrakteDerBrauerin(spiel, wesen, zutaten);
  const eingabe = { zutaten, verfahren, kultur, portionen, vergaerung: kulturdaten?.vergaerung, vertraegt: kulturdaten?.vertraegt, ...(extrakte && { extrakte }), ...(kultur === SPONTAN && { flora }), ...(schule && { schule }) };
  const { profil, gaerung } = sudRechnen(spiel.daten, eingabe);
  const genau = rezeptFinden(spiel, eingabe);
  const anteil = genau ? 0 : abwandelnAnteil(spiel, wesen);
  const rezept = genau ?? (anteil > 0 ? rezeptFinden(spiel, eingabe, (eintrag, sud) => nachAbwandlung(spiel.daten, eintrag, sud)) : null);
  const kniffanteil = rezept && !genau ? { kniffanteil: anteil } : {};
  // nach einem gefundenen Rezept zählt es für die Bedingungen der Zielgebiete (systeme/sud.js umfeldDesSuds)
  if (rezept && spiel.zustand.rezepte[rezept].art === "gefunden") eingabe.rezept = rezept;
  const gesteuert = nachsteuernAmKessel(spiel, wesen, profil, eingabe, rezept);
  const mitte = gesteuert?.profil ?? profil;
  const { unschaerfe, bereich } = streuungAmKessel(spiel, wesen, kessel, mitte, Boolean(rezept), kultur === SPONTAN, schule);
  const erreichbar = erreichbareZielgebiete(spiel.daten, bereich, aufgedeckteZielgebiete(spiel));
  const zusatz = zusatzAmKessel(spiel, wesen, kulturdaten, eingabe);
  const wirkung = wirkungDerBrauerin(spiel, wesen, { ...umfeldDesSuds(eingabe), zusatz });
  const umfeld = umfeldDesSuds(eingabe);
  const gehaltProzent = Math.max(0, modifiziert(spiel, wesen, "brauen.zusatzgehalt", 100, { tags: wirkungsTagsBeimBrauen(spiel.daten, umfeld) }));
  const gehalte = zusatzGehalte(spiel.daten, zutaten, portionen, gehaltProzent);
  const zusaetze = zusaetzeDerBrauerin(spiel, wesen, { ...umfeld, gehalte });
  return { kessel, eingabe, kulturdaten, mitte, gaerung, unschaerfe, bereich, erreichbar, fuellung, fassen, portionen, gefaesse, rezept, wirkung, zusatz, gehalte, zusaetze, ...kniffanteil, ...(gesteuert && { nachgesteuert: gesteuert.zielgebiet }) };
}

// Nachsteuern (siehe Kopf): { profil, zielgebiet } oder null; nach einem gefundenen Rezept nie
function nachsteuernAmKessel(spiel, wesen, mitte, eingabe, rezept) {
  if (eingabe.rezept) return null;
  const prozent = modifiziert(spiel, wesen, "brauen.nachsteuern", 0, schulumstaende(eingabe.schule ?? null));
  if (prozent <= 0) return null;
  return mitteNachsteuern(spiel.daten, mitte, umfeldDesSuds(eingabe), prozent, rezept ? [spiel.zustand.rezepte[rezept].zielgebiet] : aufgedeckteZielgebiete(spiel));
}

// Modifikatoren der Kultur (oder Flora), der Zutaten und der Rohstoffskills auf die Wirkung eines Suds am Kessel
const zusatzAmKessel = (spiel, wesen, kulturdaten, eingabe) => [
  ...kulturModifikatoren(kulturdaten), ...zutatenModifikatoren(spiel.daten, eingabe.zutaten, eingabe.portionen), ...rohstoffModifikatoren(spiel, wesen, eingabe.zutaten),
];
export const kulturModifikatoren = (kulturdaten) => (kulturdaten?.modifikatoren ?? []).map((modifikator) => ({ ...modifikator, quelle: "kultur" }));

// Prozente je Name der Wirkung (systeme/sud.js wirkungsnamenVon) aus den Modifikatoren des Wesens auf die Ziele unter
// praefix und den zusätzlichen; nur Einträge, die nicht 100 sind, nicht unter 0
function wirkungsprozente(spiel, wesen, praefix, umstaende, zusatz = []) {
  const ergebnis = {};
  for (const name of wirkungsnamenVon(spiel.daten)) {
    const ziele = wirkungsziele(praefix, name);
    const modifikatoren = [...modifikatorenAufgeschluesselt(spiel, wesen, ziele, umstaende), ...zusatz.filter((modifikator) => ziele.includes(modifikator.ziel))];
    const prozent = Math.max(0, verrechnet(100, modifikatoren));
    if (prozent !== 100) ergebnis[name] = prozent;
  }
  return ergebnis;
}

// Wirkung, die eine Brauerin festschreibt (siehe Kopf); umfeld { schule, kultur, zutaten: [typ], zielgebiet? } gibt
// die Tags der Abfragen (systeme/sud.js wirkungsTagsBeimBrauen), zusatz die Modifikatoren von Kultur und Zutaten
export function wirkungDerBrauerin(spiel, wesen, { zusatz = [], ...umfeld }) {
  return wirkungsprozente(spiel, wesen, WIRKUNG_BRAUEN, { tags: wirkungsTagsBeimBrauen(spiel.daten, umfeld) }, zusatz);
}

// Wirkung der Trinkerin auf einen Sud (siehe Kopf), mit Name und Familie seines Zielgebiets als Tags
export const wirkungDerTrinkerin = (spiel, wesen, sud) => wirkungsprozente(spiel, wesen, WIRKUNG_TRINKEN, { tags: zielgebietTags(spiel.daten, sud.zielgebiet) });

// Wie viele Zusätze eine Brauerin zulässt (umfeld wie bei wirkungDerBrauerin): { erlaubt, weiterer }, erlaubt mit voller
// Dauer, der nächste mit weiterer Prozent (0 bis 100) seiner Dauer
export function zusatzgrenzen(spiel, wesen, umfeld) {
  const umstaende = { tags: wirkungsTagsBeimBrauen(spiel.daten, umfeld) };
  return {
    erlaubt: Math.max(0, modifiziert(spiel, wesen, "brauen.zusaetze", brauregeln(spiel.daten).zusatz.hoechstens, umstaende)),
    weiterer: Math.max(0, Math.min(100, modifiziert(spiel, wesen, "brauen.weitererZusatz", 0, umstaende))),
  };
}

// Zusätze, die eine Brauerin festschreibt (siehe Kopf): { <zustand>: { gehalt, dauer } }, die stärksten zuerst (höchster
// Gehalt, bei Gleichstand der in den Daten zuerst stehende), so viele die zusatzgrenzen zulassen; umfeld wie bei
// wirkungDerBrauerin, gehalte aus systeme/sud.js zusatzGehalte
export function zusaetzeDerBrauerin(spiel, wesen, { gehalte = {}, ...umfeld }) {
  const { erlaubt, weiterer } = zusatzgrenzen(spiel, wesen, umfeld);
  const zustaende = Object.keys(spiel.daten.zustaende).filter((zustand) => gehalte[zustand] !== undefined)
    .sort((a, b) => gehalte[b] - gehalte[a]).slice(0, erlaubt + (weiterer > 0 ? 1 : 0));
  if (!zustaende.length) return {};
  const prozent = Math.max(0, modifiziert(spiel, wesen, "brauen.zusatzdauer", 100, { tags: wirkungsTagsBeimBrauen(spiel.daten, umfeld) }));
  const dauerVon = (zustand, stelle) => Math.floor((spiel.daten.zustaende[zustand].dauer * prozent * (stelle < erlaubt ? 100 : weiterer)) / 10000);
  return Object.fromEntries(zustaende.map((zustand, stelle) => [zustand, { gehalt: gehalte[zustand], dauer: dauerVon(zustand, stelle) }]));
}

// Schreibt die Wirkung der Brauerin in den Sud, wenn sie nicht überall 100 ist, und die Zusätze (umfeld.gehalte)
export function wirkungFestschreiben(spiel, wesen, sud, umfeld) {
  const wirkung = wirkungDerBrauerin(spiel, wesen, { ...umfeld, zielgebiet: sud.zielgebiet });
  if (Object.keys(wirkung).length) sud.wirkung = wirkung;
  const zusaetze = zusaetzeDerBrauerin(spiel, wesen, { ...umfeld, zielgebiet: sud.zielgebiet });
  if (Object.keys(zusaetze).length) sud.zusaetze = zusaetze;
}

// Unschärfe und Bereich am Kessel: die Achsen mal Kessel, nach Rezept mal regeln.brauen.rezeptUnschaerfe Prozent,
// spontan mal regeln.brauen.spontan.unschaerfe Prozent, mit Modifikatoren auf brauen.unschaerfe
function streuungAmKessel(spiel, wesen, kessel, mitte, nachRezept, spontan, schule = null) {
  const regeln = brauregeln(spiel.daten);
  const grundUnschaerfe = Math.floor(((kessel.kessel.unschaerfe ?? 100) * (nachRezept ? regeln.rezeptUnschaerfe : 100) * (spontan ? regeln.spontan.unschaerfe : 100)) / 10000);
  const unschaerfe = unschaerfeBerechnen(spiel.daten, modifiziert(spiel, wesen, "brauen.unschaerfe", grundUnschaerfe, schulumstaende(schule)));
  return { unschaerfe, bereich: bereichBerechnen(spiel.daten, mitte, unschaerfe) };
}

// Chance in Prozent, dass ein Sud verdirbt, bevor brauen.retten einen Teil davon nur sauer werden lässt: Regelwert plus
// Kessel plus Kultur (oder Flora), mit Modifikatoren auf brauen.verderben
function verderbenRoh(spiel, wesen, vorbereitet) {
  const grund = brauregeln(spiel.daten).verderben + (vorbereitet.kessel.kessel.verderben ?? 0) + (vorbereitet.kulturdaten?.verderben ?? 0);
  return Math.max(0, Math.min(100, modifiziert(spiel, wesen, "brauen.verderben", grund, schulumstaende(vorbereitet.eingabe.schule))));
}

// Anteil in Prozent (0 bis 100) der rohen Chance des Verderbens, der statt zu verderben nur sauer wird (Modifikatoren
// auf brauen.retten, Grundwert 0; Hygiene, Geselle)
function rettenAnteil(spiel, wesen, vorbereitet) {
  return Math.max(0, Math.min(100, modifiziert(spiel, wesen, "brauen.retten", 0, schulumstaende(vorbereitet.eingabe.schule))));
}

// Chance in Prozent, dass ein Sud verdirbt: die rohe Chance ohne den geretteten Anteil (abgerundet)
export function verderbenChance(spiel, wesen, vorbereitet) {
  return Math.floor((verderbenRoh(spiel, wesen, vorbereitet) * (100 - rettenAnteil(spiel, wesen, vorbereitet))) / 100);
}

// Nimmt menge Stück von einem Stapel im Gepäck, ohne neue Entitäten
export function mengeVerbrauchen(spiel, wesen, gegenstand, menge) {
  if (anzahlVon(gegenstand) > menge) {
    gegenstand.anzahl = anzahlVon(gegenstand) - menge;
    return;
  }
  ausDemInventarNehmen(wesen, gegenstand.id);
  entitaetEntfernen(spiel.zustand, gegenstand.id);
}

// Punkt des Suds: je Achse in fester Reihenfolge ein Wurf im Bereich um die Mitte
function punktWuerfeln(spiel, vorbereitet) {
  const punkt = {};
  for (const achse of achsenVon(spiel.daten)) {
    const [unten, oben] = vorbereitet.bereich[achse];
    punkt[achse] = unten === oben ? unten : wurfGanzzahl(spiel, "brauen", unten, oben);
  }
  return punkt;
}

// Chance in Prozent, dass ein Sud nicht verdirbt, aber sauer wird (nach der Chance des Verderbens gewürfelt):
// regeln.brauen.schwach.chance mit Modifikatoren auf brauen.sauer plus der gerettete Teil der rohen Chance des Verderbens
export function sauerChance(spiel, wesen, vorbereitet) {
  const verderben = verderbenChance(spiel, wesen, vorbereitet);
  const gerettet = verderbenRoh(spiel, wesen, vorbereitet) - verderben;
  const schwach = Math.max(0, modifiziert(spiel, wesen, "brauen.sauer", brauregeln(spiel.daten).schwach.chance, schulumstaende(vorbereitet.eingabe.schule)));
  return Math.max(0, Math.min(100 - verderben, schwach + gerettet));
}

const GUETE_HOECHSTENS = 100;

// Höchste Güte eines Suds mit den Modifikatoren der Brauerin auf brauen.gueteHoechstens (Punkte)
export const gueteGrenze = (spiel, wesen, schule = null) => Math.max(0, modifiziert(spiel, wesen, "brauen.gueteHoechstens", GUETE_HOECHSTENS, schulumstaende(schule)));

// Güte eines Suds mit den Modifikatoren der Brauerin auf brauen.guete, von 0 bis gueteGrenze; Tags sind die Schule und bei einer
// eigenen Kultur statt der wilden Flora "zuchtkultur" (Hefen und Kulturen, Meister); zutaten: [{ typ, menge }] bringen die
// Punkte ihrer Rohstoffarten dazu
export function gueteDerBrauerin(spiel, wesen, guete, schule = null, kultur = null, zutaten = []) {
  const tags = [...(schule ? [schule] : []), ...(kultur && kultur !== SPONTAN ? ["zuchtkultur"] : [])];
  return Math.max(0, Math.min(gueteGrenze(spiel, wesen, schule), modifiziert(spiel, wesen, "brauen.guete", guete + rohstoffGuete(spiel, wesen, zutaten), { tags })));
}

// Chance in Prozent (0 bis 100), dass eine Portion eine zweite ergibt (Modifikatoren auf ueberfluss, Grundwert 0)
export const ueberflussChance = (spiel, wesen, schule = null) => Math.max(0, Math.min(100, modifiziert(spiel, wesen, "ueberfluss", 0, schulumstaende(schule))));

// Portionen, die der Kessel über die gebrauten hinaus ergibt, höchstens so viele, wie danach noch Gefäße leer sind
function ueberflussWuerfeln(spiel, wesen, vorbereitet) {
  const chance = ueberflussChance(spiel, wesen, vorbereitet.eingabe.schule);
  const freieGefaesse = vorbereitet.gefaesse - vorbereitet.portionen;
  if (chance <= 0 || freieGefaesse <= 0) return 0;
  let mehr = 0;
  for (let i = 0; i < vorbereitet.portionen; i++) if (wurfProzent(spiel, "ueberfluss", chance)) mehr++;
  return Math.min(mehr, freieGefaesse);
}

// Ergebnis eines Suds: { typ, sud, text?, verdorben } für die Portionen
function ergebnisBestimmen(spiel, wesen, vorbereitet) {
  const punkt = punktWuerfeln(spiel, vorbereitet);
  const umfeld = umfeldDesSuds(vorbereitet.eingabe);
  const ergebnis = ergebnisAusPunkt(spiel, punkt, { verderben: verderbenChance(spiel, wesen, vorbereitet), sauer: sauerChance(spiel, wesen, vorbereitet), rezept: vorbereitet.rezept, umfeld });
  if (!ergebnis.verdorben) ergebnis.sud.guete = gueteDerBrauerin(spiel, wesen, ergebnis.sud.guete, vorbereitet.eingabe.schule, vorbereitet.eingabe.kultur, vorbereitet.eingabe.zutaten);
  wirkungFestschreiben(spiel, wesen, ergebnis.sud, { ...umfeld, zusatz: vorbereitet.zusatz, gehalte: vorbereitet.gehalte });
  if (ergebnis.sud.rezept) {
    const anteil = vorbereitet.kniffanteil ?? 100;
    if (anteil < 100) ergebnis.sud.kniffanteil = anteil;
    handschriftAnwenden(spiel, wesen, ergebnis.sud, umfeld, ergebnis.sud.rezept, anteil);
  }
  if (!ergebnis.verdorben) ergebnis.laune = ausreisserWuerfeln(spiel, wesen, ergebnis.sud, umfeld);
  return ergebnis;
}

// Schreibt den Kniff eines Hausrezepts in einen Sud nach ihm (siehe Kopf); ein Sud mit Zusatz behält seinen
function handschriftAnwenden(spiel, wesen, sud, umfeld, schluessel, anteil = 100) {
  if (spiel.zustand.rezepte[schluessel].art !== "haus") return;
  const { bonus, zustand, gehalt } = kniffVon(spiel, schluessel);
  const kniffbonus = Math.floor(((bonus ?? 0) * anteil) / 100);
  if (kniffbonus) sud.kniffbonus = kniffbonus;
  if (!zustand || anteil < 100 || sud.zusaetze) return;
  const zusaetze = zusaetzeDerBrauerin(spiel, wesen, { ...umfeld, zielgebiet: sud.zielgebiet, gehalte: { [zustand]: gehalt } });
  if (Object.keys(zusaetze).length) sud.zusaetze = zusaetze;
}

// Würfelt den Ausreißer einer Schule und die Laune eines prächtigen Suds und schreibt beides in den Sud (siehe Kopf); gibt
// den Zustand der Laune oder null
function ausreisserWuerfeln(spiel, wesen, sud, umfeld) {
  const chancen = ausreisserDerSchule(spiel, wesen, umfeld.schule);
  if (!chancen) return null;
  const wurf = wurfGanzzahl(spiel, "ausreisser", 1, 100);
  if (wurf > chancen.praechtig + chancen.fade) return null;
  sud.ausreisser = wurf <= chancen.praechtig ? "praechtig" : "fade";
  const prozent = sud.ausreisser === "praechtig" ? 100 + chancen.plus : 100 - chancen.minus;
  const wirkung = {};
  for (const name of wirkungsnamenVon(spiel.daten)) {
    const neu = Math.floor(((sud.wirkung?.[name] ?? 100) * prozent) / 100);
    if (neu !== 100) wirkung[name] = neu;
  }
  if (Object.keys(wirkung).length) sud.wirkung = wirkung;
  else delete sud.wirkung;
  if (sud.ausreisser !== "praechtig" || sud.zusaetze || chancen.laune <= 0 || !wurfProzent(spiel, "laune", chancen.laune)) return null;
  const { gehalt, zustaende } = spiel.daten.brauschulen[umfeld.schule].launen;
  const zustand = zustaende[wurfGanzzahl(spiel, "laune", 0, zustaende.length - 1)];
  const zusaetze = zusaetzeDerBrauerin(spiel, wesen, { ...umfeld, zielgebiet: sud.zielgebiet, gehalte: { [zustand]: gehalt } });
  if (!Object.keys(zusaetze).length) return null;
  sud.zusaetze = zusaetze;
  return zustand;
}

// Meldet einen Ausreißer und seine Laune
function ausreisserMelden(spiel, akteur, { sud, laune }) {
  if (!sud.ausreisser) return;
  melden(spiel, `sud_${sud.ausreisser}`, { wer: bezugAuf(akteur) });
  if (laune) melden(spiel, "laune_der_luft", { wer: bezugAuf(akteur), zustand: laune });
}

// Ergebnis aus dem Punkt eines Suds, für den Kessel: der Wurf "verderben"
// (1 bis 100) bis zur Chance verderben verdirbt (oder mit verdorben: true ohne Wurf), bis dazu plus sauer hebt die
// Säure, sonst gelingt er; rezept ist der Schlüssel eines Rezepts im Buch: trifft der Sud dessen Zielgebiet, trägt er
// sud.rezept (der Kniff wirkt nur bei einem gefundenen), sonst ist er frei und trägt sud.charge, die Nummer seines
// Brauvorgangs, so stapeln nur seine eigenen Portionen; umfeld (systeme/sud.js umfeldDesSuds) prüft die Bedingungen der Zielgebiete. Gibt
// { typ, sud, text?, verdorben, verfehlt } mit den Zielgebieten, deren Bedingungen der Punkt verfehlt (nicht verdorben)
export function ergebnisAusPunkt(spiel, punkt, { verderben, sauer, rezept: rezeptSchluessel = null, verdorben = false, umfeld = {} }) {
  const daten = spiel.daten, regeln = brauregeln(daten);
  const wurf = verdorben ? 0 : wurfGanzzahl(spiel, "verderben", 1, 100);
  if (verdorben || wurf <= verderben) {
    const { achse, plus, guete, getraenk } = regeln.verdorben;
    punkt[achse] = Math.min(regeln.achsen[achse].hoechstens, punkt[achse] + plus);
    return { typ: getraenk, sud: { profil: profilRunden(daten, punkt), zielgebiet: null, guete, charge: neueCharge(spiel) }, verdorben: true, verfehlt: [] };
  }
  // ein schwacher Wurf schiebt den Sud Richtung Säure, vor der Suche nach dem Zielgebiet
  if (wurf <= verderben + sauer) {
    const achse = regeln.verdorben.achse;
    punkt[achse] = Math.min(regeln.achsen[achse].hoechstens, punkt[achse] + regeln.schwach.plus);
  }
  const treffer = zielgebietFinden(daten, punkt, umfeld);
  const sud = { profil: profilRunden(daten, punkt), zielgebiet: treffer?.name ?? null, guete: treffer ? gueteRunden(daten, treffer.guete) : regeln.gueteFrei };
  // nach einem Rezept, das sein Zielgebiet trifft; der Kniff eines gefundenen wirkt (systeme/sud.js wirkungBerechnen)
  const rezept = rezeptSchluessel ? spiel.zustand.rezepte?.[rezeptSchluessel] : null;
  if (rezept && rezept.zielgebiet === treffer?.name) sud.rezept = rezeptSchluessel;
  else sud.charge = neueCharge(spiel);
  return { typ: regeln.getraenk, sud, ...(treffer && { text: daten.zielgebiete[treffer.name].text }), verfehlt: verfehlteZielgebiete(daten, punkt, umfeld) };
}

// Nummer eines neuen Brauvorgangs ohne Rezept (zustand.letzteCharge, laufend ab 1)
function neueCharge(spiel) {
  spiel.zustand.letzteCharge = (spiel.zustand.letzteCharge ?? 0) + 1;
  return spiel.zustand.letzteCharge;
}

// Der Stapel eines Suds, der eben Hausrezept wurde, trägt fortan dessen Schlüssel statt seiner Charge und stapelt mit
// späteren Suden nach diesem Rezept
function zumHausrezept(spiel, akteur, stapel, schluessel, umfeld) {
  for (const feld of ["charge", "kniffanteil", "kniffbonus"]) delete stapel.sud[feld];
  stapel.sud.rezept = schluessel;
  handschriftAnwenden(spiel, akteur, stapel.sud, umfeld, schluessel);
  ausDemInventarNehmen(akteur, stapel.id);
  delete stapel.getragenVon;
  insInventar(spiel, akteur, stapel);
}

anmelden("befehle", "brauen", {
  pruefen(spiel, akteur, befehl) {
    if (imKampf(spiel, akteur)) return "im_kampf";
    const vorbereitet = sudVorbereiten(spiel, akteur, befehl);
    if (vorbereitet.grund) return vorbereitet.grund;
    return vorbereitet.gefaesse >= vorbereitet.portionen ? null : "keine_gefaesse";
  },
  ausfuehren(spiel, akteur, befehl) {
    const vorbereitet = sudVorbereiten(spiel, akteur, befehl);
    if (vorbereitet.art === "absud") return absudAbfuellen(spiel, akteur, befehl, vorbereitet);
    const ergebnis = ergebnisBestimmen(spiel, akteur, vorbereitet);
    for (const { gegenstandId, menge } of befehl.zutaten) mengeVerbrauchen(spiel, akteur, entitaetMitId(spiel.zustand, gegenstandId), menge);
    kraeuterKennenlernen(spiel, akteur, vorbereitet.eingabe.zutaten);
    const mehr = ergebnis.verdorben ? 0 : ueberflussWuerfeln(spiel, akteur, vorbereitet);
    const portionen = vorbereitet.portionen + mehr;
    const portion = portionenAbfuellen(spiel, akteur, portionen, ergebnis.typ, (getraenk) => {
      getraenk.sud = structuredClone(ergebnis.sud);
      if (ergebnis.text) getraenk.text = ergebnis.text;
      stufenBeginnen(spiel, akteur, getraenk, ergebnis.verdorben);
    });
    const art = ergebnis.typ !== brauregeln(spiel.daten).getraenk ? "gebraut_verdorben" : ergebnis.sud.zielgebiet ? "gebraut_getroffen" : "gebraut";
    melden(spiel, art, { wer: bezugAuf(akteur), was: { ...bezugAuf(portion), anzahl: portionen }, anzahl: portionen, zielgebiet: ergebnis.sud.zielgebiet });
    ausreisserMelden(spiel, akteur, ergebnis);
    if (mehr) melden(spiel, "kessel_fliesst_ueber", { wer: bezugAuf(akteur), anzahl: mehr });
    const hausrezept = art === "gebraut_getroffen" ? nachDemSud(spiel, akteur, vorbereitet, ergebnis.sud.zielgebiet) : null;
    if (hausrezept) zumHausrezept(spiel, akteur, portion, hausrezept, umfeldDesSuds(vorbereitet.eingabe));
    bedingungHinweisMelden(spiel, akteur, ergebnis.verfehlt);
    if (!ergebnis.verdorben) kulturGebrauchen(spiel, akteur, vorbereitet.eingabe.kultur, vorbereitet.portionen);
    if (ergebnis.verdorben) verderberWuerfeln(spiel, vorbereitet.kessel, vorbereitet.kulturdaten);
    return "brauen";
  },
});

// Unbekannte Kräuter eines Suds lernt die Brauerin kennen wie im Absud (systeme/absud.js)
const kraeuterKennenlernen = (spiel, wesen, zutaten) => new Set(zutaten.map(({ typ }) => typ)).forEach((typ) => krautKennenlernen(spiel, wesen, typ));

// Füllt so viele Portionen eines Gegenstands typ ab, je Portion ein Gefäß in der Reihenfolge des Gepäcks; das Getränk
// wiegt sein Gefäß und wird nach dem Trinken wieder dazu; einrichten(getraenk) setzt vor dem Einsortieren, was es trägt.
// Gibt die letzte Portion im Gepäck (für die Meldung)
export function portionenAbfuellen(spiel, akteur, portionen, typ, einrichten) {
  let portion = null;
  for (let i = 0; i < portionen; i++) {
    const gefaess = gefaesseIm(spiel, akteur)[0];
    const gefaessTyp = gefaess.typ, gefaessGewicht = gefaess.gewicht ?? 0;
    mengeVerbrauchen(spiel, akteur, gefaess, 1);
    const getraenk = ausDatenErzeugen(spiel, "gegenstaende", typ, null);
    getraenk.wirdZu = gefaessTyp;
    getraenk.gewicht = gefaessGewicht + brauregeln(spiel.daten).gewichtJePortion;
    einrichten(getraenk);
    portion = insInventar(spiel, akteur, getraenk);
  }
  return portion;
}

// Ein Absud am Kessel (siehe Kopf und systeme/absud.js), gewürfelt nach den wahren Chancen
function absudAbfuellen(spiel, akteur, befehl, vorbereitet) {
  const { wahr, eingabe } = vorbereitet;
  const regeln = absudregeln(spiel.daten);
  const ausgang = ausgangWuerfeln(wurfGanzzahl(spiel, "absud", 1, 100), wahr.chancen);
  for (const { gegenstandId, menge } of befehl.zutaten) mengeVerbrauchen(spiel, akteur, entitaetMitId(spiel.zustand, gegenstandId), menge);
  for (const typ of vorbereitet.unbekannt) krautKennenlernen(spiel, akteur, typ);
  const pol = ausgang === "gelungen" ? eingabe.absicht : gegenpol(eingabe.absicht);
  const typ = ausgang === "misslungen" ? regeln.misslungen : getraenkFuer(spiel.daten, wahr.fuehrend, pol);
  // erkannt vor dem Erzeugen, damit die Portionen kein Etikett tragen (systeme/kennen.js)
  erkennen(spiel, akteur, typ);
  const portion = portionenAbfuellen(spiel, akteur, vorbereitet.portionen, typ, (getraenk) => {
    if (ausgang === "misslungen") return;
    getraenk.absud = { richtung: wahr.fuehrend, pol, grad: wahr.grad };
    // nach einem gefundenen Rezept trägt der gelungene seinen Kniff (systeme/absud.js absud_wirken)
    if (ausgang === "gelungen" && vorbereitet.rezept && spiel.zustand.rezepte[vorbereitet.rezept].art === "gefunden") getraenk.absud.rezept = vorbereitet.rezept;
    const adjektiv = regeln.adjektive?.[wahr.grad];
    if (adjektiv) getraenk.adjektive = [adjektiv];
  });
  melden(spiel, `absud_${ausgang}`, { wer: bezugAuf(akteur), was: { ...bezugAuf(portion), anzahl: vorbereitet.portionen }, anzahl: vorbereitet.portionen });
  if (ausgang === "gelungen") nachDemAbsud(spiel, akteur, vorbereitet);
  return "brauen";
}

// Wirkung eines getrunkenen Suds, siehe wirkungBerechnen in systeme/sud.js
bausteinAnmelden("sud_wirken", {}, (spiel, kontext) => {
  const sud = kontext.werte.sud;
  if (!sud) return;
  const trinkerin = entitaetMitId(spiel.zustand, kontext.zielId);
  const wirkung = wirkungBerechnen(spiel.daten, sud, trinkerin ? wirkungDerTrinkerin(spiel, trinkerin, sud) : {});
  for (const [wertName, menge] of Object.entries(wirkung.mengen)) holen("bausteine", "heilen")(spiel, kontext, { wertName, menge });
  // über die Zeit: je Menge genau ein Welttick des Zustands (Süße heilt so nach und nach, daten/zustaende.js); die
  // Dauer endet eine Zeiteinheit nach dem letzten Takt, damit auch er wirkt, wo auch immer im Takt getrunken wird
  for (const { zustand, menge } of wirkung.zustaende) holen("bausteine", "zustand_setzen")(spiel, kontext, { zustand, dauer: menge * WELTTICK + 1 });
  if (wirkung.pegel > 0) holen("bausteine", "wert_aendern")(spiel, kontext, { wertName: "pegel", menge: wirkung.pegel });
  for (const effekt of wirkung.effekte) effektAnwenden(spiel, effekt, kontext);
  for (const { zustand, staerke, dauer } of wirkung.zusaetze) holen("bausteine", "zustand_setzen")(spiel, kontext, { zustand, dauer, staerke });
}, { brauchtZiel: true });

// Aufgehobene Zutaten: Wissens-EP (siehe Kopf)
anmelden("haken", "aufgehoben", (spiel, kontext) => {
  const wesen = entitaetMitId(spiel.zustand, kontext.quelleId), gegenstand = entitaetMitId(spiel.zustand, kontext.gegenstandId);
  if (wesen && gegenstand?.zutat) zutatGebucht(spiel, wesen, gegenstand.typ);
});
