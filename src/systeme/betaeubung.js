// Betäubung (siehe docs/Wirkungen.md, Kontrolle): schiebt die nächste Aktion des Ziels hinaus.
// Baustein betaeuben { dauer, zustand, dauerVon? } auf das Ziel:
//   dauerVon: Name eines Modifikatorziels der Quelle; die Dauer ist dann dieser Modifikator auf dauer, mit den Tags
//   des Kontexts (Ohnmacht des Würgens: dauer 0, dauerVon "ohnmacht" mit dem Tag wuergen, Griffe, göttlich); 0 heißt
//   keine Betäubung;
//   die Dauer verrechnet zuerst die Modifikatoren des Ziels auf "dauer.zustand" mit den Tags des Zustands
//   (systeme/zustaende.js zustandsdauer, z.B. Rauschkraft, Meister, mit dem Tag betaeubung), dann läuft sie durch die
//   abnehmende Kontrolle (kontrollDauer), immun heißt: nichts geschieht;
//   eine laufende lange Aktion bricht ab (Grund "betaeubt"); der Eintrag des Ziels in der Warteschlange rückt um die
//   wirksame Dauer nach hinten; handelt das Ziel gerade selbst (kein Eintrag), merkt es sich den Aufschub in aufschub
//   und kern/spiel.js befehlAusfuehren rechnet ihn beim Wiedereinreihen dazu;
//   der Zustand (z.B. betaeubt mit den Tags kontrolle und wehrlos) hält bis zur nächsten Aktion des Ziels, er zeigt die
//   Betäubung an und macht wehrlos; seine Dauer ist schon bemessen und zählt nicht ein zweites Mal als Kontrolle.

import { bausteinAnmelden } from "../kern/bausteine.js";
import { akteurVerschieben } from "../kern/zeit.js";
import { istWesen } from "../kern/zustand.js";
import { modifiziert } from "../kern/werte.js";
import { kontrollDauer, zustandSetzen, zustandsdauer } from "./zustaende.js";
import { aktionAbbrechen } from "./laufendeAktionen.js";

export function betaeuben(spiel, ziel, dauer, zustandName, angaben = {}) {
  const grunddauer = zustandsdauer(spiel, ziel, spiel.daten.zustaende[zustandName], dauer);
  const wirksam = kontrollDauer(spiel, ziel, grunddauer);
  if (wirksam === 0) return 0;
  if (ziel.laufendeAktion) aktionAbbrechen(spiel, ziel, "betaeubt");
  const zustand = spiel.zustand;
  const naechsterZug = akteurVerschieben(zustand, ziel.id, wirksam);
  let bisZumZug = wirksam;
  if (naechsterZug === null) ziel.aufschub = (ziel.aufschub ?? 0) + wirksam;
  else bisZumZug = naechsterZug - zustand.zeit;
  zustandSetzen(spiel, ziel, zustandName, { ...angaben, dauer: Math.max(1, bisZumZug), kontrolleGeprueft: true });
  return wirksam;
}

// Dauer des Bausteins: mit dauerVon über den Modifikator der Quelle
function dauerDesBausteins(spiel, kontext, parameter) {
  if (parameter.dauerVon === undefined) return parameter.dauer;
  const quelle = spiel.zustand.entitaeten[kontext.quelleId];
  return quelle ? modifiziert(spiel, quelle, parameter.dauerVon, parameter.dauer, { gegenueberId: kontext.zielId, tags: kontext.tags || [] }) : parameter.dauer;
}

bausteinAnmelden("betaeuben", { dauer: "ganzzahl", zustand: "zustand", dauerVon: "text?" }, (spiel, kontext, parameter) => {
  const ziel = spiel.zustand.entitaeten[kontext.zielId];
  if (!istWesen(ziel)) return;
  const dauer = dauerDesBausteins(spiel, kontext, parameter);
  if (dauer <= 0) return;
  betaeuben(spiel, ziel, dauer, parameter.zustand, {
    quelleId: kontext.quelleId, urheberId: kontext.urheberId, urheberFraktion: kontext.urheberFraktion, kettentiefe: kontext.kettentiefe,
  });
}, { brauchtZiel: true });
