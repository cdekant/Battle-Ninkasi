// Untersuchen (siehe docs/Bedienung.md, Untersuchen): reine Lesefunktionen, was Ninkasi über ein Feld und die
// Wesen darauf weiß; ändern nichts und würfeln nicht. Grundlage für Tooltip und Seitenleiste (anzeige/oberflaeche.js).
// Ein unbekanntes Feld gibt nichts preis, ein bekanntes, das sie gerade nicht sieht, nur, woran sie sich erinnert
// (Gelände, Oberfläche, Gegenstände und Fallen als Aussehen, systeme/erinnerung.js), ein sichtbares alles: Gelände,
// Feldschichten, Gegenstände, bekannte Fallen und Wesen. Gespürte Wesen (systeme/sinne.js) zählt es nur, ohne ihre Art.
// Wesen: LP, Zustände mit Restdauer in Zeiteinheiten, Wachzustand, laufende Aktion, Tempo in Stufen, Trefferchance in
// beide Richtungen (erstes Angriffsprofil, systeme/vorschau.js). Ninkasi selbst dazu mit der Aufschlüsselung ihrer
// Werte und ihren eigenen Kosten für Bewegen und Angriff.

import { gesteuerteEntitaet, entitaetenAuf, istWesen, sichtVon, spuerenVon } from "../kern/zustand.js";
import { beziehungZwischen, urheberVon } from "./fraktionen.js";
import { aufDerKarte, feldBekannt, feldIndex, gelaendeName, bekannterGelaendeName } from "../welt/karte.js";
import { wahrnehmungsart } from "./sinne.js";
import { schichtAuf } from "../welt/schichten.js";
import { hatHoechstwert, hoechstwert, modifikatorenAufgeschluesselt, verrechnet, lebenswertName } from "../kern/werte.js";
import { istSichtbar, sichtAufStufe } from "./sicht.js";
import { istBekannt } from "./fallen.js";
import { erinnerteDingeAuf } from "./erinnerung.js";
import { istUnbekannt } from "./kennen.js";
import { wachzustandVon } from "./wahrnehmung.js";
import { KAMPFWERTE, angriffeVon, angriffsdauer } from "./kampf.js";
import { zeitkosten } from "../kern/spiel.js";
import { nahkampfchanceVorschau } from "./vorschau.js";

// Höchstwerte, die die Aufschlüsselung zeigt, sofern das Wesen sie hat
const HOECHSTWERTE = ["lp", "mp", "pp"];

// Zustände eines Wesens: [{ nummer, name, staerke, restzeit, puffer }], puffer der Rest eines Schilds (sonst null), restzeit in Zeiteinheiten, mindestens 1; null bei
// unbegrenzter Dauer und bei Zuständen anderer Wesen, die die gesteuerte Entität nicht zugefügt hat (die Oberfläche zeigt
// nur die eigenen genau, siehe docs/Grundlagen.md, Zeit und Tempo)
export function zustaendeVon(spiel, wesen) {
  const jetzt = spiel.zustand.zeit;
  const gesteuerteId = gesteuerteEntitaet(spiel.zustand)?.id;
  return (wesen.zustaende || []).map((instanz) => {
    const begrenzt = instanz.ende !== null && instanz.ende !== undefined;
    const bekannt = wesen.id === gesteuerteId || instanz.urheberId === gesteuerteId;
    return {
      nummer: instanz.nummer,
      name: instanz.name,
      staerke: instanz.staerke,
      restzeit: begrenzt && bekannt ? Math.max(1, instanz.ende - jetzt) : null,
      puffer: bekannt ? instanz.puffer ?? null : null,
    };
  });
}

// Kontrolle der gesteuerten Entität über ein Wesen (Beherrschung, Zwietracht, Liebe) für das Zeichen auf der Karte:
// { runden, beziehung } mit der Restdauer in angefangenen Runden (eine Aktion zu warten) und der Beziehung, solange sie
// wirkt; null ohne sie oder bei unbegrenzter Dauer
export function kontrolleUeber(spiel, wesen) {
  const gesteuerte = gesteuerteEntitaet(spiel.zustand);
  const instanz = wesen.zustaende?.findLast((kandidat) => kandidat.fraktion !== undefined || kandidat.friede);
  if (!gesteuerte || !instanz || instanz.urheberId !== gesteuerte.id || wesen.id === gesteuerte.id || instanz.ende === null) return null;
  const runde = spiel.daten.aktionen?.warten ?? 100;
  return { runden: Math.max(1, Math.ceil((instanz.ende - spiel.zustand.zeit) / runde)), beziehung: beziehungZwischen(spiel, urheberVon(gesteuerte), wesen) };
}

