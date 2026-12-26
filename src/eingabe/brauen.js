// Braufenster (siehe docs/Bedienung.md, Fenster, und docs/Sude.md, Befehl): reine Tastenlogik ohne DOM, wie
// eingabe/inventar.js. Fenster-Zustand der Anzeige (nicht im Spielzustand):
//   { kessel: { x, y }, portionen, mengen: { <gegenstandId>: menge }, gewuerz, kultur: name | null,
//     absicht: "elixier" | "gift", schule: name | null, liste: "zutaten" | "rezepte", markiert: Stelle in der Liste,
//     schalter: "gewuerz" | "kultur" | "absicht" | "schule" (der Schalter der Mitte, dessen Auswahl offen steht) }
//   Taste p öffnet am Kessel neben oder unter Ninkasi (braufensterOeffnen), ein Klick auf den Kessel ebenso; die
//   Portionen stehen zu Beginn auf so vielen, wie Kessel und leere Gefäße erlauben (mindestens 1)
//   + und - ändern die Portionen zwischen 1 und dem, was der Kessel hergibt
//   a bis z gibt ein Stück der Zutat an dieser Stelle in den Kessel, mit Umschalt nimmt sie eines heraus
//   1 bis 4 wählen einen Schalter (Gewürz, Kultur, Absicht, Schule) und schalten ihn weiter (auswahlVon); ein Klick auf
//   einen Schalter wählt ihn, ein Klick auf einen Wert der offenen Auswahl setzt ihn
//   Kultur: ohne, spontan (wo die Ebene eine Flora hat), dann die Kulturen Ninkasis; Absicht: Elixier oder Gift, nur
//   ohne Kultur von Belang; Schule: ohne, dann die Schulen Ninkasis (systeme/brauschulen.js), beim Absud ohne Belang
//   Pfeile links und rechts wechseln die Liste zwischen Zutaten und Rezepten (rezepteImBuch, ein Klick auf den Reiter
//   ebenso), hoch und runter bewegen die Markierung (eingabe/liste.js), die Leertaste wirkt auf die markierte Zeile wie
//   ihr Buchstabe, mit Umschalt nimmt sie heraus; in den Rezepten wählt a bis z ein Rezept:
//   es setzt Gewürzgabe, Kultur und Schule und verteilt die Zutaten aus dem Gepäck (rezeptVerteilen), dann zurück zu den
//   Zutaten; ein Rezept des Absuds setzt statt dessen keine Kultur und seinen Pol als Absicht
//   Rücktaste leert den Kessel, Enter braut (schließt und gibt den Befehl brauen), Esc schließt
// Die Vorschau rechnet die Anzeige mit sudVorbereiten (systeme/brauen.js), dieselbe Rechnung wie der Befehl.

import { gesteuerteEntitaet } from "../kern/zustand.js";
import { kesselBei, kesselUm, zutatenIm, gefaesseIm } from "../systeme/brauen.js";
import { SPONTAN } from "../systeme/sud.js";
import { POLE } from "../systeme/absud.js";
import { istAbsudRezept, abwandelnAnteil, verwandt } from "../systeme/rezepte.js";
import { anzahlVon } from "../systeme/inventar.js";
import { BUCHSTABEN, buchstabeDerTaste } from "./inventar.js";
import { fensterartAnmelden } from "./fenster.js";
import { BESTAETIGEN, LEERTASTE, richtungDerTaste, stelleVerschieben } from "./liste.js";

const MEHR = { codes: ["NumpadAdd"], zeichen: ["+"] }, WENIGER = { codes: ["NumpadSubtract"], zeichen: ["-"] };
const passt = (taste, art) => art.codes.includes(taste.code) || art.zeichen.includes(taste.zeichen);

// Taste p ohne Ziel: { feld } am einzigen Kessel neben oder unter Ninkasi, { richtungFragen: true } bei mehreren (die
// nächste Taste wählt, kesselInRichtung), { grund: "kein_kessel" } ohne
export function brauenMitTaste(spiel) {
  const kessel = kesselUm(spiel, gesteuerteEntitaet(spiel.zustand));
  if (!kessel.length) return { grund: "kein_kessel" };
  if (kessel.length > 1) return { richtungFragen: true };
  return { feld: { x: kessel[0].x, y: kessel[0].y } };
}

