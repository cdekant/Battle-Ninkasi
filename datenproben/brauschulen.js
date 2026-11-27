// Brauschulen des Probeinhalts (siehe docs/Sude.md, Brauschulen; Spieldesign in docs/Brauen.md, Brauschulen); Ninkasi
// beginnt ohne Schule und lernt beide von Tontafeln im Keller; Zahlen vorläufig
//   aromen: kommen zum Profil dazu; modifikatoren: wirken nur beim Brauen mit dieser Schule (ihr Name als Tag)
export default {
  // die Brauweise Ninkasis: verlässlicher im Ton, der Sud verdirbt seltener und heilt mehr
  sumerische_tradition: { text: "brauschule.sumerische_tradition", modifikatoren: [{ ziel: "brauen.verderben", art: "plus", betrag: -5 }, { ziel: "brauen.wirkung.lp", art: "prozent", betrag: 10 }] },
  // nur Malz, Hopfen und Hefe: enge Vorschau und ein reines, malziges Profil
  reinheitsgebot: { text: "brauschule.reinheitsgebot", aromen: { malz: 5 }, modifikatoren: [{ ziel: "brauen.unschaerfe", art: "prozent", betrag: -20 }] },
};
