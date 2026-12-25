// Räumender Bot (siehe docs/Entwicklung.md, Bot und Werkzeuge): Ninkasi räumt eine Ebene gezielt, um das EP-Budget
// und die Härte einer Ebene zu messen (Ziel in docs/Charakter.md, Anfangsbalance). Anders als der Zufallsbot
// (werkzeuge/bot.js) spielt er so gut, wie es die Bausteine der Eingabe und der Taktik erlauben.
// Aufruf: node werkzeuge/raeumen.js [Läufe=20] [erster Startwert=1] [--ebenen n] [--rasten prozent] [--tiefe n]
//           [--muster a,b] [--ep n] [--pegel n,m] [--json datei] [--faeden n] [--ohne-nachspielen]
//   --tiefe: Starttiefe statt der des Inhalts. --muster: Ninkasi nach Mustern der Arena (datenproben/arenamuster.js) mit
//   Eigenschaften, Ausstattung, Fähigkeiten und Taktik; sie verteilt zu Beginn --ep (Vorgabe 2500) über Befehle lernen
//   und beginnt mit vollen LP. --pegel: fester Pegel in Hundertstel ‰, nach jedem Welttick wieder gesetzt, was sie auch
//   trinkt; so misst der Bot, welcher Pegel wem nützt, unabhängig vom Vorrat an Bier. Mehrere Muster oder Pegel geben
//   eine Vergleichstabelle mit einer Zeile je Paar.
//
// Vorgehen je Zug, in dieser Reihenfolge:
//   1. ein Feind ist wahrgenommen: der Befehl der Taktik fernkampf (ki/taktik.js: trinkt unter 40 % LP, wirft auf
//      Abstand, sonst Nahkampf); wartet sie mehrmals, weil der Weg nur über eine Gefahr führt, geht der Bot darüber
//   2. kein Feind, durstig (systeme/durst.js): ein Getränk mit dem Zweck durst trinken, wenn sie eines hat
//   3. kein Feind, LP unter --rasten Prozent (Vorgabe 60): Rasten, bis die LP voll sind (eingabe/rasten.js); eine neue
//      Stufe des Dursts hält es an; mit einem Muster ebenso für die MP, solange sie beim Pegel zurückkommen
//   4. kein Feind, ein Getränk oder eine Wurfwaffe liegt auf einem bekannten Feld: hingehen und aufheben
//   5. sonst weiter erkunden (eingabe/erkunden.js); liegt das Unerkundete nur hinter einer bekannten Gefahr, gleich ein
//      zweites Mal mit trotzGefahr, wie eine Spielerin, die das Risiko in Kauf nimmt
//   6. noch Feinde auf der Ebene, aber nichts mehr zu erkunden oder das Erkunden kommt gerade nicht weiter: die Taktik
//      jagt sie mit dem Wissen, wo sie stehen (ein Messwerkzeug, kein faires Spiel); was nach dem vollständigen
//      Erkunden fällt, zählt als "erjagt"; nach GRENZE_PENDELN Zügen ohne Fortschritt bleibt er bei einem Feind; nach GRENZE_STILLSTAND Zügen ohne Fortschritt gilt der Lauf als "fest"
//   7. die Ebene ist leer: mit --ebenen weiter über die Treppe hinab, sonst Ende; dazu eine Obergrenze an Befehlen
// Lernen: ohne Muster verteilt der Bot keine EP, mit Muster nur das Budget zu Beginn, der Rest bleibt liegen; gemessen wird das Budget nach Quellen.
// Wiederholbar: jeder Lauf ist eine gewöhnliche Befehlsliste und wird nachgespielt und verglichen.

import { pathToFileURL } from "node:url";
import { writeFileSync } from "node:fs";
import { rohdaten, texteDe as texte } from "../src/inhalt.js";
import { datenLaden, neuesSpiel, befehlGeben, spielstand, nachspielen } from "../src/kern/spiel.js";
import { spielerin, entitaetenMitPosition, istWesen, bewegungVon } from "../src/kern/zustand.js";
import { weg } from "../src/welt/wege.js";
import { hoererAnmelden } from "../src/kern/ereignisse.js";
import { WELTTICK } from "../src/kern/zeit.js";
import { anmelden } from "../src/kern/register.js";
import { epVerteilen } from "../src/systeme/lernen.js";
import { rateBeimPegel } from "../src/systeme/stoffwechsel.js";
import { istArbeiter, alsArbeiterStarten, parallelAusfuehren, VORGABE_FAEDEN } from "./parallel.js";
import { hoechstwert } from "../src/kern/werte.js";
import { feindlich } from "../src/systeme/kampf.js";
import { wahrgenommeneFeinde } from "../src/systeme/gefahr.js";
import { taktikbefehl } from "../src/ki/taktik.js";
import { nutzbefehl } from "../src/ki/nutzen.js";
import { durststufe } from "../src/systeme/durst.js";
import { feldBekannt, bekanntesGelaendeAuf, passierbar } from "../src/welt/karte.js";
import { reiseBeginnen, naechsterReiseschritt } from "../src/eingabe/reise.js";
import { rastenBeginnen, naechsterRastschritt } from "../src/eingabe/rasten.js";
import { erkundenBeginnen, naechsterErkundungsschritt } from "../src/eingabe/erkunden.js";
import vorgaben from "../src/eingabe/einstellungen.js";

