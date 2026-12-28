// Laden und Prüfen der Inhalte (siehe docs/Architektur.md, Inhalte als Daten)
// Löst Vorlagen auf (Vererbung über "vorlage") und prüft Pflichtfelder, Typen und Verweise.
// Fehler werden gesammelt und zusammen gemeldet.

import { hat, holen, alle } from "./register.js";
import { istWuerfelausdruck } from "./zufall.js";
import { kurvenfehler } from "./kurven.js";
import { pruefsummeBerechnen } from "./pruefsumme.js";
import { HAKENKATALOG, AUSLOESER_ROLLEN, AUSLOESER_ZIELE } from "./hakenkatalog.js";
import { HINTERLASSENSCHAFT_REGELN, MODIFIKATORARTEN } from "./werte.js";
import { TRIFFT_ARTEN, ZIELARTEN } from "../systeme/zielauswahl.js";
import { STAPELREGELN, VERLAEUFE } from "../systeme/zustaende.js";
import { KAMPFWERTE } from "../systeme/kampf.js";
import { TAGS_DER_HANDHABUNG, TAGS_DER_HAENDE } from "../systeme/ausruestung.js";
import { FAEHIGKEITSARTEN } from "../systeme/faehigkeiten.js";
import { BEZIEHUNGEN } from "../systeme/fraktionen.js";
import { WACHZUSTAENDE } from "../systeme/wahrnehmung.js";
import { WAHLREGELN } from "../ki/handlungen.js";
import { UNTERBRECHUNGSGRUENDE } from "../systeme/laufendeAktionen.js";
import { BEWEGUNGSARTEN } from "../welt/karte.js";
import { ERSATZ_ZIELE } from "../systeme/ersatz.js";
import { HOECHSTE_STUFE, ANZAHL_TIERS, eigenschaftenPruefen } from "../systeme/skills.js";
import { VORZUEGE } from "../systeme/lernen.js";
import { KENNZAHLEN, FORMTRENNER, WIRKUNG_BRAUEN, wirkungsnamenVon } from "../systeme/sud.js";

// Vorbelegung des Cursors im Zielmodus (eingabe/zielmodus.js)
const ZIELVORGABEN = ["feind", "gefaehrte", "selbst"];

const istObjekt = (wert) => wert && typeof wert === "object" && !Array.isArray(wert);

// Tiefes Zusammenführen: Objekte werden gemischt, alles andere (auch Arrays) ersetzt
function mischen(basis, abweichung) {
  const ergebnis = structuredClone(basis);
  for (const [schluessel, wert] of Object.entries(abweichung)) {
    if (istObjekt(wert) && istObjekt(ergebnis[schluessel])) {
      ergebnis[schluessel] = mischen(ergebnis[schluessel], wert);
    } else {
      ergebnis[schluessel] = structuredClone(wert);
    }
  }
  return ergebnis;
}

function vorlagenAufloesen(sammlung, bereich, fehler) {
  const fertig = {};
  const aufloesen = (name, kette) => {
    if (fertig[name]) return fertig[name];
    const eintrag = sammlung[name];
    if (!eintrag.vorlage) return (fertig[name] = structuredClone(eintrag));
    if (kette.includes(eintrag.vorlage)) {
      fehler.push(`${bereich}.${name}: Vorlagen bilden einen Kreis (${[...kette, eintrag.vorlage].join(" > ")})`);
      return (fertig[name] = structuredClone(eintrag));
    }
    if (!sammlung[eintrag.vorlage]) {
      fehler.push(`${bereich}.${name}: Vorlage "${eintrag.vorlage}" gibt es nicht`);
      return (fertig[name] = structuredClone(eintrag));
    }
    const basis = aufloesen(eintrag.vorlage, [...kette, eintrag.vorlage]);
    const { abstrakt: _, ...basisOhneAbstrakt } = basis;
    return (fertig[name] = mischen(basisOhneAbstrakt, eintrag));
  };
  for (const name of Object.keys(sammlung)) aufloesen(name, [name]);
  return fertig;
}

const istGanzzahl = Number.isInteger;

function pruefeText(texte, schluessel, ort, fehler) {
  if (typeof schluessel !== "string") return fehler.push(`${ort}: Textschlüssel fehlt`);
  if (texte && !(schluessel in texte)) fehler.push(`${ort}: Text "${schluessel}" fehlt in der Sprachdatei`);
}

// Ein Adjektiv ist in jeder Sprache ein Eintrag { adjektiv, … }; die Einzelheiten prüft die Grammatik (tests/sprachen.test.js)
function pruefeAdjektiv(texte, schluessel, ort, fehler) {
  pruefeText(texte, schluessel, ort, fehler);
  if (texte && schluessel in texte && typeof texte[schluessel]?.adjektiv !== "string") fehler.push(`${ort}: Text "${schluessel}" ist kein Adjektiv`);
}

// Texte von Wesen und Gegenständen sind Hauptwörter; die Prüfung kommt von der Grammatik der Sprache, die festen
// Adjektive des Hauptworts (adjektive: [Schlüssel]) müssen Adjektive sein
function pruefeNomen(sprache, schluessel, fehler) {
  if (!sprache.texte || !(schluessel in sprache.texte)) return;
  const eintrag = sprache.texte[schluessel];
  if (sprache.nomenPruefen) fehler.push(...sprache.nomenPruefen(eintrag, `Text "${schluessel}"`));
  if (eintrag?.adjektive === undefined) return;
  if (!Array.isArray(eintrag.adjektive)) return fehler.push(`Text "${schluessel}": adjektive muss eine Liste von Textschlüsseln sein`);
  for (const adjektiv of eintrag.adjektive) pruefeAdjektiv(sprache.texte, adjektiv, `Text "${schluessel}".adjektive`, fehler);
}

function pruefeEffektVerweis(daten, effektName, ort, fehler) {
  if (!daten.effekte[effektName]) fehler.push(`${ort}: Effekt "${effektName}" gibt es nicht`);
}

function pruefeWesen(daten, sprache, name, wesen, fehler) {
  const ort = `wesen.${name}`;
  if (wesen.abstrakt) return;
  pruefeText(sprache.texte, wesen.text, ort, fehler);
  pruefeNomen(sprache, wesen.text, fehler);
  if (typeof wesen.fraktion !== "string") fehler.push(`${ort}: fraktion fehlt`);
  else if (!daten.fraktionen?.[wesen.fraktion]) fehler.push(`${ort}: Fraktion "${wesen.fraktion}" gibt es nicht`);
  if (!wesen.werte || !wesen.werte.lp) fehler.push(`${ort}: werte.lp fehlt`);
  for (const [wertName, wertDaten] of Object.entries(wesen.werte || {})) {
    // ohne grundwert nach oben offen, dann ist anfangswert Pflicht
    if (wertDaten.grundwert === undefined) {
      if (wertDaten.anfangswert === undefined) fehler.push(`${ort}: werte.${wertName} braucht grundwert oder, wenn nach oben offen, anfangswert`);
    } else if (!istGanzzahl(wertDaten.grundwert) || wertDaten.grundwert < 0) {
      fehler.push(`${ort}: werte.${wertName}.grundwert muss eine ganze Zahl >= 0 sein`);
    }
    if (wertDaten.anfangswert !== undefined && (!istGanzzahl(wertDaten.anfangswert) || wertDaten.anfangswert < 0)) fehler.push(`${ort}: werte.${wertName}.anfangswert muss eine ganze Zahl >= 0 sein`);
  }
  if (wesen.angriff !== undefined) fehler.push(`${ort}: angriff gibt es nicht mehr, Angriffe stehen als Liste in angriffe`);
  if (wesen.angriffe !== undefined) pruefeAngriffe(daten, wesen.angriffe, ort, fehler);
  pruefeKampfwerte(daten, wesen, ort, fehler);
  if (wesen.faehigkeiten !== undefined) pruefeFaehigkeitsliste(daten, wesen.faehigkeiten, ort, fehler);
  pruefeParameter(daten, { bewegung: BEWEGUNGSARTEN, tueren: ["oeffnen", "nicht"], tragkraft: "ganzzahl?", folgt: "wahrheitswert?" }, wesen, ort, fehler);
  // EP des Wesens (Lohn eines Siegs) und Eigenschaften, siehe systeme/lernen.js und systeme/skills.js
  pruefeParameter(daten, { ep: "ganzzahl?" }, wesen, ort, fehler);
  if (wesen.eigenschaften !== undefined) {
    if (!istObjekt(wesen.eigenschaften)) fehler.push(`${ort}: eigenschaften muss ein Objekt { eigenschaft: wert } sein`);
    else if (name === "ninkasi") {
      const grund = daten.regeln?.lernen ? eigenschaftenPruefen(daten, wesen.eigenschaften) : null;
      if (grund) fehler.push(`${ort}.eigenschaften: ${grund}`);
    } else {
      for (const [eigenschaft, wert] of Object.entries(wesen.eigenschaften)) {
        if (!daten.eigenschaften?.[eigenschaft]) fehler.push(`${ort}.eigenschaften: Eigenschaft "${eigenschaft}" gibt es nicht`);
        else if (!(istGanzzahl(wert) && wert >= 1)) fehler.push(`${ort}.eigenschaften.${eigenschaft} muss eine ganze Zahl >= 1 sein`);
      }
    }
  }
  // Tempo: Grundkosten je Aktionsart (kern/zustand.js grundkostenVon)
  if (wesen.kosten !== undefined) {
    if (!istObjekt(wesen.kosten)) fehler.push(`${ort}: kosten muss ein Objekt { aktion: Zeiteinheiten } sein`);
    else for (const [aktion, kosten] of Object.entries(wesen.kosten)) {
      if (daten.aktionen[aktion] === undefined) fehler.push(`${ort}.kosten: Aktion "${aktion}" steht nicht in daten/aktionen.js`);
      else if (!istGanzzahl(kosten) || kosten <= 0) fehler.push(`${ort}.kosten.${aktion} muss eine ganze Zahl > 0 sein`);
    }
  }
  if (wesen.plaetze !== undefined) {
    const plaetze = daten.regeln?.ausruestung?.plaetze || [];
    if (!istObjekt(wesen.plaetze)) fehler.push(`${ort}: plaetze muss ein Objekt { platz: anzahl } sein`);
    else for (const [platz, anzahl] of Object.entries(wesen.plaetze)) {
      if (!plaetze.includes(platz)) fehler.push(`${ort}.plaetze: Platz "${platz}" steht nicht in regeln.ausruestung.plaetze`);
      if (!istZahlAbNull(anzahl)) fehler.push(`${ort}.plaetze.${platz} muss eine ganze Zahl >= 0 sein`);
    }
  }
  // Ausstattung, siehe systeme/inventar.js
  if (wesen.ausstattung !== undefined) {
    if (!Array.isArray(wesen.ausstattung)) fehler.push(`${ort}: ausstattung muss eine Liste [{ typ, anzahl?, angelegt? }] sein`);
    else {
      // angelegt: das Stück ist beim Erzeugen schon angelegt; es braucht einen Platz am Wesen, ohne etwas zu verdrängen
      const belegt = {};
      wesen.ausstattung.forEach((eintrag, nummer) => {
        const eintragOrt = `${ort}.ausstattung[${nummer}]`;
        const gegenstand = daten.gegenstaende[eintrag?.typ];
        if (!gegenstand || gegenstand.abstrakt) fehler.push(`${eintragOrt}: Gegenstand "${eintrag?.typ}" gibt es nicht`);
        if (eintrag?.anzahl !== undefined && !(istGanzzahl(eintrag.anzahl) && eintrag.anzahl > 0)) fehler.push(`${eintragOrt}: anzahl muss eine ganze Zahl > 0 sein`);
        // geladen: das Magazin der angelegten Fernwaffe ist voll mit dieser Munition (systeme/fernkampf.js)
        if (eintrag?.geladen !== undefined && gegenstand) {
          const schuss = gegenstand.ausruestung?.schuss;
          const munition = daten.gegenstaende[eintrag.geladen];
          if (!eintrag.angelegt) fehler.push(`${eintragOrt}: geladen geht nur mit angelegt`);
          if (!schuss?.magazin || schuss.sorte === undefined) fehler.push(`${eintragOrt}: geladen geht nur mit einer Fernwaffe, die aus Munition nachlädt`);
          else if (!munition || munition.geschoss?.sorte !== schuss.sorte) fehler.push(`${eintragOrt}: geladen muss eine Munition der sorte "${schuss.sorte}" sein`);
        }
        if (eintrag?.angelegt === undefined || !gegenstand) return;
        if (typeof eintrag.angelegt !== "boolean") return fehler.push(`${eintragOrt}: angelegt muss true oder false sein`);
        if (!eintrag.angelegt) return;
        if (!gegenstand.ausruestung) return fehler.push(`${eintragOrt}: angelegt geht nur mit Ausrüstung`);
        if ((eintrag.anzahl ?? 1) !== 1) fehler.push(`${eintragOrt}: angelegt geht nur mit anzahl 1`);
        const { platz, belegt: stellen = 1 } = gegenstand.ausruestung;
        belegt[platz] = (belegt[platz] ?? 0) + stellen;
        if (belegt[platz] > (wesen.plaetze?.[platz] ?? 0)) fehler.push(`${eintragOrt}: am Platz "${platz}" ist nicht genug frei`);
      });
    }
  }
  if (wesen.ki) pruefeKi(daten, wesen.ki, `${ort}.ki`, fehler, istTextliste(wesen.faehigkeiten) ? wesen.faehigkeiten : []);
  if (wesen.stoffwechsel) pruefeStoffwechsel(daten, sprache, wesen, ort, fehler);
  // Psi-Jägerin, siehe systeme/glimmer.js
  if (wesen.psiJaegerin !== undefined && !(istObjekt(wesen.psiJaegerin) && istZahlAbNull(wesen.psiJaegerin.glimmerAb))) {
    fehler.push(`${ort}: psiJaegerin muss { glimmerAb } mit einer ganzen Zahl >= 0 sein`);
  }
  if (wesen.sicht && !istGanzzahl(wesen.sicht.reichweite)) fehler.push(`${ort}: sicht.reichweite muss eine ganze Zahl sein`);
  if (wesen.sicht?.imDunkeln !== undefined) fehler.push(`${ort}: sicht.imDunkeln heißt jetzt sicht.imFinstern`);
  if (wesen.sicht?.imFinstern !== undefined && !istZahlAbNull(wesen.sicht.imFinstern)) fehler.push(`${ort}: sicht.imFinstern muss eine ganze Zahl >= 0 sein`);
  // Spüren, siehe systeme/sinne.js
  if (wesen.spueren !== undefined && !(istObjekt(wesen.spueren) && istZahlAbNull(wesen.spueren.reichweite))) fehler.push(`${ort}: spueren muss { reichweite } mit einer ganzen Zahl >= 0 sein`);
  pruefeLicht(wesen.licht, ort, fehler);
  if (wesen.lebenswert !== undefined && !wesen.werte?.[wesen.lebenswert]) fehler.push(`${ort}: lebenswert "${wesen.lebenswert}" ist kein Wert des Wesens`);
  if (wesen.beimTod?.inventar !== undefined && !HINTERLASSENSCHAFT_REGELN.includes(wesen.beimTod.inventar)) {
    fehler.push(`${ort}: beimTod.inventar muss eines von ${HINTERLASSENSCHAFT_REGELN.join(", ")} sein`);
  }
  if (wesen.ausloeser !== undefined) pruefeAusloeser(daten, wesen.ausloeser, ort, fehler);
  if (wesen.ersatz !== undefined) pruefeErsatz(daten, wesen.ersatz, ort, fehler);
  if (wesen.tags !== undefined && !istTextliste(wesen.tags)) fehler.push(`${ort}: tags muss eine Liste von Texten sein`);
  if (wesen.modifikatoren !== undefined) pruefeModifikatoren(daten, wesen.modifikatoren, `${ort}.modifikatoren`, fehler);
  if (wesen.auren !== undefined) pruefeAuren(daten, wesen.auren, ort, fehler);
  if (!daten.zeichen.wesen[name]) fehler.push(`${ort}: kein Zeichen in daten/zeichen.js`);
}

// Angriffsprofile, siehe systeme/kampf.js
function pruefeAngriffe(daten, angriffe, ort, fehler) {
  if (!Array.isArray(angriffe) || angriffe.length === 0) return fehler.push(`${ort}: angriffe muss eine Liste mit mindestens einem Profil sein`);
  const namen = new Set();
  angriffe.forEach((profil, nummer) => {
    const stelle = `${ort}.angriffe[${nummer}]`;
    if (!istObjekt(profil)) return fehler.push(`${stelle}: Profil muss ein Objekt sein`);
    pruefeParameter(daten, { name: "text", genauigkeit: "ganzzahl", effekt: "effekt", kritchance: "ganzzahl?", trifft: TRIFFT_ARTEN }, profil, stelle, fehler);
    if (namen.has(profil.name)) fehler.push(`${stelle}: name "${profil.name}" kommt doppelt vor`);
    namen.add(profil.name);
    if (profil.kosten !== undefined && !(istGanzzahl(profil.kosten) && profil.kosten > 0)) fehler.push(`${stelle}: kosten muss eine ganze Zahl > 0 sein`);
    if (profil.chance !== undefined && !istProzent(profil.chance)) fehler.push(`${stelle}: chance muss eine ganze Zahl von 0 bis 100 sein`);
    const reichweiteHoechstens = daten.regeln?.kampf?.reichweiteHoechstens ?? 1;
    if (profil.reichweite !== undefined && !(istGanzzahl(profil.reichweite) && profil.reichweite >= 1 && profil.reichweite <= reichweiteHoechstens)) fehler.push(`${stelle}: reichweite muss eine ganze Zahl von 1 bis regeln.kampf.reichweiteHoechstens (${reichweiteHoechstens}) sein`);
    if (profil.muster !== undefined) pruefeMuster(daten, profil.muster, `${stelle}.muster`, fehler);
    if (profil.tags !== undefined && !istTextliste(profil.tags)) fehler.push(`${stelle}: tags muss eine Liste von Texten sein`);
    else if (profil.tags?.includes("nahkampf")) pruefeGattung(daten, "nahkampf", profil.tags, stelle, fehler);
    else pruefeOhneHandhabung(profil.tags, stelle, fehler);
  });
}

// Gattungen (daten/gattungen.js): genau eine der Art unter den Tags, keine Tags der Handhabung
function pruefeGattung(daten, art, tags, stelle, fehler) {
  const gattungen = daten.gattungen?.[art] || [];
  const getragen = tags.filter((tag) => gattungen.includes(tag));
  if (getragen.length !== 1) fehler.push(`${stelle}: tags braucht genau eine Gattung des ${art === "nahkampf" ? "Nahkampfs" : "Fernkampfs"} (${gattungen.join(", ")}), hat ${getragen.length ? getragen.join(", ") : "keine"}`);
  pruefeOhneHandhabung(tags, stelle, fehler);
}

function pruefeOhneHandhabung(tags = [], stelle, fehler) {
  const gesetzt = tags.filter((tag) => TAGS_DER_HANDHABUNG.includes(tag) || TAGS_DER_HAENDE.includes(tag));
  if (gesetzt.length) fehler.push(`${stelle}: ${gesetzt.join(", ")} setzt die Ausrüstung nach den Händen, nicht die Daten`);
}

function pruefeGattungen(daten, fehler) {
  const gattungen = daten.gattungen;
  if (!istObjekt(gattungen)) return fehler.push("gattungen: muss ein Objekt { nahkampf, fernkampf } sein");
  const gesehen = new Set();
  for (const art of ["nahkampf", "fernkampf"]) {
    if (!istTextliste(gattungen[art]) || gattungen[art].length === 0) { fehler.push(`gattungen.${art}: muss eine Liste von Tags sein`); continue; }
    for (const tag of gattungen[art]) {
      if (gesehen.has(tag)) fehler.push(`gattungen.${art}: ${tag} kommt doppelt vor`);
      if (TAGS_DER_HANDHABUNG.includes(tag) || TAGS_DER_HAENDE.includes(tag)) fehler.push(`gattungen.${art}: ${tag} ist ein Tag der Handhabung`);
      gesehen.add(tag);
    }
  }
  for (const art of Object.keys(gattungen)) if (!["nahkampf", "fernkampf"].includes(art)) fehler.push(`gattungen.${art}: gibt es nicht (nahkampf, fernkampf)`);
}

// Kampfwerte, Widerstände und Immunität, siehe systeme/kampf.js; Immunität gegen Zustände, siehe systeme/zustaende.js
function pruefeKampfwerte(daten, wesen, ort, fehler) {
  if (wesen.kampfwerte !== undefined) {
    if (!istObjekt(wesen.kampfwerte)) fehler.push(`${ort}: kampfwerte muss ein Objekt sein`);
    else for (const [name, punkte] of Object.entries(wesen.kampfwerte)) {
      if (!KAMPFWERTE.includes(name)) fehler.push(`${ort}: kampfwerte.${name} gibt es nicht (${KAMPFWERTE.join(", ")})`);
      else if (!istZahlAbNull(punkte)) fehler.push(`${ort}: kampfwerte.${name} muss eine ganze Zahl >= 0 sein`);
    }
  }
  if (wesen.widerstaende !== undefined) {
    if (!istObjekt(wesen.widerstaende)) fehler.push(`${ort}: widerstaende muss ein Objekt sein`);
    else for (const [art, punkte] of Object.entries(wesen.widerstaende)) {
      if (!daten.schadensarten?.[art]) fehler.push(`${ort}: widerstaende.${art}: Schadensart gibt es nicht`);
      else if (!istGanzzahl(punkte)) fehler.push(`${ort}: widerstaende.${art} muss eine ganze Zahl sein`);
    }
  }
  if (wesen.immun !== undefined) {
    if (!istTextliste(wesen.immun)) fehler.push(`${ort}: immun muss eine Liste von Schadensarten sein`);
    else for (const art of wesen.immun) if (!daten.schadensarten?.[art]) fehler.push(`${ort}: immun: Schadensart "${art}" gibt es nicht`);
  }
  if (wesen.immunGegenZustaende !== undefined) {
    const tagsDerZustaende = new Set(Object.values(daten.zustaende || {}).flatMap((zustand) => zustand.tags || []));
    if (!istTextliste(wesen.immunGegenZustaende)) fehler.push(`${ort}: immunGegenZustaende muss eine Liste von Tags der Zustände sein`);
    else for (const tag of wesen.immunGegenZustaende) if (!tagsDerZustaende.has(tag)) fehler.push(`${ort}: immunGegenZustaende: kein Zustand trägt den Tag "${tag}"`);
  }
}

const istProzent = (wert) => istGanzzahl(wert) && wert >= 0 && wert <= 100;

// Auslöser, siehe kern/ausloeser.js
function pruefeAusloeser(daten, liste, ort, fehler) {
  if (!Array.isArray(liste)) return fehler.push(`${ort}: ausloeser muss eine Liste sein`);
  liste.forEach((ausloeser, nummer) => {
    const eintragOrt = `${ort}.ausloeser[${nummer}]`;
    const haken = HAKENKATALOG[ausloeser.bei];
    if (!haken) fehler.push(`${eintragOrt}: Haken "${ausloeser.bei}" steht nicht im Katalog`);
    else if (!haken.ausloeserErlaubt) fehler.push(`${eintragOrt}: am Haken "${ausloeser.bei}" sind keine Auslöser erlaubt`);
    else if (!haken.inBetrieb) fehler.push(`${eintragOrt}: Haken "${ausloeser.bei}" wird noch nicht ausgelöst`);
    if (ausloeser.rolle !== undefined && !AUSLOESER_ROLLEN.includes(ausloeser.rolle)) fehler.push(`${eintragOrt}: rolle muss eines von ${AUSLOESER_ROLLEN.join(", ")} sein`);
    pruefeParameter(daten, { tag: "text?", nurKritisch: "wahrheitswert?", grund: "text?" }, ausloeser, eintragOrt, fehler);
    if (ausloeser.ziel !== undefined && !AUSLOESER_ZIELE.includes(ausloeser.ziel)) fehler.push(`${eintragOrt}: ziel muss eines von ${AUSLOESER_ZIELE.join(", ")} sein`);
    for (const feld of ["chance", "daempfung"]) {
      if (ausloeser[feld] !== undefined && !istProzent(ausloeser[feld])) fehler.push(`${eintragOrt}: ${feld} muss eine ganze Zahl von 0 bis 100 sein`);
    }
    pruefeEffektVerweis(daten, ausloeser.effekt, eintragOrt, fehler);
    if (ausloeser.wenn !== undefined) {
      if (!Array.isArray(ausloeser.wenn)) fehler.push(`${eintragOrt}: wenn muss eine Liste sein`);
      else pruefeBedingungen(daten, ausloeser.wenn, `${eintragOrt}.wenn`, fehler);
    }
  });
}

