// Inhalte der Fenster Charakter (Skillfenster, eingabe/charakter.js) und Charaktererstellung (eingabe/erstellung.js),
// angemeldet bei anzeige/fenster.js. Liest den Zustand nur; Zeilen aus eingabe/charakter.js (fensterzeilen), Zahlen aus
// systeme/skills.js (lernvorschau).
// Kosten erscheinen in EP ("noch 120 EP bis Stufe 3"), nie als Formel (docs/Charakter.md, Kosten).

import { spielerin } from "../kern/zustand.js";
import { lernvorschau, ermoeglicht, skillVon, eigenschaftGrundwert, eigenschaftWirksam, HOECHSTE_STUFE } from "../systeme/skills.js";
import { fensterzeilen, zielstufe } from "../eingabe/charakter.js";
import { namenDerEigenschaften, namenDerEigenheiten, restpunkte, erstellungHilfewerte } from "../eingabe/erstellung.js";
import { fensterinhaltAnmelden, stufenpunkte, zielAttribut } from "./fenster.js";

function textOder(texte, schluessel, ersatz) {
  return texte.hatSchluessel(schluessel) ? texte.text(schluessel) : ersatz;
}

const skillName = (spiel, texte, name) => {
  const definition = skillVon(spiel, name);
  return definition ? texte.text(definition.text) : name;
};

// Bedingungen eines Modifikators, soweit sie einen Text haben (ui.bedingung.<name>), z.B. " (unter 25 % der Höchst-LP)";
// Wert, Zustand, Tag und letzte Aktion (ui.letzteAktion.<aktion>) stehen darin mit ihrem Text statt ihrem Namen
function bedingungenText(texte, wenn = []) {
  const mitTexten = (parameter) => ({
    ...parameter,
    wert: textOder(texte, `ui.wert.${parameter.wert}`, parameter.wert),
    zustand: textOder(texte, `zustand.${parameter.zustand}`, parameter.zustand),
    aktion: textOder(texte, `ui.letzteAktion.${parameter.aktion}`, parameter.aktion),
    tag: textOder(texte, `tag.${parameter.tag}`, parameter.tag),
  });
  return wenn.filter(({ bedingung }) => texte.hatSchluessel(`ui.bedingung.${bedingung}`))
    .map(({ bedingung, ...parameter }) => ` (${texte.text(`ui.bedingung.${bedingung}`, mitTexten(parameter))})`).join("");
}

// Ein Modifikator je Stufe als Text: "Höchst-LP: +5 % je Stufe (jetzt +10 %)"
function jeStufeText(texte, modifikator, stufe) {
  const einheit = modifikator.art === "prozent" ? " %" : "";
  const zeichen = (betrag) => (betrag >= 0 ? `+${betrag}` : `${betrag}`);
  const ziel = textOder(texte, `ui.wert.${modifikator.ziel}`, modifikator.ziel);
  const tag = modifikator.tag ? ` (${textOder(texte, `tag.${modifikator.tag}`, modifikator.tag)})` : "";
  const jetzt = stufe > 0 ? ` <span class="leise">${texte.text("ui.skill_jetzt", { wert: `${zeichen(modifikator.betrag * stufe)}${einheit}` })}</span>` : "";
  return `${ziel}${tag}${bedingungenText(texte, modifikator.wenn)}: ${texte.text("ui.skill_je_stufe", { wert: `${zeichen(modifikator.betrag)}${einheit}` })}${jetzt}`;
}

// Auslöser mit Chance je Stufe, einmal je Effekt (Nachsetzen hängt an Treffer und Fehlschlag mit derselben Chance)
function ausloeserJeStufeTexte(texte, definition, stufe) {
  const gesehen = new Set();
  return (definition.ausloeserJeStufe || []).filter(({ effekt }) => !gesehen.has(effekt) && gesehen.add(effekt)).map(({ effekt, chance }) => {
    const wirkung = textOder(texte, `ui.ausloeser.${effekt}`, effekt);
    const jetzt = stufe > 0 ? ` <span class="leise">${texte.text("ui.skill_jetzt", { wert: `${Math.min(100, chance * stufe)} %` })}</span>` : "";
    return `${texte.text("ui.skill_chance", { wirkung })}: ${texte.text("ui.skill_je_stufe", { wert: `+${chance} %` })}${jetzt}`;
  });
}

