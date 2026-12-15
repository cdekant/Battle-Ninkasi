// Ausrüstung (siehe docs/Gegenstaende.md, Ausrüstung): Plätze, anlegen und ablegen, Modifikatoren, Waffen, Sets.
// Plätze am Wesen: plaetze: { hand: 2, kopf: 1, brust: 1, beine: 1, hals: 1, finger: 2 } (Namen aus
//   regeln.ausruestung.plaetze); angelegt ist, was in ausgeruestet: [IDs] steht, der Gegenstand bleibt im Inventar.
// Gegenstand: ausruestung: { platz, belegt?, zeit?, ausweichabzug?, angriffe?, modifikatoren?, ausloeser?, faehigkeiten? },
//   dazu tags für Sets und die Art der Rüstung (ruestung_leicht, ruestung_schwer)
//   belegt:        so viele Stellen des Platzes (Vorgabe 1), ein Zweihänder belegt beide Hände
//   zeit:          Zeiteinheiten, um dieses Stück an- oder abzulegen (Vorgabe die Kosten anlegen bzw. ablegen der
//                  Trägerin); ein Waffenwechsel kostet so die Summe der Stücke, die ab- und angelegt werden
//   ausweichabzug: so viele Punkte weniger Ausweichen, solange das Stück angelegt ist (systeme/kampf.js kampfwert);
//                  Modifikatoren auf ausweichabzug.<tag> für jeden Tag des Stücks mindern ihn (Rüstungsskills, Zweihand),
//                  nie unter 0; ein Nachteil, er bleibt bei Verschleiß voll
//   schild:        { blocken, gegen } ein Schild (Tag schild in den Daten): blocken Punkte gegen Angriffe mit einem Tag
//                  aus gegen (schildBlocken), zum Kampfwert blocken im Trefferwurf (systeme/kampf.js); siehe Schilde unten
//   Tags des Stücks (tagsDesStuecks): die aus den Daten, dazu zweihand für eine Waffe mit belegt 2, für alle Ziele
//                  nach Tags (gewicht, ausweichabzug, anforderung in systeme/skills.js)
// Rüstung: ein Stück mit einem Tag aus regeln.ausruestung.verlangsamungJeKg (Art der Rüstung). Angelegt zählt es nicht
//   zur Last (systeme/inventar.js lastVon), sondern bremst jede Aktion (kern/spiel.js zeitkosten) um sein gefühltes
//   Gewicht mal den Faktor seiner Art (Zehntelprozent je kg); das gefühlte Gewicht folgt aus Modifikatoren auf
//   gewicht.<tag> für jeden Tag des Stücks (Rüstungsskills), nie unter 0. Im Gepäck zählt das volle Gewicht zur Last.
//   angriffe:      Angriffsprofile; angelegte Waffen ersetzen die eigenen Profile des Wesens (die Faust), zwei Waffen
//                  sind zwei Profile (die Aktion kostet so viel wie das langsamste, systeme/kampf.js angriffeVon)
//                  Handhabung: Profile mit dem Tag nahkampf bekommen einen Tag nach dem, was die Hände halten
//                  (TAGS_DER_HANDHABUNG, nie in den Daten): zweihand für eine Waffe, die beide Hände belegt, zwei_waffen
//                  für zwei Waffen, einhand_frei für eine einhändige Waffe neben einer leeren Hand; eine Fackel ist eine
//                  Waffe, eine Laterne nicht, macht die Hand aber auch nicht frei; bei zwei Waffen dazu erste_hand bzw.
//                  zweite_hand (TAGS_DER_HAENDE, nach der Reihenfolge des Anlegens)
// Abzug der zweiten Hand (Modifikatorquelle "handhabung", Quelle "handhabung"): mit zwei Waffen trifft die zweite
//   schlechter und schwächer (genauigkeit und schaden mit dem Tag zweite_hand), die ganze Aktion kostet mehr (kosten.nahkampf
//   mit dem Tag zwei_waffen), je um regeln.kampf.zweiteHand in Prozent; Modifikatoren auf zweiteHand.<abzug> mindern
//   den Abzug selbst, nie unter 0 (Set Zwei Waffen, daten/skills.js)
//   modifikatoren: wirken, solange der Gegenstand angelegt ist (Modifikatorquelle "ausruestung", Quelle
//                  "ausruestung:<id>"), z.B. Rüstung, Abzug aufs Ausweichen, Set-Boni mit wenn traegt_tag
//   ausloeser:     gelten für die Trägerin, nach ihren eigenen und denen ihrer Zustände (kern/ausloeser.js)
//   faehigkeiten:  ["name"] gewährt, solange der Gegenstand angelegt ist (Fähigkeitsquelle "ausruestung", Quelle
//                  "ausruestung:<id>", systeme/faehigkeiten.js); im Gepäck wirkt ein Gegenstand nicht
// Befehle: { art: "anlegen", gegenstandId } legt an; ist der Platz voll, legt derselbe Befehl die ältesten Gegenstände
//   dort ab, bis genug frei ist (tauschen), und kostet beides (aktionen.anlegen plus je aktionen.ablegen);
//   { art: "ablegen", gegenstandId } kostet die zeit des Stücks. Ablehnungen: nicht_im_gepaeck, nicht_anlegbar, schon_angelegt, kein_platz,
//   nicht_angelegt, verflucht. Haken gegenstand_benutzt mit art "anlegen" bzw. "ablegen".
// Waffenwechsel: ist unter den Stücken, die ein Befehl an- oder ablegt, eine Waffe (angriffe oder schuss), geben beide
//   Befehle umstaende.tags ["waffenwechsel"] an die Zeitkosten, mit einer Fern- und einer Nahkampfwaffe dazu "fern_nah"
//   (wechselTags), und letzteAktion "waffenwechsel" (Bedingung letzte_aktion, systeme/modifikatoren.js). Ohne Zeit ist
//   der Wechsel, wenn Modifikatoren auf "wechselOhneZeit" (Basis 0) über 0 ergeben, die Abklingzeit vorbei ist (Merker
//   wechselBereitAb, Zeitpunkt) und seit der letzten Aktion mit Zeit nichts ohne Zeit geschah (ohneZeitGenutzt, kern/spiel.js);
//   die Abklingzeit ist regeln.kampf.wechselAbklingzeit mit Modifikatoren auf abklingzeit mit dem Tag waffenwechsel.
//   Alles für das Set Waffenwechsel (daten/skills.js).
// Fluch: verflucht: true am Gegenstand; angelegt lässt er sich weder ablegen noch fallen lassen, werfen oder beim
//   Anlegen wegtauschen (Ablehnung verflucht); bekannt wird der Fluch erst beim Anlegen (fluchBekannt, Meldung
//   fluch_entdeckt). Baustein fluch_aufheben nimmt die Flüche der angelegten Gegenstände des Ziels.
// Haltbarkeit (systeme/verschleiss.js): ein angefressener Gegenstand wirkt schwächer, seine Vorteile sinken im
//   Verhältnis der Haltbarkeit (haltbarkeitProzent), Nachteile bleiben voll.

