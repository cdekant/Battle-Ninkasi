// Nebel und Rezeptbuch (siehe docs/Sude.md, Nebel und Rezepte; Spieldesign in docs/Brauen.md, Zielgebiete und Rezepte).
// Nebel: Ninkasi kennt nur aufgedeckte Zielgebiete, zustand.wissen.zielgebiete: [name]; zu Beginn das Vorwissen aus den
//   Startoptionen (optionen.vorwissen.zielgebiete, gefüllt von der Oberfläche, siehe docs/Architektur.md, Speichern), in der Spielart "allmaechtig"
//   alle; aufgedeckt wird durch einen Treffer beim Brauen oder ein gelerntes Rezept (Meldung zielgebiet_entdeckt mit wie).
// Rezeptbuch des Laufs: zustand.rezepte = { <schluessel>: rezept }, Schlüssel der Name eines gefundenen Rezepts
//   (daten.rezepte) oder "haus:<zielgebiet>"
//   rezept: { art: "gefunden" | "haus", zielgebiet, portionen, zutaten: [{ typ, menge }], verfahren, kultur, schule?,
//             punkt, guete, gelungen }; punkt ist die gerundete Mitte des Profils, guete ihre Güte im Zielgebiet (0 außerhalb)
//   Ein Sud ist nach Rezept, wenn Kultur, Schule (ohne Angabe keine) und Verfahren gleich sind, dieselben Zutatenarten drin sind und für jede
//   Menge x Rezeptportionen = Rezeptmenge x Portionen gilt; das gefundene geht dem Hausrezept vor.
// Baustein rezept_lernen { rezept }: trägt ein gefundenes Rezept ein (Meldung rezept_gelernt oder rezept_bekannt).
// Hausrezept: ein freier Sud, der trifft, nicht verdirbt und dessen Mitte im Zielgebiet liegt, wird Hausrezept seines
//   Zielgebiets, wenn es dort keines gibt oder die Güte seiner Mitte höher ist (Meldung hausrezept bzw. hausrezept_besser).
// Rezepte des Absuds (systeme/absud.js) nennen richtung und pol statt zielgebiet, kultur, verfahren und schule:
//   im Buch { art, richtung, pol, portionen, zutaten, gelungen }, ein Hausrezept dazu grad und gelingt (Chance in
//   Prozent), Schlüssel "haus:absud:<richtung>:<pol>". Nach Rezept ist ein Absud ohne Kultur mit der Absicht des Pols
//   und den Zutaten im Verhältnis; der Kniff { absicht?, misslingen?, grad?, effekt? } wirkt in der Rechnung, der
//   Effekt beim Trinken und Werfen eines gelungenen. Hausrezept: ein gelungener freier Absud, wenn es für Richtung und
//   Pol keines gibt oder er stärker ist, bei gleicher Stärke mit besserer Chance (Meldung hausrezept_absud bzw.
//   hausrezept_absud_besser mit was, dem Getränk).
// Abwandeln (Rezeptur, Geselle; Modifikatorziel rezept.abwandeln, Prozent des Kniffs, Grundwert 0): ein Sud, der von einem
//   Rezept des Biers nur in einer Zutat abweicht, die in derselben Menge durch eine verwandte ersetzt ist (ein gemeinsamer
//   Tag), zählt als nach ihm gebraut; ein genaues Rezept geht vor. Ein abgewandeltes Hausrezept wird ersetzt, wenn die
//   Abwandlung besser ist.
// Eigene Handschrift (Rezeptur, göttlich; Modifikatorziel hausrezept.kniff, Chance in Prozent, Grundwert 0, ohne Chance kein
//   Wurf "handschrift"): ein neues oder verbessertes Hausrezept des Biers ohne Kniff bekommt einen zufälligen nach
//   regeln.brauen.handschrift: zur Hälfte { bonus } (Punkte auf das Budget), sonst { zustand, gehalt } (ein Zusatz); ein
//   verbessertes behält seinen. Meldungen handschrift_bonus und handschrift_zusatz mit wer, zielgebiet und bonus bzw. zustand