const TAKTIK = "fernkampf";
const GRENZE_BEFEHLE = 20000;
const GRENZE_STILLSTAND = 200; // so viele Züge ohne Fortschritt hintereinander, dann gilt der Lauf als fest
const NACHLAUF = 10; // so viele Züge bleibt der Bot nach dem letzten wahrgenommenen Feind beim Kampf
const GRENZE_KAMPFWARTEN = 5; // so oft wartet die Taktik vor einem wahrgenommenen Feind, dann geht der Bot ohne Meiden
const GRENZE_PENDELN = 100; // so viele Kampfzüge ohne eigenen Treffer, dann ebenso: er pendelt auf einem Umweg um eine Gefahr; in der Jagd so viele Züge ohne Fortschritt, dann ein festes Ziel
// Abläufe halten bei jedem Feind und bei Schaden; Gegenstände sucht der Bot selbst (Schritt 3)
const EINSTELLUNGEN = { ...vorgaben, reiseHalt: ["gegner_in_sicht", "schaden"], rastenBis: ["lp"], rastenTrotzFeinden: false };

// Fester Pegel der Messung (--pegel): steht als gehaltenerPegel an den geladenen Daten, nie im Spielinhalt, und gilt so
// auch beim Nachspielen; angemeldet nach dem Stoffwechsel, der so immer mit diesem Pegel rechnet
anmelden("welttick", "raeumen_pegel", (spiel) => {
  const pegel = spiel.daten.gehaltenerPegel, ninkasi = spielerin(spiel.zustand);
  if (pegel != null && ninkasi) ninkasi.werte.pegel.aktuell = pegel;
});

// Die Daten einer Messung: { daten, optionen, lernfolge, taktik } für laufRaeumen; ohne Angaben der Inhalt, wie er ist.
// muster: Name aus arenamuster; ep: das Budget, als Startguthaben; lernfolge: die Befehle lernen, die es wie in der
// Arena verteilen (epVerteilen), erprobt an einem eigenen Spiel
export function messungVorbereiten(roh, { muster = null, ep = 2500, tiefe = null, pegel = null } = {}) {
  const angepasst = structuredClone(roh);
  if (tiefe !== null) angepasst.starttiefe = tiefe;
  const ninkasiDaten = angepasst.wesen.ninkasi;
  if (pegel !== null) ninkasiDaten.werte.pegel.anfangswert = pegel;
  const laden = () => Object.assign(datenLaden(angepasst, { texte }), { gehaltenerPegel: pegel });
  if (!muster) return { daten: laden(), optionen: {}, lernfolge: [], taktik: TAKTIK };
  const vorlage = angepasst.arenamuster[muster];
  if (!vorlage) throw new Error(`Muster "${muster}" gibt es nicht`);
  ninkasiDaten.faehigkeiten = [...new Set([...ninkasiDaten.faehigkeiten, ...(vorlage.faehigkeiten ?? [])])].filter((name) => !vorlage.ohneFaehigkeiten?.includes(name));
  ninkasiDaten.ausstattung = [
    ...(vorlage.ausruestung ?? []).map((typ) => ({ typ, angelegt: true })),
    ...(vorlage.gepaeck ?? []).map(({ typ, anzahl = 1, grad }) => {
      if (grad !== undefined) angepasst.gegenstaende[typ].absud.grad = grad; // die Ausstattung kennt keinen Grad
      return { typ, anzahl };
    }),
  ];
  for (const [name, wert] of Object.entries(vorlage.werte ?? {})) if (name !== "pegel" || pegel === null) ninkasiDaten.werte[name].anfangswert = wert;
  angepasst.regeln.lernen.startEp = ep;
  const optionen = { eigenschaften: vorlage.eigenschaften };
  const probe = neuesSpiel(laden(), 1, optionen), probeNinkasi = spielerin(probe.zustand);
  const lernfolge = [];
  hoererAnmelden(probe, (meldung) => { if (meldung.art === "skillstufe") lernfolge.push({ art: "lernen", skill: meldung.skill, stufe: meldung.stufe }); });
  epVerteilen(probe, probeNinkasi, ep, vorlage.verteilung);
  // Skills heben die Höchst-LP erst nach dem Start; sie beginnt trotzdem voll
  ninkasiDaten.werte.lp.anfangswert = hoechstwert(probe, probeNinkasi, "lp");
  return { daten: laden(), optionen, lernfolge, taktik: vorlage.taktik ?? "nahkampf" };
}

