// Zustände (siehe docs/Wirkungen.md, Zustände): zeitlich begrenzte Wirkungen an einer Entität.
// Daten (datenproben/zustaende.js):
//   name: { text, adjektiv?, tags?, dauer?, stapel?, hoechstStapel?, verlauf?, modifikatoren?, jeTick?, beimBeginn?,
//           beimEnde?, beimAblauf?, ausloeser?, gebundenAnQuelle?, endetUeberAbstand?, einzigeJeQuelle?, hoechstensJeQuelle?, losreissbar?,
//           endetMitWaffe?, endetNachAngriff?, endetNachZug?, endetMit?, waechst?, beiStapel?, faehigkeiten? }
//   adjektiv:     Textschlüssel eines Adjektivs, das vor dem Namen der Trägerin steht (Affix: ein gereiztes Essigbakterium)
//   dauer:        Zeiteinheiten; ohne Angabe unbegrenzt, bis der Zustand entfernt wird
//   stapel:       was beim erneuten Anwenden desselben Zustands geschieht (Vorgabe "erneuern"):
//                 "erneuern"    eine Instanz, die höhere Stärke, die längere Dauer
//                 "aufaddieren" eine Instanz, Stärken addiert bis hoechstStapel Anwendungen, Dauer erneuert
//                 "staerkster"  nur eine mindestens gleich starke Anwendung ersetzt die alte, sonst nichts
//                 "einzeln"     jede Anwendung eine eigene Instanz, höchstens hoechstStapel
//   hoechstStapel: mit dem Modifikator "hoechststapel" der Quelle (Plus, mit den Tags des Zustands; Griffe, Meister)
//   waechst: true  gewinnt je Welttick nach jeTick einen Stapel (Stärke +1) bis hoechstStapel, mit der Chance
//                 "zweiterStapel" der Quelle (Prozent, mit den Tags des Zustands) einen zweiten (Würgen)
//   beiStapel: { stapel, effekt }  erreicht eine wachsende Instanz diese Zahl der Stapel, wirkt der Effekt einmal auf die
//                 Trägerin (Quelle bleibt die Quelle des Zustands; Ohnmacht des Würgens, Griffe, göttlich); die Zahl
//                 gilt unverändert, auch wenn hoechststapel die Obergrenze hebt
//   endetMit: "zustand"  hält nur, solange die Trägerin diesen Zustand derselben Quelle trägt: ohne ihn wird er nicht
//                 gesetzt, endet jener, endet er mit demselben Grund (gewürgt nur, solange festgehalten)
//   verlauf:      "gleichbleibend" (Vorgabe) | "abklingend" | "ansteigend" | eigene Kurve
//                 [[anteilProzent, staerkeProzent], ...] über den Anteil der verstrichenen Dauer
//   modifikatoren: [{ ziel, art, betrag }], betrag je Stärke 1, mit dem Verlauf skaliert (siehe modifikatorSkaliert)
//   jeTick, beimBeginn, beimEnde, beimAblauf: Effekte auf die Trägerin; Mengen mit mitStaerke skalieren mit der Stärke
//   beimEnde:     bei jedem Grund des Endes (aufräumen, z.B. verschwinden)
//   beimAblauf:   nur wenn die Dauer abgelaufen ist, nach beimEnde (die nächste Stufe einer Krankheit, die geheilte
//                 Vorstufe bricht so nicht aus)
//   faehigkeiten: ["name"] gewährt der Trägerin, solange der Zustand wirkt (Fähigkeitsquelle "zustaende")
//   gebundenAnQuelle: endet mit dem Tod oder Verschwinden der Quelle (aufrechterhaltener Zauber, Beschworene)
//   endetUeberAbstand: n  endet mit dem Grund "abstand", sobald nach einer Bewegung der Trägerin oder der Quelle beide
//                 weiter als n Felder (Schachbrett) auseinander stehen oder die Quelle keinen Platz mehr hat (Festhalten);
//                 stand die Quelle beim Setzen näher, gilt dieser Abstand (abstandHoechstens an der Instanz)
//   einzigeJeQuelle: true  eine Quelle hat den Zustand höchstens an einer Trägerin; setzt sie ihn an einer neuen, endet
//                 er an der alten mit dem Grund "losgelassen" (Festhalten: gehalten wird eines auf einmal)
//   hoechstensJeQuelle: "ziel"  eine Quelle hat den Zustand an höchstens so vielen Trägerinnen, wie dieses Modifikatorziel an
//                 ihr sagt (Vorgabe 0, mindestens eine); setzt sie ihn an einer weiteren, endet der älteste mit dem Grund
//                 "losgelassen" (Fremde Augen, Hellsicht, göttlich)
//   losreissbar, endetMitWaffe: siehe systeme/festhalten.js
//   endetNachAngriff: true  endet mit dem Grund "verbraucht" nach dem nächsten Trefferwurf gegen die Trägerin, von wem
//                 auch immer (systeme/kampf.js trefferwurf), z.B. getäuscht durch die Finte (Fechten)
//                 trägt die Instanz eine kraft über 100, hält er mit dem Überschuss als Chance in Prozent weiter (Wurf
//                 weiterhalten; Bann (Geselle) am Schlaf)
//   fasst: n     Puffer: fängt so viele Schadenspunkte ab, bis er leer ist, dann endet er mit dem Grund "verbraucht"
//                 (systeme/puffer.js); Stärke und Kraft skalieren n, was er noch fasst, steht als puffer an der Instanz
//   endetNachZug: true  endet mit dem Grund "verbraucht" nach der nächsten eigenen Aktion der Trägerin, die nach dem Setzen
//                 beginnt (vor_befehl merkt sie an der Instanz als zugBegonnen, zug_ende beendet); ein erzwungenes Warten
//                 der Handlungsunfähigen zählt als Aktion (Letzter Stand)
//   unterhalt: { mp: 2 } kostet die Trägerin je Welttick, vor jeTick; Modifikatoren auf unterhalt.<wert> mit den Tags;
//              reicht ein Vorrat nicht, endet der Zustand mit dem Grund "unterhalt" (aufrechterhaltene Zauber)
//   handlungsunfaehig: true  die Trägerin muss warten (Ninkasi: jede Eingabe wird zu warten, siehe kern/spiel.js)
//   befehl: { veraenderer, ...parameter } oder eine Liste davon  verändert jeden Befehl der Trägerin, der Reihe nach
//                 (Register "befehlsveraenderer")
//   ki: { modul, ...parameter }            überlagert die KI, bei Ninkasi übernimmt sie die KI für die Dauer
//   fraktion: "urheber" | "eigene" | Name  überlagert die Fraktion ("eigene": mit allen verfeindet)
//   bewegung: Bewegungsart                  überlagert die Bewegungsart (Levitation, Phasen; welt/karte.js)
//   friede: true  zwischen der Trägerin und der Urheberin herrscht Friede, solange er wirkt (Liebe, systeme/fraktionen.js)
//   Fraktion, Friede, KI und Adjektiv werden beim Beginn in die Instanz geschrieben; es gilt die jüngste Überlagerung; das
//   Adjektiv steht so im Bezug der Meldungen (kern/ereignisse.js bezugAuf), ohne die Daten zu fragen
// Instanz an der Entität: zustaende: [{ nummer, name, quelleId, urheberId, urheberFraktion, beginn, ende, staerke, stapel,
//   abstandHoechstens?, zugBegonnen?, kraft?, spruenge?, puffer? }]
//   kraft: Prozent, mit denen die Quelle ihn wirkt (Modifikator "zustandskraft"), nur wenn nicht 100; skaliert die Stärke
//   spruenge: wie oft er schon von einer Trägerin zur nächsten übergesprungen ist (systeme/zustandssprung.js), jeder weitere
//   Sprung gelingt halb so oft; 1 auch nach einer Ansteckung (systeme/ansteckung.js), so einer steckt nicht weiter an;
//   fehlt bei 0, ein frisch gewirkter zählt beim Auffrischen neu
//   dazu ausFaehigkeit, wenn eine aufrechte Fähigkeit ihn gesetzt hat (systeme/faehigkeiten.js)
// Immunität: Wesen mit immunGegenZustaende: ["blutung"] (Tags) bekommen keinen Zustand mit einem dieser Tags
// Tags mit Mechanik: "kontrolle" (abnehmende Kontrolle, kontrollDauer), "wehrlos" (sicher getroffen, systeme/kampf.js)
//   eine Schadensart als Tag macht den Zustand zu ihrem Folgeschaden (brennend "feuer"), den Modifikatoren auf
//   "dauer.zustand" mit diesem Tag kürzen (zustandsdauer); Buffs tragen keine Schadensart als Tag
// Takt: Weltuhr (je Welttick, solange zeit < ende); Hast und Verlangsamung der Trägerin ändern daran nichts.
// Ende: Zeitereignis "zustand_ende", gebunden an die Trägerin; wurde der Zustand inzwischen verlängert,
// reiht es sich zum neuen Ende wieder ein. Modifikatoren liefert die Modifikatorquelle "zustaende" bei jeder
// Abfrage, mit Stärke und Verlauf zur aktuellen Zeit skaliert und mit der Quelle "zustand:<nummer>".