// Was Enter (und Umschalt+Enter) täte; Umschalt+Enter nur, wenn es weiter als eine Stufe reicht
function vorschauText(spiel, texte, ninkasi, eintrag) {
  const { text } = texte;
  if (eintrag.gesperrt) return `<li class="schlimm">${textOder(texte, `log.abgelehnt.${eintrag.gesperrt}`, eintrag.gesperrt)}</li>`;
  const zeile = (schluessel, stufe) => {
    const vorschau = lernvorschau(spiel, ninkasi, eintrag.name, stufe);
    if (!vorschau.ok) return `<li class="leise">${text(schluessel)}: ${textOder(texte, `log.abgelehnt.${vorschau.grund}`, vorschau.grund)}</li>`;
    return `<li>${text(schluessel)}: ${text("ui.skill_vorschau", { ep: vorschau.ep, stufe: vorschau.stufe, frei: vorschau.epGuthabenDanach })}</li>`;
  };
  const naechste = zielstufe(spiel, ninkasi, eintrag, false);
  const hoechste = zielstufe(spiel, ninkasi, eintrag, true);
  return zeile("ui.skill_enter", naechste) + (hoechste > naechste ? zeile("ui.skill_umschalt_enter", hoechste) : "");
}

function skillDetails(spiel, texte, ninkasi, eintrag) {
  const { text } = texte;
  const { definition, stufe } = eintrag;
  const eigenschaft = (name) => text(spiel.daten.eigenschaften[name].text);
  const zeilen = [];
  zeilen.push(`<li>${text(`ui.tier.${eintrag.tier}`)} · ${text("ui.skill_stufe", { stufe, hoechste: HOECHSTE_STUFE })} ${stufenpunkte(stufe)}</li>`);
  if (stufe < HOECHSTE_STUFE) {
    zeilen.push(`<li>${text("ui.skill_bis_stufe", { ep: eintrag.epBisNaechste, stufe: stufe + 1 })}</li>`);
    if (stufe + 1 < HOECHSTE_STUFE) zeilen.push(`<li class="leise">${text("ui.skill_bis_stufe", { ep: eintrag.epBisHoechste, stufe: HOECHSTE_STUFE })}</li>`);
  } else {
    zeilen.push(`<li class="gut">${text("ui.skill_vollendet")}</li>`);
  }
  zeilen.push(`<li>${text("ui.lerntempo", { prozent: eintrag.lerntempo, primaer: eigenschaft(definition.primaer), sekundaer: eigenschaft(definition.sekundaer) })}</li>`);
  const wirkung = (definition.techniken || []).map((faehigkeit) => `<li${stufe > 0 ? "" : ' class="leise"'}>${text("ui.skill_technik", { faehigkeit: text(spiel.daten.faehigkeiten[faehigkeit].text) })}</li>`);
  for (const modifikator of definition.jeStufe || []) wirkung.push(`<li>${jeStufeText(texte, modifikator, stufe)}</li>`);
  for (const zeile of ausloeserJeStufeTexte(texte, definition, stufe)) wirkung.push(`<li>${zeile}</li>`);
  for (const ab of Object.keys(definition.abStufe || {}).sort((links, rechts) => links - rechts)) {
    wirkung.push(`<li${stufe >= Number(ab) ? "" : ' class="leise"'}>${text("ui.skill_ab_stufe", { stufe: ab })}</li>`);
  }
  const voraussetzungen = eintrag.voraussetzungen.map(({ skill, stufe: noetig, erfuellt }) =>
    `<li class="${erfuellt ? "gut" : "schlimm"}">${erfuellt ? "✓" : "✗"} ${skillName(spiel, texte, skill)} ${noetig}</li>`);
  const folgende = ermoeglicht(spiel, eintrag.name)
    .filter((name) => !skillVon(spiel, name).freischaltung || (ninkasi.freigeschaltet || []).includes(name))
    .map((name) => `<li>${skillName(spiel, texte, name)}</li>`);
  const abschnitt = (schluessel, liste) => (liste.length ? `<h3>${text(schluessel)}</h3><ul>${liste.join("")}</ul>` : "");
  return `<h2>${text(definition.text)}</h2><ul>${zeilen.join("")}</ul>
    ${abschnitt("ui.skill_wirkung", wirkung)}
    ${abschnitt("ui.skill_voraussetzungen", voraussetzungen)}
    ${abschnitt("ui.skill_ermoeglicht", folgende)}
    <h3>${text("ui.skill_verteilen")}</h3><ul>${vorschauText(spiel, texte, ninkasi, eintrag)}</ul>`;
}

