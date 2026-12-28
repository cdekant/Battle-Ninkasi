// Inhalt des Braufensters (Tastenlogik in eingabe/brauen.js, siehe docs/Bedienung.md, Fenster): feste Größe, in der
// Titelzeile der Kessel mit Portionen, Stück, Verderben und Streuung, links die Zutaten im Gepäck mit der Menge im
// Kessel oder die Rezepte im Buch (Reiter), in der Mitte die vier Schalter Gewürz, Kultur, Absicht, Schule mit ihrem
// Wert und unter dem offenen seine Auswahl, rechts die Vorschau als Spinnennetz (anzeige/spinnennetz.js) mit dem Umriss des
// Zielgebiets im Blick und nach Rezept dessen Punkt, darunter je Achse der Bereich als Zahl, die Wirkung, die Zusätze, der Restzucker, die Chance des Verderbens und die
// erreichbaren Zielgebiete; kann noch nicht gebraut werden, steht das Netz leer da, darunter der Grund.
// Ohne Kultur ein Absud (systeme/absud.js): rechts Balken je Richtung mit der führenden hervorgehoben, die Mächtigkeit
// mit der Stärke, die Wirkung des gewählten Pols und die Chancen der drei Ausgänge, alles nach der Vermutung über
// unbekannte Kräuter (in der Liste mit "?"), oben die Absicht.
// Dazu das Rezeptbuch (eingabe/rezeptbuch.js): links die Rezepte, rechts das gewählte mit Spinnennetz (Umriss seines
// Zielgebiets, sein Punkt als Marke), Zutaten, Verfahren, Kultur, Schule, Güte, Gelingen, Bedingungen und Kniff; ein
// Rezept des Absuds statt dessen mit den Balken der Richtungen, der Stärke und den Chancen für Ninkasi heute.
// Liest den Zustand nur; die Vorschau ist dieselbe Rechnung wie der Befehl (sudVorbereiten, systeme/brauen.js).

import { gesteuerteEntitaet, entitaetMitId } from "../kern/zustand.js";
import { zutatenIm, sudVorbereiten, verderbenChance, sauerChance, gueteDerBrauerin, gueteGrenze, ueberflussChance, kesselBei, stueckeJePortionIm, zusatzgrenzen } from "../systeme/brauen.js";
import { mutationsChance, moeglicheMutationen } from "../systeme/kulturen.js";
import { KENNZAHLEN, zielgebietFinden, SPONTAN, kulturBezug, umfeldDesSuds, bedingungenVerfehlt, verfehlteZielgebiete, zusatzGehaltsstufe } from "../systeme/sud.js";
import { bedingungHinweisText } from "./logzeilen.js";
import { aufgedeckteZielgebiete, istAbsudRezept, absudRezeptRechnen, kniffVon } from "../systeme/rezepte.js";
import { absudregeln, krautUnbekannt, POLE, getraenkFuer } from "../systeme/absud.js";
import { braubefehl, rezepteImBuch, auswahlVon, wertVon, SCHALTER } from "../eingabe/brauen.js";
import { bedingungHinweis, ausreisserDerSchule } from "../systeme/brauschulen.js";
import { fensterinhaltAnmelden, buchstabeHtml, zielAttribut, wirkungsnameText, zusatzText } from "./fenster.js";
import { spinnennetzSvg, achsenBeschriftungen } from "./spinnennetz.js";

// Kennzahlen in ihren Einheiten (Zehntel für Stammwürze und Alkohol), Aromen als Zahl
const EINHEITEN = { stammwuerze: " °P", alkohol: " %", bittere: " IBU", farbe: " EBC" };
const ZEHNTEL = ["stammwuerze", "alkohol"];
export function achsenwertText(achse, wert) {
  const zahl = ZEHNTEL.includes(achse) ? (wert / 10).toFixed(1).replace(".", ",") : String(wert);
  return zahl + (EINHEITEN[achse] ?? "");
}

// Name eines Rezepts im Buch: ein gefundenes mit seinem Text, ein Hausrezept nach seinem Zielgebiet, eines des Absuds
// nach seinem Getränk
export function rezeptName(spiel, texte, schluessel, rezept) {
  if (rezept.art === "gefunden") return texte.text(spiel.daten.rezepte[schluessel].text);
  const ziel = istAbsudRezept(rezept) ? spiel.daten.gegenstaende[getraenkFuer(spiel.daten, rezept.richtung, rezept.pol)] : spiel.daten.zielgebiete[rezept.zielgebiet];
  return texte.text("ui.brauen.hausrezept", { name: texte.nomenForm({ text: ziel.text }, "nom", "ohne") });
}

