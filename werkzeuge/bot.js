// Dummer Bot: spielt mit zufälligen Befehlen, prüft Invarianten und Wiederholbarkeit.
// Aufruf: node werkzeuge/bot.js [läufe=20] [befehle=3000] [erster Startwert=1] [--faeden n]
// Die Läufe verteilt er auf Worker-Threads, einen je echten Kern (--faeden n wählt selbst); jeder Lauf folgt aus seinem
// Startwert, die Ausgabe ist dieselbe wie nacheinander (werkzeuge/parallel.js).
// Für jeden Lauf: spielen, dann aus Startwert und Befehlsliste nachspielen und Zustände vergleichen.
// Jeder fünfte Lauf (Startwert % 5 === 3) spielt in der Testkammer (Spielart "allmaechtig") mit Erzeugen und Tiefenwahl,
// jeder fünfte (Startwert % 5 === 4) in einer Arena (Spielart "arena"), abwechselnd mit Taktik (eingabe/arenakampf.js)
// und mit zufälligen Befehlen.
// Am Ende die Dauer seit dem Start des Prozesses (Uhrzeit nur im Werkzeug, nie in der Logik).

import { rohdaten, texteDe as texte } from "../src/inhalt.js";
import grammatikDe from "../sprache/de/grammatik.js";
import { erstelleGrammatik } from "../src/anzeige/grammatik.js";
import { datenLaden, neuesSpiel, befehlGeben, spielstand, nachspielen } from "../src/kern/spiel.js";
import { zufallErzeugen, zufallsGanzzahl } from "../src/kern/zufall.js";
import { alleEntitaeten, spielerin, gesteuerteEntitaet } from "../src/kern/zustand.js";
import { passierbar, bekanntesGelaendeAuf } from "../src/welt/karte.js";
import { erstesGetraenk } from "../src/systeme/inventar.js";
import { faehigkeitenVon } from "../src/systeme/faehigkeiten.js";
import { hoererAnmelden } from "../src/kern/ereignisse.js";
import { hoechstwert } from "../src/kern/werte.js";
import { reiseBeginnen, naechsterReiseschritt } from "../src/eingabe/reise.js";
import { rastenBeginnen, naechsterRastschritt } from "../src/eingabe/rasten.js";
import { erkundenBeginnen, naechsterErkundungsschritt } from "../src/eingabe/erkunden.js";
import { laufenBeginnen, naechsterLaufschritt } from "../src/eingabe/laufen.js";
import { neueLeisten, leistenNachfuehren, aktivePlaetze, platzZustand, platzAusloesen, platzBelegen, plaetzeTauschen, platzLeeren, leisteWechseln, ANZAHL_LEISTEN } from "../src/eingabe/schnellleiste.js";
import { speicherstandText, speicherstandLesen, vorschauAusSpiel, platzVorschau } from "../src/eingabe/speicherstand.js";
import { neueChronik, chronikGueltig, meldungZaehlen, sichtungenZaehlen, laufEintragen, zaehlerstand, zaehltMit } from "../src/eingabe/chronik.js";
import { istAllmaechtig, erzeugbareTypen } from "../src/systeme/allmacht.js";
import { istArena, aufstellungAus } from "../src/systeme/arena.js";
import { arenakampfBeginnen, naechsterArenaschritt } from "../src/eingabe/arenakampf.js";
import { arenawahlOeffnen, arenawahlTaste } from "../src/eingabe/arenawahl.js";
import { titelOeffnen, laeufeOeffnen } from "../src/eingabe/titel.js";
import { titelHtml } from "../src/anzeige/titel.js";
import { minikartenBild } from "../src/anzeige/minikarte.js";
import { menueOeffnen, menueTaste, endeOeffnen } from "../src/eingabe/menue.js";
import { verlaufOeffnen, verlaufTaste } from "../src/eingabe/verlauf.js";
import { REITER } from "../src/eingabe/einstellungskatalog.js";
import { einstellungsfensterOeffnen, einstellungsfensterTaste } from "../src/eingabe/einstellungsfenster.js";
import { befehlszeileOeffnen, befehlszeileTaste } from "../src/eingabe/befehlszeile.js";
import { leereAbweichungen } from "../src/eingabe/belegunganpassen.js";
import "../src/anzeige/einstellungsanzeige.js";
import { zielmodusBeginnen, zielmodusTaste, zielangabeVon, cursorSetzen } from "../src/eingabe/zielmodus.js";
import belegung from "../src/eingabe/belegung.js";
import einstellungen from "../src/eingabe/einstellungen.js";
import { indexPruefen } from "../src/kern/raumindex.js";
import { warteschlangeGueltig } from "../src/kern/zeit.js";
import { feldBeschreiben, werteAufschluesseln } from "../src/systeme/untersuchen.js";
import { meldungWahrnehmbar, geraeuschGehoert } from "../src/systeme/wahrnehmbar.js";
import { charakterfensterOeffnen, charakterTaste } from "../src/eingabe/charakter.js";
import { erstellungOeffnen, erstellungTaste, restpunkte } from "../src/eingabe/erstellung.js";
import { fensterOeffnen, fensterTaste, fensterKlick } from "../src/eingabe/fenster.js";
import { inventarTaste } from "../src/eingabe/inventar.js";
import "../src/eingabe/faehigkeiten.js";
import { braufensterOeffnen, brauTaste } from "../src/eingabe/brauen.js";
import { kesselBei } from "../src/systeme/brauen.js";
import "../src/eingabe/hilfe.js";
import { fensterHtml } from "../src/anzeige/fenster.js";
import "../src/anzeige/charakterfenster.js";
import "../src/anzeige/braufenster.js";
import "../src/anzeige/systemfenster.js";
import { erstelleTexte } from "../src/anzeige/texte.js";
import { Log } from "../src/anzeige/log.js";
import { ARTEN } from "../src/anzeige/logzeilen.js";
import { Oberflaeche } from "../src/anzeige/oberflaeche.js";
import { Bedienzeile } from "../src/anzeige/bedienzeile.js";
import { istArbeiter, alsArbeiterStarten, parallelAusfuehren, zaehlerSummieren, VORGABE_FAEDEN } from "./parallel.js";

const stelleFaeden = process.argv.indexOf("--faeden");
const anzahlFaeden = stelleFaeden >= 0 ? Math.max(1, Number(process.argv[stelleFaeden + 1])) : VORGABE_FAEDEN;
const [anzahlLaeufe = 20, hoechsteBefehlszahl = 3000, ersterStartwert = 1] = process.argv.slice(2).filter((_, stelle, liste) => liste[stelle] !== "--faeden" && liste[stelle - 1] !== "--faeden").map(Number);
const grammatik = erstelleGrammatik(grammatikDe);
const daten = datenLaden(rohdaten, { texte, nomenPruefen: grammatik.pruefen });
const anzeigetexte = erstelleTexte(texte, grammatik);