fensterinhaltAnmelden("charakter", ({ spiel, texte, einstellungen = {} }, zustand) => {
  const { text } = texte;
  const ninkasi = spielerin(spiel.zustand);
  const eigenschaften = Object.entries(spiel.daten.eigenschaften).map(([name, eigenschaft]) => {
    const grundwert = eigenschaftGrundwert(ninkasi, name);
    const wirksam = eigenschaftWirksam(spiel, ninkasi, name);
    const abweichung = wirksam !== grundwert ? ` <span class="${wirksam > grundwert ? "gut" : "schlimm"}">(${wirksam})</span>` : "";
    return `<li>${text(eigenschaft.text)} <span class="wert-zahl">${grundwert}${abweichung}</span></li>`;
  });
  const { gliederung, zeilen: skillzeilen, stelle: gewaehlteStelle } = fensterzeilen(spiel, zustand, einstellungen);
  const zeileHtml = (zeile) => {
    const gewaehlt = zeile === skillzeilen[gewaehlteStelle];
    if (zeile.art === "set") {
      const verborgen = zeile.verborgen ? ` · ${text("ui.skills_verborgen", { anzahl: zeile.verborgen })}` : "";
      return `<li class="set${gewaehlt ? " gewaehlt" : ""}"${zielAttribut({ zeile: zeile.schluessel })}>${zeile.offen ? "▾" : "▸"} ${textOder(texte, `skillset.${zeile.set}`, zeile.set)} <span class="leise">${text("ui.skills_gelernt", { gelernt: zeile.gelernt, anzahl: zeile.anzahl })}${verborgen}</span></li>`;
    }
    const { eintrag } = zeile;
    const klassen = [eintrag.gesperrt && eintrag.gesperrt !== "hoechststufe" ? "gesperrt" : "", gewaehlt ? "gewaehlt" : ""].filter(Boolean).join(" ");
    const rest = eintrag.stufe >= HOECHSTE_STUFE ? "" : eintrag.gesperrt ? "" : ` <span class="leise">${text("ui.skill_ep_kurz", { ep: eintrag.epBisNaechste })}</span>`;
    return `<li${klassen ? ` class="${klassen}"` : ""}${zielAttribut({ zeile: zeile.schluessel })}>${text(eintrag.definition.text)} ${stufenpunkte(eintrag.stufe)}${rest}</li>`;
  };
  // Gruppen als Überschriften, auch ohne Sets; die letzte ohne Namen (Sets ohne Gruppe) ohne Überschrift
  const zeilen = gliederung.flatMap((gruppe) => [
    ...(gruppe.text ? [`<li class="skillgruppe">${text(gruppe.text)}</li>`] : []),
    ...gruppe.zeilen.map(zeileHtml),
  ]);
  const gewaehlt = skillzeilen[gewaehlteStelle];
  const schalterText = (name) => text(einstellungen[name] ? "ui.knopf.verbergen" : "ui.knopf.zeigen");
  return {
    titel: text("ui.charakter"),
    kopf: `<ul class="eigenschaften">${eigenschaften.join("")}</ul>
      <div class="freie-ep">${text("ui.ep")}: <b>${ninkasi.epGuthaben ?? 0}</b></div>`,
    liste: `<ul class="skills">${zeilen.length ? zeilen.join("") : `<li class="leise">${text("ui.skills_keine")}</li>`}</ul>`,
    fest: true,
    details: gewaehlt?.art === "skill" ? skillDetails(spiel, texte, ninkasi, gewaehlt.eintrag) : "",
    knoepfe: [
      { taste: { code: "Enter" }, text: text("ui.knopf.naechste_stufe") },
      { taste: { code: "Enter", umschalt: true }, text: text("ui.knopf.hoechste_stufe") },
      { taste: { code: "KeyG", zeichen: "g" }, text: text("ui.knopf.gesperrte_skills", { wie: schalterText("gesperrteSkillsZeigen") }) },
      { taste: { code: "KeyV", zeichen: "v" }, text: text("ui.knopf.vollendete_skills", { wie: schalterText("vollendeteSkillsZeigen") }) },
    ],
  };
});