import { anmelden } from "../kern/register.js";
import { melden, bezugAuf, hakenAusloesen } from "../kern/ereignisse.js";
import { entitaetMitId, plaetzeVon, grundkostenVon } from "../kern/zustand.js";
import { modifikatorSkaliert, modifiziert } from "../kern/werte.js";
import { bausteinAnmelden } from "../kern/bausteine.js";
import { bedingungAnmelden } from "./modifikatoren.js";

// Angelegte Gegenstände; einer ohne Komponente ausruestung (nur in einem kaputten Zustand möglich) zählt nicht
export function ausgeruestete(spiel, wesen) {
  return (wesen.ausgeruestet || []).map((id) => entitaetMitId(spiel.zustand, id)).filter((gegenstand) => gegenstand?.ausruestung);
}

export function istAngelegt(wesen, gegenstandId) {
  return (wesen.ausgeruestet || []).includes(gegenstandId);
}

const belegtVon = (gegenstand) => gegenstand.ausruestung.belegt ?? 1;

// Tags eines Stücks für die Modifikatorziele: die aus den Daten, dazu zweihand für eine Waffe, die beide Hände belegt
// (errechnet wie die Handhabung, in den Daten verboten; Zweihand in daten/skills.js)
export function tagsDesStuecks(gegenstand) {
  const tags = gegenstand.tags || [];
  return gegenstand.ausruestung && belegtVon(gegenstand) >= 2 && istNahkampfwaffe(gegenstand) ? [...tags, "zweihand"] : tags;
}

