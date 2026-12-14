// Zustände des Grundgerüsts (Aufbau siehe src/systeme/zustaende.js); was nur der Probeinhalt braucht, steht in
// datenproben/zustaende.js. Alle Zahlen vorläufig.
export default {
  // Filmriss (daten/effekte.js): die KI wartet für Ninkasi ab, die Anzeige lässt die Zeit sichtbar vergehen
  // (Einstellung gefuehrteZuegeBestaetigen); 5000 Zeiteinheiten, etwa 40 Züge Ninkasis
  filmriss: { text: "zustand.filmriss", dauer: 5000, ki: { modul: "abwarten" } },
  // Süße eines Suds (regeln.brauen.wirkungen): je Welttick 1 LP, die Dauer setzt der Sud; jeder Schluck läuft für sich
  // milde Krankheit aus der trüben Brühe eines misslungenen Absuds (daten/sude.js)
  unwohl: { text: "zustand.unwohl", adjektiv: "adjektiv.unwohl", dauer: 2000, modifikatoren: [{ ziel: "genauigkeit", art: "plus", betrag: -5 }, { ziel: "ausweichen", art: "plus", betrag: -2 }] },
  // Blutung (daten/skills.js, kurze_klingen_goettlich): je Stapel 1 Schnittschaden je Welttick an der Rüstung vorbei,
  // bis 10 Stapel; jeder neue Stapel setzt die Dauer wieder auf 300 (3 Weltticks); immun ist ein Wesen mit
  // immunGegenZustaende: ["blutung"]
  blutung: {
    text: "zustand.blutung", adjektiv: "adjektiv.blutend", tags: ["blutung", "ignoriert_ruestung"],
    stapel: "aufaddieren", hoechstStapel: 10, dauer: 300, jeTick: "bluten",
  },
  // Schwachstelle (daten/skills.js, praezision_goettlich): -30 % Rüstung für 300 Zeiteinheiten (3 Weltticks), für jede
  // Angreiferin; ein neuer Krit setzt die Dauer wieder auf 300
  verwundbar: {
    text: "zustand.verwundbar", adjektiv: "adjektiv.verwundbar", dauer: 300,
    modifikatoren: [{ ziel: "ruestung", art: "prozent", betrag: -30 }],
  },
  // Betäubung (src/systeme/betaeubung.js), die Dauer setzt der Baustein betaeuben; wehrlos bis zum nächsten Zug;
  // der Tag betaeubung für Modifikatoren auf dauer.zustand (Rauschkraft, Meister)
  betaeubt: { text: "zustand.betaeubt", adjektiv: "adjektiv.betaeubt", tags: ["kontrolle", "wehrlos", "betaeubung"] },
  // Sprint (daten/faehigkeiten.js): Bewegen in der halben Zeit, der Pegel sinkt doppelt so schnell; das Set Sprint
  // (daten/skills.js) verstärkt das Bewegen und mildert den Abbau mit hat_zustand sprint, verlängert über den Tag sprint
  sprint: {
    text: "zustand.sprint", tags: ["sprint"], dauer: 750,
    modifikatoren: [{ ziel: "kosten.bewegen", art: "prozent", betrag: -50 }, { ziel: "abbau.pegel", art: "prozent", betrag: 100 }],
  },
  gestaerkt: { text: "zustand.gestaerkt", stapel: "einzeln", hoechstStapel: 10, jeTick: "gestaerkt_heilen" },
};
