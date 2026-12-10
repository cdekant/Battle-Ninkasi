// Nachrückende Gegner (siehe docs/Welt.md, Nachrückende Gegner; Spieldesign in docs/Spielverlauf.md, Spannungen): die
// allgemeine Uhr je Ebene, Vorbild Brogue. Von Zeit zu Zeit rückt ein Rudel nach der Population der Tiefe nach, außer
// Sicht und mit Abstand zu Ninkasi, und zieht gezielt dorthin, wo sie gerade ist; ist sie fort, zieht es umher.
// Einstellungen: regeln.nachruecken, je Ebene überschrieben mit ebenendaten.nachruecken (false schaltet es ab):
//   { abstand: [min, max] Weltticks zwischen zwei Rudeln, hoechstens: lebende Nachgerückte zugleich,
//     mindestAbstand: Felder zu Ninkasi, epFaktor: Prozent der ep, tabelle?: Population (Vorgabe die der Ebene),
//     hinweis?: true meldet jedes Nachrücken als Hinweis im Log (zum Ausprobieren im Probeinhalt) }
// Aktiv auf Ebenen mit einer Population (oder tabelle), nicht in der Arena.
// Modifikatorziele an Ninkasi (Set Unauffälligkeit, docs/Skills.md) auf die Einstellungen der Ebene als Basis:
//   "nachruecken.abstand" auf beide Grenzen des Abstands (ein neuer Wert wirkt ab dem nächsten Wurf, der laufende Rest
//   bleibt), "nachruecken.hoechstens" (mindestens 1, die Uhr steht nie still), "nachruecken.mindestAbstand".
// Stand an der Ebene: ebene.nachruecken = { rest, schlag }; rest zählt die Weltticks bis zum nächsten Rudel, schlag die
//   Rudel bisher. Er liegt an der Ebene, ruht also mit ihr (systeme/ebenen.js); angelegt beim ersten Welttick dort.
// Zufall: je Schlag ein eigener, abgeleitet aus dem Startwert mit "ebene.<tiefe>.<name>.nachruecken.<schlag>"
//   (Schlag 0 würfelt nur den ersten Abstand), so bleibt der Zufall des Spiels unberührt.
// Rudel: gezogen wie beim Bau der Ebene (welt/population.js rudelZiehen) ohne unbewegliche Wesen, höchstens so viele,
//   dass hoechstens lebende Nachgerückte und regeln.population.hoechstWesen nicht überschritten werden (darüber
//   Meldung population_voll); Felder: Boden der Ebene ohne Wesen und Fallen, nicht in Ninkasis Sicht, mindestens
//   mindestAbstand entfernt. Das Rudel ist wach, trägt nachgerueckt: true und ep x epFaktor (abgerundet); die
//   Anführerin zieht zuerst zum Wegpunkt, der Ninkasi am nächsten liegt (ki/umherziehen.js).
// Meldungen: nachgerueckt { wer (Anführerin), ids, anzahl, tiefe } (außer Sicht, im Log also still), mit hinweis dazu
//   nachruecken_hinweis { wesenart: { typ, text, anzahl } } ohne Ort.

import { anmelden } from "../kern/register.js";
import { melden, bezugAuf } from "../kern/ereignisse.js";
import { startwertAbleiten, zufallErzeugen, zufallsGanzzahl } from "../kern/zufall.js";
import { spielerin, entitaetenAuf, entitaetenMitPosition, istWesen, anzahlWesen, bewegungVon, ausDatenErzeugen } from "../kern/zustand.js";
import { akteurEinreihen } from "../kern/zeit.js";
import { modifiziert } from "../kern/werte.js";
import { abstand, feldIndex } from "../welt/karte.js";
import { kennungFuer } from "../welt/ebenenschritte.js";
import { rudelZiehen, rudelAufstellen } from "../welt/population.js";

// Wirksame Einstellungen der aktuellen Ebene oder null, wenn dort nichts nachrückt; mit Ninkasis Modifikatoren
export function nachrueckenEinstellungen(spiel) {
  const ebene = spiel.zustand.ebene;
  const ebenendaten = ebene ? spiel.daten.ebenen?.[ebene.name] : null;
  if (!ebenendaten || ebenendaten.nachruecken === false || spiel.optionen?.spielart === "arena") return null;
  const einstellungen = { ...spiel.daten.regeln.nachruecken, ...(ebenendaten.nachruecken ?? {}) };
  einstellungen.tabelle ??= ebenendaten.population?.tabelle;
  if (!einstellungen.tabelle) return null;
  const ninkasi = spielerin(spiel.zustand);
  if (ninkasi) {
    einstellungen.abstand = einstellungen.abstand.map((grenze) => modifiziert(spiel, ninkasi, "nachruecken.abstand", grenze));
    einstellungen.hoechstens = Math.max(1, modifiziert(spiel, ninkasi, "nachruecken.hoechstens", einstellungen.hoechstens));
    einstellungen.mindestAbstand = modifiziert(spiel, ninkasi, "nachruecken.mindestAbstand", einstellungen.mindestAbstand);
  }
  return { ...einstellungen, ebenendaten };
}