import { anmelden, holen } from "../kern/register.js";
import { alleEntitaeten, fraktionVon } from "../kern/zustand.js";
import { zustaendeGeaendert, traegerinnenIds } from "../kern/raumindex.js";
import { ereignisEinreihen } from "../kern/zeit.js";
import { hakenAusloesen, melden, bezugAuf } from "../kern/ereignisse.js";
import { effektAnwenden, wertAendern } from "../kern/effekte.js";
import { bausteinAnmelden } from "../kern/bausteine.js";
import { wertAufKurve } from "../kern/kurven.js";
import { modifikatorSkaliert, modifiziert, hatWert, prozentVon } from "../kern/werte.js";
import { wurfProzent } from "../kern/wurf.js";
import { abstand } from "../welt/karte.js";

export const STAPELREGELN = ["erneuern", "aufaddieren", "staerkster", "einzeln"];

export const VERLAEUFE = {
  gleichbleibend: [[0, 100], [100, 100]],
  abklingend: [[0, 100], [100, 0]],
  ansteigend: [[0, 0], [100, 100]],
};

export function definitionVon(spiel, name) {
  const definition = spiel.daten.zustaende?.[name];
  if (!definition) throw new Error(`Unbekannter Zustand "${name}"`);
  return definition;
}

export function istHandlungsunfaehig(spiel, entitaet) {
  return (entitaet?.zustaende || []).some((instanz) => definitionVon(spiel, instanz.name).handlungsunfaehig);
}

