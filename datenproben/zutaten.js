// Zutaten zum Brauen (Daten am Gegenstand: zutat, siehe docs/Sude.md, Profil) und Proben von Kulturen; Zahlen vorläufig
//   extrakt: Zehntel °Plato, wenn ein Stück auf eine Portion kommt; farbe in EBC und bitter in IBU ebenso; aromen:
//   Anteile, die sich nach Menge mitteln
//   vermaelzt: Extrakt, den ein unvermälztes Korn als Malz gäbe (Getreide, göttlich, src/systeme/rohstoffe.js)
//   richtungen, neigung, misslingen, schwierigkeit: Beiträge zum Absud (src/systeme/absud.js); richtungen sind Punkte
//   je Stück, neigung Punkte zum Elixier (minus zum Gift), misslingen Punkte auf die Chance des Misslingens; mit
//   schwierigkeit ist das Kraut zu Beginn unbekannt und zeigt eine Vermutung
//   kultur: wer den Gegenstand aufhebt, gewinnt diese Kultur, der Gegenstand vergeht (src/systeme/brauen.js)
// Die Tontafel lehrt beim Lesen ein Rezept oder eine Brauschule (Baustein rezept_lernen, src/systeme/rezepte.js) und vergeht.
// tags: Art der Zutat für die Bedingungen der Zielgebiete (nurZutaten, src/systeme/sud.js)
// modifikatoren: Zusätze auf die Wirkung (brauen.wirkung, brauen.wirkung.<name>, nur plus und prozent), verdünnt nach
//   Stück je Portion (src/systeme/sud.js zutatenModifikatoren)
// zusatz: { zustand, gehalt } eine feste Wirkung im Sud, Gehalt je Stück auf eine Portion; von verschiedenen
//   Zuständen bleibt der stärkste (src/systeme/sud.js zusatzGehalte, docs/Sude.md, Wirkung)
const zutat = (text, tags, daten) => ({ text, aufhebbar: true, stapelbar: true, gewicht: 500, tags, zutat: daten });
const kulturprobe = (text, kultur) => ({ text, aufhebbar: true, gewicht: 0, kultur });