// Vorsatz "brauen": aus dem Ergebnis der nächsten Taste das Feld des Kessels in ihre Richtung (warten meint das eigene
// Feld); null, wenn die Taste keine Richtung ist oder dort kein Kessel steht
export function kesselInRichtung(spiel, ergebnis) {
  const befehl = ergebnis?.befehl;
  if (befehl?.art !== "bewegen" && befehl?.art !== "warten") return null;
  const ninkasi = gesteuerteEntitaet(spiel.zustand);
  const feld = { x: ninkasi.position.x + (befehl.dx ?? 0), y: ninkasi.position.y + (befehl.dy ?? 0) };
  return kesselBei(spiel, ninkasi, feld) ? feld : null;
}

// Zustand des Fensters am Kessel neben oder unter Ninkasi: { zustand } oder { grund }; mit feld (Klick, Anstoßen) der
// Kessel dort, ohne (Taste) der erste nach kesselBei
export function braufensterOeffnen(spiel, feld = null) {
  const ninkasi = gesteuerteEntitaet(spiel.zustand);
  const kessel = kesselBei(spiel, ninkasi, feld);
  if (!kessel) return { grund: "kein_kessel" };
  const { gewuerz } = spiel.daten.regeln.brauen.verfahren;
  const gefaesse = gefaesseIm(spiel, ninkasi).reduce((summe, gefaess) => summe + anzahlVon(gefaess), 0);
  const portionen = Math.max(1, Math.min(kessel.kessel.portionen, gefaesse));
  return { zustand: { kessel: { x: kessel.x, y: kessel.y }, portionen, mengen: {}, gewuerz, kultur: (ninkasi.kulturen || [])[0] ?? null, absicht: POLE[0], schule: null, liste: "zutaten", markiert: 0, schalter: "gewuerz" } };
}

// Die Schalter der Mitte in ihrer festen Reihenfolge von oben nach unten (die Tasten 1 bis 4 bleiben bei ihren Schaltern);
// jeder trägt sein Feld im Zustand unter demselben Namen
export const SCHALTER = ["kultur", "absicht", "schule", "gewuerz"];
const SCHALTER_TASTEN = { Digit1: "kultur", Digit2: "absicht", Digit3: "schule", Digit4: "gewuerz" };

// Die wählbaren Werte eines Schalters: Gewürzgaben, Kulturen (ohne, spontan wo eine Flora ist, die Kulturen Ninkasis),
// Pole der Absicht, Schulen (ohne, dann die Schulen Ninkasis)
export function auswahlVon(spiel, schalter) {
  const ninkasi = gesteuerteEntitaet(spiel.zustand);
  if (schalter === "gewuerz") return Object.keys(spiel.daten.regeln.brauen.gewuerz);
  if (schalter === "kultur") return [null, ...(spiel.zustand.ebene?.flora ? [SPONTAN] : []), ...(ninkasi.kulturen || [])];
  if (schalter === "absicht") return POLE;
  return [null, ...(ninkasi.brauschulen || [])];
}

// Der Wert eines Schalters im Zustand; ohne Angabe der erste der Auswahl (Absicht, Schule)
export const wertVon = (zustand, schalter) => (schalter === "absicht" ? zustand.absicht ?? POLE[0] : schalter === "schule" ? zustand.schule ?? null : zustand[schalter]);

// Rezepte im Buch des Laufs als [schluessel, rezept], gefundene vor den Hausrezepten (systeme/rezepte.js)
export function rezepteImBuch(spiel) {
  const buch = Object.entries(spiel.zustand.rezepte ?? {});
  return [...buch.filter(([, rezept]) => rezept.art === "gefunden"), ...buch.filter(([, rezept]) => rezept.art !== "gefunden")];
}

// Portionen für ein Rezept: die meisten bis zu den gewählten, bei denen jede Menge ganz aufgeht, sonst die wenigsten
// darüber bis zum Kessel; geht keine auf, bleiben die gewählten
function portionenFuer(rezept, gewaehlt, hoechstens) {
  const gehtAuf = (portionen) => rezept.zutaten.every(({ menge }) => (menge * portionen) % rezept.portionen === 0);
  for (let portionen = Math.min(gewaehlt, hoechstens); portionen >= 1; portionen--) if (gehtAuf(portionen)) return portionen;
  for (let portionen = gewaehlt + 1; portionen <= hoechstens; portionen++) if (gehtAuf(portionen)) return portionen;
  return gewaehlt;
}