// Ersatzwirkungen, siehe systeme/ersatz.js
function pruefeErsatz(daten, liste, ort, fehler) {
  if (!Array.isArray(liste)) return fehler.push(`${ort}: ersatz muss eine Liste sein`);
  liste.forEach((eintrag, nummer) => {
    const eintragOrt = `${ort}.ersatz[${nummer}]`;
    if (!istObjekt(eintrag)) return fehler.push(`${eintragOrt}: muss ein Objekt { bei, ... } sein`);
    const haken = HAKENKATALOG[eintrag.bei];
    if (!haken) fehler.push(`${eintragOrt}: Haken "${eintrag.bei}" steht nicht im Katalog`);
    else if (!haken.ersatzErlaubt) fehler.push(`${eintragOrt}: am Haken "${eintrag.bei}" sind keine Ersatzwirkungen erlaubt`);
    if (eintrag.ziel !== undefined && !ERSATZ_ZIELE.includes(eintrag.ziel)) fehler.push(`${eintragOrt}: ziel muss eines von ${ERSATZ_ZIELE.join(", ")} sein`);
    if (eintrag.chance !== undefined && !istProzent(eintrag.chance)) fehler.push(`${eintragOrt}: chance muss eine ganze Zahl von 0 bis 100 sein`);
    pruefeParameter(daten, { effekt: "effekt?", tag: "text?", verbrauchen: "wahrheitswert?", text: "text?" }, eintrag, eintragOrt, fehler);
    if (eintrag.wenn !== undefined) {
      if (!Array.isArray(eintrag.wenn)) fehler.push(`${eintragOrt}: wenn muss eine Liste sein`);
      else pruefeBedingungen(daten, eintrag.wenn, `${eintragOrt}.wenn`, fehler);
    }
  });
}

// Regelwerte des Kampfs: Untergrenze je Feld
const KAMPFREGELN = { grundverteidigung: 0, halbwertWiderstand: 1, halbwertBlocken: 1, halbwertParieren: 1, paradeErholung: 0, halbwertKritchance: 1, kritfaktor: 100, mindestschadenNachRuestung: 0, pegelJeSchaden: 0, ppJeSchaden: 0 };

// Zielwerte der Normierung (werkzeuge/normierung.js): Prozente, Treffer je Stärke über 0, Stufen als ganze Zahlen
function pruefeNormierung(normierung, fehler) {
  const ort = "regeln.normierung";
  if (!istObjekt(normierung)) return fehler.push(`${ort} fehlt`);
  if (!istProzent(normierung.toleranz)) fehler.push(`${ort}.toleranz muss eine ganze Zahl von 0 bis 100 sein`);
  if (!istProzent(normierung.trefferchance?.ninkasi) || !istProzent(normierung.trefferchance?.wesen)) fehler.push(`${ort}.trefferchance muss { ninkasi, wesen } in Prozent sein`);
  if (![normierung.sicht?.ninkasi, normierung.sicht?.wesen].every((weite) => istGanzzahl(weite) && weite > 0)) fehler.push(`${ort}.sicht muss { ninkasi, wesen } als ganze Zahlen > 0 sein`);
  const stufeGut = (stufe) => istObjekt(stufe) && ["ninkasiTreffer", "wesenTreffer"].every((feld) => istGanzzahl(stufe[feld]) && stufe[feld] > 0) && istZahlAbNull(stufe.ep);
  if (!Array.isArray(normierung.staerken) || !normierung.staerken.length || !normierung.staerken.every(stufeGut)) fehler.push(`${ort}.staerken muss eine Liste [{ ninkasiTreffer, wesenTreffer, ep }] sein`);
  for (const feld of ["kontrolle", "abklingzeit"]) {
    if (!istObjekt(normierung[feld]) || !Object.values(normierung[feld]).every(istZahlAbNull)) fehler.push(`${ort}.${feld} muss { stufe: Zeiteinheiten } sein`);
  }
  if (!istObjekt(normierung.verbrauch) || !Object.values(normierung.verbrauch).every((menge) => istObjekt(menge) && Object.values(menge).every(istZahlAbNull))) fehler.push(`${ort}.verbrauch muss { art: { wert: menge } } sein`);
}

function pruefeRegeln(daten, regeln, fehler) {
  const ausloeser = regeln?.ausloeser;
  if (!ausloeser) return fehler.push("regeln.ausloeser fehlt");
  if (!istProzent(ausloeser.daempfungProStufe)) fehler.push("regeln.ausloeser.daempfungProStufe muss eine ganze Zahl von 0 bis 100 sein");
  if (!istGanzzahl(ausloeser.hoechsteKettentiefe) || ausloeser.hoechsteKettentiefe < 0) fehler.push("regeln.ausloeser.hoechsteKettentiefe muss eine ganze Zahl >= 0 sein");
  const unterbrechen = regeln.laufendeAktionen?.unterbrechen;
  if (!istTextliste(unterbrechen)) fehler.push("regeln.laufendeAktionen.unterbrechen muss eine Liste von Gefahrenprüfungen sein");
  else for (const name of unterbrechen) if (!hat("gefahren", name)) fehler.push(`regeln.laufendeAktionen.unterbrechen: Gefahrenprüfung "${name}" ist nicht angemeldet`);
  if (!BEZIEHUNGEN.includes(regeln.fraktionen?.beziehungVorgabe)) fehler.push(`regeln.fraktionen.beziehungVorgabe muss eines von ${BEZIEHUNGEN.join(", ")} sein`);
  pruefeRufregeln(daten, regeln.fraktionen ?? {}, fehler);
  if (!istZahlAbNull(regeln.kampf?.nachwirkung)) fehler.push("regeln.kampf.nachwirkung muss eine ganze Zahl >= 0 sein");
  pruefeNormierung(regeln.normierung, fehler);
  // abnehmende Kontrolle, siehe systeme/zustaende.js kontrollDauer
  if (!Array.isArray(regeln.kontrolle?.stufen) || !regeln.kontrolle.stufen.every((stufe) => istZahlAbNull(stufe))) fehler.push("regeln.kontrolle.stufen muss eine Liste von Prozenten >= 0 sein");
  if (!istZahlAbNull(regeln.kontrolle?.erholung)) fehler.push("regeln.kontrolle.erholung muss eine ganze Zahl >= 0 sein");
  pruefeGlimmerregeln(regeln.glimmer, fehler);
  const wahrnehmung = regeln.wahrnehmung;
  if (!wahrnehmung) fehler.push("regeln.wahrnehmung fehlt");
  else {
    for (const feld of ["heimlichkeitVorgabe", "heimlichkeitMindestens", "spurFaktor", "laermNahkampf", "laermWurf", "laermSchuss"]) {
      if (!istZahlAbNull(wahrnehmung[feld])) fehler.push(`regeln.wahrnehmung.${feld} muss eine ganze Zahl >= 0 sein`);
    }
    if (!Number.isInteger(wahrnehmung.spuerkostenFest) || wahrnehmung.spuerkostenFest < 1) {
      fehler.push("regeln.wahrnehmung.spuerkostenFest muss eine ganze Zahl >= 1 sein");
    }
    if (!istProzent(wahrnehmung.bemerkenChance)) fehler.push("regeln.wahrnehmung.bemerkenChance muss eine ganze Zahl von 0 bis 100 sein");
    if (!istObjekt(wahrnehmung.heimlichkeitNachAktion) || !Object.values(wahrnehmung.heimlichkeitNachAktion).every(istZahlAbNull)) {
      fehler.push("regeln.wahrnehmung.heimlichkeitNachAktion muss { aktion: Prozent } sein");
    }
  }
  if (!istObjekt(regeln.bewegung)) fehler.push("regeln.bewegung fehlt");
  else pruefeParameter(daten, { beimFestsitzen: "effekt", umwegHoechstens: "ganzzahl?" }, regeln.bewegung, "regeln.bewegung", fehler);
  // Werfen und Fernkampf, siehe systeme/werfen.js und systeme/fernkampf.js
  fehler.push(...kurvenfehler(regeln.werfen?.reichweiteNachGewicht, "regeln.werfen.reichweiteNachGewicht"));
  if (!istObjekt(regeln.werfen?.streuung) || !istProzent(regeln.werfen.streuung.chance) || !istZahlAbNull(regeln.werfen.streuung.weite)) {
    fehler.push("regeln.werfen.streuung muss { chance: 0 bis 100, weite >= 0 } sein");
  }
  if (!istProzent(regeln.fernkampf?.bruchchance)) fehler.push("regeln.fernkampf.bruchchance muss eine ganze Zahl von 0 bis 100 sein");
  const entfernung = regeln.fernkampf?.entfernung;
  if (!istObjekt(entfernung) || !istZahlAbNull(entfernung.frei) || !istZahlAbNull(entfernung.amRand)) fehler.push("regeln.fernkampf.entfernung muss { frei >= 0, amRand >= 0 } sein");
  if (!istGanzzahl(regeln.population?.hoechstWesen) || regeln.population.hoechstWesen < 1) fehler.push("regeln.population.hoechstWesen muss eine ganze Zahl >= 1 sein");
  if (!istProzent(regeln.population?.tieferChance)) fehler.push("regeln.population.tieferChance muss eine ganze Zahl von 0 bis 100 sein");
  if (!istZahlAbNull(regeln.population?.tieferBis)) fehler.push("regeln.population.tieferBis muss eine ganze Zahl >= 0 sein");
  if (!istProzent(regeln.population?.schlafChance)) fehler.push("regeln.population.schlafChance muss eine ganze Zahl von 0 bis 100 sein");
  if (!istObjekt(regeln.nachruecken)) fehler.push("regeln.nachruecken fehlt");
  else pruefeNachruecken(daten, regeln.nachruecken, "regeln.nachruecken", fehler, true);
  if (!daten.ebenen?.[regeln.allmacht?.kammer]) fehler.push("regeln.allmacht.kammer muss eine Ebene aus daten/ebenen.js sein");
  if (!istZahlAbNull(regeln.allmacht?.tiefe) || regeln.allmacht.tiefe >= (daten.abfolge?.length ?? 0)) fehler.push("regeln.allmacht.tiefe muss eine Tiefe der abfolge sein");
  const ausstattung = regeln.allmacht?.ausstattung;
  if (!istObjekt(ausstattung) || !["zutaten", "gefaesse", "tragkraft"].every((feld) => istZahlAbNull(ausstattung[feld]))) fehler.push("regeln.allmacht.ausstattung muss { zutaten, gefaesse, tragkraft } als ganze Zahlen >= 0 sein");
  if (!istGanzzahl(regeln.ebenen?.versuche) || regeln.ebenen.versuche < 1) fehler.push("regeln.ebenen.versuche muss eine ganze Zahl >= 1 sein");
  if (!istZahlAbNull(regeln.ebenen?.folgen?.abstand)) fehler.push("regeln.ebenen.folgen.abstand muss eine ganze Zahl >= 0 sein");
  if (!istObjekt(regeln.schichten)) fehler.push("regeln.schichten fehlt");
  else pruefeParameter(daten, { hoechstOberflaeche: "ganzzahl", hoechstGas: "ganzzahl" }, regeln.schichten, "regeln.schichten", fehler);
  if (!istObjekt(regeln.feuer)) fehler.push("regeln.feuer fehlt");
  else pruefeParameter(daten, { brennen: "effekt", dauer: "ganzzahl", rauch: "gas?", rauchMenge: "ganzzahl" }, regeln.feuer, "regeln.feuer", fehler);
  if (!istTextliste(regeln.ausruestung?.plaetze)) fehler.push("regeln.ausruestung.plaetze muss eine Liste von Namen sein");
  const verlangsamungJeKg = regeln.ausruestung?.verlangsamungJeKg;
  if (!istObjekt(verlangsamungJeKg) || !Object.values(verlangsamungJeKg).every((faktor) => istZahlAbNull(faktor))) {
    fehler.push("regeln.ausruestung.verlangsamungJeKg muss ein Objekt { <tag>: Zehntelprozent je kg >= 0 } sein");
  }
  const tragen = regeln.tragen;
  if (!istZahlAbNull(tragen?.tragkraft)) fehler.push("regeln.tragen.tragkraft muss eine ganze Zahl >= 0 sein");
  if (!Array.isArray(tragen?.stufen) || !tragen.stufen.every((stufe, nummer) => istZahlAbNull(stufe?.ab) && istZahlAbNull(stufe?.kosten) && (nummer === 0 || stufe.ab > tragen.stufen[nummer - 1].ab))) {
    fehler.push("regeln.tragen.stufen muss eine Liste [{ ab, kosten }] mit aufsteigendem ab sein");
  }
  if (!istObjekt(regeln.fallen)) fehler.push("regeln.fallen fehlt");
  else pruefeParameter(daten, { entdeckenVorgabe: "ganzzahl", reichweite: "ganzzahl" }, regeln.fallen, "regeln.fallen", fehler);
  // Spur als Duft, siehe systeme/duft.js
  if (!istObjekt(regeln.duft)) fehler.push("regeln.duft fehlt");
  else for (const feld of ["jeZug", "reichweite", "haltbarkeitZuege"]) {
    if (!istGanzzahl(regeln.duft[feld]) || regeln.duft[feld] < 1) fehler.push(`regeln.duft.${feld} muss eine ganze Zahl >= 1 sein`);
  }
  pruefeLernregeln(daten, regeln.lernen, fehler);
  if (!istTextliste(regeln.ki?.zwecke)) fehler.push("regeln.ki.zwecke muss eine Liste von Namen sein");
  if (!istGanzzahl(regeln.ki?.wegpunktSicht) || regeln.ki.wegpunktSicht < 1) fehler.push("regeln.ki.wegpunktSicht muss eine ganze Zahl >= 1 sein");
  if (!istZahlAbNull(regeln.ki?.rudelAbstand)) fehler.push("regeln.ki.rudelAbstand muss eine ganze Zahl >= 0 sein");
  // Spielart "arena", siehe systeme/arena.js
  if (!istObjekt(regeln.arena)) fehler.push("regeln.arena fehlt");
  else {
    pruefeParameter(daten, { abstand: "ganzzahl", grenzeBefehle: "ganzzahl", wachzustand: ARENA_WACHZUSTAENDE }, regeln.arena, "regeln.arena", fehler);
    if (istGanzzahl(regeln.arena.abstand) && regeln.arena.abstand < 1) fehler.push("regeln.arena.abstand muss eine ganze Zahl > 0 sein");
  }
  if (!istObjekt(regeln.ki?.kurven)) fehler.push("regeln.ki.kurven muss ein Objekt { name: Kurve } sein");
  else for (const [name, kurve] of Object.entries(regeln.ki.kurven)) fehler.push(...promillekurvenfehler(kurve, `regeln.ki.kurven.${name}`));
  if (!regeln.kampf) return fehler.push("regeln.kampf fehlt");
  for (const [feld, untergrenze] of Object.entries(KAMPFREGELN)) {
    const wert = regeln.kampf[feld];
    if (!istGanzzahl(wert) || wert < untergrenze) fehler.push(`regeln.kampf.${feld} muss eine ganze Zahl >= ${untergrenze} sein`);
  }
  // Abzug der zweiten Hand (systeme/ausruestung.js) in Prozent
  const zweiteHand = regeln.kampf.zweiteHand;
  if (!istObjekt(zweiteHand) || ["genauigkeit", "schaden", "kosten"].some((name) => !istZahlAbNull(zweiteHand[name])) || zweiteHand.genauigkeit > 100 || zweiteHand.schaden > 100) {
    fehler.push("regeln.kampf.zweiteHand muss { genauigkeit, schaden, kosten } als ganze Zahlen >= 0 sein, genauigkeit und schaden höchstens 100");
  }
}

// Schadensarten: { text, ruestung? }
function pruefeSchadensarten(daten, sprache, fehler) {
  if (!istObjekt(daten.schadensarten)) return fehler.push("schadensarten fehlen");
  for (const [name, schadensart] of Object.entries(daten.schadensarten)) {
    const ort = `schadensarten.${name}`;
    pruefeText(sprache.texte, schadensart.text, ort, fehler);
    pruefeParameter(daten, { ruestung: "wahrheitswert?" }, schadensart, ort, fehler);
  }
}

// Stoffwechsel: braucht den Wert pegel, Kurven nur für vorhandene Werte (siehe systeme/stoffwechsel.js)
function pruefeStoffwechsel(daten, sprache, wesen, ort, fehler) {
  const stoffwechsel = wesen.stoffwechsel;
  if (!wesen.werte || !wesen.werte.pegel) fehler.push(`${ort}: stoffwechsel braucht den Wert pegel`);
  if (stoffwechsel.abbauHundertstel !== undefined && (!istGanzzahl(stoffwechsel.abbauHundertstel) || stoffwechsel.abbauHundertstel < 0)) {
    fehler.push(`${ort}: stoffwechsel.abbauHundertstel muss eine ganze Zahl >= 0 sein`);
  }
  if (stoffwechsel.schwellen !== undefined) fehler.push(`${ort}: stoffwechsel.schwellen heißen jetzt stoffwechsel.stufen [{ name, ab }]`);
  const stufen = stoffwechsel.stufen || [];
  const stufenGueltig = Array.isArray(stufen) && stufen.every((stufe, nummer) => istObjekt(stufe) && typeof stufe.name === "string"
    && istGanzzahl(stufe.ab) && stufe.ab > 0 && (nummer === 0 || stufe.ab > stufen[nummer - 1].ab));
  if (!stufenGueltig) fehler.push(`${ort}: stoffwechsel.stufen muss eine Liste [{ name, ab }] mit aufsteigendem ab > 0 sein`);
  else for (const name of ["nuechtern", ...stufen.map((stufe) => stufe.name)]) pruefeText(sprache.texte, `rausch.${name}`, `${ort}.stoffwechsel.stufen`, fehler);
  if (stoffwechsel.rausch !== undefined) pruefeRausch(daten, stoffwechsel.rausch, `${ort}.stoffwechsel.rausch`, fehler);
  for (const [wertName, kurve] of Object.entries(stoffwechsel.regeneration || {})) {
    if (!wesen.werte || !wesen.werte[wertName]) fehler.push(`${ort}: stoffwechsel.regeneration.${wertName} ohne Wert ${wertName}`);
    fehler.push(...kurvenfehler(kurve, `${ort}.stoffwechsel.regeneration.${wertName}`));
  }
  for (const art of ["imKampf", "schwundImKampf"]) {
    for (const [wertName, anteil] of Object.entries(stoffwechsel[art] || {})) {
      if (!stoffwechsel.regeneration?.[wertName]) fehler.push(`${ort}: stoffwechsel.${art}.${wertName} ohne Kurve in regeneration`);
      if (!istGanzzahl(anteil) || anteil < 0 || anteil > 100) fehler.push(`${ort}: stoffwechsel.${art}.${wertName} muss eine ganze Zahl von 0 bis 100 sein`);
    }
  }
  for (const [wertName, gewinn] of Object.entries(stoffwechsel.kampfgewinn || {})) {
    if (!wesen.werte || !wesen.werte[wertName]) fehler.push(`${ort}: stoffwechsel.kampfgewinn.${wertName} ohne Wert ${wertName}`);
    if (!istGanzzahl(gewinn?.jeTreffer) || gewinn.jeTreffer < 0) fehler.push(`${ort}: stoffwechsel.kampfgewinn.${wertName}.jeTreffer muss eine ganze Zahl >= 0 sein`);
    fehler.push(...kurvenfehler(gewinn?.kurve, `${ort}.stoffwechsel.kampfgewinn.${wertName}.kurve`));
  }
  if (stoffwechsel.durst !== undefined) pruefeDurst(daten, sprache, wesen, stoffwechsel.durst, `${ort}.stoffwechsel.durst`, fehler);
  // Filmriss: { alleTicks > 0, chance: kurve, effekt }
  const filmriss = stoffwechsel.filmriss;
  if (filmriss !== undefined) {
    if (!istObjekt(filmriss) || !istGanzzahl(filmriss.alleTicks) || filmriss.alleTicks <= 0) fehler.push(`${ort}: stoffwechsel.filmriss muss { alleTicks > 0, chance, effekt } sein`);
    else {
      fehler.push(...kurvenfehler(filmriss.chance, `${ort}.stoffwechsel.filmriss.chance`));
      pruefeEffektVerweis(daten, filmriss.effekt, `${ort}.stoffwechsel.filmriss`, fehler);
    }
  }
}

// Durst (systeme/durst.js): braucht den Wert durst; stufen [{ name, ab, modifikatoren? }] mit aufsteigendem ab > 0,
// Texte durst.<name>
function pruefeDurst(daten, sprache, wesen, durst, ort, fehler) {
  if (!wesen.werte?.durst) fehler.push(`${ort}: braucht den Wert durst`);
  const stufen = durst?.stufen;
  const gueltig = Array.isArray(stufen) && stufen.length > 0 && stufen.every((stufe, nummer) => istObjekt(stufe) && typeof stufe.name === "string"
    && istGanzzahl(stufe.ab) && stufe.ab > 0 && (nummer === 0 || stufe.ab > stufen[nummer - 1].ab));
  if (!gueltig) return fehler.push(`${ort}.stufen muss eine Liste [{ name, ab, modifikatoren? }] mit aufsteigendem ab > 0 sein`);
  for (const stufe of stufen) {
    pruefeText(sprache.texte, `durst.${stufe.name}`, `${ort}.stufen`, fehler);
    if (stufe.modifikatoren !== undefined) pruefeModifikatoren(daten, stufe.modifikatoren, `${ort}.stufen.${stufe.name}.modifikatoren`, fehler);
  }
}

// Glimmer und Psi-Jägerinnen (systeme/glimmer.js): regeln.glimmer { zuwachs, betreten, psi, eintreffen, abstand,
// senkenBeimAuftreten }
function pruefeGlimmerregeln(glimmer, fehler) {
  if (!istObjekt(glimmer)) return fehler.push("regeln.glimmer fehlt");
  for (const feld of ["zuwachs", "betreten", "psi"]) fehler.push(...kurvenfehler(glimmer[feld], `regeln.glimmer.${feld}`));
  const eintreffen = glimmer.eintreffen;
  if (!Array.isArray(eintreffen) || eintreffen.length !== 2 || !eintreffen.every(istZahlAbNull) || eintreffen[0] > eintreffen[1]) {
    fehler.push("regeln.glimmer.eintreffen muss [von, bis] mit ganzen Zahlen 0 <= von <= bis sein");
  }
  if (!istZahlAbNull(glimmer.abstand)) fehler.push("regeln.glimmer.abstand muss eine ganze Zahl >= 0 sein");
  if (!istProzent(glimmer.senkenBeimAuftreten)) fehler.push("regeln.glimmer.senkenBeimAuftreten muss eine ganze Zahl von 0 bis 100 sein");
}

// Strafen des Rauschs: { befehle?: [{ veraenderer, chance: kurve, ...parameter }], modifikatoren? } (systeme/stoffwechsel.js)
function pruefeRausch(daten, rausch, ort, fehler) {
  if (!istObjekt(rausch)) return fehler.push(`${ort}: muss { befehle?, modifikatoren? } sein`);
  if (rausch.befehle !== undefined) {
    if (!Array.isArray(rausch.befehle)) fehler.push(`${ort}.befehle: muss eine Liste sein`);
    else rausch.befehle.forEach((eintrag, nummer) => {
      const stelle = `${ort}.befehle[${nummer}]`;
      if (!hat("befehlsveraenderer", eintrag?.veraenderer)) return fehler.push(`${stelle}: Befehlsveränderer "${eintrag?.veraenderer}" ist nicht angemeldet`);
      fehler.push(...kurvenfehler(eintrag.chance, `${stelle}.chance`));
      // die Chance kommt aus der Kurve, die übrigen Parameter prüft der Veränderer
      pruefeParameter(daten, holen("befehlsveraenderer", eintrag.veraenderer).parameter || {}, { ...eintrag, chance: 0 }, stelle, fehler);
    });
  }
  if (rausch.modifikatoren !== undefined) pruefeModifikatoren(daten, rausch.modifikatoren, `${ort}.modifikatoren`, fehler);
}

// Feldschichten: { oberflaechen, gase }, siehe systeme/schichten.js; Zeichen in zeichen.schichten
// Lichtquelle, siehe systeme/licht.js: licht: { reichweite, staerke, farbe? }
function pruefeLicht(licht, ort, fehler) {
  if (licht === undefined) return;
  const gueltig = istObjekt(licht) && istZahlAbNull(licht.reichweite) && istProzent(licht.staerke) && (licht.farbe === undefined || typeof licht.farbe === "string");
  if (!gueltig) fehler.push(`${ort}: licht muss { reichweite >= 0, staerke 0 bis 100, farbe? } sein`);
}

// Stufen des Lichts, siehe systeme/licht.js
// Stufen des Tempos in Worten (systeme/untersuchen.js tempostufe), mit Texten für Bewegen und Angriff
function pruefeTemporegeln(tempo, sprache, fehler) {
  const stufen = tempo?.stufen;
  if (!Array.isArray(stufen) || stufen.length === 0 || !stufen.every((stufe, nummer) => Array.isArray(stufe) && stufe.length === 2
    && istGanzzahl(stufe[0]) && stufe[0] > 0 && typeof stufe[1] === "string" && (nummer === 0 || stufe[0] > stufen[nummer - 1][0]))) {
    return fehler.push("regeln.tempo.stufen muss eine Liste [[bis, name]] mit aufsteigendem bis sein");
  }
  if (typeof tempo.darueber !== "string") return fehler.push("regeln.tempo.darueber muss der Name einer Stufe sein");
  for (const name of [...stufen.map(([, stufe]) => stufe), tempo.darueber]) {
    for (const aktion of ["bewegen", "angriff"]) pruefeText(sprache.texte, `tempo.${aktion}.${name}`, "regeln.tempo", fehler);
  }
}