// Zeile der Zusätze (systeme/brauen.js zusaetzeDerBrauerin): ohne Kräuter mit Zusatz keine; ein unbekanntes Kraut mit
// Zusatz verbirgt sie (systeme/absud.js krautUnbekannt); heben sie sich auf, eine Warnung; sonst je Zustand die Stärke
// eines frischen Suds oder "zu schwach", beim weiteren Zusatz (Kräuter und Würze, göttlich) dazu der Anteil der Dauer
function zusatzZeile(spiel, text, ninkasi, vorbereitet) {
  if (!Object.keys(vorbereitet.gehalte).length) return "";
  if (vorbereitet.eingabe.zutaten.some(({ typ }) => spiel.daten.gegenstaende[typ].zutat.zusatz && krautUnbekannt(spiel, typ))) return `<li class="leise">${text("ui.brauen.zusatz_unbekannt")}</li>`;
  if (!Object.keys(vorbereitet.zusaetze).length) return `<li class="schlimm">${text("ui.brauen.zusaetze_keiner")}</li>`;
  const { erlaubt, weiterer } = zusatzgrenzen(spiel, ninkasi, umfeldDesSuds(vorbereitet.eingabe));
  const liste = Object.entries(vorbereitet.zusaetze).map(([zustand, { gehalt }], stelle) => {
    const gehaltsstufe = zusatzGehaltsstufe(spiel.daten, gehalt);
    if (!gehaltsstufe) return text("ui.brauen.zusatz_schwach", { zustand: text(spiel.daten.zustaende[zustand].text) });
    const zusatz = text("ui.zusatz_gehaltsstufe", { zustand: text(spiel.daten.zustaende[zustand].text), gehaltsstufe });
    return stelle >= erlaubt && weiterer < 100 ? text("ui.brauen.zusatz_kuerzer", { zusatz, prozent: weiterer }) : zusatz;
  });
  const verloren = Object.keys(vorbereitet.gehalte).filter((zustand) => !vorbereitet.zusaetze[zustand]).map((zustand) => text(spiel.daten.zustaende[zustand].text));
  const hinweis = verloren.length ? `<li class="leise">${text("ui.brauen.zusatz_verdraengt", { liste: verloren.join(", ") })}</li>` : "";
  return `<li>${text("ui.brauen.zusatz", { liste: liste.join(", ") })}</li>${hinweis}`;
}

// Kniff eines Rezepts des Biers (systeme/rezepte.js kniffVon) als Zeilen: Bonus, Effekt, Zusatz der Handschrift
const kniffZeilen = (spiel, text, kniff) => [
  ...(kniff.bonus ? [text("ui.rezept.kniff_bonus", { bonus: kniff.bonus })] : []),
  ...(kniff.effekt ? [text("ui.rezept.kniff_effekt")] : []),
  ...(kniff.zustand ? [text("ui.rezept.kniff_zusatz", { zustand: text(spiel.daten.zustaende[kniff.zustand].text) })] : []),
];

