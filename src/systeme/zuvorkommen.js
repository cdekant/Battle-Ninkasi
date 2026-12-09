// Zuvorkommen (siehe docs/Wesen.md, Kampfwerte, Reichweite): tritt ein Feind in die Reichweite eines Angriffsprofils,
// in der er vorher nicht stand, sticht die Trägerin mit einer Chance sofort zu, ohne Zeitkosten; z.B. der göttliche
// Tier der Stangenwaffen (daten/skills.js).
//   Chance in Prozent über Modifikatoren auf zuvorkommen (Basis 0), mit den Tags des Profils und dem Feind als Gegenüber;
//   es gilt die höchste unter den Profilen, die das Feld neu erreichen, gewürfelt wird einmal (Wurf "zuvorkommen"),
//   bei 100 nicht; dann greifen alle diese Profile mit Chance über 0 an (kampf.js freierAngriff).
//   Nur wer den Feind wahrnimmt (systeme/sinne.js) und nicht wehrlos ist; nur mit freier Bahn (kampf.js angriffsbahnFrei);
//   ohne herkunft zählt jedes Feld als neu. Gefragt werden die Wesen im Kreis mit regeln.kampf.reichweiteHoechstens um
//   das betretene Feld, in der Reihenfolge des Kreises und der IDs.
// Am Haken betritt_feld (herkunft siehe systeme/bewegung.js), eine Kettenstufe tiefer; Meldung zuvorgekommen.

import { anmelden } from "../kern/register.js";
import { entitaetenAuf } from "../kern/zustand.js";
import { modifiziert, lebenswertName } from "../kern/werte.js";
import { wurfProzent } from "../kern/wurf.js";
import { melden, bezugAuf } from "../kern/ereignisse.js";
import { kreis, inReichweite } from "../welt/geometrie.js";
import { aufDerKarte } from "../welt/karte.js";
import { istWesen, feindlich, angriffeVon, reichweiteDesProfils, angriffsbahnFrei, freierAngriff } from "./kampf.js";
import { nimmtWahr } from "./sinne.js";
import { istWehrlos } from "./zustaende.js";

const zuvorkommenschance = (spiel, wesen, profil, feindId) =>
  Math.min(100, Math.max(0, modifiziert(spiel, wesen, "zuvorkommen", 0, { tags: profil.tags || [], gegenueberId: feindId })));

function zuvorkommen(spiel, wesen, feind, feld, herkunft, kettentiefe) {
  if (!feindlich(spiel, wesen, feind) || istWehrlos(spiel, wesen) || !nimmtWahr(spiel, wesen, feind)) return;
  const neuErreicht = angriffeVon(spiel, wesen).filter((profil) => inReichweite(wesen.position, feld, reichweiteDesProfils(profil))
    && !(herkunft && inReichweite(wesen.position, herkunft, reichweiteDesProfils(profil))));
  const mitChance = neuErreicht.map((profil) => ({ profil, chance: zuvorkommenschance(spiel, wesen, profil, feind.id) })).filter(({ chance }) => chance > 0);
  if (mitChance.length === 0 || !angriffsbahnFrei(spiel, wesen, feind)) return;
  const chance = Math.max(...mitChance.map(({ chance }) => chance));
  if (chance < 100 && !wurfProzent(spiel, "zuvorkommen", chance)) return;
  melden(spiel, "zuvorgekommen", { quelle: bezugAuf(wesen), ziel: bezugAuf(feind) });
  freierAngriff(spiel, wesen, feind, mitChance.map(({ profil }) => profil), kettentiefe + 1);
}

// Der Feind steht noch auf dem Feld und lebt (ein früheres Zuvorkommen kann ihn gestoßen oder gefällt haben)
function nochDa(spiel, feind, feld) {
  const position = spiel.zustand.entitaeten[feind.id]?.position;
  return Boolean(position) && position.x === feld.x && position.y === feld.y && (feind.werte?.[lebenswertName(feind)]?.aktuell ?? 1) > 0;
}

anmelden("haken", "betritt_feld", (spiel, kontext) => {
  const entitaeten = spiel.zustand.entitaeten;
  const feind = entitaeten[kontext.zielId];
  if (!feind || !istWesen(feind)) return;
  const kettentiefe = kontext.kettentiefe ?? 0;
  if (kettentiefe >= spiel.daten.regeln.ausloeser.hoechsteKettentiefe) return;
  const feld = { x: kontext.position.x, y: kontext.position.y };
  const umkreis = kreis(feld, spiel.daten.regeln.kampf.reichweiteHoechstens).filter((umfeld) => aufDerKarte(spiel.zustand.ebene, umfeld.x, umfeld.y));
  for (const umfeld of umkreis) {
    for (const wesen of entitaetenAuf(spiel.zustand, umfeld.x, umfeld.y)) {
      if (!nochDa(spiel, feind, feld)) return;
      if (wesen.id === feind.id || !istWesen(wesen) || !entitaeten[wesen.id]) continue;
      zuvorkommen(spiel, wesen, feind, feld, kontext.herkunft ?? null, kettentiefe);
    }
  }
});