// Fenster, Log, Seitenleiste und Bedienzeile wie im Browser zeichnen (ohne DOM, ein Element ist hier nur ein Objekt
// mit innerHTML): fehlende Texte und Fehler in der Anzeige fallen so auch im Bot auf
const fehlendeTexte = new Set();
// Zähler über alle Läufe eines Arbeiters; das Hauptprogramm zählt die der Arbeiter zusammen (werkzeuge/parallel.js)
const zaehler = {
  anzahlTode: 0, anzahlFehler: 0, anzahlGeladen: 0,
  // Läufe, die die Chronik zählt, und wie viele davon eine Wesenart gesehen haben (Prüfung über alle Läufe am Ende)
  laeufeGezaehlt: 0, laeufeMitSichtung: 0,
  // Psi-Jägerinnen und Filmrisse (systeme/glimmer.js, systeme/stoffwechsel.js)
  anzahlJaegerinnen: 0, anzahlFilmrisse: 0,
  reisenNachHaltegrund: {},
  // Fähigkeiten der Gegner: gewirkt, lange Aktionen begonnen und abgebrochen
  gegnerfaehigkeiten: { gewirkt: 0, begonnen: 0, abgebrochen: 0, getrunken: 0, geworfen: 0 },
  // Würfe und Fähigkeiten Ninkasis; Meldungen, die das Log zeigt, verbirgt oder als Geräusch hört
  anzahlWuerfe: 0, anzahlAngelegt: 0, ninkasisFaehigkeiten: 0, anzahlLernbefehle: 0, anzahlUeberFenster: 0, anzahlGelernt: 0, anzahlSkillstufen: 0,
  meldungenFuerNinkasi: { gezeigt: 0, verborgen: 0, gehoert: 0 },
  anzahlBraubefehle: 0, anzahlSude: 0, anzahlSudeGetroffen: 0,
  // Testkammer und Arena: Läufe nach Ausgang, Wellen
  anzahlErzeugt: 0, anzahlTiefenwahl: 0, anzahlBewahrt: 0,
  arenaAusgaenge: { sieg: 0, tod: 0, offen: 0 }, arenaWellen: 0,
  // EP je Tiefe nach Herkunft, summiert über die Läufe
  epJeTiefe: {},
};
const warnen = console.warn;
const ohneDom = () => ({ innerHTML: "" });
let botLog = null;
let botLeisten = null;
function mitWarnungen(zeichnen) {
  console.warn = (meldung) => fehlendeTexte.add(meldung);
  try {
    zeichnen();
  } finally {
    console.warn = warnen;
  }
}
// Zeichnet ein Fenster; fensterEinstellungen ersetzt die Einstellungen der Umgebung (Skillfenster)
function fensterZeichnen(spiel, art, zustand, fensterEinstellungen = null) {
  const umgebung = botUmgebung(spiel);
  mitWarnungen(() => fensterHtml(fensterEinstellungen ? { ...umgebung, einstellungen: { ...umgebung.einstellungen, ...fensterEinstellungen } } : umgebung, fensterOeffnen([], art, zustand)));
}
function botUmgebung(spiel) {
  const plaetze = [{ vorschau: vorschauAusSpiel(spiel, 0) }, { grund: "version", version: "0.0.0" }, null];
  return { spiel, daten, texte: anzeigetexte, belegung, belegungsVorgabe: belegung, abweichungen: leereAbweichungen(), leisten: botLeisten, logzeilen: botLog?.zeilen ?? [], einstellungen, vorgaben: einstellungen, version: "bot", plaetze };
}
const seitenleiste = new Oberflaeche(ohneDom(), anzeigetexte, "bot");
const bedienzeile = new Bedienzeile(ohneDom(), anzeigetexte, belegung);
function oberflaecheZeichnen(spiel) {
  mitWarnungen(() => {
    seitenleiste.anzeigen(spiel, { hervorgehobenId: spiel.zustand.spielerinId });
    seitenleiste.kopfHtml(spiel);
    bedienzeile.anzeigen(spiel, botLeisten);
    for (const platz of aktivePlaetze(botLeisten)) platzZustand(spiel, platz);
    const bild = minikartenBild(spiel, daten.zeichen);
    if (bild.felder.length !== bild.breite * bild.hoehe || bild.punkte.at(-1)?.art !== "ninkasi") throw new Error("Minikarte ohne Ninkasi oder mit falscher Größe");
  });
  for (const zeile of botLog.zeilen) if (!(zeile.art in ARTEN) || !["geschehen", "kampf"].includes(zeile.spalte)) throw new Error(`Logzeile ohne Art oder Spalte: ${JSON.stringify(zeile)}`);
}
// Klicks in Fenstern wie im Browser: jedes data-taste und data-ziel im HTML eines Fensters einmal auslösen (die
// Ergebnisse wirft der Bot weg, es geht darum, dass nichts wirft und keine Texte fehlen)
function attributwerte(html, name) {
  return [...html.matchAll(new RegExp(`data-${name}="([^"]*)"`, "g"))].map((treffer) => JSON.parse(treffer[1].replace(/&quot;/g, '"').replace(/&amp;/g, "&")));
}
function fensterKlicksPruefen(spiel) {
  const umgebung = botUmgebung(spiel);
  const fenster = [["inventar", { gewaehlt: gesteuerteEntitaet(spiel.zustand).inventar?.[0] ?? null }], ["faehigkeiten", { gewaehlt: null }], ["charakter", charakterfensterOeffnen()], ["menue", menueOeffnen()], ["einstellungen", einstellungsfensterOeffnen()], ["laeufe", laeufeOeffnen("fortsetzen")], ["ende", endeOeffnen()]];
  const brauen = braufensterOeffnen(spiel);
  if (brauen.zustand) fenster.push(["brauen", brauen.zustand]);
  for (const [art, zustand] of fenster) {
    const stapel = fensterOeffnen([], art, zustand);
    let html = "";
    mitWarnungen(() => { html = fensterHtml(umgebung, stapel); });
    for (const taste of attributwerte(html, "taste")) fensterTaste(stapel, taste, umgebung);
    for (const ziel of attributwerte(html, "ziel")) fensterKlick(stapel, ziel, umgebung);
  }
  // Titel als eigene Ebene (anzeige/titel.js)
  const titel = fensterOeffnen([], "titel", titelOeffnen());
  let html = "";
  mitWarnungen(() => { html = titelHtml(umgebung, titel); });
  for (const taste of attributwerte(html, "taste")) fensterTaste(titel, taste, umgebung);
  for (const ziel of attributwerte(html, "ziel")) fensterKlick(titel, ziel, umgebung);
}

// Spielmenü per Tasten wie im Browser: Pfeil runter und wieder hoch, dann Fortsetzen; nichts davon ändert den Lauf
function menueBedienen(spiel) {
  let zustand = menueOeffnen();
  zustand = menueTaste(zustand, { code: "ArrowDown" }).zustand;
  fensterZeichnen(spiel, "menue", zustand);
  zustand = menueTaste(zustand, { code: "KeyK" }).zustand;
  if (menueTaste(zustand, { code: "Enter" }).zustand !== null) throw new Error("Fortsetzen schließt das Menü nicht");
  fensterZeichnen(spiel, "verlauf", verlaufOeffnen());
  fensterZeichnen(spiel, "bestaetigung", { frage: "menue.neustart_frage", aktion: "neustart" });
  // Suche im Verlauf: / und ein Wort
  let suche = verlaufTaste(verlaufOeffnen(), { code: "Digit7", zeichen: "/" }).zustand;
  for (const zeichen of "trifft") suche = verlaufTaste(suche, { code: "KeyX", zeichen }).zustand;
  fensterZeichnen(spiel, "verlauf", suche);
  // Einstellungsfenster: jeder Reiter, in jedem ein Schritt nach rechts und zurück (die Ergebnisse wirft der Bot weg)
  const umgebung = botUmgebung(spiel);
  let fenster = einstellungsfensterOeffnen();
  for (let reiter = 0; reiter < REITER.length; reiter++) {
    fensterZeichnen(spiel, "einstellungen", fenster);
    einstellungsfensterTaste(fenster, { code: "ArrowDown" }, umgebung);
    einstellungsfensterTaste(fenster, { code: "ArrowRight" }, umgebung);
    fenster = einstellungsfensterTaste(fenster, { code: "Tab" }, umgebung).zustand;
  }
  // Befehlszeile: tippen, Tab, Enter muss ein Ziel liefern
  let zeile = befehlszeileOeffnen();
  for (const zeichen of "hilf") zeile = befehlszeileTaste(zeile, { code: "KeyX", zeichen }, umgebung).zustand;
  fensterZeichnen(spiel, "befehlszeile", zeile);
  if (!befehlszeileTaste(zeile, { code: "Enter" }, umgebung).befehlszeile) throw new Error("Befehlszeile ohne Ziel für hilf");
}