// Wehrlos ist, wer einen Zustand mit dem Tag "wehrlos" trägt (betäubt, gefesselt, umgeworfen)
export function istWehrlos(spiel, entitaet) {
  return (entitaet?.zustaende || []).some((instanz) => (definitionVon(spiel, instanz.name).tags || []).includes("wehrlos"));
}

// Abnehmende Kontrolle (regeln.kontrolle: { stufen, erholung }): die n-te Kontrollwirkung in Folge wirkt mit stufen[n]
// Prozent der Dauer, jenseits der Liste gar nicht (immun); am Ziel zählt kontrolle: { anzahl, ende } mit, ende ist das
// späteste Ende der bisherigen; ist danach erholung vergangen, beginnt die Folge neu. Gibt die wirksame Dauer zurück,
// 0 heißt immun (Meldung kontrolle_immun); eine Wirkung mit Dauer 0 zählt nicht.
export function kontrollDauer(spiel, ziel, dauer) {
  const { stufen, erholung } = spiel.daten.regeln.kontrolle;
  const jetzt = spiel.zustand.zeit;
  if (ziel.kontrolle && jetzt >= ziel.kontrolle.ende + erholung) delete ziel.kontrolle;
  const anzahl = ziel.kontrolle?.anzahl ?? 0;
  const wirksam = anzahl < stufen.length ? prozentVon(dauer, stufen[anzahl]) : 0;
  if (wirksam <= 0) {
    if (dauer > 0) melden(spiel, "kontrolle_immun", { wer: bezugAuf(ziel) });
    return 0;
  }
  ziel.kontrolle = { anzahl: anzahl + 1, ende: Math.max(ziel.kontrolle?.ende ?? 0, jetzt + wirksam) };
  return wirksam;
}

export function hatZustand(entitaet, name) {
  return (entitaet.zustaende || []).some((instanz) => instanz.name === name);
}

// Stärke in Prozent nach dem Verlauf und der Kraft (100 = Stärke 1 zu Beginn eines gleichbleibenden Zustands)
export function staerkeProzent(spiel, instanz) {
  const definition = definitionVon(spiel, instanz.name);
  const kurve = Array.isArray(definition.verlauf) ? definition.verlauf : VERLAEUFE[definition.verlauf ?? "gleichbleibend"];
  const dauer = instanz.ende === null ? 0 : instanz.ende - instanz.beginn;
  const anteilProzent = dauer > 0 ? Math.floor(((spiel.zustand.zeit - instanz.beginn) * 100) / dauer) : 0;
  const prozent = instanz.staerke * wertAufKurve(kurve, anteilProzent);
  return instanz.kraft === undefined ? prozent : prozentVon(prozent, instanz.kraft);
}

// Was ein Zustand mit fasst beim Wirken fasst, nach Stärke und Kraft
const pufferVoll = (definition, { staerke, kraft }) => prozentVon(definition.fasst * staerke, kraft);

const modifikatorQuelle = (instanz) => `zustand:${instanz.nummer}`;

// Modifikatorquelle: alle Zustände der Trägerin in ihrer Reihenfolge, skaliert mit der Stärke zur aktuellen Zeit
anmelden("modifikatorquellen", "zustaende", (spiel, traegerin) => {
  const ergebnis = [];
  for (const instanz of traegerin.zustaende || []) {
    const modifikatoren = definitionVon(spiel, instanz.name).modifikatoren;
    if (!modifikatoren?.length) continue;
    const prozent = staerkeProzent(spiel, instanz);
    for (const modifikator of modifikatoren) ergebnis.push({ ...modifikatorSkaliert(modifikator, prozent), quelle: modifikatorQuelle(instanz) });
  }
  return ergebnis;
});

// Fähigkeiten, die Zustände gewähren, in der Reihenfolge der Instanzen
anmelden("faehigkeitsquellen", "zustaende", (spiel, traegerin) => {
  const ergebnis = [];
  for (const instanz of traegerin.zustaende || []) {
    for (const faehigkeit of definitionVon(spiel, instanz.name).faehigkeiten || []) ergebnis.push({ faehigkeit, quelle: modifikatorQuelle(instanz), zustand: instanz.name });
  }
  return ergebnis;
});

// Kontext für Effekte und Haken eines Zustands; wirkt auf die Trägerin, zugerechnet der Urheberin
function zustandsKontext(spiel, traegerin, instanz, kettentiefe = 0) {
  const definition = definitionVon(spiel, instanz.name);
  const position = traegerin.position ? { x: traegerin.position.x, y: traegerin.position.y } : null;
  return {
    quelleId: instanz.quelleId, urheberId: instanz.urheberId, urheberFraktion: instanz.urheberFraktion,
    zielId: traegerin.id, ursprung: position, zielfeld: position,
    ursache: "zustand", kettentiefe, mittel: { art: "zustand", name: instanz.name }, tags: [...(definition.tags || [])],
    werte: { staerkeProzent: staerkeProzent(spiel, instanz) },
  };
}

function zustandsEffekt(spiel, traegerin, instanz, effektName, kettentiefe) {
  if (effektName) effektAnwenden(spiel, effektName, zustandsKontext(spiel, traegerin, instanz, kettentiefe));
}