const istFeind = (spiel, ninkasi, entitaet) => istWesen(entitaet) && entitaet.position && entitaet.id !== ninkasi.id && feindlich(spiel, ninkasi, entitaet);
// die Feinde der Ebene, die es zu räumen gilt; Nachgerückte (systeme/nachruecken.js) nur mit auchNachgerueckte, denn
// sie rücken immer wieder nach: der Bot kämpft gegen sie, wenn er sie wahrnimmt, jagt sie aber nicht
const feindeDerEbene = (spiel, ninkasi, auchNachgerueckte = false) => entitaetenMitPosition(spiel.zustand)
  .filter((entitaet) => istFeind(spiel, ninkasi, entitaet) && (auchNachgerueckte || !entitaet.nachgerueckt));

// Getränke und Wurfwaffen auf bekannten Feldern, das nächste zuerst (nach Schachbrett-Abstand)
function naechsterFund(spiel, ninkasi, unerreichbar) {
  const ebene = spiel.zustand.ebene;
  let bester = null, besterAbstand = Infinity;
  for (const entitaet of entitaetenMitPosition(spiel.zustand)) {
    if (!entitaet.aufhebbar || !(entitaet.trinkbar || entitaet.wurf?.genauigkeit !== undefined)) continue;
    const { x, y } = entitaet.position;
    if (!feldBekannt(ebene, x, y) || unerreichbar.has(`${x},${y}`)) continue;
    const weite = Math.max(Math.abs(x - ninkasi.position.x), Math.abs(y - ninkasi.position.y));
    if (weite < besterAbstand) { bester = entitaet; besterAbstand = weite; }
  }
  return bester;
}

// Einen Ablauf der Eingabe bis zum Halt laufen lassen; gibt den Haltegrund zurück
function ablaufLaufenLassen(spiel, beginn, naechsterSchritt, zaehler, einstellungen = EINSTELLUNGEN) {
  if (beginn.grund) return beginn.grund;
  const ablauf = beginn.reise ?? beginn.ablauf;
  for (let schritt = 0; schritt < 2000; schritt++) {
    const ergebnis = naechsterSchritt(spiel, ablauf, einstellungen);
    if (ergebnis.halt) return ergebnis.halt;
    if (!befehlGeben(spiel, ergebnis.befehl).ok) return "abgelehnt";
    zaehler.befehle++;
  }
  return "zu_lang";
}

