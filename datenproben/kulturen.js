// Kulturen des Probeinhalts (siehe docs/Sude.md, Profil); Zahlen vorläufig
//   vergaerung: Prozent der Stammwürze, die vergärt (vor der Maische); vertraegt: höchster Alkohol in Zehnteln Vol.-%;
//   aromen: kommen zum Profil dazu; verderben: Punkte auf die Chance, dass ein Sud verdirbt; gaerungsart: eine aus
//   regeln.brauen.gaerungsarten (Bedingungen der Zielgebiete); modifikatoren: auf die Wirkung der Sude mit ihr
//   (brauen.wirkung, brauen.wirkung.<name>, src/systeme/brauen.js)
export default {
  // die erste Kultur Ninkasis, von der wilden Hefe im Keller (datenproben/gegner.js): vergärt schwächer, verträgt wenig
  // Alkohol, bringt Frucht und Säure, verdirbt leichter
  wilde_hefe: { text: "kultur.wilde_hefe", vergaerung: 60, vertraegt: 60, aromen: { frucht: 10, saeure: 10 }, verderben: 5, gaerungsart: "spontan" },
  bierhefe: { text: "kultur.bierhefe", vergaerung: 75, vertraegt: 90, aromen: { frucht: 10 }, gaerungsart: "obergaerig" },
  // Milchsäurebakterien verstärken die MP ihrer Sude
  milchsaeure: { text: "kultur.milchsaeure", vergaerung: 20, vertraegt: 20, aromen: { saeure: 50 }, verderben: 5, gaerungsart: "gemischt", modifikatoren: [{ ziel: "brauen.wirkung.mp", art: "prozent", betrag: 20 }] },
  // Kveik gärt heiß und schnell: schnellsud zählt beim Anrühren von Trockenbier einen Tier höher (src/systeme/trockenbier.js)
  kveik: { text: "kultur.kveik", vergaerung: 80, vertraegt: 110, aromen: { frucht: 20 }, schnellsud: 1, gaerungsart: "obergaerig" },
};
