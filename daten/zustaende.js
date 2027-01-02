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
  // Getäuscht (daten/skills.js, fechten_meister): -50 % Ausweichen, Blocken und Parieren bis nach dem nächsten
  // Trefferwurf gegen die Trägerin, von wem auch immer, höchstens 200 Zeiteinheiten (2 Weltticks); die
  // Grundverteidigung bleibt, gegen ein Ziel ohne Verteidigung wirkt die Finte nicht
  getaeuscht: {
    text: "zustand.getaeuscht", adjektiv: "adjektiv.getaeuscht", dauer: 200, endetNachAngriff: true,
    modifikatoren: [{ ziel: "ausweichen", art: "prozent", betrag: -50 }, { ziel: "blocken", art: "prozent", betrag: -50 }, { ziel: "parieren", art: "prozent", betrag: -50 }],
  },
  // Aus dem Nichts (daten/skills.js, ortswechsel_meister): Ninkasis Angriffe im Nahkampf sind Hinterhalte
  // (src/systeme/wahrnehmung.js istHinterhalt); 150 Zeiteinheiten ab dem Blinzeln, das selbst 50 davon braucht, bleiben 100:
  // zwei Stiche mit dem Dolch oder ein Schlag mit einer langsamen Waffe
  aus_dem_nichts: { text: "zustand.aus_dem_nichts", dauer: 150, modifikatoren: [{ ziel: "hinterhalt", tag: "nahkampf", art: "plus", betrag: 1 }] },
  // Mordserie (daten/skills.js, dolch_goettlich): Stiche mit dem Dolch sind Hinterhalte wie bei Aus dem Nichts, andere
  // Angriffe nicht; 150 Zeiteinheiten ab dem tödlichen Stich, dessen eigene Zeit davon abgeht, bleiben zwei Stiche; jeder
  // weitere Tod durch den Dolch kann sie erneuern
  mordserie: { text: "zustand.mordserie", dauer: 150, modifikatoren: [{ ziel: "hinterhalt", tag: "dolch", art: "plus", betrag: 1 }] },
  // Festgenagelt (daten/skills.js, bogen_geselle): kein Schritt, alles andere bleibt, nicht wehrlos; hält auch aus der
  // Ferne, anders als festgehalten; als Kontrolle bei Wiederholung kürzer (regeln.kontrolle): 300, 150, 75, dann nicht
  festgenagelt: {
    text: "zustand.festgenagelt", adjektiv: "adjektiv.festgenagelt", tags: ["kontrolle"], dauer: 300, bewegung: "unbeweglich",
  },
  // Pfeil auf der Sehne (daten/skills.js, bogen_goettlich): Schüsse mit dem Bogen in der halben Zeit, 100 Zeiteinheiten
  // ab dem tödlichen Schuss; er selbst zählt schon dazu, denn die Zeitkosten stehen erst nach seiner Wirkung fest
  pfeil_auf_der_sehne: { text: "zustand.pfeil_auf_der_sehne", dauer: 100, modifikatoren: [{ ziel: "kosten.schiessen", tag: "bogen", art: "prozent", betrag: -50 }] },
  // Kraftfeld (daten/skills.js, psychokinese_goettlich): fängt kurz Schaden ab (src/systeme/puffer.js), weniger und kürzer
  // als der Schild der Schule Segen und Fluch, dafür ohne eigene Aktion
  kraftfeld: { text: "zustand.kraftfeld", dauer: 300, fasst: 10 },
  // Gedankenband (daten/skills.js, telepathie_goettlich): Ninkasi spürt die Trägerin wie ein Wesen mit Psi durch Wände und
  // trifft sie telepathisch ohne Sicht (src/systeme/telepathie.js); jeder neue Treffer setzt die Dauer wieder auf 1000
  gedankenband: { text: "zustand.gedankenband", tags: ["telepathie"], dauer: 1000 },
  // Fremde Augen (Technik der Hellsicht, göttlich; daten/faehigkeiten.js): Ninkasi sieht, was die Trägerin sieht
  // (src/systeme/sicht.js), an so vielen Wesen zugleich, wie fremdeAugen sagt, das älteste Band weicht dem neuen
  fremde_augen: { text: "zustand.fremde_augen", tags: ["hellsicht"], dauer: 1000, hoechstensJeQuelle: "fremdeAugen" },
  // Letzter Stand (src/systeme/letzterstand.js, Set Letzter Stand): nach der Rettung fängt er jeden weiteren Tod ab und
  // lässt die Trägerin bei 1 LP, bis nach ihrer nächsten eigenen Aktion (endetNachZug), auch ein erzwungenes Warten
  // zählt; ohne Dauer, ohne Tags, so kürzt und löst ihn nichts
  letzter_stand: { text: "zustand.letzter_stand", endetNachZug: true, ersatz: [{ bei: "vor_tod", effekt: "standhalten" }] },
  // Betäubung (src/systeme/betaeubung.js), die Dauer setzt der Baustein betaeuben; wehrlos bis zum nächsten Zug;
  // der Tag betaeubung für Modifikatoren auf dauer.zustand (Rauschkraft, Meister)
  betaeubt: { text: "zustand.betaeubt", adjektiv: "adjektiv.betaeubt", tags: ["kontrolle", "wehrlos", "betaeubung"] },
  // Umgeworfen (Trunkene Faust, Meister; später die Würfe des Ringens): wie betäubt über den Baustein betaeuben, wehrlos
  // bis zum nächsten Zug, aber ohne den Tag betaeubung, so kürzt ihn Rauschkraft (Meister) nicht
  umgeworfen: { text: "zustand.umgeworfen", adjektiv: "adjektiv.umgeworfen", tags: ["kontrolle", "wehrlos"] },
  // Ohnmächtig (Würgen bis Stapel 5 mit Griffe, göttlich; daten/effekte.js wuergen_ohnmacht): wie betäubt über den
  // Baustein betaeuben, die Dauer aus dem Modifikator ohnmacht der Würgenden; der Tag betaeubung wie bei betaeubt
  ohnmaechtig: { text: "zustand.ohnmaechtig", adjektiv: "adjektiv.ohnmaechtig", tags: ["kontrolle", "wehrlos", "betaeubung"] },
  // Festhalten (Fähigkeit festhalten in daten/faehigkeiten.js, Griffe von Gegnern; siehe docs/Wirkungen.md, Kontrolle):
  // der Tag festhalten für Modifikatoren auf zustandsdauer_gesetzt der Haltenden (Ringen, Geselle);
  // kein Schritt, Angreifen, Werfen, Schießen und Wirken bleiben; Ausweichen -2, nicht wehrlos; endet nach 300
  // (3 Weltticks), mit dem Tod der Haltenden oder sobald sie weiter als 2 Felder entfernt steht, wer von daneben hält,
  // sobald sie einen Schritt weggeht; als Kontrolle bei Wiederholung kürzer; eine Quelle hält eines auf einmal; ein
  // Schritt der Gehaltenen ist ein Versuch, sich loszureißen; die Haltende lässt los, wenn sie eine Waffe anlegt
  // (src/systeme/festhalten.js)
  festgehalten: {
    text: "zustand.festgehalten", adjektiv: "adjektiv.festgehalten", tags: ["kontrolle", "festhalten"],
    dauer: 300, bewegung: "unbeweglich", gebundenAnQuelle: true, endetUeberAbstand: 2, einzigeJeQuelle: true, losreissbar: true, endetMitWaffe: true,
    modifikatoren: [{ ziel: "ausweichen", art: "plus", betrag: -2 }],
  },
  // Gewürgt (Fähigkeit wuergen in daten/faehigkeiten.js, siehe docs/Wirkungen.md, Kontrolle): je Welttick 2 Schaden
  // (stumpf, an der Rüstung vorbei) je Stapel, danach ein Stapel mehr bis 5 (waechst); hält nur, solange die Quelle
  // die Trägerin festhält (endetMit), ohne eigene Dauer; der Tag griff für den Schaden der Griffe (Griffe, Lehrling),
  // wuergen für den Zuwachs und die Obergrenze (Griffe, Geselle und Meister); 300 Zeiteinheiten Halten geben
  // 2 + 4 + 6 = 12 Schaden, 600 (Ringen, Geselle 5) 2 + 4 + 6 + 8 + 10 + 10 = 40; erreicht es Stapel 5, wird die
  // Trägerin ohnmächtig, so lange, wie der Modifikator ohnmacht der Quelle sagt (Griffe, göttlich; ohne ihn gar nicht)
  gewuergt: {
    text: "zustand.gewuergt", adjektiv: "adjektiv.gewuergt", tags: ["griff", "wuergen", "ignoriert_ruestung"],
    hoechstStapel: 5, waechst: true, endetMit: "festgehalten", jeTick: "wuergen_schaden", beiStapel: { stapel: 5, effekt: "wuergen_ohnmacht" },
  },
  // Sprint (daten/faehigkeiten.js): Bewegen in der halben Zeit, der Pegel sinkt doppelt so schnell; das Set Sprint
  // (daten/skills.js) verstärkt das Bewegen und mildert den Abbau mit hat_zustand sprint, verlängert über den Tag sprint
  sprint: {
    text: "zustand.sprint", tags: ["sprint"], dauer: 750,
    modifikatoren: [{ ziel: "kosten.bewegen", art: "prozent", betrag: -50 }, { ziel: "abbau.pegel", art: "prozent", betrag: 100 }],
  },
  // Sammlung (Technik meditieren, src/systeme/meditation.js): ohne Dauer, die Stärke aus dem gefassten Pegel; entlädt
  // sich beim ersten erlittenen Schaden oder bei der ersten Fähigkeit mit dem Tag magie in die Klarheit derselben Stärke
  sammlung: { text: "zustand.sammlung", entlaedtZu: "klarheit", entlaedtBei: "magie" },
  // Klarheit (aus der Sammlung): je Stärke +1 % Schaden und +1 % Dauer gesetzter Zustände für Effekte mit dem Tag
  // magie (zustandsdauer_wirken, src/systeme/zustaende.js); der Tag klarheit für die Dauer (Meditation, Geselle)
  klarheit: {
    text: "zustand.klarheit", tags: ["klarheit"], dauer: 500,
    modifikatoren: [{ ziel: "schaden", tag: "magie", art: "prozent", betrag: 1 }, { ziel: "zustandsdauer_wirken", tag: "magie", art: "prozent", betrag: 1 }],
  },
  gestaerkt: { text: "zustand.gestaerkt", stapel: "einzeln", hoechstStapel: 10, jeTick: "gestaerkt_heilen" },
};
