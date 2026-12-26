// Welche Skills eine Fähigkeit verbessern (siehe docs/Wirkungen.md, Fähigkeiten): reine Lesefunktion für die Anzeige,
// ändert nichts und würfelt nicht. Skills wirken über Tags; ein gemeinsamer Tag allein genügt aber nicht: der Schaden im
// Nahkampf nützt dem Festhalten nichts, Magieabwehr keinem eigenen Zauber. Darum sammelt ansatzpunkteDer, woran an der
// Fähigkeit ein Modifikator ansetzen kann, samt den Tags an dieser Stelle:
//   [{ art, tags }]  art: Verbrauch, Abklingzeit, Reichweite, Risiko (aus der Definition), Trefferwurf, Schaden und
//                    Zustände (aus der Wirkung, durch verschachtelte Effekte und gesetzte Zustände hindurch)
// Ein Skill verbessert die Fähigkeit, wenn einer seiner Modifikatoren (jeStufe, abStufe) oder Auslöser an einem
// Ansatzpunkt mit seinem Tag ansetzt. Bedingungen (wenn) zählen nicht: der Skill kann helfen, wenn auch nicht immer.
// Ein neues Modifikatorziel mit Tag gehört in ART_JE_ZIEL oder NICHT_AN_FAEHIGKEITEN (tests/verbesserung.test.js).

import { holen } from "../kern/register.js";
import { skillVon, stufeVon } from "./skills.js";

// Ansatzpunkt je Modifikatorziel; Ziele mit gleichnamigem Ansatzpunkt (abklingzeit, reichweite, ...) auf sich selbst
export const ART_JE_ZIEL = {
  abklingzeit: "abklingzeit", reichweite: "reichweite", radius: "radius", zusatzziele: "zusatzziele", durchDieWand: "durchDieWand", ohneSicht: "ohneSicht", stossweite: "stoss",
  "verbrauch.mp": "verbrauch.mp", "verbrauch.pp": "verbrauch.pp", mpAusPegel: "verbrauch.mp", ppAusPegel: "verbrauch.pp",
  genauigkeit: "trefferwurf", ausweichen_des_ziels: "trefferwurf", kritchance: "trefferwurf",
  schaden: "schaden", ruestung_des_ziels: "schaden",
  kritfaktor: "kritschaden", ruestung_bei_krit: "kritschaden", widerstand_bei_krit: "kritschaden",
  zustandskraft: "zustandskraft", zustandsdauer_wirken: "zustand", zustandsdauer_bei_krit: "kritzustand",
  zustandsdauer_gesetzt: "zustandstags", zweiterStapel: "zustandstags", hoechststapel: "zustandstags", zustandssprung: "zustandstags", ansteckung: "zustandstags",
  vermaechtnis: "zustandstags",
  "dauer.zustand": "eigenerZustand", fremdeAugen: "fremdeAugen", abschiedsschlag: "abschiedsschlag", abschiedskrit: "abschiedsschlag", ohnmacht: "ohnmacht", sammlungsstaerke: "sammlungsstaerke",
};

// Ziele mit Tag, die keiner eigenen Fähigkeit nützen: Abwehr und was nur an Angriffen mit Waffe oder Faust hängt
export const NICHT_AN_FAEHIGKEITEN = ["widerstand", "mpAusWiderstand", "ppAusWiderstand", "lautloserTod", "hinterhalt"];

// Ziele, die auch ohne Tag an der Fähigkeit ansetzen, weil nur sie danach fragt
const OHNE_TAG = ["sammlungsstaerke", "fremdeAugen", "abschiedsschlag", "abschiedskrit"];

// Ansatzpunkt je Ereignis eines Auslösers mit rolle "quelle"
const ART_JE_EREIGNIS = {
  nach_treffer: "trefferwurf", verfehlt: "trefferwurf", nach_schaden: "schaden",
  faehigkeit_gewirkt: "faehigkeit", faehigkeit_vollendet: "faehigkeit",
};

// risiko.<ausgang>, risikoverschiebung.<ausgang>, risikostaerke.<ausgang>, ... setzen alle am Ausgang an
export function artDesZiels(ziel) {
  const risiko = /^risiko\w*\.(.+)$/.exec(ziel);
  return risiko ? `risiko.${risiko[1]}` : ART_JE_ZIEL[ziel] ?? null;
}

