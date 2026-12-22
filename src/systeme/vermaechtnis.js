// Vermächtnis (siehe docs/Wirkungen.md, Zustände; Kontrolle, göttlich, daten/skills.js): tötet ein Feind der Quelle die
// Trägerin eines Zustands, verfällt die Täterin demselben Zustand, mit der Chance "vermaechtnis" der Quelle (Prozent,
// Basis 0, mit den Tags des Zustands), aus jeder Entfernung und ohne Trefferwurf.
//   Dauer, Stärke und Kraft sind die, mit denen er begann, nicht der Rest; an der Täterin gelten deren Kürzungen und die
//   abnehmende Kontrolle. Die Instanz zählt dort ihre Sprünge (spruenge), jeder weitere gelingt halb so oft wie der vorige.
//   Nichts geschieht ohne Täterin, wenn die Quelle oder ihre Verbündeten töten, wenn die Täterin den Zustand schon trägt,
//   immun ist oder selbst fällt, bei unbegrenzten Zuständen und ohne lebende Quelle.
// Meldung zustand_vererbt { von, wer, zustand }; der Zustand meldet sich an der Täterin wie jeder andere.

import { anmelden } from "../kern/register.js";
import { modifiziert, lebenswertName } from "../kern/werte.js";
import { melden, bezugAuf } from "../kern/ereignisse.js";
import { wurfProzent } from "../kern/wurf.js";
import { istWesen } from "../kern/zustand.js";
import { definitionVon, hatZustand, istImmunGegen, zustandSetzen } from "./zustaende.js";
import { beziehungZwischen, urheberVon } from "./fraktionen.js";

const lebt = (wesen) => (wesen.werte?.[lebenswertName(wesen)]?.aktuell ?? 0) > 0;

// Chance in Prozent, mit der ein Zustand dieser Definition von seiner Quelle aus auf die Täterin übergeht, nach schon so
// vielen Sprüngen
export function vermaechtnischance(spiel, quelle, definition, spruenge = 0) {
  const ersteChance = Math.min(100, Math.max(0, modifiziert(spiel, quelle, "vermaechtnis", 0, { tags: definition.tags || [] })));
  return Math.floor(ersteChance / 2 ** spruenge);
}

function vererben(spiel, opfer, taeterin, instanz, kettentiefe) {
  const quelle = spiel.zustand.entitaeten[instanz.quelleId];
  if (!quelle || !lebt(quelle) || instanz.ende === null) return;
  if (beziehungZwischen(spiel, urheberVon(quelle), taeterin) !== "feind") return;
  const definition = definitionVon(spiel, instanz.name);
  const spruenge = instanz.spruenge ?? 0;
  const chance = vermaechtnischance(spiel, quelle, definition, spruenge);
  if (chance <= 0 || hatZustand(taeterin, instanz.name) || istImmunGegen(taeterin, definition)) return;
  if (chance < 100 && !wurfProzent(spiel, "vermaechtnis", chance)) return;
  melden(spiel, "zustand_vererbt", { von: bezugAuf(opfer), wer: bezugAuf(taeterin), zustand: instanz.name });
  zustandSetzen(spiel, taeterin, instanz.name, {
    quelleId: instanz.quelleId, urheberId: instanz.urheberId, urheberFraktion: instanz.urheberFraktion,
    dauer: instanz.ende - instanz.beginn, staerke: instanz.staerke, kraft: instanz.kraft, spruenge: spruenge + 1, kettentiefe: kettentiefe + 1,
  });
}

anmelden("haken", "nach_tod", (spiel, kontext) => {
  const opfer = spiel.zustand.entitaeten[kontext.zielId], taeterin = spiel.zustand.entitaeten[kontext.urheberId];
  if (!opfer || !istWesen(taeterin) || taeterin.id === opfer.id || !lebt(taeterin)) return;
  for (const instanz of [...(opfer.zustaende || [])]) vererben(spiel, opfer, taeterin, instanz, kontext.kettentiefe ?? 0);
});
