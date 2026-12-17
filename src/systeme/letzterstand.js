// Letzter Stand (siehe docs/Wirkungen.md, Ersatzwirkungen; Spieldesign in docs/Skills.md, Letzter Stand): ein tödlicher
// Treffer lässt die Trägerin mit 1 LP stehen, z.B. das Set Letzter Stand (daten/skills.js).
//   Bereit ist er, wenn Modifikatoren auf letzterStand (Basis 0) über 0 ergeben und die Abklingzeit vorbei ist (Merker
//   letzterStandBereitAb, Zeitpunkt); die Abklingzeit ist regeln.kampf.letzterStandAbklingzeit mit Modifikatoren auf
//   abklingzeit mit dem Tag letzter_stand.
//   Er ist eine Ersatzwirkung am Haken vor_tod aus dem Register "ersatzquellen" (systeme/ersatz.js), also nach denen an
//   Zuständen und Gegenständen: ein rettender Trank geht vor, der Letzte Stand greift erst, wenn sonst nichts rettet.
//   Der Effekt letzter_stand (daten/effekte.js) hebt die LP auf 1 und setzt den Zustand letzter_stand
//   (daten/zustaende.js), der bis nach der nächsten eigenen Aktion jeden weiteren Tod ebenso abfängt (endetNachZug,
//   systeme/zustaende.js); solange er läuft, ruht diese Quelle, weil die Ersatzwirkung des Zustands vorher greift.
//   Meldung über ersatz_gewirkt mit dem Text log.letzter_stand.

import { anmelden } from "../kern/register.js";
import { modifiziert } from "../kern/werte.js";

const EINTRAG = { bei: "vor_tod", effekt: "letzter_stand", verbrauchen: true, text: "log.letzter_stand" };

export function letzterStandBereit(spiel, wesen) {
  return (wesen.letzterStandBereitAb ?? 0) <= spiel.zustand.zeit && modifiziert(spiel, wesen, "letzterStand", 0) > 0;
}

export function letzterStandAbklingzeit(spiel, wesen) {
  return Math.max(0, modifiziert(spiel, wesen, "abklingzeit", spiel.daten.regeln.kampf.letzterStandAbklingzeit, { tags: ["letzter_stand"] }));
}

anmelden("ersatzquellen", "letzter_stand", (spiel, traegerin, hakenName) => {
  if (hakenName !== "vor_tod" || !letzterStandBereit(spiel, traegerin)) return [];
  return [{
    eintrag: EINTRAG, schluessel: `${traegerin.id}:letzter_stand`,
    verbrauchen: () => { traegerin.letzterStandBereitAb = spiel.zustand.zeit + letzterStandAbklingzeit(spiel, traegerin); },
  }];
});