import { anmelden } from "../kern/register.js";
import { melden, bezugAuf } from "../kern/ereignisse.js";
import { bausteinAnmelden } from "../kern/bausteine.js";
import { modifiziert } from "../kern/werte.js";
import { wurfGanzzahl, wurfProzent } from "../kern/wurf.js";
import { wissenVon } from "./wissen.js";
import { epGeben } from "./lernen.js";
import { profilBerechnen, profilRunden, imZielgebiet, gueteImZielgebiet } from "./sud.js";
import { getraenkFuer, absudRechnen, wahreBeitraege } from "./absud.js";

const zielgebietBezug = (spiel, name) => ({ name, text: spiel.daten.zielgebiete[name].text });

// Namen der aufgedeckten Zielgebiete in der Reihenfolge, in der Ninkasi sie fand
export const aufgedeckteZielgebiete = (spiel) => spiel.zustand.wissen?.zielgebiete ?? [];

// Deckt ein Zielgebiet für Ninkasi auf; wie: "getroffen" | "rezept"; gibt true, wenn es neu war
export function zielgebietAufdecken(spiel, wesen, name, wie) {
  if (wesen.id !== spiel.zustand.spielerinId || !spiel.daten.zielgebiete?.[name]) return false;
  const wissen = wissenVon(spiel.zustand);
  wissen.zielgebiete ??= [];
  if (wissen.zielgebiete.includes(name)) return false;
  wissen.zielgebiete.push(name);
  melden(spiel, "zielgebiet_entdeckt", { wer: bezugAuf(wesen), zielgebiet: zielgebietBezug(spiel, name), wie });
  return true;
}

// Vorwissen beim Start: nur Zielgebiete, die es gibt, jedes einmal
anmelden("laufbeginn", "zielgebiete", (spiel) => {
  const alle = Object.keys(spiel.daten.zielgebiete ?? {});
  const vorwissen = spiel.optionen?.spielart === "allmaechtig" ? alle : (spiel.optionen?.vorwissen?.zielgebiete ?? []).filter((name) => alle.includes(name));
  wissenVon(spiel.zustand).zielgebiete = [...new Set(vorwissen)];
});

// Zutaten nach Art zusammengezählt, in der Reihenfolge ihres ersten Auftretens
export function zutatenNachArt(zutaten) {
  const mengen = new Map();
  for (const { typ, menge } of zutaten) mengen.set(typ, (mengen.get(typ) ?? 0) + menge);
  return [...mengen].map(([typ, menge]) => ({ typ, menge }));
}

// Ein Rezept des Absuds (in den Daten oder im Buch) nennt eine Richtung statt eines Zielgebiets
export const istAbsudRezept = (rezept) => rezept.richtung !== undefined;

// Passt eine Eingabe { zutaten, verfahren, kultur, portionen } zu einem Rezept des Biers
export function nachRezept(rezept, eingabe) {
  return !istAbsudRezept(rezept) && gleichesVerfahren(rezept, eingabe) && zutatenImVerhaeltnis(rezept, eingabe);
}

// Kultur, Schule und Gewürzgabe wie im Rezept
const gleichesVerfahren = (rezept, eingabe) =>
  rezept.kultur === eingabe.kultur && (rezept.schule ?? null) === (eingabe.schule ?? null) && rezept.verfahren.gewuerz === eingabe.verfahren.gewuerz;

// Passt eine Eingabe des Absuds { zutaten, portionen, absicht } zu einem Rezept des Absuds
export const nachAbsudRezept = (rezept, eingabe) => istAbsudRezept(rezept) && rezept.pol === eingabe.absicht && zutatenImVerhaeltnis(rezept, eingabe);