// Ein Lauf: { startwert, ergebnis, ebenen: [{ tiefe, ... }], ep: {...}, skills, befehle, zeit, ... }
export function laufRaeumen(daten, startwert, { ebenen = 1, rastenAb = 60, optionen = {}, lernfolge = [], taktik: taktikName = TAKTIK, protokoll = null } = {}) {
  const spiel = neuesSpiel(daten, startwert, optionen);
  const ninkasi = spielerin(spiel.zustand);
  const taktik = daten.taktiken[taktikName];
  const rasteinstellungen = lernfolge.length ? { ...EINSTELLUNGEN, rastenBis: ["lp", "mp"] } : EINSTELLUNGEN;
  // EP nach Quelle (Meldung ep_gewonnen: tiefe, wissen, rezept, sieg)
  const ep = { start: daten.regeln.lernen.startEp, tiefe: 0, wissen: 0, rezept: 0, sieg: 0 };
  // was Ninkasi beim Start schon sieht, bringt Wissens-EP, bevor der Hörer angemeldet ist
  ep.wissen = ninkasi.epGuthaben - ep.start;
  let erwartetesEpGuthaben = ninkasi.epGuthaben;
  const zaehler = { befehle: 0, getraenke: 0, wuerfe: 0, faehigkeiten: 0, rastzeit: 0 };
  let phase = "erkunden", ebeneJetzt = null, letzteTodesursache = null;
  const nachgerueckteIds = new Set();
  const ebenenListe = [];

  hoererAnmelden(spiel, (meldung) => {
    if (meldung.art === "gelernt") erwartetesEpGuthaben -= meldung.ep;
    if (meldung.art === "ep_gewonnen") {
      ep[meldung.quelle] = (ep[meldung.quelle] ?? 0) + meldung.ep;
      erwartetesEpGuthaben += meldung.ep;
      if (meldung.quelle === "sieg" && nachgerueckteIds.has(meldung.was?.id) && ebeneJetzt) ebeneJetzt.nachgerueckt.ep += meldung.ep;
    }
    if (meldung.art === "nachgerueckt" && ebeneJetzt) {
      ebeneJetzt.nachgerueckt.erschienen += meldung.anzahl;
      for (const id of meldung.ids) nachgerueckteIds.add(id);
    }
    if (meldung.art === "tod" && ebeneJetzt) {
      if (meldung.opfer.id === ninkasi.id) letzteTodesursache = meldung.ursache ?? "unbekannt";
      else if (nachgerueckteIds.has(meldung.opfer.id)) ebeneJetzt.nachgerueckt.besiegt++;
      else if (phase === "jagd") ebeneJetzt.erjagt++;
    }
  });
  // jede Änderung der EP kommt mit einer Meldung; was sie nicht erklären, ist ein Fehler
  const erkundungBuchen = () => {
    if (ninkasi.epGuthaben !== erwartetesEpGuthaben) throw new Error(`Startwert ${startwert}: ${ninkasi.epGuthaben - erwartetesEpGuthaben} EP ohne Meldung`);
  };
  const geben = (befehl) => {
    const antwort = befehlGeben(spiel, befehl);
    if (antwort.ok) {
      zaehler.befehle++;
      if (befehl.art === "trinken") zaehler.getraenke++;
      if (befehl.art === "werfen") zaehler.wuerfe++;
      if (befehl.art === "faehigkeit") zaehler.faehigkeiten++;
    }
    return antwort.ok;
  };
  for (const befehl of lernfolge) if (!geben(befehl)) throw new Error(`Startwert ${startwert}: ${befehl.skill} ${befehl.stufe} nicht lernbar`);
  const ebeneBeginnen = () => {
    ebeneJetzt = { tiefe: spiel.zustand.tiefe, feinde: feindeDerEbene(spiel, ninkasi).length, besiegt: 0, erjagt: 0, nachgerueckt: { erschienen: 0, besiegt: 0, ep: 0 }, felder: 0, erkundet: 0, ergebnis: null };
    ebenenListe.push(ebeneJetzt);
    phase = "erkunden";
  };
  const ebeneAbschliessen = (ergebnis) => {
    const ebene = spiel.zustand.ebene;
    let felder = 0, erkundet = 0;
    for (let y = 0; y < ebene.hoehe; y++) for (let x = 0; x < ebene.breite; x++) {
      if (!passierbar(spiel, x, y)) continue;
      felder++;
      if (feldBekannt(ebene, x, y)) erkundet++;
    }
    Object.assign(ebeneJetzt, { besiegt: ebeneJetzt.feinde - feindeDerEbene(spiel, ninkasi).length, felder, erkundet, ergebnis });
  };

  ebeneBeginnen();
  const unerreichbar = new Set();
  let ergebnis = null, stillstand = 0, kampfwarten = 0, nachlauf = 0;
  let kampfzuegeOhneTreffer = 0;
  let jagdzielId = null; // auf wen die Jagd nach langem Pendeln festgelegt ist
  hoererAnmelden(spiel, (meldung) => { if (meldung.art === "schaden" && meldung.quelle?.id === ninkasi.id) kampfzuegeOhneTreffer = 0; });
  while (!ergebnis) {
    erkundungBuchen();
    if (spiel.zustand.vorbei) { ergebnis = "tot"; break; }
    if (zaehler.befehle >= GRENZE_BEFEHLE) { ergebnis = "grenze"; break; }
    const lp = ninkasi.werte.lp.aktuell, lpHoechst = hoechstwert(spiel, ninkasi, "lp");

    // 1. Kampf, auch noch NACHLAUF Züge nach dem letzten wahrgenommenen Feind (sonst pendelt der Bot zwischen Kampf und
    // Erkunden, wenn ein Feind hinter einer Ecke verschwindet)
    if (wahrgenommeneFeinde(spiel).length) nachlauf = NACHLAUF;
    else if (nachlauf > 0) nachlauf--;
    if (nachlauf > 0 && feindeDerEbene(spiel, ninkasi, true).length) {
      let befehl = taktikbefehl(spiel, taktik);
      // die Taktik meidet Fallen und Gefahren; führt der einzige Weg darüber, wartet sie, und der Feind, der sie ebenso
      // meidet, auch: nach GRENZE_KAMPFWARTEN Zügen nimmt der Bot die Gefahr in Kauf
      kampfwarten = befehl.art === "warten" ? kampfwarten + 1 : 0;
      kampfzuegeOhneTreffer++;
      if (kampfwarten > GRENZE_KAMPFWARTEN || kampfzuegeOhneTreffer > GRENZE_PENDELN) befehl = schrittOhneMeiden(spiel, ninkasi, positionenVon(spiel, feindeDerEbene(spiel, ninkasi, true).map((feind) => feind.id))) ?? befehl;
      if (kampfwarten > GRENZE_STILLSTAND) { ergebnis = "fest"; break; }
      protokoll?.("kampf", JSON.stringify(befehl), zaehler.befehle);
      if (!geben(befehl)) geben({ art: "warten" });
      continue;
    }
    // 2. Durst löschen
    if (durststufe(ninkasi)) {
      const befehl = nutzbefehl(spiel, ninkasi, "durst", ninkasi);
      if (befehl && geben(befehl)) { protokoll?.("durst", JSON.stringify(befehl), zaehler.befehle); continue; }
    }
    // 3. Rasten
    const mpFehlen = lernfolge.length > 0 && ninkasi.werte.mp.aktuell * 100 < hoechstwert(spiel, ninkasi, "mp") * rastenAb && rateBeimPegel(spiel, ninkasi, "mp") > 0;
    if (lp * 100 < lpHoechst * rastenAb || mpFehlen) {
      const vorher = spiel.zustand.zeit;
      const halt = ablaufLaufenLassen(spiel, rastenBeginnen(spiel, rasteinstellungen), naechsterRastschritt, zaehler, rasteinstellungen);
      protokoll?.("rasten", halt, zaehler.befehle);
      zaehler.rastzeit += spiel.zustand.zeit - vorher;
      if (halt === "voll" || halt === "schon_voll" || halt === "zu_lang" || halt === "gegner_in_sicht" || halt === "schaden") continue;
    }
    // 4. Aufheben
    const fund = naechsterFund(spiel, ninkasi, unerreichbar);
    if (fund) {
      const ziel = { x: fund.position.x, y: fund.position.y };
      const dort = ninkasi.position.x === ziel.x && ninkasi.position.y === ziel.y;
      const halt = dort ? "angekommen" : ablaufLaufenLassen(spiel, reiseBeginnen(spiel, ziel, EINSTELLUNGEN), naechsterReiseschritt, zaehler);
      protokoll?.("fund", halt, zaehler.befehle);
      if (halt === "angekommen") { if (!geben({ art: "aufheben" })) unerreichbar.add(`${ziel.x},${ziel.y}`); }
      else if (halt !== "gegner_in_sicht" && halt !== "schaden") unerreichbar.add(`${ziel.x},${ziel.y}`);
      continue;
    }
    // 5. Erkunden, immer wieder: ein Wesen oder eine Gefahr im Weg hält es nur für den Moment auf
    const befehleVorher = zaehler.befehle;
    let halt = ablaufLaufenLassen(spiel, erkundenBeginnen(spiel, EINSTELLUNGEN), naechsterErkundungsschritt, zaehler);
    // liegt das Unerkundete nur hinter einer bekannten Gefahr, nimmt der Bot sie in Kauf wie eine Spielerin, die noch
    // einmal erkundet (eingabe/erkunden.js, trotzGefahr)
    if (halt === "gefahr_im_weg") halt = ablaufLaufenLassen(spiel, erkundenBeginnen(spiel, EINSTELLUNGEN, { trotzGefahr: true }), naechsterErkundungsschritt, zaehler);
    protokoll?.("erkunden", halt, zaehler.befehle);
    if (halt === "alles_erkundet") phase = "jagd";
    else if (zaehler.befehle > befehleVorher) { stillstand = 0; continue; }
    // 6. Jagd auf die übrigen Feinde, auch solange das Erkunden nicht weiterkommt
    if (feindeDerEbene(spiel, ninkasi).length) {
      let befehl = taktikbefehl(spiel, taktik);
      if (befehl.art === "warten" && stillstand >= GRENZE_KAMPFWARTEN) befehl = schrittOhneMeiden(spiel, ninkasi, positionenVon(spiel, feindeDerEbene(spiel, ninkasi).map((feind) => feind.id))) ?? befehl;
      // die Taktik jagt den nächsten nach Luftlinie; wechselt der mit jedem Schritt, pendelt sie: nach GRENZE_PENDELN Zügen
      // bleibt der Bot bei einem Feind, bis er fällt
      const feinde = feindeDerEbene(spiel, ninkasi);
      if (stillstand >= GRENZE_PENDELN) jagdzielId = feinde[0].id;
      if (feinde.some((feind) => feind.id === jagdzielId)) befehl = schrittOhneMeiden(spiel, ninkasi, positionenVon(spiel, [jagdzielId])) ?? befehl;
      protokoll?.("jagd", JSON.stringify(befehl), zaehler.befehle);
      stillstand = befehl.art === "warten" || befehl.dx !== undefined && !befehl.angreifen ? stillstand + 1 : 0;
      if (stillstand > GRENZE_STILLSTAND) { ergebnis = "fest"; break; }
      if (!geben(befehl) && !geben({ art: "warten" })) { ergebnis = "fest"; break; }
      continue;
    }
    if (phase !== "jagd") {
      // keine Feinde mehr, aber das Erkunden kommt nicht weiter: warten, bis der Weg frei wird
      if (++stillstand > GRENZE_STILLSTAND) { ergebnis = "fest"; break; }
      geben({ art: "warten" });
      continue;
    }
    // 7. Ebene leer: auswerten, dann mit --ebenen über die Treppe hinab, ist der sichere Weg versperrt, auch über Gefahren
    if (!ebeneJetzt.ergebnis) ebeneAbschliessen("geraeumt");
    if (ebenenListe.length >= ebenen) { ergebnis = "geraeumt"; break; }
    const treppe = treppeHinab(spiel);
    if (!treppe) { ergebnis = "keine_treppe"; break; }
    if (ninkasi.position.x === treppe.x && ninkasi.position.y === treppe.y) {
      if (!geben({ art: "treppe" })) { ergebnis = "keine_treppe"; break; }
      unerreichbar.clear();
      stillstand = 0;
      kampfzuegeOhneTreffer = 0;
      ebeneBeginnen();
      continue;
    }
    const haltTreppe = ablaufLaufenLassen(spiel, reiseBeginnen(spiel, treppe, EINSTELLUNGEN), naechsterReiseschritt, zaehler);
    if (haltTreppe === "angekommen" || haltTreppe === "gegner_in_sicht" || haltTreppe === "schaden") continue;
    const schritt = schrittOhneMeiden(spiel, ninkasi, [treppe]);
    if (!schritt || ++stillstand > GRENZE_STILLSTAND || !geben(schritt)) { ergebnis = "keine_treppe"; break; }
  }
  erkundungBuchen();
  if (!ebeneJetzt.ergebnis) ebeneAbschliessen(ergebnis);
  // eine Meldung tod an Ninkasi gibt es auch, wenn etwas sie davor bewahrt; zählt nur, wenn der Lauf so endet
  const todesursache = ergebnis === "tot" ? letzteTodesursache : null;

  const gesamt = ep.start + ep.tiefe + ep.wissen + ep.rezept + ep.sieg;
  return {
    startwert, ergebnis, todesursache, ebenen: ebenenListe, ep: { ...ep, gesamt },
    lehrlingsskillsAufFuenf: lehrlingsskillsAufFuenf(daten, gesamt), lp: ninkasi.werte.lp.aktuell,
    zeit: spiel.zustand.zeit, ...zaehler, spiel,
  };
}

