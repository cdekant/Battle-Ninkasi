// Kampfzustand (siehe docs/Wesen.md, Kampfzustand).
// Greift ein Wesen ein anderes an (Treffer, Fehlschlag, Schaden), merken sich beide den Zeitpunkt in kampfZuletzt.
// Im Kampf ist ein Wesen, solange seitdem weniger als regeln.kampf.nachwirkung vergangen ist; ein Zeitstempel statt
// eines Zeitereignisses, damit nichts ablaufen muss. Fallen und Fässer bringen niemanden in den Kampf.
// Modifikatoren auf nachwirkung des Wesens können sie nur kürzen (Meditation, Meister), nie über die Regel verlängern;
// gefragt werden sie darum nur, solange seit dem letzten Angriff weniger als die Nachwirkung der Regeln vergangen ist

import { anmelden } from "../kern/register.js";
import { istWesen } from "../kern/zustand.js";
import { modifiziert } from "../kern/werte.js";

export function imKampf(spiel, wesen) {
  if (wesen?.kampfZuletzt == null) return false;
  const vergangen = spiel.zustand.zeit - wesen.kampfZuletzt, nachwirkung = spiel.daten.regeln.kampf.nachwirkung;
  return vergangen < nachwirkung && vergangen < modifiziert(spiel, wesen, "nachwirkung", nachwirkung);
}

function kampfMerken(spiel, kontext) {
  const entitaeten = spiel.zustand.entitaeten;
  const angreiferin = entitaeten[kontext.urheberId], ziel = entitaeten[kontext.zielId];
  if (!istWesen(angreiferin) || !istWesen(ziel) || angreiferin.id === ziel.id) return;
  angreiferin.kampfZuletzt = spiel.zustand.zeit;
  ziel.kampfZuletzt = spiel.zustand.zeit;
}

for (const haken of ["nach_treffer", "verfehlt", "nach_schaden"]) anmelden("haken", haken, kampfMerken);