// Feinde Ninkasis, die noch auf der Karte stehen (für die Prüfung des Siegs in der Arena)
function feindeImSpiel(spiel) {
  return alleEntitaeten(spiel.zustand).some((entitaet) => entitaet.ki && entitaet.position && entitaet.fraktion !== "ninkasi");
}

function invariantenPruefen(spiel) {
  const zustand = spiel.zustand;
  const belegteFelder = new Set();
  for (const entitaet of alleEntitaeten(zustand)) {
    for (const [wertName, wert] of Object.entries(entitaet.werte || {})) {
      if (!Number.isInteger(wert.aktuell) || wert.aktuell < 0) throw new Error(`#${entitaet.id} ${wertName} ungültig: ${wert.aktuell}`);
      if (wert.aktuell > hoechstwert(spiel, entitaet, wertName)) throw new Error(`#${entitaet.id} ${wertName} über dem Höchstwert: ${wert.aktuell}`);
    }
    if (entitaet.position) {
      if (!passierbar(spiel, entitaet.position.x, entitaet.position.y)) throw new Error(`#${entitaet.id} (${entitaet.typ}) steht in der Wand (${spiel.zustand.ebene.felder[entitaet.position.y][entitaet.position.x]} auf ${entitaet.position.x},${entitaet.position.y})`);
      if (entitaet.fraktion !== undefined) {
        const feldSchluessel = `${entitaet.position.x},${entitaet.position.y}`;
        if (belegteFelder.has(feldSchluessel)) throw new Error(`Zwei Wesen auf ${feldSchluessel}`);
        belegteFelder.add(feldSchluessel);
      }
    }
  }
  if (!zustand.vorbei && spielerin(zustand).werte.lp.aktuell <= 0) throw new Error("Ninkasi tot, Spiel nicht vorbei");
  // Tod und Auslöser (siehe src/systeme/tod.js, src/kern/ausloeser.js)
  for (const entitaet of alleEntitaeten(zustand)) {
    const lebenswert = entitaet.werte?.[entitaet.lebenswert || "lp"];
    if (lebenswert && lebenswert.aktuell <= 0 && entitaet.id !== zustand.spielerinId) throw new Error(`#${entitaet.id} mit Lebenswert 0 noch im Spiel`);
    if (entitaet.getragenVon !== undefined && !zustand.entitaeten[entitaet.getragenVon]?.inventar?.includes(entitaet.id)) throw new Error(`#${entitaet.id} getragen von fehlender Trägerin`);
    // Stapel, Ladungen und Ausrüstung (src/systeme/inventar.js, src/systeme/ausruestung.js)
    if (entitaet.anzahl !== undefined && !(Number.isInteger(entitaet.anzahl) && entitaet.anzahl >= 1)) throw new Error(`#${entitaet.id} mit Anzahl ${entitaet.anzahl}`);
    if (entitaet.ladungen?.aktuell !== undefined && !(entitaet.ladungen.aktuell >= 1 && entitaet.ladungen.aktuell <= entitaet.ladungen.hoechstens)) throw new Error(`#${entitaet.id} mit ${entitaet.ladungen.aktuell} Ladungen`);
    for (const angelegtId of entitaet.ausgeruestet || []) if (!entitaet.inventar?.includes(angelegtId)) throw new Error(`#${entitaet.id} hat #${angelegtId} angelegt, aber nicht im Gepäck`);
    // Verschleiß und Unbekanntes (src/systeme/verschleiss.js, src/systeme/kennen.js)
    const haltbarkeit = entitaet.haltbarkeit?.aktuell;
    if (haltbarkeit !== undefined && !(Number.isInteger(haltbarkeit) && haltbarkeit >= 1 && haltbarkeit <= entitaet.haltbarkeit.hoechstens)) throw new Error(`#${entitaet.id} mit Haltbarkeit ${haltbarkeit} nach dem Vorgang`);
    if (entitaet.verdirbt) {
      if (!(entitaet.verdirbtUm >= zustand.zeit)) throw new Error(`#${entitaet.id} hätte um ${entitaet.verdirbtUm} verderben sollen`);
      if (!zustand.warteschlange.some((eintrag) => eintrag.gebundenAn === entitaet.id && eintrag.ereignistyp === "verderben" && eintrag.zeit === entitaet.verdirbtUm)) throw new Error(`#${entitaet.id} verdirbt ohne Zeitereignis`);
    }
    if (entitaet.etikett !== undefined && zustand.wissen?.erkannt.includes(entitaet.typ)) throw new Error(`#${entitaet.id} trägt ein Etikett, obwohl ${entitaet.typ} erkannt ist`);
  }
  for (const eintrag of zustand.warteschlange) {
    if (eintrag.gebundenAn !== undefined && !zustand.entitaeten[eintrag.gebundenAn]) throw new Error(`Zeitereignis gebunden an fehlende #${eintrag.gebundenAn}`);
  }
  if (spiel.anstehendeAusloeser.length) throw new Error("Auslöser nach Abschluss des Vorgangs noch vorgemerkt");
  // Leistung (kern/raumindex.js, kern/zeit.js): der Index stimmt mit dem Zustand überein, die Warteschlange ist ein Heap
  const abweichungen = indexPruefen(zustand);
  if (abweichungen.length) throw new Error(`Räumlicher Index weicht ab: ${abweichungen.join("; ")}`);
  if (!warteschlangeGueltig(zustand)) throw new Error("Warteschlange ist kein gültiger Heap");
  lernstandPruefen(spiel);
}

// Skills und EP (src/systeme/skills.js, src/systeme/lernen.js): ganzzahlig, Stufe höchstens 5, und die EP
// ändern sich nur durch Meldungen: ep_gewonnen (Tiefe, Wissen, Rezept, Sieg) und Lernbefehle
let epBuch = null;

function lernstandPruefen(spiel) {
  const ninkasi = spielerin(spiel.zustand);
  const { bezugswert, stufen, raengeNachTier } = spiel.daten.regeln.lernen;
  if (!(Number.isInteger(ninkasi.epGuthaben) && ninkasi.epGuthaben >= 0)) throw new Error(`EP ungültig: ${ninkasi.epGuthaben}`);
  for (const [name, { lernpunkte, rest }] of Object.entries(ninkasi.skills)) {
    const definition = spiel.daten.skills[name];
    const hoechst = stufen.reduce((summe, kosten) => summe + kosten, 0) * (definition.rang ?? raengeNachTier[definition.tier - 1]);
    if (!(Number.isInteger(lernpunkte) && lernpunkte >= 0 && lernpunkte <= hoechst)) throw new Error(`${name}: Lernpunkte ${lernpunkte}`);
    if (!(Number.isInteger(rest) && rest >= 0 && rest < bezugswert)) throw new Error(`${name}: Rest ${rest}`);
  }
  const unerklaert = ninkasi.epGuthaben - epBuch.erwartet;
  if (unerklaert < 0) throw new Error(`${-unerklaert} EP verloren`);
  if (unerklaert > 0) throw new Error(`${unerklaert} EP ohne Meldung`);
}