// Zutatenarten, mit denen der Kessel gefüllt wird: die des Rezepts; fehlt eine im Gepäck und Ninkasi kann abwandeln
// (systeme/rezepte.js), tritt für diese eine die erste verwandte ein, die reicht
function zutatenAusGepaeck(spiel, rezept, portionen, zutaten) {
  const vorrat = (typ) => zutaten.filter((zutat) => zutat.typ === typ).reduce((summe, zutat) => summe + anzahlVon(zutat), 0);
  const gebraucht = rezept.zutaten.map(({ typ, menge }) => ({ typ, menge: Math.floor((menge * portionen) / rezept.portionen) }));
  const knapp = gebraucht.filter(({ typ, menge }) => vorrat(typ) < menge);
  if (knapp.length !== 1 || istAbsudRezept(rezept) || !abwandelnAnteil(spiel, gesteuerteEntitaet(spiel.zustand))) return gebraucht;
  const ersatz = zutaten.find(({ typ }) => verwandt(spiel.daten, typ, knapp[0].typ) && !gebraucht.some((zutat) => zutat.typ === typ) && vorrat(typ) >= knapp[0].menge);
  return ersatz ? gebraucht.map((zutat) => (zutat === knapp[0] ? { ...zutat, typ: ersatz.typ } : zutat)) : gebraucht;
}

// Zustand nach der Wahl eines Rezepts: Gewürzgabe, Kultur, Portionen und die Zutaten aus dem Gepäck, so weit sie reichen
export function rezeptVerteilen(spiel, zustand, rezept) {
  const ninkasi = gesteuerteEntitaet(spiel.zustand);
  const hoechstens = kesselBei(spiel, ninkasi, zustand.kessel)?.kessel.portionen ?? zustand.portionen;
  const portionen = portionenFuer(rezept, zustand.portionen, hoechstens);
  const mengen = {};
  const imGepaeck = zutatenIm(spiel, ninkasi);
  for (const { typ, menge } of zutatenAusGepaeck(spiel, rezept, portionen, imGepaeck)) {
    let fehlt = menge;
    for (const zutat of imGepaeck.filter((gegenstand) => gegenstand.typ === typ)) {
      const nehmen = Math.min(fehlt, anzahlVon(zutat));
      if (nehmen > 0) mengen[zutat.id] = nehmen;
      fehlt -= nehmen;
    }
  }
  if (istAbsudRezept(rezept)) return { ...zustand, portionen, mengen, kultur: null, absicht: rezept.pol, schule: null, liste: "zutaten", markiert: 0 };
  return { ...zustand, portionen, mengen, gewuerz: rezept.verfahren.gewuerz, kultur: rezept.kultur, schule: rezept.schule ?? null, liste: "zutaten", markiert: 0 };
}

// Der Befehl zum Zustand des Fensters: die gewählten Zutaten in der Reihenfolge des Gepäcks
export function braubefehl(spiel, zustand) {
  const zutaten = zutatenIm(spiel, gesteuerteEntitaet(spiel.zustand))
    .filter((zutat) => (zustand.mengen[zutat.id] ?? 0) > 0)
    .map((zutat) => ({ gegenstandId: zutat.id, menge: zustand.mengen[zutat.id] }));
  const verfahren = { gewuerz: zustand.gewuerz };
  const schule = zustand.schule ? { schule: zustand.schule } : {};
  return { art: "brauen", kessel: zustand.kessel, portionen: zustand.portionen, zutaten, verfahren, kultur: zustand.kultur, absicht: zustand.absicht ?? POLE[0], ...(zustand.kultur !== null && schule) };
}

// Nächster Eintrag einer Liste nach dem jetzigen, am Ende wieder der erste
const naechster = (liste, jetzt) => liste[(liste.indexOf(jetzt) + 1) % liste.length];

// Schalter wählen und zum nächsten Wert weiterschalten (Taste 1 bis 4)
const schalterWeiter = (spiel, zustand, schalter) => ({ ...zustand, schalter, [schalter]: naechster(auswahlVon(spiel, schalter), wertVon(zustand, schalter)) });

// Wert setzen, wenn er in der Auswahl des Schalters steht (Klick auf einen Wert der offenen Auswahl)
const wertSetzen = (spiel, zustand, schalter, wert) => (auswahlVon(spiel, schalter).includes(wert) ? { ...zustand, schalter, [schalter]: wert } : zustand);