function hakenKontext(traegerin, instanz, kettentiefe, zusatz = {}) {
  return { quelleId: instanz.quelleId, urheberId: instanz.urheberId, zielId: traegerin.id, ursache: "zustand", kettentiefe, zustand: instanz.name, nummer: instanz.nummer, ...zusatz };
}

function neueInstanz(spiel, traegerin, name, angaben, ende) {
  const zustand = spiel.zustand;
  const instanz = {
    nummer: zustand.naechsteZustandsnummer++, name,
    quelleId: angaben.quelleId, urheberId: angaben.urheberId, urheberFraktion: angaben.urheberFraktion,
    beginn: zustand.zeit, ende, staerke: angaben.staerke, stapel: 1,
  };
  if (angaben.kraft !== 100) instanz.kraft = angaben.kraft;
  if (angaben.spruenge) instanz.spruenge = angaben.spruenge;
  const definition = definitionVon(spiel, name);
  if (definition.fasst !== undefined) instanz.puffer = pufferVoll(definition, angaben);
  if (definition.fraktion !== undefined) {
    const nachArt = { urheber: angaben.urheberFraktion, eigene: `eigene:${instanz.nummer}` };
    instanz.fraktion = definition.fraktion in nachArt ? nachArt[definition.fraktion] : definition.fraktion;
  }
  if (definition.friede) instanz.friede = true;
  if (definition.bewegung !== undefined) instanz.bewegung = definition.bewegung;
  if (definition.adjektiv !== undefined) instanz.adjektiv = definition.adjektiv;
  if (definition.ki) instanz.ki = { ...structuredClone(definition.ki), letzteBekanntePosition: null, bedrohungId: angaben.urheberId };
  if (!traegerin.zustaende) traegerin.zustaende = [];
  traegerin.zustaende.push(instanz);
  zustaendeGeaendert(zustand, traegerin);
  if (ende !== null) ereignisEinreihen(zustand, ende, "zustand_ende", { traegerinId: traegerin.id, nummer: instanz.nummer }, traegerin.id);
  melden(spiel, "zustand_beginnt", { wer: bezugAuf(traegerin), zustand: name, staerke: instanz.staerke });
  hakenAusloesen(spiel, "zustand_beginnt", hakenKontext(traegerin, instanz, angaben.kettentiefe));
  zustandsEffekt(spiel, traegerin, instanz, definitionVon(spiel, name).beimBeginn, angaben.kettentiefe);
  return instanz;
}

// Erneuert Dauer, Urheberin und Sprungzähler einer vorhandenen Instanz; der Verlauf beginnt neu, wenn das Ende später liegt
function dauerErneuern(spiel, instanz, angaben, ende) {
  instanz.quelleId = angaben.quelleId;
  instanz.urheberId = angaben.urheberId;
  instanz.urheberFraktion = angaben.urheberFraktion;
  if (angaben.spruenge) instanz.spruenge = angaben.spruenge;
  else delete instanz.spruenge;
  if (instanz.ende === null || ende === null || ende <= instanz.ende) return;
  instanz.beginn = spiel.zustand.zeit;
  instanz.ende = ende;
}

// Eine Auffrischung behält die höhere Kraft
function kraftErneuern(instanz, kraft) {
  const hoehere = Math.max(instanz.kraft ?? 100, kraft);
  if (hoehere !== 100) instanz.kraft = hoehere;
  else delete instanz.kraft;
}

// Dauer eines Zustands an der Trägerin: Modifikatoren auf "dauer.zustand" mit den Tags des Zustands (Abhärtung kürzt so
// Folgeschaden mit dem Tag seiner Schadensart, z.B. brennend mit "feuer"); unbegrenzt bleibt unbegrenzt, eine Dauer
// über 0 wird nie kürzer als 1
export function zustandsdauer(spiel, traegerin, definition, dauer) {
  if (dauer === undefined || dauer <= 0) return dauer;
  return Math.max(1, modifiziert(spiel, traegerin, "dauer.zustand", dauer, { tags: definition.tags || [] }));
}

// Immun gegen einen Zustand ist, wer einen seiner Tags in immunGegenZustaende trägt (ein Wesen ohne Blut blutet nicht)
export function istImmunGegen(traegerin, definition) {
  const immun = traegerin.immunGegenZustaende;
  return Boolean(immun?.length) && (definition.tags || []).some((tag) => immun.includes(tag));
}