const vereinigt = (tags, weitere = []) => [...new Set([...tags, ...weitere])];

// Ob die Kraft an einem Zustand etwas skaliert: nicht, wenn er außer Namen, Tags, Dauer und Höchstzahl nichts mitbringt
// (Fremde Augen, Gedankenband)
const OHNE_KRAFT = ["text", "adjektiv", "tags", "dauer", "hoechstensJeQuelle"];
const hatKraft = (definition) => Object.keys(definition ?? {}).some((feld) => !OHNE_KRAFT.includes(feld));

// Ein Zustand der Wirkung: seine Dauer und Stapel (mit seinen Tags), sein Schaden je Tick, sein Nachfolger
function zustandErfassen(spiel, name, lauf) {
  const definition = spiel.daten.zustaende?.[name];
  if (!definition) return;
  const tags = definition.tags || [];
  lauf.punkte.push({ art: "zustandstags", tags });
  if (definition.hoechstensJeQuelle) lauf.punkte.push({ art: definition.hoechstensJeQuelle, tags });
  if (lauf.aufSich) {
    lauf.punkte.push({ art: "eigenerZustand", tags });
    lauf.eigeneZustaende.push(name);
  }
  const imZustand = { ...lauf, tags, kritisch: false };
  effektErfassen(spiel, definition.jeTick, imZustand);
  effektErfassen(spiel, definition.beiStapel?.effekt, imZustand);
  // was ein Auslöser des Zustands bewirkt (Schreckensglanz); der gibt keine Tags mit, es gelten die des Effekts
  for (const ausloeser of definition.ausloeser || []) effektErfassen(spiel, ausloeser.effekt, { ...lauf, tags: [], kritisch: false, aufSich: (ausloeser.ziel ?? "selbst") === "selbst" });
  if (definition.entlaedtZu && !lauf.besucht.has(`zustand ${name}`)) {
    lauf.besucht.add(`zustand ${name}`);
    zustandErfassen(spiel, definition.entlaedtZu, lauf);
  }
}

function schrittErfassen(spiel, schritt, lauf) {
  const { punkte, tags, kritisch } = lauf;
  const schaden = (schadenstags) => {
    punkte.push({ art: "schaden", tags: schadenstags });
    if (kritisch) punkte.push({ art: "kritschaden", tags: schadenstags });
  };
  switch (schritt.baustein) {
    case "trefferwurf": punkte.push({ art: "trefferwurf", tags }); break;
    case "schaden": schaden(vereinigt(tags, [schritt.art])); break;
    case "stossen": punkte.push({ art: "stoss", tags }); schaden(vereinigt(tags, ["aufprall"])); break;
    // der Angriff mit Waffe oder Faust bringt die Tags der Profile mit, die Fähigkeit ihre eigenen nur mit mitTags
    case "angreifen":
      if (schritt.mitTags) for (const art of ["trefferwurf", "schaden", "kritschaden"]) punkte.push({ art, tags });
      break;
    case "betaeuben": if (schritt.dauerVon) punkte.push({ art: schritt.dauerVon, tags }); break;
    case "meditieren": punkte.push({ art: "sammlungsstaerke", tags }); break;
    // Kraft und Dauer der Beschworenen, was sie selbst tun, gehört ihnen (systeme/beschwoerung.js, systeme/abschied.js)
    case "beschwoeren":
      for (const art of ["zustandskraft", "zustand", "abschiedsschlag"]) punkte.push({ art, tags });
      break;
    case "zustand_setzen":
      punkte.push({ art: "zustand", tags });
      if (hatKraft(spiel.daten.zustaende?.[schritt.zustand])) punkte.push({ art: "zustandskraft", tags });
      if (kritisch) punkte.push({ art: "kritzustand", tags });
  }
  if (["zustand_setzen", "meditieren"].includes(schritt.baustein)) zustandErfassen(spiel, schritt.zustand, lauf);
  // verschachtelte Effekte nach der Beschreibung des Bausteins; was ein Trefferwurf auslöst, kann ein Krit sein
  for (const [parameterName, art] of Object.entries(holen("bausteine", schritt.baustein).parameter || {})) {
    if (typeof art !== "string" || !art.startsWith("effekt")) continue;
    effektErfassen(spiel, schritt[parameterName], { ...lauf, kritisch: kritisch || (schritt.baustein === "trefferwurf" && parameterName === "effekt") });
  }
}