// Verarbeitet eine Taste; gibt { zustand, befehl? } zurück (zustand null schließt)
export function brauTaste(zustand, taste, spiel) {
  if (taste.code === "Escape") return { zustand: null };
  if (BESTAETIGEN.includes(taste.code)) return { zustand: null, befehl: braubefehl(spiel, zustand) };
  if (taste.code === "Backspace" || taste.code === "Delete") return { zustand: { ...zustand, mengen: {} } };
  const richtung = richtungDerTaste(taste);
  if (richtung === "links" || richtung === "rechts") return { zustand: listeWechseln(zustand, zustand.liste === "rezepte" ? "zutaten" : "rezepte") };
  if (richtung) return { zustand: { ...zustand, markiert: stelleVerschieben(zustand.markiert ?? null, zeilenDerListe(spiel, zustand).length, richtung) ?? 0 } };
  if (taste.code === LEERTASTE) return zeileWirken(spiel, zustand, zustand.markiert ?? 0, Boolean(taste.umschalt));
  if (passt(taste, MEHR) || passt(taste, WENIGER)) {
    const hoechstens = kesselBei(spiel, gesteuerteEntitaet(spiel.zustand), zustand.kessel)?.kessel.portionen ?? zustand.portionen;
    const portionen = Math.max(1, Math.min(hoechstens, zustand.portionen + (passt(taste, MEHR) ? 1 : -1)));
    return { zustand: { ...zustand, portionen } };
  }
  if (SCHALTER_TASTEN[taste.code]) return { zustand: schalterWeiter(spiel, zustand, SCHALTER_TASTEN[taste.code]) };
  const buchstabe = buchstabeDerTaste(taste.code, taste.zeichen);
  if (!buchstabe) return { zustand };
  const herausnehmen = taste.umschalt || (typeof taste.zeichen === "string" && taste.zeichen !== taste.zeichen.toLowerCase());
  return zeileWirken(spiel, zustand, BUCHSTABEN.indexOf(buchstabe), herausnehmen);
}

// Einträge der linken Liste: Zutaten im Gepäck oder Rezepte im Buch
const zeilenDerListe = (spiel, zustand) => (zustand.liste === "rezepte" ? rezepteImBuch(spiel) : zutatenIm(spiel, gesteuerteEntitaet(spiel.zustand)));

const listeWechseln = (zustand, liste) => ({ ...zustand, liste, markiert: 0 });

// Eine Zeile der Liste wirkt (Buchstabe, Leertaste, Klick): ein Rezept wählen oder ein Stück der Zutat hinein bzw. heraus;
// die Zeile wird dabei markiert
function zeileWirken(spiel, zustand, stelle, herausnehmen) {
  if (zustand.liste === "rezepte") {
    const eintrag = rezepteImBuch(spiel)[stelle];
    return { zustand: eintrag ? rezeptVerteilen(spiel, zustand, eintrag[1]) : zustand };
  }
  const zutat = zutatenIm(spiel, gesteuerteEntitaet(spiel.zustand))[stelle];
  if (!zutat) return { zustand };
  const jetzt = zustand.mengen[zutat.id] ?? 0;
  const menge = herausnehmen ? Math.max(0, jetzt - 1) : Math.min(anzahlVon(zutat), jetzt + 1);
  return { zustand: { ...zustand, markiert: stelle, mengen: { ...zustand.mengen, [zutat.id]: menge } } };
}

// Als Fensterart im Fensterstapel (eingabe/fenster.js); ein Klick auf eine Zeile gibt ein Stück dazu, ein Klick auf
// einen Reiter ({ reiter: "zutaten" | "rezepte" }) wechselt die Liste, ein Klick auf einen Schalter ({ schalter }) wählt
// ihn, ein Klick auf einen Wert der Auswahl ({ schalter, wert }) setzt ihn
fensterartAnmelden("brauen", {
  taste(zustand, taste, { spiel }) {
    return brauTaste(zustand, taste, spiel);
  },
  klick(zustand, ziel, { spiel }) {
    if (ziel.reiter) return { zustand: ziel.reiter === zustand.liste ? zustand : listeWechseln(zustand, ziel.reiter) };
    if ("wert" in ziel) return { zustand: wertSetzen(spiel, zustand, ziel.schalter, ziel.wert) };
    if (ziel.schalter) return { zustand: { ...zustand, schalter: ziel.schalter } };
    return ziel.stelle >= 0 ? zeileWirken(spiel, zustand, ziel.stelle, false) : { zustand };
  },
});