// Setzt einen Zustand nach seiner Stapelregel; angaben: { quelleId, urheberId, urheberFraktion, dauer?, staerke?, kraft?, spruenge?,
// kettentiefe?, kontrolleGeprueft? }. Ein Zustand mit dem Tag "kontrolle" und einer Dauer wirkt nach kontrollDauer kürzer oder gar
// nicht, außer die Dauer ist schon so bemessen (kontrolleGeprueft, Betäubung). Vorher verrechnet zustandsdauer die
// Modifikatoren der Trägerin auf die Dauer.
// Gibt die betroffene Instanz zurück oder null, wenn die Anwendung nichts geändert hat (auch bei Immunität).
export function zustandSetzen(spiel, traegerin, name, angaben = {}) {
  const definition = definitionVon(spiel, name);
  if (istImmunGegen(traegerin, definition)) return null;
  if (definition.endetMit && !traegtVonQuelle(traegerin, definition.endetMit, angaben.quelleId ?? null)) return null;
  if (!angaben.kontrolleGeprueft) {
    const grunddauer = zustandsdauer(spiel, traegerin, definition, angaben.dauer ?? definition.dauer);
    if (grunddauer !== undefined && (definition.tags || []).includes("kontrolle")) {
      const wirksam = kontrollDauer(spiel, traegerin, grunddauer);
      if (wirksam === 0) return null;
      angaben = { ...angaben, dauer: wirksam };
    } else if (grunddauer !== undefined) angaben = { ...angaben, dauer: grunddauer };
  }
  const vollstaendig = {
    quelleId: angaben.quelleId ?? null, urheberId: angaben.urheberId ?? angaben.quelleId ?? null,
    urheberFraktion: angaben.urheberFraktion ?? fraktionVon(spiel.zustand.entitaeten[angaben.urheberId ?? angaben.quelleId]) ?? null,
    staerke: angaben.staerke ?? 1, kraft: angaben.kraft ?? 100, spruenge: angaben.spruenge ?? 0, kettentiefe: angaben.kettentiefe ?? 0,
  };
  const dauer = angaben.dauer ?? definition.dauer;
  const ende = dauer === undefined ? null : spiel.zustand.zeit + dauer;
  const instanz = nachStapelregel(spiel, traegerin, name, definition, vollstaendig, ende);
  // eine Auffrischung füllt den Puffer wieder auf, addiert aber nicht
  if (instanz && definition.fasst !== undefined) instanz.puffer = Math.max(instanz.puffer, pufferVoll(definition, vollstaendig));
  if (instanz) anQuelleBinden(spiel, traegerin, definition, instanz);
  return instanz;
}

// Neue oder aufgefrischte Instanz nach der Stapelregel, null, wenn die Anwendung nichts bewirkt
function nachStapelregel(spiel, traegerin, name, definition, vollstaendig, ende) {
  const vorhandene = (traegerin.zustaende || []).filter((instanz) => instanz.name === name);
  const regel = definition.stapel ?? "erneuern";
  const hoechstStapel = hoechstStapelVon(spiel, definition, vollstaendig.quelleId);
  if (regel === "einzeln") return vorhandene.length < hoechstStapel ? neueInstanz(spiel, traegerin, name, vollstaendig, ende) : null;
  const instanz = vorhandene[0];
  if (!instanz) return neueInstanz(spiel, traegerin, name, vollstaendig, ende);
  if (regel === "staerkster") {
    if (vollstaendig.staerke < instanz.staerke) return null;
    instanz.staerke = vollstaendig.staerke;
    kraftErneuern(instanz, vollstaendig.kraft);
    dauerErneuern(spiel, instanz, vollstaendig, ende);
  } else if (regel === "aufaddieren") {
    if (instanz.stapel < hoechstStapel) {
      instanz.stapel++;
      instanz.staerke += vollstaendig.staerke;
    }
    kraftErneuern(instanz, vollstaendig.kraft);
    dauerErneuern(spiel, instanz, vollstaendig, ende);
  } else {
    instanz.staerke = Math.max(instanz.staerke, vollstaendig.staerke);
    kraftErneuern(instanz, vollstaendig.kraft);
    dauerErneuern(spiel, instanz, vollstaendig, ende);
  }
  return instanz;
}

// Ob die Trägerin den Zustand derselben Quelle trägt (endetMit)
function traegtVonQuelle(traegerin, name, quelleId) {
  return (traegerin.zustaende || []).some((instanz) => instanz.name === name && instanz.quelleId === quelleId);
}

// Höchste Zahl der Stapel: hoechstStapel mit dem Modifikator "hoechststapel" der Quelle und den Tags des Zustands,
// mindestens 1; ohne hoechstStapel unbegrenzt
export function hoechstStapelVon(spiel, definition, quelleId) {
  if (definition.hoechstStapel === undefined) return Infinity;
  const quelle = spiel.zustand.entitaeten[quelleId];
  if (!quelle) return definition.hoechstStapel;
  return Math.max(1, modifiziert(spiel, quelle, "hoechststapel", definition.hoechstStapel, { tags: definition.tags || [] }));
}

// Wachsen (waechst): ein Stapel je Welttick bis zur Obergrenze, mit der Chance "zweiterStapel" der Quelle ein zweiter;
// dabei die Schwelle beiStapel
function wachsen(spiel, traegerin, instanz, definition) {
  const hoechstStapel = hoechstStapelVon(spiel, definition, instanz.quelleId);
  if (instanz.stapel >= hoechstStapel) return;
  let zuwachs = 1;
  const quelle = spiel.zustand.entitaeten[instanz.quelleId];
  const chance = quelle ? modifiziert(spiel, quelle, "zweiterStapel", 0, { tags: definition.tags || [] }) : 0;
  if (chance > 0 && instanz.stapel + 1 < hoechstStapel && wurfProzent(spiel, "zweiter_stapel", chance)) zuwachs = 2;
  const vorher = instanz.stapel;
  instanz.stapel += zuwachs;
  instanz.staerke += zuwachs;
  const schwelle = definition.beiStapel;
  if (schwelle && vorher < schwelle.stapel && instanz.stapel >= schwelle.stapel) zustandsEffekt(spiel, traegerin, instanz, schwelle.effekt, 0);
}