function pruefeLichtregeln(licht, sprache, fehler) {
  if (!istObjekt(licht)) return fehler.push("regeln.licht fehlt");
  if (!istZahlAbNull(licht.imFinstern)) fehler.push("regeln.licht.imFinstern muss eine ganze Zahl >= 0 sein");
  const stufen = licht.stufen;
  if (!Array.isArray(stufen) || !stufen.length) return fehler.push("regeln.licht.stufen muss eine Liste sein");
  stufen.forEach((stufe, nummer) => {
    const stelle = `regeln.licht.stufen[${nummer}]`;
    if (typeof stufe?.name !== "string") return fehler.push(`${stelle}: name fehlt`);
    pruefeText(sprache.texte, `licht.${stufe.name}`, stelle, fehler);
    if (!istProzent(stufe.ab)) fehler.push(`${stelle}: ab muss eine ganze Zahl von 0 bis 100 sein`);
    else if (nummer === 0 && stufe.ab !== 0) fehler.push(`${stelle}: die erste Stufe beginnt bei 0`);
    else if (nummer > 0 && stufe.ab <= stufen[nummer - 1].ab) fehler.push(`${stelle}: ab muss aufsteigen`);
    if (!istZahlAbNull(stufe.heimlichkeit)) fehler.push(`${stelle}: heimlichkeit muss eine ganze Zahl >= 0 sein`);
    if (stufe.verbirgt !== undefined) fehler.push(`${stelle}: verbirgt ist ersetzt durch sichtAnteil (Prozent der Sichtweite, finster 0)`);
    if (!istProzent(stufe.sichtAnteil)) fehler.push(`${stelle}: sichtAnteil muss eine ganze Zahl von 0 bis 100 sein`);
    else if (nummer > 0 && stufe.sichtAnteil < stufen[nummer - 1].sichtAnteil) fehler.push(`${stelle}: sichtAnteil darf nicht fallen`);
  });
  // die oberste Stufe ist der Stand ohne Licht in den Daten: dort verhält sich das Spiel wie ohne Licht
  const oberste = stufen.at(-1);
  if (oberste?.sichtAnteil !== 100 || oberste?.heimlichkeit !== 100) fehler.push("regeln.licht.stufen: die oberste Stufe hat heimlichkeit 100 und sichtAnteil 100");
}

function pruefeSchichten(daten, sprache, fehler) {
  const schichten = daten.schichten;
  if (!istObjekt(schichten) || !istObjekt(schichten.oberflaechen) || !istObjekt(schichten.gase)) return fehler.push("schichten { oberflaechen, gase } fehlen");
  const prozentfeld = (werte, feld, ort) => {
    if (werte[feld] !== undefined && !istProzent(werte[feld])) fehler.push(`${ort}: ${feld} muss eine ganze Zahl von 0 bis 100 sein`);
  };
  for (const [name, art] of Object.entries(schichten.oberflaechen)) {
    const ort = `schichten.oberflaechen.${name}`;
    pruefeText(sprache.texte, art.text, ort, fehler);
    pruefeParameter(daten, { schwund: "ganzzahl?", hoechstens: "ganzzahl?", beimBetreten: "effekt?", jeTick: "effekt?", brenndauer: "ganzzahl?", verbrenntZu: "oberflaeche?", gefaehrlich: "wahrheitswert?" }, art, ort, fehler);
    prozentfeld(art, "brennbar", ort);
    if (art.ausbreitung !== undefined) {
      if (!istObjekt(art.ausbreitung)) fehler.push(`${ort}: ausbreitung muss { chance } sein`);
      else if (!istProzent(art.ausbreitung.chance)) fehler.push(`${ort}.ausbreitung: chance muss eine ganze Zahl von 0 bis 100 sein`);
    }
    const arten = art.ausloesenFuer;
    if (arten !== undefined && !(istTextliste(arten) && arten.every((bewegung) => BEWEGUNGSARTEN.includes(bewegung)))) fehler.push(`${ort}: ausloesenFuer muss eine Liste aus ${BEWEGUNGSARTEN.join(", ")} sein`);
    pruefeLicht(art.licht, ort, fehler);
    if (!daten.zeichen.schichten?.[name]) fehler.push(`${ort}: kein Zeichen in daten/zeichen.js (schichten)`);
  }
  for (const [name, art] of Object.entries(schichten.gase)) {
    const ort = `schichten.gase.${name}`;
    pruefeText(sprache.texte, art.text, ort, fehler);
    pruefeParameter(daten, { hoechstens: "ganzzahl?", undurchsichtigAb: "ganzzahl?", explodiert: "effekt?", gefaehrlich: "wahrheitswert?" }, art, ort, fehler);
    prozentfeld(art, "abbau", ort);
    prozentfeld(art, "brennbar", ort);
    if (art.stufen !== undefined) {
      if (!Array.isArray(art.stufen)) fehler.push(`${ort}: stufen muss eine Liste sein`);
      else art.stufen.forEach((stufe, nummer) => {
        const stelle = `${ort}.stufen[${nummer}]`;
        pruefeParameter(daten, { ab: "ganzzahl", effekt: "effekt" }, stufe, stelle, fehler);
        if (nummer > 0 && istGanzzahl(stufe.ab) && stufe.ab <= art.stufen[nummer - 1].ab) fehler.push(`${stelle}: ab muss aufsteigen`);
        if (stufe.wenn !== undefined) {
          if (!Array.isArray(stufe.wenn)) fehler.push(`${stelle}: wenn muss eine Liste sein`);
          else pruefeBedingungen(daten, stufe.wenn, `${stelle}.wenn`, fehler);
        }
      });
    }
    pruefeLicht(art.licht, ort, fehler);
    if (!daten.zeichen.schichten?.[name]) fehler.push(`${ort}: kein Zeichen in daten/zeichen.js (schichten)`);
  }
  if (!daten.zeichen.schichten?.feuer) fehler.push("zeichen.schichten.feuer fehlt");
}

// Fallen: { text, falle: { tarnung, effekt, ausloesenFuer? }, verborgen? }, siehe systeme/fallen.js
function pruefeFalle(daten, sprache, name, falle, fehler) {
  const ort = `fallen.${name}`;
  pruefeText(sprache.texte, falle.text, ort, fehler);
  pruefeNomen(sprache, falle.text, fehler);
  if (!istObjekt(falle.falle)) return fehler.push(`${ort}: falle { tarnung, effekt } fehlt`);
  pruefeParameter(daten, { tarnung: "ganzzahl", effekt: "effekt" }, falle.falle, `${ort}.falle`, fehler);
  if (falle.falle.tarnung > 100) fehler.push(`${ort}.falle: tarnung höchstens 100 (Tastsinn des Fallengespürs, systeme/fallen.js)`);
  const arten = falle.falle.ausloesenFuer;
  if (arten !== undefined && !(istTextliste(arten) && arten.every((art) => BEWEGUNGSARTEN.includes(art)))) fehler.push(`${ort}.falle: ausloesenFuer muss eine Liste aus ${BEWEGUNGSARTEN.join(", ")} sein`);
  pruefeParameter(daten, { verborgen: "wahrheitswert?" }, falle, ort, fehler);
  if (!daten.zeichen.fallen?.[name]) fehler.push(`${ort}: kein Zeichen in daten/zeichen.js`);
}

// Liste von Namen bekannter Fähigkeiten (Wesen, Ausrüstung, Zustand)
function pruefeFaehigkeitsliste(daten, liste, ort, fehler) {
  if (!istTextliste(liste)) fehler.push(`${ort}: faehigkeiten muss eine Liste von Namen sein`);
  else for (const faehigkeit of liste) if (!daten.faehigkeiten?.[faehigkeit]) fehler.push(`${ort}: Fähigkeit "${faehigkeit}" gibt es nicht`);
}

function pruefeGegenstand(daten, sprache, name, gegenstand, fehler) {
  const ort = `gegenstaende.${name}`;
  if (gegenstand.abstrakt) return;
  pruefeText(sprache.texte, gegenstand.text, ort, fehler);
  pruefeNomen(sprache, gegenstand.text, fehler);
  if (gegenstand.trinkbar) pruefeEffektVerweis(daten, gegenstand.trinkbar.effekt, `${ort}.trinkbar`, fehler);
  // Lesen, siehe systeme/inventar.js
  if (gegenstand.lesbar !== undefined) {
    if (!istObjekt(gegenstand.lesbar)) fehler.push(`${ort}: lesbar muss ein Objekt { effekt, bleibt? } sein`);
    else pruefeParameter(daten, { effekt: "effekt", bleibt: "wahrheitswert?" }, gegenstand.lesbar, `${ort}.lesbar`, fehler);
    if (daten.aktionen.lesen === undefined) fehler.push(`${ort}: lesbar braucht aktionen.lesen`);
  }
  // Zwecke der Nutzungen für die KI, siehe ki/nutzen.js
  for (const [, nutzung] of alle("nutzungen")) {
    const zwecke = gegenstand[nutzung.feld]?.zweck;
    if (zwecke !== undefined) pruefeZwecke(daten, zwecke, `${ort}.${nutzung.feld}`, fehler);
  }
  if (gegenstand.tags !== undefined && !istTextliste(gegenstand.tags)) fehler.push(`${ort}: tags muss eine Liste von Texten sein`);
  else pruefeOhneHandhabung(gegenstand.tags, ort, fehler); // zweihand am Stück errechnet systeme/ausruestung.js
  // Stapel, Ladungen, Behälter, Gewicht, siehe systeme/inventar.js
  pruefeParameter(daten, { stapelbar: "wahrheitswert?", gewicht: "ganzzahl?" }, gegenstand, ort, fehler);
  if (gegenstand.wirdZu !== undefined && !daten.gegenstaende[gegenstand.wirdZu]) fehler.push(`${ort}: wirdZu: Gegenstand "${gegenstand.wirdZu}" gibt es nicht`);
  if (gegenstand.ladungen !== undefined) {
    const ladungen = gegenstand.ladungen;
    if (!istObjekt(ladungen) || !(istGanzzahl(ladungen.hoechstens) && ladungen.hoechstens > 0)) fehler.push(`${ort}: ladungen muss { hoechstens > 0, gewichtJe? } sein`);
    else pruefeParameter(daten, { gewichtJe: "ganzzahl?" }, ladungen, `${ort}.ladungen`, fehler);
    if (gegenstand.stapelbar) fehler.push(`${ort}: ein Gegenstand mit ladungen ist nicht stapelbar`);
  }
  // Ausrüstung, siehe systeme/ausruestung.js
  if (gegenstand.ausruestung !== undefined) {
    const ausruestung = gegenstand.ausruestung;
    if (!istObjekt(ausruestung)) fehler.push(`${ort}: ausruestung muss ein Objekt { platz, ... } sein`);
    else {
      const plaetze = daten.regeln?.ausruestung?.plaetze || [];
      if (!plaetze.includes(ausruestung.platz)) fehler.push(`${ort}.ausruestung: platz muss eines von ${plaetze.join(", ")} sein`);
      if (ausruestung.belegt !== undefined && !(istGanzzahl(ausruestung.belegt) && ausruestung.belegt > 0)) fehler.push(`${ort}.ausruestung: belegt muss eine ganze Zahl > 0 sein`);
      // Zeit des Wechsels und Abzug aufs Ausweichen
      if (ausruestung.zeit !== undefined && !(istGanzzahl(ausruestung.zeit) && ausruestung.zeit > 0)) fehler.push(`${ort}.ausruestung: zeit muss eine ganze Zahl > 0 sein`);
      if (ausruestung.ausweichabzug !== undefined && !istZahlAbNull(ausruestung.ausweichabzug)) fehler.push(`${ort}.ausruestung: ausweichabzug muss eine ganze Zahl >= 0 sein`);
      if (ausruestung.angriffe !== undefined) pruefeAngriffe(daten, ausruestung.angriffe, `${ort}.ausruestung`, fehler);
      if (ausruestung.modifikatoren !== undefined) pruefeModifikatoren(daten, ausruestung.modifikatoren, `${ort}.ausruestung.modifikatoren`, fehler);
      if (ausruestung.ausloeser !== undefined) pruefeAusloeser(daten, ausruestung.ausloeser, `${ort}.ausruestung`, fehler);
      if (ausruestung.ersatz !== undefined) pruefeErsatz(daten, ausruestung.ersatz, `${ort}.ausruestung`, fehler);
      if (ausruestung.faehigkeiten !== undefined) pruefeFaehigkeitsliste(daten, ausruestung.faehigkeiten, `${ort}.ausruestung`, fehler);
      // Schild: Punkte Blocken gegen Angriffe mit diesen Tags
      if (ausruestung.schild !== undefined) {
        const schild = ausruestung.schild;
        if (!istObjekt(schild) || !istZahlAbNull(schild.blocken) || !istTextliste(schild.gegen) || schild.gegen.length === 0) fehler.push(`${ort}.ausruestung: schild muss { blocken: ganze Zahl >= 0, gegen: [Tags] } sein`);
        if (!gegenstand.tags?.includes("schild")) fehler.push(`${ort}: ein Gegenstand mit ausruestung.schild trägt den Tag schild`);
      }
      // Anforderungen, siehe systeme/skills.js
      if (ausruestung.anforderung !== undefined) pruefeAnforderung(daten, ausruestung.anforderung, `${ort}.ausruestung.anforderung`, fehler);
      if (ausruestung.abzugJePunkt !== undefined) pruefeAnforderungsabzug(daten, ausruestung.abzugJePunkt, `${ort}.ausruestung.abzugJePunkt`, fehler);
    }
  }
  // Ersatzwirkung aus dem Gepäck (passiv, z.B. Phönixbier), siehe systeme/ersatz.js
  if (gegenstand.ersatz !== undefined) pruefeErsatz(daten, gegenstand.ersatz, ort, fehler);
  // Werfen, siehe systeme/werfen.js
  if (gegenstand.wurf !== undefined) {
    if (!istObjekt(gegenstand.wurf)) fehler.push(`${ort}: wurf muss ein Objekt { effekt?, reichweite?, genauigkeit?, kritchance?, kosten?, bruchchance?, entfernung? } sein`);
    else {
      pruefeParameter(daten, { effekt: "effekt?", reichweite: "ganzzahl?", genauigkeit: "ganzzahl?", kritchance: "ganzzahl?", kosten: "ganzzahl?" }, gegenstand.wurf, `${ort}.wurf`, fehler);
      if (gegenstand.wurf.reichweite === 0) fehler.push(`${ort}.wurf: reichweite muss eine ganze Zahl >= 1 sein`);
      if (gegenstand.wurf.kosten === 0) fehler.push(`${ort}.wurf: kosten muss eine ganze Zahl > 0 sein`);
      if (gegenstand.wurf.bruchchance !== undefined && !istProzent(gegenstand.wurf.bruchchance)) fehler.push(`${ort}.wurf: bruchchance muss eine ganze Zahl von 0 bis 100 sein`);
      if (gegenstand.wurf.bruchchance !== undefined && gegenstand.wurf.genauigkeit === undefined) fehler.push(`${ort}.wurf: bruchchance gilt nur mit genauigkeit (eine Wurfwaffe)`);
      // eine Wurfwaffe: genauigkeit macht den Trefferwurf, effekt wirkt beim Treffer (systeme/werfen.js)
      if (gegenstand.wurf.genauigkeit !== undefined && !gegenstand.wurf.effekt) fehler.push(`${ort}.wurf: genauigkeit braucht einen effekt (die Wirkung beim Treffer)`);
      if (gegenstand.wurf.kritchance !== undefined && gegenstand.wurf.genauigkeit === undefined) fehler.push(`${ort}.wurf: kritchance gilt nur mit genauigkeit`);
      pruefeEntfernung(gegenstand.wurf.entfernung, `${ort}.wurf`, fehler);
      if (gegenstand.wurf.entfernung !== undefined && gegenstand.wurf.genauigkeit === undefined) fehler.push(`${ort}.wurf: entfernung gilt nur mit genauigkeit`);
    }
  }
  pruefeFernkampf(daten, gegenstand, ort, fehler);
  pruefeVerschleiss(daten, gegenstand, ort, fehler);
  // Licht: leuchtet am Boden und angelegt, siehe systeme/licht.js
  pruefeLicht(gegenstand.licht, ort, fehler);
  // Fluch und Unbekanntes, siehe systeme/ausruestung.js und systeme/kennen.js
  pruefeParameter(daten, { verflucht: "wahrheitswert?" }, gegenstand, ort, fehler);
  if (gegenstand.verflucht && !gegenstand.ausruestung) fehler.push(`${ort}: verflucht wirkt nur an Ausrüstung`);
  if (gegenstand.unbekannt !== undefined) {
    const unbekannt = gegenstand.unbekannt;
    if (!istObjekt(unbekannt) || !daten.etiketten?.[unbekannt.gruppe]) fehler.push(`${ort}: unbekannt muss { gruppe, schwierigkeit } mit einer Gruppe aus datenproben/etiketten.js sein`);
    else if (!istZahlAbNull(unbekannt.schwierigkeit)) fehler.push(`${ort}.unbekannt: schwierigkeit muss eine ganze Zahl >= 0 sein`);
  }
  if (!daten.zeichen.gegenstaende[name]) fehler.push(`${ort}: kein Zeichen in daten/zeichen.js`);
}

// Abzug nach Entfernung an Schuss oder Wurf, siehe systeme/flug.js: { frei?, amRand? }
function pruefeEntfernung(entfernung, stelle, fehler) {
  if (entfernung === undefined) return;
  if (!istObjekt(entfernung)) return fehler.push(`${stelle}: entfernung muss ein Objekt { frei?, amRand? } sein`);
  for (const [feld, wert] of Object.entries(entfernung)) {
    if (!["frei", "amRand"].includes(feld)) fehler.push(`${stelle}.entfernung: ${feld} gibt es nicht (frei, amRand)`);
    else if (!istZahlAbNull(wert)) fehler.push(`${stelle}.entfernung: ${feld} muss eine ganze Zahl >= 0 sein`);
  }
}

// Fernwaffen und Munition, siehe systeme/fernkampf.js
const munitionssorten = (daten) => new Set(Object.values(daten.gegenstaende).map((gegenstand) => gegenstand.geschoss?.sorte).filter(Boolean));
function pruefeFernkampf(daten, gegenstand, ort, fehler) {
  if (gegenstand.geschoss !== undefined) {
    const geschoss = gegenstand.geschoss;
    if (!istObjekt(geschoss)) fehler.push(`${ort}: geschoss muss ein Objekt { sorte, bruchchance?, effekt?, genauigkeit?, kritchance?, durchschuss? } sein`);
    else {
      pruefeParameter(daten, { sorte: "text", effekt: "effekt?", genauigkeit: "ganzzahl?", kritchance: "ganzzahl?" }, geschoss, `${ort}.geschoss`, fehler);
      if (geschoss.bruchchance !== undefined && !istProzent(geschoss.bruchchance)) fehler.push(`${ort}.geschoss: bruchchance muss eine ganze Zahl von 0 bis 100 sein`);
      if (geschoss.durchschuss !== undefined && !istZahlAbNull(geschoss.durchschuss)) fehler.push(`${ort}.geschoss: durchschuss muss eine ganze Zahl >= 0 sein`);
    }
  }
  const schuss = gegenstand.ausruestung?.schuss;
  if (schuss === undefined) return;
  const stelle = `${ort}.ausruestung.schuss`;
  if (!istObjekt(schuss)) return fehler.push(`${stelle}: schuss muss ein Objekt { name, genauigkeit, effekt, reichweite, ... } sein`);
  pruefeParameter(daten, { name: "text", genauigkeit: "ganzzahl", effekt: "effekt", reichweite: "ganzzahl", sorte: "text?", kritchance: "ganzzahl?", laerm: "ganzzahl?" }, schuss, stelle, fehler);
  for (const feld of ["reichweite", "kosten", "schuesse"]) {
    if (schuss[feld] !== undefined && !(istGanzzahl(schuss[feld]) && schuss[feld] > 0)) fehler.push(`${stelle}: ${feld} muss eine ganze Zahl > 0 sein`);
  }
  if (schuss.durchschuss !== undefined && !istZahlAbNull(schuss.durchschuss)) fehler.push(`${stelle}: durchschuss muss eine ganze Zahl >= 0 sein`);
  pruefeEntfernung(schuss.entfernung, stelle, fehler);
  if (schuss.tags !== undefined && !istTextliste(schuss.tags)) fehler.push(`${stelle}: tags muss eine Liste von Texten sein`);
  else pruefeGattung(daten, "fernkampf", schuss.tags || [], stelle, fehler);
  if (schuss.sorte !== undefined && !munitionssorten(daten).has(schuss.sorte)) fehler.push(`${stelle}: keine Munition mit geschoss.sorte "${schuss.sorte}"`);
  const magazin = schuss.magazin;
  if (magazin === undefined) {
    if (schuss.sorte === undefined) fehler.push(`${stelle}: ohne magazin braucht der Schuss eine sorte (Munition aus dem Gepäck)`);
    return;
  }
  if (!istObjekt(magazin) || !(istGanzzahl(magazin.fasst) && magazin.fasst > 0)) return fehler.push(`${stelle}.magazin: magazin muss { fasst > 0, nachladen?, auffuellen? } sein`);
  if (magazin.nachladen !== undefined && !(istGanzzahl(magazin.nachladen) && magazin.nachladen > 0)) fehler.push(`${stelle}.magazin: nachladen muss eine ganze Zahl > 0 sein`);
  if (magazin.auffuellen !== undefined && !(istObjekt(magazin.auffuellen) && istGanzzahl(magazin.auffuellen.je) && magazin.auffuellen.je > 0)) fehler.push(`${stelle}.magazin: auffuellen muss { je > 0 } sein`);
  if (schuss.sorte === undefined && magazin.auffuellen === undefined) fehler.push(`${stelle}: ein Magazin ohne sorte muss sich über auffuellen selbst füllen`);
  if (schuss.sorte !== undefined && magazin.auffuellen !== undefined) fehler.push(`${stelle}: ein Magazin füllt sich entweder aus Munition (sorte) oder von selbst (auffuellen)`);
}

// Verderben und Haltbarkeit, siehe systeme/verschleiss.js
function pruefeVerschleiss(daten, gegenstand, ort, fehler) {
  const verdirbt = gegenstand.verdirbt;
  if (verdirbt !== undefined) {
    if (!istObjekt(verdirbt) || !(istGanzzahl(verdirbt.nach) && verdirbt.nach > 0) || !(verdirbt.wird === null || daten.gegenstaende[verdirbt.wird])) {
      fehler.push(`${ort}: verdirbt muss { nach > 0, wird: Gegenstand | null } sein`);
    } else if (verdirbt.wird !== null && gegenstand.stapelbar && !daten.gegenstaende[verdirbt.wird].stapelbar) {
      fehler.push(`${ort}.verdirbt: ein Stapel verdirbt als Ganzes, "${verdirbt.wird}" muss darum stapelbar sein`);
    }
  }
  const haltbarkeit = gegenstand.haltbarkeit;
  if (haltbarkeit !== undefined) {
    if (!istObjekt(haltbarkeit) || !(istGanzzahl(haltbarkeit.hoechstens) && haltbarkeit.hoechstens > 0) || !daten.gegenstaende[haltbarkeit.wirdZu]) {
      fehler.push(`${ort}: haltbarkeit muss { hoechstens > 0, wirdZu: Gegenstand } sein`);
    }
    if (!gegenstand.ausruestung) fehler.push(`${ort}: haltbarkeit nutzt sich nur an Ausrüstung ab`);
    if (gegenstand.stapelbar) fehler.push(`${ort}: ein Gegenstand mit haltbarkeit ist nicht stapelbar`);
    // unempfindlich: { <schadensart>: prozent 1 bis 100 }, siehe Baustein abnutzen in systeme/verschleiss.js
    if (istObjekt(haltbarkeit) && haltbarkeit.unempfindlich !== undefined) {
      if (!istObjekt(haltbarkeit.unempfindlich)) fehler.push(`${ort}: haltbarkeit.unempfindlich muss { <schadensart>: prozent } sein`);
      else for (const [art, prozent] of Object.entries(haltbarkeit.unempfindlich)) {
        if (!daten.schadensarten?.[art]) fehler.push(`${ort}: haltbarkeit.unempfindlich.${art}: Schadensart gibt es nicht`);
        if (!(istGanzzahl(prozent) && prozent >= 1 && prozent <= 100)) fehler.push(`${ort}: haltbarkeit.unempfindlich.${art} muss eine ganze Zahl von 1 bis 100 sein`);
      }
    }
  }
}

// Etiketten unbekannter Gegenstände: { gruppe: [Textschlüssel] }, je Gruppe mindestens so viele wie Typen
function pruefeEtiketten(daten, sprache, fehler) {
  for (const [gruppe, etiketten] of Object.entries(daten.etiketten || {})) {
    const ort = `etiketten.${gruppe}`;
    if (!istTextliste(etiketten) || new Set(etiketten).size !== etiketten.length) {
      fehler.push(`${ort} muss eine Liste verschiedener Textschlüssel sein`);
      continue;
    }
    for (const schluessel of etiketten) {
      pruefeText(sprache.texte, schluessel, ort, fehler);
      pruefeNomen(sprache, schluessel, fehler);
    }
    const typen = Object.values(daten.gegenstaende).filter((gegenstand) => !gegenstand.abstrakt && gegenstand.unbekannt?.gruppe === gruppe).length;
    if (typen > etiketten.length) fehler.push(`${ort}: ${typen} unbekannte Gegenstände, aber nur ${etiketten.length} Etiketten`);
  }
}