const positionenVon = (spiel, ids) => ids.map((id) => spiel.zustand.entitaeten[id].position);

// Ein Schritt zum nächsten der Ziele (Felder), ohne Fallen und Gefahren zu meiden; steht dort ein Feind, ein Angriff;
// sonst null
function schrittOhneMeiden(spiel, ninkasi, ziele) {
  let bester = null;
  for (const ziel of ziele) {
    const pfad = weg(spiel, ninkasi.position, ziel, { bewegung: bewegungVon(ninkasi), oeffnetTueren: true });
    if (pfad?.length && (!bester || pfad.length < bester.length)) bester = pfad;
  }
  if (!bester) return null;
  return { art: "bewegen", dx: bester[0].x - ninkasi.position.x, dy: bester[0].y - ninkasi.position.y, angreifen: true };
}

// Die Treppe hinab auf einem bekannten Feld
function treppeHinab(spiel) {
  const ebene = spiel.zustand.ebene;
  for (let y = 0; y < ebene.hoehe; y++) for (let x = 0; x < ebene.breite; x++) {
    if (feldBekannt(ebene, x, y) && bekanntesGelaendeAuf(spiel, x, y)?.treppe === "ab") return { x, y };
  }
  return null;
}

// Für wie viele Lehrlingsskills auf Stufe 5 die EP bei einer durchschnittlichen Ninkasi reichen (Rang des Tiers Lehrling,
// Eigenschaften gleich verteilt, Lernpunkte = EP x 3 x Eigenschaft / bezugswert), auf Zehntel gerundet
export function lehrlingsskillsAufFuenf(daten, ep) {
  const { eigenschaftStart, eigenschaftPunkte, bezugswert, stufen, raengeNachTier } = daten.regeln.lernen;
  const anzahlEigenschaften = Object.keys(daten.eigenschaften).length;
  const lernpunkteJeEp = (3 * (eigenschaftStart * anzahlEigenschaften + eigenschaftPunkte)) / (anzahlEigenschaften * bezugswert);
  const jeLehrlingsskill = stufen.reduce((summe, kosten) => summe + kosten, 0) * raengeNachTier[0];
  return Math.round((ep * lernpunkteJeEp * 10) / jeLehrlingsskill) / 10;
}

