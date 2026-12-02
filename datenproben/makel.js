// Makel der Charaktererstellung (src/systeme/makel.js, siehe docs/Wesen.md, Skills und Lernen): ein Nachteil gegen
// Punkte für die Eigenschaften; was er tut, steht in seinem Zustand (datenproben/zustaende.js). Vorläufig, als Probe.
export default {
  // Aldehyd-Dehydrogenase-Mangel: der Pegel baut sich nicht von selbst ab (docs/Charakter.md, Charaktererstellung)
  aldh_mangel: { text: "makel.aldh_mangel", beschreibung: "makel.aldh_mangel.beschreibung", punkte: 3, zustand: "aldh_mangel" },
};