// Modifikatorziele je Tag eines Stücks, z.B. gewicht.ruestung_leicht oder ausweichabzug.zweihand
export const zieleNachTags = (gegenstand, ziel) => tagsDesStuecks(gegenstand).map((tag) => `${ziel}.${tag}`);

// Zeiteinheiten, um ein Stück anzulegen oder abzulegen (art "anlegen" oder "ablegen")
export function wechselzeit(spiel, wesen, gegenstand, art) {
  return gegenstand.ausruestung.zeit ?? grundkostenVon(spiel, wesen, art);
}

// Art der Rüstung eines Stücks: der erste seiner Tags mit einem Faktor in regeln.ausruestung.verlangsamungJeKg
export function ruestungsartVon(spiel, gegenstand) {
  const faktoren = spiel.daten.regeln.ausruestung.verlangsamungJeKg || {};
  return (gegenstand.tags || []).find((tag) => faktoren[tag] !== undefined);
}

// Ob ein Stück zur Last der Trägerin zählt: alles außer angelegter Rüstung, die bremst auf eigene Weise
export function zaehltZurLast(spiel, traegerin, gegenstand) {
  return !(istAngelegt(traegerin, gegenstand.id) && ruestungsartVon(spiel, gegenstand));
}

// Gefühltes Gewicht eines Stücks in Gramm für diese Trägerin, nach den Modifikatoren auf gewicht.<tag>
export function gefuehltesGewicht(spiel, traegerin, gegenstand) {
  const gewicht = gegenstand.gewicht ?? 0;
  if (!gewicht || !tagsDesStuecks(gegenstand).length) return gewicht;
  return Math.max(0, modifiziert(spiel, traegerin, zieleNachTags(gegenstand, "gewicht"), gewicht));
}

// Verlangsamung eines Rüstungsstücks in Prozent für diese Trägerin: gefühltes Gewicht mal Faktor der Art (0 ohne)
export function verlangsamungDes(spiel, wesen, gegenstand) {
  const art = gegenstand.ausruestung && ruestungsartVon(spiel, gegenstand);
  if (!art) return 0;
  return Math.round((gefuehltesGewicht(spiel, wesen, gegenstand) * spiel.daten.regeln.ausruestung.verlangsamungJeKg[art]) / 10000);
}

// Aufschlag in Prozent auf jede Aktion aus der angelegten Rüstung (0 ohne)
export function verlangsamungVon(spiel, wesen) {
  if (!wesen?.ausgeruestet?.length) return 0;
  return ausgeruestete(spiel, wesen).reduce((summe, gegenstand) => summe + verlangsamungDes(spiel, wesen, gegenstand), 0);
}

// Abzug eines Stücks aufs Ausweichen in Punkten für diese Trägerin, nach den Modifikatoren je Tag (0 ohne)
export function ausweichabzugDes(spiel, wesen, gegenstand) {
  const grundwert = gegenstand.ausruestung?.ausweichabzug;
  return grundwert ? Math.max(0, modifiziert(spiel, wesen, zieleNachTags(gegenstand, "ausweichabzug"), grundwert)) : 0;
}

// Abzug aufs Ausweichen aus allem Angelegten (0 ohne)
export function ausweichabzugVon(spiel, wesen) {
  if (!wesen?.ausgeruestet?.length) return 0;
  return ausgeruestete(spiel, wesen).reduce((summe, gegenstand) => summe + ausweichabzugDes(spiel, wesen, gegenstand), 0);
}

