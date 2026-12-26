// Anzeige des Fensterstapels (eingabe/fenster.js) über der Karte, nach der Grammatik aus docs/Oberflaeche.md:
// Titel mit dem Weg durch den Stapel, darunter wahlweise ein Kopf, links die Liste, rechts die Einzelheiten des
// Gewählten, unten die Fußzeile mit Knöpfen und Angaben zum Fenster (keine Erklärung der Tasten). Gezeigt wird nur das
// oberste Fenster. Liest den Zustand nur.
// Jede Fensterart meldet hier ihren Inhalt an:
//   (umgebung, zustand) => { titel, titelZusatz?, kopf?, liste, mitte?, details?, fuss?, knoepfe?, hilfewerte?, breit?, fest?, ohneSchliessen? }
//   mitte: Spalte zwischen Liste und Einzelheiten (nur Braufenster), macht drei Spalten
//   titelZusatz: kurze Angabe rechts in der Titelzeile vor dem ×, nur vom obersten Fenster (Last im Inventar)
//   fuss: Angaben zum Fenster (z.B. Startwert und Version, Zeilen des Verlaufs), nie eine Erklärung der Tasten
//   breit: auch ohne Einzelheiten in voller Breite (Verlauf)
//   fest: feste Größe, breit und gleich hoch, die rechte Spalte auch leer da; Reiter und Auswahl ändern das Fenster nicht
//   knoepfe: [{ taste, text }] klickbare Knöpfe in der Fußzeile, jeder mit seiner Taste
//   ohneSchliessen: kein × in der Titelzeile (Charaktererstellung)
//   ebene: eigene Ebene statt Fenster (Titelbildschirm, anzeige/titel.js): erscheint nicht im Weg durch den Stapel und
//     wird hier nicht gezeichnet, liefert aber hilfewerte für die Hilfe darüber
// Maus (seit 0.31.0, "Klick ist Taste"): klickbare Elemente tragen data-taste (tasteAttribut) mit dem Tastendruck, für
// den sie stehen, oder data-ziel (zielAttribut) für Ziele ohne eigene Taste, die die klick-Funktion der Fensterart
// auswertet (eingabe/fenster.js fensterKlick); src/main.js gibt beides weiter. Das × trägt Esc.
//   hilfewerte: Platzhalter für den Text der Hilfe zu diesem Fenster (hilfe.thema.<art>), z.B. { punkte }
//   umgebung: { spiel, daten, texte, belegung, leisten?, symbole?, darunter } (darunter: Inhalt des Fensters darunter oder null,
//             leisten: Stand der Schnellleiste, eingabe/schnellleiste.js, symbole: Bilder der Gegenstände, anzeige/symbole.js)
// Einträge, die man auf die Schnellleiste ziehen kann, tragen data-ziehen mit dem Schlüssel des Platzes.
// Inhalte von Inventar, Fähigkeiten und Hilfe stehen hier, Charakter und Erstellung in anzeige/charakterfenster.js.

import { gesteuerteEntitaet, entitaetMitId } from "../kern/zustand.js";
import { istAngelegt, haltbarkeitProzent, wechselzeit, wechselTags, verlangsamungDes, ausweichabzugDes, belegungDerPlaetze } from "../systeme/ausruestung.js";
import { zeitkosten } from "../kern/spiel.js";
import { anzahlVon, ladungenVon, lastVon, tragkraftVon, lastZuschlag, laststufeVon } from "../systeme/inventar.js";
import { stueckeJePortionIm, wirkungDerTrinkerin } from "../systeme/brauen.js";
import { getraenkFuer } from "../systeme/absud.js";
import { bestreichbarAls } from "../systeme/bestreichen.js";
import { wirkungBerechnen, kulturBezug } from "../systeme/sud.js";
import { kulturDerBrauerin, veredelungVon } from "../systeme/kulturen.js";
import { abklingzeitVon, bezahlungVon, faehigkeitFuer, faehigkeitenVon, herkunftDer, verbrauchVon, zeitBisBereit, zielartVon } from "../systeme/faehigkeiten.js";
import { verbesserndeSkills } from "../systeme/verbesserung.js";
import { HOECHSTE_STUFE } from "../systeme/skills.js";
import { BUCHSTABEN, INVENTARTASTEN, REITER, gewaehlterGegenstand, gegenstaendeImReiter, kulturenImReiter } from "../eingabe/inventar.js";
import { hilfeGruppen } from "../eingabe/hilfe.js";
import { stellenVon } from "../eingabe/schnellleiste.js";
import { spinnennetzSvg, achsenBeschriftungen } from "./spinnennetz.js";
import { symbolHtml } from "./symbole.js";
import { promilleText } from "./pegelanzeige.js";

const inhalte = new Map();

export function fensterinhaltAnmelden(art, inhalt) {
  inhalte.set(art, inhalt);
}

// Buchstabe vor einer Zeile; das Inventar gibt seine 36 Tasten mit (INVENTARTASTEN, a bis z und 0 bis 9)
export const buchstabeHtml = (stelle, buchstaben = BUCHSTABEN) => `<span class="buchstabe">${buchstaben[stelle] ?? " "})</span> `;

