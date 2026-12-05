// Katalog der Klänge (siehe docs/Anzeige.md, Klang): reine Daten, gelesen von src/anzeige/klangplan.js.
//   klaenge:    { name: { dateien, kanal, lautstaerke, vorrang, einsatz, quellenangabe } }
//     dateien:       Ogg-Dateien in klang/ als Varianten, je Abspielen eine nach dem kosmetischen Zufall
//     kanal:         Regler in den Einstellungen (KANAELE in src/anzeige/klangplan.js)
//     lautstaerke:   Prozent, 100 ist die Datei, wie sie ist
//     vorrang:       0 bis 100; bei zu vielen Stimmen weicht die mit dem kleinsten Vorrang
//     einsatz:       Millisekunden, die der Klang den Takt mindestens aufhält; der Rest klingt neben dem nächsten aus
//     quellenangabe: wer den Klang gemacht und gespielt hat (src/anzeige/quellenangabe.js)
//   zuordnung:  [{ bei, klang }] welche Meldung welchen Klang auslöst; bei ist ein Muster über die Felder der Meldung,
//     Punkte führen in Bezüge ("was.typ"); es gewinnt das passende Muster mit den meisten Feldern
export default {
  klaenge: {
    klappergeschirr: {
      dateien: ["klappergeschirr.ogg"],
      kanal: "effekte",
      lautstaerke: 100,
      vorrang: 60,
      einsatz: 400,
      quellenangabe: { art: "chd", gespielt: [{ wer: "dpd", instrument: "horn" }] },
    },
    saeureduese: {
      dateien: ["saeureduese.ogg"],
      kanal: "effekte",
      lautstaerke: 100,
      vorrang: 60,
      einsatz: 400,
      quellenangabe: { art: "chd", nach: "dem Weihnachtslied „Gloria“", gespielt: [{ wer: "dpd", instrument: "horn" }, { wer: "chd", instrument: "englischhorn" }] },
    },
  },
  zuordnung: [
    { bei: { art: "falle_ausgeloest", "was.typ": "saeureduese", "wer.typ": "ninkasi" }, klang: "saeureduese" },
    { bei: { art: "falle_ausgeloest", "was.typ": "klappergeschirr" }, klang: "klappergeschirr" },
  ],
};
