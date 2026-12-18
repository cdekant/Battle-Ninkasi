// Maus: Umrechnung von Pixeln in Felder und Deutung eines Klicks.
// Ein Klick wird über eine geordnete Regelliste gedeutet, die erste passende Regel greift.
// Weitere Regeln (mit Händlern reden) kommen einfach in die Liste.
// Ergebnis einer Regel: { befehl }, { aktion } (eine Aktion des Katalogs, z.B. brauen) oder { reise: feld, neben?, danach? } (danach wie { aktion })
// (Optionen der Reise, eingabe/reise.js).

import { gesteuerteEntitaet, entitaetenAuf } from "../kern/zustand.js";
import { abstand, aufDerKarte, bekanntesGelaendeAuf } from "../welt/karte.js";
import { feindlich, angriffsgrund } from "../systeme/kampf.js";
import { istSichtbar } from "../systeme/sicht.js";
import { kesselBei } from "../systeme/brauen.js";

// Ein Kessel aus der Welt, nicht der aus der Hand (Brauen allgemein, göttlich): an dem braut die Maus nicht
const echterKesselBei = (spiel, wesen, feld) => {
  const kessel = kesselBei(spiel, wesen, feld);
  return Boolean(kessel) && !kessel.hand;
};

export function feldAnPixel(pixelX, pixelY, kamera, zoom) {
  return { x: kamera.x + Math.floor(pixelX / zoom), y: kamera.y + Math.floor(pixelY / zoom) };
}

const feindAufFeldInReichweite = (spiel, feld, gesteuerte) => entitaetenAuf(spiel.zustand, feld.x, feld.y)
  .find((entitaet) => feindlich(spiel, gesteuerte, entitaet) && !angriffsgrund(spiel, gesteuerte, entitaet)) ?? null;

export const KLICKREGELN = [
  {
    name: "aufheben",
    passt: (spiel, feld, gesteuerte) =>
      feld.x === gesteuerte.position.x && feld.y === gesteuerte.position.y
      && entitaetenAuf(spiel.zustand, feld.x, feld.y).some((entitaet) => entitaet.aufhebbar),
    aktion: () => ({ befehl: { art: "aufheben" } }),
  },
  {
    name: "angreifen",
    passt: (spiel, feld, gesteuerte) =>
      abstand(feld, gesteuerte.position) === 1 && istSichtbar(spiel.zustand, feld.x, feld.y)
      && entitaetenAuf(spiel.zustand, feld.x, feld.y).some((entitaet) => feindlich(spiel, gesteuerte, entitaet)),
    aktion: (spiel, feld, gesteuerte) => ({ befehl: { art: "bewegen", dx: feld.x - gesteuerte.position.x, dy: feld.y - gesteuerte.position.y } }),
  },
  {
    // ein sichtbarer Feind weiter weg, aber in Reichweite einer Waffe mit Reichweite (systeme/kampf.js)
    name: "angreifen_weit",
    passt: (spiel, feld, gesteuerte) => abstand(feld, gesteuerte.position) >= 2 && istSichtbar(spiel.zustand, feld.x, feld.y)
      && Boolean(feindAufFeldInReichweite(spiel, feld, gesteuerte)),
    aktion: (spiel, feld, gesteuerte) => ({ befehl: { art: "angreifen", zielId: feindAufFeldInReichweite(spiel, feld, gesteuerte).id } }),
  },
  {
    name: "brauen",
    // nur an einem echten Kessel; aus der Hand (Brauen allgemein, göttlich) braut Ninkasi über die Taste
    passt: (spiel, feld, gesteuerte) => abstand(feld, gesteuerte.position) <= 1 && echterKesselBei(spiel, gesteuerte, feld),
    aktion: (spiel, feld) => ({ aktion: "brauen", feld }),
  },
  {
    name: "zum_kessel",
    // ein bekannter Kessel weiter weg: hinlaufen bis daneben, bei der Ankunft das Braufenster
    passt: (spiel, feld) => Boolean(bekanntesGelaendeAuf(spiel, feld.x, feld.y)?.kessel),
    aktion: (spiel, feld) => ({ reise: feld, neben: true, danach: { aktion: "brauen", feld } }),
  },
  {
    name: "reisen",
    passt: (spiel, feld) => aufDerKarte(spiel.zustand.ebene, feld.x, feld.y),
    aktion: (spiel, feld) => ({ reise: feld }),
  },
];

export function klickDeuten(spiel, feld, regeln = KLICKREGELN) {
  const gesteuerte = gesteuerteEntitaet(spiel.zustand);
  for (const regel of regeln) {
    if (regel.passt(spiel, feld, gesteuerte)) return regel.aktion(spiel, feld, gesteuerte);
  }
  return null;
}
