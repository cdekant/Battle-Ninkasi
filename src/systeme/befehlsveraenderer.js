// Befehlsveränderer aus Zuständen (Register "befehlsveraenderer", aufgerufen am Haken "vor_befehl",
// siehe systeme/zustaende.js): (spiel, akteur, befehl, parameter, staerkeProzent) => befehl
// Jeder Veränderer beschreibt seine Parameter in "parameter" für die Datenprüfung (wie die Bausteine).
//   abweichen: { chance, freundeAngreifen?, nurSchritte? } Torkeln und Verwirrung. Ein Schritt geht mit der Chance
//              (skaliert mit der Stärke des Zustands) auf ein zufälliges anderes freies Nachbarfeld;
//              gibt es keins, bleibt der Befehl. Ein Feind auf dem Feld wird angegriffen, ein Verbündeter
//              nur mit freundeAngreifen, sonst zählt sein Feld nicht als frei. Mit nurSchritte (Torkeln im Rausch)
//              bleibt ein Angriff durch Hineinlaufen unverändert, ihn trifft daneben_schlagen; ohne (Verwirrung)
//              weicht auch er ab. Andere Befehle bleiben unverändert.
//   ziel_verfehlen: { chance } Verwirrung beim Befehl "faehigkeit": mit der Chance (skaliert mit der Stärke) verrutscht
//              das Ziel, ein Wesen auf ein anderes Wesen daneben, ein Feld auf ein Nachbarfeld, eine Richtung um 45°;
//              nur auf Ziele, die der Befehl zulässt; gibt es keins, bleibt der Befehl. Andere Befehle bleiben unverändert.
//   daneben_schlagen: { chance } Fehlschlag im Rausch beim Angriff: mit der Chance (skaliert mit der Stärke) trifft
//              ein Schlag durch Hineinlaufen ein Nachbarfeld um 45° daneben; steht dort ein Wesen, Feind wie
//              Verbündeter, wird es angegriffen, sonst geht der Schlag ins Leere (insLeere, systeme/bewegung.js).
//              Schießen und Werfen zielen auf ein Feld neben dem Ziel (Meldung daneben_gezielt); die Bahn trifft
//              dann, was auf ihr steht. Schritte ohne Angriff und andere Befehle bleiben unverändert.

import { anmelden, holen } from "../kern/register.js";
import { wurfProzent, wurfAuswahl } from "../kern/wurf.js";
import { prozentVon } from "../kern/werte.js";
import { melden, bezugAuf } from "../kern/ereignisse.js";
import { ACHT_RICHTUNGEN, wesenAufFeld } from "../welt/geometrie.js";
import { feindlich, kannAngreifen } from "./kampf.js";

function veraendererAnmelden(name, parameterBeschreibung, funktion) {
  funktion.parameter = parameterBeschreibung;
  anmelden("befehlsveraenderer", name, funktion);
}

// Sichere Fälle würfeln nicht, so bleibt die Zahlenfolge des Zufalls ungestört
function trittEin(spiel, wurfname, chance) {
  if (chance <= 0) return false;
  return chance >= 100 || wurfProzent(spiel, wurfname, chance);
}

veraendererAnmelden("abweichen", { chance: "ganzzahl", freundeAngreifen: "wahrheitswert?", nurSchritte: "wahrheitswert?" }, (spiel, akteur, befehl, parameter, staerkeProzent) => {
  if (befehl?.art !== "bewegen" || (parameter.nurSchritte && istAngriff(spiel, akteur, befehl))) return befehl;
  if (!trittEin(spiel, "abweichen", prozentVon(parameter.chance, staerkeProzent))) return befehl;
  const bewegen = holen("befehle", "bewegen");
  const kandidaten = [];
  for (const richtung of ACHT_RICHTUNGEN) {
    if (richtung.dx === befehl.dx && richtung.dy === befehl.dy) continue;
    const feld = { x: akteur.position.x + richtung.dx, y: akteur.position.y + richtung.dy };
    const wesenDort = wesenAufFeld(spiel, feld)[0];
    const ausweichbefehl = { art: "bewegen", dx: richtung.dx, dy: richtung.dy };
    if (wesenDort) {
      if (!feindlich(spiel, akteur, wesenDort) && !parameter.freundeAngreifen) continue;
      ausweichbefehl.angreifen = true;
    }
    if (!bewegen.pruefen(spiel, akteur, ausweichbefehl)) kandidaten.push(ausweichbefehl);
  }
  if (!kandidaten.length) return befehl;
  melden(spiel, "abgewichen", { wer: bezugAuf(akteur) });
  return wurfAuswahl(spiel, "abweichen_wohin", kandidaten);
});