// Eigene Kosten in Zeiteinheiten mit allen Modifikatoren: { bewegen, angriff }, angriff null ohne Angriffsprofil
export function kostenVon(spiel, wesen) {
  const angriff = angriffsdauer(spiel, wesen);
  return { bewegen: zeitkosten(spiel, wesen, "bewegen"), angriff: angriff === null ? null : zeitkosten(spiel, wesen, "nahkampf", angriff.umstaende, angriff.grundkosten) };
}

// Stufe des Tempos zu Kosten in Zeiteinheiten nach regeln.tempo (stufen [[bis, name]] aufsteigend, sonst darueber)
export function tempostufe(spiel, kosten) {
  const { stufen, darueber } = spiel.daten.regeln.tempo;
  return stufen.find(([bis]) => kosten <= bis)?.[1] ?? darueber;
}

// Tempo eines Wesens in Stufen: { bewegen, angriff }, angriff null ohne Angriffsprofil
export function tempoVon(spiel, wesen) {
  const kosten = kostenVon(spiel, wesen);
  return { bewegen: tempostufe(spiel, kosten.bewegen), angriff: kosten.angriff === null ? null : tempostufe(spiel, kosten.angriff) };
}

// Laufende Aktion eines Wesens: { art, faehigkeit?, erledigt, gesamt, unterbrochen } oder null
export function laufendeAktionVon(wesen) {
  const aktion = wesen.laufendeAktion;
  if (!aktion) return null;
  return { art: aktion.art, faehigkeit: aktion.faehigkeit ?? null, erledigt: aktion.schritteErledigt ?? 0, gesamt: aktion.schritteGesamt, unterbrochen: aktion.unterbrochen ?? null };
}

export function wesenBeschreiben(spiel, wesen) {
  const gesteuerte = gesteuerteEntitaet(spiel.zustand);
  const istGesteuerte = wesen.id === gesteuerte.id;
  const lebenswert = wesen.werte?.[lebenswertName(wesen)];
  return {
    id: wesen.id,
    lp: lebenswert ? { aktuell: lebenswert.aktuell, hoechst: hoechstwert(spiel, wesen, lebenswertName(wesen)) } : null,
    zustaende: zustaendeVon(spiel, wesen),
    laufendeAktion: laufendeAktionVon(wesen),
    wachzustand: wesen.ki && !istGesteuerte ? wachzustandVon(wesen) : null,
    tempo: istGesteuerte ? null : tempoVon(spiel, wesen),
    chanceNinkasi: istGesteuerte ? null : nahkampfchanceVorschau(spiel, gesteuerte, wesen),
    chanceGegen: istGesteuerte ? null : nahkampfchanceVorschau(spiel, wesen, gesteuerte),
  };
}

// Bezug für einen erinnerten Gegenstand (ohne ID): mit dem Etikett, solange sein Typ unbekannt ist
function erinnerterBezug(zustand, eintrag) {
  const bezug = { typ: eintrag.typ, text: eintrag.text };
  if (istUnbekannt(zustand, eintrag.typ)) bezug.etikett = zustand.wissen.etiketten[eintrag.typ];
  if (eintrag.anzahl !== undefined) bezug.anzahl = eintrag.anzahl;
  return bezug;
}

// Wie viele Wesen auf einem Feld, das sie nicht sieht, Ninkasi auf diese Art wahrnimmt (systeme/sinne.js): "gespuert"
// "magisch" (systeme/magiegespuer.js) oder "telepathisch" (systeme/telepathie.js) oder "geortet" (systeme/hellsicht.js); Ort ja, Art nein
export function gespuerteWesenAuf(spiel, feld, art = "gespuert") {
  const zustand = spiel.zustand;
  const gesteuerte = gesteuerteEntitaet(zustand);
  if (!gesteuerte || istSichtbar(zustand, feld.x, feld.y)) return 0;
  return entitaetenAuf(zustand, feld.x, feld.y).filter((entitaet) => istWesen(entitaet) && wahrnehmungsart(spiel, gesteuerte, entitaet) === art).length;
}

