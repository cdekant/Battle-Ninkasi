// Kulturen gewinnen und ihre Formen (siehe docs/Sude.md, Kulturen; Spieldesign in docs/Brauen.md, Kulturen).
// Form: eine Kultur der Daten (daten.kulturen) mit Merkmalen; Schlüssel "<kultur>~<merkmal>~<merkmal>", die Merkmale
//   sortiert, ohne Merkmale nur der Name der Kultur; die Rechnung der Formen steht in systeme/sud.js. Ein Merkmal ist ein Zustand mit kulturmerkmal: [{ art, ... }]
//   (daten/zustaende), als Affix der Population (welt/population.js) am Wesen; er verändert das Wesen mit seinen
//   Modifikatoren wie jeder Zustand und die Kultur mit seinen Änderungen, sein Adjektiv steht vor ihrem Namen.
// Änderungsarten im Register "kulturaenderungen": { anwenden(kultur, aenderung), pruefen(aenderung, { aromaachsen }) },
//   pruefen (für die Datenprüfung) gibt einen Fehlertext oder null:
//   plus:  { feld: "vergaerung" | "vertraegt" | "verderben", wert } zählt wert dazu (vergaerung bleibt
//          0 bis 100, vertraegt ab 0)
//   aroma: { achse, wert } zählt wert zum Aroma der Kultur dazu (ab 0)
//   modifikator: { modifikator: { ziel, art, betrag } } hängt einen Modifikator auf die Wirkung an die modifikatoren der
//          Kultur (Ziel brauen.wirkung oder brauen.wirkung.<name>, systeme/brauen.js)
// Quelle: ein Wesen mit kultur: name (Daten); seine Form folgt aus den Merkmalen unter seinen Zuständen.
// Gewinnen (Sammlerin ist ein Wesen mit kulturen: [Schlüssel], im Spiel Ninkasi):
//   neben dem Wesen: am Ende jedes Zugs (Haken zug_ende) der Sammlerin oder der Quelle, wenn beide auf benachbarten
//     Feldern stehen (Schachbrett-Abstand 1); ohne Wahrnehmung, eine schon bekannte Form bleibt still
//   am Rest: stirbt eine Quelle, liegt auf ihrem Feld ein Gegenstand regeln.brauen.rest mit kultur: Form (Haken
//     nach_tod); ohne rest (Grundgerüst) bleibt nichts
//   eine Probe aufheben: ein Gegenstand mit kultur gibt sie jedem Wesen, das ihn aufhebt, und vergeht (Haken aufgehoben);
//     schon bekannt: kultur_bekannt
// Meldungen: kultur_gewonnen und kultur_bekannt mit wer und kultur (Bezug mit name, text und adjektive); beim ersten
//   Gewinn einer Form Wissens-EP (systeme/wissen.js).
// Veredeln (Hefen und Kulturen, Geselle): wesen.kulturgebrauch: { <Schlüssel>: portionen } zählt die nicht verdorbenen
//   Portionen je Form, auch ohne den Skill; je regeln.brauen.veredelung.portionenJeGrad ein Grad, höchstens so viele, wie
//   kultur.veredeln erlaubt (Grundwert 0). Je Grad wirken ihre Sude um wirkung Prozent stärker, und die Chance zu
//   verderben sinkt um verderben Punkte. Die wilde Flora zählt nicht. Meldung kultur_veredelt mit wer, kultur und grad.
// Mutation (göttlich): je Portion eines nicht verdorbenen Suds ein Wurf "mutation" mit kultur.mutation Prozent (Grundwert
//   0, ohne Chance kein Wurf), bis einer gelingt; dann gewinnt die Brauerin eine noch unbekannte Form der Kultur mit einem
//   zufälligen Merkmal mehr, höchstens hoechstMerkmale je Form; sie erbt den Gebrauch ihrer Mutter und gibt keine
//   Wissens-EP, wie ein Hausrezept. Meldung kultur_mutiert mit wer und kultur.

import { anmelden } from "../kern/register.js";
import { entitaetMitId, entitaetEntfernen, ausDatenErzeugen, ausDemInventarNehmen, entitaetenImUmkreis, istWesen } from "../kern/zustand.js";
import { melden, bezugAuf } from "../kern/ereignisse.js";
import { modifiziert } from "../kern/werte.js";
import { wurfGanzzahl, wurfProzent } from "../kern/wurf.js";
import { kulturGebucht } from "./wissen.js";
import { formSchluessel, formTeile, kulturBezug, kulturdatenVon, SPONTAN } from "./sud.js";

const FELDER_PLUS = { vergaerung: [0, 100], vertraegt: [0, Infinity], verderben: [-Infinity, Infinity] };
const begrenzt = (wert, [unten, oben]) => Math.max(unten, Math.min(oben, wert));

