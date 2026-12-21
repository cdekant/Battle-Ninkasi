// Ansteckung von Zuständen (siehe docs/Wirkungen.md, Zustände; Furcht, göttlich, daten/skills.js): beginnt ein Zustand an
// einer Trägerin, bekommt ihn jeder Feind der Quelle auf den Feldern daneben mit der Chance "ansteckung" der Quelle
// (Prozent, Basis 0, mit den Tags des Zustands), je Wesen ein Wurf, ohne Trefferwurf.
//   Dauer, Stärke und Kraft sind die des ersten; am Angesteckten gelten dessen Kürzungen und die abnehmende Kontrolle. Die
//   Instanz trägt dort gesprungen: true, steckt also nicht weiter an. Unbegrenzte Zustände stecken nicht an, auch keine
//   ohne lebende Quelle; eine Auffrischung ist kein Beginn.
// Meldung zustand_steckt_an { von, wer, zustand }; der Zustand meldet sich am Angesteckten wie jeder andere.

import { anmelden } from "../kern/register.js";
import { modifiziert, lebenswertName } from "../kern/werte.js";
import { melden, bezugAuf } from "../kern/ereignisse.js";
import { wurfProzent } from "../kern/wurf.js";
import { definitionVon, hatZustand, istImmunGegen, zustandSetzen } from "./zustaende.js";
import { musterFelder, entitaetenAufFeldern } from "./zielauswahl.js";

const lebt = (wesen) => (wesen.werte?.[lebenswertName(wesen)]?.aktuell ?? 0) > 0;

// Chance in Prozent, mit der ein Zustand dieser Definition von seiner Quelle aus einen Nachbarn ansteckt
export function ansteckungschance(spiel, quelle, definition) {
  return Math.min(100, Math.max(0, modifiziert(spiel, quelle, "ansteckung", 0, { tags: definition.tags || [] })));
}

anmelden("haken", "zustand_beginnt", (spiel, kontext) => {
  const quelle = spiel.zustand.entitaeten[kontext.quelleId];
  const traegerin = spiel.zustand.entitaeten[kontext.zielId];
  const instanz = traegerin?.zustaende?.find((kandidat) => kandidat.nummer === kontext.nummer);
  if (!quelle || !lebt(quelle) || !instanz || !traegerin.position || instanz.gesprungen || instanz.ende === null) return;
  const definition = definitionVon(spiel, instanz.name);
  const chance = ansteckungschance(spiel, quelle, definition);
  if (chance <= 0) return;
  const position = { x: traegerin.position.x, y: traegerin.position.y };
  const daneben = musterFelder(spiel, { art: "angrenzend" }, { ursprung: position, zielpunkt: position, quelleId: quelle.id });
  for (const wesen of entitaetenAufFeldern(spiel, daneben, { trifft: "feinde", urheberId: quelle.id, urheberFraktion: instanz.urheberFraktion })) {
    if (wesen.id === traegerin.id || !lebt(wesen) || hatZustand(wesen, instanz.name) || istImmunGegen(wesen, definition)) continue;
    if (chance < 100 && !wurfProzent(spiel, "ansteckung", chance)) continue;
    melden(spiel, "zustand_steckt_an", { von: bezugAuf(traegerin), wer: bezugAuf(wesen), zustand: instanz.name });
    zustandSetzen(spiel, wesen, instanz.name, {
      quelleId: instanz.quelleId, urheberId: instanz.urheberId, urheberFraktion: instanz.urheberFraktion,
      dauer: instanz.ende - instanz.beginn, staerke: instanz.staerke, kraft: instanz.kraft, gesprungen: true, kettentiefe: (kontext.kettentiefe ?? 0) + 1,
    });
  }
});