const attributwert = (wert) => JSON.stringify(wert).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
// data-taste für ein klickbares Element: { code, zeichen?, umschalt? }
export const tasteAttribut = (taste) => ` data-taste="${attributwert(taste)}"`;
// data-taste für den Buchstaben einer Stelle der Liste (a bis z)
export const buchstabeAttribut = (stelle) => (BUCHSTABEN[stelle] ? tasteAttribut({ code: `Key${BUCHSTABEN[stelle].toUpperCase()}`, zeichen: BUCHSTABEN[stelle] }) : "");
// data-ziel für ein Mausziel ohne eigene Taste, z.B. { stelle } oder { reiter }
export const zielAttribut = (ziel) => ` data-ziel="${attributwert(ziel)}"`;

// Stufe eines Skills als Punkte, z.B. ●●○○○
export const stufenpunkte = (stufe) => `<span class="stufe">${"●".repeat(stufe)}${"○".repeat(HOECHSTE_STUFE - stufe)}</span>`;

// Knopf der Fußzeile mit seiner Taste
function knopfHtml(texte, { taste, text }) {
  return `<button class="fensterknopf" tabindex="-1"${tasteAttribut(taste)}><span class="knopf-taste">${tastenname(texte, taste)}</span> ${text}</button>`;
}

// Scrollstand der Spalten eines Fensters: src/main.js merkt ihn vor dem Neuzeichnen und setzt ihn danach wieder, solange
// derselbe Stapel offen ist; sonst spränge jede Spalte bei jeder Taste und jedem Klick an ihren Anfang
const SCROLLSPALTEN = [".fenster-liste", ".fenster-mitte", ".fenster-details"];

export function scrollstandMerken(element) {
  return SCROLLSPALTEN.map((auswahl) => element.querySelector(auswahl)?.scrollTop ?? 0);
}

export function scrollstandSetzen(element, stand) {
  SCROLLSPALTEN.forEach((auswahl, nummer) => {
    const spalte = element.querySelector(auswahl);
    if (spalte) spalte.scrollTop = stand[nummer] ?? 0;
  });
}

// Rückt ein Element so wenig wie nötig ins Sichtfeld seiner scrollenden Spalte
function insSichtfeld(spalte, element) {
  const feld = spalte.getBoundingClientRect(), zeile = element.getBoundingClientRect();
  if (zeile.top < feld.top) spalte.scrollTop -= feld.top - zeile.top;
  else if (zeile.bottom > feld.bottom) spalte.scrollTop += Math.min(zeile.bottom - feld.bottom, zeile.top - feld.top);
}

// Nach dem Zeichnen (und nach scrollstandSetzen): die gewählte Zeile der Liste rückt ins Sichtfeld, wenn sie außerhalb
// liegt (Wahl per Tastatur), sonst bleibt der Scrollstand; die gewählte Zeile jeder Auswahl im Fenster (Klasse
// schalter-auswahl) steht mittig, falls die Auswahl länger ist als ihr Feld (Braufenster)
export function fensterNachZeichnen(element) {
  const liste = element.querySelector(".fenster-liste");
  const gewaehlteZeile = liste?.querySelector("li.gewaehlt");
  if (gewaehlteZeile) insSichtfeld(liste, gewaehlteZeile);
  for (const auswahl of element.querySelectorAll(".schalter-auswahl")) {
    const gewaehlt = auswahl.querySelector(".gewaehlt");
    if (gewaehlt) auswahl.scrollTop = Math.max(0, gewaehlt.offsetTop - auswahl.clientHeight / 2);
  }
}

// HTML des obersten Fensters oder "" bei leerem Stapel
export function fensterHtml(umgebung, stapel) {
  if (!stapel.length) return "";
  const titel = [];
  let oben = null;
  for (const eintrag of stapel) {
    // jedes Fenster kennt den Inhalt des Fensters darunter (die Hilfe zum Fenster liest dessen hilfewerte)
    oben = inhalte.get(eintrag.art)({ ...umgebung, darunter: oben }, eintrag.zustand);
    if (!oben.ebene) titel.push(oben.titel);
  }
  if (oben.ebene) return "";
  // Wer das Feld details liefert, bekommt die Spalte immer, auch leer, damit das Fenster beim Wählen nicht springt;
  // ohne das Feld ist das Fenster schmal, sonst stünde eine kurze Liste allein in der Breite
  const mitDetails = typeof oben.details === "string" || oben.fest;
  const details = mitDetails ? `<div class="fenster-details">${oben.details ?? ""}</div>` : "";
  const schliessen = oben.ohneSchliessen ? "" : `<button class="schliessen" tabindex="-1" title="${umgebung.texte.text("ui.schliessen")}"${tasteAttribut({ code: "Escape" })}>×</button>`;
  const knoepfe = oben.knoepfe?.length ? `<div class="fenster-knoepfe">${oben.knoepfe.map((knopf) => knopfHtml(umgebung.texte, knopf)).join("")}</div>` : "";
  const groesse = oben.fest ? " fest" : mitDetails || oben.breit ? "" : " schmal";
  const rechts = oben.titelZusatz || schliessen ? `<span class="titel-rechts">${oben.titelZusatz ?? ""}${schliessen}</span>` : "";
  // eine mittlere Spalte (Braufenster) steht zwischen Liste und Einzelheiten
  const mitte = oben.mitte ? `<div class="fenster-mitte">${oben.mitte}</div>` : "";
  return `<div class="fenster-rahmen${groesse}">
    <h1>${titel.join(" › ")}${rechts}</h1>
    ${oben.kopf ? `<div class="fenster-kopf">${oben.kopf}</div>` : ""}
    <div class="fenster-inhalt${oben.mitte ? " dreispaltig" : ""}"><div class="fenster-liste">${oben.liste}</div>${mitte}${details}</div>
    ${knoepfe || oben.fuss ? `<div class="fenster-fuss">${knoepfe}${oben.fuss ?? ""}</div>` : ""}
  </div>`;
}

