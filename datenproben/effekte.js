// Effekte des Probeinhalts aus Grundbausteinen (src/kern/bausteine.js); die des Grundgerüsts in daten/effekte.js.
export default {
  // Säure frisst an angelegter Rüstung (Baustein abnutzen, src/systeme/verschleiss.js)
  biss_klein: {
    schritte: [{ baustein: "schaden", art: "saeure", wuerfel: "2W3" }, { baustein: "abnutzen", art: "saeure", menge: 1 }],
  },
  biss_mittel: {
    schritte: [{ baustein: "schaden", art: "saeure", wuerfel: "1W6+2" }, { baustein: "abnutzen", art: "saeure", menge: 1 }],
  },
  // Normwesen (datenproben/gegner.js): mittlerer Schaden 4, 5,5, 8, 11 und 16,5 gegen 100 LP
  normschlag_1: { schritte: [{ baustein: "schaden", art: "stumpf", wuerfel: "2W3" }] },
  normschlag_2: { schritte: [{ baustein: "schaden", art: "stumpf", wuerfel: "1W6+2" }] },
  normschlag_3: { schritte: [{ baustein: "schaden", art: "stumpf", wuerfel: "2W6+1" }] },
  // Angriff der Psi-Jägerin, Stärke 3 mit Psi statt stumpf; Gedankenstich Ninkasis, eine Psi-Fähigkeit nach der Norm
  gedankenpeitsche: { schritte: [{ baustein: "schaden", art: "psi", wuerfel: "2W6+1" }] },
  // der Gedankenstich würfelt gegen die Willenskraft des Ziels, damit er kritten kann (Schärfe, daten/skills.js)
  gedankenstich: { schritte: [{ baustein: "trefferwurf", genauigkeit: 70, gegen: "willenskraft", effekt: "gedankenstich_treffer" }] },
  gedankenstich_treffer: { schritte: [{ baustein: "schaden", art: "psi", wuerfel: "2W6" }] },
  normschlag_4: { schritte: [{ baustein: "schaden", art: "stumpf", wuerfel: "2W8+2" }] },
  normschlag_5: { schritte: [{ baustein: "schaden", art: "stumpf", wuerfel: "3W8+3" }] },
  // Vorläufige Fähigkeit Ninkasis (daten/faehigkeiten.js)
  testfaehigkeit: {
    schritte: [{ baustein: "trefferwurf", genauigkeit: 70, effekt: "testfaehigkeit_treffer" }],
  },
  testfaehigkeit_treffer: {
    schritte: [{ baustein: "schaden", art: "magie", wuerfel: "1W6+1" }, { baustein: "zustand_setzen", zustand: "testzustand" }],
  },
  // Fähigkeiten des Testgegners fernkaempfer_test (daten/faehigkeiten.js); vorläufig
  saeurespritzer: {
    schritte: [{ baustein: "trefferwurf", genauigkeit: 70, effekt: "saeurespritzer_treffer" }],
  },
  saeurespritzer_treffer: {
    schritte: [{ baustein: "schaden", art: "saeure", wuerfel: "1W4+1" }, { baustein: "abnutzen", art: "saeure", menge: 1 }],
  },
  // Prüfexplosion (datenproben/faehigkeiten.js): Stärke 3 der Normierung im Treffer (2W6+1), wer ausweicht, nimmt
  // den halben Schaden (1W6); Entrinnen mindert oder streicht ihn
  pruefexplosion: { schritte: [{ baustein: "trefferwurf", genauigkeit: 47, effekt: "pruefexplosion_voll", sonst: "pruefexplosion_halb" }] },
  pruefexplosion_voll: { schritte: [{ baustein: "schaden", art: "feuer", wuerfel: "2W6+1" }] },
  pruefexplosion_halb: { schritte: [{ baustein: "schaden", art: "feuer", wuerfel: "1W6" }] },
  // Schaumstoß des Schaummonsters: schwach, verlangsamt aber (Zustand eingeschaeumt)
  schaumstoss: {
    schritte: [{ baustein: "schaden", art: "stumpf", wuerfel: "1W3" }, { baustein: "zustand_setzen", zustand: "eingeschaeumt" }],
  },
  saeureschwall: {
    schritte: [{ baustein: "schaden", art: "saeure", wuerfel: "2W4" }, { baustein: "abnutzen", art: "saeure", menge: 2 }],
  },
  // Schulterwurf (datenproben/faehigkeiten.js): lässt los (Baustein griff), 1W6 Schaden, ein Feld weg mit 1W6 Aufprall
  // je verbliebenem Feld an einem Hindernis, dann 100 Zeiteinheiten umgeworfen (wehrlos, nach der abnehmenden
  // Kontrolle meist die Hälfte, weil das Festhalten schon zählte)
  schulterwurf: { schritte: [{ baustein: "griff", loesen: true, effekt: "schulterwurf_wurf" }] },
  schulterwurf_wurf: {
    schritte: [
      { baustein: "schaden", art: "stumpf", wuerfel: "1W6" }, { baustein: "stossen", weite: 1, wuerfel: "1W6" },
      { baustein: "betaeuben", dauer: 100, zustand: "umgeworfen" },
    ],
  },
  // Schwanzmonster (datenproben/faehigkeiten.js): der Stoß schiebt ein Feld zurück (1W3 Aufprall, wenn etwas im Weg
  // steht), der Griff hält fest (daten/zustaende.js festgehalten), der Schleim trifft schwach
  schwanzstoss: { schritte: [{ baustein: "trefferwurf", genauigkeit: 47, effekt: "schwanzstoss_treffer" }] },
  schwanzstoss_treffer: { schritte: [{ baustein: "schaden", art: "stumpf", wuerfel: "1W4" }, { baustein: "stossen", weite: 1, wuerfel: "1W3" }] },
  schwanzgriff: { schritte: [{ baustein: "trefferwurf", genauigkeit: 47, effekt: "schwanzgriff_treffer" }] },
  schwanzgriff_treffer: { schritte: [{ baustein: "zustand_setzen", zustand: "festgehalten" }] },
  schleimwurf: { schritte: [{ baustein: "trefferwurf", genauigkeit: 47, effekt: "schleimwurf_treffer" }] },
  schleimwurf_treffer: { schritte: [{ baustein: "schaden", art: "stumpf", wuerfel: "1W6+2" }] },
  // Schleimmonster (datenproben/gegner.js): Umschlingen, mit 25 % ein halber Welttick Betäubung (daten/effekte.js)
  umschlingen: { schritte: [{ baustein: "schaden", art: "stumpf", wuerfel: "2W6" }, { baustein: "zufall", chance: 25, effekt: "umschlingen_betaeubung" }] },
  umschlingen_betaeubung: { schritte: [{ baustein: "betaeuben", dauer: 50, zustand: "betaeubt" }] },
  // Waffen (daten/ausruestung.js); vorläufig
  // stumpf und Feuer zugleich: Rüstung mindert den einen Teil, Abhärtung gegen Hitze den anderen
  fackelschlag: {
    schritte: [{ baustein: "schaden", art: "stumpf", wuerfel: "1W4" }, { baustein: "schaden", art: "feuer", wuerfel: "1W4" }],
  },
  kellenschlag: {
    schritte: [{ baustein: "schaden", art: "stumpf", wuerfel: "1W8+2" }],
  },
  // ein Viertel der Treffer betäubt (betaeubender_schlag in daten/effekte.js)
  hammerschlag: {
    schritte: [{ baustein: "schaden", art: "stumpf", wuerfel: "2W6+3" }, { baustein: "zufall", chance: 25, effekt: "betaeubender_schlag" }],
  },
  // Prüfwaffen für die Arena (datenproben/ausruestung.js, docs/Entwicklung.md, Messwerte); vorläufig
  dolchstich: { schritte: [{ baustein: "schaden", art: "schnitt", wuerfel: "1W6+4" }] },
  pruefschwert_hieb: { schritte: [{ baustein: "schaden", art: "schnitt", wuerfel: "1W6+15" }] },
  pruefspeer_stoss: { schritte: [{ baustein: "schaden", art: "schnitt", wuerfel: "1W8+11" }] },
  pruefzweihaender_schlag: { schritte: [{ baustein: "schaden", art: "stumpf", wuerfel: "3W6+18" }] },
  braupaddel_hieb: { schritte: [{ baustein: "schaden", art: "stumpf", wuerfel: "3W6+12" }] },
  // Anstürmen mit dem Braupaddel (datenproben/faehigkeiten.js): anlaufen, dann ein Angriff mit dem Tag der Fähigkeit
  anstuermen: { schritte: [{ baustein: "anlaufen", effekt: "ansturm_hieb" }] },
  ansturm_hieb: { schritte: [{ baustein: "angreifen", mitTags: true }] },
  // Rundumschlag von Prüfzweihänder und Braupaddel (datenproben/faehigkeiten.js): ein Angriff mit der Waffe gegen jeden Feind
  // daneben, mit dem Tag der Fähigkeit für die Modifikatoren (Zweihand, Meister)
  rundumschlag: { schritte: [{ baustein: "angreifen", mitTags: true }] },
  // Schildschlag des Prüfschilds (datenproben/faehigkeiten.js): wenig Schaden, dann ein Feld weit gestoßen (Aufprall 1W4)
  schildschlag: { schritte: [{ baustein: "trefferwurf", genauigkeit: 80, effekt: "schildschlag_treffer" }] },
  schildschlag_treffer: { schritte: [{ baustein: "schaden", art: "stumpf", wuerfel: "1W4+2" }, { baustein: "stossen", weite: 1, wuerfel: "1W4" }] },
  // Wurfwaffen (datenproben/wurfgegenstaende.js): der Schaden beim Treffer, den Trefferwurf macht das Werfen
  wurfmesser_treffer: { schritte: [{ baustein: "schaden", art: "schnitt", wuerfel: "1W6+2" }] },
  wurfspeer_treffer: { schritte: [{ baustein: "schaden", art: "schnitt", wuerfel: "2W6+3" }] },
  stein_wurf: { schritte: [{ baustein: "schaden", art: "stumpf", wuerfel: "1W4+1" }] },
  // Fernwaffen (datenproben/fernwaffen.js): der Schaden beim Treffer, den Trefferwurf macht der Schuss
  schleuderstein_treffer: { schritte: [{ baustein: "schaden", art: "stumpf", wuerfel: "1W6+6" }] },
  pfeil_treffer: { schritte: [{ baustein: "schaden", art: "schnitt", wuerfel: "2W6+17" }] },
  bolzen_treffer: { schritte: [{ baustein: "schaden", art: "schnitt", wuerfel: "2W8+16" }] },
  kugel_treffer: { schritte: [{ baustein: "schaden", art: "stumpf", wuerfel: "2W6+10" }] },
  druckstoss: { schritte: [{ baustein: "schaden", art: "stumpf", wuerfel: "2W6+8" }, { baustein: "stossen", weite: 2, menge: 3 }] },
  laserstrahl: { schritte: [{ baustein: "schaden", art: "feuer", wuerfel: "2W6+12" }] },
  brandpfeil_glut: { schritte: [{ baustein: "schaden", art: "feuer", wuerfel: "1W6" }] },
  // Fallen (daten/fallen.js); vorläufig
  saeureduese: {
    schritte: [
      { baustein: "schaden", art: "saeure", wuerfel: "2W4" },
      { baustein: "abnutzen", art: "saeure", menge: 2 },
      { baustein: "oberflaeche_setzen", art: "saeure", menge: 4, muster: { art: "kreis", radius: 1 } },
    ],
  },
  klappern: {
    schritte: [{ baustein: "laerm", lautstaerke: 14 }],
  },
  // Feldschichten (daten/schichten.js) und Feuer (regeln.feuer); vorläufig
  saeure_veraetzt: {
    schritte: [{ baustein: "schaden", art: "saeure", wuerfel: "1W3" }],
  },
  co2_benommen: {
    schritte: [{ baustein: "schaden", art: "gift", menge: 1 }],
  },
  co2_ersticken: {
    schritte: [{ baustein: "schaden", art: "gift", wuerfel: "1W6" }],
  },
  brandflasche_zerspringt: {
    tags: ["gebrautes"], // die Alchemie vergrößert auch ihre Fläche (daten/skills.js)
    schritte: [
      { baustein: "oberflaeche_setzen", art: "brand", menge: 4, muster: { art: "kreis", radius: 1 } },
      { baustein: "entzuenden", muster: { art: "kreis", radius: 1 } },
    ],
  },
  // Rückschlag einer Psi-Fähigkeit auf die Wirkende (datenproben/risiken.js), mitStaerke für Selbstbeherrschung; vorläufig
  psi_rueckschlag: {
    schritte: [{ baustein: "schaden", art: "psi", wuerfel: "1W6", mitStaerke: true }],
  },
  // Zauber der Schule Bann (datenproben/faehigkeiten.js) und die Tontafeln, die sie lehren
  bann_traegheit: { schritte: [{ baustein: "trefferwurf", genauigkeit: 70, effekt: "bann_traegheit_treffer" }] },
  bann_traegheit_treffer: { schritte: [{ baustein: "zustand_setzen", zustand: "traegheit" }] },
  bann_volltrunkenheit: { schritte: [{ baustein: "trefferwurf", genauigkeit: 70, effekt: "bann_volltrunkenheit_treffer" }] },
  bann_volltrunkenheit_treffer: { schritte: [{ baustein: "zustand_setzen", zustand: "volltrunken" }] },
  bann_jaehzorn: { schritte: [{ baustein: "trefferwurf", genauigkeit: 70, effekt: "bann_jaehzorn_treffer" }] },
  bann_jaehzorn_treffer: { schritte: [{ baustein: "zustand_setzen", zustand: "jaehzorn" }] },
  bann_schlaf: { schritte: [{ baustein: "trefferwurf", genauigkeit: 70, effekt: "bann_schlaf_treffer" }] },
  bann_schlaf_treffer: { schritte: [{ baustein: "zustand_setzen", zustand: "schlaf" }] },
  bann_loesung: { schritte: [{ baustein: "zustand_entfernen", tag: "kontrolle" }, { baustein: "zustand_entfernen", tag: "verlangsamung" }] },
  // Zauber der Schule Beschwörung (datenproben/faehigkeiten.js) und die Tontafeln, die sie lehren
  beschwoerung_lehmdiener: { schritte: [{ baustein: "beschwoeren", wesen: "lehmdiener", zustand: "beschworen", ersetzt: true, gefolge: true }] },
  lehre_beschwoerung_lehmdiener: { schritte: [{ baustein: "faehigkeit_lehren", faehigkeit: "beschwoerung_lehmdiener" }] },
  beschwoerung_hefeschwarm: { schritte: [{ baustein: "beschwoeren", wesen: "hefeschwaermer", anzahl: 3, zustand: "beschworen", ersetzt: true, gefolge: true }] },
  lehre_beschwoerung_hefeschwarm: { schritte: [{ baustein: "faehigkeit_lehren", faehigkeit: "beschwoerung_hefeschwarm" }] },
  beschworene_verschwinden: { schritte: [{ baustein: "verschwinden" }] },
  // Zauber der Schule Hellsicht (datenproben/faehigkeiten.js) und die Tontafeln, die sie lehren
  hellsicht_karte: { schritte: [{ baustein: "zustand_setzen", zustand: "hellsicht_karte" }] },
  lehre_hellsicht_karte: { schritte: [{ baustein: "faehigkeit_lehren", faehigkeit: "hellsicht_karte" }] },
  hellsicht_schaetze: { schritte: [{ baustein: "zustand_setzen", zustand: "hellsicht_schaetze" }] },
  lehre_hellsicht_schaetze: { schritte: [{ baustein: "faehigkeit_lehren", faehigkeit: "hellsicht_schaetze" }] },
  hellsicht_magie: { schritte: [{ baustein: "zustand_setzen", zustand: "hellsicht_magie" }] },
  lehre_hellsicht_magie: { schritte: [{ baustein: "faehigkeit_lehren", faehigkeit: "hellsicht_magie" }] },
  // Zauber der Schule Segen und Fluch (datenproben/faehigkeiten.js) und die Tontafeln, die sie lehren
  segen_kraft: { schritte: [{ baustein: "zustand_setzen", zustand: "kraftsegen" }] },
  segen_schild: { schritte: [{ baustein: "zustand_setzen", zustand: "schildsegen" }] },
  segen_erneuerung: { schritte: [{ baustein: "zustand_setzen", zustand: "erneuerung" }] },
  segen_erneuerung_heilen: { schritte: [{ baustein: "heilen", wertName: "lp", menge: 3, mitStaerke: true }] },
  fluch_schwaeche: { schritte: [{ baustein: "trefferwurf", genauigkeit: 70, effekt: "fluch_schwaeche_treffer" }] },
  fluch_schwaeche_treffer: { schritte: [{ baustein: "zustand_setzen", zustand: "schwaeche" }] },
  fluch_bloesse: { schritte: [{ baustein: "trefferwurf", genauigkeit: 70, effekt: "fluch_bloesse_treffer" }] },
  fluch_bloesse_treffer: { schritte: [{ baustein: "zustand_setzen", zustand: "bloesse" }] },
  lehre_segen_kraft: { schritte: [{ baustein: "faehigkeit_lehren", faehigkeit: "segen_kraft" }] },
  lehre_segen_schild: { schritte: [{ baustein: "faehigkeit_lehren", faehigkeit: "segen_schild" }] },
  lehre_segen_erneuerung: { schritte: [{ baustein: "faehigkeit_lehren", faehigkeit: "segen_erneuerung" }] },
  lehre_fluch_schwaeche: { schritte: [{ baustein: "faehigkeit_lehren", faehigkeit: "fluch_schwaeche" }] },
  lehre_fluch_bloesse: { schritte: [{ baustein: "faehigkeit_lehren", faehigkeit: "fluch_bloesse" }] },
  // Disziplin Furcht; die Abwehr des Schreckensglanzes kommt aus einem Auslöser, der keine Tags mitgibt, darum trägt sie
  // der Effekt selbst, sonst wirkten Dauer und Kraft des Sets nicht
  furcht_schrecken: { schritte: [{ baustein: "trefferwurf", genauigkeit: 70, gegen: "willenskraft", effekt: "furcht_schrecken_treffer" }] },
  furcht_schrecken_treffer: { schritte: [{ baustein: "zustand_setzen", zustand: "schrecken" }] },
  furcht_grauen: { schritte: [{ baustein: "trefferwurf", genauigkeit: 70, gegen: "willenskraft", effekt: "furcht_grauen_treffer" }] },
  furcht_grauen_treffer: { schritte: [{ baustein: "zustand_setzen", zustand: "grauen" }] },
  furcht_schreckensglanz: { schritte: [{ baustein: "zustand_setzen", zustand: "schreckensglanz" }] },
  furcht_schreckensglanz_abwehr: { tags: ["psi", "furcht"], schritte: [{ baustein: "zustand_setzen", zustand: "schrecken" }] },
  lehre_furcht_schrecken: { schritte: [{ baustein: "faehigkeit_lehren", faehigkeit: "furcht_schrecken" }] },
  lehre_furcht_grauen: { schritte: [{ baustein: "faehigkeit_lehren", faehigkeit: "furcht_grauen" }] },
  lehre_furcht_schreckensglanz: { schritte: [{ baustein: "faehigkeit_lehren", faehigkeit: "furcht_schreckensglanz" }] },
  // Disziplin Qual: der Zustand schadet je Welttick und Stapel (datenproben/zustaende.js, pein)
  qual_pein: { schritte: [{ baustein: "trefferwurf", genauigkeit: 70, gegen: "willenskraft", effekt: "qual_pein_treffer" }] },
  qual_pein_treffer: { schritte: [{ baustein: "zustand_setzen", zustand: "pein" }] },
  qual_pein_schaden: { schritte: [{ baustein: "schaden", art: "psi", menge: 2, mitStaerke: true }] },
  lehre_qual_pein: { schritte: [{ baustein: "faehigkeit_lehren", faehigkeit: "qual_pein" }] },
  // Disziplin Ortswechsel
  ortswechsel_blinzeln: { schritte: [{ baustein: "teleportieren", wer: "quelle" }] },
  lehre_ortswechsel_blinzeln: { schritte: [{ baustein: "faehigkeit_lehren", faehigkeit: "ortswechsel_blinzeln" }] },
  // Disziplin Psychokinese: Fortstoßen, 1W6 Schaden und zwei Felder weg, 1W6 Aufprall je verbliebenem Feld
  psychokinese_fortstossen: { schritte: [{ baustein: "trefferwurf", genauigkeit: 70, gegen: "willenskraft", effekt: "psychokinese_fortstossen_treffer" }] },
  psychokinese_fortstossen_treffer: { schritte: [{ baustein: "schaden", art: "stumpf", wuerfel: "1W6" }, { baustein: "stossen", weite: 2, wuerfel: "1W6" }] },
  lehre_psychokinese_fortstossen: { schritte: [{ baustein: "faehigkeit_lehren", faehigkeit: "psychokinese_fortstossen" }] },
  // Disziplin Kontrolle
  kontrolle_beherrschung: { schritte: [{ baustein: "trefferwurf", genauigkeit: 70, gegen: "willenskraft", effekt: "kontrolle_beherrschung_treffer" }] },
  kontrolle_beherrschung_treffer: { schritte: [{ baustein: "zustand_setzen", zustand: "beherrschung" }] },
  kontrolle_zwietracht: { schritte: [{ baustein: "trefferwurf", genauigkeit: 70, gegen: "willenskraft", effekt: "kontrolle_zwietracht_treffer" }] },
  kontrolle_zwietracht_treffer: { schritte: [{ baustein: "zustand_setzen", zustand: "zwietracht" }] },
  kontrolle_liebe: { schritte: [{ baustein: "trefferwurf", genauigkeit: 70, gegen: "willenskraft", effekt: "kontrolle_liebe_treffer" }] },
  kontrolle_liebe_treffer: { schritte: [{ baustein: "zustand_setzen", zustand: "liebe" }] },
  lehre_kontrolle_beherrschung: { schritte: [{ baustein: "faehigkeit_lehren", faehigkeit: "kontrolle_beherrschung" }] },
  lehre_kontrolle_zwietracht: { schritte: [{ baustein: "faehigkeit_lehren", faehigkeit: "kontrolle_zwietracht" }] },
  lehre_kontrolle_liebe: { schritte: [{ baustein: "faehigkeit_lehren", faehigkeit: "kontrolle_liebe" }] },
  lehre_bann_traegheit: { schritte: [{ baustein: "faehigkeit_lehren", faehigkeit: "bann_traegheit" }] },
  lehre_bann_volltrunkenheit: { schritte: [{ baustein: "faehigkeit_lehren", faehigkeit: "bann_volltrunkenheit" }] },
  lehre_bann_jaehzorn: { schritte: [{ baustein: "faehigkeit_lehren", faehigkeit: "bann_jaehzorn" }] },
  lehre_bann_schlaf: { schritte: [{ baustein: "faehigkeit_lehren", faehigkeit: "bann_schlaf" }] },
  lehre_bann_loesung: { schritte: [{ baustein: "faehigkeit_lehren", faehigkeit: "bann_loesung" }] },
  // Kontrollverlust einer Psi-Fähigkeit: Rückschlag und für eine Weile verwirrt; vorläufig
  psi_kontrollverlust: {
    schritte: [{ baustein: "schaden", art: "psi", wuerfel: "1W6", mitStaerke: true }, { baustein: "zustand_setzen", zustand: "verwirrt", dauer: 300, mitStaerke: true }],
  },
  // die Tontafel (datenproben/zutaten.js) lehrt das Rezept dunkles_bier (datenproben/rezepte.js)
  rezept_dunkles_bier: {
    schritte: [{ baustein: "rezept_lernen", rezept: "dunkles_bier" }],
  },
  // ebenso das Rezept des Absuds saeureschutz
  rezept_saeureschutz: {
    schritte: [{ baustein: "rezept_lernen", rezept: "saeureschutz" }],
  },
  brauschule_sumerische_tradition: {
    schritte: [{ baustein: "brauschule_lernen", brauschule: "sumerische_tradition" }],
  },
  brauschule_spontane_gaerung: {
    schritte: [{ baustein: "brauschule_lernen", brauschule: "spontane_gaerung" }],
  },
  brauschule_reinheitsgebot: {
    schritte: [{ baustein: "brauschule_lernen", brauschule: "reinheitsgebot" }],
  },
  // Gifte des Absuds (datenproben/zustaende.js): je Welttick 1 Schaden je Stärke
  absud_brennen: { schritte: [{ baustein: "schaden", art: "feuer", menge: 1, mitStaerke: true }] },
  absud_aetzen: { schritte: [{ baustein: "schaden", art: "saeure", menge: 1, mitStaerke: true }] },
  riechwasser_trinken: {
    schritte: [{ baustein: "zustand_setzen", zustand: "witterung" }],
  },
  sauerbier_trinken: {
    schritte: [
      { baustein: "heilen", wertName: "lp", menge: 5 },
      { baustein: "wert_aendern", wertName: "pegel", menge: 30 },
    ],
  },
  bier_trinken: {
    schritte: [
      { baustein: "heilen", wertName: "lp", menge: 20 },
      { baustein: "wert_aendern", wertName: "pegel", menge: 50 }, // etwa 0,5 ‰
    ],
  },
};