// Schilde (siehe docs/Gegenstaende.md, Ausrüstung): ein angelegtes Stück mit schild { blocken, gegen } blockt Angriffe,
// die einen Tag aus gegen tragen (heute nahkampf, fernkampf, wurf, geschoss); Strahlen (Tag strahl, etwa der Laser)
// nur, wenn gegen auch strahl nennt, so halten besondere Schilde über ihre Daten auch Magie, Psi und Strahlen ab.
// Die Punkte kommen zum Kampfwert blocken (ein Wurf, systeme/kampf.js trefferwurf); Modifikatoren auf blocken.schild
// heben sie (Schildkampf, daten/skills.js), Verschleiß senkt sie wie jeden Vorteil. Gewicht und Verlangsamung über die
// Art schild in regeln.ausruestung.verlangsamungJeKg, gemindert über gewicht.schild und ausweichabzug.schild
export function blocktSchild(gegenstand, tags = []) {
  const gegen = gegenstand.ausruestung?.schild?.gegen;
  if (!gegen) return false;
  if (tags.includes("strahl") && !gegen.includes("strahl")) return false;
  return tags.some((tag) => gegen.includes(tag));
}

// Blocken aller angelegten Schilde in Punkten gegen einen Angriff mit diesen Tags (0 ohne)
export function schildBlocken(spiel, wesen, umstaende = {}) {
  if (!wesen?.ausgeruestet?.length) return 0;
  let summe = 0;
  for (const gegenstand of ausgeruestete(spiel, wesen)) {
    if (!blocktSchild(gegenstand, umstaende.tags)) continue;
    const grundwert = Math.floor((gegenstand.ausruestung.schild.blocken * haltbarkeitProzent(gegenstand)) / 100);
    summe += Math.max(0, modifiziert(spiel, wesen, "blocken.schild", grundwert, umstaende));
  }
  return summe;
}

// Ob ein Fluch das Wesen hindert, den Gegenstand loszuwerden (nur angelegt wirkt er)
export function fluchHindert(spiel, wesen, gegenstandId) {
  return istAngelegt(wesen, gegenstandId) && Boolean(entitaetMitId(spiel.zustand, gegenstandId)?.verflucht);
}

// Haltbarkeit in Prozent des Höchstwerts, abgerundet; ohne Haltbarkeit 100
export function haltbarkeitProzent(gegenstand) {
  const haltbarkeit = gegenstand.haltbarkeit;
  if (!haltbarkeit) return 100;
  return Math.floor(((haltbarkeit.aktuell ?? haltbarkeit.hoechstens) * 100) / haltbarkeit.hoechstens);
}

// Vorteil heißt: plus und prozent über 0, mal über 100; nur Vorteile sinken mit der Haltbarkeit
const istVorteil = ({ art, betrag }) => ((art === "plus" || art === "prozent") && betrag > 0) || (art === "mal" && betrag > 100);

// Angelegte Gegenstände auf einem Platz, in der Reihenfolge des Anlegens (älteste zuerst)
function aufDemPlatz(spiel, wesen, platz) {
  return ausgeruestete(spiel, wesen).filter((gegenstand) => gegenstand.ausruestung.platz === platz);
}

// Belegung der Plätze für die Anzeige: { <platz>: [gegenstand | null] } mit so vielen Stellen, wie das Wesen hat, in
// der Reihenfolge des Anlegens; ein Stück mit belegt 2 (Zweihänder) steht auf beiden Stellen
export function belegungDerPlaetze(spiel, wesen) {
  const belegung = {};
  for (const [platz, stellen] of Object.entries(plaetzeVon(wesen))) {
    const reihe = aufDemPlatz(spiel, wesen, platz).flatMap((gegenstand) => Array(belegtVon(gegenstand)).fill(gegenstand)).slice(0, stellen);
    belegung[platz] = [...reihe, ...Array(stellen - reihe.length).fill(null)];
  }
  return belegung;
}

// Was abgelegt werden muss, damit der Gegenstand passt (älteste zuerst), oder null, wenn er nie passt
export function zuTauschen(spiel, wesen, gegenstand) {
  const { platz } = gegenstand.ausruestung;
  const stellen = plaetzeVon(wesen)[platz] ?? 0;
  if (belegtVon(gegenstand) > stellen) return null;
  const dort = aufDemPlatz(spiel, wesen, platz);
  let frei = stellen - dort.reduce((summe, angelegt) => summe + belegtVon(angelegt), 0);
  const weg = [];
  for (const angelegt of dort) {
    if (frei >= belegtVon(gegenstand)) break;
    weg.push(angelegt);
    frei += belegtVon(angelegt);
  }
  return weg;
}