// Inventar

// Stufen der Anzeige angefressener Gegenstände, die schlimmste zuerst (unter so viel Prozent der Haltbarkeit)
const VERSCHLEISS_STUFEN = [
  { unter: 25, text: "ui.zerfressen" },
  { unter: 50, text: "ui.stark_angefressen" },
  { unter: 75, text: "ui.angefressen" },
];

// Zusatz für angefressene und als verflucht bekannte Gegenstände (systeme/verschleiss.js, systeme/ausruestung.js)
export function verschleissText(texte, gegenstand) {
  const { text } = texte;
  const prozent = haltbarkeitProzent(gegenstand);
  const stufe = VERSCHLEISS_STUFEN.find((eintrag) => prozent < eintrag.unter);
  const angefressen = stufe ? ` <span class="schlimm">(${text(stufe.text)}, ${prozent} %)</span>` : "";
  const verflucht = gegenstand.fluchBekannt ? ` <span class="schlimm">(${text("ui.verflucht")})</span>` : "";
  return angefressen + verflucht;
}

// Zusatz in der Liste für ein bestrichenes Stück: "(bestrichen)", bei einer Waffe mit den übrigen Treffern
function anstrichKurz(texte, gegenstand) {
  if (!gegenstand.bestrichen) return "";
  const treffer = bestreichbarAls(gegenstand) === "waffe" ? `, ${gegenstand.bestrichen.treffer}` : "";
  return ` <span class="leise">(${texte.text("ui.bestrichen")}${treffer})</span>`;
}

// Zeile der Einzelheiten zum Anstrich: welcher Absud, bei einer Waffe noch wie viele Treffer
function anstrichZeile(spiel, texte, gegenstand) {
  const anstrich = gegenstand.bestrichen;
  if (!anstrich) return "";
  const typ = getraenkFuer(spiel.daten, anstrich.richtung, anstrich.pol);
  const absud = typ ? texte.nomenForm({ text: spiel.daten.gegenstaende[typ].text, anzahl: 1 }, "nom", "ohne") : `${anstrich.richtung}`;
  const schluessel = bestreichbarAls(gegenstand) === "waffe" ? "ui.anstrich_treffer" : "ui.anstrich";
  return `<li>${texte.text(schluessel, { absud, grad: anstrich.grad, treffer: anstrich.treffer })}</li>`;
}

const kilo = (gramm) => (gramm / 1000).toFixed(1).replace(".", ",");

// Last für die Titelzeile des Inventars, ohne Wort: leise, ab der ersten Stufe der Überladung gelb, ab der letzten rot
function lastTitelHtml(spiel, texte, gesteuerte) {
  const laststufe = laststufeVon(spiel, gesteuerte);
  const klasse = !laststufe ? "leise" : laststufe < spiel.daten.regeln.tragen.stufen.length ? "warnung" : "schlimm";
  return `<span class="last ${klasse}" title="${texte.text("ui.last")}">${kilo(lastVon(spiel, gesteuerte))} / ${kilo(tragkraftVon(spiel, gesteuerte))} kg</span>`;
}

export function lastText(spiel, texte, gesteuerte) {
  const ueberladen = lastZuschlag(spiel, gesteuerte) ? ` <span class="schlimm">${texte.text("ui.ueberladen")}</span>` : "";
  return `${texte.text("ui.last")} ${kilo(lastVon(spiel, gesteuerte))} / ${kilo(tragkraftVon(spiel, gesteuerte))} kg${ueberladen}`;
}

// Wo ein Eintrag in der Schnellleiste liegt, als Text ("Leiste 1, Platz 3"), oder "nicht in der Schnellleiste"
export function platzText(texte, leisten, schluessel) {
  const stellen = leisten ? stellenVon(leisten, schluessel) : [];
  if (!stellen.length) return texte.text("ui.platz_keiner");
  return stellen.map(({ leiste, stelle }) => texte.text("ui.platz", { leiste: leiste + 1, platz: (stelle + 1) % 10 })).join(", ");
}

const ziehbar = (schluessel) => ` draggable="true" data-ziehen="${schluessel}"`;

