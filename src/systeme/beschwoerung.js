// Beschwören und Verschwinden (siehe docs/Wirkungen.md, Zustände).
//   beschwoeren:  { wesen, anzahl?, muster?, zustand?, dauer?, ersetzt?, gefolge? } erzeugt Wesen aus den Daten auf freien Feldern des
//                 Musters (Vorgabe angrenzend um den Ursprung, in der Reihenfolge der Felder), höchstens anzahl
//                 (Vorgabe 1); sie bekommen die Fraktion der Urheberin und beschworenVon (ihnen Zugerechnetes
//                 geht an die Beschwörerin), handeln nach einer Aktion Wartezeit und tragen den Zustand
//                 (Quelle ist die Beschwörerin, dauer für den Zustand), z.B. mit gebundenAnQuelle und
//                 beimEnde "verschwinden"; höchstens bis zur Obergrenze regeln.population.hoechstWesen, darüber
//                 entsteht nichts und es kommt die Meldung "population_voll";
//                 abstammung: true (Zellteilung) gibt dem neuen Wesen den EP-Topf der Quelle (systeme/lernen.js);
//                 lebt die Urheberin nicht mehr (Auslöser an nach_tod, Zerfall), bekommen sie kein beschworenVon,
//                 aber ihre Fraktion; Vorabprüfung: "population_voll" an der Obergrenze, sonst "kein_freies_feld",
//                 wenn kein Feld des Musters frei ist (dieselben Gründe wie beim Erschaffen, systeme/allmacht.js)
//                 Kraft und Dauer wie bei zustand_setzen, mit den Tags des Effekts: "zustandskraft" der Quelle hebt LP
//                 und Schaden der Wesen (und gilt für den Zustand), "zustandsdauer_wirken" seine Dauer (Beschwörung,
//                 Geselle und Meister);
//                 ersetzt: true: frühere Beschworene derselben Urheberin und Art verschwinden vorher;
//                 gefolge: true: die Urheberin ist ihre Anführerin (ki.anfuehrerinId, ki/umherziehen.js), ohne Feind
//                 bleiben sie bei ihr
//   verschwinden: entfernt das Ziel ohne Tod: keine Meldung "tod", kein nach_tod, keine Hinterlassenschaft;
//                 Zustände, die an das Ziel als Quelle gebunden sind, enden; wirkt nicht auf Ninkasi

import { bausteinAnmelden } from "../kern/bausteine.js";
import { ausDatenErzeugen, entitaetEntfernen, anzahlWesen, alleEntitaeten } from "../kern/zustand.js";
import { hoechstwert, lebenswertName } from "../kern/werte.js";
import { akteurEinreihen } from "../kern/zeit.js";
import { melden, bezugAuf } from "../kern/ereignisse.js";
import { betretbarFuer } from "../welt/karte.js";
import { wesenAufFeld } from "../welt/geometrie.js";
import { musterFelder } from "./zielauswahl.js";
import { zustandSetzen, quelleEntfaellt, definitionVon, dauerDesMittels, kraftDerQuelle } from "./zustaende.js";
import { topfVon } from "./lernen.js";

// Freie Felder des Musters für das Wesen, in der Reihenfolge des Musters
function freieFelderFuer(spiel, kontext, parameter) {
  const auswahl = { ursprung: kontext.ursprung, zielpunkt: kontext.zielfeld ?? kontext.ursprung, quelleId: kontext.quelleId };
  const bewegung = spiel.daten.wesen[parameter.wesen].bewegung ?? "laufend";
  return musterFelder(spiel, parameter.muster ?? { art: "angrenzend" }, auswahl)
    .filter((feld) => betretbarFuer(spiel, feld.x, feld.y, bewegung) && wesenAufFeld(spiel, feld).length === 0);
}

const platzInDerPopulation = (spiel) => Math.max(0, spiel.daten.regeln.population.hoechstWesen - anzahlWesen(spiel.zustand));

function keinPlatz(spiel, kontext, parameter) {
  if (platzInDerPopulation(spiel) === 0) return "population_voll";
  if (!kontext.ursprung || freieFelderFuer(spiel, kontext, parameter).length === 0) return "kein_freies_feld";
  return null;
}