// Dieselben Zutatenarten, je Menge x Rezeptportionen = Rezeptmenge x Portionen
function zutatenImVerhaeltnis(rezept, eingabe) {
  const zutaten = zutatenNachArt(eingabe.zutaten);
  if (zutaten.length !== rezept.zutaten.length) return false;
  return rezept.zutaten.every(({ typ, menge }) => {
    const eigene = zutaten.find((zutat) => zutat.typ === typ);
    return Boolean(eigene) && eigene.menge * rezept.portionen === menge * eingabe.portionen;
  });
}

// Schlüssel des Rezepts im Buch, nach dem die Eingabe gebraut wird, oder null; gefundene zuerst; passt ist nachRezept
// (Bier) oder nachAbsudRezept
export function rezeptFinden(spiel, eingabe, passt = nachRezept) {
  const buch = Object.entries(spiel.zustand.rezepte ?? {});
  for (const art of ["gefunden", "haus"]) {
    const treffer = buch.find(([, rezept]) => rezept.art === art && passt(rezept, eingabe));
    if (treffer) return treffer[0];
  }
  return null;
}

// Sind zwei Zutatenarten verwandt: verschieden, mit einem gemeinsamen Tag
export const verwandt = (daten, typ, anderer) => typ !== anderer && (daten.gegenstaende[typ]?.tags ?? []).some((tag) => (daten.gegenstaende[anderer]?.tags ?? []).includes(tag));

// Prozent des Kniffs, die einer Brauerin beim Abwandeln bleiben (0 bis 100); 0: sie kann es nicht
export const abwandelnAnteil = (spiel, wesen) => Math.max(0, Math.min(100, modifiziert(spiel, wesen, "rezept.abwandeln", 0)));

// Weicht die Eingabe von einem Rezept des Biers nur in einer verwandten Zutat ab (siehe Kopf)
export function nachAbwandlung(daten, rezept, eingabe) {
  if (istAbsudRezept(rezept) || !gleichesVerfahren(rezept, eingabe)) return false;
  const typen = eingabe.zutaten.map(({ typ }) => typ);
  const ersetzt = rezept.zutaten.filter(({ typ }) => !typen.includes(typ));
  const fremde = [...new Set(typen)].filter((typ) => !rezept.zutaten.some((zutat) => zutat.typ === typ));
  if (ersetzt.length !== 1 || fremde.length !== 1 || !verwandt(daten, ersetzt[0].typ, fremde[0])) return false;
  return zutatenImVerhaeltnis({ ...rezept, zutaten: rezept.zutaten.map((zutat) => (zutat === ersetzt[0] ? { ...zutat, typ: fremde[0] } : zutat)) }, eingabe);
}

// Kniff des Rezepts im Buch mit diesem Schlüssel: der eines gefundenen aus den Daten, der eines Hausrezepts aus seiner
// Handschrift, sonst leer
export const kniffVon = (spiel, schluessel) => (spiel.zustand.rezepte?.[schluessel]?.art === "gefunden" ? spiel.daten.rezepte[schluessel].kniff : spiel.zustand.rezepte?.[schluessel]?.kniff) ?? {};

// Chance in Prozent (0 bis 100), dass ein Hausrezept einen Kniff bekommt
export const handschriftChance = (spiel, wesen) => Math.max(0, Math.min(100, modifiziert(spiel, wesen, "hausrezept.kniff", 0)));

// Würfelt den Kniff eines Hausrezepts (siehe Kopf) oder null
function handschriftWuerfeln(spiel, wesen) {
  const chance = handschriftChance(spiel, wesen);
  if (chance <= 0 || !wurfProzent(spiel, "handschrift", chance)) return null;
  const { boni, gehalt, zustaende } = spiel.daten.regeln.brauen.handschrift;
  const eines = (liste) => liste[wurfGanzzahl(spiel, "handschrift", 0, liste.length - 1)];
  if (!zustaende.length || wurfProzent(spiel, "handschrift", 50)) return { bonus: eines(boni) };
  return { zustand: eines(zustaende), gehalt };
}

