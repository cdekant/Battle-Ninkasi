// Zustände: zeitlich begrenzte Wirkungen an einer Entität (Aufbau siehe src/systeme/zustaende.js).
// Einträge mit "abstrakt: true" sind Vorlagen, "vorlage" erbt von ihnen.
// Probeinhalt: nur vorläufige Zustände; Zustände des echten Inhalts folgen mit ihm (docs/Systemausbau.md, Punkt 14).
export default {
  // Vorläufig: setzt die Testfähigkeit Ninkasis (daten/effekte.js), damit die Anzeige der Zustände etwas zeigt
  testzustand: { text: "zustand.testzustand", dauer: 500, modifikatoren: [{ ziel: "ausweichen", art: "plus", betrag: -2 }] },
  // Vorläufig: Spüren ohne Licht für eine Weile (src/systeme/sinne.js), aus dem Riechwasser
  witterung: { text: "zustand.witterung", dauer: 20000, modifikatoren: [{ ziel: "reichweiteSpueren", art: "plus", betrag: 5 }] },
  // Vorläufig: Affix mit Adjektiv (ein gereiztes Essigbakterium), aus der Arena essigbakterien, Variante gereizt
  // Vorläufig: Schaum des Schaummonsters (datenproben/faehigkeiten.js, schaumstoss), Bewegen +50 % für zweieinhalb Runden;
  // der Tag verlangsamung lässt ihn vom göttlichen Sprint lösen (daten/skills.js, sprint_goettlich)
  eingeschaeumt: { text: "zustand.eingeschaeumt", adjektiv: "adjektiv.eingeschaeumt", tags: ["verlangsamung"], dauer: 250, modifikatoren: [{ ziel: "kosten.bewegen", art: "prozent", betrag: 50 }] },
  // Vorläufig: Kontrollverlust der Psi (datenproben/risiken.js), Schritte weichen ab und treffen auch Verbündete; als
  // geistige Kontrolle (Tag geist) kürzt ihn Willenskraft (Meister)
  verwirrt: { text: "zustand.verwirrt", adjektiv: "adjektiv.verwirrt", tags: ["kontrolle", "geist"], dauer: 300, befehl: { veraenderer: "abweichen", chance: 50, freundeAngreifen: true } },
  // Zustände der Schule Bann (daten/skills.js): magische Kontrolle, die Magieabwehr (Geselle) kürzt; die Kraft des Banns
  // (Geselle) skaliert ihre Modifikatoren und Chancen, beim Schlaf die Chance, nach einem Angriff weiterzuschlafen
  traegheit: { text: "zustand.traegheit", adjektiv: "adjektiv.traege", tags: ["kontrolle", "bann", "verlangsamung"], dauer: 400, modifikatoren: [{ ziel: "kosten.alle", art: "prozent", betrag: 100 }] },
  // wie Ninkasis Vollrausch ab 32 ‰ (daten/ninkasi.js, rausch), ohne Filmriss; andere Wesen haben keinen Pegel
  volltrunken: {
    text: "zustand.volltrunken", adjektiv: "adjektiv.volltrunken", tags: ["kontrolle", "bann"], dauer: 400,
    befehl: [{ veraenderer: "abweichen", chance: 30, nurSchritte: true }, { veraenderer: "daneben_schlagen", chance: 30 }],
    modifikatoren: [{ ziel: "genauigkeit", art: "plus", betrag: -20 }],
  },
  // greift das nächste Wesen an, wer es auch sei; trifft er Ninkasi, führt die KI sie für die Dauer
  jaehzorn: { text: "zustand.jaehzorn", adjektiv: "adjektiv.jaehzornig", tags: ["kontrolle", "bann"], dauer: 300, ki: { modul: "jagen", trifft: "wesen" }, modifikatoren: [{ ziel: "schaden", art: "prozent", betrag: 20 }] },
  schlaf: { text: "zustand.schlaf", adjektiv: "adjektiv.schlafend", tags: ["kontrolle", "bann", "wehrlos"], dauer: 400, handlungsunfaehig: true, endetNachAngriff: true },
  // An den Beschworenen Ninkasis (Schule Beschwörung, daten/skills.js): läuft er ab, verschwinden sie
  beschworen: { text: "zustand.beschworen", tags: ["beschwoerung"], dauer: 300, gebundenAnQuelle: true, beimEnde: "beschworene_verschwinden" },
  // Zustände der Schule Hellsicht (daten/skills.js, src/systeme/hellsicht.js) an Ninkasi; Umkreis in Feldern, mit der Kraft
  hellsicht_karte: { text: "zustand.hellsicht_karte", tags: ["hellsicht"], dauer: 500, modifikatoren: [{ ziel: "hellsichtKarte", art: "plus", betrag: 15 }] },
  hellsicht_schaetze: { text: "zustand.hellsicht_schaetze", tags: ["hellsicht"], dauer: 500, modifikatoren: [{ ziel: "hellsichtSchaetze", art: "plus", betrag: 15 }] },
  hellsicht_magie: { text: "zustand.hellsicht_magie", tags: ["hellsicht"], dauer: 500, modifikatoren: [{ ziel: "hellsichtMagie", art: "plus", betrag: 15 }] },
  // Zustände der Schule Segen und Fluch (daten/skills.js), keine Kontrolle; Flüche kürzt die Magieabwehr (Meister). Die
  // Kraft (Geselle) skaliert Beträge, Heilung und was der Schild fasst (src/systeme/puffer.js)
  kraftsegen: { text: "zustand.kraftsegen", tags: ["segen"], dauer: 1000, modifikatoren: [{ ziel: "schaden", art: "prozent", betrag: 40 }] },
  schildsegen: { text: "zustand.schildsegen", tags: ["segen"], dauer: 1000, fasst: 15 },
  erneuerung: { text: "zustand.erneuerung", tags: ["segen"], dauer: 1000, jeTick: "segen_erneuerung_heilen" },
  schwaeche: { text: "zustand.schwaeche", adjektiv: "adjektiv.geschwaecht", tags: ["fluch"], dauer: 1000, modifikatoren: [{ ziel: "schaden", art: "prozent", betrag: -40 }] },
  bloesse: { text: "zustand.bloesse", adjektiv: "adjektiv.entbloesst", tags: ["fluch"], dauer: 1000, modifikatoren: [{ ziel: "ruestung", art: "prozent", betrag: -50 }] },
  // Zustände der Furcht (daten/skills.js): geistige Kontrolle, die Willenskraft (Meister) kürzt. Schrecken treibt in die
  // Flucht, bis die Trägerin angegriffen wird; die Kraft (Meister) ist die Chance, dass er weiterhält. Grauen schwächt,
  // seine Beträge skalieren mit der Kraft
  schrecken: { text: "zustand.schrecken", adjektiv: "adjektiv.verschreckt", tags: ["kontrolle", "geist", "furcht"], dauer: 400, ki: { modul: "fliehen" }, endetNachAngriff: true },
  grauen: {
    text: "zustand.grauen", adjektiv: "adjektiv.grauenerfuellt", tags: ["kontrolle", "geist", "furcht"], dauer: 400,
    modifikatoren: [{ ziel: "genauigkeit", art: "plus", betrag: -20 }, { ziel: "schaden", art: "prozent", betrag: -20 }],
  },
  // Zustände der Kontrolle (daten/skills.js): geistige Kontrolle, die Willenskraft (Meister) kürzt. Beherrschte kämpfen für
  // die Urheberin, Zerstrittene gegen alle, beide härter, der Betrag skaliert mit der Kraft (Meister); Verliebte greifen
  // die Urheberin nicht an, bis jemand sie angreift, die Kraft ist die Chance, dass die Liebe weiterhält
  beherrschung: { text: "zustand.beherrschung", adjektiv: "adjektiv.beherrscht", tags: ["kontrolle", "geist", "gedankenkontrolle"], dauer: 400, fraktion: "urheber", modifikatoren: [{ ziel: "schaden", art: "prozent", betrag: 40 }] },
  zwietracht: { text: "zustand.zwietracht", adjektiv: "adjektiv.zerstritten", tags: ["kontrolle", "geist", "gedankenkontrolle"], dauer: 400, fraktion: "eigene", modifikatoren: [{ ziel: "schaden", art: "prozent", betrag: 40 }] },
  liebe: { text: "zustand.liebe", adjektiv: "adjektiv.verliebt", tags: ["kontrolle", "geist", "gedankenkontrolle"], dauer: 800, friede: true, endetNachAngriff: true },
  // schützt die Trägerin: wer sie trifft, erschrickt oft; ohne den Tag furcht, sonst steckte er selbst an
  schreckensglanz: {
    text: "zustand.schreckensglanz", dauer: 600,
    ausloeser: [{ bei: "nach_treffer", rolle: "ziel", ziel: "quelle", effekt: "furcht_schreckensglanz_abwehr", chance: 50 }],
  },
  // Zustand der Qual (daten/skills.js): wächst je Welttick und schadet dem Geist je Stapel
  pein: { text: "zustand.pein", adjektiv: "adjektiv.gepeinigt", tags: ["psi", "qual"], dauer: 500, hoechstStapel: 2, waechst: true, jeTick: "qual_pein_schaden" },
  // Absud (datenproben/absudrichtungen.js): Dauer und Stärke setzt der Absud; Beträge je Stärke 1; brennend und veraetzt
  // tragen ihre Schadensart als Tag, als Folgeschaden kürzt sie die Abhärtung (src/systeme/zustaende.js, zustandsdauer)
  feuerschutz: { text: "zustand.feuerschutz", modifikatoren: [{ ziel: "widerstand", tag: "feuer", art: "plus", betrag: 10 }, { ziel: "schaden", tag: "feuer", art: "prozent", betrag: 10 }] },
  feuerfest: { text: "zustand.feuerfest", modifikatoren: [{ ziel: "immunitaet", tag: "feuer", art: "plus", betrag: 1 }] },
  brennend: { text: "zustand.brennend", adjektiv: "adjektiv.brennend", tags: ["feuer"], jeTick: "absud_brennen", modifikatoren: [{ ziel: "widerstand", tag: "feuer", art: "plus", betrag: -10 }] },
  saeureschutz: { text: "zustand.saeureschutz", modifikatoren: [{ ziel: "widerstand", tag: "saeure", art: "plus", betrag: 10 }, { ziel: "schaden", tag: "saeure", art: "prozent", betrag: 10 }] },
  veraetzt: { text: "zustand.veraetzt", adjektiv: "adjektiv.veraetzt", tags: ["saeure"], jeTick: "absud_aetzen", modifikatoren: [{ ziel: "widerstand", tag: "saeure", art: "plus", betrag: -10 }] },
  hellsicht: { text: "zustand.hellsicht", modifikatoren: [{ ziel: "reichweiteSicht", art: "plus", betrag: 1 }, { ziel: "sichtImFinstern", art: "plus", betrag: 1 }] },
  trugbilder: { text: "zustand.trugbilder", adjektiv: "adjektiv.verwirrt", modifikatoren: [{ ziel: "genauigkeit", art: "plus", betrag: -5 }, { ziel: "reichweiteSicht", art: "plus", betrag: -1 }] },
  // Zusätze der Kräuter im Sud (datenproben/zutaten.js, docs/Sude.md, Wirkung): die Stärke skaliert die Modifikatoren
  gelassen: { text: "zustand.gelassen", dauer: 3000, modifikatoren: [{ ziel: "ausweichen", art: "plus", betrag: 1 }] },
  angefeuert: { text: "zustand.angefeuert", dauer: 3000, modifikatoren: [{ ziel: "schaden", art: "prozent", betrag: 10 }] },
  // Eigenheit der Charaktererstellung (datenproben/eigenheiten.js): ohne Dauer; der Pegel baut sich nicht von selbst ab,
  // nur Fähigkeiten und Getränke senken ihn (hoechstens 0 gewinnt auch gegen Skills auf abbau.pegel)
  aldh_mangel: { text: "zustand.aldh_mangel", tags: ["eigenheit"], modifikatoren: [{ ziel: "abbau.pegel", art: "hoechstens", betrag: 0 }] },
  gereizt: { text: "zustand.gereizt", adjektiv: "adjektiv.gereizt", modifikatoren: [{ ziel: "ausweichen", art: "plus", betrag: -1 }] },
  // Merkmale der Kulturen (src/systeme/kulturen.js) als Affixe der wilden Hefe: verändern das Wesen über modifikatoren
  // und seine Kultur über kulturmerkmal; vorläufig
  uebervergaerend: {
    text: "zustand.uebervergaerend", adjektiv: "adjektiv.uebervergaerend",
    modifikatoren: [{ ziel: "kosten.bewegen", art: "prozent", betrag: -40 }, { ziel: "lp", art: "plus", betrag: 4 }],
    kulturmerkmal: [{ art: "plus", feld: "vergaerung", wert: 20 }, { art: "plus", feld: "vertraegt", wert: 40 }],
  },
  sauer: {
    text: "zustand.sauer", adjektiv: "adjektiv.sauer",
    modifikatoren: [{ ziel: "schaden", art: "plus", betrag: 1 }],
    kulturmerkmal: [{ art: "aroma", achse: "saeure", wert: 25 }, { art: "plus", feld: "verderben", wert: 5 }, { art: "modifikator", modifikator: { ziel: "brauen.wirkung.mp", art: "prozent", betrag: 10 } }],
  },
  // nur durch Mutation beim Brauen (Hefen und Kulturen, göttlich), darum ohne Wirkung auf ein Wesen
  fruchtig: { text: "zustand.fruchtig", adjektiv: "adjektiv.fruchtig", kulturmerkmal: [{ art: "aroma", achse: "frucht", wert: 20 }] },
  phenolisch: { text: "zustand.phenolisch", adjektiv: "adjektiv.phenolisch", kulturmerkmal: [{ art: "aroma", achse: "kraeuter", wert: 20 }] },
};