const epTopf = (spiel) => (zaehler.epJeTiefe[spiel.zustand.tiefe] ??= { tiefe: 0, wissen: 0, rezept: 0, sieg: 0 });

// Lernmeldungen ins Buch
function lernmeldungBuchen(spiel, meldung) {
  if (meldung.art === "gelernt") epBuch.erwartet -= meldung.ep;
  if (meldung.art === "ep_gewonnen") {
    epBuch.erwartet += meldung.ep;
    epTopf(spiel)[meldung.quelle] += meldung.ep;
  }
}

// Eine zufällige gültige Verteilung der Eigenschaften wie bei der Erstellung
function zufallsEigenschaften(botZufall) {
  const { eigenschaftStart, eigenschaftPunkte, eigenschaftHoechstens } = daten.regeln.lernen;
  const eigenschaften = Object.fromEntries(Object.keys(daten.eigenschaften).map((name) => [name, eigenschaftStart]));
  const namen = Object.keys(eigenschaften);
  for (let punkt = 0; punkt < eigenschaftPunkte; punkt++) {
    const frei = namen.filter((name) => eigenschaften[name] < eigenschaftHoechstens);
    eigenschaften[frei[zufallsGanzzahl(botZufall, 0, frei.length - 1)]]++;
  }
  return eigenschaften;
}

function zufallsbefehl(botZufall, spiel) {
  const gesteuerte = gesteuerteEntitaet(spiel.zustand);
  const wurf = zufallsGanzzahl(botZufall, 1, 100);
  if (istAllmaechtig(spiel) && wurf >= 98) return allmachtsbefehl(botZufall, spiel, wurf);
  if (wurf <= 5) return { art: "warten" };
  if (wurf <= 10) return { art: "aufheben" };
  if (wurf <= 13 && gesteuerte.werte.lp.aktuell < 70) return { art: "trinken", gegenstandId: erstesGetraenk(spiel.zustand, gesteuerte) };
  if (wurf === 17 && gesteuerte.inventar?.length) {
    // etwas fallen lassen, damit Gepäck und Boden in Bewegung bleiben
    return { art: "fallenlassen", gegenstandId: gesteuerte.inventar[zufallsGanzzahl(botZufall, 0, gesteuerte.inventar.length - 1)] };
  }
  const anlegbare = (gesteuerte.inventar || []).filter((id) => spiel.zustand.entitaeten[id]?.ausruestung);
  if (wurf >= 14 && wurf <= 16 && anlegbare.length) {
    // Ausrüstung an- oder ablegen (tauscht bei vollem Platz)
    const id = anlegbare[zufallsGanzzahl(botZufall, 0, anlegbare.length - 1)];
    return { art: (gesteuerte.ausgeruestet || []).includes(id) ? "ablegen" : "anlegen", gegenstandId: id };
  }
  if (wurf <= 15 && gesteuerte.inventar?.length) {
    // Wurf auf ein Feld in der Nähe; abgelehnte Ziele (zu weit, nicht sichtbar) prüfen die Ablehnung gleich mit
    const ziel = { x: gesteuerte.position.x + zufallsGanzzahl(botZufall, -5, 5), y: gesteuerte.position.y + zufallsGanzzahl(botZufall, -5, 5) };
    return { art: "werfen", gegenstandId: gesteuerte.inventar[0], ziel };
  }
  if (wurf >= 18 && wurf <= 20 && faehigkeitenVon(spiel, gesteuerte).length) return faehigkeitUeberZielmodus(botZufall, spiel, gesteuerte);
  // Fernwaffe (src/systeme/fernkampf.js): Schuss auf ein Feld in der Nähe oder Nachladen, auch ohne Fernwaffe, so werden
  // die Ablehnungen mitgeprüft
  if (wurf === 23) {
    const ziel = { x: gesteuerte.position.x + zufallsGanzzahl(botZufall, -6, 6), y: gesteuerte.position.y + zufallsGanzzahl(botZufall, -6, 6) };
    return { art: "schiessen", ziel };
  }
  if (wurf === 24) return { art: "nachladen" };
  // Brauen (src/systeme/brauen.js) über das Fenster: neben einem Kessel oft, sonst selten, dann ohne Kessel abgelehnt
  if (wurf === 25 || (wurf > 25 && wurf <= 40 && kesselBei(spiel, gesteuerte))) return brauenUeberFenster(botZufall, spiel);
  // Bestreichen (src/systeme/bestreichen.js): ein zufälliger Absud auf ein zufälliges Stück, Abwischen eines zufälligen;
  // abgelehnte Paare prüfen die Ablehnungen mit
  if ((wurf === 26 || wurf === 27) && gesteuerte.inventar?.length) {
    const zufallsstueck = () => gesteuerte.inventar[zufallsGanzzahl(botZufall, 0, gesteuerte.inventar.length - 1)];
    const absude = gesteuerte.inventar.filter((id) => spiel.zustand.entitaeten[id]?.absud);
    if (wurf === 27) return { art: "abwischen", gegenstandId: zufallsstueck() };
    if (absude.length) return { art: "bestreichen", gegenstandId: absude[zufallsGanzzahl(botZufall, 0, absude.length - 1)], zielId: zufallsstueck() };
  }
  if (wurf === 22 && gesteuerte.epGuthaben > 0) {
    const befehl = lernenUeberSkillfenster(botZufall, spiel);
    if (befehl) return befehl;
  }
  if (wurf === 21 && gesteuerte.epGuthaben > 0) {
    // Lernen bis zu einer zufälligen Stufe von 0 bis 6 auf einen zufälligen Skill, auch gesperrte, so werden die
    // Ablehnungen mitgeprüft (ungueltig, zu_wenig_ep); ohne Skills auf einen unbekannten Namen, der abgelehnt wird
    const namen = Object.keys(spiel.daten.skills);
    if (namen.length === 0) namen.push("gibt_es_nicht");
    zaehler.anzahlLernbefehle++;
    return { art: "lernen", skill: namen[zufallsGanzzahl(botZufall, 0, namen.length - 1)], stufe: zufallsGanzzahl(botZufall, 0, 6) };
  }
  return { art: "bewegen", dx: zufallsGanzzahl(botZufall, -1, 1), dy: zufallsGanzzahl(botZufall, -1, 1) };
}

// Braufenster wie im Browser (eingabe/brauen.js): ein paar zufällige Tasten, dann Enter; ohne Kessel ein Befehl, der
// abgelehnt wird
function brauenUeberFenster(botZufall, spiel) {
  zaehler.anzahlBraubefehle++;
  const offen = braufensterOeffnen(spiel);
  if (offen.grund) return { art: "brauen", zutaten: [] };
  let zustand = offen.zustand;
  const tasten = zufallsGanzzahl(botZufall, 1, 10);
  for (let i = 0; i < tasten; i++) {
    // Buchstaben für Zutaten, Ziffern 1 bis 4 für Gewürz, Kultur, Absicht und Schule
    const wahl = zufallsGanzzahl(botZufall, 0, 10);
    const taste = wahl < 7 ? { code: `Key${"ABCDEFG"[wahl]}`, zeichen: "abcdefg"[wahl] } : { code: `Digit${wahl - 6}` };
    zustand = brauTaste(zustand, taste, spiel).zustand;
  }
  fensterZeichnen(spiel, "brauen", zustand);
  return brauTaste(zustand, { code: "Enter" }, spiel).befehl;
}