const zufallFuer = (spiel, schlag) => zufallErzeugen(startwertAbleiten(spiel.zustand.startwert, `ebene.${spiel.zustand.tiefe}.${spiel.zustand.ebene.name}.nachruecken.${schlag}`));
const abstandWuerfeln = (zufall, einstellungen) => zufallsGanzzahl(zufall, einstellungen.abstand[0], einstellungen.abstand[1]);

// Felder, auf die ein Rudel nachrücken darf, in fester Reihenfolge
function nachrueckfelder(spiel, einstellungen, ninkasi) {
  const zustand = spiel.zustand;
  const ebene = zustand.ebene;
  const boden = kennungFuer(spiel, { ebenendaten: einstellungen.ebenendaten }, "boden");
  const sichtbar = new Set(zustand.sichtbareFelder);
  const felder = [];
  for (let y = 0; y < ebene.hoehe; y++) {
    for (let x = 0; x < ebene.breite; x++) {
      if (ebene.felder[y][x] !== boden || sichtbar.has(feldIndex(ebene, x, y))) continue;
      if (ninkasi?.position && abstand(ninkasi.position, { x, y }) < einstellungen.mindestAbstand) continue;
      if (entitaetenAuf(zustand, x, y).some((entitaet) => istWesen(entitaet) || entitaet.falle)) continue;
      felder.push({ x, y });
    }
  }
  return felder;
}

// Nummer des Wegpunkts, der dem Feld am nächsten liegt (bei Gleichstand der frühere), oder null
function wegpunktNahe(wegpunkte, feld) {
  let bester = null;
  (wegpunkte ?? []).forEach((wegpunkt, nummer) => {
    if (bester === null || abstand(feld, wegpunkt) < abstand(feld, wegpunkte[bester])) bester = nummer;
  });
  return bester;
}

// Ein Rudel rückt nach, soweit Platz ist; gibt die neuen Wesen zurück
function rudelNachruecken(spiel, einstellungen, zufall) {
  const zustand = spiel.zustand;
  const ninkasi = spielerin(zustand);
  const lebend = entitaetenMitPosition(zustand).filter((entitaet) => entitaet.nachgerueckt && istWesen(entitaet)).length;
  const platzUhr = einstellungen.hoechstens - lebend;
  if (platzUhr <= 0) return [];
  const tabelle = spiel.daten.populationen[einstellungen.tabelle].filter((eintrag) => bewegungVon(spiel.daten.wesen[eintrag.typ]) !== "unbeweglich");
  const gezogen = rudelZiehen(spiel, tabelle, zustand.tiefe, zufall);
  if (!gezogen) return [];
  const hoechstWesen = spiel.daten.regeln.population.hoechstWesen;
  const platzPopulation = Math.max(0, hoechstWesen - anzahlWesen(zustand));
  const gewuenscht = Math.min(gezogen.rudel, platzUhr);
  if (gewuenscht > platzPopulation) melden(spiel, "population_voll", { wesen: gezogen.eintrag.typ, hoechstWesen, ausgefallen: gewuenscht - platzPopulation });
  const bau = { freieFelder: nachrueckfelder(spiel, einstellungen, ninkasi) };
  const gegnerSetzen = (typ, feld) => (feld ? ausDatenErzeugen(spiel, "wesen", typ, feld) : null);
  const { wesen } = rudelAufstellen(spiel, bau, zufall, gezogen.eintrag, Math.min(gewuenscht, platzPopulation), () => "wach", gegnerSetzen);
  for (const neu of wesen) {
    neu.nachgerueckt = true;
    if (neu.ep > 0) neu.ep = Math.floor((neu.ep * einstellungen.epFaktor) / 100);
    if (neu.ki) akteurEinreihen(zustand, neu.id, spiel.daten.aktionen?.warten ?? 100);
  }
  // die Anführerin zieht zuerst dorthin, wo Ninkasi jetzt ist (ki/umherziehen.js), danach umher
  const anfuehrerin = wesen[0];
  const ziel = ninkasi?.position ? wegpunktNahe(zustand.ebene.wegpunkte, ninkasi.position) : null;
  if (anfuehrerin?.ki && ziel !== null) anfuehrerin.ki.wanderung = { tiefe: zustand.tiefe, ziel, besucht: [] };
  return wesen;
}

anmelden("welttick", "nachruecken", (spiel) => {
  const einstellungen = nachrueckenEinstellungen(spiel);
  if (!einstellungen) return;
  const ebene = spiel.zustand.ebene;
  ebene.nachruecken ??= { rest: abstandWuerfeln(zufallFuer(spiel, 0), einstellungen), schlag: 0 };
  const stand = ebene.nachruecken;
  if (--stand.rest > 0) return;
  stand.schlag++;
  const zufall = zufallFuer(spiel, stand.schlag);
  const wesen = rudelNachruecken(spiel, einstellungen, zufall);
  stand.rest = abstandWuerfeln(zufall, einstellungen);
  if (!wesen.length) return;
  const [anfuehrerin] = wesen;
  melden(spiel, "nachgerueckt", { wer: bezugAuf(anfuehrerin), ids: wesen.map((neu) => neu.id), anzahl: wesen.length, tiefe: spiel.zustand.tiefe });
  if (einstellungen.hinweis) melden(spiel, "nachruecken_hinweis", { wesenart: { typ: anfuehrerin.typ, text: anfuehrerin.text, anzahl: wesen.length } });
});
