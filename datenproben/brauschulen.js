// Brauschulen des Probeinhalts (siehe docs/Sude.md, Brauschulen; Spieldesign in docs/Brauen.md, Brauschulen); Ninkasi
// beginnt ohne Schule und lernt sie von Tontafeln im Keller; Zahlen vorläufig
//   aromen: kommen zum Profil dazu; modifikatoren: wirken nur beim Brauen mit dieser Schule (ihr Name als Tag);
//   gaerungsarten, nurZutaten, ausreisser und launen: siehe src/systeme/brauschulen.js
export default {
  // die Brauweise Ninkasis: verlässlicher im Ton, der Sud verdirbt seltener und heilt mehr
  sumerische_tradition: { text: "brauschule.sumerische_tradition", modifikatoren: [{ ziel: "brauen.verderben", art: "plus", betrag: -5 }, { ziel: "brauen.wirkung.lp", art: "prozent", betrag: 10 }] },
  // wilde Hefen aus der Luft: die Hälfte der Sude weicht ab, ohne Skill gleich oft und gleich stark nach oben und unten;
  // der Gehalt 20 der Launen trägt auch den schalen und sauren Sud noch
  spontane_gaerung: {
    text: "brauschule.spontane_gaerung", gaerungsarten: ["spontan"], ausreisser: { chance: 50, praechtig: 50, plus: 50, minus: 50 },
    launen: { gehalt: 20, zustaende: ["gelassen", "angefeuert", "witterung"] },
  },
  // nur Malz und Hefe, später auch Hopfen: enge Vorschau und ein reines, malziges Profil
  reinheitsgebot: {
    text: "brauschule.reinheitsgebot", gaerungsarten: ["obergaerig", "untergaerig"], nurZutaten: ["malz"],
    aromen: { malz: 5 }, modifikatoren: [{ ziel: "brauen.unschaerfe", art: "prozent", betrag: -20 }],
  },
};