// Testkammer: meist etwas erzeugen (Wesen oder Gegenstand), sonst in eine zufällige Tiefe wechseln, auch eine, die es
// nicht gibt, so werden die Ablehnungen mitgeprüft
function allmachtsbefehl(botZufall, spiel, wurf) {
  if (wurf === 100) {
    zaehler.anzahlTiefenwahl++;
    return { art: "tiefe_waehlen", tiefe: zufallsGanzzahl(botZufall, -1, spiel.zustand.plan.tiefen.length) };
  }
  const { wesen, gegenstaende } = erzeugbareTypen(spiel.daten);
  const typen = [...wesen, ...gegenstaende];
  zaehler.anzahlErzeugt++;
  return { art: "erzeugen", typ: typen[zufallsGanzzahl(botZufall, 0, typen.length - 1)] };
}

// EP wie im Browser über das Skillfenster (eingabe/charakter.js): alle Sets offen, gesperrte Skills mal sichtbar, mal
// nicht; einen Skill wählen, dann Enter oder Umschalt+Enter; zeichnet das Fenster dabei; null, wenn das Fenster nichts
// ausgibt (Kopfzeile, gesperrt, zu wenig EP)
function lernenUeberSkillfenster(botZufall, spiel) {
  const sets = [...new Set(Object.values(spiel.daten.skills).map((definition) => definition.set))];
  const skillfenster = { gesperrteSkillsZeigen: zufallsGanzzahl(botZufall, 0, 1) === 1, skillsetsOffen: Object.fromEntries(sets.map((set) => [set, true])) };
  let zustand = charakterfensterOeffnen();
  for (let schritt = zufallsGanzzahl(botZufall, 0, 6); schritt > 0; schritt--) zustand = charakterTaste(zustand, { code: "ArrowDown" }, spiel, skillfenster).zustand;
  fensterZeichnen(spiel, "charakter", zustand, skillfenster);
  const ergebnis = charakterTaste(zustand, { code: "Enter", umschalt: zufallsGanzzahl(botZufall, 0, 1) === 1 }, spiel, skillfenster);
  if (!ergebnis.befehl) return null;
  zaehler.anzahlLernbefehle++;
  zaehler.anzahlUeberFenster++;
  return ergebnis.befehl;
}

// Startoptionen { eigenschaften, eigenheiten } wie im Browser über die Charaktererstellung (eingabe/erstellung.js): zufällige
// Pfeiltasten (sie nehmen auch Eigenheiten an und ab), dann Enter; bleiben Punkte übrig, werden sie reihum vergeben
function wahlUeberErstellung(botZufall) {
  let zustand = erstellungOeffnen(daten, null);
  const tasten = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
  for (let schritt = 0; schritt < 40; schritt++) zustand = erstellungTaste(zustand, { code: tasten[zufallsGanzzahl(botZufall, 0, 3)] }, daten).zustand;
  for (let versuch = 0; versuch < 60; versuch++) {
    const ergebnis = erstellungTaste(zustand, { code: "Enter" }, daten);
    if (ergebnis.start) return ergebnis.start;
    // zu viele Punkte vergeben (ein Makel abgewählt oder ein Vorzug gewählt): reihum wieder wegnehmen
    const richtung = restpunkte(daten, zustand.eigenschaften, zustand.eigenheiten) < 0 ? "ArrowLeft" : "ArrowRight";
    zustand = erstellungTaste(erstellungTaste(zustand, { code: "ArrowDown" }, daten).zustand, { code: richtung }, daten).zustand;
  }
  throw new Error("Charaktererstellung kommt nicht zum Start");
}

// Fähigkeit wie im Browser über den Zielmodus (eingabe/zielmodus.js): ein Ziel per Tab oder ein Feld in der Nähe;
// den Befehl gibt der Bot auch, wenn die Vorschau einen Grund dagegen nennt, so wird die Ablehnung mitgeprüft
function faehigkeitUeberZielmodus(botZufall, spiel, gesteuerte) {
  const faehigkeiten = faehigkeitenVon(spiel, gesteuerte);
  const faehigkeit = faehigkeiten[zufallsGanzzahl(botZufall, 0, faehigkeiten.length - 1)];
  const beginn = zielmodusBeginnen(spiel, { zweck: "faehigkeit", faehigkeit });
  if (beginn.befehl) return beginn.befehl;
  if (!beginn.modus) return { art: "faehigkeit", faehigkeit };
  let modus = beginn.modus;
  if (zufallsGanzzahl(botZufall, 1, 2) === 1) modus = zielmodusTaste(spiel, modus, "Tab", belegung).modus;
  else modus = cursorSetzen(spiel, modus, { x: gesteuerte.position.x + zufallsGanzzahl(botZufall, -7, 7), y: gesteuerte.position.y + zufallsGanzzahl(botZufall, -7, 7) });
  return { art: "faehigkeit", faehigkeit, ziel: zielangabeVon(spiel, modus) };
}

// Ablauf der Eingabe aus Einzelbefehlen (Reise, Rasten, Erkunden), wie im Browser; gibt den Haltegrund zurück
function ablaufLaufenLassen(spiel, beginn, naechsterSchritt) {
  if (beginn.grund) return beginn.grund;
  const ablauf = beginn.reise ?? beginn.ablauf;
  for (let schritt = 0; schritt < 1500; schritt++) {
    const ergebnis = naechsterSchritt(spiel, ablauf, einstellungen);
    if (ergebnis.halt) return ergebnis.halt;
    if (!befehlGeben(spiel, ergebnis.befehl).ok) return "abgelehnt";
    invariantenPruefen(spiel);
  }
  return "zu_lang";
}

// Reise zu einem zufälligen bekannten Feld, wie per Mausklick
function reisen(botZufall, spiel) {
  const ebene = spiel.zustand.ebene;
  const bekannteFelder = [];
  ebene.erinnerung.forEach((kennung, feldIndex) => {
    const x = feldIndex % ebene.breite, y = Math.floor(feldIndex / ebene.breite);
    if (kennung !== null && passierbar(spiel, x, y)) bekannteFelder.push({ x, y });
  });
  const ziel = bekannteFelder[zufallsGanzzahl(botZufall, 0, bekannteFelder.length - 1)];
  return ablaufLaufenLassen(spiel, reiseBeginnen(spiel, ziel, einstellungen), naechsterReiseschritt);
}

// Reise zu einer bekannten Treppe und hinüber in die nächste Tiefe (Ebenenwechsel, src/systeme/ebenen.js)
function treppeNehmen(botZufall, spiel) {
  const ebene = spiel.zustand.ebene;
  const treppen = [];
  ebene.erinnerung.forEach((kennung, feldIndex) => {
    const x = feldIndex % ebene.breite, y = Math.floor(feldIndex / ebene.breite);
    if (kennung !== null && bekanntesGelaendeAuf(spiel, x, y)?.treppe) treppen.push({ x, y });
  });
  if (!treppen.length) return "keine_bekannt";
  const ziel = treppen[zufallsGanzzahl(botZufall, 0, treppen.length - 1)];
  const gesteuerte = gesteuerteEntitaet(spiel.zustand);
  const dort = gesteuerte.position.x === ziel.x && gesteuerte.position.y === ziel.y;
  const haltegrund = dort ? "angekommen" : ablaufLaufenLassen(spiel, reiseBeginnen(spiel, ziel, einstellungen), naechsterReiseschritt);
  if (haltegrund !== "angekommen" || spiel.zustand.vorbei) return haltegrund;
  const ergebnis = befehlGeben(spiel, { art: "treppe" });
  invariantenPruefen(spiel);
  return ergebnis.ok ? `nach_tiefe_${spiel.zustand.tiefe}` : ergebnis.grund;
}