// Werte eines Kessels im Gepäck (systeme/brauen.js): Portionen und Stück je Portion, Punkte aufs Verderben, Streuung
function kesselZeilen(spiel, text, kessel) {
  const verderben = kessel.verderben ? `<li>${text("ui.kessel_verderben", { punkte: `${kessel.verderben > 0 ? "+" : ""}${kessel.verderben}` })}</li>` : "";
  const streuung = kessel.unschaerfe !== undefined && kessel.unschaerfe !== 100 ? `<li>${text("ui.kessel_streuung", { prozent: kessel.unschaerfe })}</li>` : "";
  return `<li>${text("ui.kessel_fasst", { portionen: kessel.portionen, stuecke: stueckeJePortionIm(spiel.daten, kessel) })}</li>${verderben}${streuung}<li class="leise">${text("ui.kessel_abstellen")}</li>`;
}

fensterinhaltAnmelden("inventar", (umgebung, zustand) => {
  const { spiel, texte, leisten } = umgebung;
  const { text, nomenForm } = texte;
  const gesteuerte = gesteuerteEntitaet(spiel.zustand);
  const reiter = zustand.reiter ?? "alles";
  const reiterleiste = `<div class="reiterleiste">${REITER.filter((name) => !zustand.absicht || name !== "kulturen")
    .map((name) => `<span class="reiter${name === reiter ? " gewaehlt" : ""}"${zielAttribut({ reiter: name })}>${text(`ui.inventar_reiter.${name}`)}</span>`).join("")}</div>`;
  const titel = zustand.leiste ? text("ui.inventar_titel.leiste") : zustand.absicht ? text(`ui.inventar_titel.${zustand.absicht}`) : text("ui.inventar");
  const kopf = reiterleiste;
  // feste Größe: Reiter und Auswahl lassen das Fenster stehen, rechts ohne Auswahl leer
  const rahmen = { titel, titelZusatz: lastTitelHtml(spiel, texte, gesteuerte), kopf, fest: true };
  if (reiter === "kulturen") return { ...rahmen, ...kulturenInhalt(spiel, texte, zustand) };
  const gegenstaende = gegenstaendeImReiter(spiel, zustand);
  const zeilen = gegenstaende.map((gegenstand, stelle) => {
    const angelegt = istAngelegt(gesteuerte, gegenstand.id) ? ` <span class="angelegt" title="${text("ui.angelegt")}">•</span>` : "";
    const gewaehlt = zustand.gewaehlt === gegenstand.id ? ' class="gewaehlt"' : "";
    const ladungen = gegenstand.ladungen ? ` (${ladungenVon(gegenstand)}/${gegenstand.ladungen.hoechstens})` : "";
    return `<li${gewaehlt}${zielAttribut({ stelle })}${ziehbar(`gegenstand:${gegenstand.typ}`)}>${buchstabeHtml(stelle, INVENTARTASTEN)}${symbolHtml(spiel.daten, umgebung.symbole, gegenstand)} ${nomenForm(gegenstand, "nom", "zahl")}${ladungen}${anstrichKurz(texte, gegenstand)}${verschleissText(texte, gegenstand)}${angelegt}</li>`;
  });
  const liste = `<ul>${zeilen.length ? zeilen.join("") : `<li class="leise">${text("ui.leer")}</li>`}</ul>`;
  const gewaehlt = gewaehlterGegenstand(zustand, spiel);
  const einzelheiten = gewaehlt
    ? `<h2>${nomenForm({ ...gewaehlt, anzahl: 1 }, "nom", "ohne")}</h2>${gewaehlt.sud ? sudNetzHtml(spiel, text, gewaehlt.sud) : ""}<ul>
        ${gewaehlt.sud ? `<li>${text("ui.guete")}: ${gewaehlt.sud.guete} %</li>` : ""}
        ${gewaehlt.sud ? `<li>${sudWirkungText(spiel, text, gesteuerte, gewaehlt.sud)}</li>` : ""}
        ${gewaehlt.sud?.stufe ? `<li>${text("ui.stufe")}: ${text(`stufe.${gewaehlt.sud.stufe}`)}</li>` : ""}
        ${anzahlVon(gewaehlt) > 1 ? `<li>${text("ui.anzahl")}: ${anzahlVon(gewaehlt)}</li>` : ""}
        ${gewaehlt.ladungen ? `<li>${text("ui.ladungen")}: ${ladungenVon(gewaehlt)} / ${gewaehlt.ladungen.hoechstens}</li>` : ""}
        ${anstrichZeile(spiel, texte, gewaehlt)}
        ${gewaehlt.haltbarkeit ? `<li>${text("ui.haltbarkeit")}: ${haltbarkeitProzent(gewaehlt)} %</li>` : ""}
        ${gewaehlt.kessel ? kesselZeilen(spiel, text, gewaehlt.kessel) : ""}
        ${istAngelegt(gesteuerte, gewaehlt.id) ? `<li>${text("ui.angelegt")}</li>` : ""}
        ${gewaehlt.ausruestung ? `<li>${text("ui.wechselzeit", { zeit: zeitkosten(spiel, gesteuerte, "anlegen", { tags: wechselTags([gewaehlt]) }, wechselzeit(spiel, gesteuerte, gewaehlt, "anlegen")) })}</li>` : ""}
        ${verlangsamungDes(spiel, gesteuerte, gewaehlt) ? `<li>${text("ui.verlangsamung", { prozent: verlangsamungDes(spiel, gesteuerte, gewaehlt) })}</li>` : ""}
        ${ausweichabzugDes(spiel, gesteuerte, gewaehlt) ? `<li>${text("ui.ausweichabzug", { punkte: ausweichabzugDes(spiel, gesteuerte, gewaehlt) })}</li>` : ""}
        ${gewaehlt.fluchBekannt ? `<li class="schlimm">${text("ui.verflucht")}</li>` : ""}
        <li class="leise">${platzText(texte, leisten, `gegenstand:${gewaehlt.typ}`)}</li>
      </ul>`
    : "";
  const knoepfe = [];
  if (gewaehlt) {
    // Handlungen liegen auf Umschalt+Buchstabe, die kleinen Buchstaben und Ziffern wählen (eingabe/inventar.js)
    const handlung = (buchstabe) => ({ code: `Key${buchstabe}`, zeichen: buchstabe, umschalt: true });
    if (gewaehlt.trinkbar) knoepfe.push({ taste: handlung("T"), text: text("ui.knopf.trinken") });
    if (gewaehlt.lesbar) knoepfe.push({ taste: handlung("L"), text: text("ui.knopf.lesen") });
    if (gewaehlt.ausruestung) knoepfe.push({ taste: handlung("A"), text: text(istAngelegt(gesteuerte, gewaehlt.id) ? "ui.knopf.ablegen" : "ui.knopf.anlegen") });
    if (gewaehlt.absud) knoepfe.push({ taste: handlung("B"), text: text("ui.knopf.bestreichen") });
    if (gewaehlt.bestrichen) knoepfe.push({ taste: handlung("X"), text: text("ui.knopf.abwischen") });
    knoepfe.push({ taste: handlung("W"), text: text("ui.knopf.werfen") }, { taste: handlung("F"), text: text("ui.knopf.fallenlassen") });
    knoepfe.push({ taste: handlung("Q"), text: text("ui.knopf.auf_leiste") }, { taste: { code: "Delete" }, text: text("ui.knopf.herunter") });
  }
  if (reiter === "getraenke") knoepfe.push({ taste: { code: "KeyS", zeichen: "S", umschalt: true }, text: text("ui.sortierung", { wie: text(`ui.sortierung.${zustand.sortierung ?? "gepaeck"}`) }) });
  // im Reiter Alles rechts oben das Schema der Ausrüstung, darunter das Gewählte
  const schema = reiter === "alles" ? ausruestungsschemaHtml(umgebung, gesteuerte, zustand) : "";
  return { ...rahmen, knoepfe, liste, details: `${schema}${einzelheiten}` };
});