function vorschauHtml(spiel, texte, ninkasi, vorbereitet) {
  const { text, nomenForm } = texte;
  const zielgebiete = spiel.daten.zielgebiete ?? {};
  const achsen = spiel.daten.regeln.brauen.achsen;
  // ein Umriss, nur das Zielgebiet im Blick: das aufgedeckte der Mitte, sonst das erste erreichbare, ohne Vorschau keines
  const aufgedeckt = aufgedeckteZielgebiete(spiel);
  const umfeld = vorbereitet.grund ? null : umfeldDesSuds(vorbereitet.eingabe);
  const mitte = vorbereitet.grund ? null : zielgebietFinden(spiel.daten, vorbereitet.mitte, umfeld)?.name;
  const imBlick = vorbereitet.grund ? null : aufgedeckt.includes(mitte) ? mitte : vorbereitet.erreichbar[0] ?? null;
  const umrisse = imBlick ? [{ spannen: zielgebiete[imBlick].spannen, hervorgehoben: true }] : [];
  // das Netz steht immer, damit das Fenster mit der ersten Zutat nicht springt; ohne Vorschau ohne Band, Punkt und Umriss
  // nach Rezept steht sein Punkt im Netz (systeme/rezepte.js)
  const marke = vorbereitet.rezept ? spiel.zustand.rezepte[vorbereitet.rezept].punkt : null;
  const netz = `<div class="brau-netz">${spinnennetzSvg(achsen, {
    bereich: vorbereitet.bereich ?? null, punkt: vorbereitet.mitte ?? null, marke, umrisse, beschriftungen: achsenBeschriftungen(achsen, text), titel: text("ui.brauen.vorschau"),
  })}</div>`;
  if (vorbereitet.grund) return `<h2>${text("ui.brauen.vorschau")}</h2>${netz}<p class="leise">${text(`log.abgelehnt.${vorbereitet.grund}`)}</p>`;
  const ausreisser = ausreisserDerSchule(spiel, ninkasi, vorbereitet.eingabe.schule);
  const zeilen = Object.entries(vorbereitet.bereich).map(([achse, [unten, oben]]) => {
    const bereich = unten === oben ? achsenwertText(achse, unten) : `${achsenwertText(achse, unten)} – ${achsenwertText(achse, oben)}`;
    return `<tr${KENNZAHLEN.includes(achse) ? ' class="kennzahl"' : ""}><td>${text(`achse.${achse}`)}</td><td>${bereich}</td></tr>`;
  });
  // erreichbar, aber mit verfehlten Bedingungen: dahinter, was fehlt
  const erreichbar = vorbereitet.erreichbar.map((name) => {
    const fehlt = bedingungenVerfehlt(spiel.daten, zielgebiete[name], umfeld);
    const zusatz = fehlt.length ? ` <span class="schlimm">(${text("ui.brauen.fehlt")}: ${fehlt.map(({ art }) => text(`ui.brauen.bedingung.${art}`)).join(", ")})</span>` : "";
    return nomenForm({ text: zielgebiete[name].text }, "nom", "ohne") + zusatz;
  });
  // die Mitte in einem Gebiet mit verfehlten Bedingungen: der Hinweis wie nach dem Sud
  const verfehlt = bedingungHinweis(spiel, verfehlteZielgebiete(spiel.daten, vorbereitet.mitte, umfeld));
  const hinweis = verfehlt ? `<li class="leise">${bedingungHinweisText(spiel, texte, verfehlt)}</li>` : "";
  const gefaesse = vorbereitet.gefaesse >= vorbereitet.portionen ? "" : `<li class="schlimm">${text("log.abgelehnt.keine_gefaesse")}</li>`;
  // die Wirkung der Brauerin, Kultur und Zutaten, wo sie nicht 100 % ist (systeme/brauen.js wirkungDerBrauerin)
  const staerker = Object.entries(vorbereitet.wirkung ?? {}).map(([name, prozent]) => `${wirkungsnameText(spiel, text, name)} ${prozent} %`);
  // Zuschlag auf die Güte und Chance auf eine zweite Portion (Brauschulen als Skills), nur wo es sie gibt
  const gueteplus = gueteDerBrauerin(spiel, ninkasi, 0, vorbereitet.eingabe.schule, vorbereitet.eingabe.kultur, vorbereitet.eingabe.zutaten);
  const mutiert = vorbereitet.eingabe.kultur !== SPONTAN && moeglicheMutationen(spiel, ninkasi, vorbereitet.eingabe.kultur).length ? mutationsChance(spiel, ninkasi) : 0;
  const ueberfluss = ueberflussChance(spiel, ninkasi, vorbereitet.eingabe.schule);
  return `<h2>${text("ui.brauen.vorschau")}</h2>${netz}<table class="brau-vorschau">${zeilen.join("")}</table><ul>
    ${gefaesse}
    ${staerker.length ? `<li>${text("ui.brauen.verstaerkt", { liste: staerker.join(", ") })}</li>` : ""}
    ${zusatzZeile(spiel, text, ninkasi, vorbereitet)}
    ${vorbereitet.nachgesteuert ? `<li class="gut">${text("ui.brauen.nachgesteuert", { name: nomenForm({ text: zielgebiete[vorbereitet.nachgesteuert].text }, "nom", "ohne") })}</li>` : ""}
    ${vorbereitet.kniffanteil !== undefined ? `<li>${text("ui.brauen.abgewandelt", { prozent: vorbereitet.kniffanteil })}</li>` : ""}
    ${vorbereitet.rezept ? kniffZeilen(spiel, text, kniffVon(spiel, vorbereitet.rezept)).map((zeile) => `<li>${zeile}</li>`).join("") : ""}
    <li>${text("ui.brauen.restzucker", { wert: achsenwertText("stammwuerze", vorbereitet.gaerung.restzucker) })}</li>
    <li>${text("ui.brauen.verderben", { prozent: verderbenChance(spiel, ninkasi, vorbereitet) })}</li>
    <li>${text("ui.brauen.sauer", { prozent: sauerChance(spiel, ninkasi, vorbereitet) })}</li>
    ${gueteplus ? `<li>${text("ui.brauen.guete", { punkte: gueteplus, hoechstens: gueteGrenze(spiel, ninkasi, vorbereitet.eingabe.schule) })}</li>` : ""}
    ${ueberfluss ? `<li>${text("ui.brauen.ueberfluss", { prozent: ueberfluss })}</li>` : ""}
    ${mutiert ? `<li>${text("ui.brauen.mutation", { prozent: mutiert })}</li>` : ""}
    ${ausreisser ? `<li>${text("ui.brauen.praechtig", { prozent: ausreisser.praechtig, plus: ausreisser.plus })}</li><li>${text("ui.brauen.fade", { prozent: ausreisser.fade, minus: ausreisser.minus })}</li>` : ""}
    ${ausreisser?.laune && !Object.keys(vorbereitet.zusaetze).length ? `<li>${text("ui.brauen.laune", { prozent: ausreisser.laune })}</li>` : ""}
    <li>${text("ui.brauen.erreichbar")}: ${erreichbar.length ? erreichbar.join(", ") : text("ui.nichts")}</li>
    ${hinweis}
  </ul>`;
}