// Menge eines Schritts, siehe mengeBestimmen in kern/bausteine.js
function pruefeMenge(schritt, ort, fehler) {
  if (schritt.wuerfel === undefined && schritt.menge === undefined) fehler.push(`${ort}: wuerfel oder menge fehlt`);
  if (schritt.wuerfel !== undefined && !istWuerfelausdruck(schritt.wuerfel)) fehler.push(`${ort}: ungültiger Würfelausdruck "${schritt.wuerfel}"`);
  if (istObjekt(schritt.menge)) {
    if (typeof schritt.menge.aus !== "string") fehler.push(`${ort}: menge.aus fehlt`);
    if (schritt.menge.prozent !== undefined && !istZahlAbNull(schritt.menge.prozent)) fehler.push(`${ort}: menge.prozent muss eine ganze Zahl >= 0 sein`);
  } else if (schritt.menge !== undefined && !istGanzzahl(schritt.menge)) {
    fehler.push(`${ort}: menge muss eine ganze Zahl oder { aus, prozent } sein`);
  }
  if (schritt.teilen !== undefined && typeof schritt.teilen !== "string") fehler.push(`${ort}: teilen muss ein Name aus der Ablage sein`);
  if (schritt.prozentJeSprung !== undefined && !istZahlAbNull(schritt.prozentJeSprung)) fehler.push(`${ort}: prozentJeSprung muss eine ganze Zahl >= 0 sein`);
  if (schritt.mitStaerke !== undefined && typeof schritt.mitStaerke !== "boolean") fehler.push(`${ort}: mitStaerke muss true oder false sein`);
}

const istZahlAbNull = (wert) => istGanzzahl(wert) && wert >= 0;

// Parameter nach Beschreibung (siehe kern/bausteine.js): "text", "ganzzahl", "wahrheitswert", "effekt",
// "muster", "zustand", "wesen", "schadensart", "fraktion", "gelaende", "oberflaeche", "gas", "skill", "eigenschaft", "faehigkeit", "rezept", "brauschule", mit "?" freiwillig; eine Liste nennt erlaubte Werte (freiwillig); "wuerfel|menge"
function pruefeParameter(daten, beschreibung, werte, ort, fehler) {
  for (const [feld, typ] of Object.entries(beschreibung)) {
    const wert = werte[feld];
    if (Array.isArray(typ)) {
      if (wert !== undefined && !typ.includes(wert)) fehler.push(`${ort}: ${feld} muss eines von ${typ.join(", ")} sein`);
      continue;
    }
    if (typ === "wuerfel|menge") {
      pruefeMenge(werte, ort, fehler);
      continue;
    }
    const freiwillig = typ.endsWith("?");
    const grundtyp = freiwillig ? typ.slice(0, -1) : typ;
    if (wert === undefined) {
      if (!freiwillig) fehler.push(`${ort}: ${feld} fehlt`);
      continue;
    }
    if (grundtyp === "text" && typeof wert !== "string") fehler.push(`${ort}: ${feld} muss ein Text sein`);
    else if (grundtyp === "ganzzahl" && !istZahlAbNull(wert)) fehler.push(`${ort}: ${feld} muss eine ganze Zahl >= 0 sein`);
    else if (grundtyp === "wahrheitswert" && typeof wert !== "boolean") fehler.push(`${ort}: ${feld} muss true oder false sein`);
    else if (grundtyp === "effekt") pruefeEffektVerweis(daten, wert, `${ort}.${feld}`, fehler);
    else if (grundtyp === "muster") pruefeMuster(daten, wert, `${ort}.${feld}`, fehler);
    else if (grundtyp === "zustand" && !daten.zustaende?.[wert]) fehler.push(`${ort}.${feld}: Zustand "${wert}" gibt es nicht`);
    else if (grundtyp === "schadensart" && !daten.schadensarten?.[wert]) fehler.push(`${ort}.${feld}: Schadensart "${wert}" gibt es nicht`);
    else if (grundtyp === "fraktion" && !daten.fraktionen?.[wert]) fehler.push(`${ort}.${feld}: Fraktion "${wert}" gibt es nicht`);
    else if (grundtyp === "wesen" && (!daten.wesen?.[wert] || daten.wesen[wert].abstrakt)) fehler.push(`${ort}.${feld}: Wesen "${wert}" gibt es nicht`);
    else if (grundtyp === "gelaende" && !daten.gelaende?.[wert]) fehler.push(`${ort}.${feld}: Gelände "${wert}" gibt es nicht`);
    else if (grundtyp === "oberflaeche" && !daten.schichten?.oberflaechen?.[wert]) fehler.push(`${ort}.${feld}: Oberfläche "${wert}" gibt es nicht`);
    else if (grundtyp === "gas" && !daten.schichten?.gase?.[wert]) fehler.push(`${ort}.${feld}: Gas "${wert}" gibt es nicht`);
    else if (grundtyp === "skill" && !daten.skills?.[wert]) fehler.push(`${ort}.${feld}: Skill "${wert}" gibt es nicht`);
    else if (grundtyp === "eigenschaft" && !daten.eigenschaften?.[wert]) fehler.push(`${ort}.${feld}: Eigenschaft "${wert}" gibt es nicht`);
    else if (grundtyp === "faehigkeit" && !daten.faehigkeiten?.[wert]) fehler.push(`${ort}.${feld}: Fähigkeit "${wert}" gibt es nicht`);
    else if (grundtyp === "rezept" && !daten.rezepte?.[wert]) fehler.push(`${ort}.${feld}: Rezept "${wert}" gibt es nicht`);
    else if (grundtyp === "brauschule" && !daten.brauschulen?.[wert]) fehler.push(`${ort}.${feld}: Brauschule "${wert}" gibt es nicht`);
  }
}

const istTextliste = (wert) => Array.isArray(wert) && wert.every((eintrag) => typeof eintrag === "string");

// Zwecke für die Handlung nutzen der KI (ki/nutzen.js): eine Liste aus regeln.ki.zwecke
function pruefeZwecke(daten, zwecke, ort, fehler) {
  const bekannte = daten.regeln?.ki?.zwecke || [];
  if (!istTextliste(zwecke)) return fehler.push(`${ort}: zweck muss eine Liste von Zwecken sein`);
  for (const zweck of zwecke) if (!bekannte.includes(zweck)) fehler.push(`${ort}: Zweck "${zweck}" steht nicht in regeln.ki.zwecke`);
}

// Kurve der Bewertung in Promille von 0 bis 1000 (ki/handlungen.js)
function promillekurvenfehler(kurve, ort) {
  const meldungen = kurvenfehler(kurve, ort);
  if (!meldungen.length && kurve.some(([, wert]) => wert < 0 || wert > 1000)) meldungen.push(`${ort}: Werte in Promille von 0 bis 1000`);
  return meldungen;
}

const BEDINGUNGEN_MIT_EIGENSCHAFT = ["eigenschaft_ab", "eigenschaft_unter"];

// Modifikatoren: [{ ziel, art, betrag, tag?, wenn? }], siehe kern/werte.js
function pruefeModifikatoren(daten, liste, ort, fehler) {
  if (!Array.isArray(liste)) {
    fehler.push(`${ort}: muss eine Liste sein`);
    return;
  }
  liste.forEach((modifikator, nummer) => {
    const stelle = `${ort}[${nummer}]`;
    const gueltig = typeof modifikator?.ziel === "string" && MODIFIKATORARTEN.includes(modifikator.art) && istGanzzahl(modifikator.betrag);
    if (!gueltig) fehler.push(`${stelle}: braucht ziel, art (${MODIFIKATORARTEN.join(", ")}) und betrag als ganze Zahl`);
    if (modifikator?.tag !== undefined && typeof modifikator.tag !== "string") fehler.push(`${stelle}: tag muss ein Text sein`);
    if (modifikator?.wenn === undefined) return;
    if (!Array.isArray(modifikator.wenn)) {
      fehler.push(`${stelle}: wenn muss eine Liste sein`);
      return;
    }
    pruefeBedingungen(daten, modifikator.wenn, `${stelle}.wenn`, fehler);
    // eigenschaft_ab und eigenschaft_unter lesen den wirksamen Wert: an einem Modifikator auf eine Eigenschaft fragte er sich selbst ab
    const liestEigenschaft = modifikator.wenn.some((bedingung) => BEDINGUNGEN_MIT_EIGENSCHAFT.includes(bedingung?.bedingung));
    if (liestEigenschaft && typeof modifikator.ziel === "string" && modifikator.ziel.startsWith("eigenschaft.")) {
      fehler.push(`${stelle}: ein Modifikator auf ${modifikator.ziel} darf keine Bedingung auf Eigenschaften haben`);
    }
    // ebenso wert_unter_anteil: es misst am Höchstwert, den ein Modifikator auf denselben Wert verändert
    if (modifikator.wenn.some((bedingung) => bedingung?.bedingung === "wert_unter_anteil" && bedingung.wert === modifikator.ziel)) {
      fehler.push(`${stelle}: ein Modifikator auf ${modifikator.ziel} darf keine Bedingung wert_unter_anteil auf ${modifikator.ziel} haben (wert_unter_prozent misst am Grundwert)`);
    }
  });
}

// Bedingungen aus dem Register "modifikatorbedingungen": [{ bedingung, ...parameter }] (wenn, voraussetzungen)
function pruefeBedingungen(daten, liste, ort, fehler) {
  liste.forEach((bedingung, nummer) => {
    const stelle = `${ort}[${nummer}]`;
    if (!hat("modifikatorbedingungen", bedingung?.bedingung)) fehler.push(`${stelle}: Bedingung "${bedingung?.bedingung}" ist nicht angemeldet`);
    else pruefeParameter(daten, holen("modifikatorbedingungen", bedingung.bedingung).parameter || {}, bedingung, stelle, fehler);
  });
}

// Vorräte als { wertName: ganze Zahl >= 0 } (verbrauch, unterhalt)
function pruefeVorratsmengen(mengen, ort, fehler) {
  if (!istObjekt(mengen)) return fehler.push(`${ort} muss ein Objekt { wert: menge } sein`);
  for (const [wertName, menge] of Object.entries(mengen)) {
    if (!istZahlAbNull(menge)) fehler.push(`${ort}.${wertName} muss eine ganze Zahl >= 0 sein`);
  }
}

// Zielart wie in zielAufloesen (systeme/zielauswahl.js)
function pruefeZielart(daten, zielart, ort, fehler) {
  if (!istObjekt(zielart) || !ZIELARTEN.includes(zielart.art)) return fehler.push(`${ort}: art muss eines von ${ZIELARTEN.join(", ")} sein`);
  const felder = { reichweite: "ganzzahl?", brauchtSichtlinie: "wahrheitswert?", ohneUrheber: "wahrheitswert?", durchdringend: "wahrheitswert?", ueberZielHinaus: "wahrheitswert?", ueberVerbuendete: "wahrheitswert?", trifft: TRIFFT_ARTEN };
  pruefeParameter(daten, felder, zielart, ort, fehler);
  if (zielart.muster !== undefined) pruefeMuster(daten, zielart.muster, `${ort}.muster`, fehler);
}

// Fähigkeiten, siehe systeme/faehigkeiten.js
function pruefeFaehigkeit(daten, sprache, name, faehigkeit, fehler) {
  const ort = `faehigkeiten.${name}`;
  pruefeText(sprache.texte, faehigkeit.text, ort, fehler);
  if (faehigkeit.beschreibung !== undefined) pruefeText(sprache.texte, faehigkeit.beschreibung, `${ort}.beschreibung`, fehler);
  const art = faehigkeit.art ?? "aktiv";
  if (!FAEHIGKEITSARTEN.includes(art)) fehler.push(`${ort}: art muss eines von ${FAEHIGKEITSARTEN.join(", ")} sein`);
  if (faehigkeit.tags !== undefined && !istTextliste(faehigkeit.tags)) fehler.push(`${ort}: tags muss eine Liste von Texten sein`);
  if (faehigkeit.zweck !== undefined) pruefeZwecke(daten, faehigkeit.zweck, ort, fehler);
  if (faehigkeit.verbrauch !== undefined) pruefeVorratsmengen(faehigkeit.verbrauch, `${ort}: verbrauch`, fehler);
  if (faehigkeit.zeit !== undefined && !(istGanzzahl(faehigkeit.zeit) && faehigkeit.zeit > 0)) fehler.push(`${ort}: zeit muss eine ganze Zahl > 0 sein`);
  if (faehigkeit.zeit === undefined && daten.aktionen.faehigkeit === undefined) fehler.push(`${ort}: ohne zeit braucht es aktionen.faehigkeit`);
  if (faehigkeit.abklingzeit !== undefined && !istZahlAbNull(faehigkeit.abklingzeit)) fehler.push(`${ort}: abklingzeit muss eine ganze Zahl >= 0 sein`);
  pruefeParameter(daten, { ohneZeit: "wahrheitswert?" }, faehigkeit, ort, fehler);
  if (faehigkeit.ohneZeit && faehigkeit.dauer !== undefined) fehler.push(`${ort}: ohneZeit gibt es nicht mit dauer`);
  if (faehigkeit.material !== undefined) {
    if (!Array.isArray(faehigkeit.material)) fehler.push(`${ort}: material muss eine Liste sein`);
    else faehigkeit.material.forEach((eintrag, nummer) => {
      if (!daten.gegenstaende[eintrag?.typ]) fehler.push(`${ort}.material[${nummer}]: Gegenstand "${eintrag?.typ}" gibt es nicht`);
      if (!(istGanzzahl(eintrag?.anzahl) && eintrag.anzahl > 0)) fehler.push(`${ort}.material[${nummer}]: anzahl muss eine ganze Zahl > 0 sein`);
    });
  }
  if (faehigkeit.voraussetzungen !== undefined) {
    if (!Array.isArray(faehigkeit.voraussetzungen)) fehler.push(`${ort}: voraussetzungen muss eine Liste sein`);
    else pruefeBedingungen(daten, faehigkeit.voraussetzungen, `${ort}.voraussetzungen`, fehler);
  }
  if (faehigkeit.dauer !== undefined && !(istObjekt(faehigkeit.dauer) && istGanzzahl(faehigkeit.dauer.schritte) && faehigkeit.dauer.schritte > 0)) fehler.push(`${ort}: dauer muss { schritte } mit einer ganzen Zahl > 0 sein`);
  pruefeParameter(daten, { beimAbbruch: "effekt?" }, faehigkeit, ort, fehler);
  const unterbrechbar = faehigkeit.unterbrechbar;
  if (unterbrechbar !== undefined && unterbrechbar !== true && unterbrechbar !== false && !(istTextliste(unterbrechbar) && unterbrechbar.every((grund) => UNTERBRECHUNGSGRUENDE.includes(grund)))) {
    fehler.push(`${ort}: unterbrechbar muss true, false oder eine Liste aus ${UNTERBRECHUNGSGRUENDE.join(", ")} sein`);
  }
  if (faehigkeit.ankuendigung !== undefined) pruefeText(sprache.texte, faehigkeit.ankuendigung, `${ort}.ankuendigung`, fehler);
  if ((faehigkeit.ankuendigung !== undefined || faehigkeit.unterbrechbar !== undefined) && faehigkeit.dauer === undefined) fehler.push(`${ort}: ankuendigung und unterbrechbar gibt es nur mit dauer`);
  if (faehigkeit.risiko !== undefined && !daten.risiken?.[faehigkeit.risiko]) fehler.push(`${ort}: Risikotabelle "${faehigkeit.risiko}" gibt es nicht`);
  // Vorbelegung des Cursors im Zielmodus (eingabe/zielmodus.js); nur Anzeige
  if (faehigkeit.zielvorgabe !== undefined && !ZIELVORGABEN.includes(faehigkeit.zielvorgabe)) fehler.push(`${ort}: zielvorgabe muss eines von ${ZIELVORGABEN.join(", ")} sein`);
  // Skill, Anforderung und Ausbau, siehe systeme/faehigkeiten.js
  if (faehigkeit.skill !== undefined) {
    if (!istObjekt(faehigkeit.skill)) fehler.push(`${ort}: skill muss { name, stufe, risiko } sein`);
    else {
      pruefeParameter(daten, { name: "skill" }, faehigkeit.skill, `${ort}.skill`, fehler);
      pruefeStufe(faehigkeit.skill.stufe, `${ort}.skill`, fehler);
      if (!daten.risiken?.[faehigkeit.skill.risiko]) fehler.push(`${ort}.skill: Risikotabelle "${faehigkeit.skill.risiko}" gibt es nicht`);
    }
  }
  if (faehigkeit.anforderung !== undefined) {
    if (!istObjekt(faehigkeit.anforderung)) fehler.push(`${ort}: anforderung muss { eigenschaften, risiko } sein`);
    else {
      pruefeAnforderung(daten, faehigkeit.anforderung.eigenschaften, `${ort}.anforderung.eigenschaften`, fehler);
      if (!daten.risiken?.[faehigkeit.anforderung.risiko]) fehler.push(`${ort}.anforderung: Risikotabelle "${faehigkeit.anforderung.risiko}" gibt es nicht`);
    }
  }
  if (faehigkeit.ausbau !== undefined) {
    if (!Array.isArray(faehigkeit.ausbau)) fehler.push(`${ort}: ausbau muss eine Liste [{ wenn, aendert }] sein`);
    else faehigkeit.ausbau.forEach((eintrag, nummer) => {
      const stelle = `${ort}.ausbau[${nummer}]`;
      if (!Array.isArray(eintrag?.wenn)) fehler.push(`${stelle}: wenn muss eine Liste von Bedingungen sein`);
      else pruefeBedingungen(daten, eintrag.wenn, `${stelle}.wenn`, fehler);
      if (!istObjekt(eintrag?.aendert)) fehler.push(`${stelle}: aendert muss ein Objekt sein`);
      else {
        if (eintrag.aendert.ausbau !== undefined || eintrag.aendert.art !== undefined) fehler.push(`${stelle}: aendert darf ausbau und art nicht ändern`);
        // das Geänderte muss für sich eine gültige Fähigkeit ergeben
        pruefeFaehigkeit(daten, sprache, `${name}.ausbau[${nummer}]`, { ...faehigkeit, ...eintrag.aendert, ausbau: undefined }, fehler);
      }
    });
  }
  if (art === "aktiv") {
    if (faehigkeit.ziel === undefined) fehler.push(`${ort}: ziel fehlt`);
    else pruefeZielart(daten, faehigkeit.ziel, `${ort}.ziel`, fehler);
    pruefeParameter(daten, { wirkung: "effekt" }, faehigkeit, ort, fehler);
  } else if (art === "aufrecht") {
    pruefeParameter(daten, { zustand: "zustand" }, faehigkeit, ort, fehler);
  }
}

// Risikotabellen: [{ name, chance: Kurve, wirkt, effekt? }]
function pruefeRisiken(daten, fehler) {
  for (const [name, tabelle] of Object.entries(daten.risiken || {})) {
    const ort = `risiken.${name}`;
    if (!Array.isArray(tabelle) || tabelle.length === 0) {
      fehler.push(`${ort}: muss eine Liste mit mindestens einem Ausgang sein`);
      continue;
    }
    tabelle.forEach((ausgang, nummer) => {
      const stelle = `${ort}[${nummer}]`;
      pruefeParameter(daten, { name: "text", wirkt: "wahrheitswert", effekt: "effekt?" }, ausgang, stelle, fehler);
      fehler.push(...kurvenfehler(ausgang.chance, `${stelle}.chance`));
    });
  }
}

// Eigenschaften, Skills und Lernregeln, siehe systeme/skills.js und systeme/lernen.js

const istStufe = (wert) => istGanzzahl(wert) && wert >= 1 && wert <= HOECHSTE_STUFE;

function pruefeStufe(stufe, ort, fehler) {
  if (!istStufe(stufe)) fehler.push(`${ort}: stufe muss eine ganze Zahl von 1 bis ${HOECHSTE_STUFE} sein`);
}

// Anforderung { eigenschaft: wert } an Gegenständen und Fähigkeiten
function pruefeAnforderung(daten, anforderung, ort, fehler) {
  if (!istObjekt(anforderung)) return fehler.push(`${ort}: muss ein Objekt { eigenschaft: wert } sein`);
  for (const [eigenschaft, wert] of Object.entries(anforderung)) {
    if (!daten.eigenschaften?.[eigenschaft]) fehler.push(`${ort}: Eigenschaft "${eigenschaft}" gibt es nicht`);
    if (!istZahlAbNull(wert)) fehler.push(`${ort}.${eigenschaft} muss eine ganze Zahl >= 0 sein`);
  }
}

// Abzug je fehlendem Punkt: Modifikatoren plus oder prozent, nie auf eine Eigenschaft
function pruefeAnforderungsabzug(daten, liste, ort, fehler) {
  pruefeModifikatoren(daten, liste, ort, fehler);
  if (!Array.isArray(liste)) return;
  liste.forEach((modifikator, nummer) => {
    if (!["plus", "prozent"].includes(modifikator?.art)) fehler.push(`${ort}[${nummer}]: art muss plus oder prozent sein`);
    if (typeof modifikator?.ziel === "string" && modifikator.ziel.startsWith("eigenschaft.")) fehler.push(`${ort}[${nummer}]: ein Abzug der Anforderung darf keine Eigenschaft treffen`);
  });
}

function pruefeEigenschaften(daten, sprache, fehler) {
  if (!istObjekt(daten.eigenschaften) || Object.keys(daten.eigenschaften).length === 0) return fehler.push("eigenschaften fehlen (daten/eigenschaften.js)");
  for (const [name, eigenschaft] of Object.entries(daten.eigenschaften)) pruefeText(sprache.texte, eigenschaft?.text, `eigenschaften.${name}`, fehler);
}

// Eigenheiten der Charaktererstellung (src/systeme/eigenheiten.js): Name, Beschreibung, Punkte ungleich 0 (Makel
// positiv, Vorzug negativ) und ein Zustand
function pruefeEigenheiten(daten, sprache, fehler) {
  for (const [name, eigenheit] of Object.entries(daten.eigenheiten ?? {})) {
    const ort = `eigenheiten.${name}`;
    if (!istObjekt(eigenheit)) { fehler.push(`${ort} muss ein Objekt sein`); continue; }
    pruefeText(sprache.texte, eigenheit.text, ort, fehler);
    pruefeText(sprache.texte, eigenheit.beschreibung, `${ort}.beschreibung`, fehler);
    if (!(istGanzzahl(eigenheit.punkte) && eigenheit.punkte !== 0)) fehler.push(`${ort}: punkte muss eine ganze Zahl ungleich 0 sein`);
    if (!daten.zustaende[eigenheit.zustand]) fehler.push(`${ort}: Zustand "${eigenheit.zustand}" gibt es nicht`);
  }
}

function pruefeLernregeln(daten, lernen, fehler) {
  if (!istObjekt(lernen)) return fehler.push("regeln.lernen fehlt");
  const ort = "regeln.lernen";
  pruefeParameter(daten, { eigenschaftStart: "ganzzahl", eigenschaftPunkte: "ganzzahl", eigenschaftHoechstens: "ganzzahl", startEp: "ganzzahl", topfFaktor: "ganzzahl", wissenWesenart: "ganzzahl", wissenGegenstand: "ganzzahl", wissenZutat: "ganzzahl", wissenKultur: "ganzzahl" }, lernen, ort, fehler);
  fehler.push(...kurvenfehler(lernen.tiefenEp, `${ort}.tiefenEp`));
  pruefeParameter(daten, { verrechnung: ["multiplizieren", "addieren"], ort: ["jederzeit"] }, lernen, ort, fehler);
  for (const feld of ["verrechnung", "ort"]) if (lernen[feld] === undefined) fehler.push(`${ort}: ${feld} fehlt`);
  if (!(istGanzzahl(lernen.bezugswert) && lernen.bezugswert > 0)) fehler.push(`${ort}.bezugswert muss eine ganze Zahl > 0 sein`);
  if (!(Array.isArray(lernen.stufen) && lernen.stufen.length === HOECHSTE_STUFE && lernen.stufen.every((kosten) => istGanzzahl(kosten) && kosten > 0))) {
    fehler.push(`${ort}.stufen muss ${HOECHSTE_STUFE} ganze Zahlen > 0 enthalten`);
  }
  if (!(Array.isArray(lernen.raengeNachTier) && lernen.raengeNachTier.length === ANZAHL_TIERS && lernen.raengeNachTier.every((rang) => istGanzzahl(rang) && rang > 0))) {
    fehler.push(`${ort}.raengeNachTier muss ${ANZAHL_TIERS} ganze Zahlen > 0 enthalten`);
  }
  const tierVoraussetzungen = lernen.tierVoraussetzungen;
  if (!(Array.isArray(tierVoraussetzungen) && tierVoraussetzungen.length === ANZAHL_TIERS && tierVoraussetzungen.every((liste, tier) => Array.isArray(liste) && liste.length <= tier && liste.every(istStufe)))) {
    fehler.push(`${ort}.tierVoraussetzungen muss je Tier eine Liste von Stufen der Tiers darunter sein`);
  }
  if (lernen.eigenschaftHoechstens < lernen.eigenschaftStart) fehler.push(`${ort}: eigenschaftHoechstens liegt unter eigenschaftStart`);
  pruefeAnforderungsabzug(daten, lernen.anforderungAbzug ?? "fehlt", `${ort}.anforderungAbzug`, fehler);
}

