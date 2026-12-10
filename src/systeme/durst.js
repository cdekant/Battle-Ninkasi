// Durst (siehe docs/Wesen.md, Durst; Spieldesign in docs/Stoffwechsel.md, Durst): bleibt Ninkasi zu lange nüchtern,
// dürstet sie; der Druck gegen endloses Rasten, ein mildes Zeitmanagement wie die Nahrung in Brogue.
// Wert "durst" ohne Höchstwert (daten/ninkasi.js) zählt die Weltticks, die das Wesen nüchtern ist (Rauschstufe
// "nuechtern", systeme/stoffwechsel.js rauschstufe); jedes Steigen des Pegels löscht ihn ganz, heute heben nur Getränke
// den Pegel, so löscht das erste alkoholhaltige Getränk den Durst und Wasser nicht.
// Komponente in den Daten:
//   stoffwechsel.durst: {
//     stufen: [{ name, ab, modifikatoren }],  // aufsteigend nach ab (Weltticks nüchtern); darunter keine Stufe;
//   }                                         // Texte durst.<name>; die Modifikatoren der erreichten Stufe gelten
//                                             // mit der Quelle "durst" (Aufschlag auf kosten.alle, Abzug auf die
//                                             // Regeneration); der Durst tötet nie
// Modifikatorziele (Set Durststrecke, docs/Skills.md): "wachstum.durst" auf das Wachsen in Hundertsteln je Welttick
//   (Basis 100), "strafen.durst" auf die Stärke der Stufenmodifikatoren in Prozent (Basis 100, mindestens 0, skaliert
//   mit modifikatorSkaliert); die Quelle fragt es ohne sich selbst ab (umstaende.ohneQuelle)
// Meldungen: durst_steigt { wer, stufe } beim Erreichen einer Stufe, durst_geloescht { wer }, wenn ein Getränk einen
// Durst ab der ersten Stufe löscht.

import { anmelden } from "../kern/register.js";
import { alleEntitaeten } from "../kern/zustand.js";
import { hatWert, modifiziert, modifikatorSkaliert } from "../kern/werte.js";
import { wertAendern, wertAendernInHundertsteln } from "../kern/effekte.js";
import { melden, bezugAuf } from "../kern/ereignisse.js";
import { rauschstufe } from "./stoffwechsel.js";

// Die erreichte Stufe des Dursts { name, ab, modifikatoren } oder null
export function durststufe(entitaet) {
  const stufen = entitaet.stoffwechsel?.durst?.stufen;
  if (!stufen || !hatWert(entitaet, "durst")) return null;
  let erreicht = null;
  for (const stufe of stufen) if (entitaet.werte.durst.aktuell >= stufe.ab) erreicht = stufe;
  return erreicht;
}

// Je Welttick wächst der Durst um eins (mit Modifikatoren auf "wachstum.durst" in Hundertsteln), solange das Wesen
// nüchtern ist; beim Erreichen einer Stufe eine Meldung, auch wenn der Wert sie überspringt (dann die höchste)
anmelden("welttick", "durst", (spiel) => {
  for (const entitaet of alleEntitaeten(spiel.zustand)) {
    if (!entitaet.stoffwechsel?.durst || !hatWert(entitaet, "durst") || entitaet.position === undefined) continue;
    if (rauschstufe(entitaet) !== "nuechtern") continue;
    const vorher = entitaet.werte.durst.aktuell;
    const wachstumHundertstel = Math.max(0, modifiziert(spiel, entitaet, "wachstum.durst", 100));
    wertAendernInHundertsteln(spiel, entitaet, "durst", wachstumHundertstel);
    const nachher = entitaet.werte.durst.aktuell;
    const erreicht = entitaet.stoffwechsel.durst.stufen.filter((eintrag) => eintrag.ab > vorher && eintrag.ab <= nachher).at(-1);
    if (erreicht) melden(spiel, "durst_steigt", { wer: bezugAuf(entitaet), stufe: erreicht.name });
  }
});

// Stärke der Strafen des Dursts in Prozent (Basis 100, Modifikatoren auf "strafen.durst" aus allen anderen Quellen)
export function durststrafeProzent(spiel, entitaet) {
  return Math.max(0, modifiziert(spiel, entitaet, "strafen.durst", 100, { ohneQuelle: "durst" }));
}

// Steigt der Pegel, ist der Durst gelöscht
anmelden("haken", "nach_wertaenderung", (spiel, { entitaet, wertName, vorher, nachher }) => {
  if (wertName !== "pegel" || nachher <= vorher || !entitaet.stoffwechsel?.durst || !hatWert(entitaet, "durst")) return;
  if (entitaet.werte.durst.aktuell === 0) return;
  const warDurstig = durststufe(entitaet) !== null;
  entitaet.werte.durst.hundertstelRest = 0;
  wertAendern(spiel, entitaet, "durst", -entitaet.werte.durst.aktuell);
  if (warDurstig) melden(spiel, "durst_geloescht", { wer: bezugAuf(entitaet) });
});

// Modifikatoren der erreichten Stufe, Quelle "durst", skaliert mit der Stärke der Strafen
anmelden("modifikatorquellen", "durst", (spiel, entitaet) => {
  const stufe = durststufe(entitaet);
  if (!stufe?.modifikatoren?.length) return [];
  const staerke = durststrafeProzent(spiel, entitaet);
  return stufe.modifikatoren.map((modifikator) => ({ ...modifikatorSkaliert(modifikator, staerke), quelle: "durst" }));
});
