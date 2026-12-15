// Reaktion (siehe docs/Wesen.md, Kampfwerte, Rettungswurf): ein eigener Wurf, mit dem ein Wesen einer Überraschung
// entgeht, bevor sie wirkt; Spieldesign in docs/Skills.md, Reaktion.
//   Kampfwert reaktion (Vorgabe 0), abgefragt mit dem Anlass als Tag ("falle" oder "ueberraschung"); gewürfelt wird
//     reaktion / (reaktion + regeln.kampf.halbwertReaktion) mit dem Wurf "reaktion", bei 0 Punkten keiner
//   Gegen eine Überraschung zählt nur reaktionUeberraschung Prozent davon (Modifikatorziel, Vorgabe 0: ohne Skill nie)
//   Wer wehrlos ist (systeme/zustaende.js istWehrlos), reagiert nicht.
// Anlässe:
//   falle:          eine Falle löst aus (systeme/fallen.js); gelingt der Wurf, wirkt sie nicht (Meldung "falle_reagiert")
//   ueberraschung:  ein Trefferwurf einer Quelle, die das Ziel nicht wahrnimmt (systeme/sinne.js nimmtWahr), vor dem
//                   Trefferwurf (systeme/kampf.js); gelingt der Wurf, ist das Ergebnis "reagiert" wie "ausgewichen"
// Verpuffen: fallenVerpuffen (Modifikatorziel, Prozent, Vorgabe 0) ist die Chance, dass eine Falle beim Auslösen ganz
//   verschwindet, vor dem Rettungswurf (Meldung "falle_verpufft"), Wurf "falle_verpufft".

import { modifiziert } from "../kern/werte.js";
import { wurfAnteil, wurfProzent } from "../kern/wurf.js";
import { istWehrlos } from "./zustaende.js";
import { nimmtWahr } from "./sinne.js";

// Punkte der Reaktion für einen Anlass, nie unter 0; gegen eine Überraschung nur der Anteil aus reaktionUeberraschung
export function reaktionGegen(spiel, wesen, anlass, umstaende = {}) {
  const tags = [anlass, ...(umstaende.tags || [])];
  const punkte = Math.max(0, modifiziert(spiel, wesen, "reaktion", wesen.kampfwerte?.reaktion ?? 0, { ...umstaende, tags }));
  if (anlass !== "ueberraschung" || punkte === 0) return punkte;
  return Math.floor((punkte * anteilGegenUeberraschung(spiel, wesen)) / 100);
}

function anteilGegenUeberraschung(spiel, wesen) {
  return Math.max(0, modifiziert(spiel, wesen, "reaktionUeberraschung", 0));
}

// Rettungswurf des Wesens für den Anlass; true heißt entgangen
export function rettungswurf(spiel, wesen, anlass, umstaende = {}) {
  const punkte = reaktionGegen(spiel, wesen, anlass, umstaende);
  if (punkte === 0 || istWehrlos(spiel, wesen)) return false;
  return wurfAnteil(spiel, "reaktion", punkte, punkte + spiel.daten.regeln.kampf.halbwertReaktion);
}

// Überrascht die Quelle das Ziel? Nur gefragt, wenn das Ziel überhaupt gegen Überraschungen reagieren kann
export function entgehtUeberraschung(spiel, quelle, ziel, tags) {
  if (!quelle?.position || !ziel?.position || anteilGegenUeberraschung(spiel, ziel) === 0) return false;
  if (nimmtWahr(spiel, ziel, quelle)) return false;
  return rettungswurf(spiel, ziel, "ueberraschung", { gegenueberId: quelle.id, tags });
}

// Verpufft die Falle beim Auslösen unter dem Wesen?
export function falleVerpufft(spiel, wesen) {
  const chance = Math.min(100, Math.max(0, modifiziert(spiel, wesen, "fallenVerpuffen", 0)));
  if (chance === 0 || istWehrlos(spiel, wesen)) return false;
  return chance === 100 || wurfProzent(spiel, "falle_verpufft", chance);
}