function benutztMelden(spiel, wesen, gegenstand, art) {
  hakenAusloesen(spiel, "gegenstand_benutzt", { quelleId: wesen.id, zielId: wesen.id, gegenstandId: gegenstand.id, art, kettentiefe: 0 });
}

// Legt einen Gegenstand aus dem Gepäck an, ohne Zeit, Meldung und Haken, und ohne etwas zu verdrängen (Ausstattung beim
// Erzeugen, systeme/inventar.js); gibt einen Grund zurück, wenn es nicht geht, sonst null
export function anlegenOhneZeit(spiel, wesen, gegenstand) {
  if (!gegenstand.ausruestung) return "nicht_anlegbar";
  const weg = zuTauschen(spiel, wesen, gegenstand);
  if (!weg || weg.length) return "kein_platz";
  (wesen.ausgeruestet ??= []).push(gegenstand.id);
  return null;
}

function abnehmen(spiel, wesen, gegenstand) {
  wesen.ausgeruestet = wesen.ausgeruestet.filter((id) => id !== gegenstand.id);
  melden(spiel, "abgelegt", { wer: bezugAuf(wesen), was: bezugAuf(gegenstand) });
  benutztMelden(spiel, wesen, gegenstand, "ablegen");
}

anmelden("befehle", "anlegen", {
  pruefen(spiel, akteur, befehl) {
    if (!(akteur.inventar || []).includes(befehl.gegenstandId)) return "nicht_im_gepaeck";
    const gegenstand = entitaetMitId(spiel.zustand, befehl.gegenstandId);
    if (!gegenstand?.ausruestung) return "nicht_anlegbar";
    if (istAngelegt(akteur, gegenstand.id)) return "schon_angelegt";
    const weg = zuTauschen(spiel, akteur, gegenstand);
    if (!weg) return "kein_platz";
    return weg.some((angelegt) => angelegt.verflucht) ? "verflucht" : null;
  },
  ausfuehren(spiel, akteur, befehl) {
    const gegenstand = entitaetMitId(spiel.zustand, befehl.gegenstandId);
    const weg = zuTauschen(spiel, akteur, gegenstand);
    for (const angelegt of weg) abnehmen(spiel, akteur, angelegt);
    if (!akteur.ausgeruestet) akteur.ausgeruestet = [];
    akteur.ausgeruestet.push(gegenstand.id);
    melden(spiel, "angelegt", { wer: bezugAuf(akteur), was: bezugAuf(gegenstand) });
    // ein Fluch zeigt sich erst, wenn es zu spät ist (Vorbild NetHack)
    if (gegenstand.verflucht && !gegenstand.fluchBekannt) {
      gegenstand.fluchBekannt = true;
      melden(spiel, "fluch_entdeckt", { wer: bezugAuf(akteur), was: bezugAuf(gegenstand) });
    }
    benutztMelden(spiel, akteur, gegenstand, "anlegen");
    const grundkosten = weg.reduce((summe, abgelegt) => summe + wechselzeit(spiel, akteur, abgelegt, "ablegen"), wechselzeit(spiel, akteur, gegenstand, "anlegen"));
    return ergebnisDesWechsels(spiel, akteur, { aktion: "anlegen", grundkosten }, [gegenstand, ...weg]);
  },
});

anmelden("befehle", "ablegen", {
  pruefen(spiel, akteur, befehl) {
    if (!istAngelegt(akteur, befehl.gegenstandId)) return "nicht_angelegt";
    return fluchHindert(spiel, akteur, befehl.gegenstandId) ? "verflucht" : null;
  },
  ausfuehren(spiel, akteur, befehl) {
    const gegenstand = entitaetMitId(spiel.zustand, befehl.gegenstandId);
    abnehmen(spiel, akteur, gegenstand);
    return ergebnisDesWechsels(spiel, akteur, { aktion: "ablegen", grundkosten: wechselzeit(spiel, akteur, gegenstand, "ablegen") }, [gegenstand]);
  },
});