// Verrutschte Zielangaben zu einer Zielangabe, in fester Reihenfolge
function verrutschteZiele(spiel, akteur, ziel) {
  if (Number.isInteger(ziel?.id)) {
    const getroffen = spiel.zustand.entitaeten[ziel.id];
    if (!getroffen?.position) return [];
    const kandidaten = [];
    for (const { dx, dy } of ACHT_RICHTUNGEN) {
      for (const anderes of wesenAufFeld(spiel, { x: getroffen.position.x + dx, y: getroffen.position.y + dy })) {
        if (anderes.id !== akteur.id) kandidaten.push({ id: anderes.id });
      }
    }
    return kandidaten;
  }
  if (Number.isInteger(ziel?.x) && Number.isInteger(ziel?.y)) return ACHT_RICHTUNGEN.map(({ dx, dy }) => ({ x: ziel.x + dx, y: ziel.y + dy }));
  if (Number.isInteger(ziel?.dx) && Number.isInteger(ziel?.dy)) {
    const nummer = ACHT_RICHTUNGEN.findIndex((richtung) => richtung.dx === ziel.dx && richtung.dy === ziel.dy);
    if (nummer < 0) return [];
    // Reihenfolge der acht Richtungen im Uhrzeigersinn, um je 45° gedreht
    const imKreis = [0, 1, 2, 4, 7, 6, 5, 3].map((index) => ACHT_RICHTUNGEN[index]);
    const stelle = imKreis.findIndex((richtung) => richtung.dx === ziel.dx && richtung.dy === ziel.dy);
    return [imKreis[(stelle + 7) % 8], imKreis[(stelle + 1) % 8]].map(({ dx, dy }) => ({ dx, dy }));
  }
  return [];
}

veraendererAnmelden("ziel_verfehlen", { chance: "ganzzahl" }, (spiel, akteur, befehl, parameter, staerkeProzent) => {
  if (befehl?.art !== "faehigkeit" || befehl.ziel === undefined) return befehl;
  if (!trittEin(spiel, "ziel_verfehlen", prozentVon(parameter.chance, staerkeProzent))) return befehl;
  const faehigkeit = holen("befehle", "faehigkeit");
  const kandidaten = verrutschteZiele(spiel, akteur, befehl.ziel)
    .map((ziel) => ({ ...befehl, ziel }))
    .filter((kandidat) => !faehigkeit.pruefen(spiel, akteur, kandidat));
  if (!kandidaten.length) return befehl;
  melden(spiel, "abgewichen", { wer: bezugAuf(akteur) });
  return wurfAuswahl(spiel, "ziel_verfehlen_wohin", kandidaten);
});

// Ein Angriff durch Hineinlaufen: auf dem Zielfeld steht ein Wesen, das der Befehl angreift
function istAngriff(spiel, akteur, befehl) {
  if (befehl?.art !== "bewegen" || !kannAngreifen(spiel, akteur)) return false;
  const wesenDort = wesenAufFeld(spiel, { x: akteur.position.x + befehl.dx, y: akteur.position.y + befehl.dy })[0];
  return Boolean(wesenDort) && (befehl.angreifen === true || feindlich(spiel, akteur, wesenDort));
}

// Befehle des Fernkampfs, die daneben_schlagen auf ein Feld neben dem Ziel lenkt
const FERNKAMPFBEFEHLE = ["schiessen", "werfen"];

// Das Feld, auf das ein Befehl des Fernkampfs zielt, oder null
function zielfeldVon(spiel, ziel) {
  if (Number.isInteger(ziel?.id)) return spiel.zustand.entitaeten[ziel.id]?.position ?? null;
  return Number.isInteger(ziel?.x) && Number.isInteger(ziel?.y) ? ziel : null;
}

// Schuss oder Wurf auf ein Nachbarfeld des Ziels, unter den Feldern, die der Befehl zulässt
function danebenGezielt(spiel, akteur, befehl) {
  const zielfeld = zielfeldVon(spiel, befehl.ziel);
  if (!zielfeld) return befehl;
  const befehlsart = holen("befehle", befehl.art);
  const kandidaten = verrutschteZiele(spiel, akteur, { x: zielfeld.x, y: zielfeld.y })
    .filter((feld) => feld.x !== akteur.position.x || feld.y !== akteur.position.y)
    .map((feld) => ({ ...befehl, ziel: feld }))
    .filter((kandidat) => !befehlsart.pruefen(spiel, akteur, kandidat));
  if (!kandidaten.length) return befehl;
  melden(spiel, "daneben_gezielt", { wer: bezugAuf(akteur) });
  return wurfAuswahl(spiel, "daneben_zielen_wohin", kandidaten);
}

veraendererAnmelden("daneben_schlagen", { chance: "ganzzahl" }, (spiel, akteur, befehl, parameter, staerkeProzent) => {
  const fernkampf = FERNKAMPFBEFEHLE.includes(befehl?.art) && befehl.ziel !== undefined;
  if (!fernkampf && !istAngriff(spiel, akteur, befehl)) return befehl;
  if (!trittEin(spiel, "daneben_schlagen", prozentVon(parameter.chance, staerkeProzent))) return befehl;
  if (fernkampf) return danebenGezielt(spiel, akteur, befehl);
  const bewegen = holen("befehle", "bewegen");
  const kandidaten = verrutschteZiele(spiel, akteur, { dx: befehl.dx, dy: befehl.dy })
    .map(({ dx, dy }) => {
      const wesenDort = wesenAufFeld(spiel, { x: akteur.position.x + dx, y: akteur.position.y + dy })[0];
      return wesenDort ? { art: "bewegen", dx, dy, angreifen: true } : { art: "bewegen", dx, dy, insLeere: true };
    })
    .filter((kandidat) => !bewegen.pruefen(spiel, akteur, kandidat));
  if (!kandidaten.length) return befehl;
  melden(spiel, "daneben_geschlagen", { wer: bezugAuf(akteur) });
  return wurfAuswahl(spiel, "daneben_schlagen_wohin", kandidaten);
});