anmelden("kulturaenderungen", "plus", {
  anwenden(kultur, aenderung) {
    kultur[aenderung.feld] = begrenzt((kultur[aenderung.feld] ?? 0) + aenderung.wert, FELDER_PLUS[aenderung.feld]);
  },
  pruefen(aenderung) {
    if (!(aenderung.feld in FELDER_PLUS)) return `feld muss eines von ${Object.keys(FELDER_PLUS).join(", ")} sein`;
    return Number.isInteger(aenderung.wert) ? null : "wert muss eine ganze Zahl sein";
  },
});

anmelden("kulturaenderungen", "aroma", {
  anwenden(kultur, aenderung) {
    kultur.aromen = { ...kultur.aromen, [aenderung.achse]: Math.max(0, (kultur.aromen?.[aenderung.achse] ?? 0) + aenderung.wert) };
  },
  pruefen(aenderung, { aromaachsen }) {
    if (!aromaachsen.includes(aenderung.achse)) return `Aromaachse "${aenderung.achse}" gibt es nicht`;
    return Number.isInteger(aenderung.wert) ? null : "wert muss eine ganze Zahl sein";
  },
});

anmelden("kulturaenderungen", "modifikator", {
  anwenden(kultur, aenderung) {
    kultur.modifikatoren = [...(kultur.modifikatoren ?? []), { ...aenderung.modifikator }];
  },
  pruefen(aenderung, { wirkungsmodifikatorPruefen }) {
    return wirkungsmodifikatorPruefen(aenderung.modifikator);
  },
});

// Form, die ein Wesen als Quelle gibt, oder null
export function kulturformVon(spiel, wesen) {
  if (!wesen?.kultur) return null;
  const merkmale = (wesen.zustaende || []).map((instanz) => instanz.name).filter((name) => spiel.daten.zustaende?.[name]?.kulturmerkmal);
  return formSchluessel(wesen.kultur, merkmale);
}

const istSammlerin = (wesen) => Array.isArray(wesen?.kulturen);

// Gibt der Sammlerin eine Form; true, wenn sie neu war. still: eine bekannte Form ohne Meldung
export function kulturGewinnen(spiel, wesen, schluessel, { still = false } = {}) {
  const neu = !(wesen.kulturen || []).includes(schluessel);
  if (!neu && still) return false;
  if (neu) wesen.kulturen = [...(wesen.kulturen || []), schluessel];
  const kultur = kulturBezug(spiel.daten, schluessel);
  melden(spiel, neu ? "kultur_gewonnen" : "kultur_bekannt", { wer: bezugAuf(wesen), kultur });
  if (neu) kulturGebucht(spiel, wesen, schluessel, kultur);
  return neu;
}

// Wesen auf den Nachbarfeldern, nach ID
const nachbarwesen = (spiel, wesen) => entitaetenImUmkreis(spiel.zustand, wesen.position, 1)
  .filter((anderes) => anderes.id !== wesen.id && istWesen(anderes));

anmelden("haken", "zug_ende", (spiel, kontext) => {
  const akteur = entitaetMitId(spiel.zustand, kontext.akteurId);
  if (!akteur?.position || !istWesen(akteur)) return;
  if (istSammlerin(akteur)) {
    for (const quelle of nachbarwesen(spiel, akteur)) if (quelle.kultur) kulturGewinnen(spiel, akteur, kulturformVon(spiel, quelle), { still: true });
  }
  if (akteur.kultur) {
    const form = kulturformVon(spiel, akteur);
    for (const sammlerin of nachbarwesen(spiel, akteur)) if (istSammlerin(sammlerin)) kulturGewinnen(spiel, sammlerin, form, { still: true });
  }
});

// Rest einer gestorbenen Quelle auf ihrem letzten Feld
anmelden("haken", "nach_tod", (spiel, kontext) => {
  const quelle = entitaetMitId(spiel.zustand, kontext.zielId);
  const rest = spiel.daten.regeln.brauen?.rest;
  if (!quelle?.kultur || !rest || !kontext.position) return;
  const gegenstand = ausDatenErzeugen(spiel, "gegenstaende", rest, kontext.position);
  gegenstand.kultur = kulturformVon(spiel, quelle);
});

// Eine Probe aufheben (siehe Kopf)
anmelden("haken", "aufgehoben", (spiel, kontext) => {
  const wesen = entitaetMitId(spiel.zustand, kontext.quelleId), gegenstand = entitaetMitId(spiel.zustand, kontext.gegenstandId);
  if (!wesen || !gegenstand?.kultur) return;
  ausDemInventarNehmen(wesen, gegenstand.id);
  entitaetEntfernen(spiel.zustand, gegenstand.id);
  kulturGewinnen(spiel, wesen, gegenstand.kultur);
});