// Punkt und Güte eines Rezepts: die gerundete Mitte (gerechnet, wenn keine angegeben ist) und ihre Güte im Zielgebiet (0, wenn sie nicht darin liegt)
function punktUndGuete(spiel, rezept, { vergaerung, vertraegt, extrakte } = {}, mitte = profilBerechnen(spiel.daten, { ...rezept, vergaerung, vertraegt, extrakte })) {
  const zielgebiet = spiel.daten.zielgebiete[rezept.zielgebiet];
  return { punkt: profilRunden(spiel.daten, mitte), guete: imZielgebiet(mitte, zielgebiet) ? gueteImZielgebiet(spiel.daten, mitte, zielgebiet) : 0 };
}

// Trägt ein gefundenes Rezept still ins Buch ein, ohne Meldung und ohne das Zielgebiet aufzudecken; false, wenn es schon
// dort steht (rezeptLernen, die Testkammer in systeme/allmacht.js)
export function rezeptEintragen(spiel, name) {
  const daten = spiel.daten.rezepte[name];
  const buch = (spiel.zustand.rezepte ??= {});
  if (buch[name]) return false;
  if (istAbsudRezept(daten)) {
    buch[name] = { art: "gefunden", richtung: daten.richtung, pol: daten.pol, portionen: daten.portionen, zutaten: structuredClone(daten.zutaten), gelungen: false };
    return true;
  }
  const rezept = { art: "gefunden", zielgebiet: daten.zielgebiet, portionen: daten.portionen, zutaten: structuredClone(daten.zutaten), verfahren: { ...daten.verfahren }, kultur: daten.kultur, ...(daten.schule && { schule: daten.schule }) };
  buch[name] = { ...rezept, ...punktUndGuete(spiel, rezept), gelungen: false };
  return true;
}

// Ein gefundenes Rezept ins Buch; gibt false, wenn es schon drinsteht
export function rezeptLernen(spiel, wesen, name) {
  const daten = spiel.daten.rezepte[name];
  const bezug = { name, text: daten.text };
  if (!rezeptEintragen(spiel, name)) {
    melden(spiel, "rezept_bekannt", { wer: bezugAuf(wesen), rezept: bezug });
    return false;
  }
  if (istAbsudRezept(daten)) {
    melden(spiel, "rezept_gelernt", { wer: bezugAuf(wesen), rezept: bezug });
    return true;
  }
  melden(spiel, "rezept_gelernt", { wer: bezugAuf(wesen), rezept: bezug, zielgebiet: zielgebietBezug(spiel, daten.zielgebiet) });
  zielgebietAufdecken(spiel, wesen, daten.zielgebiet, "rezept");
  return true;
}

bausteinAnmelden("rezept_lernen", { rezept: "rezept" }, (spiel, kontext, parameter) => {
  const wesen = spiel.zustand.entitaeten[kontext.zielId];
  if (wesen) rezeptLernen(spiel, wesen, parameter.rezept);
}, { brauchtZiel: true });

// Erstes Gelingen eines gefundenen Rezepts: einmal die EP aus daten.rezepte.<name>.ep
function erstesGelingen(spiel, schluessel) {
  const nach = spiel.zustand.rezepte[schluessel];
  if (nach.art !== "gefunden" || nach.gelungen) return;
  nach.gelungen = true;
  const daten = spiel.daten.rezepte[schluessel];
  epGeben(spiel, "rezept", daten.ep ?? 0, { text: daten.text });
}