// Reihen des Schemas der Ausrüstung (docs/Oberflaeche.md, Fenster): Hände, Rüstung, Schmuck; Plätze, die hier fehlen,
// kommen in eine letzte Reihe, so erscheint ein neuer Platz der Daten ohne Änderung hier
const SCHEMA_REIHEN = [["hand"], ["kopf", "brust", "beine"], ["hals", "finger"]];

// Schema der Ausrüstung: je Stelle das Bild des angelegten Stücks (ein Klick wählt es) oder grau der Name des Platzes
export function ausruestungsschemaHtml(umgebung, wesen, zustand = {}) {
  const { spiel, texte } = umgebung;
  const belegung = belegungDerPlaetze(spiel, wesen);
  const plaetze = Object.keys(belegung);
  if (!plaetze.length) return "";
  const bekannt = SCHEMA_REIHEN.flat();
  const reihen = [...SCHEMA_REIHEN, plaetze.filter((platz) => !bekannt.includes(platz))]
    .map((reihe) => reihe.filter((platz) => belegung[platz]))
    .filter((reihe) => reihe.length);
  const stelleHtml = (platz, gegenstand) => {
    if (!gegenstand) return `<span class="platz leer">${texte.text(`platz.${platz}`)}</span>`;
    const name = texte.nomenForm({ ...gegenstand, anzahl: 1 }, "nom", "ohne");
    const gewaehlt = zustand.gewaehlt === gegenstand.id ? " gewaehlt" : "";
    return `<span class="platz${gewaehlt}"${zielAttribut({ gegenstandId: gegenstand.id })}>${symbolHtml(spiel.daten, umgebung.symbole, gegenstand, name)}</span>`;
  };
  const zeilen = reihen.map((reihe) => `<div class="schemareihe">${reihe.flatMap((platz) => belegung[platz].map((gegenstand) => stelleHtml(platz, gegenstand))).join("")}</div>`);
  return `<div class="ausruestungsschema">${zeilen.join("")}</div>`;
}