// Skills: { text, set, tier, rang?, primaer, sekundaer, voraussetzungen?, freischaltung?, techniken?, jeStufe?, ausloeserJeStufe?, abStufe? }
const SKILL_FELDER = ["text", "set", "tier", "rang", "primaer", "sekundaer", "voraussetzungen", "freischaltung", "techniken", "jeStufe", "ausloeserJeStufe", "abStufe"];

function pruefeSkill(daten, sprache, name, skill, fehler) {
  const ort = `skills.${name}`;
  if (!istObjekt(skill)) return fehler.push(`${ort}: muss ein Objekt sein`);
  for (const feld of Object.keys(skill)) if (!SKILL_FELDER.includes(feld)) fehler.push(`${ort}: unbekanntes Feld "${feld}"`);
  pruefeText(sprache.texte, skill.text, ort, fehler);
  if (typeof skill.set !== "string") fehler.push(`${ort}: set fehlt`);
  if (!(istGanzzahl(skill.tier) && skill.tier >= 1 && skill.tier <= ANZAHL_TIERS)) fehler.push(`${ort}: tier muss eine ganze Zahl von 1 bis ${ANZAHL_TIERS} sein`);
  if (skill.rang !== undefined && !(istGanzzahl(skill.rang) && skill.rang > 0)) fehler.push(`${ort}: rang muss eine ganze Zahl > 0 sein`);
  pruefeParameter(daten, { primaer: "eigenschaft", sekundaer: "eigenschaft", freischaltung: "wahrheitswert?" }, skill, ort, fehler);
  if (skill.voraussetzungen !== undefined) {
    if (!Array.isArray(skill.voraussetzungen)) fehler.push(`${ort}: voraussetzungen muss eine Liste [{ skill, stufe }] sein`);
    else skill.voraussetzungen.forEach((voraussetzung, nummer) => {
      const stelle = `${ort}.voraussetzungen[${nummer}]`;
      pruefeParameter(daten, { skill: "skill" }, voraussetzung ?? {}, stelle, fehler);
      pruefeStufe(voraussetzung?.stufe, stelle, fehler);
    });
  }
  if (skill.techniken !== undefined) {
    if (!Array.isArray(skill.techniken)) fehler.push(`${ort}: techniken muss eine Liste von Fähigkeiten sein`);
    else skill.techniken.forEach((faehigkeit, nummer) => pruefeParameter(daten, { faehigkeit: "faehigkeit" }, { faehigkeit }, `${ort}.techniken[${nummer}]`, fehler));
  }
  if (skill.jeStufe !== undefined) {
    pruefeModifikatoren(daten, skill.jeStufe, `${ort}.jeStufe`, fehler);
    if (Array.isArray(skill.jeStufe)) skill.jeStufe.forEach((modifikator, nummer) => {
      if (!["plus", "prozent"].includes(modifikator?.art)) fehler.push(`${ort}.jeStufe[${nummer}]: art muss plus oder prozent sein`);
    });
  }
  if (skill.ausloeserJeStufe !== undefined) {
    pruefeAusloeser(daten, skill.ausloeserJeStufe, `${ort}.ausloeserJeStufe`, fehler);
    if (Array.isArray(skill.ausloeserJeStufe)) skill.ausloeserJeStufe.forEach((ausloeser, nummer) => {
      if (!(istGanzzahl(ausloeser?.chance) && ausloeser.chance > 0)) fehler.push(`${ort}.ausloeserJeStufe[${nummer}]: chance (je Stufe) muss eine ganze Zahl > 0 sein`);
    });
  }
  if (skill.abStufe !== undefined) {
    if (!istObjekt(skill.abStufe)) fehler.push(`${ort}: abStufe muss ein Objekt { stufe: { modifikatoren?, ausloeser? } } sein`);
    else for (const [stufe, eintrag] of Object.entries(skill.abStufe)) {
      const stelle = `${ort}.abStufe.${stufe}`;
      if (!istStufe(Number(stufe))) fehler.push(`${stelle}: die Stufe muss eine ganze Zahl von 1 bis ${HOECHSTE_STUFE} sein`);
      if (!istObjekt(eintrag)) {
        fehler.push(`${stelle}: muss { modifikatoren?, ausloeser? } sein`);
        continue;
      }
      if (eintrag.modifikatoren !== undefined) pruefeModifikatoren(daten, eintrag.modifikatoren, `${stelle}.modifikatoren`, fehler);
      if (eintrag.ausloeser !== undefined) pruefeAusloeser(daten, eintrag.ausloeser, stelle, fehler);
    }
  }
}

// Je Set jeder Tier höchstens einmal; Voraussetzungen (eigene und die der Tiers) ohne Kreis
function pruefeSkills(daten, sprache, fehler) {
  const skills = daten.skills || {};
  for (const [name, skill] of Object.entries(skills)) pruefeSkill(daten, sprache, name, skill, fehler);
  const tiersJeSet = {};
  for (const [name, skill] of Object.entries(skills)) {
    const belegt = (tiersJeSet[skill.set] ??= {});
    if (belegt[skill.tier]) fehler.push(`skills.${name}: Set "${skill.set}" hat Tier ${skill.tier} schon (${belegt[skill.tier]})`);
    else belegt[skill.tier] = name;
  }
  const verlangt = (name) => {
    const skill = skills[name];
    const ausTiers = Object.entries(tiersJeSet[skill.set] || {}).filter(([tier]) => Number(tier) < skill.tier).map(([, anderer]) => anderer);
    return [...ausTiers, ...(Array.isArray(skill.voraussetzungen) ? skill.voraussetzungen.map((eintrag) => eintrag?.skill) : [])].filter((anderer) => skills[anderer]);
  };
  const fertig = new Set();
  const besuchen = (name, kette) => {
    if (fertig.has(name)) return;
    for (const anderer of verlangt(name)) {
      const position = kette.indexOf(anderer);
      if (position >= 0) fehler.push(`skills.${anderer}: Voraussetzungen bilden einen Kreis (${[...kette.slice(position), anderer].join(" > ")})`);
      else besuchen(anderer, [...kette, anderer]);
    }
    fertig.add(name);
  };
  for (const name of Object.keys(skills)) besuchen(name, [name]);
  pruefeSkillgruppen(daten, sprache, Object.keys(tiersJeSet), fehler);
}

// Skillgruppen: { text, sets: [set] }; jedes Set der Skills in genau einer Gruppe, jedes Set einer Gruppe mit Skills
function pruefeSkillgruppen(daten, sprache, sets, fehler) {
  const gruppen = daten.skillgruppen || {};
  const gruppeDesSets = {};
  for (const [name, gruppe] of Object.entries(gruppen)) {
    const ort = `skillgruppen.${name}`;
    if (!istObjekt(gruppe)) {
      fehler.push(`${ort}: muss ein Objekt { text, sets } sein`);
      continue;
    }
    for (const feld of Object.keys(gruppe)) if (!["text", "sets"].includes(feld)) fehler.push(`${ort}: unbekanntes Feld "${feld}"`);
    pruefeText(sprache.texte, gruppe.text, ort, fehler);
    if (!Array.isArray(gruppe.sets)) {
      fehler.push(`${ort}: sets muss eine Liste sein`);
      continue;
    }
    for (const set of gruppe.sets) {
      if (!sets.includes(set)) fehler.push(`${ort}: Set "${set}" hat keine Skills`);
      else if (gruppeDesSets[set]) fehler.push(`${ort}: Set "${set}" steht schon in ${gruppeDesSets[set]}`);
      else gruppeDesSets[set] = name;
    }
  }
  if (!Object.keys(gruppen).length) return;
  for (const set of sets) if (!gruppeDesSets[set]) fehler.push(`skills: Set "${set}" steht in keiner Skillgruppe`);
}

// Auren: [{ reichweite, trifft, selbst?, sichtlinie?, modifikatoren }], siehe systeme/modifikatoren.js
function pruefeAuren(daten, auren, ort, fehler) {
  if (!Array.isArray(auren)) {
    fehler.push(`${ort}: auren muss eine Liste sein`);
    return;
  }
  auren.forEach((aura, nummer) => {
    const stelle = `${ort}.auren[${nummer}]`;
    pruefeParameter(daten, { reichweite: "ganzzahl", selbst: "wahrheitswert?", sichtlinie: "wahrheitswert?" }, aura, stelle, fehler);
    if (!TRIFFT_ARTEN.includes(aura.trifft)) fehler.push(`${stelle}: trifft muss eines von ${TRIFFT_ARTEN.join(", ")} sein`);
    pruefeModifikatoren(daten, aura.modifikatoren ?? "fehlt", `${stelle}.modifikatoren`, fehler);
  });
}

// Zielmuster: { art, ...parameter }, siehe systeme/zielauswahl.js
function pruefeMuster(daten, muster, ort, fehler) {
  if (!istObjekt(muster) || typeof muster.art !== "string") return fehler.push(`${ort}: Zielmuster braucht die Form { art, ... }`);
  if (!hat("zielmuster", muster.art)) return fehler.push(`${ort}: Zielmuster "${muster.art}" ist nicht angemeldet`);
  pruefeParameter(daten, holen("zielmuster", muster.art).parameter || {}, muster, ort, fehler);
}

function pruefeEffekt(daten, name, effekt, fehler) {
  const ort = `effekte.${name}`;
  if (effekt.tags !== undefined && !(Array.isArray(effekt.tags) && effekt.tags.every((tag) => typeof tag === "string"))) fehler.push(`${ort}: tags muss eine Liste von Texten sein`);
  if (!Array.isArray(effekt.schritte) || effekt.schritte.length === 0) return fehler.push(`${ort}: schritte fehlen`);
  effekt.schritte.forEach((schritt, nummer) => {
    const schrittOrt = `${ort}.schritte[${nummer}]`;
    if (!hat("bausteine", schritt.baustein)) return fehler.push(`${schrittOrt}: Baustein "${schritt.baustein}" ist nicht angemeldet`);
    pruefeParameter(daten, holen("bausteine", schritt.baustein).parameter || {}, schritt, schrittOrt, fehler);
  });
}

// Namen der Effekte, die ein Effekt sofort aufruft: Parameter vom Typ "effekt" und, über Parameter vom
// Typ "zustand", die Effekte beim Beginn und Ende dieses Zustands (jeTick und beimAblauf wirken erst später)
function aufgerufeneEffekte(daten, effekt) {
  const namen = [];
  for (const schritt of effekt.schritte || []) {
    if (!hat("bausteine", schritt.baustein)) continue;
    for (const [feld, typ] of Object.entries(holen("bausteine", schritt.baustein).parameter || {})) {
      if (typeof schritt[feld] !== "string") continue;
      if (typ === "effekt" || typ === "effekt?") namen.push(schritt[feld]);
      const zustand = (typ === "zustand" || typ === "zustand?") && daten.zustaende?.[schritt[feld]];
      if (zustand) for (const anlass of ["beimBeginn", "beimEnde"]) if (typeof zustand[anlass] === "string") namen.push(zustand[anlass]);
    }
  }
  return namen;
}

// Benannte Effekte dürfen sich nicht im Kreis aufrufen; jeder Kreis wird einmal gemeldet
function pruefeEffektKreise(daten, fehler) {
  const effekte = daten.effekte;
  const fertig = new Set();
  const besuchen = (name, kette) => {
    if (fertig.has(name) || !effekte[name]) return;
    for (const aufgerufen of aufgerufeneEffekte(daten, effekte[name])) {
      const position = kette.indexOf(aufgerufen);
      if (position >= 0) fehler.push(`effekte.${aufgerufen}: Effekte rufen sich im Kreis auf (${[...kette.slice(position), aufgerufen].join(" > ")})`);
      else besuchen(aufgerufen, [...kette, aufgerufen]);
    }
    fertig.add(name);
  };
  for (const name of Object.keys(effekte)) besuchen(name, [name]);
}

// KI-Komponente: { modul, trifft?, wachzustand?, umherziehen?, duftFolgen?, handlungen?, wahl? }, siehe ki/jagen.js,
// ki/umherziehen.js, ki/verfolgen.js und ki/handlungen.js
// bekannte: die Fähigkeiten des Wesens (bei einer KI aus einem Zustand null, dann zählt nur, dass es sie gibt)
function pruefeKi(daten, ki, ort, fehler, bekannte = null) {
  if (!istObjekt(ki) || !hat("ki", ki.modul)) return fehler.push(`${ort}: Verhaltensmodul "${ki?.modul}" ist nicht angemeldet`);
  pruefeParameter(daten, { trifft: TRIFFT_ARTEN, wachzustand: WACHZUSTAENDE, umherziehen: "wahrheitswert?", duftFolgen: "wahrheitswert?" }, ki, ort, fehler);
  // das Format vor 0.39.0
  if (ki.faehigkeiten !== undefined) fehler.push(`${ort}: faehigkeiten an der KI gibt es nicht mehr, Fähigkeiten stehen als { handlung: "faehigkeit", name } in handlungen`);
  if (ki.abstandHalten !== undefined) fehler.push(`${ort}: abstandHalten gibt es nicht mehr, dafür { handlung: "abstand_halten", abstand } in handlungen`);
  if (ki.wahl !== undefined && !WAHLREGELN.includes(ki.wahl)) {
    const unterBesten = istObjekt(ki.wahl) && Object.keys(ki.wahl).length === 1 ? ki.wahl.gewichtetUnterBesten : undefined;
    if (!istGanzzahl(unterBesten) || unterBesten < 1) fehler.push(`${ort}: wahl muss "erste", "beste", "gewichtet" oder { gewichtetUnterBesten: n } mit n >= 1 sein`);
  }
  if (ki.handlungen === undefined) return;
  if (!Array.isArray(ki.handlungen)) return fehler.push(`${ort}: handlungen muss eine Liste sein`);
  ki.handlungen.forEach((eintrag, nummer) => {
    const stelle = `${ort}.handlungen[${nummer}]`;
    if (!istObjekt(eintrag)) return fehler.push(`${stelle}: Eintrag muss ein Objekt { handlung, ... } sein`);
    if (!hat("kihandlungen", eintrag.handlung)) return fehler.push(`${stelle}: Handlung "${eintrag.handlung}" ist nicht angemeldet`);
    pruefeParameter(daten, { abstandAb: "ganzzahl?", abstandBis: "ganzzahl?", gewicht: "ganzzahl?", ...holen("kihandlungen", eintrag.handlung).parameter }, eintrag, stelle, fehler);
    if (eintrag.chance !== undefined && !istProzent(eintrag.chance)) fehler.push(`${stelle}: chance muss eine ganze Zahl von 0 bis 100 sein`);
    if (eintrag.handlung === "abstand_halten" && istGanzzahl(eintrag.abstand) && eintrag.abstand < 1) fehler.push(`${stelle}: abstand muss eine ganze Zahl > 0 sein`);
    if (eintrag.handlung === "nutzen" && typeof eintrag.zweck === "string") pruefeZwecke(daten, [eintrag.zweck], stelle, fehler);
    if (eintrag.handlung === "faehigkeit" && typeof eintrag.name === "string") {
      if (!daten.faehigkeiten?.[eintrag.name]) fehler.push(`${stelle}: Fähigkeit "${eintrag.name}" gibt es nicht`);
      else if (bekannte && !bekannte.includes(eintrag.name)) fehler.push(`${stelle}: das Wesen kennt die Fähigkeit "${eintrag.name}" nicht (faehigkeiten)`);
    }
    if (eintrag.wenn !== undefined) {
      if (!Array.isArray(eintrag.wenn)) fehler.push(`${stelle}: wenn muss eine Liste sein`);
      else pruefeBedingungen(daten, eintrag.wenn, `${stelle}.wenn`, fehler);
    }
    if (eintrag.bewertung === undefined) return;
    if (!Array.isArray(eintrag.bewertung)) return fehler.push(`${stelle}: bewertung muss eine Liste { eingabe, kurve } sein`);
    eintrag.bewertung.forEach((bewertung, bewertungsnummer) => {
      const bewertungsort = `${stelle}.bewertung[${bewertungsnummer}]`;
      if (!istObjekt(bewertung)) return fehler.push(`${bewertungsort}: Eintrag muss ein Objekt { eingabe, kurve } sein`);
      if (!hat("kieingaben", bewertung.eingabe)) fehler.push(`${bewertungsort}: Eingabe "${bewertung.eingabe}" ist nicht angemeldet`);
      if (typeof bewertung.kurve === "string") {
        if (!daten.regeln?.ki?.kurven?.[bewertung.kurve]) fehler.push(`${bewertungsort}: Kurve "${bewertung.kurve}" steht nicht in regeln.ki.kurven`);
      } else fehler.push(...promillekurvenfehler(bewertung.kurve, `${bewertungsort}.kurve`));
    });
  });
}

// Ruf in regeln.fraktionen (siehe systeme/fraktionen.js): jeder Grundwert liegt in der Zone seiner Beziehung, damit
// Ruf 0 die Tabelle ergibt
function pruefeRufregeln(daten, regeln, fehler) {
  if (!daten.fraktionen?.[regeln.rufTraeger]) fehler.push(`regeln.fraktionen.rufTraeger: Fraktion "${regeln.rufTraeger}" gibt es nicht`);
  const grundwert = regeln.rufGrundwert ?? {}, schwellen = regeln.rufSchwellen ?? {};
  const alleZahlen = BEZIEHUNGEN.every((name) => istGanzzahl(grundwert[name])) && istGanzzahl(schwellen.feind) && istGanzzahl(schwellen.verbuendet);
  if (!alleZahlen) fehler.push("regeln.fraktionen.rufGrundwert braucht ganze Zahlen für feind, neutral, verbuendet, rufSchwellen für feind und verbuendet");
  else if (!(grundwert.feind <= schwellen.feind && schwellen.feind < grundwert.neutral && grundwert.neutral < schwellen.verbuendet && schwellen.verbuendet <= grundwert.verbuendet)) {
    fehler.push("regeln.fraktionen: jeder rufGrundwert muss in der Zone seiner Beziehung liegen (feind <= Schwelle feind < neutral < Schwelle verbuendet <= verbuendet)");
  }
  for (const feld of ["rufToetungFeind", "rufToetungEigene"]) if (!istGanzzahl(regeln[feld])) fehler.push(`regeln.fraktionen.${feld} muss eine ganze Zahl sein`);
  if (typeof regeln.rufNurMitZeugen !== "boolean") fehler.push("regeln.fraktionen.rufNurMitZeugen muss true oder false sein");
}

// Fraktionen: { text, beziehungen?, rufFest? }, siehe systeme/fraktionen.js
function pruefeFraktionen(daten, sprache, fehler) {
  for (const [name, fraktion] of Object.entries(daten.fraktionen || {})) {
    const ort = `fraktionen.${name}`;
    pruefeText(sprache.texte, fraktion.text, ort, fehler);
    for (const [andere, wert] of Object.entries(fraktion.beziehungen || {})) {
      if (!daten.fraktionen[andere]) fehler.push(`${ort}.beziehungen: Fraktion "${andere}" gibt es nicht`);
      if (!BEZIEHUNGEN.includes(wert)) fehler.push(`${ort}.beziehungen.${andere} muss eines von ${BEZIEHUNGEN.join(", ")} sein`);
    }
    if (fraktion.rufFest !== undefined && typeof fraktion.rufFest !== "boolean") fehler.push(`${ort}.rufFest muss true oder false sein`);
  }
}

// Zustände, siehe systeme/zustaende.js
function pruefeZustand(daten, sprache, name, zustand, fehler) {
  const ort = `zustaende.${name}`;
  if (zustand.abstrakt) return;
  pruefeText(sprache.texte, zustand.text, ort, fehler);
  if (zustand.adjektiv !== undefined) pruefeAdjektiv(sprache.texte, zustand.adjektiv, `${ort}.adjektiv`, fehler);
  if (zustand.dauer !== undefined && !(istGanzzahl(zustand.dauer) && zustand.dauer > 0)) fehler.push(`${ort}: dauer muss eine ganze Zahl > 0 sein`);
  if (zustand.hoechstStapel !== undefined && !(istGanzzahl(zustand.hoechstStapel) && zustand.hoechstStapel > 0)) fehler.push(`${ort}: hoechstStapel muss eine ganze Zahl > 0 sein`);
  if (zustand.fasst !== undefined && !(istGanzzahl(zustand.fasst) && zustand.fasst > 0)) fehler.push(`${ort}: fasst muss eine ganze Zahl > 0 sein`);
  const felder = { stapel: STAPELREGELN, jeTick: "effekt?", beimBeginn: "effekt?", beimEnde: "effekt?", beimAblauf: "effekt?", gebundenAnQuelle: "wahrheitswert?", endetUeberAbstand: "ganzzahl?", einzigeJeQuelle: "wahrheitswert?", hoechstensJeQuelle: "text?", losreissbar: "wahrheitswert?", endetMitWaffe: "wahrheitswert?", endetNachAngriff: "wahrheitswert?", endetNachZug: "wahrheitswert?", endetMit: "zustand?", entlaedtZu: "zustand?", entlaedtBei: "text?", waechst: "wahrheitswert?", handlungsunfaehig: "wahrheitswert?", fraktion: "text?", friede: "wahrheitswert?", bewegung: BEWEGUNGSARTEN };
  pruefeParameter(daten, felder, zustand, ort, fehler);
  if (zustand.beiStapel !== undefined) {
    const schwelle = zustand.beiStapel;
    if (!istObjekt(schwelle) || !(istGanzzahl(schwelle.stapel) && schwelle.stapel > 1) || !daten.effekte?.[schwelle.effekt]) fehler.push(`${ort}.beiStapel: muss { stapel, effekt } mit einer ganzen Zahl > 1 und einem bekannten Effekt sein`);
    if (!zustand.waechst) fehler.push(`${ort}.beiStapel: nur an einem Zustand mit waechst`);
  }
  if (zustand.ki !== undefined) pruefeKi(daten, zustand.ki, `${ort}.ki`, fehler);
  if (zustand.befehl !== undefined) {
    for (const veraenderung of [zustand.befehl].flat()) {
      const veraenderer = veraenderung?.veraenderer;
      if (!hat("befehlsveraenderer", veraenderer)) fehler.push(`${ort}.befehl: Befehlsveränderer "${veraenderer}" ist nicht angemeldet`);
      else pruefeParameter(daten, holen("befehlsveraenderer", veraenderer).parameter || {}, veraenderung, `${ort}.befehl`, fehler);
    }
  }
  if (typeof zustand.verlauf === "string") {
    if (!(zustand.verlauf in VERLAEUFE)) fehler.push(`${ort}: verlauf muss eines von ${Object.keys(VERLAEUFE).join(", ")} oder eine Kurve sein`);
  } else if (zustand.verlauf !== undefined) {
    fehler.push(...kurvenfehler(zustand.verlauf, `${ort}.verlauf`));
  }
  if (zustand.tags !== undefined && !(Array.isArray(zustand.tags) && zustand.tags.every((tag) => typeof tag === "string"))) fehler.push(`${ort}: tags muss eine Liste von Texten sein`);
  if (zustand.modifikatoren !== undefined) pruefeModifikatoren(daten, zustand.modifikatoren, `${ort}.modifikatoren`, fehler);
  if (zustand.auren !== undefined) pruefeAuren(daten, zustand.auren, ort, fehler);
  if (zustand.ausloeser !== undefined) pruefeAusloeser(daten, zustand.ausloeser, ort, fehler);
  if (zustand.ersatz !== undefined) pruefeErsatz(daten, zustand.ersatz, ort, fehler);
  if (zustand.unterhalt !== undefined) pruefeVorratsmengen(zustand.unterhalt, `${ort}: unterhalt`, fehler);
  if (zustand.faehigkeiten !== undefined) pruefeFaehigkeitsliste(daten, zustand.faehigkeiten, ort, fehler);
}

// Glossar (daten/glossar.js): je Begriff ein Gebiet und ein Text, dazu <text>.erklaerung und glossargebiet.<gebiet>;
// quellen (freiwillig) sind Schlüssel aus sprache/literatur.json, ob es sie gibt, prüfen Kompendium und Test des Glossars
function pruefeGlossar(daten, sprache, fehler) {
  if (daten.glossar === undefined) return;
  if (!istObjekt(daten.glossar)) return fehler.push("glossar: muss ein Objekt sein");
  for (const [name, eintrag] of Object.entries(daten.glossar)) {
    const ort = `glossar.${name}`;
    if (!istObjekt(eintrag)) { fehler.push(`${ort}: muss ein Objekt sein`); continue; }
    const fremd = Object.keys(eintrag).filter((feld) => !["gebiet", "text", "quellen"].includes(feld));
    if (fremd.length) fehler.push(`${ort}: unbekannte Felder ${fremd.join(", ")}`);
    pruefeText(sprache.texte, eintrag.text, ort, fehler);
    if (typeof eintrag.text === "string") pruefeText(sprache.texte, `${eintrag.text}.erklaerung`, `${ort}.erklaerung`, fehler);
    if (typeof eintrag.gebiet !== "string") fehler.push(`${ort}: gebiet fehlt`);
    else pruefeText(sprache.texte, `glossargebiet.${eintrag.gebiet}`, `${ort}.gebiet`, fehler);
    const { quellen } = eintrag;
    if (quellen !== undefined && (!Array.isArray(quellen) || !quellen.length || !quellen.every((quelle) => typeof quelle === "string") || new Set(quellen).size !== quellen.length)) {
      fehler.push(`${ort}: quellen muss eine Liste verschiedener Schlüssel sein`);
    }
  }
}