function effektErfassen(spiel, effektName, lauf) {
  const effekt = spiel.daten.effekte?.[effektName];
  if (!effekt || lauf.besucht.has(effektName)) return;
  lauf.besucht.add(effektName);
  const imEffekt = { ...lauf, tags: vereinigt(lauf.tags, effekt.tags) };
  for (const schritt of effekt.schritte || []) schrittErfassen(spiel, schritt, imEffekt);
}

// Woran ein Modifikator an der Fähigkeit ansetzen kann: { punkte: [{ art, tags }], eigeneZustaende: [Namen] }
export function ansatzpunkteDer(spiel, definition) {
  const tags = definition.tags || [];
  const punkte = [{ art: "faehigkeit", tags }];
  const dazu = (art, vorhanden) => { if (vorhanden) punkte.push({ art, tags }); };
  for (const [wertName, menge] of Object.entries(definition.verbrauch || {})) dazu(`verbrauch.${wertName}`, menge > 0);
  dazu("abklingzeit", definition.abklingzeit);
  dazu("reichweite", definition.ziel?.reichweite !== undefined);
  dazu("radius", definition.ziel?.muster?.radius !== undefined);
  dazu("durchDieWand", definition.ziel?.art === "feld");
  dazu("ohneSicht", definition.ziel?.art === "wesen");
  dazu("zusatzziele", ["selbst", "wesen"].includes(definition.ziel?.art) && !definition.ziel.muster);
  for (const tabelle of [definition.risiko, definition.skill?.risiko, definition.anforderung?.risiko]) {
    for (const ausgang of spiel.daten.risiken?.[tabelle] || []) dazu(`risiko.${ausgang.name}`, true);
  }
  const aufrecht = definition.art === "aufrecht";
  const aufSich = aufrecht || (definition.ziel?.art === "selbst" && !definition.ziel.muster);
  const lauf = { punkte, eigeneZustaende: [], tags, aufSich, kritisch: false, besucht: new Set() };
  effektErfassen(spiel, definition.wirkung, lauf);
  if (aufrecht) zustandErfassen(spiel, definition.zustand, lauf);
  return { punkte, eigeneZustaende: lauf.eigeneZustaende };
}

function verbessert({ punkte, eigeneZustaende }, skill) {
  const setztAn = (art, tag) => punkte.some((punkt) => punkt.art === art && punkt.tags.includes(tag));
  const abStufe = Object.values(skill.abStufe || {});
  const modifikatoren = [...(skill.jeStufe || []), ...abStufe.flatMap((eintrag) => eintrag.modifikatoren || [])];
  const ausloeser = [...(skill.ausloeserJeStufe || []), ...abStufe.flatMap((eintrag) => eintrag.ausloeser || [])];
  return modifikatoren.some(({ ziel, tag, wenn }) => {
    if (tag !== undefined) return setztAn(artDesZiels(ziel), tag);
    if (OHNE_TAG.includes(ziel)) return punkte.some(({ art }) => art === artDesZiels(ziel));
    // ohne Tag, aber nur in dem Zustand, in den die Fähigkeit versetzt (Sprint, Lehrling)
    return (wenn || []).some(({ bedingung, zustand }) => bedingung === "hat_zustand" && eigeneZustaende.includes(zustand));
  }) || ausloeser.some(({ bei, rolle, tag, nurKritisch }) => rolle === "quelle" && setztAn(ART_JE_EREIGNIS[bei], tag)
    && (!nurKritisch || punkte.some(({ art }) => art === "trefferwurf")));
}

// Die Skills, die eine Fähigkeit verbessern, in der Reihenfolge der Daten: [{ name, stufe }]; stufe 0 heißt noch nicht
// gelernt; Skills mit freischaltung erst, wenn das Wesen sie kennt (wie skillUebersicht)
export function verbesserndeSkills(spiel, wesen, definition) {
  const ansatzpunkte = ansatzpunkteDer(spiel, definition);
  return Object.keys(spiel.daten.skills || {})
    .filter((name) => !skillVon(spiel, name).freischaltung || (wesen.freigeschaltet || []).includes(name))
    .filter((name) => verbessert(ansatzpunkte, skillVon(spiel, name)))
    .map((name) => ({ name, stufe: stufeVon(spiel, wesen, name) }));
}