// Entfernt ein Wesen ohne Tod
function verschwindenLassen(spiel, wesen, kettentiefe) {
  melden(spiel, "verschwindet", { wer: bezugAuf(wesen) });
  entitaetEntfernen(spiel.zustand, wesen.id);
  quelleEntfaellt(spiel, wesen.id, kettentiefe);
}

function fruehereErsetzen(spiel, kontext, typ) {
  if (kontext.urheberId == null) return;
  for (const wesen of alleEntitaeten(spiel.zustand)) {
    if (wesen.typ === typ && wesen.beschworenVon === kontext.urheberId) verschwindenLassen(spiel, wesen, kontext.kettentiefe);
  }
}

// LP und Schaden nach der Kraft in Prozent, für die Lebenszeit des Wesens
function kraftGeben(spiel, wesen, kraft) {
  if (kraft === 100) return;
  const lebenswert = lebenswertName(wesen);
  wesen.modifikatoren = [...(wesen.modifikatoren || []), ...[lebenswert, "schaden"].map((ziel) => ({ ziel, art: "prozent", betrag: kraft - 100 }))];
  if (wesen.werte?.[lebenswert]) wesen.werte[lebenswert].aktuell = hoechstwert(spiel, wesen, lebenswert);
}

bausteinAnmelden("beschwoeren", { wesen: "wesen", anzahl: "ganzzahl?", muster: "muster?", zustand: "zustand?", dauer: "ganzzahl?", abstammung: "wahrheitswert?", ersetzt: "wahrheitswert?", gefolge: "wahrheitswert?" }, (spiel, kontext, parameter) => {
  if (!kontext.ursprung) return;
  const zustand = spiel.zustand;
  if (parameter.ersetzt) fruehereErsetzen(spiel, kontext, parameter.wesen);
  const kraft = kraftDerQuelle(spiel, kontext);
  const freieFelder = freieFelderFuer(spiel, kontext, parameter);
  const urheber = zustand.entitaeten[kontext.urheberId];
  const gewuenscht = Math.min(freieFelder.length, parameter.anzahl ?? 1);
  const platz = platzInDerPopulation(spiel);
  if (gewuenscht > platz) melden(spiel, "population_voll", { wesen: parameter.wesen, hoechstWesen: spiel.daten.regeln.population.hoechstWesen, ausgefallen: gewuenscht - platz });
  for (const feld of freieFelder.slice(0, Math.min(gewuenscht, platz))) {
    const beschworen = ausDatenErzeugen(spiel, "wesen", parameter.wesen, feld);
    if (kontext.urheberFraktion != null) beschworen.fraktion = kontext.urheberFraktion;
    if (urheber) beschworen.beschworenVon = urheber.id;
    if (urheber && parameter.gefolge && beschworen.ki) beschworen.ki.anfuehrerinId = urheber.id;
    kraftGeben(spiel, beschworen, kraft);
    const mutter = parameter.abstammung ? zustand.entitaeten[kontext.quelleId] : null;
    if (mutter) beschworen.topfId = topfVon(spiel, mutter);
    if (beschworen.ki) akteurEinreihen(zustand, beschworen.id, spiel.daten.aktionen?.warten ?? 100);
    melden(spiel, "beschworen", { wer: urheber ? bezugAuf(urheber) : null, was: bezugAuf(beschworen) });
    if (parameter.zustand) {
      zustandSetzen(spiel, beschworen, parameter.zustand, {
        quelleId: kontext.urheberId, urheberId: kontext.urheberId, urheberFraktion: kontext.urheberFraktion,
        dauer: dauerDesMittels(spiel, kontext, parameter.dauer ?? definitionVon(spiel, parameter.zustand).dauer), kraft, kettentiefe: kontext.kettentiefe,
      });
    }
  }
}, { vorab: keinPlatz });

bausteinAnmelden("verschwinden", {}, (spiel, kontext) => {
  const zustand = spiel.zustand;
  const ziel = zustand.entitaeten[kontext.zielId];
  if (ziel.id === zustand.spielerinId) return;
  verschwindenLassen(spiel, ziel, kontext.kettentiefe);
}, { brauchtZiel: true });
