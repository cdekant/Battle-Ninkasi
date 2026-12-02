// Eigenheiten der Charaktererstellung (src/systeme/eigenheiten.js, siehe docs/Wesen.md, Skills und Lernen): Makel
// bringen Punkte für die Eigenschaften, Vorzüge kosten welche; was eine Eigenheit tut, steht in ihrem Zustand
// (datenproben/zustaende.js). Vorläufig, als Probe.
export default {
  // Aldehyd-Dehydrogenase-Mangel: der Pegel baut sich nicht von selbst ab, Ninkasi hängt früh im
  // hohen Pegel; ein Vorzug mit Preis (docs/Charakter.md, Charaktererstellung)
  aldh_mangel: { text: "eigenheit.aldh_mangel", beschreibung: "eigenheit.aldh_mangel.beschreibung", punkte: -3, zustand: "aldh_mangel" },
};