const balkenHtml = (wert, hoechstens) => `<span class="balken brau-balken"><span class="fuellung" style="width:${Math.min(100, Math.floor((wert * 100) / Math.max(1, hoechstens)))}%"></span></span>`;

// Vorschau des Absuds nach der Vermutung (vorbereitet.vermutet)
function absudHtml(spiel, texte, vorbereitet) {
  const { text } = texte;
  const titel = `<h2>${text("ui.brauen.absud")}</h2>`;
  if (vorbereitet.grund) return `${titel}<p class="leise">${text(`log.abgelehnt.${vorbereitet.grund}`)}</p>`;
  const gefaesse = vorbereitet.gefaesse >= vorbereitet.portionen ? "" : `<li class="schlimm">${text("log.abgelehnt.keine_gefaesse")}</li>`;
  // nach Rezept rechnet die Vorschau mit den wahren Beiträgen (systeme/absud.js absudVorbereiten)
  const vermutung = vorbereitet.unbekannt.length && !vorbereitet.rezept ? `<li class="leise">${text("ui.brauen.vermutung")}</li>` : "";
  return `${titel}${absudRechnungHtml(spiel, text, vorbereitet.vermutet, gefaesse, vermutung)}`;
}

// Rechnung eines Absuds (systeme/absud.js absudRechnen): Balken je Richtung mit der führenden hervorgehoben, die
// Mächtigkeit mit der Stärke, die Wirkung des Pols und die Chancen der drei Ausgänge; vorne und hinten weitere Zeilen
function absudRechnungHtml(spiel, text, rechnung, vorne = "", hinten = "") {
  const regeln = absudregeln(spiel.daten);
  const groesste = Math.max(...Object.values(rechnung.punkte), 1);
  const zeilen = Object.entries(rechnung.punkte).map(([richtung, punkte]) =>
    `<tr${richtung === rechnung.fuehrend ? ' class="fuehrend"' : ""}><td>${text(spiel.daten.absudrichtungen[richtung].text)}</td><td>${balkenHtml(punkte, groesste)}</td><td>${punkte}</td></tr>`);
  const richtungen = zeilen.length ? `<table class="brau-absud">${zeilen.join("")}</table>` : `<p class="schlimm">${text("ui.brauen.keine_richtung")}</p>`;
  const maechtigkeit = `<p>${text("ui.brauen.maechtigkeit", { wert: rechnung.maechtigkeit, grad: rechnung.grad })}${balkenHtml(rechnung.maechtigkeit, regeln.gradJe * regeln.hoechstGrad)}</p>`;
  const wirkung = rechnung.abstufung ? `<li>${text("ui.brauen.wirkung", { zustand: text(spiel.daten.zustaende[rechnung.abstufung.zustand].text) })}</li>` : "";
  const { gelungen, umgeschlagen, misslungen } = rechnung.chancen;
  return `<h3>${text("ui.brauen.richtungen")}</h3>${richtungen}${maechtigkeit}<ul>
    ${vorne}${wirkung}
    <li>${text("ui.brauen.gelingt", { prozent: gelungen })}</li>
    <li>${text("ui.brauen.schlaegt_um", { prozent: umgeschlagen })}</li>
    <li>${text("ui.brauen.misslingt", { prozent: misslungen })}</li>
    ${hinten}
  </ul>`;
}