// Laufen in eine zufällige Richtung, wie mit Umschalt plus Richtung
function laufen(botZufall, spiel) {
  const richtung = { dx: zufallsGanzzahl(botZufall, -1, 1), dy: zufallsGanzzahl(botZufall, -1, 1) };
  if (!richtung.dx && !richtung.dy) richtung.dx = 1;
  return ablaufLaufenLassen(spiel, laufenBeginnen(spiel, richtung, einstellungen), naechsterLaufschritt);
}

// Umbelegen wie mit Ziffer im Fenster, Ziehen oder Umschalt+Ziffer; würfelt nur mit dem Zufall des Bots
function leistenUmbelegen(botZufall, spiel) {
  const gesteuerte = gesteuerteEntitaet(spiel.zustand);
  const wurf = zufallsGanzzahl(botZufall, 1, 4);
  const stelle = zufallsGanzzahl(botZufall, 0, 9);
  if (wurf === 1) botLeisten = leisteWechseln(botLeisten, zufallsGanzzahl(botZufall, 0, ANZAHL_LEISTEN - 1));
  else if (wurf === 2) botLeisten = plaetzeTauschen(botLeisten, stelle, zufallsGanzzahl(botZufall, 0, 9));
  else if (wurf === 3) botLeisten = platzLeeren(botLeisten, stelle);
  else {
    const typ = spiel.zustand.entitaeten[(gesteuerte.inventar || [])[0]]?.typ;
    if (typ) botLeisten = platzBelegen(botLeisten, stelle, { art: "gegenstand", typ });
  }
}

// Ein Platz der Schnellleiste wie mit seiner Ziffer: Getränk sofort, Fähigkeit über den Zielmodus, bestätigt mit
// derselben Ziffer; gibt einen Befehl zurück oder null
function schnellleisteBenutzen(botZufall, spiel) {
  const stelle = zufallsGanzzahl(botZufall, 0, 9);
  const ergebnis = platzAusloesen(spiel, botLeisten, stelle);
  if (!ergebnis || ergebnis.grund) return null;
  if (ergebnis.befehl) return ergebnis.befehl;
  const beginn = zielmodusBeginnen(spiel, ergebnis.auswahl, { platz: stelle });
  if (beginn.befehl) return beginn.befehl;
  if (!beginn.modus) return null;
  const ziffer = stelle === 9 ? "Digit0" : `Digit${stelle + 1}`;
  return zielmodusTaste(spiel, beginn.modus, ziffer, belegung).befehl ?? null;
}

// Ein zufälliger Ablauf: meist Reise, sonst Laufen, Erkunden, Rasten oder Treppe; gibt "art:haltegrund" zurück
function ablaufWaehlen(botZufall, spiel) {
  if (zufallsGanzzahl(botZufall, 1, 6) === 1) return `treppe:${treppeNehmen(botZufall, spiel)}`;
  if (zufallsGanzzahl(botZufall, 1, 4) === 1) return `laufen:${laufen(botZufall, spiel)}`;
  const wurf = zufallsGanzzahl(botZufall, 1, 5);
  if (wurf === 4) return `erkunden:${ablaufLaufenLassen(spiel, erkundenBeginnen(spiel, einstellungen), naechsterErkundungsschritt)}`;
  if (wurf === 5) return `rasten:${ablaufLaufenLassen(spiel, rastenBeginnen(spiel, einstellungen), naechsterRastschritt)}`;
  return `reise:${reisen(botZufall, spiel)}`;
}

// Untersuchen wie mit Taste X: Ninkasis Feld mit ihren Werten, dann per Tab das nächste Wesen und ein Feld daneben;
// würfelt nicht, damit der Lauf derselbe bleibt
function untersuchen(spiel) {
  const gesteuerte = gesteuerteEntitaet(spiel.zustand);
  feldBeschreiben(spiel, gesteuerte.position);
  werteAufschluesseln(spiel, gesteuerte);
  let modus = zielmodusBeginnen(spiel, { zweck: "untersuchen" }).modus;
  modus = zielmodusTaste(spiel, modus, "Tab", belegung).modus;
  feldBeschreiben(spiel, modus.cursor);
  modus = zielmodusTaste(spiel, modus, "Numpad6", belegung).modus;
  feldBeschreiben(spiel, modus.cursor);
  if (zielmodusTaste(spiel, modus, "KeyX", belegung).modus !== null) throw new Error("X schließt das Untersuchen nicht");
}