// Nachspielen und vergleichen; wirft bei einer Abweichung
export function nachspielenPruefen(daten, spiel) {
  const nachgespielt = nachspielen(daten, JSON.parse(JSON.stringify(spielstand(spiel))));
  if (JSON.stringify(nachgespielt.zustand) !== JSON.stringify(spiel.zustand)) throw new Error(`Startwert ${spiel.zustand.startwert}: Nachspielen weicht ab`);
}

const quantil = (werte, anteil) => {
  const sortiert = [...werte].sort((links, rechts) => links - rechts);
  return sortiert[Math.min(sortiert.length - 1, Math.floor(anteil * sortiert.length))];
};
const spanne = (werte) => `${quantil(werte, 0.5)}/${quantil(werte, 0.1)}/${quantil(werte, 0.9)}`;

// Eine Zeile je Paar aus Muster und Pegel, Median über alle Läufe, auch die verlorenen; "besiegt" in Prozent der Feinde
function vergleichstabelle(varianten, ergebnisse, laeufe) {
  console.log("\nMuster            Pegel   überlebt  geräumt  besiegt %  Weltticks  gerastet  Getränke  Würfe  Fähigkeiten");
  varianten.forEach(({ muster, pegel }, nummer) => {
    const gruppe = ergebnisse.slice(nummer * laeufe, (nummer + 1) * laeufe);
    const anzahl = (pruefen) => `${gruppe.filter(pruefen).length}/${laeufe}`;
    const median = (wert) => String(quantil(gruppe.map(wert), 0.5));
    const summe = (lauf, feld) => lauf.ebenen.reduce((gesamt, ebene) => gesamt + ebene[feld], 0);
    console.log([
      (muster ?? "-").padEnd(17), String(pegel ?? "-").padEnd(7), anzahl((lauf) => lauf.ergebnis !== "tot").padEnd(9), anzahl((lauf) => lauf.ergebnis === "geraeumt").padEnd(8),
      median((lauf) => Math.round((summe(lauf, "besiegt") * 100) / Math.max(1, summe(lauf, "feinde")))).padEnd(10), median((lauf) => Math.round(lauf.zeit / WELTTICK)).padEnd(10),
      median((lauf) => Math.round(lauf.rastzeit / WELTTICK)).padEnd(9), median((lauf) => lauf.getraenke).padEnd(9), median((lauf) => lauf.wuerfe).padEnd(6), median((lauf) => lauf.faehigkeiten),
    ].join(" "));
  });
}

