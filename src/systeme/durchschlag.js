// Durchschlag (siehe docs/Wesen.md, Kampfwerte): tötet ein Nahkampftreffer mit einer Zweihandwaffe sein Ziel, trifft
// ein Teil des Schadens über die letzten LP hinaus (ueberschuss am Haken nach_schaden, kern/bausteine.js) einen Feind
// daneben; z.B. der göttliche Tier von Zweihand (daten/skills.js).
//   Anteil in Prozent über Modifikatoren auf durchschlag (Basis 0, höchstens 100), mit den Tags des Treffers und dem
//   Getöteten als Gegenüber; abgerundet, unter 1 geschieht nichts.
//   Nur Treffer mit den Tags nahkampf und zweihand; das neue Ziel ist der erste Feind der Angreiferin neben dem
//   Getöteten, den sie mit ihren Profilen erreicht (kampf.js angriffsgrund), in der Reihenfolge des Kreises und der IDs.
//   Kein Trefferwurf und kein Krit; der Schaden trägt nur den Tag durchschlag, so greifen die Modifikatoren der
//   Angreiferin auf schaden kein zweites Mal (kampf.js), Rüstung und Widerstand des neuen Ziels schon, und ein
//   Durchschlag schlägt nie weiter durch. Eine Kettenstufe tiefer, Meldung durchschlag vor dem Schaden.

import { anmelden, holen } from "../kern/register.js";
import { entitaetenAuf } from "../kern/zustand.js";
import { modifiziert, lebenswertName } from "../kern/werte.js";
import { melden, bezugAuf } from "../kern/ereignisse.js";
import { kontextVervollstaendigen } from "../kern/effekte.js";
import { kreis, gleichesFeld } from "../welt/geometrie.js";
import { aufDerKarte } from "../welt/karte.js";
import { istWesen, feindlich, angriffsgrund } from "./kampf.js";

const lebt = (wesen) => (wesen.werte?.[lebenswertName(wesen)]?.aktuell ?? 0) > 0;

function neuesZiel(spiel, angreifer, getoetetes) {
  const felder = kreis(getoetetes.position, 1).filter((feld) => !gleichesFeld(feld, getoetetes.position) && aufDerKarte(spiel.zustand.ebene, feld.x, feld.y));
  for (const feld of felder) {
    for (const wesen of entitaetenAuf(spiel.zustand, feld.x, feld.y)) {
      if (wesen.id === angreifer.id || !istWesen(wesen) || !lebt(wesen) || !feindlich(spiel, angreifer, wesen)) continue;
      if (!angriffsgrund(spiel, angreifer, wesen)) return wesen;
    }
  }
  return null;
}

anmelden("haken", "nach_schaden", (spiel, kontext) => {
  if (!(kontext.ueberschuss > 0) || !kontext.tags.includes("nahkampf") || !kontext.tags.includes("zweihand")) return;
  const kettentiefe = kontext.kettentiefe ?? 0;
  if (kettentiefe >= spiel.daten.regeln.ausloeser.hoechsteKettentiefe) return;
  const entitaeten = spiel.zustand.entitaeten;
  const angreifer = entitaeten[kontext.quelleId], getoetetes = entitaeten[kontext.zielId];
  if (!angreifer || !getoetetes?.position || lebt(getoetetes)) return;
  const umstaende = { tags: kontext.schadensart ? [...kontext.tags, kontext.schadensart] : kontext.tags, gegenueberId: getoetetes.id };
  const anteil = Math.min(100, Math.max(0, modifiziert(spiel, angreifer, "durchschlag", 0, umstaende)));
  const menge = Math.floor((kontext.ueberschuss * anteil) / 100);
  if (menge < 1) return;
  const ziel = neuesZiel(spiel, angreifer, getoetetes);
  if (!ziel) return;
  melden(spiel, "durchschlag", { quelle: bezugAuf(angreifer), opfer: bezugAuf(getoetetes), ziel: bezugAuf(ziel), menge });
  const schadenskontext = kontextVervollstaendigen(spiel, {
    quelleId: angreifer.id, urheberId: kontext.urheberId ?? angreifer.id, zielId: ziel.id, ursache: "durchschlag",
    kettentiefe: kettentiefe + 1, mittel: kontext.mittel ?? null, tags: ["durchschlag"], kritisch: false,
  });
  holen("bausteine", "schaden")(spiel, schadenskontext, { art: kontext.schadensart, menge });
});