// Bierstile (daten/bierstile.js, siehe docs/Texte.md, Bierstile): Familie mit Text, Gärung, vier Kennzahlen als
// ganzzahlige Spanne [unten, oben] mit unten < oben, dazu ein Eintrag gleichen Namens im Gebiet bierstile des Glossars
export const GAERUNGEN = ["obergaerig", "untergaerig", "spontan", "gemischt"];
export const KENNZAHLEN_DER_BIERSTILE = ["stammwuerze", "bittere", "farbe", "alkohol"];

function pruefeBierstile(daten, sprache, fehler) {
  if (daten.bierstile === undefined) return;
  if (!istObjekt(daten.bierstile)) return fehler.push("bierstile: muss ein Objekt sein");
  for (const [name, stil] of Object.entries(daten.bierstile)) {
    const ort = `bierstile.${name}`;
    if (!istObjekt(stil)) { fehler.push(`${ort}: muss ein Objekt sein`); continue; }
    const fremd = Object.keys(stil).filter((feld) => !["familie", "gaerung", ...KENNZAHLEN_DER_BIERSTILE].includes(feld));
    if (fremd.length) fehler.push(`${ort}: unbekannte Felder ${fremd.join(", ")}`);
    if (typeof stil.familie !== "string") fehler.push(`${ort}: familie fehlt`);
    else pruefeText(sprache.texte, `bierfamilie.${stil.familie}`, `${ort}.familie`, fehler);
    if (!GAERUNGEN.includes(stil.gaerung)) fehler.push(`${ort}: gaerung muss eine von ${GAERUNGEN.join(", ")} sein`);
    for (const kennzahl of KENNZAHLEN_DER_BIERSTILE) {
      const spanne = stil[kennzahl];
      const gueltig = Array.isArray(spanne) && spanne.length === 2 && spanne.every((wert) => istGanzzahl(wert) && wert >= 0) && spanne[0] < spanne[1];
      if (!gueltig) fehler.push(`${ort}: ${kennzahl} muss eine Spanne [unten, oben] aus ganzen Zahlen ab 0 mit unten < oben sein`);
    }
    if (daten.glossar?.[name]?.gebiet !== "bierstile") fehler.push(`${ort}: braucht einen Eintrag ${name} im Gebiet bierstile des Glossars`);
  }
}

// Brauen, siehe systeme/sud.js und systeme/brauen.js: Regeln, Kulturen, Zielgebiete, Zutaten, Gefäße, Kessel und die
// Kulturen der Wesen
const ZUTATARTEN = ["grundstoff", "gewuerz"];
function pruefeAromen(aromen, aromaachsen, ort, fehler, nurProzent = true) {
  if (aromen === undefined) return;
  if (!istObjekt(aromen)) return fehler.push(`${ort}: aromen muss ein Objekt { achse: anteil } sein`);
  for (const [achse, anteil] of Object.entries(aromen)) {
    if (!aromaachsen.includes(achse)) fehler.push(`${ort}.aromen: Aromaachse "${achse}" gibt es nicht in regeln.brauen.achsen`);
    else if (nurProzent ? !istProzent(anteil) : !istGanzzahl(anteil)) fehler.push(`${ort}.aromen.${achse} muss eine ganze Zahl${nurProzent ? " von 0 bis 100" : ""} sein`);
  }
}

function pruefeBrauregeln(daten, regeln, achsen, aromaachsen, fehler) {
  for (const kennzahl of KENNZAHLEN) if (!achsen.includes(kennzahl)) fehler.push(`regeln.brauen.achsen: Kennzahl ${kennzahl} fehlt`);
  for (const [achse, beschreibung] of Object.entries(regeln.achsen)) {
    const gueltig = istObjekt(beschreibung) && istGanzzahl(beschreibung.hoechstens) && beschreibung.hoechstens > 0 && istGanzzahl(beschreibung.stufe) && beschreibung.stufe > 0 && istZahlAbNull(beschreibung.unschaerfe);
    if (!gueltig) fehler.push(`regeln.brauen.achsen.${achse} muss { hoechstens > 0, stufe > 0, unschaerfe >= 0 } sein`);
  }
  for (const [name, gewuerz] of Object.entries(istObjekt(regeln.gewuerz) ? regeln.gewuerz : {})) {
    if (!istObjekt(gewuerz) || !istZahlAbNull(gewuerz.bitter) || !istZahlAbNull(gewuerz.aroma)) fehler.push(`regeln.brauen.gewuerz.${name} muss { bitter, aroma } in Prozent sein`);
  }
  if (!regeln.gewuerz?.[regeln.verfahren?.gewuerz]) fehler.push("regeln.brauen.verfahren muss eine Gewürzgabe aus regeln.brauen nennen");
  if (!istProzent(regeln.rezeptUnschaerfe)) fehler.push("regeln.brauen.rezeptUnschaerfe muss eine ganze Zahl von 0 bis 100 sein");
  if (!istGanzzahl(regeln.stueckeJePortion) || regeln.stueckeJePortion < 1) fehler.push("regeln.brauen.stueckeJePortion muss eine ganze Zahl >= 1 sein");
  for (const feld of ["alkoholJeStammwuerze", "suesseJeRestzucker", "budgetProzent", "pegelProzent", "gewichtJePortion"]) {
    if (!istZahlAbNull(regeln[feld])) fehler.push(`regeln.brauen.${feld} muss eine ganze Zahl >= 0 sein`);
  }
  for (const feld of ["verderben", "gueteAmRand", "gueteFrei"]) if (!istProzent(regeln[feld])) fehler.push(`regeln.brauen.${feld} muss eine ganze Zahl von 0 bis 100 sein`);
  if (!istGanzzahl(regeln.gueteStufe) || regeln.gueteStufe < 1) fehler.push("regeln.brauen.gueteStufe muss eine ganze Zahl >= 1 sein");
  const getraenkPruefen = (typ, ort) => { if (!daten.gegenstaende[typ]?.trinkbar) fehler.push(`${ort}: "${typ}" muss ein trinkbarer Gegenstand sein`); };
  getraenkPruefen(regeln.getraenk, "regeln.brauen.getraenk");
  const verdorben = regeln.verdorben;
  if (!istObjekt(verdorben)) fehler.push("regeln.brauen.verdorben muss { getraenk, achse, plus, guete } sein");
  else {
    getraenkPruefen(verdorben.getraenk, "regeln.brauen.verdorben.getraenk");
    if (!achsen.includes(verdorben.achse)) fehler.push(`regeln.brauen.verdorben.achse: Achse "${verdorben.achse}" gibt es nicht`);
    if (!istZahlAbNull(verdorben.plus) || !istProzent(verdorben.guete)) fehler.push("regeln.brauen.verdorben: plus >= 0 und guete von 0 bis 100");
  }
  pruefeReifen(daten, regeln, achsen, aromaachsen, fehler);
  for (const [achse, wirkung] of Object.entries(istObjekt(regeln.wirkungen) ? regeln.wirkungen : {})) {
    if (!aromaachsen.includes(achse)) fehler.push(`regeln.brauen.wirkungen: Aromaachse "${achse}" gibt es nicht`);
    const ueberZeit = istObjekt(wirkung) && daten.zustaende?.[wirkung.zustand] && istZahlAbNull(wirkung.prozent);
    if (typeof wirkung !== "string" && !ueberZeit) fehler.push(`regeln.brauen.wirkungen.${achse} muss ein Wertname oder { zustand, prozent } mit einem Zustand der Daten sein`);
  }
  if (typeof regeln.wirkungOhneAroma !== "string") fehler.push("regeln.brauen.wirkungOhneAroma muss ein Wertname sein");
  const zusatz = regeln.zusatz;
  const stufenGueltig = Array.isArray(zusatz?.stufen) && zusatz.stufen.length > 0 && zusatz.stufen.every((schwelle, stelle) => istGanzzahl(schwelle) && schwelle > (stelle ? zusatz.stufen[stelle - 1] : 0));
  if (!istObjekt(zusatz) || !stufenGueltig || !istZahlAbNull(zusatz.hoechstens)) fehler.push("regeln.brauen.zusatz muss { stufen: aufsteigende ganze Zahlen > 0, hoechstens >= 0 } sein");
}

// Zusatz einer Zutat (systeme/sud.js zusatzGehalte): { zustand, gehalt > 0 }, ein Zustand der Daten mit fester Dauer
function pruefeZusatz(daten, zusatz, ort, fehler) {
  if (!istObjekt(zusatz) || !istGanzzahl(zusatz.gehalt) || zusatz.gehalt < 1) return fehler.push(`${ort}: zusatz muss { zustand, gehalt > 0 } sein`);
  const zustand = daten.zustaende?.[zusatz.zustand];
  if (!zustand || zustand.abstrakt) fehler.push(`${ort}.zusatz: Zustand "${zusatz.zustand}" gibt es nicht`);
  else if (!istGanzzahl(zustand.dauer) || zustand.dauer < 1) fehler.push(`${ort}.zusatz: Zustand "${zusatz.zustand}" braucht eine Dauer`);
}

// Stufen, Reifen, schwacher Wurf, Verderber, Essig und spontane Gärung (src/systeme/reifen.js, src/systeme/flora.js)
function pruefeReifen(daten, regeln, achsen, aromaachsen, fehler) {
  const stufen = Array.isArray(regeln.stufen) ? regeln.stufen : [];
  if (!stufen.length) fehler.push("regeln.brauen.stufen muss mindestens eine Stufe nennen");
  const namen = new Set();
  for (const [stelle, stufe] of stufen.entries()) {
    const ort = `regeln.brauen.stufen[${stelle}]`;
    if (!istObjekt(stufe) || typeof stufe.name !== "string" || !istZahlAbNull(stufe.wirkung)) { fehler.push(`${ort} muss { name, wirkung, abStammwuerze?, saeure?, adjektiv? } sein`); continue; }
    if (namen.has(stufe.name)) fehler.push(`${ort}: Stufe "${stufe.name}" steht zweimal da`);
    namen.add(stufe.name);
    for (const feld of ["abStammwuerze", "saeure"]) if (stufe[feld] !== undefined && !istZahlAbNull(stufe[feld])) fehler.push(`${ort}.${feld} muss eine ganze Zahl >= 0 sein`);
  }
  if (stufen[0]?.abStammwuerze !== undefined) fehler.push("regeln.brauen.stufen: die erste Stufe gilt für jeden Sud, ohne abStammwuerze");
  if (regeln.verdorben && !namen.has(regeln.verdorben.stufe)) fehler.push(`regeln.brauen.verdorben.stufe: Stufe "${regeln.verdorben.stufe}" gibt es nicht`);
  const essig = daten.gegenstaende[regeln.essig];
  if (!essig?.zutat || !essig.stapelbar) fehler.push(`regeln.brauen.essig: "${regeln.essig}" muss eine stapelbare Zutat sein`);
  const reifen = regeln.reifen;
  if (!istObjekt(reifen) || !(istGanzzahl(reifen.grund) && reifen.grund > 0) || !istZahlAbNull(reifen.guete) || !(istGanzzahl(reifen.hoechstens) && reifen.hoechstens >= 100) || !istObjekt(reifen.gewichte)) {
    fehler.push("regeln.brauen.reifen muss { grund > 0, gewichte, guete, hoechstens >= 100 } sein");
  } else {
    for (const [achse, gewicht] of Object.entries(reifen.gewichte)) {
      if (!achsen.includes(achse)) fehler.push(`regeln.brauen.reifen.gewichte: Achse "${achse}" gibt es nicht`);
      if (!istZahlAbNull(gewicht)) fehler.push(`regeln.brauen.reifen.gewichte.${achse} muss eine ganze Zahl >= 0 sein`);
    }
  }
  if (!istObjekt(regeln.schwach) || !istProzent(regeln.schwach.chance) || !istZahlAbNull(regeln.schwach.plus)) fehler.push("regeln.brauen.schwach muss { chance (0 bis 100), plus >= 0 } sein");
  const verderber = regeln.verderber;
  if (!istObjekt(verderber) || !istProzent(verderber.chance)) fehler.push("regeln.brauen.verderber muss { chance (0 bis 100), wesen } sein");
  else if (verderber.wesen !== null && (!daten.wesen?.[verderber.wesen] || daten.wesen[verderber.wesen].abstrakt)) fehler.push(`regeln.brauen.verderber.wesen: Wesen "${verderber.wesen}" gibt es nicht`);
  const spontan = regeln.spontan;
  const istSpanne = (spanne, oben) => Array.isArray(spanne) && spanne.length === 2 && spanne.every((wert) => istGanzzahl(wert) && wert >= 0 && wert <= oben) && spanne[0] <= spanne[1];
  if (!istObjekt(spontan) || !istZahlAbNull(spontan.unschaerfe)) return fehler.push("regeln.brauen.spontan muss { vergaerung, vertraegt, verderben, aromen, unschaerfe } sein");
  if (!istSpanne(spontan.vergaerung, 100)) fehler.push("regeln.brauen.spontan.vergaerung muss [unten, oben] von 0 bis 100 sein");
  for (const feld of ["vertraegt", "verderben"]) if (!istSpanne(spontan[feld], Infinity)) fehler.push(`regeln.brauen.spontan.${feld} muss [unten, oben] mit 0 <= unten <= oben sein`);
  for (const [achse, spanne] of Object.entries(istObjekt(spontan.aromen) ? spontan.aromen : {})) {
    if (!aromaachsen.includes(achse)) fehler.push(`regeln.brauen.spontan.aromen: Aromaachse "${achse}" gibt es nicht`);
    else if (!istSpanne(spanne, regeln.achsen[achse].hoechstens)) fehler.push(`regeln.brauen.spontan.aromen.${achse} muss [unten, oben] innerhalb der Achse sein`);
  }
}

// Kessel am Gelände oder am Gegenstand (systeme/brauen.js): { portionen > 0, verderben?, unschaerfe?, stueckeJePortion? }
function pruefeKessel(kessel, ort, fehler) {
  if (kessel === undefined) return;
  const gueltig = istObjekt(kessel) && istGanzzahl(kessel.portionen) && kessel.portionen > 0
    && (kessel.verderben === undefined || istGanzzahl(kessel.verderben)) && (kessel.unschaerfe === undefined || istZahlAbNull(kessel.unschaerfe))
    && (kessel.stueckeJePortion === undefined || (istGanzzahl(kessel.stueckeJePortion) && kessel.stueckeJePortion > 0));
  if (!gueltig) fehler.push(`${ort}: kessel muss { portionen > 0, verderben?, unschaerfe?, stueckeJePortion? > 0 } sein`);
}

// Gefundenes Rezept: { text, zielgebiet, portionen, zutaten: [{ typ, menge }], verfahren, kultur, kniff?, ep }, eines
// des Absuds mit richtung und pol statt zielgebiet, verfahren, kultur und schule (pruefeAbsudRezept)
function pruefeRezept(daten, regeln, sprache, name, rezept, fehler) {
  const ort = `rezepte.${name}`;
  pruefeText(sprache.texte, rezept.text, ort, fehler);
  if (!istGanzzahl(rezept.portionen) || rezept.portionen < 1) fehler.push(`${ort}: portionen muss eine ganze Zahl >= 1 sein`);
  const zutaten = Array.isArray(rezept.zutaten) ? rezept.zutaten : [];
  if (!zutaten.length) fehler.push(`${ort}: zutaten muss mindestens eine Zutat nennen`);
  const typen = new Set();
  for (const zutat of zutaten) {
    if (!daten.gegenstaende[zutat?.typ]?.zutat) fehler.push(`${ort}.zutaten: "${zutat?.typ}" ist keine Zutat`);
    if (!istGanzzahl(zutat?.menge) || zutat.menge < 1) fehler.push(`${ort}.zutaten.${zutat?.typ}: menge muss eine ganze Zahl >= 1 sein`);
    if (typen.has(zutat?.typ)) fehler.push(`${ort}.zutaten: "${zutat.typ}" steht zweimal da`);
    typen.add(zutat?.typ);
  }
  if (!istZahlAbNull(rezept.ep)) fehler.push(`${ort}: ep muss eine ganze Zahl >= 0 sein`);
  if (rezept.richtung !== undefined) return pruefeAbsudRezept(daten, rezept, ort, fehler);
  if (!daten.zielgebiete?.[rezept.zielgebiet]) fehler.push(`${ort}: Zielgebiet "${rezept.zielgebiet}" gibt es nicht`);
  else {
    // ein Zielgebiet nur für andere Rezepte erreicht dieses nie
    const nurFuer = daten.zielgebiete[rezept.zielgebiet].bedingungen?.rezept;
    if (Array.isArray(nurFuer) && !nurFuer.includes(name)) fehler.push(`${ort}: Zielgebiet "${rezept.zielgebiet}" ist nur nach ${nurFuer.join(", ")} erreichbar`);
  }
  if (!daten.kulturen?.[rezept.kultur] && rezept.kultur !== "spontan") fehler.push(`${ort}: Kultur "${rezept.kultur}" gibt es nicht`);
  if (rezept.schule !== undefined && !daten.brauschulen?.[rezept.schule]) fehler.push(`${ort}: Brauschule "${rezept.schule}" gibt es nicht`);
  if (!istGanzzahl(rezept.portionen) || rezept.portionen < 1) fehler.push(`${ort}: portionen muss eine ganze Zahl >= 1 sein`);
  if (!regeln.gewuerz?.[rezept.verfahren?.gewuerz]) fehler.push(`${ort}: verfahren muss eine Gewürzgabe aus regeln.brauen nennen`);
  const kniff = rezept.kniff;
  if (kniff !== undefined) {
    const felder = istObjekt(kniff) ? Object.keys(kniff) : [];
    if (!istObjekt(kniff) || felder.some((feld) => !["bonus", "effekt"].includes(feld)) || (kniff.bonus !== undefined && !istZahlAbNull(kniff.bonus))) fehler.push(`${ort}: kniff muss { bonus?, effekt? } sein`);
    else if (kniff.effekt !== undefined) pruefeEffektVerweis(daten, kniff.effekt, `${ort}.kniff`, fehler);
  }
}

// Rezept des Absuds (systeme/rezepte.js): { richtung, pol, kniff?: { absicht?, misslingen?, grad?, effekt? } } und
// die gemeinsamen Felder; seine Zutaten müssen zu seiner Richtung führen (systeme/absud.js absudRechnen)
function pruefeAbsudRezept(daten, rezept, ort, fehler) {
  for (const feld of ["zielgebiet", "verfahren", "kultur", "schule"]) if (rezept[feld] !== undefined) fehler.push(`${ort}: ein Rezept des Absuds nennt kein ${feld}`);
  if (!daten.absudrichtungen?.[rezept.richtung]) fehler.push(`${ort}: Richtung "${rezept.richtung}" gibt es nicht`);
  if (!POLE.includes(rezept.pol)) fehler.push(`${ort}: pol muss ${POLE.join(" oder ")} sein`);
  const kniff = rezept.kniff;
  if (kniff !== undefined) {
    const felder = istObjekt(kniff) ? Object.keys(kniff) : [];
    const gueltig = istObjekt(kniff) && felder.every((feld) => ["absicht", "misslingen", "grad", "effekt"].includes(feld))
      && ["absicht", "misslingen"].every((feld) => kniff[feld] === undefined || istGanzzahl(kniff[feld])) && (kniff.grad === undefined || istZahlAbNull(kniff.grad));
    if (!gueltig) fehler.push(`${ort}: kniff muss { absicht?, misslingen?, grad? >= 0, effekt? } mit ganzen Zahlen sein`);
    else if (kniff.effekt !== undefined) pruefeEffektVerweis(daten, kniff.effekt, `${ort}.kniff`, fehler);
  }
  // die führende Richtung der Zutaten, bei Gleichstand die erste der Daten
  const summen = {};
  for (const { typ, menge } of Array.isArray(rezept.zutaten) ? rezept.zutaten : []) {
    for (const [richtung, punkte] of Object.entries(daten.gegenstaende[typ]?.zutat?.richtungen ?? {})) summen[richtung] = (summen[richtung] ?? 0) + punkte * (menge ?? 0);
  }
  let fuehrend = null;
  for (const richtung of Object.keys(daten.absudrichtungen ?? {})) if (summen[richtung] > 0 && (fuehrend === null || summen[richtung] > summen[fuehrend])) fuehrend = richtung;
  if (daten.absudrichtungen?.[rezept.richtung] && fuehrend !== rezept.richtung) fehler.push(`${ort}: die Zutaten führen ${fuehrend ? `zur Richtung "${fuehrend}"` : "zu keiner Richtung"}, nicht zu "${rezept.richtung}"`);
}

// Bedingungen eines Zielgebiets (systeme/sud.js bedingungenVerfehlt): { schule?, kultur?, gaerungsart?, nurZutaten?,
// rezept? }, je eine nicht leere Liste von Namen, die es gibt (Kultur auch "spontan"; nurZutaten nennt Tags; rezept
// gefundene Rezepte)
const BEDINGUNGSARTEN = ["schule", "kultur", "gaerungsart", "nurZutaten", "rezept"];
function pruefeBedingungenDesZielgebiets(daten, regeln, bedingungen, ort, fehler) {
  if (!istObjekt(bedingungen)) return fehler.push(`${ort} muss { ${BEDINGUNGSARTEN.join("?, ")}? } sein`);
  const gibt = {
    schule: (name) => Boolean(daten.brauschulen?.[name]),
    kultur: (name) => name === "spontan" || Boolean(daten.kulturen?.[name]),
    gaerungsart: (name) => (regeln.gaerungsarten ?? []).includes(name),
    nurZutaten: () => true,
    rezept: (name) => Boolean(daten.rezepte?.[name]) && daten.rezepte[name].richtung === undefined,
  };
  for (const [art, liste] of Object.entries(bedingungen)) {
    if (!BEDINGUNGSARTEN.includes(art)) { fehler.push(`${ort}: Bedingung "${art}" gibt es nicht`); continue; }
    if (!istTextliste(liste) || !liste.length) { fehler.push(`${ort}.${art} muss eine nicht leere Liste von Namen sein`); continue; }
    for (const name of liste) if (!gibt[art](name)) fehler.push(`${ort}.${art}: "${name}" gibt es nicht`);
  }
}

// Prüfer eines Modifikators auf die Wirkung an Kultur, Zutat oder Merkmal (systeme/brauen.js): Ziel brauen.wirkung
// oder brauen.wirkung.<name> mit einem Namen aus wirkungsnamenVon, eine der arten, ganzer Betrag, ohne tag und wenn;
// gibt einen Fehlertext oder null
function wirkungsmodifikatorPrueferFuer(daten) {
  const ziele = [WIRKUNG_BRAUEN, ...wirkungsnamenVon(daten).map((name) => `${WIRKUNG_BRAUEN}.${name}`)];
  return (modifikator, arten = MODIFIKATORARTEN) => {
    if (!istObjekt(modifikator)) return "muss ein Modifikator { ziel, art, betrag } sein";
    if (!ziele.includes(modifikator.ziel)) return `ziel muss eines von ${ziele.join(", ")} sein`;
    if (!arten.includes(modifikator.art) || !istGanzzahl(modifikator.betrag)) return `braucht art (${arten.join(", ")}) und betrag als ganze Zahl`;
    if (modifikator.tag !== undefined || modifikator.wenn !== undefined) return "tag und wenn gibt es hier nicht";
    return null;
  };
}

// Arten der Modifikatoren an Zutaten: nur die, die sich verdünnen lassen (systeme/sud.js zutatenModifikatoren)
const ZUTATMODIFIKATORARTEN = ["plus", "prozent"];

function pruefeWirkungsmodifikatoren(liste, pruefer, ort, fehler, arten) {
  if (!Array.isArray(liste)) return fehler.push(`${ort}: muss eine Liste sein`);
  liste.forEach((modifikator, nummer) => {
    const grund = pruefer(modifikator, arten);
    if (grund) fehler.push(`${ort}[${nummer}]: ${grund}`);
  });
}