// Liste der Rezepte im Buch mit Portionen und Güte (beim Absud der Stärke für Ninkasi heute), gewaehlt hervorgehoben
// (null: keines); kopf: Überschrift der Liste (im Braufenster die Reiter)
function rezeptlisteHtml(spiel, texte, gewaehlt = null, kopf = `<h2>${texte.text("ui.brauen.rezepte")}</h2>`) {
  const { text } = texte;
  const rezepte = rezepteImBuch(spiel);
  if (!rezepte.length) return `${kopf}<p class="leise">${text("ui.brauen.keine_rezepte")}</p>`;
  const ninkasi = gesteuerteEntitaet(spiel.zustand);
  const zeilen = rezepte.map(([schluessel, rezept], stelle) => {
    const name = rezeptName(spiel, texte, schluessel, rezept);
    const zeile = istAbsudRezept(rezept)
      ? text("ui.brauen.rezept_zeile_absud", { rezept: name, portionen: rezept.portionen, grad: absudRezeptRechnen(spiel, ninkasi, schluessel).grad })
      : text("ui.brauen.rezept_zeile", { rezept: name, portionen: rezept.portionen, guete: rezept.guete });
    return `<li${stelle === gewaehlt ? ' class="gewaehlt"' : ""}${zielAttribut({ stelle })}>${buchstabeHtml(stelle)}${zeile}</li>`;
  });
  return `${kopf}<ul>${zeilen.join("")}</ul>`;
}

// Reiter über der linken Liste des Braufensters, klickbar (eingabe/brauen.js; Pfeile links und rechts wechseln)
function reiterHtml(texte, liste) {
  const reiter = ["zutaten", "rezepte"].map((name) => `<span class="reiter${name === liste ? " gewaehlt" : ""}"${zielAttribut({ reiter: name })}>${texte.text(`ui.brauen.${name}`)}</span>`);
  return `<div class="reiterleiste">${reiter.join("")}</div>`;
}

// Linke Liste: Zutaten mit der Menge im Kessel oder Rezepte mit Portionen und Güte, die markierte Zeile hervorgehoben
function listeHtml(spiel, texte, ninkasi, zustand) {
  const { text, nomenForm } = texte;
  const kopf = reiterHtml(texte, zustand.liste);
  const markiert = zustand.markiert ?? 0;
  if (zustand.liste === "rezepte") return rezeptlisteHtml(spiel, texte, markiert, kopf);
  const zutaten = zutatenIm(spiel, ninkasi);
  if (!zutaten.length) return `${kopf}<p class="leise">${text("ui.brauen.keine_zutaten")}</p>`;
  const zeilen = zutaten.map((zutat, stelle) => {
    const menge = zustand.mengen[zutat.id] ?? 0;
    const imKessel = menge ? ` <span class="gut">→ ${menge}</span>` : "";
    const unbekannt = krautUnbekannt(spiel, zutat.typ) ? ' <span class="leise">?</span>' : "";
    return `<li${stelle === markiert ? ' class="gewaehlt"' : ""}${zielAttribut({ stelle })}>${buchstabeHtml(stelle)}${nomenForm(zutat, "nom", "zahl")}${unbekannt}${imKessel}</li>`;
  });
  return `${kopf}<ul>${zeilen.join("")}</ul>`;
}

// Name einer Kultur am Kessel oder im Rezept: die wilde Flora, eine Kultur, oder ohne Kultur
const kulturName = (spiel, texte, kultur) => (kultur === SPONTAN ? texte.text("ui.brauen.spontan") : kultur ? texte.nomenForm(kulturBezug(spiel.daten, kultur), "nom", "ohne") : texte.text("ui.brauen.ohne_kultur"));