// Nach einem gelungenen Sud (systeme/brauen.js): Zielgebiet aufdecken, erstes Gelingen eines gefundenen Rezepts,
// Hausrezept anlegen oder verbessern; gibt den Schlüssel des Hausrezepts, wenn der Sud eines wurde, sonst null
export function nachDemSud(spiel, wesen, vorbereitet, zielgebiet) {
  zielgebietAufdecken(spiel, wesen, zielgebiet, "getroffen");
  const buch = (spiel.zustand.rezepte ??= {});
  const nach = vorbereitet.rezept ? buch[vorbereitet.rezept] : null;
  if (nach?.zielgebiet === zielgebiet) erstesGelingen(spiel, vorbereitet.rezept);
  const hausAbgewandelt = nach?.art === "haus" && vorbereitet.kniffanteil !== undefined;
  if ((nach && !hausAbgewandelt) || wesen.id !== spiel.zustand.spielerinId) return null;
  const eingabe = vorbereitet.eingabe;
  const rezept = { art: "haus", zielgebiet, portionen: eingabe.portionen, zutaten: zutatenNachArt(eingabe.zutaten), verfahren: { ...eingabe.verfahren }, kultur: eingabe.kultur, ...(eingabe.schule && { schule: eingabe.schule }) };
  const { punkt, guete } = punktUndGuete(spiel, rezept, eingabe, vorbereitet.nachgesteuert ? vorbereitet.mitte : undefined);
  const schluessel = `haus:${zielgebiet}`, bisher = buch[schluessel];
  if (guete === 0 || (bisher && bisher.guete >= guete)) return null;
  const neuerKniff = bisher?.kniff ? null : handschriftWuerfeln(spiel, wesen);
  const kniff = bisher?.kniff ?? neuerKniff;
  buch[schluessel] = { ...rezept, punkt, guete, gelungen: true, ...(kniff && { kniff }) };
  melden(spiel, bisher ? "hausrezept_besser" : "hausrezept", { wer: bezugAuf(wesen), zielgebiet: zielgebietBezug(spiel, zielgebiet) });
  if (neuerKniff?.bonus) melden(spiel, "handschrift_bonus", { wer: bezugAuf(wesen), zielgebiet: zielgebietBezug(spiel, zielgebiet), bonus: neuerKniff.bonus });
  else if (neuerKniff) melden(spiel, "handschrift_zusatz", { wer: bezugAuf(wesen), zielgebiet: zielgebietBezug(spiel, zielgebiet), zustand: neuerKniff.zustand });
  return schluessel;
}

// Nach einem gelungenen Absud (systeme/brauen.js): erstes Gelingen eines gefundenen Rezepts, Hausrezept je Richtung
// und Pol anlegen oder verbessern (siehe Kopf)
export function nachDemAbsud(spiel, wesen, vorbereitet) {
  const buch = (spiel.zustand.rezepte ??= {});
  if (vorbereitet.rezept) erstesGelingen(spiel, vorbereitet.rezept);
  if (vorbereitet.rezept || wesen.id !== spiel.zustand.spielerinId) return;
  const { wahr, eingabe } = vorbereitet;
  const schluessel = `haus:absud:${wahr.fuehrend}:${eingabe.absicht}`, bisher = buch[schluessel];
  const besser = !bisher || wahr.grad > bisher.grad || (wahr.grad === bisher.grad && wahr.chancen.gelungen > bisher.gelingt);
  if (!besser) return;
  buch[schluessel] = { art: "haus", richtung: wahr.fuehrend, pol: eingabe.absicht, portionen: eingabe.portionen, zutaten: zutatenNachArt(eingabe.zutaten), grad: wahr.grad, gelingt: wahr.chancen.gelungen, gelungen: true };
  const typ = getraenkFuer(spiel.daten, wahr.fuehrend, eingabe.absicht);
  melden(spiel, bisher ? "hausrezept_absud_besser" : "hausrezept_absud", { wer: bezugAuf(wesen), was: { typ, text: spiel.daten.gegenstaende[typ].text } });
}

// Rechnung eines Rezepts des Absuds im Buch für ein Wesen heute: mit den wahren Beiträgen und dem Kniff eines
// gefundenen (systeme/absud.js absudRechnen), für Rezeptbuch und Rezeptliste
export function absudRezeptRechnen(spiel, wesen, schluessel) {
  const rezept = spiel.zustand.rezepte[schluessel];
  const eingabe = { zutaten: rezept.zutaten, portionen: rezept.portionen, absicht: rezept.pol };
  return absudRechnen(spiel, wesen, eingabe, (typ) => wahreBeitraege(spiel, typ), kniffVon(spiel, schluessel));
}