const istNahkampfwaffe = (gegenstand) => (gegenstand.ausruestung.angriffe?.length ?? 0) > 0;
const istFernwaffe = (gegenstand) => Boolean(gegenstand.ausruestung.schuss);

// Tags eines Wechsels dieser Stücke (an- und abgelegte zusammen): [] ohne Waffe, sonst waffenwechsel, dazu fern_nah,
// wenn eine Fern- und eine Nahkampfwaffe dabei sind
export function wechselTags(stuecke) {
  const fern = stuecke.some(istFernwaffe), nah = stuecke.some(istNahkampfwaffe);
  if (!fern && !nah) return [];
  return fern && nah ? ["waffenwechsel", "fern_nah"] : ["waffenwechsel"];
}

// Ob der Wechsel ohne Zeit geht; wenn ja, beginnt die Abklingzeit
function wechselOhneZeit(spiel, akteur) {
  if (akteur.ohneZeitGenutzt || modifiziert(spiel, akteur, "wechselOhneZeit", 0) <= 0) return false;
  if ((akteur.wechselBereitAb ?? 0) > spiel.zustand.zeit) return false;
  const abklingzeit = Math.max(0, modifiziert(spiel, akteur, "abklingzeit", spiel.daten.regeln.kampf.wechselAbklingzeit, { tags: ["waffenwechsel"] }));
  akteur.wechselBereitAb = spiel.zustand.zeit + abklingzeit;
  return true;
}

function ergebnisDesWechsels(spiel, akteur, ergebnis, stuecke) {
  const tags = wechselTags(stuecke);
  if (!tags.length) return ergebnis;
  const wechsel = { ...ergebnis, umstaende: { tags }, letzteAktion: "waffenwechsel" };
  return wechselOhneZeit(spiel, akteur) ? { ...wechsel, ohneZeit: true } : wechsel;
}

// Modifikatoren der angelegten Gegenstände; angefressene geben weniger Vorteil (Skalierung wie bei den Zuständen)
anmelden("modifikatorquellen", "ausruestung", (spiel, wesen) => {
  if (!wesen.ausgeruestet?.length) return [];
  const ergebnis = [];
  for (const gegenstand of ausgeruestete(spiel, wesen)) {
    const prozent = haltbarkeitProzent(gegenstand);
    for (const modifikator of gegenstand.ausruestung.modifikatoren || []) {
      const wirksam = prozent < 100 && istVorteil(modifikator) ? modifikatorSkaliert(modifikator, prozent) : modifikator;
      ergebnis.push({ ...wirksam, quelle: `ausruestung:${gegenstand.id}` });
    }
  }
  return ergebnis;
});

// Nimmt die Flüche aller angelegten Gegenstände des Ziels (Weihwasser, Segen einer Nebengottheit); Meldung fluch_aufgehoben
bausteinAnmelden("fluch_aufheben", {}, (spiel, kontext) => {
  const ziel = entitaetMitId(spiel.zustand, kontext.zielId);
  if (!ziel) return;
  for (const gegenstand of ausgeruestete(spiel, ziel)) {
    if (!gegenstand.verflucht) continue;
    delete gegenstand.verflucht;
    delete gegenstand.fluchBekannt;
    melden(spiel, "fluch_aufgehoben", { wer: bezugAuf(ziel), was: bezugAuf(gegenstand) });
  }
}, { brauchtZiel: true });

// Nahkampfwaffen in den Händen in der Reihenfolge des Anlegens, für das Parieren (systeme/kampf.js)
export function nahkampfwaffenInDerHand(spiel, wesen) {
  return aufDemPlatz(spiel, wesen, "hand").filter(istNahkampfwaffe);
}

export const TAGS_DER_HANDHABUNG = ["zweihand", "zwei_waffen", "einhand_frei"];
// Tags der Hände bei zwei Waffen, nie in den Daten (die zweite auch für eine dritte und jede weitere Waffe)
export const TAGS_DER_HAENDE = ["erste_hand", "zweite_hand"];