// Im Arbeiter: ein Lauf einer Variante, die Daten je Variante einmal vorbereitet
const vorbereitet = new Map();
function aufgabeAusfuehren({ variante, startwert, ebenen, rastenAb, nachspielenAuch }) {
  const schluessel = JSON.stringify(variante);
  if (!vorbereitet.has(schluessel)) vorbereitet.set(schluessel, messungVorbereiten(rohdaten, variante));
  const { daten, ...messung } = vorbereitet.get(schluessel);
  const lauf = laufRaeumen(daten, startwert, { ebenen, rastenAb, ...messung });
  if (nachspielenAuch) nachspielenPruefen(daten, lauf.spiel);
  delete lauf.spiel;
  return { ...lauf, muster: variante.muster, pegel: variante.pegel };
}

async function hauptprogramm(argumente) {
  const beginn = performance.now();
  const benannt = (name, vorgabe) => {
    const stelle = argumente.indexOf(name);
    return stelle >= 0 ? argumente.splice(stelle, 2)[1] : vorgabe;
  };
  const ebenen = Number(benannt("--ebenen", 1));
  const rastenAb = Number(benannt("--rasten", 60));
  const json = benannt("--json", null);
  const zahlOderNull = (text) => (text === null ? null : Number(text));
  const tiefe = zahlOderNull(benannt("--tiefe", null)), ep = Number(benannt("--ep", 2500));
  const muster = benannt("--muster", null)?.split(",") ?? [null];
  const pegel = benannt("--pegel", null)?.split(",").map(Number) ?? [null];
  const anzahlFaeden = Math.max(1, Number(benannt("--faeden", VORGABE_FAEDEN)));
  const stelleOhne = argumente.indexOf("--ohne-nachspielen");
  const nachspielenAuch = stelleOhne < 0;
  if (!nachspielenAuch) argumente.splice(stelleOhne, 1);
  const [laeufe = 20, ersterStartwert = 1] = argumente.map(Number);
  const varianten = muster.flatMap((name) => pegel.map((wert) => ({ muster: name, ep, tiefe, pegel: wert })));
  const aufgaben = varianten.flatMap((variante) => Array.from({ length: laeufe }, (_, nummer) => ({ variante, startwert: ersterStartwert + nummer, ebenen, rastenAb, nachspielenAuch })));
  const ergebnisse = [];
  await parallelAusfuehren(import.meta.url, aufgaben, { anzahlFaeden, beiErgebnis: (index, lauf) => { ergebnisse[index] = lauf; } });
  console.log(`Räumen: ${laeufe} Läufe ab Startwert ${ersterStartwert}, ${ebenen} Ebene(n)${tiefe === null ? "" : ` ab Tiefe ${tiefe}`}, Rasten unter ${rastenAb} %${muster[0] ? `, ${ep} EP` : ""}${nachspielenAuch ? "" : ", nicht nachgespielt"}`);
  if (varianten.length > 1) vergleichstabelle(varianten, ergebnisse, laeufe);
  else einzelbericht(ergebnisse);
  if (json) writeFileSync(json, JSON.stringify(ergebnisse, null, 2));
  console.log(`0 Fehler\nDauer: ${((performance.now() - beginn) / 1000).toFixed(1).replace(".", ",")} s`);
}