// Bindung an die Quelle nach dem Setzen: endetUeberAbstand gilt höchstens für den Abstand beim Setzen
// (abstandHoechstens an der Instanz; wer von daneben festhält, lässt los, sobald er einen Schritt weggeht); mit
// einzigeJeQuelle enden die Instanzen desselben Zustands derselben Quelle an anderen Trägerinnen (Grund "losgelassen"), mit
// hoechstensJeQuelle die ältesten über der Höchstzahl
function anQuelleBinden(spiel, traegerin, definition, instanz) {
  const quelle = spiel.zustand.entitaeten[instanz.quelleId];
  if (!quelle) return;
  if (definition.endetUeberAbstand !== undefined && quelle.position && traegerin.position) {
    instanz.abstandHoechstens = Math.min(definition.endetUeberAbstand, abstand(quelle.position, traegerin.position));
  }
  if (!definition.einzigeJeQuelle && definition.hoechstensJeQuelle === undefined) return;
  const hoechstens = definition.einzigeJeQuelle ? 1 : Math.max(1, modifiziert(spiel, quelle, definition.hoechstensJeQuelle, 0));
  const uebrige = [];
  for (const andereId of traegerinnenIds(spiel.zustand)) {
    const andere = spiel.zustand.entitaeten[andereId];
    if (!andere || andere === traegerin) continue;
    for (const alte of andere.zustaende || []) if (alte.name === instanz.name && alte.quelleId === quelle.id) uebrige.push([andere, alte]);
  }
  // die ältesten zuerst; zu einzigeJeQuelle enden alle anderen, in der Reihenfolge der Trägerinnen
  if (hoechstens > 1) uebrige.sort(([, alteA], [, alteB]) => alteA.beginn - alteB.beginn || alteA.nummer - alteB.nummer);
  for (const [andere, alte] of uebrige.slice(0, Math.max(0, uebrige.length + 1 - hoechstens))) zustandBeenden(spiel, andere, alte, "losgelassen");
}

// Beendet eine Instanz; grund: "abgelaufen" | "entfernt" | "quelle_tot" | "unterhalt" | "abstand" | "verbraucht" |
// "losgerissen" | "losgelassen" (systeme/festhalten.js)
export function zustandBeenden(spiel, traegerin, instanz, grund, kettentiefe = 0) {
  if (!traegerin.zustaende?.includes(instanz)) return;
  traegerin.zustaende = traegerin.zustaende.filter((andere) => andere !== instanz);
  zustaendeGeaendert(spiel.zustand, traegerin);
  if (traegerin.zustaende.length === 0) delete traegerin.zustaende;
  melden(spiel, "zustand_endet", { wer: bezugAuf(traegerin), zustand: instanz.name, grund });
  hakenAusloesen(spiel, "zustand_endet", hakenKontext(traegerin, instanz, kettentiefe, { grund, instanz }));
  const definition = definitionVon(spiel, instanz.name);
  zustandsEffekt(spiel, traegerin, instanz, definition.beimEnde, kettentiefe);
  if (grund === "abgelaufen" && spiel.zustand.entitaeten[traegerin.id]) zustandsEffekt(spiel, traegerin, instanz, definition.beimAblauf, kettentiefe);
  if (traegtVonQuelle(traegerin, instanz.name, instanz.quelleId)) return;
  for (const abhaengige of [...(traegerin.zustaende || [])]) {
    if (abhaengige.quelleId === instanz.quelleId && definitionVon(spiel, abhaengige.name).endetMit === instanz.name) zustandBeenden(spiel, traegerin, abhaengige, grund, kettentiefe);
  }
}

anmelden("zeitereignisse", "zustand_ende", (spiel, { traegerinId, nummer }) => {
  const traegerin = spiel.zustand.entitaeten[traegerinId];
  const instanz = traegerin?.zustaende?.find((kandidat) => kandidat.nummer === nummer);
  if (!instanz) return;
  if (instanz.ende > spiel.zustand.zeit) {
    ereignisEinreihen(spiel.zustand, instanz.ende, "zustand_ende", { traegerinId, nummer }, traegerinId);
    return;
  }
  zustandBeenden(spiel, traegerin, instanz, "abgelaufen");
});

// Unterhalt einer Instanz bezahlen; false, wenn ein Vorrat nicht reicht (dann wird nichts abgezogen)
function unterhaltBezahlen(spiel, traegerin, instanz) {
  const definition = definitionVon(spiel, instanz.name);
  if (!definition.unterhalt) return true;
  const umstaende = { tags: definition.tags || [] };
  const kosten = Object.entries(definition.unterhalt).map(([wertName, menge]) => [wertName, Math.max(0, modifiziert(spiel, traegerin, `unterhalt.${wertName}`, menge, umstaende))]);
  if (kosten.some(([wertName, menge]) => menge > 0 && (!hatWert(traegerin, wertName) || traegerin.werte[wertName].aktuell < menge))) return false;
  const ursprung = { urheberId: instanz.urheberId, ursache: "zustand", mittel: { art: "zustand", name: instanz.name }, kettentiefe: 0 };
  for (const [wertName, menge] of kosten) if (menge > 0) wertAendern(spiel, traegerin, wertName, -menge, ursprung);
  return true;
}