// Ein Lauf zu einem Startwert; gibt die Zeile der Tabelle zurück, Fehler zählt er und gibt sie als Zeile zurück
function laufSpielen(startwert) {
  try {
    // jeder zweite Lauf mit eigener Verteilung der Eigenschaften (Startoption, gehört zum Spielstand)
    // jeder vierte über die Tasten der Charaktererstellung, dann auch mit Eigenheiten
    const wahl = startwert % 4 === 0 ? wahlUeberErstellung(zufallErzeugen(startwert + 2_000_000)) : { eigenschaften: zufallsEigenschaften(zufallErzeugen(startwert + 1_000_000)) };
    const arenen = Object.keys(daten.arenen);
    const arena = startwert % 5 === 4 ? { spielart: "arena", arena: aufstellungAus(daten, arenen[Math.floor(startwert / 5) % arenen.length]) } : {};
    const optionen = { ...(startwert % 2 === 0 ? wahl : {}), ...(startwert % 5 === 3 ? { spielart: "allmaechtig" } : {}), ...arena };
    const spiel = neuesSpiel(daten, startwert, optionen);
    botLog = new Log(ohneDom(), anzeigetexte);
    botLeisten = leistenNachfuehren(spiel, neueLeisten());
    // jeder vierte Lauf wird mitten im Lauf gespeichert und geladen; die Kopie bekommt am Ende die übrigen Befehle der
    // Aufzeichnung und muss denselben Zustand haben wie der echte Lauf (eingabe/speicherstand.js)
    let geladeneKopie = null;
    botLog.leeren(spiel);
    hoererAnmelden(spiel, (meldung) => mitWarnungen(() => botLog.melden(meldung)));
    // was Ninkasi beim Start schon sieht, bringt Wissens-EP, bevor der Hörer angemeldet ist
    epBuch = { erwartet: spielerin(spiel.zustand).epGuthaben };
    epTopf(spiel).wissen += spielerin(spiel.zustand).epGuthaben - daten.regeln.lernen.startEp;
    // Chronik wie im Browser: Meldungen und Sichtungen zählen, am Ende ein Eintrag (eingabe/chronik.js)
    const botChronik = neueChronik();
    const gesehen = new Set();
    hoererAnmelden(spiel, (meldung) => meldungZaehlen(botChronik, spiel, meldung));
    let getoetet = 0, getrunkeneBiere = 0;
    hoererAnmelden(spiel, (meldung) => {
      lernmeldungBuchen(spiel, meldung);
      if (meldung.art === "gelernt") zaehler.anzahlGelernt++;
      if (meldung.art === "skillstufe") zaehler.anzahlSkillstufen++;
      if (geraeuschGehoert(spiel, meldung)) zaehler.meldungenFuerNinkasi.gehoert++;
      else if (meldung.art !== "laerm") zaehler.meldungenFuerNinkasi[meldungWahrnehmbar(spiel, meldung) ? "gezeigt" : "verborgen"]++;
      if (meldung.art === "tod" && meldung.opfer.id !== spiel.zustand.spielerinId) getoetet++;
      const vonNinkasi = meldung.wer?.id === spiel.zustand.spielerinId;
      if (meldung.art === "getrunken" && vonNinkasi) getrunkeneBiere++;
      if (meldung.art === "geworfen" && vonNinkasi) zaehler.anzahlWuerfe++;
      if (meldung.art.startsWith("gebraut") && vonNinkasi) zaehler.anzahlSude++;
      if (meldung.art === "gebraut_getroffen" && vonNinkasi) zaehler.anzahlSudeGetroffen++;
      if (meldung.art === "angelegt") zaehler.anzahlAngelegt++;
      if (meldung.art === "allmacht_bewahrt") zaehler.anzahlBewahrt++;
      if (meldung.art === "jaegerin_naht") zaehler.anzahlJaegerinnen++;
      if (meldung.art === "zustand_beginnt" && meldung.zustand === "filmriss") zaehler.anzahlFilmrisse++;
      if (meldung.art === "faehigkeit" && meldung.wer.id === spiel.zustand.spielerinId) zaehler.ninkasisFaehigkeiten++;
      if (meldung.wer?.id === spiel.zustand.spielerinId) return;
      if (meldung.art === "faehigkeit") zaehler.gegnerfaehigkeiten.gewirkt++;
      if (meldung.art === "aktion_beginnt") zaehler.gegnerfaehigkeiten.begonnen++;
      if (meldung.art === "aktion_abgebrochen") zaehler.gegnerfaehigkeiten.abgebrochen++;
      if (meldung.art === "getrunken") zaehler.gegnerfaehigkeiten.getrunken++;
      if (meldung.art === "geworfen") zaehler.gegnerfaehigkeiten.geworfen++;
    });
    const botZufall = zufallErzeugen(startwert);
    // jede zweite Arena kämpft nach der Taktik wie der automatische Kampf im Browser, mit gelegentlichen Zufallsbefehlen
    const arenaAblauf = istArena(spiel) && startwert % 10 === 4 ? arenakampfBeginnen(spiel).ablauf : null;
    while (spiel.befehle.length < hoechsteBefehlszahl && !spiel.zustand.vorbei) {
      if (arenaAblauf && zufallsGanzzahl(botZufall, 1, 10) > 1) {
        const schritt = naechsterArenaschritt(spiel, arenaAblauf);
        if (schritt.halt) break;
        if (!befehlGeben(spiel, schritt.befehl).ok) befehlGeben(spiel, { art: "warten" });
        invariantenPruefen(spiel);
        continue;
      }
      if (zufallsGanzzahl(botZufall, 1, 100) <= 3) {
        const haltegrund = ablaufWaehlen(botZufall, spiel);
        zaehler.reisenNachHaltegrund[haltegrund] = (zaehler.reisenNachHaltegrund[haltegrund] || 0) + 1;
        continue;
      }
      if (startwert % 4 === 1 && !geladeneKopie && spiel.befehle.length >= hoechsteBefehlszahl / 3) {
        const gelesen = speicherstandLesen(daten, speicherstandText(spiel, { leisten: botLeisten, logzeilen: botLog.zeilen }));
        if (gelesen.grund) throw new Error(`Speicherstand nicht lesbar: ${gelesen.grund}`);
        if (JSON.stringify(gelesen.oberflaeche.leisten) !== JSON.stringify(botLeisten)) throw new Error("Leisten nach dem Laden anders");
        geladeneKopie = gelesen.spiel;
      }
      if (zufallsGanzzahl(botZufall, 1, 40) === 1) leistenUmbelegen(botZufall, spiel);
      const ausDerLeiste = zufallsGanzzahl(botZufall, 1, 30) === 1 ? schnellleisteBenutzen(botZufall, spiel) : null;
      const befehl = ausDerLeiste ?? zufallsbefehl(botZufall, spiel);
      befehlGeben(spiel, befehl);
      botLeisten = leistenNachfuehren(spiel, botLeisten);
      sichtungenZaehlen(botChronik, spiel, gesehen);
      invariantenPruefen(spiel);
      if (spiel.befehle.length % 10 === 0 && !spiel.zustand.vorbei) {
        untersuchen(spiel);
        oberflaecheZeichnen(spiel);
      }
      if (spiel.befehle.length % 500 === 0) {
        menueBedienen(spiel);
        fensterKlicksPruefen(spiel);
      }
    }
    if (geladeneKopie) {
      for (const befehl of spiel.befehle.slice(geladeneKopie.befehle.length)) {
        if (!befehlGeben(geladeneKopie, structuredClone(befehl)).ok) throw new Error("Geladene Kopie lehnt einen Befehl ab");
      }
      if (JSON.stringify(geladeneKopie.zustand) !== JSON.stringify(spiel.zustand)) throw new Error("Geladene Kopie ergibt anderen Zustand");
      zaehler.anzahlGeladen++;
    }
    laufEintragen(botChronik, spiel, { ergebnis: spiel.zustand.ergebnis ?? (spiel.zustand.vorbei ? "tod" : "aufgegeben"), datum: 0, version: "bot" });
    if (JSON.stringify(chronikGueltig(JSON.parse(JSON.stringify(botChronik)))) !== JSON.stringify(botChronik)) throw new Error("Chronik übersteht JSON nicht");
    if (zaehlerstand(botChronik, "tode") !== (zaehltMit(spiel) && spiel.zustand.vorbei ? 1 : 0)) throw new Error("Chronik zählt die Tode falsch");
    // ein einzelner Lauf darf ohne Sichtung bleiben (pendelt er zwischen Hub und Treppe), alle zusammen nicht
    if (zaehltMit(spiel)) {
      zaehler.laeufeGezaehlt++;
      if (gesehen.size) zaehler.laeufeMitSichtung++;
    }
    if (!zaehltMit(spiel) && Object.keys(botChronik.zaehler).length) throw new Error("Chronik zählt im allmächtigen Lauf oder in der Arena mit");
    if (istArena(spiel)) {
      zaehler.arenaAusgaenge[spiel.zustand.ergebnis === "sieg" ? "sieg" : spiel.zustand.vorbei ? "tod" : "offen"]++;
      zaehler.arenaWellen += spiel.zustand.arena.welle + (spiel.zustand.ergebnis === "sieg" ? 1 : 0);
      if (spiel.zustand.ergebnis === "sieg" && feindeImSpiel(spiel)) throw new Error("Sieg in der Arena, aber noch Feinde da");
      // Endfenster mit Nochmal und die Wahl der Arena mit allen Schaltern zeichnen (fehlende Texte fallen auf)
      fensterZeichnen(spiel, "ende", endeOeffnen());
      let wahl = arenawahlOeffnen();
      for (const code of ["ArrowDown", "Space", "Tab", "Tab"]) {
        wahl = arenawahlTaste(wahl, { code }, { daten, plaetze: [] }).zustand;
        fensterZeichnen(spiel, "arenawahl", wahl);
      }
      const start = arenawahlTaste(wahl, { code: "Enter" }, { daten, plaetze: [null, null, null] }).aktion;
      if (start?.spielart !== "arena" || !daten.arenen[start.arena] || !daten.taktiken[start.taktik]) throw new Error("Wahl der Arena startet nichts Gültiges");
    }
    if (istAllmaechtig(spiel) && spiel.zustand.vorbei) throw new Error("Ninkasi stirbt im allmächtigen Lauf");
    const vorschau = platzVorschau(speicherstandText(spiel, { leisten: botLeisten, gesehen, gespeichertAm: 1 }), daten.pruefsumme);
    if (vorschau.grund || vorschau.vorschau.tiefe !== spiel.zustand.tiefe) throw new Error("Vorschau des Speicherplatzes falsch");
    const nachgespielt = nachspielen(daten, JSON.parse(JSON.stringify(spielstand(spiel))));
    const zustaendeGleich = JSON.stringify(nachgespielt.zustand) === JSON.stringify(spiel.zustand);
    if (!zustaendeGleich) throw new Error("Nachspielen ergibt anderen Zustand");
    const ninkasi = spielerin(spiel.zustand);
    if (spiel.zustand.vorbei && spiel.zustand.ergebnis !== "sieg") zaehler.anzahlTode++;
    return (
      `${String(startwert).padStart(9)}  ${String(spiel.befehle.length).padStart(7)}  ${String(spiel.zustand.zeit).padStart(7)}  ` +
      `${String(ninkasi.werte.lp.aktuell).padStart(3)}  ${String(ninkasi.werte.mp.aktuell).padStart(3)}  ${String(ninkasi.werte.pp.aktuell).padStart(3)}  ` +
      `${String(ninkasi.werte.pegel.aktuell).padStart(5)}  ${String(getoetet).padStart(7)}  ` +
      `${String(getrunkeneBiere).padStart(5)}  ${spiel.zustand.ergebnis === "sieg" ? "Sieg in der Arena" : spiel.zustand.vorbei ? "tot" : "lebt"}, nachgespielt ok`
    );
  } catch (fehler) {
    zaehler.anzahlFehler++;
    return `${String(startwert).padStart(9)}  FEHLER: ${fehler.stack}`;
  }
}

