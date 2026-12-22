// Erfahrungspunkte (siehe docs/Wesen.md, Skills und Lernen; Spieldesign in docs/Charakter.md).
// Ninkasi lernt, sobald lernenEinrichten ihr skills, epGuthaben und freigeschaltet gegeben hat (kern/spiel.js neuesSpiel);
//   ohne diese Komponenten (z.B. in Unittests mit eigener Ninkasi) bleibt alles hier still.
// Alle EP sind frei, die Spielerin verteilt sie mit dem Befehl lernen (systeme/skills.js): das Startguthaben
//   regeln.lernen.startEp und, vergeben über epGeben (Meldung "ep_gewonnen" { wer, quelle, ep, was? }, nur in der
//   Spielart normal), die Quellen:
//     tiefe        beim ersten Betreten einer Tiefe (Kurve regeln.lernen.tiefenEp über der Tiefe, je neu erreichter
//                  Tiefe, auch übersprungene; tiefsteTiefe an Ninkasi)
//     wissen       systeme/wissen.js; rezept: systeme/rezepte.js
//     sieg         beim Tod eines Wesens mit ep in den Daten, wenn ihr Ninkasi den Tod zugerechnet wird (Urheberin des
//                  letzten Verlusts, auch über ihre Beschworenen, Schichten und Fallen; siehe docs/Wirkungen.md, Effektsystem)
// Verteilen ohne Wahl (epVerteilen): ein Budget EP fließt nach einer Folge von Vorzügen in Skills, für die Muster der
//   Arena (systeme/arena.js) und später das Übernehmen der Geister früherer Läufe; Vorzüge siehe VORZUEGE.
// Topf je Abstammungslinie: beschwoeren mit abstammung (systeme/beschwoerung.js) gibt dem neuen Wesen die topfId der
//   Quelle; die Quelle eröffnet ihn mit ep x regeln.lernen.topfFaktor (zustand.toepfe: { topfId: rest }). Wer zu einem
//   Topf gehört, bringt höchstens, was noch darin ist.

import { anmelden } from "../kern/register.js";
import { spielerin, istBeherrschtVon } from "../kern/zustand.js";
import { wertAufKurve } from "../kern/kurven.js";
import { melden, bezugAuf } from "../kern/ereignisse.js";
import { eigenschaftenPruefen, epAufSkill, epBisStufe, stufeVon, skillGesperrt, eigenschaftGrundwert, HOECHSTE_STUFE } from "./skills.js";
import { eigenheitenPruefen, eigenheitenPunkte } from "./eigenheiten.js";

const lernregeln = (spiel) => spiel.daten.regeln.lernen;

// Gibt Ninkasi, was sie zum Lernen braucht; eigenschaften (freiwillig) ersetzt die Vorgabe aus den Daten
export function lernenEinrichten(spiel, ninkasi, eigenschaften) {
  const eigenheiten = spiel.optionen?.eigenheiten ?? [];
  const eigenheitenGrund = eigenheitenPruefen(spiel.daten, eigenheiten);
  if (eigenheitenGrund) throw new Error(`Eigenheiten ungültig: ${eigenheitenGrund}`);
  if (eigenschaften !== undefined) {
    // Makel geben Punkte dazu, Vorzüge nehmen welche (systeme/eigenheiten.js)
    const grund = eigenschaftenPruefen(spiel.daten, eigenschaften, eigenheitenPunkte(spiel.daten, eigenheiten));
    if (grund) throw new Error(`Eigenschaften ungültig: ${grund}`);
    ninkasi.eigenschaften = { ...eigenschaften };
  }
  ninkasi.skills = {};
  ninkasi.epGuthaben = lernregeln(spiel).startEp;
  ninkasi.freigeschaltet = [];
  ninkasi.tiefsteTiefe = spiel.zustand.tiefe;
}

// Die lernende Ninkasi oder null
function lernende(spiel) {
  const ninkasi = spielerin(spiel.zustand);
  return ninkasi && ninkasi.epGuthaben !== undefined ? ninkasi : null;
}

// EP aus einer Quelle ("tiefe", "wissen", "rezept", "sieg"), nur im gewöhnlichen Lauf (nicht in Arena und Testkammer);
// was: wofür, für die Meldung (z.B. { typ, text } einer Wesenart); gibt die vergebenen EP zurück
export function epGeben(spiel, quelle, ep, was = null) {
  const ninkasi = lernende(spiel);
  if (!ninkasi || !(ep > 0) || (spiel.optionen?.spielart ?? "normal") !== "normal") return 0;
  ninkasi.epGuthaben += ep;
  melden(spiel, "ep_gewonnen", { wer: bezugAuf(ninkasi), quelle, ep, was });
  return ep;
}

// Vorzüge beim Verteilen ohne Wahl: je Vorzug die Namen der Skills, unter denen gewählt wird (Reihenfolge der Daten)
//   { sets: [set] }             die Skills dieser Sets
//   { vorzug: "eigenschaften" } die Skills, deren primäre Eigenschaft eine der beiden höchsten des Wesens ist
//                               (bei Gleichstand die frühere in daten/eigenschaften.js)
//   { vorzug: "guenstigste" }   alle Skills
//   { ohne: [set] }             wählt nichts, nimmt die Skills dieser Sets für alle folgenden Vorzüge aus der Wahl
//                               (z.B. Leber für Builds, die von Psi leben)
export const VORZUEGE = ["eigenschaften", "guenstigste"];