// Je Welttick: Unterhalt, dann jeTick, dann Wachsen; Entitäten nach ID, Zustände in ihrer Reihenfolge
anmelden("welttick", "zustaende", (spiel) => {
  const zustand = spiel.zustand;
  for (const traegerin of alleEntitaeten(zustand)) {
    for (const instanz of [...(traegerin.zustaende || [])]) {
      if (!zustand.entitaeten[traegerin.id] || !traegerin.zustaende?.includes(instanz)) continue;
      if (instanz.ende !== null && zustand.zeit >= instanz.ende) continue;
      if (!unterhaltBezahlen(spiel, traegerin, instanz)) {
        zustandBeenden(spiel, traegerin, instanz, "unterhalt");
        continue;
      }
      const definition = definitionVon(spiel, instanz.name);
      zustandsEffekt(spiel, traegerin, instanz, definition.jeTick, 0);
      if (definition.waechst && zustand.entitaeten[traegerin.id] && traegerin.zustaende?.includes(instanz)) wachsen(spiel, traegerin, instanz, definition);
    }
  }
});

// Stirbt oder verschwindet eine Quelle, enden ihre gebundenen Zustände (aufrechterhaltener Zauber, Beschworene)
export function quelleEntfaellt(spiel, quelleId, kettentiefe = 0) {
  for (const traegerin of alleEntitaeten(spiel.zustand)) {
    for (const instanz of [...(traegerin.zustaende || [])]) {
      if (!spiel.zustand.entitaeten[traegerin.id]) break;
      if (instanz.quelleId === quelleId && definitionVon(spiel, instanz.name).gebundenAnQuelle) {
        zustandBeenden(spiel, traegerin, instanz, "quelle_tot", kettentiefe);
      }
    }
  }
}

anmelden("haken", "nach_tod", (spiel, kontext) => quelleEntfaellt(spiel, kontext.zielId, kontext.kettentiefe ?? 0));

// Nach einem Trefferwurf gegen die Trägerin enden ihre Zustände mit endetNachAngriff (systeme/kampf.js trefferwurf); die
// Kraft über 100 ist die Chance, dass einer weiterhält
export function zustaendeNachAngriffBeenden(spiel, traegerin) {
  for (const instanz of [...(traegerin.zustaende || [])]) {
    if (!definitionVon(spiel, instanz.name).endetNachAngriff) continue;
    const weiterhalten = (instanz.kraft ?? 100) - 100;
    if (weiterhalten > 0 && wurfProzent(spiel, "weiterhalten", Math.min(100, weiterhalten))) continue;
    zustandBeenden(spiel, traegerin, instanz, "verbraucht");
  }
}

// Abstand zur Quelle (endetUeberAbstand): nach jeder Bewegung prüfen die Trägerinnen von Zuständen, ob die bewegte
// Entität sie selbst oder die Quelle eines solchen Zustands ist
anmelden("haken", "betritt_feld", (spiel, kontext) => {
  const bewegtId = kontext.zielId;
  for (const traegerinId of traegerinnenIds(spiel.zustand)) {
    const traegerin = spiel.zustand.entitaeten[traegerinId];
    for (const instanz of [...(traegerin?.zustaende || [])]) {
      const grenze = instanz.abstandHoechstens ?? definitionVon(spiel, instanz.name).endetUeberAbstand;
      if (grenze === undefined || (traegerinId !== bewegtId && instanz.quelleId !== bewegtId)) continue;
      const quelle = spiel.zustand.entitaeten[instanz.quelleId];
      if (quelle?.position && traegerin.position && abstand(quelle.position, traegerin.position) <= grenze) continue;
      zustandBeenden(spiel, traegerin, instanz, "abstand", kontext.kettentiefe ?? 0);
    }
  }
});

// endetNachZug: zu Beginn einer Aktion vorgemerkt, an ihrem Ende beendet; was erst während der Aktion gesetzt wird, hält
// bis zum Ende der nächsten
anmelden("haken", "vor_befehl", (spiel, kontext) => {
  const akteur = spiel.zustand.entitaeten[kontext.akteurId];
  for (const instanz of akteur?.zustaende || []) {
    if (definitionVon(spiel, instanz.name).endetNachZug) instanz.zugBegonnen = true;
  }
});

anmelden("haken", "zug_ende", (spiel, kontext) => {
  const akteur = spiel.zustand.entitaeten[kontext.akteurId];
  for (const instanz of [...(akteur?.zustaende || [])]) {
    if (instanz.zugBegonnen && spiel.zustand.entitaeten[akteur.id]) zustandBeenden(spiel, akteur, instanz, "verbraucht");
  }
});

// Befehlsveränderungen eines Zustands als Liste (befehl: einer oder mehrere)
export const befehlsveraenderungen = (definition) => (definition.befehl === undefined ? [] : [definition.befehl].flat());

// Befehl verändern: jeder Zustand mit befehl wendet seine Veränderer an, in der Reihenfolge der Zustände
anmelden("haken", "vor_befehl", (spiel, kontext) => {
  const akteur = spiel.zustand.entitaeten[kontext.akteurId];
  for (const instanz of [...(akteur?.zustaende || [])]) {
    for (const { veraenderer, ...parameter } of befehlsveraenderungen(definitionVon(spiel, instanz.name))) {
      kontext.befehl = holen("befehlsveraenderer", veraenderer)(spiel, akteur, kontext.befehl, parameter, staerkeProzent(spiel, instanz));
    }
  }
});

