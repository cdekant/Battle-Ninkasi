// Gefundene Rezepte des Probeinhalts (siehe docs/Sude.md, Nebel und Rezepte): Zutaten im Verhältnis zu den Portionen, Verfahren,
// Kultur, ein Kniff und die freien EP beim ersten Gelingen; gelehrt von der Tontafel (datenproben/zutaten.js). Zahlen
// vorläufig.
//   kniff: { bonus?, effekt? }: bonus sind Prozentpunkte auf das Budget der Wirkung, effekt wirkt beim Trinken zusätzlich
// Ein Rezept des Absuds nennt richtung und pol statt zielgebiet, verfahren und kultur; die Zutaten müssen zu der Richtung
// führen (die Datenprüfung sagt es sonst)
//   kniff: { absicht?, misslingen?, staerke?, effekt? }: absicht und misslingen sind Punkte auf deren Chance, staerke
//   Stufen auf die Stärke, effekt wirkt beim Trinken und Werfen eines gelungenen zusätzlich
export default {
  // eine Portion aus zwei Bierbroten und einer Dattel als Kniff: dunkel und röstig, mit der wilden Hefe vom Start; es
  // trifft sein eigenes kleines Zielgebiet im dunklen Bier (datenproben/zielgebiete.js)
  dunkles_bier: {
    text: "rezept.dunkles_bier", zielgebiet: "dattelbier", portionen: 1,
    zutaten: [{ typ: "bierbrot", menge: 2 }, { typ: "datteln", menge: 1 }],
    verfahren: { maische: "warm", gewuerz: "frueh" }, kultur: "wilde_hefe",
    kniff: { bonus: 20 }, ep: 100,
  },
  // Essig mit Honig: der Honig gibt Mächtigkeit, der Essig die Säure; schützt als Elixier vor Säure
  saeureschutz: {
    text: "rezept.saeureschutz", richtung: "saeure", pol: "elixier", portionen: 1,
    zutaten: [{ typ: "essig", menge: 2 }, { typ: "honig", menge: 1 }],
    kniff: { absicht: 15, staerke: 1 }, ep: 50,
  },
};