const veredelungsregeln = (spiel) => spiel.daten.regeln.brauen.veredelung;

// Veredelung einer Form an einem Wesen: { grad, hoechstGrad, bisNaechster }; bisNaechster sind die Portionen bis zum
// nächsten Grad, am höchsten null
export function veredelungVon(spiel, wesen, schluessel) {
  const { portionenJeGrad } = veredelungsregeln(spiel);
  const hoechstGrad = schluessel === SPONTAN ? 0 : Math.max(0, modifiziert(spiel, wesen, "kultur.veredeln", 0));
  const gebrauch = wesen.kulturgebrauch?.[schluessel] ?? 0;
  const grad = Math.min(hoechstGrad, Math.floor(gebrauch / portionenJeGrad));
  return { grad, hoechstGrad, bisNaechster: grad < hoechstGrad ? (grad + 1) * portionenJeGrad - gebrauch : null };
}

// Daten einer Kultur (oder der Flora), wie die Brauerin mit ihr braut: Vergärung und Verträglichkeit mit ihren
// Modifikatoren auf brauen.vergaerung und brauen.vertraegt, Verderben und Wirkung nach dem Grad der Veredelung;
// umstaende wie bei modifiziert (Schule); null, wenn es die Kultur nicht gibt
export function kulturDerBrauerin(spiel, wesen, schluessel, { flora = null, umstaende = {} } = {}) {
  const grund = kulturdatenVon(spiel.daten, schluessel, flora);
  if (!grund) return null;
  const kultur = {
    ...grund,
    vergaerung: begrenzt(modifiziert(spiel, wesen, "brauen.vergaerung", grund.vergaerung, umstaende), [0, 100]),
    vertraegt: Math.max(0, modifiziert(spiel, wesen, "brauen.vertraegt", grund.vertraegt, umstaende)),
  };
  const { grad } = veredelungVon(spiel, wesen, schluessel);
  if (!grad) return kultur;
  const { wirkung, verderben } = veredelungsregeln(spiel);
  kultur.verderben = (grund.verderben ?? 0) - grad * verderben;
  kultur.modifikatoren = [...(grund.modifikatoren ?? []), { ziel: "brauen.wirkung", art: "prozent", betrag: grad * wirkung }];
  return kultur;
}

// Chance in Prozent (0 bis 100) je Portion, dass eine Kultur beim Brauen mutiert
export const mutationsChance = (spiel, wesen) => begrenzt(modifiziert(spiel, wesen, "kultur.mutation", 0), [0, 100]);

// Formen mit einem Merkmal mehr, die das Wesen noch nicht hat, in der Reihenfolge der Daten
export function moeglicheMutationen(spiel, wesen, schluessel) {
  const { kultur, merkmale } = formTeile(schluessel);
  if (merkmale.length >= veredelungsregeln(spiel).hoechstMerkmale) return [];
  return Object.entries(spiel.daten.zustaende ?? {})
    .filter(([name, zustand]) => zustand.kulturmerkmal && !zustand.abstrakt && !merkmale.includes(name))
    .map(([name]) => formSchluessel(kultur, [...merkmale, name]))
    .filter((form) => !(wesen.kulturen || []).includes(form));
}

function mutationWuerfeln(spiel, wesen, schluessel, portionen) {
  const chance = mutationsChance(spiel, wesen);
  const formen = chance > 0 ? moeglicheMutationen(spiel, wesen, schluessel) : [];
  if (!formen.length) return;
  for (let i = 0; i < portionen; i++) {
    if (!wurfProzent(spiel, "mutation", chance)) continue;
    const form = formen[wurfGanzzahl(spiel, "mutation", 0, formen.length - 1)];
    wesen.kulturen = [...wesen.kulturen, form];
    wesen.kulturgebrauch[form] = wesen.kulturgebrauch[schluessel];
    melden(spiel, "kultur_mutiert", { wer: bezugAuf(wesen), kultur: kulturBezug(spiel.daten, form) });
    return;
  }
}

// Nach einem nicht verdorbenen Sud (systeme/brauen.js): der Gebrauch veredelt die Kultur, dann kann sie mutieren
export function kulturGebrauchen(spiel, wesen, schluessel, portionen) {
  if (schluessel === SPONTAN) return;
  const vorher = veredelungVon(spiel, wesen, schluessel).grad;
  wesen.kulturgebrauch = { ...wesen.kulturgebrauch, [schluessel]: (wesen.kulturgebrauch?.[schluessel] ?? 0) + portionen };
  const { grad } = veredelungVon(spiel, wesen, schluessel);
  if (grad > vorher) melden(spiel, "kultur_veredelt", { wer: bezugAuf(wesen), kultur: kulturBezug(spiel.daten, schluessel), grad });
  mutationWuerfeln(spiel, wesen, schluessel, portionen);
}