// Einzelheiten eines Rezepts im Buch (systeme/rezepte.js), eines des Absuds siehe absudRezeptHtml: Netz mit dem Umriss seines Zielgebiets und seinem Punkt als
// Marke, darunter Art, Zielgebiet, Zutaten für seine Portionen, Verfahren, Kultur, Schule, Güte, Gelingen, die
// Bedingungen des Zielgebiets (aufgedeckt mit ihm) und der Kniff
function rezeptHtml(spiel, texte, schluessel, rezept) {
  if (istAbsudRezept(rezept)) return absudRezeptHtml(spiel, texte, schluessel, rezept);
  const { text, textNachZahl, nomenForm } = texte;
  const daten = spiel.daten;
  const achsen = daten.regeln.brauen.achsen;
  const zielgebiet = daten.zielgebiete[rezept.zielgebiet];
  const netz = spinnennetzSvg(achsen, { marke: rezept.punkt, umrisse: [{ spannen: zielgebiet.spannen, hervorgehoben: true }], beschriftungen: achsenBeschriftungen(achsen, text), titel: rezeptName(spiel, texte, schluessel, rezept) });
  const zutaten = rezept.zutaten.map(({ typ, menge }) => nomenForm({ text: daten.gegenstaende[typ].text, anzahl: menge }, "nom", "zahl")).join(", ");
  const bedingungen = Object.keys(zielgebiet.bedingungen ?? {}).map((art) => text(`ui.brauen.bedingung.${art}`));
  const zeilen = [
    text(`ui.rezept.art.${rezept.art}`),
    `${text("ui.rezept.zielgebiet")}: ${nomenForm({ text: zielgebiet.text }, "nom", "ohne")}`,
    `${textNachZahl("ui.brauen.portionen", rezept.portionen, { anzahl: rezept.portionen })}: ${zutaten}`,
    `${text("ui.brauen.gewuerz")}: ${text(`gewuerz.${rezept.verfahren.gewuerz}`)}`,
    `${text("ui.brauen.kultur")}: ${kulturName(spiel, texte, rezept.kultur)} · ${text("ui.brauen.schule")}: ${rezept.schule ? text(daten.brauschulen[rezept.schule].text) : text("ui.brauen.ohne_schule")}`,
    `${text("ui.guete")}: ${rezept.guete} % · ${text(rezept.gelungen ? "ui.rezept.gelungen" : "ui.rezept.nicht_gelungen")}`,
    ...(bedingungen.length ? [`${text("ui.rezept.bedingungen")}: ${bedingungen.join(", ")}`] : []),
    ...kniffZeilen(spiel, text, kniffVon(spiel, schluessel)),
  ];
  return `<h2>${rezeptName(spiel, texte, schluessel, rezept)}</h2>${netz}<ul>${zeilen.map((zeile) => `<li>${zeile}</li>`).join("")}</ul>`;
}

// Einzelheiten eines Rezepts des Absuds im Buch: die Rechnung für Ninkasi heute mit den wahren Beiträgen
// (systeme/rezepte.js absudRezeptRechnen), davor Art, Getränk, Zutaten für seine Portionen und Gelingen, danach der Kniff
function absudRezeptHtml(spiel, texte, schluessel, rezept) {
  const { text, textNachZahl, nomenForm } = texte;
  const daten = spiel.daten;
  const getraenk = daten.gegenstaende[getraenkFuer(daten, rezept.richtung, rezept.pol)];
  const zutaten = rezept.zutaten.map(({ typ, menge }) => nomenForm({ text: daten.gegenstaende[typ].text, anzahl: menge }, "nom", "zahl")).join(", ");
  const kniff = kniffVon(spiel, schluessel);
  const vorne = [
    text(`ui.rezept.art.${rezept.art}`),
    `${text("ui.rezept.zielgebiet")}: ${nomenForm({ text: getraenk.text }, "nom", "ohne")}`,
    `${textNachZahl("ui.brauen.portionen", rezept.portionen, { anzahl: rezept.portionen })}: ${zutaten}`,
    text(rezept.gelungen ? "ui.rezept.gelungen" : "ui.rezept.nicht_gelungen"),
  ];
  const hinten = [
    ...(kniff.grad ? [text("ui.rezept.kniff_grad", { grad: kniff.grad })] : []),
    ...(kniff.absicht ? [text(`ui.rezept.kniff_absicht.${kniff.absicht > 0 ? "mehr" : "weniger"}`)] : []),
    ...(kniff.misslingen ? [text(`ui.rezept.kniff_misslingen.${kniff.misslingen < 0 ? "seltener" : "leichter"}`)] : []),
    ...(kniff.effekt ? [text("ui.rezept.kniff_effekt")] : []),
  ];
  const zeilen = (liste) => liste.map((zeile) => `<li>${zeile}</li>`).join("");
  const rechnung = absudRezeptRechnen(spiel, gesteuerteEntitaet(spiel.zustand), schluessel);
  return `<h2>${rezeptName(spiel, texte, schluessel, rezept)}</h2>${absudRechnungHtml(spiel, text, rechnung, zeilen(vorne), zeilen(hinten))}`;
}