// Reiter Kulturen: links die Kulturen der gesteuerten Entität, rechts die gewählte mit ihren Werten (docs/Sude.md, Profil)
function kulturenInhalt(spiel, texte, zustand) {
  const { text, nomenForm } = texte;
  const kulturen = kulturenImReiter(spiel);
  const zeilen = kulturen.map((kultur, stelle) => `<li${zustand.kultur === kultur ? ' class="gewaehlt"' : ""}${zielAttribut({ stelle })}>${buchstabeHtml(stelle, INVENTARTASTEN)}${nomenForm(kulturBezug(spiel.daten, kultur), "nom", "ohne")}</li>`);
  const liste = zeilen.length ? `<ul>${zeilen.join("")}</ul>` : `<p class="leise">${text("ui.kulturen_keine")}</p>`;
  if (!kulturen.includes(zustand.kultur)) return { liste };
  const ninkasi = gesteuerteEntitaet(spiel.zustand);
  const kultur = kulturDerBrauerin(spiel, ninkasi, zustand.kultur);
  const veredelung = veredelungVon(spiel, ninkasi, zustand.kultur);
  const aromen = Object.entries(kultur.aromen ?? {}).map(([achse, wert]) => `${text(`achse.${achse}`)} +${wert}`);
  const zeilenDerKultur = [
    text("ui.kultur.vergaerung", { prozent: kultur.vergaerung }),
    text("ui.kultur.vertraegt", { alkohol: (kultur.vertraegt / 10).toFixed(1).replace(".", ",") }),
    ...(aromen.length ? [`${text("ui.kultur.aromen")}: ${aromen.join(", ")}`] : []),
    ...(kultur.verderben ? [text("ui.kessel_verderben", { punkte: `${kultur.verderben > 0 ? "+" : ""}${kultur.verderben}` })] : []),
    ...(kultur.gaerungsart ? [`${text("ui.brauen.bedingung.gaerungsart")}: ${text(`gaerungsart.${kultur.gaerungsart}`)}`] : []),
    ...(kultur.schnellsud ? [text("ui.kultur.schnellsud", { stufen: kultur.schnellsud })] : []),
    ...(kultur.modifikatoren ?? []).filter(({ ziel }) => ziel.startsWith("brauen.wirkung.")).map(({ ziel, betrag }) => text("ui.kultur.staerkt", { wirkung: wirkungsnameText(spiel, text, ziel.slice("brauen.wirkung.".length)), prozent: betrag })),
    ...(veredelung.hoechstGrad ? [text("ui.kultur.veredelt", { grad: veredelung.grad, hoechstens: veredelung.hoechstGrad, prozent: veredelung.grad * spiel.daten.regeln.brauen.veredelung.wirkung })] : []),
    ...(veredelung.bisNaechster !== null ? [text("ui.kultur.veredelt_naechster", { anzahl: veredelung.bisNaechster })] : []),
  ];
  return { liste, details: `<h2>${nomenForm(kulturBezug(spiel.daten, zustand.kultur), "nom", "ohne")}</h2><ul>${zeilenDerKultur.map((zeile) => `<li>${zeile}</li>`).join("")}</ul>` };
}

// Profil eines gebrauten Getränks als Spinnennetz, mit dem Umriss seines Zielgebiets (systeme/sud.js, docs/Sude.md)
function sudNetzHtml(spiel, text, sud) {
  const achsen = spiel.daten.regeln.brauen.achsen;
  const zielgebiet = sud.zielgebiet ? spiel.daten.zielgebiete?.[sud.zielgebiet] : null;
  const umrisse = zielgebiet ? [{ spannen: zielgebiet.spannen, hervorgehoben: true }] : [];
  return spinnennetzSvg(achsen, { punkt: sud.profil, umrisse, beschriftungen: achsenBeschriftungen(achsen, text), titel: text("ui.profil") });
}

// Name einer Wirkung des Brauens (systeme/sud.js wirkungsnamenVon): ein Zustand mit seinem Text, sonst ein Wert (ui.<name>)
export const wirkungsnameText = (spiel, text, name) => text(spiel.daten.zustaende?.[name]?.text ?? `ui.${name}`);

// Ein Zusatz eines Suds mit seiner Stärke, z.B. "Gelassen (Stärke 2)"
export const zusatzText = (spiel, text, zustand, staerke) => text("ui.zusatz_staerke", { zustand: text(spiel.daten.zustaende[zustand].text), staerke });

// Was ein Sud der Trinkerin gibt, als Ergebnis: Mengen je Wert und Zustand, dazu die Zusätze, ohne Pegel und Effekte
function sudWirkungText(spiel, text, trinkerin, sud) {
  const wirkung = wirkungBerechnen(spiel.daten, sud, wirkungDerTrinkerin(spiel, trinkerin, sud));
  const teile = [...Object.entries(wirkung.mengen), ...wirkung.zustaende.map(({ zustand, menge }) => [zustand, menge])]
    .map(([name, menge]) => `${wirkungsnameText(spiel, text, name)} ${menge}`)
    .concat(wirkung.zusaetze.map(({ zustand, staerke }) => zusatzText(spiel, text, zustand, staerke)));
  return text("ui.sud_wirkung", { liste: teile.length ? teile.join(", ") : text("ui.nichts") });
}

// Fähigkeiten

