// Richtungen des Absuds im Probeinhalt (siehe docs/Sude.md, Absud; Spieldesign in docs/Brauen.md, Absud): eine
// Schadensart oder ein anderes Feld der Wirkung, je mit zwei Polen; Zahlen vorläufig. Die Reihenfolge entscheidet bei
// Gleichstand der Punkte.
//   elixier, gift: { abstufungen: [{ ab, zustand }] }; es gilt die höchste Abstufung, deren ab den Grad des
//   Absuds erreicht; Das Misslingen steigt mit dem Grad (daten/regeln.js misslingenJeGrad), nicht je Abstufung
//   Das Getränk je Pol ist ein Gegenstand mit absud: { richtung, pol } (datenproben/absude.js).
export default {
  feuer: {
    text: "absudrichtung.feuer",
    elixier: { abstufungen: [{ ab: 1, zustand: "feuerschutz" }, { ab: 4, zustand: "feuerfest" }] },
    gift: { abstufungen: [{ ab: 1, zustand: "brennend" }] },
  },
  saeure: {
    text: "absudrichtung.saeure",
    elixier: { abstufungen: [{ ab: 1, zustand: "saeureschutz" }] },
    gift: { abstufungen: [{ ab: 1, zustand: "veraetzt" }] },
  },
  sicht: {
    text: "absudrichtung.sicht",
    elixier: { abstufungen: [{ ab: 1, zustand: "hellsicht" }] },
    gift: { abstufungen: [{ ab: 1, zustand: "trugbilder" }] },
  },
};
