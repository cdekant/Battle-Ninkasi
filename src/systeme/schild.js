// Zurückwerfen (siehe docs/Wesen.md, Kampfwerte): blockt ein Schild (systeme/ausruestung.js blocktSchild) ein Geschoss,
// fliegt es mit einer Chance auf die Schützin zurück; z.B. der göttliche Tier von Schildkampf (daten/skills.js).
//   Chance in Prozent über Modifikatoren auf zurueckwerfen (Basis 0, höchstens 100) der Blockenden, mit den Tags des
//   Geschosses und der Schützin als Gegenüber; Wurf "zurueckwerfen", bei 100 keiner.
//   Nur Ergebnis geblockt aus einem Trefferwurf mit Folgen (Schüsse, Würfe, der Baustein trefferwurf: der Haken verfehlt
//   bringt trefferwurfDaten mit), nie im Nahkampf, und nur, was ein angelegter Schild der Blockenden blocken kann, mit
//   einem der Tags fernkampf, wurf oder geschoss.
//   Das Geschoss fliegt als neuer Trefferwurf der Blockenden mit derselben Genauigkeit, demselben Effekt und derselben
//   Munition gegen die Schützin, ohne Flugbahn (es kam ja auf diesem Weg) und ohne Krit-Bonus der Waffe; es trägt den
//   Tag zurueckgeworfen und fliegt nie ein zweites Mal zurück. Eine Kettenstufe tiefer, Meldung zurueckgeworfen davor.

import { anmelden } from "../kern/register.js";
import { modifiziert, lebenswertName } from "../kern/werte.js";
import { melden, bezugAuf } from "../kern/ereignisse.js";
import { kontextVervollstaendigen } from "../kern/effekte.js";
import { wurfProzent } from "../kern/wurf.js";
import { ausgeruestete, blocktSchild } from "./ausruestung.js";
import { trefferwurfMitFolgen } from "./kampf.js";

const GESCHOSSTAGS = ["fernkampf", "wurf", "geschoss"];
const lebt = (wesen) => (wesen?.werte?.[lebenswertName(wesen)]?.aktuell ?? 0) > 0;

anmelden("haken", "verfehlt", (spiel, kontext) => {
  const daten = kontext.trefferwurfDaten;
  if (kontext.grund !== "geblockt" || !daten?.effekt) return;
  const tags = kontext.tags || [];
  if (tags.includes("zurueckgeworfen") || tags.includes("nahkampf") || !tags.some((tag) => GESCHOSSTAGS.includes(tag))) return;
  const kettentiefe = kontext.kettentiefe ?? 0;
  if (kettentiefe >= spiel.daten.regeln.ausloeser.hoechsteKettentiefe) return;
  const entitaeten = spiel.zustand.entitaeten;
  const blockende = entitaeten[kontext.zielId], schuetzin = entitaeten[kontext.quelleId];
  if (!lebt(blockende) || !lebt(schuetzin) || !schuetzin.position) return;
  if (!ausgeruestete(spiel, blockende).some((gegenstand) => blocktSchild(gegenstand, tags))) return;
  const chance = Math.min(100, Math.max(0, modifiziert(spiel, blockende, "zurueckwerfen", 0, { gegenueberId: schuetzin.id, tags })));
  if (chance === 0 || (chance < 100 && !wurfProzent(spiel, "zurueckwerfen", chance))) return;
  melden(spiel, "zurueckgeworfen", { quelle: bezugAuf(blockende), ziel: bezugAuf(schuetzin) });
  const rueckflug = kontextVervollstaendigen(spiel, {
    quelleId: blockende.id, urheberId: blockende.id, zielId: schuetzin.id, ursache: "zurueckwerfen",
    kettentiefe: kettentiefe + 1, mittel: kontext.mittel ?? null, tags: [...tags, "zurueckgeworfen"],
  });
  trefferwurfMitFolgen(spiel, rueckflug, { genauigkeit: daten.genauigkeit, effekt: daten.effekt, ...(daten.dazu && { dazu: daten.dazu }) });
});