// Was Ninkasi über ein Feld weiß, oder null (außerhalb der Karte oder unbekannt und nichts gespürt):
// { x, y, sichtbar, gelaende, schichten: [{ schicht, art, menge }], gegenstaende: [id], fallen: [id], wesen: [Beschreibung],
//   gespuert: Anzahl, magisch: Anzahl, telepathisch: Anzahl, erinnert: { gegenstaende: [{ typ, text, etikett?, anzahl }], fallen: [{ typ, text }],
//   gespuerteGegenstaende: [art oder null], gespuerteMagie: Anzahl } }
// Außer Sicht kommen Gelände und Oberfläche (menge null) aus der Erinnerung, Gegenstände und Fallen stehen unter erinnert;
// gespürte Wesen zählt gespuert, magisch gespürte und geortete magisch, telepathisch gespürte telepathisch, gespürte Gegenstände (systeme/schatzgespuer.js) stehen mit
// ihrer Art unter erinnert, gespürte magische (systeme/magiegespuer.js) als Anzahl, alles auch auf einem unbekannten Feld
// (dann ist gelaende null)
export function feldBeschreiben(spiel, feld) {
  const zustand = spiel.zustand;
  const ebene = zustand.ebene;
  if (!feld || !aufDerKarte(ebene, feld.x, feld.y)) return null;
  const gespuert = gespuerteWesenAuf(spiel, feld);
  const magisch = gespuerteWesenAuf(spiel, feld, "magisch") + gespuerteWesenAuf(spiel, feld, "geortet");
  const telepathisch = gespuerteWesenAuf(spiel, feld, "telepathisch");
  const bekannt = feldBekannt(ebene, feld.x, feld.y);
  const dinge = erinnerteDingeAuf(ebene, feldIndex(ebene, feld.x, feld.y));
  if (!bekannt && !gespuert && !magisch && !telepathisch && !dinge.gespuerteGegenstaende.length && !dinge.gespuerteMagie) return null;
  const sichtbar = istSichtbar(zustand, feld.x, feld.y);
  const gelaende = sichtbar ? gelaendeName(spiel, feld.x, feld.y) : bekannterGelaendeName(spiel, feld.x, feld.y);
  const beschreibung = { x: feld.x, y: feld.y, sichtbar, gelaende, schichten: [], gegenstaende: [], fallen: [], wesen: [], gespuert, magisch, telepathisch, erinnert: { gegenstaende: [], fallen: [], gespuerteGegenstaende: [], gespuerteMagie: 0 } };
  if (!sichtbar) {
    beschreibung.erinnert.gespuerteGegenstaende = dinge.gespuerteGegenstaende.map((eintrag) => eintrag.art);
    beschreibung.erinnert.gespuerteMagie = dinge.gespuerteMagie;
  }
  if (!bekannt) return beschreibung;
  if (!sichtbar) {
    if (dinge.oberflaeche) beschreibung.schichten.push({ schicht: "oberflaeche", art: dinge.oberflaeche, menge: null });
    beschreibung.erinnert.gegenstaende = dinge.gegenstaende.map((eintrag) => erinnerterBezug(zustand, eintrag));
    beschreibung.erinnert.fallen = dinge.fallen.map((eintrag) => ({ typ: eintrag.typ, text: eintrag.text }));
    return beschreibung;
  }
  for (const schicht of ["oberflaeche", "gas"]) {
    const eintrag = schichtAuf(spiel, schicht, feld.x, feld.y);
    if (eintrag) beschreibung.schichten.push({ schicht, art: eintrag.art, menge: eintrag.menge });
  }
  const feuer = schichtAuf(spiel, "feuer", feld.x, feld.y);
  if (feuer) beschreibung.schichten.push({ schicht: "feuer", art: "feuer", menge: feuer.menge });
  for (const entitaet of entitaetenAuf(zustand, feld.x, feld.y)) {
    if (istWesen(entitaet)) beschreibung.wesen.push(wesenBeschreiben(spiel, entitaet));
    else if (entitaet.falle) { if (istBekannt(entitaet)) beschreibung.fallen.push(entitaet.id); }
    else beschreibung.gegenstaende.push(entitaet.id);
  }
  return beschreibung;
}