if (istArbeiter()) {
  alsArbeiterStarten(laufSpielen, () => ({ ...zaehler, fehlendeTexte: [...fehlendeTexte] }));
} else {
  await hauptprogramm();
}

// Verteilt die Läufe auf die Arbeiter, schreibt die Zeilen in der Reihenfolge der Startwerte und am Ende die Summen
async function hauptprogramm() {
  console.log("Startwert  Befehle  Zeit     LP   MP   PP  Pegel  Getötet  Biere  Ergebnis");
  const startwerte = Array.from({ length: anzahlLaeufe }, (_, i) => ersterStartwert + i);
  const zeilen = [];
  let naechsteZeile = 0;
  const abschluesse = await parallelAusfuehren(import.meta.url, startwerte, {
    anzahlFaeden,
    argumente: process.argv.slice(2),
    beiErgebnis: (index, zeile) => {
      zeilen[index] = zeile;
      while (zeilen[naechsteZeile] !== undefined) console.log(zeilen[naechsteZeile++]);
    },
  });
  const { fehlendeTexte: alleFehlendenTexte = [], ...summe } = zaehlerSummieren(abschluesse);
  Object.assign(zaehler, summe);
  const haltegruende = Object.entries(zaehler.reisenNachHaltegrund).sort(([links], [rechts]) => links.localeCompare(rechts)).map(([grund, anzahl]) => `${grund} ${anzahl}`).join(", ");
  console.log(`\nAbläufe nach Haltegrund: ${haltegruende}`);
  console.log(`Fähigkeiten der Gegner: ${zaehler.gegnerfaehigkeiten.gewirkt} gewirkt, ${zaehler.gegnerfaehigkeiten.begonnen} lange Aktionen begonnen, ${zaehler.gegnerfaehigkeiten.abgebrochen} abgebrochen, ${zaehler.gegnerfaehigkeiten.getrunken} Mal getrunken, ${zaehler.gegnerfaehigkeiten.geworfen} Mal geworfen; ${zaehler.anzahlAngelegt} Mal angelegt, ${zaehler.anzahlWuerfe} Würfe Ninkasis, ${zaehler.ninkasisFaehigkeiten} Fähigkeiten Ninkasis`);
  console.log(`Meldungen für Ninkasi: ${zaehler.meldungenFuerNinkasi.gezeigt} gezeigt, ${zaehler.meldungenFuerNinkasi.verborgen} verborgen, ${zaehler.meldungenFuerNinkasi.gehoert} gehört`);
  console.log(`Brauen: ${zaehler.anzahlBraubefehle} Braubefehle, ${zaehler.anzahlSude} Sude, davon ${zaehler.anzahlSudeGetroffen} im Zielgebiet`);
  console.log(`Lernen: ${zaehler.anzahlLernbefehle} Lernbefehle (${zaehler.anzahlUeberFenster} über das Skillfenster), ${zaehler.anzahlGelernt} angenommen, ${zaehler.anzahlSkillstufen} Skillstufen erreicht`);
  if (zaehler.laeufeGezaehlt && !zaehler.laeufeMitSichtung) {
    console.log("Chronik hat in keinem Lauf eine Wesenart gesehen");
    zaehler.anzahlFehler++;
  }
  if (alleFehlendenTexte.length) {
    console.log(`Fehlende Texte in den Fenstern: ${alleFehlendenTexte.join("; ")}`);
    zaehler.anzahlFehler++;
  }
  const sekundenText = (millisekunden) => `${(millisekunden / 1000).toFixed(1).replace(".", ",")} s`;

  // Grundlage der Anfangsbalance: was eine Tiefe an EP hergibt, gemittelt über die Läufe (Zahlen der Daten vorläufig)
  const budget = Object.entries(zaehler.epJeTiefe).sort(([links], [rechts]) => links - rechts)
    .map(([stelle, { tiefe, wissen, rezept, sieg }]) => `Tiefe ${stelle}: Tiefen-EP ${Math.round(tiefe / anzahlLaeufe)}, Wissen ${Math.round(wissen / anzahlLaeufe)}, Rezept ${Math.round(rezept / anzahlLaeufe)}, Sieg ${Math.round(sieg / anzahlLaeufe)}`)
    .join("; ");
  console.log(`EP je Lauf: ${budget}`);
  console.log(`Speichern: ${zaehler.anzahlGeladen} Läufe mitten im Lauf gespeichert und geladen`);
  console.log(`Glimmer: ${zaehler.anzahlJaegerinnen} Psi-Jägerinnen erschienen, ${zaehler.anzahlFilmrisse} Filmrisse`);
  console.log(`Testkammer: ${zaehler.anzahlErzeugt} Mal erzeugt, ${zaehler.anzahlTiefenwahl} Mal Tiefe gewählt, ${zaehler.anzahlBewahrt} Mal vor dem Tod bewahrt`);
  console.log(`Arena: ${zaehler.arenaAusgaenge.sieg} Siege, ${zaehler.arenaAusgaenge.tod} Tode, ${zaehler.arenaAusgaenge.offen} offen, ${zaehler.arenaWellen} Wellen geschafft`);
  console.log(`${anzahlLaeufe} Läufe, ${zaehler.anzahlTode} tot, ${zaehler.anzahlFehler} Fehler`);
  console.log(`Dauer: ${sekundenText(performance.now())}`);
  process.exitCode = zaehler.anzahlFehler ? 1 : 0;
}