fensterinhaltAnmelden("erstellung", ({ daten, texte }, zustand) => {
  const { text } = texte;
  const { eigenschaftStart, eigenschaftHoechstens } = daten.regeln.lernen;
  const zeilen = namenDerEigenschaften(daten).map((name, stelle) => {
    const wert = zustand.eigenschaften[name];
    const anteil = Math.round(((wert - eigenschaftStart) / (eigenschaftHoechstens - eigenschaftStart)) * 100);
    return `<li${stelle === zustand.gewaehlt ? ' class="gewaehlt"' : ""}${zielAttribut({ stelle })}>
      <span class="name">${text(daten.eigenschaften[name].text)}</span>
      <span class="balken klein"><span class="fuellung" style="width:${anteil}%"></span></span>
      <span class="wert-zahl"><button class="schritt" tabindex="-1"${zielAttribut({ stelle, aendern: -1 })}>−</button> ${wert} <button class="schritt" tabindex="-1"${zielAttribut({ stelle, aendern: 1 })}>+</button></span></li>`;
  });
  // Eigenheiten (Makel und Vorzüge) unter den Eigenschaften, die Stellen zählen weiter (eingabe/erstellung.js); gewählt
  // mit Haken, die Punkte mit Vorzeichen
  const anzahlEigenschaften = zeilen.length;
  const eigenheitzeilen = namenDerEigenheiten(daten).map((name, nummer) => {
    const stelle = anzahlEigenschaften + nummer;
    const eigenheit = daten.eigenheiten[name];
    const an = zustand.eigenheiten.includes(name);
    return `<li class="eigenheit${stelle === zustand.gewaehlt ? " gewaehlt" : ""}"${zielAttribut({ stelle })}>
      <span class="name">${an ? "☑" : "☐"} ${text(eigenheit.text)}</span>
      <span class="leise">${text(eigenheit.beschreibung)}</span>
      <span class="wert-zahl">${text("ui.eigenheit_punkte", { punkte: eigenheit.punkte > 0 ? `+${eigenheit.punkte}` : `−${-eigenheit.punkte}` })}</span></li>`;
  });
  const eigenheitenliste = eigenheitzeilen.length ? `<div class="leise">${text("ui.eigenheiten")}</div><ul class="erstellung">${eigenheitzeilen.join("")}</ul>` : "";
  const rest = restpunkte(daten, zustand.eigenschaften, zustand.eigenheiten);
  return {
    titel: text("ui.erstellung"),
    kopf: `<div class="freie-ep">${text("ui.restpunkte")}: <b class="${rest === 0 ? "gut" : "schlimm"}">${rest}</b></div>`,
    liste: `<ul class="erstellung">${zeilen.join("")}</ul>${eigenheitenliste}`,
    hilfewerte: erstellungHilfewerte(daten),
    ohneSchliessen: true,
    knoepfe: [{ taste: { code: "KeyA", zeichen: "a" }, text: text("ui.knopf.vorgabe") }, { taste: { code: "Enter" }, text: text("ui.knopf.start") }],
  };
});