function pruefeBrauen(daten, sprache, fehler) {
  const regeln = daten.regeln?.brauen;
  if (!istObjekt(regeln) || !istObjekt(regeln.achsen)) return fehler.push("regeln.brauen.achsen fehlt");
  const achsen = Object.keys(regeln.achsen);
  const aromaachsen = achsen.filter((achse) => !KENNZAHLEN.includes(achse));
  pruefeBrauregeln(daten, regeln, achsen, aromaachsen, fehler);
  const wirkungsmodifikatorPruefen = wirkungsmodifikatorPrueferFuer(daten);
  for (const [name, kultur] of Object.entries(daten.kulturen ?? {})) {
    const ort = `kulturen.${name}`;
    pruefeText(sprache.texte, kultur.text, ort, fehler);
    pruefeNomen(sprache, kultur.text, fehler);
    if (name.includes(FORMTRENNER)) fehler.push(`${ort}: "${FORMTRENNER}" trennt im Schlüssel einer Form die Merkmale`);
    if (!istProzent(kultur.vergaerung) || !istZahlAbNull(kultur.vertraegt)) fehler.push(`${ort}: vergaerung (0 bis 100) und vertraegt (>= 0) müssen ganze Zahlen sein`);
    if (kultur.verderben !== undefined && !istGanzzahl(kultur.verderben)) fehler.push(`${ort}: verderben muss eine ganze Zahl sein`);
    if (name === "spontan") fehler.push(`${ort}: der Name "spontan" steht für die wilde Flora der Ebene`);
    if (kultur.verderber !== undefined && (!daten.wesen?.[kultur.verderber] || daten.wesen[kultur.verderber].abstrakt)) fehler.push(`${ort}: Verderber "${kultur.verderber}" gibt es nicht`);
    if (kultur.gaerungsart !== undefined && !(regeln.gaerungsarten ?? []).includes(kultur.gaerungsart)) fehler.push(`${ort}: gaerungsart muss eine aus regeln.brauen.gaerungsarten sein`);
    pruefeAromen(kultur.aromen, aromaachsen, ort, fehler, false);
    if (kultur.modifikatoren !== undefined) pruefeWirkungsmodifikatoren(kultur.modifikatoren, wirkungsmodifikatorPruefen, `${ort}.modifikatoren`, fehler);
  }
  for (const [name, zielgebiet] of Object.entries(daten.zielgebiete ?? {})) {
    const ort = `zielgebiete.${name}`;
    pruefeText(sprache.texte, zielgebiet.text, ort, fehler);
    pruefeNomen(sprache, zielgebiet.text, fehler);
    if (typeof zielgebiet.familie !== "string") fehler.push(`${ort}: familie fehlt`);
    if (!istObjekt(zielgebiet.spannen) || !Object.keys(zielgebiet.spannen).length) { fehler.push(`${ort}: spannen muss mindestens eine Achse nennen`); continue; }
    for (const [achse, spanne] of Object.entries(zielgebiet.spannen)) {
      const hoechstens = regeln.achsen[achse]?.hoechstens;
      if (hoechstens === undefined) { fehler.push(`${ort}.spannen: Achse "${achse}" gibt es nicht`); continue; }
      const gueltig = Array.isArray(spanne) && spanne.length === 2 && spanne.every((wert) => istGanzzahl(wert) && wert >= 0 && wert <= hoechstens) && spanne[0] <= spanne[1];
      if (!gueltig) fehler.push(`${ort}.spannen.${achse} muss [unten, oben] mit 0 <= unten <= oben <= ${hoechstens} sein`);
    }
    if (zielgebiet.bonus !== undefined && !istZahlAbNull(zielgebiet.bonus)) fehler.push(`${ort}: bonus muss eine ganze Zahl >= 0 sein`);
    if (zielgebiet.effekt !== undefined) pruefeEffektVerweis(daten, zielgebiet.effekt, ort, fehler);
    if (zielgebiet.bedingungen !== undefined) pruefeBedingungenDesZielgebiets(daten, regeln, zielgebiet.bedingungen, `${ort}.bedingungen`, fehler);
  }
  for (const [name, gegenstand] of Object.entries(daten.gegenstaende)) {
    const ort = `gegenstaende.${name}`;
    if (gegenstand.gefaess !== undefined && gegenstand.gefaess !== true) fehler.push(`${ort}: gefaess muss true sein`);
    if (gegenstand.kultur !== undefined && !daten.kulturen?.[gegenstand.kultur]) fehler.push(`${ort}: Kultur "${gegenstand.kultur}" gibt es nicht`);
    const zutat = gegenstand.zutat;
    if (zutat === undefined) continue;
    if (!istObjekt(zutat) || !ZUTATARTEN.includes(zutat.art)) { fehler.push(`${ort}: zutat muss { art: ${ZUTATARTEN.join(" | ")}, ... } sein`); continue; }
    for (const feld of ["extrakt", "vermaelzt", "farbe", "bitter"]) if (zutat[feld] !== undefined && !istZahlAbNull(zutat[feld])) fehler.push(`${ort}.zutat.${feld} muss eine ganze Zahl >= 0 sein`);
    pruefeAromen(zutat.aromen, aromaachsen, `${ort}.zutat`, fehler);
    if (zutat.modifikatoren !== undefined) pruefeWirkungsmodifikatoren(zutat.modifikatoren, wirkungsmodifikatorPruefen, `${ort}.zutat.modifikatoren`, fehler, ZUTATMODIFIKATORARTEN);
    if (zutat.zusatz !== undefined) pruefeZusatz(daten, zutat.zusatz, `${ort}.zutat`, fehler);
  }
  for (const [name, rezept] of Object.entries(daten.rezepte ?? {})) pruefeRezept(daten, regeln, sprache, name, rezept, fehler);
  for (const [name, gelaende] of Object.entries(daten.gelaende)) {
    pruefeKessel(gelaende.kessel, `gelaende.${name}`, fehler);
  }
  for (const [name, gegenstand] of Object.entries(daten.gegenstaende)) pruefeKessel(gegenstand.kessel, `gegenstaende.${name}`, fehler);
  // Merkmale der Formen (systeme/kulturen.js): Zustände mit kulturmerkmal, die Änderungsarten aus dem Register
  for (const [name, zustand] of Object.entries(daten.zustaende ?? {})) {
    if (zustand.kulturmerkmal === undefined) continue;
    const ort = `zustaende.${name}.kulturmerkmal`;
    if (name.includes(FORMTRENNER)) fehler.push(`zustaende.${name}: "${FORMTRENNER}" trennt im Schlüssel einer Form die Merkmale`);
    if (!Array.isArray(zustand.kulturmerkmal) || !zustand.kulturmerkmal.length) { fehler.push(`${ort} muss eine Liste von Änderungen { art, ... } sein`); continue; }
    for (const aenderung of zustand.kulturmerkmal) {
      if (!hat("kulturaenderungen", aenderung?.art)) { fehler.push(`${ort}: Änderungsart "${aenderung?.art}" ist nicht angemeldet`); continue; }
      const grund = holen("kulturaenderungen", aenderung.art).pruefen(aenderung, { aromaachsen, wirkungsmodifikatorPruefen });
      if (grund) fehler.push(`${ort}.${aenderung.art}: ${grund}`);
    }
  }
  const veredelung = regeln.veredelung;
  if (!istObjekt(veredelung) || !istGanzzahl(veredelung.portionenJeGrad) || veredelung.portionenJeGrad < 1 || !["wirkung", "verderben", "hoechstMerkmale"].every((feld) => istZahlAbNull(veredelung[feld]))) {
    fehler.push("regeln.brauen.veredelung muss { portionenJeGrad >= 1, wirkung, verderben, hoechstMerkmale (ganze Zahlen >= 0) } sein");
  }
  const handschrift = regeln.handschrift;
  if (!istObjekt(handschrift) || !Array.isArray(handschrift.boni) || !handschrift.boni.length || handschrift.boni.some((bonus) => !istGanzzahl(bonus) || bonus < 1) || !istGanzzahl(handschrift.gehalt) || handschrift.gehalt < 1 || !Array.isArray(handschrift.zustaende)) {
    fehler.push("regeln.brauen.handschrift muss { boni (nicht leere Liste ganzer Zahlen ab 1), gehalt (ganze Zahl ab 1), zustaende (Liste) } sein");
  } else pruefeZusatzzustaende(daten, handschrift.zustaende, "regeln.brauen.handschrift", fehler);
  if (!istObjekt(regeln.rohstoffarten) || Object.values(regeln.rohstoffarten).some((tags) => !istTextliste(tags) || !tags.length)) {
    fehler.push("regeln.brauen.rohstoffarten muss { <art>: [tag] } mit nicht leeren Listen sein");
  }
  if (!istTextliste(regeln.gaerungsarten) || !regeln.gaerungsarten.includes("spontan")) fehler.push("regeln.brauen.gaerungsarten muss eine Liste von Namen mit \"spontan\" sein");
  for (const [name, schule] of Object.entries(daten.brauschulen ?? {})) {
    const ort = `brauschulen.${name}`;
    pruefeText(sprache.texte, schule.text, ort, fehler);
    pruefeAromen(schule.aromen, aromaachsen, ort, fehler, false);
    if (schule.modifikatoren !== undefined) pruefeModifikatoren(daten, schule.modifikatoren, `${ort}.modifikatoren`, fehler);
    if (schule.gaerungsarten !== undefined && (!istTextliste(schule.gaerungsarten) || !schule.gaerungsarten.length || schule.gaerungsarten.some((art) => !(regeln.gaerungsarten ?? []).includes(art)))) fehler.push(`${ort}: gaerungsarten muss eine nicht leere Liste aus regeln.brauen.gaerungsarten sein`);
    if (schule.nurZutaten !== undefined && (!istTextliste(schule.nurZutaten) || !schule.nurZutaten.length)) fehler.push(`${ort}: nurZutaten muss eine nicht leere Liste von Tags sein`);
    pruefeAusreisser(daten, sprache, schule, ort, fehler);
  }
  if (regeln.rest !== undefined && regeln.rest !== null && !daten.gegenstaende[regeln.rest]) fehler.push(`regeln.brauen.rest: Gegenstand "${regeln.rest}" gibt es nicht`);
  for (const [name, wesen] of Object.entries(daten.wesen)) {
    if (wesen.kultur !== undefined && !daten.kulturen?.[wesen.kultur]) fehler.push(`wesen.${name}: Kultur "${wesen.kultur}" gibt es nicht`);
    if (wesen.brauschulen !== undefined && (!istTextliste(wesen.brauschulen) || wesen.brauschulen.some((schule) => !daten.brauschulen?.[schule]))) fehler.push(`wesen.${name}: brauschulen muss eine Liste von Brauschulen sein`);
    if (wesen.kulturen === undefined) continue;
    if (!istTextliste(wesen.kulturen)) fehler.push(`wesen.${name}: kulturen muss eine Liste von Kulturen sein`);
    else for (const kultur of wesen.kulturen) if (!daten.kulturen?.[kultur]) fehler.push(`wesen.${name}.kulturen: Kultur "${kultur}" gibt es nicht`);
  }
}

// Ausreißer und Launen einer Brauschule (src/systeme/brauschulen.js)
function pruefeAusreisser(daten, sprache, { ausreisser, launen }, ort, fehler) {
  if (ausreisser !== undefined) {
    const inProzent = (wert) => istGanzzahl(wert) && wert >= 0 && wert <= 100;
    if (!istObjekt(ausreisser) || !["chance", "praechtig", "minus"].every((feld) => inProzent(ausreisser[feld])) || !istGanzzahl(ausreisser.plus) || ausreisser.plus < 0) fehler.push(`${ort}: ausreisser muss { chance, praechtig, minus (je 0 bis 100), plus (ab 0) } mit ganzen Zahlen sein`);
    for (const name of ["praechtig", "fade"]) pruefeText(sprache.texte, daten.regeln.brauen.ausreisserAdjektive?.[name], `regeln.brauen.ausreisserAdjektive.${name}`, fehler);
  }
  if (launen === undefined) return;
  if (ausreisser === undefined) fehler.push(`${ort}: launen brauchen ausreisser`);
  if (!istObjekt(launen) || !istGanzzahl(launen.gehalt) || launen.gehalt < 1 || !istTextliste(launen.zustaende) || !launen.zustaende.length) return void fehler.push(`${ort}: launen muss { gehalt (ganze Zahl ab 1), zustaende (nicht leere Liste) } sein`);
  pruefeZusatzzustaende(daten, launen.zustaende, `${ort}.launen`, fehler);
}

// Zustände, die ein Sud als zufälligen Zusatz bekommt: es gibt sie, mit fester Dauer
function pruefeZusatzzustaende(daten, zustaende, ort, fehler) {
  for (const zustand of zustaende) {
    if (!daten.zustaende?.[zustand]) fehler.push(`${ort}: Zustand "${zustand}" gibt es nicht`);
    else if (!istGanzzahl(daten.zustaende[zustand].dauer)) fehler.push(`${ort}: Zustand "${zustand}" braucht eine feste dauer`);
  }
}

// Absud (src/systeme/absud.js, siehe docs/Sude.md, Absud): Regeln, Richtungen mit Polen und Abstufungen, Getränke je Pol
// und die Beiträge der Zutaten
const POLE = ["elixier", "gift"];
function pruefeAbsud(daten, sprache, fehler) {
  const regeln = daten.regeln?.brauen?.absud;
  if (!istObjekt(regeln)) return fehler.push("regeln.brauen.absud fehlt");
  for (const feld of ["maechtigkeitProzent", "dauer"]) if (!istZahlAbNull(regeln[feld])) fehler.push(`regeln.brauen.absud.${feld} muss eine ganze Zahl >= 0 sein`);
  for (const feld of ["gradJe", "hoechstGrad"]) if (!istGanzzahl(regeln[feld]) || regeln[feld] < 1) fehler.push(`regeln.brauen.absud.${feld} muss eine ganze Zahl >= 1 sein`);
  const absicht = regeln.absicht;
  if (!istObjekt(absicht) || !istProzent(absicht.grund) || !istProzent(absicht.mindestens) || !istProzent(absicht.hoechstens) || absicht.mindestens > absicht.hoechstens) {
    fehler.push("regeln.brauen.absud.absicht muss { grund, mindestens <= hoechstens } in Prozent sein");
  }
  if (!istZahlAbNull(regeln.misslingenJeGrad)) fehler.push("regeln.brauen.absud.misslingenJeGrad muss eine ganze Zahl >= 0 sein");
  if (!istProzent(regeln.misslingen)) fehler.push("regeln.brauen.absud.misslingen muss eine ganze Zahl von 0 bis 100 sein");
  if (!daten.gegenstaende[regeln.misslungen]?.trinkbar) fehler.push(`regeln.brauen.absud.misslungen: "${regeln.misslungen}" muss ein trinkbarer Gegenstand sein`);
  if (!istObjekt(regeln.vermutung) || !istZahlAbNull(regeln.vermutung.grund)) fehler.push("regeln.brauen.absud.vermutung muss { grund >= 0 } sein");
  for (const [grad, adjektiv] of Object.entries(istObjekt(regeln.adjektive) ? regeln.adjektive : {})) {
    if (!istGanzzahl(Number(grad)) || Number(grad) < 1) fehler.push(`regeln.brauen.absud.adjektive: Grad "${grad}" muss eine ganze Zahl >= 1 sein`);
    pruefeText(sprache.texte, adjektiv, `regeln.brauen.absud.adjektive.${grad}`, fehler);
  }
  const richtungen = daten.absudrichtungen ?? {};
  for (const [name, richtung] of Object.entries(richtungen)) {
    const ort = `absudrichtungen.${name}`;
    if (!istObjekt(richtung)) { fehler.push(`${ort}: muss ein Objekt sein`); continue; }
    pruefeText(sprache.texte, richtung.text, ort, fehler);
    for (const pol of POLE) {
      const abstufungen = richtung[pol]?.abstufungen;
      if (!Array.isArray(abstufungen) || !abstufungen.length) { fehler.push(`${ort}.${pol}: abstufungen muss mindestens eine Abstufung nennen`); continue; }
      let vorher = 0;
      for (const [stelle, abstufung] of abstufungen.entries()) {
        const abstufungort = `${ort}.${pol}.abstufungen[${stelle}]`;
        if (!istObjekt(abstufung) || !istGanzzahl(abstufung.ab) || abstufung.ab <= vorher) fehler.push(`${abstufungort}: ab muss eine ganze Zahl über der vorigen Abstufung sein`);
        else vorher = abstufung.ab;
        if (stelle === 0 && abstufung?.ab !== 1) fehler.push(`${abstufungort}: die erste Abstufung gilt ab Grad 1`);
        if (!daten.zustaende?.[abstufung?.zustand]) fehler.push(`${abstufungort}: Zustand "${abstufung?.zustand}" gibt es nicht`);
              }
      const getraenke = Object.entries(daten.gegenstaende).filter(([, gegenstand]) => !gegenstand.abstrakt && gegenstand.absud?.richtung === name && gegenstand.absud?.pol === pol);
      if (getraenke.length !== 1) fehler.push(`${ort}.${pol}: genau ein Gegenstand muss absud: { richtung: "${name}", pol: "${pol}" } tragen, es sind ${getraenke.length}`);
    }
  }
  for (const [name, gegenstand] of Object.entries(daten.gegenstaende)) {
    const ort = `gegenstaende.${name}`;
    const absud = gegenstand.absud;
    if (absud !== undefined) {
      if (!istObjekt(absud) || !richtungen[absud.richtung] || !POLE.includes(absud.pol)) fehler.push(`${ort}: absud muss { richtung, pol: ${POLE.join(" | ")}, grad } mit einer Richtung der Daten sein`);
      else if (!istGanzzahl(absud.grad) || absud.grad < 1) fehler.push(`${ort}.absud: grad muss eine ganze Zahl >= 1 sein`);
      if (!gegenstand.trinkbar) fehler.push(`${ort}: ein Absud muss trinkbar sein`);
    }
    const zutat = gegenstand.zutat;
    if (!istObjekt(zutat)) continue;
    for (const [richtung, punkte] of Object.entries(zutat.richtungen ?? {})) {
      if (!richtungen[richtung]) fehler.push(`${ort}.zutat.richtungen: Richtung "${richtung}" gibt es nicht`);
      if (!istGanzzahl(punkte) || punkte < 1) fehler.push(`${ort}.zutat.richtungen.${richtung} muss eine ganze Zahl >= 1 sein`);
    }
    if (zutat.richtungen !== undefined && !istObjekt(zutat.richtungen)) fehler.push(`${ort}.zutat.richtungen muss { <richtung>: punkte } sein`);
    if (zutat.neigung !== undefined && !istGanzzahl(zutat.neigung)) fehler.push(`${ort}.zutat.neigung muss eine ganze Zahl sein`);
    for (const feld of ["misslingen", "schwierigkeit"]) if (zutat[feld] !== undefined && !istZahlAbNull(zutat[feld])) fehler.push(`${ort}.zutat.${feld} muss eine ganze Zahl >= 0 sein`);
  }
}

// Feste Karte: gleich lange Zeilen aus Kennungen bekannter Gelände
function pruefeKarte(daten, karte, ort, fehler) {
  if (!Array.isArray(karte) || !karte.length || !karte.every((zeile) => typeof zeile === "string" && zeile.length === karte[0].length)) {
    return fehler.push(`${ort}: karte muss eine Liste gleich langer Zeilen sein`);
  }
  const kennungen = new Set(Object.values(daten.gelaende).map((gelaende) => gelaende.kennung));
  const fremde = [...new Set(karte.join(""))].filter((zeichen) => !kennungen.has(zeichen));
  if (fremde.length) fehler.push(`${ort}: karte enthält unbekannte Kennungen ${fremde.join(" ")}`);
}

// Folge der Ebenenschritte (welt/ebene.js): jeder angemeldet, was er braucht, liefert ein früherer, verwerfende
// Schritte vor dem, der die Ebene anlegt, und am Ende muss eine Ebene stehen
function pruefeSchrittfolge(schritte, ort, fehler) {
  if (!istTextliste(schritte) || !schritte.length) return fehler.push(`${ort} muss eine Liste von Ebenenschritten sein`);
  const geliefert = new Set();
  for (const schrittName of schritte) {
    if (!hat("ebenenschritte", schrittName)) {
      fehler.push(`${ort}: Ebenenschritt "${schrittName}" ist nicht angemeldet`);
      continue;
    }
    const schritt = holen("ebenenschritte", schrittName);
    for (const teil of schritt.braucht) if (!geliefert.has(teil)) fehler.push(`${ort}: "${schrittName}" braucht ${teil}, das kein früherer Schritt liefert`);
    if (schritt.verwirft && geliefert.has("ebene")) fehler.push(`${ort}: "${schrittName}" kann den Versuch verwerfen und muss vor dem Anlegen der Ebene stehen`);
    for (const teil of schritt.liefert) geliefert.add(teil);
  }
  if (!geliefert.has("ebene")) fehler.push(`${ort}: kein Schritt legt die Ebene an`);
}

// Nachrückende Gegner (systeme/nachruecken.js): regeln.nachruecken (vollstaendig: alle Zahlen) oder ebene.nachruecken
const NACHRUECKEN_FELDER = ["abstand", "hoechstens", "mindestAbstand", "epFaktor", "tabelle", "hinweis"];
function pruefeNachruecken(daten, nachruecken, ort, fehler, vollstaendig) {
  for (const feld of Object.keys(nachruecken)) {
    if (!NACHRUECKEN_FELDER.includes(feld) || (vollstaendig && (feld === "tabelle" || feld === "hinweis"))) fehler.push(`${ort}: unbekanntes Feld "${feld}"`);
  }
  const fehlt = (feld) => nachruecken[feld] === undefined && !vollstaendig;
  const abstand = nachruecken.abstand;
  if (!fehlt("abstand") && !(Array.isArray(abstand) && abstand.length === 2 && abstand.every((wert) => istGanzzahl(wert) && wert >= 1) && abstand[0] <= abstand[1])) fehler.push(`${ort}.abstand muss [min, max] mit ganzen Zahlen >= 1 sein`);
  for (const feld of ["hoechstens", "mindestAbstand", "epFaktor"]) {
    if (!fehlt(feld) && !istZahlAbNull(nachruecken[feld])) fehler.push(`${ort}.${feld} muss eine ganze Zahl >= 0 sein`);
  }
  if (nachruecken.tabelle !== undefined && !daten.populationen?.[nachruecken.tabelle]) fehler.push(`${ort}.tabelle: Tabelle "${nachruecken.tabelle}" gibt es nicht`);
  if (nachruecken.hinweis !== undefined && typeof nachruecken.hinweis !== "boolean") fehler.push(`${ort}.hinweis muss true oder false sein`);
}

function pruefeEbene(daten, name, ebene, fehler) {
  const ort = `ebenen.${name}`;
  const vorgabe = ebene.karte !== undefined ? "schritteFest" : "schritteErzeugt";
  if (ebene.schritte !== undefined) pruefeSchrittfolge(ebene.schritte, `${ort}.schritte`, fehler);
  else if (daten.regeln?.ebenen) pruefeSchrittfolge(daten.regeln.ebenen[vorgabe], `regeln.ebenen.${vorgabe} (für ${ort})`, fehler);
  if (ebene.karte !== undefined) pruefeKarte(daten, ebene.karte, `${ort}`, fehler);
  else for (const masz of ["breite", "hoehe"]) {
    if (!istGanzzahl(ebene[masz]) || ebene[masz] < 10) fehler.push(`${ort}: ${masz} muss eine ganze Zahl >= 10 sein`);
  }
  if (ebene.population !== undefined) {
    const population = ebene.population;
    if (!daten.populationen?.[population?.tabelle]) fehler.push(`${ort}.population: Tabelle "${population?.tabelle}" gibt es nicht`);
    const anzahl = population?.anzahl;
    if (!(Array.isArray(anzahl) && anzahl.length === 2 && anzahl.every(istZahlAbNull) && anzahl[0] <= anzahl[1])) fehler.push(`${ort}.population: anzahl muss [min, max] sein`);
  }
  if (ebene.nachruecken !== undefined && ebene.nachruecken !== false) {
    if (!istObjekt(ebene.nachruecken)) fehler.push(`${ort}.nachruecken muss false oder { abstand?, hoechstens?, mindestAbstand?, epFaktor?, tabelle?, hinweis? } sein`);
    else {
      pruefeNachruecken(daten, ebene.nachruecken, `${ort}.nachruecken`, fehler, false);
      if (!ebene.nachruecken.tabelle && !ebene.population) fehler.push(`${ort}.nachruecken: ohne population braucht es eine tabelle`);
    }
  }
  for (const gegner of ebene.gegner || []) {
    if (!daten.wesen[gegner.typ] || daten.wesen[gegner.typ].abstrakt) fehler.push(`${ort}: Gegner "${gegner.typ}" gibt es nicht`);
  }
  // ausdrücklich statt stillschweigend: mit Ninkasi mehr Wesen, als die Obergrenze der Population zulässt
  const hoechstePopulation = istGanzzahl(ebene.population?.anzahl?.[1]) ? ebene.population.anzahl[1] : 0;
  const bestellt = 1 + hoechstePopulation + (ebene.gegner || []).reduce((summe, gegner) => summe + (istGanzzahl(gegner.anzahl) ? gegner.anzahl : 0), 0);
  const hoechstWesen = daten.regeln?.population?.hoechstWesen;
  if (istGanzzahl(hoechstWesen) && bestellt > hoechstWesen) fehler.push(`${ort}: ${bestellt} Wesen mit Ninkasi, mehr als regeln.population.hoechstWesen (${hoechstWesen})`);
  for (const falle of ebene.fallen || []) {
    if (!daten.fallen?.[falle.typ]) fehler.push(`${ort}: Falle "${falle.typ}" gibt es nicht`);
  }
  for (const objekt of ebene.gelaendeObjekte || []) pruefeParameter(daten, { gelaende: "gelaende", anzahl: "ganzzahl" }, objekt, `${ort}.gelaendeObjekte`, fehler);
  if (ebene.licht !== undefined && !(istObjekt(ebene.licht) && istProzent(ebene.licht.grundhelligkeit))) fehler.push(`${ort}: licht muss { grundhelligkeit 0 bis 100 } sein`);
  for (const objekt of ebene.wandObjekte || []) pruefeParameter(daten, { gelaende: "gelaende", anzahl: "ganzzahl" }, objekt, `${ort}.wandObjekte`, fehler);
  if (ebene.tuerChance !== undefined && !istProzent(ebene.tuerChance)) fehler.push(`${ort}: tuerChance muss eine ganze Zahl von 0 bis 100 sein`);
  if (ebene.gegenstaendeNurInRaeumen !== undefined && typeof ebene.gegenstaendeNurInRaeumen !== "boolean") fehler.push(`${ort}: gegenstaendeNurInRaeumen muss true oder false sein`);
  for (const gegenstand of ebene.gegenstaende || []) {
    if (!daten.gegenstaende[gegenstand.typ]) fehler.push(`${ort}: Gegenstand "${gegenstand.typ}" gibt es nicht`);
    // stapel: so viele Stück liegen je Platz als ein Stapel (welt/ebenenschritte.js)
    else if (gegenstand.stapel !== undefined && !(istGanzzahl(gegenstand.stapel) && gegenstand.stapel > 0 && daten.gegenstaende[gegenstand.typ].stapelbar)) {
      fehler.push(`${ort}: stapel von "${gegenstand.typ}" muss eine ganze Zahl > 0 an einem stapelbaren Gegenstand sein`);
    }
  }
  if (ebene.karte === undefined) for (const rolle of ["wand", "boden"]) {
    if (!daten.gelaende[ebene.gelaende?.[rolle]]) fehler.push(`${ort}: gelaende.${rolle} verweist auf unbekanntes Gelände`);
  }
  for (const rolle of ["tuer", "treppeAuf", "treppeAb"]) {
    if (ebene.gelaende?.[rolle] !== undefined && !daten.gelaende[ebene.gelaende[rolle]]) fehler.push(`${ort}: gelaende.${rolle} verweist auf unbekanntes Gelände`);
  }
}