fensterinhaltAnmelden("rezeptbuch", ({ spiel, texte }, zustand) => {
  const eintrag = rezepteImBuch(spiel)[zustand.gewaehlt];
  return {
    titel: texte.text("ui.rezeptbuch"),
    liste: rezeptlisteHtml(spiel, texte, eintrag ? zustand.gewaehlt : null),
    details: eintrag ? rezeptHtml(spiel, texte, eintrag[0], eintrag[1]) : "",
  };
});

// Name des Kessels: das Gelände oder der Gegenstand am Boden; ohne Kessel das Wort "Kessel"
function kesselName(spiel, texte, kessel) {
  if (kessel?.gelaende) return texte.text(kessel.gelaende.text);
  if (kessel?.hand) return texte.text("ui.kessel_hand");
  const gegenstand = kessel?.gegenstandId !== undefined ? entitaetMitId(spiel.zustand, kessel.gegenstandId) : null;
  return gegenstand ? texte.nomenForm({ ...gegenstand, anzahl: 1 }, "nom", "ohne") : texte.text("ui.kessel");
}

// Titelzeile: der Kessel mit Portionen (gewählt und höchstens), Stück (im Kessel und höchstens für diese Portionen),
// Verderben und Streuung, wo sie nicht 0 bzw. 100 sind (wie die Angaben am Kessel im Inventar)
function kesselTitelHtml(spiel, texte, kessel, zustand, fuellung, fassen) {
  const { text } = texte;
  const daten = kessel?.kessel;
  const teile = [
    kesselName(spiel, texte, kessel),
    text("ui.brauen.portionen_von", { anzahl: zustand.portionen, hoechstens: daten?.portionen ?? zustand.portionen }),
    text("ui.brauen.stueck_von", { menge: fuellung, fassen }),
  ];
  if (daten?.verderben) teile.push(text("ui.kessel_verderben", { punkte: `${daten.verderben > 0 ? "+" : ""}${daten.verderben}` }));
  if (daten?.unschaerfe !== undefined && daten.unschaerfe !== 100) teile.push(text("ui.kessel_streuung", { prozent: daten.unschaerfe }));
  return teile.join(" · ");
}

// Name je Schalter der Mitte, und ob er für die Art des Suds gilt: Gewürz und Schule nicht beim Absud (ohne Kultur),
// Absicht nur dort; Kultur gilt immer, sie wählt die Art
const SCHALTER_NAME = { gewuerz: "ui.brauen.gewuerz", kultur: "ui.brauen.kultur", absicht: "ui.brauen.absicht", schule: "ui.brauen.schule" };
const schalterGilt = (schalter, zustand) => (schalter === "absicht" ? zustand.kultur === null : schalter === "kultur" ? true : zustand.kultur !== null);

// Text des Wertes eines Schalters
function schalterWertText(spiel, texte, schalter, wert) {
  if (schalter === "gewuerz") return texte.text(`gewuerz.${wert}`);
  if (schalter === "kultur") return kulturName(spiel, texte, wert);
  if (schalter === "absicht") return texte.text(`pol.${wert}`);
  return wert ? texte.text(spiel.daten.brauschulen[wert].text) : texte.text("ui.brauen.ohne_schule");
}