function kandidatenDes(spiel, wesen, vorzug) {
  const skills = Object.entries(spiel.daten.skills || {});
  if (vorzug.sets) return skills.filter(([, definition]) => vorzug.sets.includes(definition.set)).map(([name]) => name);
  if (vorzug.vorzug === "eigenschaften") {
    const hoechste = Object.keys(spiel.daten.eigenschaften || {})
      .map((name, stelle) => ({ name, stelle, wert: eigenschaftGrundwert(wesen, name) }))
      .sort((links, rechts) => rechts.wert - links.wert || links.stelle - rechts.stelle)
      .slice(0, 2).map(({ name }) => name);
    return skills.filter(([, definition]) => hoechste.includes(definition.primaer)).map(([name]) => name);
  }
  return skills.map(([name]) => name);
}

// Verteilt ep ohne Wahl der Spielerin nach einer Folge von Vorzügen; jeder Vorzug wird ausgeschöpft, bevor der nächste
// dran ist. Innerhalb eines Vorzugs bekommt der lernbare Skill mit den wenigsten EP bis zu seiner nächsten Stufe genau
// diese EP (bei Gleichstand der frühere in den Daten); reicht das Budget dafür nicht mehr, nimmt er den Rest als Teil
// der Stufe. Ohne Zufall, gleiche Eingaben geben gleiche Stufen. Gibt die EP zurück, die kein Skill aufnimmt.
export function epVerteilen(spiel, wesen, ep, vorzuege) {
  let rest = ep;
  const ausgeschlosseneSets = new Set();
  for (const vorzug of vorzuege) {
    if (vorzug.ohne) { for (const set of vorzug.ohne) ausgeschlosseneSets.add(set); continue; }
    const kandidaten = kandidatenDes(spiel, wesen, vorzug).filter((name) => !ausgeschlosseneSets.has(spiel.daten.skills[name].set));
    while (rest > 0) {
      let gewaehlt = null, kosten = Infinity;
      for (const name of kandidaten) {
        if (skillGesperrt(spiel, wesen, name)) continue;
        const bisNaechste = epBisStufe(spiel, wesen, name, Math.min(stufeVon(spiel, wesen, name) + 1, HOECHSTE_STUFE));
        if (bisNaechste > 0 && bisNaechste < kosten) { gewaehlt = name; kosten = bisNaechste; }
      }
      if (gewaehlt === null) break;
      const gegeben = Math.min(kosten, rest);
      const uebrig = epAufSkill(spiel, wesen, gewaehlt, gegeben);
      if (uebrig === gegeben) break;
      rest -= gegeben - uebrig;
    }
  }
  return rest;
}

// Tiefen-EP: je neu erreichter Tiefe einmal, auch für übersprungene (ein Sturz über zwei Ebenen bringt beide)
anmelden("haken", "ebene_betreten", (spiel, kontext) => {
  const ninkasi = lernende(spiel);
  if (!ninkasi || kontext.tiefe <= (ninkasi.tiefsteTiefe ?? kontext.tiefe)) return;
  for (let tiefe = ninkasi.tiefsteTiefe + 1; tiefe <= kontext.tiefe; tiefe++) epGeben(spiel, "tiefe", wertAufKurve(lernregeln(spiel).tiefenEp, tiefe), { tiefe });
  ninkasi.tiefsteTiefe = kontext.tiefe;
});

// Topf der Abstammungslinie eines Wesens; eröffnet ihn, wenn es noch keinen hat
export function topfVon(spiel, wesen) {
  if (wesen.topfId != null) return wesen.topfId;
  const zustand = spiel.zustand;
  if (!zustand.toepfe) zustand.toepfe = {};
  zustand.toepfe[wesen.id] = (wesen.ep ?? 0) * lernregeln(spiel).topfFaktor;
  wesen.topfId = wesen.id;
  return wesen.id;
}

// EP, die ein Wesen jetzt bringt, und Abbuchung aus seinem Topf
function epDesOpfers(spiel, opfer) {
  const ep = opfer.ep ?? 0;
  if (opfer.topfId == null) return ep;
  const toepfe = spiel.zustand.toepfe || {};
  const gebracht = Math.min(ep, toepfe[opfer.topfId] ?? 0);
  toepfe[opfer.topfId] = (toepfe[opfer.topfId] ?? 0) - gebracht;
  return gebracht;
}

// Sieg: die EP des Wesens werden frei, wenn der Tod Ninkasi zugerechnet wird oder einem Wesen, das sie gerade beherrscht
anmelden("haken", "nach_tod", (spiel, kontext) => {
  const ninkasi = lernende(spiel);
  const opfer = spiel.zustand.entitaeten[kontext.zielId];
  if (!ninkasi || !opfer || opfer === ninkasi || !(opfer.ep > 0)) return;
  if (kontext.urheberId !== ninkasi.id && !istBeherrschtVon(spiel.zustand.entitaeten[kontext.urheberId], ninkasi.id)) return;
  epGeben(spiel, "sieg", epDesOpfers(spiel, opfer), bezugAuf(opfer));
});