// Abfolge der Tiefen und Populationstabellen, siehe welt/ebene.js
function pruefeAbfolge(daten, fehler) {
  if (!istTextliste(daten.abfolge) || !daten.abfolge.length) return fehler.push("abfolge muss eine Liste von Ebenen sein");
  daten.abfolge.forEach((name, tiefe) => { if (!daten.ebenen[name]) fehler.push(`abfolge[${tiefe}]: Ebene "${name}" gibt es nicht`); });
  if (!istGanzzahl(daten.starttiefe) || daten.starttiefe < 0 || daten.starttiefe >= daten.abfolge.length) fehler.push("starttiefe muss eine Tiefe der abfolge sein");
  for (const [tabellenName, tabelle] of Object.entries(daten.populationen || {})) {
    if (!Array.isArray(tabelle)) {
      fehler.push(`populationen.${tabellenName} muss eine Liste sein`);
      continue;
    }
    tabelle.forEach((eintrag, nummer) => {
      const stelle = `populationen.${tabellenName}[${nummer}]`;
      if (!daten.wesen[eintrag.typ] || daten.wesen[eintrag.typ].abstrakt) fehler.push(`${stelle}: Wesen "${eintrag.typ}" gibt es nicht`);
      if (!(istGanzzahl(eintrag.gewicht) && eintrag.gewicht > 0)) fehler.push(`${stelle}: gewicht muss eine ganze Zahl > 0 sein`);
      const istBereich = (wert) => Array.isArray(wert) && wert.length === 2 && wert.every(istZahlAbNull) && wert[0] <= wert[1];
      if (!istBereich(eintrag.tiefe)) fehler.push(`${stelle}: tiefe muss [von, bis] sein`);
      if (eintrag.rudel !== undefined && !(istBereich(eintrag.rudel) && eintrag.rudel[0] >= 1)) fehler.push(`${stelle}: rudel muss [min, max] mit min >= 1 sein`);
      for (const affix of eintrag.affixe || []) {
        pruefeParameter(daten, { zustand: "zustand" }, affix, `${stelle}.affixe`, fehler);
        if (!istProzent(affix.chance)) fehler.push(`${stelle}.affixe: chance muss eine ganze Zahl von 0 bis 100 sein`);
      }
    });
  }
}

// Taktiken für Ninkasi in der Arena (ki/taktik.js): { text, handlungen, wahl? } im Format der KI
function pruefeTaktiken(daten, sprache, fehler) {
  for (const [name, taktik] of Object.entries(daten.taktiken || {})) {
    const ort = `taktiken.${name}`;
    if (!istObjekt(taktik)) { fehler.push(`${ort}: muss ein Objekt { text, handlungen } sein`); continue; }
    pruefeText(sprache.texte, taktik.text, ort, fehler);
    if (!Array.isArray(taktik.handlungen)) fehler.push(`${ort}: handlungen muss eine Liste sein`);
    // geprüft wie die KI eines jagenden Wesens; das Modul selbst braucht die Taktik nicht
    pruefeKi(daten, { modul: "jagen", handlungen: taktik.handlungen, wahl: taktik.wahl }, ort, fehler);
  }
}

const ARENA_WACHZUSTAENDE = ["jagt", "wach", "schlaeft"];

// Aufstellung einer Arena (systeme/arena.js): die Felder aus optionen.arena; auch für die Startoptionen geprüft
export function arenaFehler(daten, aufstellung, ort = "arena") {
  const fehler = [];
  if (!istObjekt(aufstellung)) return [`${ort}: Aufstellung muss ein Objekt sein`];
  if (!daten.ebenen[aufstellung.karte]?.karte) fehler.push(`${ort}: karte muss eine Ebene mit fester Karte aus daten/ebenen.js sein`);
  if (aufstellung.taktik !== undefined && !daten.taktiken?.[aufstellung.taktik]) fehler.push(`${ort}: Taktik "${aufstellung.taktik}" gibt es nicht`);
  if (aufstellung.abstand !== undefined && !(istGanzzahl(aufstellung.abstand) && aufstellung.abstand > 0)) fehler.push(`${ort}: abstand muss eine ganze Zahl > 0 sein`);
  if (aufstellung.wachzustand !== undefined && !ARENA_WACHZUSTAENDE.includes(aufstellung.wachzustand)) fehler.push(`${ort}: wachzustand muss eines von ${ARENA_WACHZUSTAENDE.join(", ")} sein`);
  if (aufstellung.start !== undefined && !(istObjekt(aufstellung.start) && istGanzzahl(aufstellung.start.x) && istGanzzahl(aufstellung.start.y))) fehler.push(`${ort}: start muss { x, y } sein`);
  pruefeArenaNinkasi(daten, aufstellung.ninkasi ?? {}, `${ort}.ninkasi`, fehler);
  const wellen = aufstellung.wellen ?? [];
  if (!Array.isArray(wellen)) fehler.push(`${ort}: wellen muss eine Liste von Wellen [{ typ, anzahl? }] sein`);
  else wellen.forEach((welle, nummer) => pruefeArenaWelle(daten, welle, `${ort}.wellen[${nummer}]`, fehler));
  if (aufstellung.population !== undefined) pruefeArenaPopulation(daten, aufstellung.population, `${ort}.population`, fehler);
  if (Array.isArray(wellen) && !wellen.length && aufstellung.population === undefined) fehler.push(`${ort}: braucht wellen oder population`);
  return fehler;
}

function pruefeArenaNinkasi(daten, ninkasi, ort, fehler) {
  if (!istObjekt(ninkasi)) return fehler.push(`${ort}: muss ein Objekt sein`);
  for (const [name, wert] of Object.entries(ninkasi.eigenschaften ?? {})) {
    if (!daten.eigenschaften?.[name]) fehler.push(`${ort}.eigenschaften: Eigenschaft "${name}" gibt es nicht`);
    else if (!(istGanzzahl(wert) && wert >= 1)) fehler.push(`${ort}.eigenschaften.${name} muss eine ganze Zahl >= 1 sein`);
  }
  for (const [name, ep] of Object.entries(ninkasi.skills ?? {})) {
    if (!daten.skills?.[name]) fehler.push(`${ort}.skills: Skill "${name}" gibt es nicht`);
    else if (!(istGanzzahl(ep) && ep > 0)) fehler.push(`${ort}.skills.${name}: EP müssen eine ganze Zahl > 0 sein`);
  }
  if (ninkasi.muster !== undefined && !daten.arenamuster?.[ninkasi.muster]) fehler.push(`${ort}: Muster "${ninkasi.muster}" gibt es nicht`);
  if (ninkasi.ep !== undefined && !istZahlAbNull(ninkasi.ep)) fehler.push(`${ort}: ep muss eine ganze Zahl >= 0 sein`);
  if (ninkasi.ep && ninkasi.muster === undefined && !ninkasi.verteilung) fehler.push(`${ort}: ep braucht ein Muster, das sie verteilt`);
  for (const feld of ["faehigkeiten", "ohneFaehigkeiten"]) {
    if (ninkasi[feld] !== undefined && !istTextliste(ninkasi[feld])) fehler.push(`${ort}: ${feld} muss eine Liste von Namen sein`);
    for (const name of istTextliste(ninkasi[feld]) ? ninkasi[feld] : []) {
      if (!daten.faehigkeiten?.[name]) fehler.push(`${ort}.${feld}: Fähigkeit "${name}" gibt es nicht`);
    }
  }
  if (ninkasi.grundausstattung !== undefined && typeof ninkasi.grundausstattung !== "boolean") fehler.push(`${ort}: grundausstattung muss true oder false sein`);
  if (ninkasi.ausruestung !== undefined && !istTextliste(ninkasi.ausruestung)) fehler.push(`${ort}: ausruestung muss eine Liste von Typen sein`);
  for (const typ of istTextliste(ninkasi.ausruestung) ? ninkasi.ausruestung : []) {
    if (!daten.gegenstaende[typ]?.ausruestung) fehler.push(`${ort}.ausruestung: "${typ}" ist kein Gegenstand zum Anlegen`);
  }
  if (ninkasi.gepaeck !== undefined && !Array.isArray(ninkasi.gepaeck)) fehler.push(`${ort}: gepaeck muss eine Liste [{ typ, anzahl?, grad? }] sein`);
  (Array.isArray(ninkasi.gepaeck) ? ninkasi.gepaeck : []).forEach((eintrag, nummer) => {
    const gegenstand = daten.gegenstaende[eintrag?.typ];
    if (!gegenstand || gegenstand.abstrakt) fehler.push(`${ort}.gepaeck[${nummer}]: Gegenstand "${eintrag?.typ}" gibt es nicht`);
    if (eintrag?.anzahl !== undefined && !(istGanzzahl(eintrag.anzahl) && eintrag.anzahl > 0)) fehler.push(`${ort}.gepaeck[${nummer}]: anzahl muss eine ganze Zahl > 0 sein`);
    if (eintrag?.grad !== undefined && !(gegenstand?.absud && istGanzzahl(eintrag.grad) && eintrag.grad > 0)) fehler.push(`${ort}.gepaeck[${nummer}]: grad gilt nur für einen Absud und muss eine ganze Zahl > 0 sein`);
  });
  const werte = daten.wesen.ninkasi?.werte ?? {};
  for (const [name, wert] of Object.entries(ninkasi.werte ?? {})) {
    if (!werte[name]) fehler.push(`${ort}.werte: Ninkasi hat keinen Wert "${name}"`);
    else if (!istZahlAbNull(wert)) fehler.push(`${ort}.werte.${name} muss eine ganze Zahl >= 0 sein`);
  }
}

function pruefeArenaWelle(daten, welle, ort, fehler) {
  if (!Array.isArray(welle) || !welle.length) return fehler.push(`${ort}: eine Welle ist eine nicht leere Liste [{ typ, anzahl? }]`);
  welle.forEach((eintrag, nummer) => {
    const wesen = daten.wesen[eintrag?.typ];
    if (!wesen || wesen.abstrakt || eintrag.typ === "ninkasi") fehler.push(`${ort}[${nummer}]: Wesen "${eintrag?.typ}" gibt es nicht als Gegner`);
    if (eintrag?.anzahl !== undefined && !(istGanzzahl(eintrag.anzahl) && eintrag.anzahl > 0)) fehler.push(`${ort}[${nummer}]: anzahl muss eine ganze Zahl > 0 sein`);
  });
}

// Populationstabelle einer Arena ({ tabelle?, tiefe, ... }): angegeben, sonst die der Ebene in daten.abfolge an der Tiefe
export function arenaTabelle(daten, population) {
  return population.tabelle ?? daten.ebenen[daten.abfolge?.[population.tiefe]]?.population?.tabelle ?? null;
}

function pruefeArenaPopulation(daten, population, ort, fehler) {
  if (!istObjekt(population)) return fehler.push(`${ort}: muss { tiefe, wellen?, alle? } sein`);
  if (!istZahlAbNull(population.tiefe)) fehler.push(`${ort}: tiefe muss eine ganze Zahl >= 0 sein`);
  if (population.wellen !== undefined && !(istGanzzahl(population.wellen) && population.wellen > 0)) fehler.push(`${ort}: wellen muss eine ganze Zahl > 0 sein`);
  if (population.alle !== undefined && typeof population.alle !== "boolean") fehler.push(`${ort}: alle muss true oder false sein`);
  if (population.wellen === undefined && !population.alle) fehler.push(`${ort}: braucht wellen oder alle: true`);
  const tabelle = arenaTabelle(daten, population);
  if (!tabelle || !daten.populationen?.[tabelle]) fehler.push(`${ort}: keine Populationstabelle ${population.tabelle ? `"${population.tabelle}"` : "für diese Tiefe"}`);
}

// Muster der Arena (datenproben/arenamuster.js): { text, eigenschaften, verteilung: [{ sets: [set] } | { vorzug } | { ohne: [set] }], ausruestung?, gepaeck?,
// faehigkeiten?, ohneFaehigkeiten?, werte?, taktik? }; die Eigenschaften sind eine gültige Charaktererstellung, die übrigen Felder wie
// Ninkasis Teil einer Arena; taktik ersetzt die der Arena. Ein Set, das es noch nicht gibt, ist kein Fehler, sondern eine Warnung (arenamusterWarnungen)
const ARENAMUSTER_FELDER = ["text", "eigenschaften", "verteilung", "ausruestung", "gepaeck", "faehigkeiten", "ohneFaehigkeiten", "werte", "taktik"];

function pruefeArenamuster(daten, sprache, fehler) {
  for (const [name, muster] of Object.entries(daten.arenamuster || {})) {
    const ort = `arenamuster.${name}`;
    if (!istObjekt(muster)) { fehler.push(`${ort}: muss ein Objekt sein`); continue; }
    pruefeText(sprache.texte, muster.text, ort, fehler);
    for (const feld of Object.keys(muster)) if (!ARENAMUSTER_FELDER.includes(feld)) fehler.push(`${ort}: unbekanntes Feld "${feld}"`);
    const grund = daten.regeln?.lernen ? eigenschaftenPruefen(daten, muster.eigenschaften) : null;
    if (grund) fehler.push(`${ort}.eigenschaften: ${grund}`);
    if (!Array.isArray(muster.verteilung) || !muster.verteilung.length) fehler.push(`${ort}: verteilung muss eine nicht leere Liste von Vorzügen sein`);
    else muster.verteilung.forEach((vorzug, nummer) => {
      const gueltig = istObjekt(vorzug) && Object.keys(vorzug).length === 1
        && ((vorzug.sets !== undefined && istTextliste(vorzug.sets) && vorzug.sets.length)
          || (vorzug.ohne !== undefined && istTextliste(vorzug.ohne) && vorzug.ohne.length) || VORZUEGE.includes(vorzug.vorzug));
      if (!gueltig) fehler.push(`${ort}.verteilung[${nummer}]: ein Vorzug ist { sets: [set] }, { ohne: [set] } oder { vorzug } mit ${VORZUEGE.join(" oder ")}`);
    });
    if (muster.taktik !== undefined && !daten.taktiken?.[muster.taktik]) fehler.push(`${ort}: Taktik "${muster.taktik}" gibt es nicht`);
    const { text, eigenschaften, verteilung, taktik, ...teil } = muster;
    pruefeArenaNinkasi(daten, teil, ort, fehler);
  }
}

// Warnungen eines Musters (oder aller): Sets der Verteilung, die es in daten.skills noch nicht gibt; ihr Budget bleibt liegen
export function arenamusterWarnungen(daten, name = null) {
  const sets = new Set(Object.values(daten.skills || {}).map((skill) => skill.set));
  const warnungen = [];
  for (const [musterName, muster] of Object.entries(daten.arenamuster || {})) {
    if (name !== null && musterName !== name) continue;
    for (const vorzug of Array.isArray(muster?.verteilung) ? muster.verteilung : []) {
      for (const set of Array.isArray(vorzug?.sets) ? vorzug.sets : []) if (!sets.has(set)) warnungen.push(`arenamuster.${musterName}: Set "${set}" gibt es noch nicht`);
    }
  }
  return warnungen;
}

// Arenen (datenproben/arenen.js): Aufstellung mit text und varianten { ninkasi?: { name: Teil von ninkasi }, gegner?: { name: { wellen?, population? } } }
function pruefeArenen(daten, sprache, fehler) {
  for (const [name, arena] of Object.entries(daten.arenen || {})) {
    const ort = `arenen.${name}`;
    if (!istObjekt(arena)) { fehler.push(`${ort}: muss ein Objekt sein`); continue; }
    pruefeText(sprache.texte, arena.text, ort, fehler);
    const { text, varianten = {}, ...aufstellung } = arena;
    fehler.push(...arenaFehler(daten, aufstellung, ort));
    if (!istObjekt(varianten)) { fehler.push(`${ort}: varianten muss { ninkasi?, gegner? } sein`); continue; }
    for (const [art, liste] of Object.entries(varianten)) {
      if (!["ninkasi", "gegner"].includes(art) || !istObjekt(liste)) { fehler.push(`${ort}.varianten.${art}: nur ninkasi und gegner, je ein Objekt { name: Variante }`); continue; }
      for (const [variante, teil] of Object.entries(liste)) {
        const stelle = `${ort}.varianten.${art}.${variante}`;
        if (art === "ninkasi") pruefeArenaNinkasi(daten, { ...aufstellung.ninkasi, ...teil }, stelle, fehler);
        else fehler.push(...arenaFehler(daten, { ...aufstellung, wellen: teil?.wellen ?? [], population: teil?.population }, stelle));
      }
    }
  }
}

// Gibt { daten, fehler } zurück; daten mit aufgelösten Vorlagen und der Prüfsumme der Rohdaten (daten.pruefsumme,
// ohne Sprache, siehe kern/pruefsumme.js). sprache: { texte, nomenPruefen? }, nomenPruefen(eintrag, ort) gibt eine
// Liste von Fehlern zurück
export function vorbereiten(rohdaten, sprache = {}) {
  const fehler = [];
  const daten = { ...rohdaten, pruefsumme: pruefsummeBerechnen(rohdaten) };
  daten.wesen = vorlagenAufloesen(rohdaten.wesen, "wesen", fehler);
  daten.gegenstaende = vorlagenAufloesen(rohdaten.gegenstaende, "gegenstaende", fehler);
  daten.zustaende = vorlagenAufloesen(rohdaten.zustaende || {}, "zustaende", fehler);

  pruefeGattungen(daten, fehler);
  pruefeSchadensarten(daten, sprache, fehler);
  pruefeSchichten(daten, sprache, fehler);
  pruefeFraktionen(daten, sprache, fehler);
  for (const [name, effekt] of Object.entries(daten.effekte)) pruefeEffekt(daten, name, effekt, fehler);
  pruefeEffektKreise(daten, fehler);
  for (const [name, zustand] of Object.entries(daten.zustaende)) pruefeZustand(daten, sprache, name, zustand, fehler);
  pruefeRisiken(daten, fehler);
  pruefeEigenschaften(daten, sprache, fehler);
  pruefeEigenheiten(daten, sprache, fehler);
  pruefeSkills(daten, sprache, fehler);
  for (const [name, faehigkeit] of Object.entries(daten.faehigkeiten || {})) pruefeFaehigkeit(daten, sprache, name, faehigkeit, fehler);
  for (const [name, wesen] of Object.entries(daten.wesen)) pruefeWesen(daten, sprache, name, wesen, fehler);
  for (const [name, gegenstand] of Object.entries(daten.gegenstaende)) pruefeGegenstand(daten, sprache, name, gegenstand, fehler);
  pruefeEtiketten(daten, sprache, fehler);
  for (const [name, falle] of Object.entries(daten.fallen || {})) pruefeFalle(daten, sprache, name, falle, fehler);
  for (const [name, ebene] of Object.entries(daten.ebenen)) pruefeEbene(daten, name, ebene, fehler);
  pruefeAbfolge(daten, fehler);
  pruefeTaktiken(daten, sprache, fehler);
  pruefeArenamuster(daten, sprache, fehler);
  pruefeArenen(daten, sprache, fehler);
  pruefeGlossar(daten, sprache, fehler);
  pruefeBierstile(daten, sprache, fehler);
  pruefeBrauen(daten, sprache, fehler);
  pruefeAbsud(daten, sprache, fehler);
  for (const [name, gelaende] of Object.entries(daten.gelaende)) {
    pruefeText(sprache.texte, gelaende.text, `gelaende.${name}`, fehler);
    if (typeof gelaende.kennung !== "string" || gelaende.kennung.length !== 1) fehler.push(`gelaende.${name}: kennung muss genau ein Zeichen sein`);
    if (gelaende.laermdaempfung !== undefined && !istZahlAbNull(gelaende.laermdaempfung)) fehler.push(`gelaende.${name}: laermdaempfung muss eine ganze Zahl >= 0 sein`);
    // Bewegungsarten, siehe welt/karte.js
    pruefeParameter(daten, { treppe: ["ab", "auf"] }, gelaende, `gelaende.${name}`, fehler);
    pruefeParameter(daten, { passierbar: "wahrheitswert?", undurchdringlich: "wahrheitswert?", beimFestsitzen: "effekt?", beimBenutzen: "effekt?", geschossdurchlaessig: "wahrheitswert?" }, gelaende, `gelaende.${name}`, fehler);
    // Türen und Zerstören, siehe systeme/gelaende.js
    if (gelaende.tuer !== undefined) {
      const tuer = gelaende.tuer;
      const felder = istObjekt(tuer) ? Object.keys(tuer) : [];
      const geschlossen = felder.includes("offen") && felder.every((feld) => ["offen", "aufschlag"].includes(feld));
      const geoeffnet = felder.length === 1 && felder[0] === "zu";
      if (!geschlossen && !geoeffnet) fehler.push(`gelaende.${name}: tuer muss { offen, aufschlag? } oder { zu } sein`);
      else pruefeParameter(daten, { offen: "gelaende?", zu: "gelaende?", aufschlag: "ganzzahl?" }, tuer, `gelaende.${name}.tuer`, fehler);
      if (tuer?.aufschlag !== undefined && !istZahlAbNull(tuer.aufschlag)) fehler.push(`gelaende.${name}.tuer: aufschlag muss eine ganze Zahl >= 0 sein`);
    }
    // Feldschichten, siehe systeme/schichten.js
    pruefeParameter(daten, { gasdurchlaessig: "wahrheitswert?", brenndauer: "ganzzahl?", verbrenntZu: "gelaende?" }, gelaende, `gelaende.${name}`, fehler);
    if (gelaende.brennbar !== undefined && !istProzent(gelaende.brennbar)) fehler.push(`gelaende.${name}: brennbar muss eine ganze Zahl von 0 bis 100 sein`);
    if (gelaende.quelle !== undefined) pruefeParameter(daten, { gas: "gas", menge: "ganzzahl" }, istObjekt(gelaende.quelle) ? gelaende.quelle : {}, `gelaende.${name}.quelle`, fehler);
    if (gelaende.zerstoerbar !== undefined) pruefeParameter(daten, { wird: "gelaende" }, istObjekt(gelaende.zerstoerbar) ? gelaende.zerstoerbar : {}, `gelaende.${name}.zerstoerbar`, fehler);
    const passierbarFuer = gelaende.passierbarFuer;
    if (passierbarFuer !== undefined && !(istTextliste(passierbarFuer) && passierbarFuer.every((art) => BEWEGUNGSARTEN.includes(art)))) {
      fehler.push(`gelaende.${name}: passierbarFuer muss eine Liste aus ${BEWEGUNGSARTEN.join(", ")} sein`);
    }
    pruefeLicht(gelaende.licht, `gelaende.${name}`, fehler);
    if (!daten.zeichen.gelaende[name]) fehler.push(`gelaende.${name}: kein Zeichen in daten/zeichen.js`);
  }
  for (const [aktion, kosten] of Object.entries(daten.aktionen)) {
    if (!istGanzzahl(kosten) || kosten <= 0) fehler.push(`aktionen.${aktion}: Kosten müssen eine ganze Zahl > 0 sein`);
  }
  pruefeRegeln(daten, daten.regeln, fehler);
  pruefeLichtregeln(daten.regeln?.licht, sprache, fehler);
  pruefeTemporegeln(daten.regeln?.tempo, sprache, fehler);
  pruefeLicht(daten.regeln?.feuer?.licht, "regeln.feuer", fehler);
  if (!daten.wesen.ninkasi) fehler.push("wesen.ninkasi fehlt");
  return { daten, fehler };
}

export class Datenfehler extends Error {
  constructor(fehler) {
    super(`Fehler in den Daten:\n${fehler.map((meldung) => "  " + meldung).join("\n")}`);
    this.fehler = fehler;
  }
}