export default {
  gerstenmalz: zutat("gegenstand.gerstenmalz", ["malz"], { art: "grundstoff", extrakt: 80, farbe: 4, aromen: { malz: 80, suesse: 20 } }),
  emmer: zutat("gegenstand.emmer", ["getreide"], { art: "grundstoff", extrakt: 70, farbe: 3, aromen: { malz: 60, kraeuter: 10, saeure: 10 } }),
  // Bappir: gebackenes Bierbrot, dunkel und röstig
  bierbrot: zutat("gegenstand.bierbrot", ["brot"], { art: "grundstoff", extrakt: 60, farbe: 30, aromen: { malz: 40, roest: 50, suesse: 10 } }),
  datteln: zutat("gegenstand.datteln", ["frucht"], { art: "grundstoff", extrakt: 90, farbe: 12, aromen: { frucht: 60, suesse: 40 } }),
  // Feigen: mit den Datteln verwandt (Tag frucht), damit sich das Dattelbier abwandeln lässt (src/systeme/rezepte.js)
  feigen: zutat("gegenstand.feigen", ["frucht"], { art: "grundstoff", extrakt: 70, farbe: 8, aromen: { frucht: 50, suesse: 40, kraeuter: 10 } }),
  // Granatäpfel: Frucht und Säure füllen beide MP, dafür wenig Extrakt; für das Set Früchte (göttlich)
  granataepfel: zutat("gegenstand.granataepfel", ["frucht"], { art: "grundstoff", extrakt: 50, farbe: 10, aromen: { frucht: 50, saeure: 40, suesse: 10 } }),
  honig: zutat("gegenstand.honig", ["honig"], { art: "grundstoff", extrakt: 100, farbe: 2, aromen: { suesse: 90, kraeuter: 10 } }),
  // Dattelsirup: eingekochter Dattelsaft, zählt als Zucker, nicht als Frucht (regeln.brauen.rohstoffarten)
  dattelsirup: zutat("gegenstand.dattelsirup", ["zucker"], { art: "grundstoff", extrakt: 110, farbe: 20, aromen: { suesse: 70, frucht: 20, roest: 10 } }),
  wacholder: zutat("gegenstand.wacholder", ["gewuerz"], { art: "gewuerz", bitter: 20, aromen: { kraeuter: 80, frucht: 20 } }),
  // Malzsorten bringen ihren Röstgrad mit; unvermälzte Gerste gibt wenig Stärke und bleibt Beigabe
  roestmalz: zutat("gegenstand.roestmalz", ["malz"], { art: "grundstoff", extrakt: 70, farbe: 60, aromen: { malz: 40, roest: 60 } }),
  gerste: zutat("gegenstand.gerste", ["getreide"], { art: "grundstoff", extrakt: 20, vermaelzt: 80, farbe: 2, aromen: { malz: 30, kraeuter: 10 } }),
  // Kräuter für den Absud: Senf brennt, Bilsenkraut verwirrt die Sinne und neigt zum Gift, Kamille besänftigt
  senfsaat: zutat("gegenstand.senfsaat", ["kraut"], { art: "gewuerz", bitter: 10, aromen: { kraeuter: 60 }, richtungen: { feuer: 30 }, schwierigkeit: 30, zusatz: { zustand: "angefeuert", gehalt: 10 } }),
  bilsenkraut: zutat("gegenstand.bilsenkraut", ["kraut"], { art: "gewuerz", aromen: { kraeuter: 80 }, richtungen: { sicht: 30 }, neigung: -30, misslingen: 5, schwierigkeit: 60 }),
  kamille: zutat("gegenstand.kamille", ["kraut"], { art: "gewuerz", aromen: { kraeuter: 50, suesse: 10 }, neigung: 30, schwierigkeit: 20, modifikatoren: [{ ziel: "brauen.wirkung.gestaerkt", art: "prozent", betrag: 20 }], zusatz: { zustand: "gelassen", gehalt: 10 } }),
  // Kümmel: schärft den Geruchssinn; für das Set Kräuter und Würze (göttlich), zwei verschiedene Wirkungen in einem Sud
  kuemmel: zutat("gegenstand.kuemmel", ["kraut"], { art: "gewuerz", aromen: { kraeuter: 70 }, schwierigkeit: 20, zusatz: { zustand: "witterung", gehalt: 10 } }),
  // Proben von Kulturen, bis Kulturen auf anderen Wegen zu gewinnen sind (docs/Systemausbau.md, Punkt 23)
  hefekrug: kulturprobe("gegenstand.hefekrug", "bierhefe"),
  sauerkrug: kulturprobe("gegenstand.sauerkrug", "milchsaeure"),
  kveikring: kulturprobe("gegenstand.kveikring", "kveik"),
  // Rest einer gestorbenen Kulturquelle (regeln.brauen.rest, src/systeme/kulturen.js): die Kultur setzt der Tod, nach
  // 300 Weltticks vergeht er
  hefeschleim: { text: "gegenstand.hefeschleim", aufhebbar: true, gewicht: 0, verdirbt: { nach: 30000, wird: null } },
  tontafel_dunkles_bier: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "rezept_dunkles_bier" } },
  tontafel_saeureschutz: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "rezept_saeureschutz" } },
  // Tontafeln, die eine Brauschule lehren (Baustein brauschule_lernen, src/systeme/brauschulen.js), und vergehen
  tontafel_sumerische_tradition: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "brauschule_sumerische_tradition" } },
  tontafel_spontane_gaerung: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "brauschule_spontane_gaerung" } },
  tontafel_reinheitsgebot: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "brauschule_reinheitsgebot" } },
  // Tontafeln, die eine Fähigkeit der Disziplinen Kontrolle und Furcht lehren
  tontafel_kontrolle_beherrschung: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lehre_kontrolle_beherrschung" } },
  tontafel_kontrolle_zwietracht: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lehre_kontrolle_zwietracht" } },
  tontafel_kontrolle_liebe: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lehre_kontrolle_liebe" } },
  tontafel_qual_pein: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lehre_qual_pein" } },
  tontafel_ortswechsel_blinzeln: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lehre_ortswechsel_blinzeln" } },
  tontafel_psychokinese_fortstossen: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lehre_psychokinese_fortstossen" } },
  tontafel_furcht_schrecken: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lehre_furcht_schrecken" } },
  tontafel_furcht_grauen: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lehre_furcht_grauen" } },
  tontafel_furcht_schreckensglanz: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lehre_furcht_schreckensglanz" } },
  // Tontafeln der Schule Segen und Fluch
  tontafel_segen_kraft: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lehre_segen_kraft" } },
  tontafel_segen_schild: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lehre_segen_schild" } },
  tontafel_segen_erneuerung: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lehre_segen_erneuerung" } },
  tontafel_fluch_schwaeche: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lehre_fluch_schwaeche" } },
  tontafel_fluch_bloesse: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lehre_fluch_bloesse" } },
  // Tontafeln der Schule Beschwörung
  tontafel_beschwoerung_lehmdiener: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lehre_beschwoerung_lehmdiener" } },
  tontafel_beschwoerung_hefeschwarm: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lehre_beschwoerung_hefeschwarm" } },
  // Tontafeln der Schule Hellsicht
  tontafel_hellsicht_karte: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lehre_hellsicht_karte" } },
  tontafel_hellsicht_schaetze: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lehre_hellsicht_schaetze" } },
  tontafel_hellsicht_magie: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lehre_hellsicht_magie" } },
  // Tontafeln, die einen Zauber der Schule Bann lehren (Baustein faehigkeit_lehren)
  tontafel_bann_traegheit: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lehre_bann_traegheit" } },
  tontafel_bann_volltrunkenheit: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lehre_bann_volltrunkenheit" } },
  tontafel_bann_jaehzorn: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lehre_bann_jaehzorn" } },
  tontafel_bann_schlaf: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lehre_bann_schlaf" } },
  tontafel_bann_loesung: { text: "gegenstand.tontafel", aufhebbar: true, gewicht: 300, lesbar: { effekt: "lehre_bann_loesung" } },
};