// Verbrauch einer Fähigkeit als Text, z.B. "10 MP"; deckt der Pegel fehlende MP (Magie allgemein, göttlich), was jetzt
// bezahlt würde, z.B. "4 MP, 1,2 ‰"
export function verbrauchText(spiel, texte, wesen, definition) {
  return Object.entries(bezahlungVon(spiel, wesen, definition) ?? verbrauchVon(spiel, wesen, definition))
    .filter(([, menge]) => menge > 0)
    .map(([wertName, menge]) => (wertName === "pegel" ? promilleText(menge) : `${menge} ${texte.text(`ui.${wertName}`)}`)).join(", ");
}

// Woher eine gewährte Fähigkeit kommt, als Zeile (leer bei eigenen): "Gewährt von: Braupaddel", auch ein Zustand oder
// ein Skill (Technik)
function herkunftText(spiel, texte, wesen, name) {
  const herkunft = herkunftDer(spiel, wesen, name);
  if (herkunft.eigen || !herkunft.quellen.length) return "";
  const quellen = herkunft.quellen.map((eintrag) => {
    if (eintrag.gegenstandId !== undefined) {
      const gegenstand = entitaetMitId(spiel.zustand, eintrag.gegenstandId);
      return gegenstand ? texte.nomenForm({ ...gegenstand, anzahl: 1 }, "nom", "ohne") : "";
    }
    if (eintrag.skill !== undefined) return texte.text(spiel.daten.skills[eintrag.skill].text);
    const definition = spiel.daten.zustaende?.[eintrag.zustand];
    return definition ? texte.text(definition.text) : eintrag.zustand;
  });
  return `<li>${texte.text("ui.gewaehrt_von")}: ${quellen.join(", ")}</li>`;
}

// Die Schule: die Tags mit einem Text schule.<tag>, z.B. "Magie, Zerstörung"; Tags, die nur Modifikatoren steuern
// (sprint, nuetzlich), haben keinen und fehlen hier
function schuleText(texte, definition) {
  const schulen = (definition.tags || []).filter((tag) => texte.hatSchluessel(`schule.${tag}`)).map((tag) => texte.text(`schule.${tag}`));
  return schulen.length ? `<li>${texte.text("ui.schule")}: ${schulen.join(", ")}</li>` : "";
}

// Reichweite und Fläche nach Modifikatoren (zielartVon); aufrechte Fähigkeiten ohne Ziel wirken auf die Wirkende selbst
function reichweiteText(spiel, texte, wesen, definition) {
  const { text, textNachZahl } = texte;
  const zielart = zielartVon(spiel, wesen, definition) ?? { art: "selbst" };
  const { reichweite, muster } = zielart;
  const weite = zielart.art === "selbst" ? (muster ? "" : text("ui.reichweite_selbst"))
    : reichweite === undefined ? text("ui.reichweite_sicht") : textNachZahl("ui.reichweite_felder", reichweite, { anzahl: reichweite });
  const zusatz = zielart.zusatzziele ? ` (${textNachZahl("ui.zusatzziele", zielart.zusatzziele, { anzahl: zielart.zusatzziele })})` : "";
  const wand = zielart.durchDieWand ? ` (${textNachZahl("ui.durch_die_wand", zielart.durchDieWand, { anzahl: zielart.durchDieWand })})` : "";
  const ungesehen = zielart.ohneSicht ? ` (${textNachZahl("ui.ohne_sicht", zielart.ohneSicht, { anzahl: zielart.ohneSicht })})` : "";
  const flaeche = muster && texte.hatSchluessel(`ui.muster.${muster.art}`) ? text(`ui.muster.${muster.art}`, muster) : "";
  return (weite ? `<li>${text("ui.reichweite")}: ${weite}${zusatz}${wand}${ungesehen}</li>` : "") + (flaeche ? `<li>${text("ui.flaeche")}: ${flaeche}</li>` : "");
}

// "Verbessert durch": die Skills, die an der Fähigkeit ansetzen, mit ihrer Stufe; noch nicht gelernte leise
function verbessertDurchHtml(spiel, texte, wesen, definition) {
  const zeilen = verbesserndeSkills(spiel, wesen, definition)
    .map(({ name, stufe }) => `<li${stufe > 0 ? "" : ' class="leise"'}>${texte.text(spiel.daten.skills[name].text)} ${stufenpunkte(stufe)}</li>`);
  return zeilen.length ? `<h3>${texte.text("ui.verbessert_durch")}</h3><ul>${zeilen.join("")}</ul>` : "";
}

