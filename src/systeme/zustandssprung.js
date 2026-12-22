// Überspringen von Zuständen (siehe docs/Wirkungen.md, Zustände; Bann, göttlich, daten/skills.js): endet ein Zustand von
// selbst (Grund "abgelaufen") oder stirbt seine Trägerin, springt er mit der Chance "zustandssprung" seiner Quelle
// (Prozent, Basis 0, mit den Tags des Zustands) auf den nächsten Feind der Quelle im Umkreis REICHWEITE mit Sichtlinie,
// der ihn nicht schon trägt.
//   Dauer, Stärke und Kraft sind die, mit denen er begann, nicht der Rest; am neuen Ziel gelten dessen Kürzungen und die
//   abnehmende Kontrolle. Die Instanz zählt dort ihre Sprünge (spruenge); jeder weitere gelingt halb so oft wie der vorige
//   (100, 50, 25, 12 ... 0 %, abgerundet), sonst kreiste ein Bann in einer Gruppe ohne Ende. Gelöste, verbrauchte und unbegrenzte Zustände springen nicht, auch keine ohne lebende Quelle.
// Meldung zustand_springt { von, wer, zustand }; der Zustand meldet sich am neuen Ziel wie jeder andere.

import { anmelden } from "../kern/register.js";
import { modifiziert, lebenswertName } from "../kern/werte.js";
import { melden, bezugAuf } from "../kern/ereignisse.js";
import { wurfProzent } from "../kern/wurf.js";
import { definitionVon, hatZustand, istImmunGegen, zustandSetzen } from "./zustaende.js";
import { musterFelder, entitaetenAufFeldern } from "./zielauswahl.js";

export const REICHWEITE = 2;

const lebt = (wesen) => (wesen.werte?.[lebenswertName(wesen)]?.aktuell ?? 0) > 0;

// Chance in Prozent, mit der ein Zustand dieser Definition von seiner Quelle aus überspringt, nach schon so vielen Sprüngen
export function sprungchance(spiel, quelle, definition, spruenge = 0) {
  const ersteChance = Math.min(100, Math.max(0, modifiziert(spiel, quelle, "zustandssprung", 0, { tags: definition.tags || [] })));
  return Math.floor(ersteChance / 2 ** spruenge);
}

function sprungziel(spiel, traegerin, instanz, definition, position) {
  const umkreis = musterFelder(spiel, { art: "kreis", radius: REICHWEITE }, { ursprung: position, zielpunkt: position, quelleId: instanz.quelleId });
  return entitaetenAufFeldern(spiel, umkreis, { trifft: "feinde", urheberId: instanz.quelleId, urheberFraktion: instanz.urheberFraktion })
    .find((wesen) => wesen.id !== traegerin.id && lebt(wesen) && !hatZustand(wesen, instanz.name) && !istImmunGegen(wesen, definition));
}

function ueberspringen(spiel, traegerin, instanz, kettentiefe) {
  const quelle = spiel.zustand.entitaeten[instanz.quelleId];
  if (!quelle || !lebt(quelle) || !traegerin.position || instanz.ende === null) return;
  const definition = definitionVon(spiel, instanz.name);
  const spruenge = instanz.spruenge ?? 0;
  const chance = sprungchance(spiel, quelle, definition, spruenge);
  if (chance <= 0) return;
  const ziel = sprungziel(spiel, traegerin, instanz, definition, { x: traegerin.position.x, y: traegerin.position.y });
  if (!ziel || (chance < 100 && !wurfProzent(spiel, "zustandssprung", chance))) return;
  melden(spiel, "zustand_springt", { von: bezugAuf(traegerin), wer: bezugAuf(ziel), zustand: instanz.name });
  zustandSetzen(spiel, ziel, instanz.name, {
    quelleId: instanz.quelleId, urheberId: instanz.urheberId, urheberFraktion: instanz.urheberFraktion,
    dauer: instanz.ende - instanz.beginn, staerke: instanz.staerke, kraft: instanz.kraft, spruenge: spruenge + 1, kettentiefe: kettentiefe + 1,
  });
}

anmelden("haken", "zustand_endet", (spiel, kontext) => {
  const traegerin = spiel.zustand.entitaeten[kontext.zielId];
  if (kontext.grund === "abgelaufen" && traegerin) ueberspringen(spiel, traegerin, kontext.instanz, kontext.kettentiefe ?? 0);
});

anmelden("haken", "nach_tod", (spiel, kontext) => {
  const opfer = spiel.zustand.entitaeten[kontext.zielId];
  for (const instanz of [...(opfer?.zustaende || [])]) ueberspringen(spiel, opfer, instanz, kontext.kettentiefe ?? 0);
});