// Mitte: vier Blöcke in fester Reihenfolge (Kultur, Absicht, Schule, Gewürz). Jeder Block ist eine Überschrift mit
// ihrem Namen und darunter ein Feld, das nur der offene Schalter mit seiner Auswahl füllt; so bewegt sich
// nichts, und die Auswahl steht direkt unter ihrer Überschrift. Die Höhe jedes Feldes folgt der Zahl der bekannten Wahlen
// dieses Schalters (nicht des offenen), sie ändert sich nur, wenn Ninkasi etwas lernt. Unbekannte Wahlen bleiben ungezeigt.
// Ein Schalter, der nicht gilt, ist ausgegraut und hat keine Auswahl. Darunter, ob nach Rezept oder frei gebraut wird.
function mitteHtml(spiel, texte, zustand, stand) {
  const offen = zustand.schalter ?? "gewuerz";
  const bloecke = SCHALTER.map((schalter) => {
    const gilt = schalterGilt(schalter, zustand);
    const aktuell = wertVon(zustand, schalter);
    const kopf = `<div class="schalter${schalter === offen ? " gewaehlt" : ""}${gilt ? "" : " leise"}"${gilt ? zielAttribut({ schalter }) : ""}>`
      + `<span class="schalter-name">${texte.text(SCHALTER_NAME[schalter])}</span></div>`;
    // Höhe vor dem Zeichnen aus der Zahl der bekannten Wahlen: eine Zeile je Wahl, mindestens eine
    const zeilen = Math.max(1, auswahlVon(spiel, schalter).length);
    let inhalt = "";
    if (schalter === offen && gilt) {
      // offen: die Liste, die gewählte Wahl hervorgehoben; sonst bleibt nur der gewählte Wert stehen
      const liste = auswahlVon(spiel, schalter).map((wert) => `<li${wert === aktuell ? ' class="gewaehlt"' : ""}${zielAttribut({ schalter, wert })}>${schalterWertText(spiel, texte, schalter, wert)}</li>`);
      inhalt = `<ul class="schalter-werte">${liste.join("")}</ul>`;
    } else if (gilt) {
      inhalt = `<div class="schalter-wert gewaehlt">${schalterWertText(spiel, texte, schalter, aktuell)}</div>`;
    }
    return `${kopf}<div class="schalter-auswahl" style="height: ${zeilen * 1.5}em">${inhalt}</div>`;
  });
  return `${bloecke.join("")}<p class="brau-stand">${stand}</p>`;
}

fensterinhaltAnmelden("brauen", ({ spiel, texte }, zustand) => {
  const { text } = texte;
  const ninkasi = gesteuerteEntitaet(spiel.zustand);
  const kessel = kesselBei(spiel, ninkasi, zustand.kessel);
  const fassen = zustand.portionen * (kessel ? stueckeJePortionIm(spiel.daten, kessel.kessel) : spiel.daten.regeln.brauen.stueckeJePortion);
  const fuellung = zutatenIm(spiel, ninkasi).reduce((summe, zutat) => summe + (zustand.mengen[zutat.id] ?? 0), 0);
  const vorbereitet = sudVorbereiten(spiel, ninkasi, braubefehl(spiel, zustand));
  const rezept = vorbereitet.rezept ? spiel.zustand.rezepte[vorbereitet.rezept] : null;
  const stand = rezept ? `<span class="gut">${text("ui.brauen.nach_rezept", { rezept: rezeptName(spiel, texte, vorbereitet.rezept, rezept) })}</span>` : text("ui.brauen.frei");
  const details = zustand.kultur === null ? absudHtml(spiel, texte, vorbereitet) : vorschauHtml(spiel, texte, ninkasi, vorbereitet);
  return {
    titel: text("ui.brauen"),
    titelZusatz: kesselTitelHtml(spiel, texte, kessel, zustand, fuellung, fassen),
    liste: listeHtml(spiel, texte, ninkasi, zustand),
    mitte: mitteHtml(spiel, texte, zustand, stand),
    details,
    fest: true,
    knoepfe: [
      { taste: { code: "Enter" }, text: text("ui.knopf.brauen") },
      { taste: { code: "NumpadAdd", zeichen: "+" }, text: text("ui.brauen.mehr") },
      { taste: { code: "NumpadSubtract", zeichen: "-" }, text: text("ui.brauen.weniger") },
      { taste: { code: "Digit1" }, text: text("ui.brauen.kultur") },
      { taste: { code: "Digit2" }, text: text("ui.brauen.absicht") },
      { taste: { code: "Digit3" }, text: text("ui.brauen.schule") },
      { taste: { code: "Digit4" }, text: text("ui.brauen.gewuerz") },
      { taste: { code: "Backspace" }, text: text("ui.knopf.leeren") },
    ],
  };
});