fensterinhaltAnmelden("faehigkeiten", ({ spiel, texte, leisten }, zustand) => {
  const { text } = texte;
  const gesteuerte = gesteuerteEntitaet(spiel.zustand);
  const namen = faehigkeitenVon(spiel, gesteuerte);
  const gewaehlt = zustand.gewaehlt ?? null;
  const zeilen = namen.map((name, stelle) => {
    const definition = faehigkeitFuer(spiel, gesteuerte, name);
    const zeit = zeitBisBereit(spiel, gesteuerte, name);
    const abklingend = zeit > 0 ? ` <span class="schlimm">(${text("ui.abklingend", { zeit })})</span>` : "";
    const klasse = name === gewaehlt ? ' class="gewaehlt"' : "";
    return `<li${klasse}${buchstabeAttribut(stelle)}${ziehbar(`faehigkeit:${name}`)}>${buchstabeHtml(stelle)}${text(definition.text)}${abklingend}</li>`;
  });
  let details = "";
  if (gewaehlt) {
    const definition = faehigkeitFuer(spiel, gesteuerte, gewaehlt);
    const verbrauch = verbrauchText(spiel, texte, gesteuerte, definition);
    const abklingzeit = abklingzeitVon(spiel, gesteuerte, definition);
    details = `<h2>${text(definition.text)}</h2>${definition.beschreibung ? `<p>${text(definition.beschreibung)}</p>` : ""}<ul>
      ${schuleText(texte, definition)}
      ${reichweiteText(spiel, texte, gesteuerte, definition)}
      ${herkunftText(spiel, texte, gesteuerte, gewaehlt)}
      <li>${text("ui.verbrauch")}: ${verbrauch || text("ui.nichts")}</li>
      ${definition.ohneZeit ? `<li>${text("ui.ohne_zeit")}</li>` : ""}
      ${abklingzeit ? `<li>${text("ui.abklingzeit", { zeit: abklingzeit })}</li>` : ""}
      ${zeitBisBereit(spiel, gesteuerte, gewaehlt) > 0 ? `<li class="schlimm">${text("ui.abklingend", { zeit: zeitBisBereit(spiel, gesteuerte, gewaehlt) })}</li>` : ""}
      <li class="leise">${platzText(texte, leisten, `faehigkeit:${gewaehlt}`)}</li>
    </ul>${verbessertDurchHtml(spiel, texte, gesteuerte, definition)}`;
  }
  const knoepfe = gewaehlt ? [{ taste: { code: "Enter" }, text: text("ui.knopf.wirken") }, { taste: { code: "Delete" }, text: text("ui.knopf.herunter") }] : [];
  return {
    knoepfe,
    titel: text("ui.faehigkeiten"),
    liste: zeilen.length ? `<ul>${zeilen.join("")}</ul>` : `<p class="leise">${text("ui.faehigkeiten_keine")}</p>`,
    details,
  };
});

// Hilfe

// Anzeigename einer Taste: eigener Text (taste.<code>), sonst aus dem Code (KeyG -> G, Numpad7 -> Num 7, Digit1 -> 1)
export function tastenname(texte, taste) {
  if (taste.umschalt) return texte.text("taste.mit_umschalt", { taste: tastenname(texte, { code: taste.code }) });
  if (taste.zeichen !== undefined) return taste.zeichen;
  const schluessel = `taste.${taste.code}`;
  if (texte.hatSchluessel(schluessel)) return texte.text(schluessel);
  // Buchstaben klein, wie sie ohne Umschalt getippt werden
  const buchstabe = /^Key([A-Z])$/.exec(taste.code)?.[1];
  if (buchstabe) return buchstabe.toLowerCase();
  const ziffer = /^Digit([0-9])$/.exec(taste.code)?.[1];
  if (ziffer) return ziffer;
  const ziffernblock = /^Numpad(.+)$/.exec(taste.code)?.[1];
  return ziffernblock ? `Num ${ziffernblock}` : taste.code;
}

// Zwei Arten der Hilfe: aus einem Fenster (Zustand { thema }) nur der Text zu diesem Fenster (mit den hilfewerte des
// Fensters darunter, umgebung.darunter); im Spiel ohne Fenster die allgemeine Hilfe mit allen Tasten
function fensterhilfe(texte, thema, darunter) {
  const { text, hatSchluessel } = texte;
  const themaSchluessel = `hilfe.thema.${thema}`;
  const erklaerung = hatSchluessel(themaSchluessel)
    ? `<p class="thema">${text(themaSchluessel, darunter?.hilfewerte ?? {})}</p>`
    : `<p>${text("hilfe.fenster")}</p>`;
  return {
    titel: text("aktion.hilfe"),
    liste: `${erklaerung}<p class="leise">${text("hilfe.alle_tasten")}</p>`,
  };
}

fensterinhaltAnmelden("hilfe", ({ texte, belegung, darunter }, zustand) => {
  if (zustand.thema) return fensterhilfe(texte, zustand.thema, darunter);
  const { text } = texte;
  const gruppen = hilfeGruppen(belegung).map(({ gruppe, eintraege }) => `<h2>${text(`hilfe.gruppe.${gruppe}`)}</h2><ul class="hilfe">${eintraege
    .map((eintrag) => `<li><span class="tasten">${eintrag.tasten.map((taste) => tastenname(texte, taste)).join(", ")}</span> ${text(eintrag.text)}</li>`)
    .join("")}</ul>`);
  return {
    titel: text("aktion.hilfe"),
    liste: gruppen.join(""),
    details: `<h2>${text("hilfe.fenster_titel")}</h2><p>${text("hilfe.fenster")}</p>
      <h2>${text("hilfe.zielmodus_titel")}</h2><p>${text("hilfe.zielmodus")}</p>
      <h2>${text("hilfe.maus_titel")}</h2><p>${text("hilfe.maus")}</p>`,
  };
});
