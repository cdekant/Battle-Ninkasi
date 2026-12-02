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
// Meldungen: durst_steigt { wer, stufe } beim Erreichen einer Stufe, durst_geloescht { wer }, wenn ein Getränk einen
// Durst ab der ersten Stufe löscht.

import { anmelden } from "../kern/register.js";
import { alleEntitaeten } from "../kern/zustand.js";
import { hatWert } from "../kern/werte.js";
import { wertAendern } from "../kern/effekte.js";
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

// Je Welttick wächst der Durst um eins, solange das Wesen nüchtern ist; beim Erreichen einer Stufe eine Meldung
anmelden("welttick", "durst", (spiel) => {
  for (const entitaet of alleEntitaeten(spiel.zustand)) {
    if (!entitaet.stoffwechsel?.durst || !hatWert(entitaet, "durst") || entitaet.position === undefined) continue;
    if (rauschstufe(entitaet) !== "nuechtern") continue;
    wertAendern(spiel, entitaet, "durst", 1);
    const stufe = entitaet.stoffwechsel.durst.stufen.find((eintrag) => eintrag.ab === entitaet.werte.durst.aktuell);
    if (stufe) melden(spiel, "durst_steigt", { wer: bezugAuf(entitaet), stufe: stufe.name });
  }
});

// Steigt der Pegel, ist der Durst gelöscht
anmelden("haken", "nach_wertaenderung", (spiel, { entitaet, wertName, vorher, nachher }) => {
  if (wertName !== "pegel" || nachher <= vorher || !entitaet.stoffwechsel?.durst || !hatWert(entitaet, "durst")) return;
  if (entitaet.werte.durst.aktuell === 0) return;
  const warDurstig = durststufe(entitaet) !== null;
  wertAendern(spiel, entitaet, "durst", -entitaet.werte.durst.aktuell);
  if (warDurstig) melden(spiel, "durst_geloescht", { wer: bezugAuf(entitaet) });
});

// Modifikatoren der erreichten Stufe, Quelle "durst"
anmelden("modifikatorquellen", "durst", (spiel, entitaet) => {
  const stufe = durststufe(entitaet);
  return stufe?.modifikatoren?.length ? stufe.modifikatoren.map((modifikator) => ({ ...modifikator, quelle: "durst" })) : [];
});