// Tag der Handhabung nach dem, was die Hände halten, oder null (etwa Waffe und Laterne)
export function handhabungVon(spiel, wesen) {
  const inDenHaenden = aufDemPlatz(spiel, wesen, "hand");
  const waffen = inDenHaenden.filter(istNahkampfwaffe);
  if (waffen.some((waffe) => belegtVon(waffe) >= 2)) return "zweihand";
  if (waffen.length >= 2) return "zwei_waffen";
  const stellen = plaetzeVon(wesen).hand ?? 0;
  if (waffen.length === 1 && inDenHaenden.length === 1 && stellen >= 2) return "einhand_frei";
  return null;
}

// Bedingung handhabung { tag }: die Hände halten, was der Tag sagt, für Werte ohne die Tags des Angriffs (Ausweichen,
// Parieren), z.B. Fechten (daten/skills.js) mit einhand_frei
bedingungAnmelden("handhabung", { tag: TAGS_DER_HANDHABUNG }, (spiel, entitaet, { tag }) => handhabungVon(spiel, entitaet) === tag);

// Die Angriffsprofile angelegter Waffen in der Reihenfolge des Anlegens oder null ohne Waffe; Profile mit dem Tag
// nahkampf als Kopie mit dem Tag der Handhabung, bei zwei Waffen dazu dem Tag ihrer Hand
export function waffenprofile(spiel, wesen) {
  if (!wesen.ausgeruestet?.length) return null;
  // jedes Profil kennt seine Waffe (gegenstandId), für den Anstrich (systeme/bestreichen.js)
  const profile = ausgeruestete(spiel, wesen).flatMap((gegenstand) => (gegenstand.ausruestung.angriffe || []).map((profil) => ({ ...profil, gegenstandId: gegenstand.id })));
  if (!profile.length) return null;
  const handhabung = handhabungVon(spiel, wesen);
  if (!handhabung) return profile;
  const haende = handhabung === "zwei_waffen" ? nahkampfwaffenInDerHand(spiel, wesen).map((waffe) => waffe.id) : [];
  return profile.map((profil) => {
    if (!profil.tags?.includes("nahkampf")) return profil;
    const hand = haende.indexOf(profil.gegenstandId);
    const tags = hand < 0 ? [...profil.tags, handhabung] : [...profil.tags, handhabung, TAGS_DER_HAENDE[Math.min(hand, 1)]];
    return { ...profil, tags };
  });
}

// Modifikatorquelle "handhabung": der Abzug der zweiten Hand bei zwei Waffen, gemindert durch Modifikatoren auf
// zweiteHand.<abzug> (ohne diese Quelle abgefragt)
anmelden("modifikatorquellen", "handhabung", (spiel, wesen) => {
  if (!wesen.ausgeruestet?.length || handhabungVon(spiel, wesen) !== "zwei_waffen") return [];
  const abzuege = spiel.daten.regeln.kampf.zweiteHand;
  const abzug = (name) => Math.max(0, modifiziert(spiel, wesen, `zweiteHand.${name}`, abzuege[name], { ohneQuelle: "handhabung" }));
  const ergebnis = [
    { ziel: "genauigkeit", tag: "zweite_hand", art: "prozent", betrag: -abzug("genauigkeit") },
    { ziel: "schaden", tag: "zweite_hand", art: "prozent", betrag: -abzug("schaden") },
    { ziel: "kosten.nahkampf", tag: "zwei_waffen", art: "prozent", betrag: abzug("kosten") },
  ];
  return ergebnis.filter((modifikator) => modifikator.betrag !== 0).map((modifikator) => ({ ...modifikator, quelle: "handhabung" }));
});

// Fähigkeiten der angelegten Gegenstände, in der Reihenfolge des Anlegens
anmelden("faehigkeitsquellen", "ausruestung", (spiel, wesen) => {
  if (!wesen.ausgeruestet?.length) return [];
  return ausgeruestete(spiel, wesen).flatMap((gegenstand) => (gegenstand.ausruestung.faehigkeiten || [])
    .map((faehigkeit) => ({ faehigkeit, quelle: `ausruestung:${gegenstand.id}`, gegenstandId: gegenstand.id })));
});
