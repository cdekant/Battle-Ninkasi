// Katalog der internen Haken (siehe docs/Architektur.md, Ereignisse).
// Nur Haken aus diesem Katalog lassen sich anmelden und auslösen; Mods ergänzen hier eigene.
//   inBetrieb:        die Logik löst den Haken schon aus (sonst reserviert für einen späteren Ausbau)
//   ausloeserErlaubt: Auslöser aus Daten dürfen daran hängen (nur Haken "danach", nie "davor")
//   ersatzErlaubt:    Ersatzwirkungen aus Daten dürfen daran hängen (nur Haken "davor", Regel je Haken in systeme/ersatz.js)
// Kontext der Haken mit Beteiligten: { quelleId, urheberId, zielId, ursache, kettentiefe, mittel, tags, kritisch, ... }

export const HAKENKATALOG = {
  vor_schaden: { inBetrieb: true, ausloeserErlaubt: false, ersatzErlaubt: true },      // + schadensart, menge; Handler ändern menge oder brechen ab (Ränge siehe unten)
  nach_schaden: { inBetrieb: true, ausloeserErlaubt: true },      // + schadensart, menge (> 0), ueberschuss
  nach_treffer: { inBetrieb: true, ausloeserErlaubt: true },      // kritisch im Kontext
  verfehlt: { inBetrieb: true, ausloeserErlaubt: true },          // + grund ("reagiert" | "ausgewichen" | "abgelenkt" | "geblockt" | "pariert"), aus trefferwurfMitFolgen + trefferwurfDaten
  vor_tod: { inBetrieb: true, ausloeserErlaubt: false, ersatzErlaubt: true }, // Abbruch verhindert den Tod, wenn der Lebenswert wieder über 0 liegt
  nach_tod: { inBetrieb: true, ausloeserErlaubt: true },          // + position des Opfers
  nach_wertaenderung: { inBetrieb: true, ausloeserErlaubt: false }, // { entitaet, wertName, vorher, nachher }
  vor_befehl: { inBetrieb: true, ausloeserErlaubt: false },       // { akteurId, befehl }; Handler ersetzen befehl oder brechen ab (dann warten)
  zustand_beginnt: { inBetrieb: true, ausloeserErlaubt: true },   // + zustand, nummer; Ziel ist die Trägerin
  zustand_endet: { inBetrieb: true, ausloeserErlaubt: true },     // + zustand, nummer, grund ("abgelaufen" | "entfernt" | "quelle_tot"), instanz
  vor_angriff: { inBetrieb: true, ausloeserErlaubt: false },       // + angriff (Name des Profils); Abbruch lässt diesen einzelnen Angriff aus
  // Ziel ist das bewegte Wesen, Quelle wer es bewegt (bei einem Schritt es selbst); + position (das Feld), art
  // ("schritt" | "stoss" | "zug" | "tausch" | "teleport" | "herausgedrueckt"), betritt_feld dazu herkunft (das Feld
  // davor), siehe systeme/bewegung.js
  verlaesst_feld: { inBetrieb: true, ausloeserErlaubt: true },
  betritt_feld: { inBetrieb: true, ausloeserErlaubt: true },
  zug_ende: { inBetrieb: true, ausloeserErlaubt: true },         // { akteurId }, Quelle und Ziel die Akteurin; nach ihrer Aktion
  // + gegenstandId (der Stapel im Gepäck, in den er kam); Quelle und Ziel, wer aufhebt (systeme/inventar.js)
  aufgehoben: { inBetrieb: true, ausloeserErlaubt: true },
  // + gegenstandId, art ("trinken" | "werfen" | "anlegen" | "ablegen"); Quelle und Ziel die Benutzerin
  gegenstand_benutzt: { inBetrieb: true, ausloeserErlaubt: true },
  // + faehigkeit (Name), verbrauch ({ wert: menge }, bezahlt), kosten ({ wert: menge }, nach Modifikatoren, bevor der
  // Pegel Fehlendes deckt); Quelle und Ziel die Wirkende; nach dem Bezahlen, vor Risiko
  // und Wirkung (auch wenn sie dann fehlschlägt), systeme/faehigkeiten.js
  faehigkeit_gewirkt: { inBetrieb: true, ausloeserErlaubt: true },
  // + faehigkeit, verbrauch wie faehigkeit_gewirkt, kritisch (ein Trefferwurf der Wirkung war kritisch), ablage
  // ({ verbrauchMp, verbrauchPp, ... } für die Effekte der Auslöser); Quelle und Ziel die Wirkende; nach der Wirkung auf
  // ihre Ziele, nicht nach Fehlschlag oder aufrechten Fähigkeiten, systeme/faehigkeiten.js
  faehigkeit_vollendet: { inBetrieb: true, ausloeserErlaubt: true },
  // + tiefe; Quelle und Ziel die Spielerin; nach jedem Wechsel der Ebene, wenn sie angekommen ist (systeme/ebenen.js)
  ebene_betreten: { inBetrieb: true, ausloeserErlaubt: true },
  // reserviert, siehe docs/Systemausbau.md
  zug_beginn: { inBetrieb: false, ausloeserErlaubt: true },
};

// Auslöser in den Daten: { bei, rolle?, ziel?, effekt, chance?, daempfung?, wenn? }
// Ränge der Schadensrechnung am Haken vor_schaden (systeme/kampf.js); Handler ohne Rang (100) liegen zwischen Angreifer
// und Rüstung. Hier im Kern, damit Systeme sie ohne Importkreis über systeme/kampf.js lesen (z.B. systeme/lernen.js).
export const RANG_ANGREIFER = 50, RANG_RUESTUNG = 200, RANG_WIDERSTAND = 300;
// Entrinnen (systeme/kampf.js) nach den Handlern ohne Rang, vor der Rüstung
export const RANG_ENTRINNEN = 150;
// Vorrat aus Widerstand (systeme/abwehr.js, Pegel und PP) gleich nach dem Widerstand, der ihn bemisst
export const RANG_ABWEHR = 350;
// Puffer an Zuständen (systeme/puffer.js) nach dem Widerstand und vor den Ersatzwirkungen, die ganze Treffer kosten
export const RANG_PUFFER = 380;
// Ersatzwirkungen (systeme/ersatz.js) nach dem Widerstand, damit nur echter Schaden eine Barriere verbraucht;
// am Haken vor_tod vor der Allmacht
export const RANG_ERSATZ = 400;
// Bierbauch (systeme/bierbauch.js) nach den Ersatzwirkungen, damit ein ganz abgefangener Treffer keinen Pegel kostet
export const RANG_BIERBAUCH = 450;

export const AUSLOESER_ROLLEN = ["quelle", "ziel"]; // welche Rolle die Trägerin im Ereignis haben muss
export const AUSLOESER_ZIELE = ["selbst", "quelle", "ziel", "feld"]; // worauf der Effekt wirkt