// Herkunft eines Modifikators aus seiner Quelle (kern/werte.js): { art: "eigen" | "gegenstand" (id) | "zustand" (name)
// | "aura" | "sonstige" (quelle) }
export function herkunftVon(wesen, quelle) {
  if (quelle === undefined || quelle === null) return { art: "eigen" };
  const [art, kennung] = String(quelle).split(":");
  if (art === "ausruestung") return { art: "gegenstand", id: Number(kennung) };
  if (art === "zustand") {
    const instanz = (wesen.zustaende || []).find((eintrag) => eintrag.nummer === Number(kennung));
    return { art: "zustand", name: instanz?.name ?? null };
  }
  if (art === "aura") return { art: "aura" };
  return { art: "sonstige", quelle: String(quelle) };
}

// Grundwert eines Werts für die Aufschlüsselung
function grundwertVon(spiel, wesen, name) {
  if (HOECHSTWERTE.includes(name)) return wesen.werte[name].grundwert;
  if (name === "reichweiteSicht") return sichtVon(wesen)?.reichweite ?? 0;
  if (name === "reichweiteSpueren") return spuerenVon(wesen)?.reichweite ?? 0;
  if (name === "genauigkeit") return angriffeVon(spiel, wesen)[0]?.genauigkeit ?? 0;
  if (name === "heimlichkeit") return wesen.kampfwerte?.heimlichkeit ?? spiel.daten.regeln.wahrnehmung.heimlichkeitVorgabe;
  return wesen.kampfwerte?.[name] ?? 0;
}

// Aufschlüsselung der Werte: [{ name, grundwert, wert, modifikatoren: [{ art, betrag, herkunft }] }], nur Werte, die
// nicht 0 sind oder Modifikatoren haben; Modifikatoren mit Bedingungen an ein Gegenüber zählen hier nicht
// (ohne Umstände); Kampfwerte nie unter 0 wie in systeme/kampf.js
export function werteAufschluesseln(spiel, wesen) {
  const namen = [...HOECHSTWERTE.filter((name) => wesen.werte?.[name] && hatHoechstwert(wesen, name)), "genauigkeit", ...KAMPFWERTE, "reichweiteSicht", "reichweiteSpueren", "reichweiteSchaetze", "reichweiteSchatzart", "reichweiteMagie", "reichweiteTelepathie", "hellsichtKarte", "hellsichtSchaetze", "hellsichtMagie"];
  const ergebnis = [];
  for (const name of namen) {
    const grundwert = grundwertVon(spiel, wesen, name);
    const modifikatoren = modifikatorenAufgeschluesselt(spiel, wesen, name);
    const verrechneterWert = verrechnet(grundwert, modifikatoren);
    const wert = KAMPFWERTE.includes(name) ? Math.max(0, verrechneterWert) : verrechneterWert;
    if (wert === 0 && !modifikatoren.length) continue;
    ergebnis.push({
      name, grundwert, wert,
      modifikatoren: modifikatoren.map((modifikator) => ({ art: modifikator.art, betrag: modifikator.betrag, herkunft: herkunftVon(wesen, modifikator.quelle) })),
    });
  }
  // Sicht auf den Lichtstufen unter voller Sichtweite bis finster als fertiger Abstand ohne Rechenweg (systeme/sicht.js
  // sichtAufStufe: Anteil mit Dämmersicht und Nachtsicht, nie unter sichtImFinstern), nach der Sichtweite eingereiht
  if (sichtVon(wesen)) {
    const zwischenstufen = spiel.daten.regeln.licht.stufen.filter((stufe) => stufe.sichtAnteil < 100).reverse();
    const abgeleitet = zwischenstufen.map((stufe) => {
      const wert = sichtAufStufe(spiel, wesen, stufe);
      return { name: `sicht.${stufe.name}`, grundwert: wert, wert, modifikatoren: [] };
    });
    const stelle = ergebnis.findIndex((eintrag) => eintrag.name === "reichweiteSicht") + 1;
    ergebnis.splice(stelle || ergebnis.length, 0, ...abgeleitet);
  }
  return ergebnis;
}