// Bausteine: zustand_setzen { zustand, dauer?, staerke?, mitStaerke? } und zustand_entfernen { zustand? | tag? } auf das Ziel
// Dauer eines Zustands aus einem kritischen Treffer: Modifikator "zustandsdauer_bei_krit" der Quelle mit den Tags des
// Effekts (Fokus (Meister) mit dem Tag magie); unbegrenzt bleibt unbegrenzt, die Kürzungen der Trägerin kommen danach
export function dauerBeiKrit(spiel, kontext, definition, dauer) {
  const quelle = spiel.zustand.entitaeten[kontext.quelleId];
  if (!kontext.kritisch || !quelle || dauer === undefined || dauer <= 0) return dauer;
  return Math.max(1, modifiziert(spiel, quelle, "zustandsdauer_bei_krit", dauer, { gegenueberId: kontext.zielId, tags: kontext.tags || [] }));
}

// Dauer eines Zustands, wie die Quelle ihn setzt: Modifikator "zustandsdauer_gesetzt" der Quelle mit den Tags des
// Zustands (Ringen (Geselle) mit dem Tag festhalten), vor dem Krit; unbegrenzt bleibt unbegrenzt, die Kürzungen der
// Trägerin und die abnehmende Kontrolle kommen danach
export function dauerDerQuelle(spiel, kontext, definition, dauer) {
  const quelle = spiel.zustand.entitaeten[kontext.quelleId];
  if (!quelle || dauer === undefined || dauer <= 0) return dauer;
  return Math.max(1, modifiziert(spiel, quelle, "zustandsdauer_gesetzt", dauer, { gegenueberId: kontext.zielId, tags: definition.tags || [] }));
}

// Dauer eines Zustands nach dem Mittel: Modifikator "zustandsdauer_wirken" der Quelle mit den Tags des Effekts (die
// Klarheit der Meditation mit dem Tag magie), nach zustandsdauer_gesetzt und vor dem Krit; unbegrenzt bleibt unbegrenzt
export function dauerDesMittels(spiel, kontext, dauer) {
  const quelle = spiel.zustand.entitaeten[kontext.quelleId];
  if (!quelle || dauer === undefined || dauer <= 0) return dauer;
  return Math.max(1, modifiziert(spiel, quelle, "zustandsdauer_wirken", dauer, { gegenueberId: kontext.zielId, tags: kontext.tags || [] }));
}

// Kraft eines Zustands in Prozent, wie die Quelle ihn wirkt: Modifikator "zustandskraft" mit den Tags des Effekts (Bann,
// Geselle), nie unter 0; ohne Quelle 100
export function kraftDerQuelle(spiel, kontext) {
  const quelle = spiel.zustand.entitaeten[kontext.quelleId];
  return quelle ? Math.max(0, modifiziert(spiel, quelle, "zustandskraft", 100, { gegenueberId: kontext.zielId, tags: kontext.tags || [] })) : 100;
}

// mitStaerke: true skaliert die Dauer mit werte.staerkeProzent der Ablage (Ausgang einer Risikotabelle, Selbstbeherrschung);
// unbegrenzt bleibt unbegrenzt
function dauerMitStaerke(kontext, parameter, dauer) {
  const staerke = kontext.werte?.staerkeProzent;
  if (!parameter.mitStaerke || staerke === undefined || dauer === undefined || dauer <= 0) return dauer;
  return Math.max(1, prozentVon(dauer, staerke));
}

bausteinAnmelden("zustand_setzen", { zustand: "zustand", dauer: "ganzzahl?", staerke: "ganzzahl?", mitStaerke: "wahrheitswert?" }, (spiel, kontext, parameter) => {
  const definition = definitionVon(spiel, parameter.zustand);
  const dauer = dauerDesMittels(spiel, kontext, dauerDerQuelle(spiel, kontext, definition, dauerMitStaerke(kontext, parameter, parameter.dauer ?? definition.dauer)));
  zustandSetzen(spiel, spiel.zustand.entitaeten[kontext.zielId], parameter.zustand, {
    quelleId: kontext.quelleId, urheberId: kontext.urheberId, urheberFraktion: kontext.urheberFraktion,
    dauer: dauerBeiKrit(spiel, kontext, definition, dauer), staerke: parameter.staerke, kraft: kraftDerQuelle(spiel, kontext), kettentiefe: kontext.kettentiefe,
  });
}, { brauchtZiel: true });

bausteinAnmelden("zustand_entfernen", { zustand: "zustand?", tag: "text?" }, (spiel, kontext, parameter) => {
  const traegerin = spiel.zustand.entitaeten[kontext.zielId];
  for (const instanz of [...(traegerin.zustaende || [])]) {
    const passt = instanz.name === parameter.zustand || (parameter.tag !== undefined && (definitionVon(spiel, instanz.name).tags || []).includes(parameter.tag));
    if (passt) zustandBeenden(spiel, traegerin, instanz, "entfernt", kontext.kettentiefe);
  }
}, { brauchtZiel: true });
