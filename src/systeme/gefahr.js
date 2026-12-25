// Gefahrenprüfung: reine Lesefunktionen, verändern nichts und benutzen keinen Zufall.
// Eine Lage ist ein Schnappschuss der für Gefahr wichtigen Werte; zwei Lagen werden verglichen.
// Genutzt von der Reise per Maus, später auch von langen Aktionen (Brauen).
// Neue Prüfungen meldet man im Register "gefahren" an.

import { anmelden, alle, hat, holen } from "../kern/register.js";
import { entitaetenMitPosition, gesteuerteEntitaet } from "../kern/zustand.js";
import { feindlich } from "./kampf.js";
import { wahrnehmungsart } from "./sinne.js";
import { istSelbstSichtbar } from "./sicht.js";
import { fallenIds } from "../kern/raumindex.js";

// Arten der Wahrnehmung, die einen Feind zur Gefahr machen
const ARTEN_MIT_GEFAHR = ["gesehen", "magisch", "gespuert"];

// Feinde, die Ninkasi gerade wahrnimmt, gesehen oder gespürt (systeme/sinne.js), IDs aufsteigend; nur telepathisch
// gespürte (systeme/telepathie.js) und geortete (systeme/hellsicht.js) zählen nicht: sie sind meist weit weg und hielten sonst jede Rast und Reise an
export function wahrgenommeneFeinde(spiel) {
  const zustand = spiel.zustand;
  const gesteuerte = gesteuerteEntitaet(zustand);
  return entitaetenMitPosition(zustand)
    .filter((entitaet) => entitaet.position && feindlich(spiel, gesteuerte, entitaet) && ARTEN_MIT_GEFAHR.includes(wahrnehmungsart(spiel, gesteuerte, entitaet)))
    .map((entitaet) => entitaet.id);
}

// Die wahrgenommenen Feinde ohne die, die Ninkasi nur durch fremde Augen sieht (Hellsicht, systeme/sicht.js): danach fragt,
// ob Reise, Laufen, Erkunden und Rast beginnen dürfen, sonst sperrte ein Feind, der ihr seine Augen leiht, sie auf Dauer;
// ein neuer Feind durch fremde Augen unterbricht trotzdem (lageErfassen)
export function selbstWahrgenommeneFeinde(spiel) {
  const { zustand } = spiel;
  const gesteuerte = gesteuerteEntitaet(zustand);
  const selbst = (feind) => istSelbstSichtbar(zustand, feind.position.x, feind.position.y)
    || alle("sinne").some(([, sinn]) => sinn.art !== "gesehen" && ARTEN_MIT_GEFAHR.includes(sinn.art) && sinn.nimmtWahr(spiel, gesteuerte, feind));
  return wahrgenommeneFeinde(spiel).filter((id) => !zustand.fremdeSicht || selbst(zustand.entitaeten[id]));
}

// Fallen der Ebene, die Ninkasi entdeckt oder geahnt hat (systeme/fallen.js), IDs aufsteigend; offen liegende zählen nicht
export function bemerkteFallen(spiel) {
  const entitaeten = spiel.zustand.entitaeten;
  return fallenIds(spiel.zustand).filter((id) => entitaeten[id].entdeckt || entitaeten[id].geahnt).sort((a, b) => a - b);
}

export function lageErfassen(spiel) {
  const gesteuerte = gesteuerteEntitaet(spiel.zustand);
  return { feinde: wahrgenommeneFeinde(spiel), lp: gesteuerte.werte.lp.aktuell, fallen: bemerkteFallen(spiel) };
}

// Ein Feind ist wahrgenommen worden, der es vorher nicht war
anmelden("gefahren", "gegner_in_sicht", (vorher, nachher) => nachher.feinde.some((feindId) => !vorher.feinde.includes(feindId)));

// Ninkasi hat LP verloren
anmelden("gefahren", "schaden", (vorher, nachher) => nachher.lp < vorher.lp);

// Eine Falle ist entdeckt oder geahnt worden (Fallengespür, Meister), die es vorher nicht war
anmelden("gefahren", "falle", (vorher, nachher) => nachher.fallen.some((falleId) => !vorher.fallen.includes(falleId)));

// Gibt den Namen der ersten zutreffenden Prüfung aus der Liste zurück, sonst null
export function gefahrPruefen(lageVorher, lageNachher, pruefungsNamen) {
  for (const name of pruefungsNamen) {
    if (hat("gefahren", name) && holen("gefahren", name)(lageVorher, lageNachher)) return name;
  }
  return null;
}