function einzelbericht(ergebnisse) {
  console.log("Start  Ergebnis  Tiefe  Feinde besiegt/erjagt/alle  Nachgerückt besiegt/erschienen  erkundet  EP Start/Tiefe/Wissen/Rezept/Sieg = gesamt  Lehrlingsskills auf 5  Befehle  Zeit  Getränke  Würfe  Rastzeit");
  for (const lauf of ergebnisse) {
    const letzte = lauf.ebenen.at(-1);
    const feinde = lauf.ebenen.map((ebene) => `${ebene.besiegt}/${ebene.erjagt}/${ebene.feinde}`).join(" ");
    const nachgerueckt = lauf.ebenen.map((ebene) => `${ebene.nachgerueckt.besiegt}/${ebene.nachgerueckt.erschienen}`).join(" ");
    const erkundet = lauf.ebenen.map((ebene) => `${Math.round((ebene.erkundet * 100) / Math.max(1, ebene.felder))} %`).join(" ");
    const { start, tiefe, wissen, rezept, sieg, gesamt } = lauf.ep;
    console.log(`${String(lauf.startwert).padEnd(6)} ${(lauf.ergebnis + (lauf.todesursache ? ` (${lauf.todesursache})` : "")).padEnd(9)} ${String(letzte.tiefe).padEnd(6)} ${feinde.padEnd(27)} ${nachgerueckt.padEnd(31)} ${erkundet.padEnd(9)} ${`${start}/${tiefe}/${wissen}/${rezept}/${sieg} = ${gesamt}`.padEnd(42)} ${String(lauf.lehrlingsskillsAufFuenf).padEnd(18)} ${String(lauf.befehle).padEnd(8)} ${String(lauf.zeit).padEnd(5)} ${String(lauf.getraenke).padEnd(9)} ${String(lauf.wuerfe).padEnd(6)} ${lauf.rastzeit}`);
  }
  const ueberlebt = ergebnisse.filter((lauf) => lauf.ergebnis !== "tot");
  console.log(`\n${ueberlebt.length} von ${ergebnisse.length} überlebt, ${ergebnisse.filter((lauf) => lauf.ergebnis === "geraeumt").length} geräumt; Median/P10/P90 über alle Läufe:`);
  const ersteEbene = ergebnisse.map((lauf) => lauf.ebenen[0]);
  console.log(`  erste Ebene: Feinde besiegt ${spanne(ersteEbene.map((ebene) => ebene.besiegt))} von ${spanne(ersteEbene.map((ebene) => ebene.feinde))}, erjagt ${spanne(ersteEbene.map((ebene) => ebene.erjagt))}, erkundet ${spanne(ersteEbene.map((ebene) => Math.round((ebene.erkundet * 100) / Math.max(1, ebene.felder))))} %`);
  console.log(`  erste Ebene, nachgerückt: erschienen ${spanne(ersteEbene.map((ebene) => ebene.nachgerueckt.erschienen))}, besiegt ${spanne(ersteEbene.map((ebene) => ebene.nachgerueckt.besiegt))}, EP ${spanne(ersteEbene.map((ebene) => ebene.nachgerueckt.ep))}`);
  for (const feld of ["tiefe", "wissen", "rezept", "sieg", "gesamt"]) console.log(`  EP ${feld}: ${spanne(ergebnisse.map((lauf) => lauf.ep[feld]))}`);
  console.log(`  Lehrlingsskills auf Stufe 5: ${spanne(ergebnisse.map((lauf) => lauf.lehrlingsskillsAufFuenf))}; Zeit ${spanne(ergebnisse.map((lauf) => lauf.zeit))}, Rastzeit ${spanne(ergebnisse.map((lauf) => lauf.rastzeit))}, Getränke ${spanne(ergebnisse.map((lauf) => lauf.getraenke))}, Würfe ${spanne(ergebnisse.map((lauf) => lauf.wuerfe))}`);
  const tode = ergebnisse.filter((lauf) => lauf.ergebnis === "tot").map((lauf) => `${lauf.startwert} (Tiefe ${lauf.ebenen.at(-1).tiefe}, ${lauf.todesursache})`);
  if (tode.length) console.log(`  Tode: ${tode.join(", ")}`);
}

if (istArbeiter()) alsArbeiterStarten(aufgabeAusfuehren);
else if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await hauptprogramm(process.argv.slice(2));
