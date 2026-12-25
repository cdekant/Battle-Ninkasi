// Telepathie (siehe docs/Wesen.md, Wahrnehmung; Spieldesign in docs/Skills.md, Psi, Telepathie): Ninkasi spürt Wesen mit
// Psi durch Wände, ungedämpft und ohne Licht; sie spürt, wo ein Geist ist, nie welcher.
//   reichweiteTelepathie: Modifikatorziel, Vorgabe 0 (ohne Skill spürt sie keinen Geist), in Feldern Abstand
// Einen Geist hat (hatGeist), wer PP hat (Wert pp in den Daten). Göttlich (Gedankenband): wen eine telepathische
//   Fähigkeit trifft, der trägt eine Weile den Zustand ZUSTAND_BAND (daten/zustaende.js) und zählt für seine Quelle, und nur
//   für sie, wie ein Wesen mit Psi.
// Ohne Sicht zielen: das Modifikatorziel ohneSicht (Vorgabe 0) an Fähigkeiten auf ein Wesen (zielartVon in
//   systeme/faehigkeiten.js) nennt die Weite, in der ein telepathisch gespürtes Wesen Ziel sein darf, ohne Sicht und
//   Sichtlinie; geprüft in systeme/zielauswahl.js.
// Der Sinn telepathie (Art "telepathisch") wird in systeme/sinne.js angemeldet, als letzter: was Ninkasi sieht oder sonst
//   spürt, gilt als gesehen oder gespürt. Nur telepathisch Gespürtes ist keine Gefahr (systeme/gefahr.js), sonst hielte ein
//   Geist am anderen Ende der Ebene jede Rast und Reise an.

// Nur Module, die systeme/sinne.js ohnehin lädt (wie systeme/magiegespuer.js)
import { modifiziert, hatWert } from "../kern/werte.js";
import { istWesen } from "../kern/zustand.js";
import { abstand } from "../welt/karte.js";

export const ZUSTAND_BAND = "gedankenband";

export function reichweiteTelepathie(spiel, wesen) {
  return Math.max(0, modifiziert(spiel, wesen, "reichweiteTelepathie", 0));
}

export function hatGeist(wesen) {
  return istWesen(wesen) && hatWert(wesen, "pp");
}

const gebundenAn = (ziel, betrachter) => (ziel.zustaende || []).some((instanz) => instanz.name === ZUSTAND_BAND && instanz.quelleId === betrachter.id);

// Spürt der Betrachter den Geist des Wesens ziel? Innerhalb seiner Reichweite, ungedämpft
export function spuertGeist(spiel, betrachter, ziel) {
  if (!betrachter.position || !ziel.position || betrachter.id === ziel.id) return false;
  if (!hatGeist(ziel) && !gebundenAn(ziel, betrachter)) return false;
  return abstand(betrachter.position, ziel.position) <= reichweiteTelepathie(spiel, betrachter);
}
