// Anstoßen: läuft die gesteuerte Entität mit einer Bewegungstaste gegen etwas, mit dem sie umgehen kann, wird aus dem
// Schritt eine Aktion des Katalogs (siehe docs/Bedienung.md, Eingabe). Geordnete Regelliste wie die Klickregeln
// (eingabe/maus.js), die erste passende greift; weitere (Truhe, Händler) kommen einfach in die Liste.
// Ergebnis einer Regel wie bei den Klickregeln: { aktion } oder { befehl }.

import { gesteuerteEntitaet } from "../kern/zustand.js";
import { kesselBei } from "../systeme/brauen.js";

export const ANSTOSSREGELN = [
  {
    name: "brauen",
    // nur ein Kessel als Gelände; über einen Kessel am Boden geht der Schritt hinweg
    passt: (spiel, feld, gesteuerte) => Boolean(kesselBei(spiel, gesteuerte, feld)?.gelaende),
    aktion: (spiel, feld) => ({ aktion: "brauen", feld }),
  },
];

// ergebnis wie von uebersetzen (eingabe/eingabe.js); nur ein gewöhnlicher Schritt (bewegen ohne angreifen) stößt an,
// alles andere kommt unverändert zurück
export function anstossDeuten(spiel, ergebnis, regeln = ANSTOSSREGELN) {
  const befehl = ergebnis?.befehl;
  if (!spiel || befehl?.art !== "bewegen" || befehl.angreifen) return ergebnis;
  const gesteuerte = gesteuerteEntitaet(spiel.zustand);
  const feld = { x: gesteuerte.position.x + befehl.dx, y: gesteuerte.position.y + befehl.dy };
  for (const regel of regeln) {
    if (regel.passt(spiel, feld, gesteuerte)) return regel.aktion(spiel, feld, gesteuerte);
  }
  return ergebnis;
}
