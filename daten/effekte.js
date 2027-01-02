// Zusammengesetzte Effekte aus Grundbausteinen (src/kern/bausteine.js)
export default {
  // Sprint (daten/faehigkeiten.js): der Zustand macht das Bewegen schneller
  sprint: {
    schritte: [{ baustein: "zustand_setzen", zustand: "sprint" }],
  },
  // göttlicher Sprint (daten/skills.js, sprint_goettlich): löst Zustände, die verlangsamen, und das Festhalten
  sprint_befreien: {
    schritte: [{ baustein: "zustand_entfernen", tag: "verlangsamung" }, { baustein: "zustand_entfernen", zustand: "festgehalten" }],
  },
  // Letzter Stand (src/systeme/letzterstand.js): auf 1 LP, dann geschützt bis nach der nächsten eigenen Aktion;
  // standhalten hält sie in dieser Zeit bei 1 LP (daten/zustaende.js letzter_stand)
  letzter_stand: {
    schritte: [{ baustein: "wert_mindestens", mindestens: 1 }, { baustein: "zustand_setzen", zustand: "letzter_stand" }],
  },
  standhalten: {
    schritte: [{ baustein: "wert_mindestens", mindestens: 1 }],
  },
  // Meditieren (daten/faehigkeiten.js, Baustein meditieren in src/systeme/meditation.js): nimmt den Pegel bis 10 ‰ und
  // setzt die Sammlung mit 5 Stärke je ‰, verrechnet mit sammlungsstaerke (Meditation, Lehrling)
  meditieren: {
    schritte: [{ baustein: "meditieren", zustand: "sammlung", jePromille: 5, hoechstens: 1000 }],
  },
  // Festhalten (daten/faehigkeiten.js): Genauigkeit wie der Faustschlag, bei Treffer festgehalten
  festhalten: {
    schritte: [{ baustein: "trefferwurf", genauigkeit: 80, effekt: "festhalten_treffer" }],
  },
  festhalten_treffer: {
    schritte: [{ baustein: "zustand_setzen", zustand: "festgehalten" }],
  },
  // Würgen (daten/faehigkeiten.js): nur gegen ein Ziel, das die Wirkende selbst festhält und noch nicht würgt (Baustein griff), dann
  // gewürgt (daten/zustaende.js) mit 2 Schaden je Stapel und Welttick; der Tag ignoriert_ruestung kommt vom Zustand
  wuergen: {
    schritte: [{ baustein: "griff", nichtSchon: "gewuergt", effekt: "wuergen_griff" }],
  },
  wuergen_griff: {
    schritte: [{ baustein: "zustand_setzen", zustand: "gewuergt" }],
  },
  // Ohnmacht beim Stapel 5 des Würgens (daten/zustaende.js gewuergt, beiStapel): Dauer 0 plus Modifikator ohnmacht der
  // Würgenden mit dem Tag wuergen (Griffe, göttlich, 100 je Stufe); ohne ihn geschieht nichts
  wuergen_ohnmacht: {
    schritte: [{ baustein: "betaeuben", dauer: 0, dauerVon: "ohnmacht", zustand: "ohnmaechtig" }],
  },
  wuergen_schaden: {
    schritte: [{ baustein: "schaden", art: "stumpf", menge: 2, mitStaerke: true }],
  },
  faustschlag: {
    schritte: [{ baustein: "schaden", art: "stumpf", wuerfel: "1W6+2" }],
  },
  // Nachsetzen der langen Klinge (daten/skills.js, lange_klingen_goettlich): ein zweiter Angriff nur mit ihren Profilen
  nachsetzen: {
    schritte: [{ baustein: "angreifen", tag: "lange_klinge" }],
  },
  // Kombination der Faust (daten/skills.js, faustkampf_meister): ein zweiter Schlag nur mit waffenlosen Profilen
  kombination: {
    schritte: [{ baustein: "angreifen", tag: "waffenlos" }],
  },
  // Wechselschlag der zwei Waffen (daten/skills.js, zwei_waffen_goettlich): nach einem Krit der einen Hand schlägt die
  // andere, nur mit den Profilen ihrer Waffe (Tags der Hände, src/systeme/ausruestung.js)
  schlag_der_ersten_hand: {
    schritte: [{ baustein: "angreifen", tag: "erste_hand" }],
  },
  schlag_der_zweiten_hand: {
    schritte: [{ baustein: "angreifen", tag: "zweite_hand" }],
  },
  // Tritt der Trunkenen Faust (daten/ninkasi.js Profil tritt, daten/skills.js trunkene_faust_geselle): Schaden wie die
  // Faust ohne den Aufschlag, dann ein Feld zurück, mit 1W4 beim Aufprall
  tritt: {
    schritte: [{ baustein: "schaden", art: "stumpf", wuerfel: "1W6" }, { baustein: "stossen", weite: 1, wuerfel: "1W4" }],
  },
  // Gegenwurf der Trunkenen Faust (daten/skills.js, trunkene_faust_meister): der Angreifer liegt bis zu seinem nächsten
  // Zug und ist so lange wehrlos
  gegenwurf: {
    schritte: [{ baustein: "betaeuben", dauer: 100, zustand: "umgeworfen" }],
  },
  // Blutung (daten/zustaende.js): je Welttick 1 Schnittschaden je Stapel; der Tag ignoriert_ruestung kommt vom Zustand
  bluten: {
    schritte: [{ baustein: "schaden", art: "schnitt", menge: 1, mitStaerke: true }],
  },
  // ein Stapel Blutung je Treffer der kurzen Klinge (daten/skills.js, kurze_klingen_goettlich)
  bluten_lassen: {
    schritte: [{ baustein: "zustand_setzen", zustand: "blutung" }],
  },
  // Schwachstelle beim Krit eines körperlichen Angriffs (daten/skills.js, praezision_goettlich)
  schwachstelle: {
    schritte: [{ baustein: "zustand_setzen", zustand: "verwundbar" }],
  },
  // Finte des Fechtens (daten/skills.js, fechten_meister): das Ziel ist getäuscht bis nach dem nächsten Angriff
  finte: {
    schritte: [{ baustein: "zustand_setzen", zustand: "getaeuscht" }],
  },
  // Fokus (göttlich): die bezahlten MP eines kritischen Zaubers zurück, aus der Ablage von faehigkeit_vollendet
  // (daten/skills.js, fokus_goettlich)
  fokus_erstatten: {
    schritte: [{ baustein: "wert_aendern", wertName: "mp", menge: { aus: "verbrauchMp" } }],
  },
  // Schärfe (göttlich): die bezahlten PP einer kritischen Psi-Fähigkeit zurück, aus der Ablage von faehigkeit_vollendet
  // (daten/skills.js, schaerfe_goettlich)
  schaerfe_erstatten: {
    schritte: [{ baustein: "wert_aendern", wertName: "pp", menge: { aus: "verbrauchPp" } }],
  },
  // Qual (göttlich), Zehren: der Schaden der Qual gibt der Quelle PP (daten/skills.js, qual_goettlich)
  qual_zehren: {
    schritte: [{ baustein: "wert_aendern", wertName: "pp", menge: 1 }],
  },
  // Ortswechsel (Meister), Aus dem Nichts: nach dem Blinzeln (daten/skills.js, ortswechsel_meister)
  aus_dem_nichts: { schritte: [{ baustein: "zustand_setzen", zustand: "aus_dem_nichts" }] },
  // Dolch (göttlich), Mordserie: nach einem tödlichen Stich (daten/skills.js, dolch_goettlich)
  mordserie: { schritte: [{ baustein: "zustand_setzen", zustand: "mordserie" }] },
  // Braupaddel (daten/skills.js): Umrennen beim Anstürmen (braupaddel_meister), Neuer Schwung nach einem tödlichen Hieb
  // (braupaddel_goettlich, src/systeme/faehigkeiten.js abklingen_beenden)
  umrennen: { schritte: [{ baustein: "betaeuben", dauer: 100, zustand: "umgeworfen" }] },
  neuer_schwung: { schritte: [{ baustein: "abklingen_beenden", tag: "rundumschlag" }, { baustein: "abklingen_beenden", tag: "anstuermen" }] },
  // Bogen (daten/skills.js): Festnageln beim Krit (bogen_geselle), Pfeil auf der Sehne nach einem tödlichen Schuss
  // (bogen_goettlich)
  festnageln: { schritte: [{ baustein: "zustand_setzen", zustand: "festgenagelt" }] },
  pfeil_auf_der_sehne: { schritte: [{ baustein: "zustand_setzen", zustand: "pfeil_auf_der_sehne" }] },
  // Psychokinese (göttlich), Kraftfeld: nach einer Fähigkeit der Psychokinese (daten/skills.js, psychokinese_goettlich)
  kraftfeld: { schritte: [{ baustein: "zustand_setzen", zustand: "kraftfeld" }] },
  // Telepathie (göttlich): das Gedankenband an der Getroffenen
  gedankenband: { schritte: [{ baustein: "zustand_setzen", zustand: "gedankenband" }] },
  // Hellsicht (göttlich): das Band an dem Wesen, durch dessen Augen Ninkasi sieht, ohne Trefferwurf
  fremde_augen: { schritte: [{ baustein: "zustand_setzen", zustand: "fremde_augen" }] },
  // kurze Betäubung (src/systeme/betaeubung.js) für etwa einen Zug der Norm, beim Krit der Wuchtwaffe
  // (daten/skills.js, wuchtwaffen_goettlich) und am Hammerschlag des Probeinhalts
  betaeubender_schlag: {
    schritte: [{ baustein: "betaeuben", dauer: 100, zustand: "betaeubt" }],
  },
  // Rückstoß der Rauschkraft (daten/skills.js, rauschkraft_geselle): ein Nahkampftreffer stößt das Ziel ein Feld, ab
  // 12 ‰ zwei Felder zurück; hält ein Hindernis auf, 1W6 Aufprall je verbliebenem Feld (src/systeme/verschieben.js)
  rauschstoss: {
    schritte: [{ baustein: "stossen", weite: 1, wuerfel: "1W6" }],
  },
  rauschstoss_weit: {
    schritte: [{ baustein: "stossen", weite: 2, wuerfel: "1W6" }],
  },
  // Betäubung beim Aufprall nach einem Stoß (daten/skills.js, rauschkraft_goettlich), wie betaeubender_schlag
  aufprall_betaeubung: {
    schritte: [{ baustein: "betaeuben", dauer: 100, zustand: "betaeubt" }],
  },
  rauch_husten: {
    schritte: [{ baustein: "schaden", art: "gift", menge: 1 }],
  },
  brennen: {
    schritte: [{ baustein: "schaden", art: "feuer", wuerfel: "1W6" }],
  },
  // Wer in Gelände festsitzt, das er nicht betreten kann (src/systeme/verschieben.js, regeln.bewegung); vorläufig
  eingeklemmt: {
    schritte: [{ baustein: "schaden", art: "stumpf", wuerfel: "2W6" }],
  },
  // ein gebrauter Sud: die Wirkung folgt aus seinem Profil (Baustein sud_wirken, src/systeme/brauen.js)
  sud_trinken: {
    schritte: [{ baustein: "sud_wirken" }],
  },
  // ein Absud (src/systeme/absud.js): getrunken auf die Trinkende, geworfen auf alle Wesen um den Aufschlag
  // Tag gebrautes: was zerspringt, bekommt die größere Fläche der Alchemie (musterDesMittels, src/systeme/zielauswahl.js)
  absud_trinken: {
    schritte: [{ baustein: "absud_wirken" }],
  },
  absud_zerspringt: {
    tags: ["gebrautes"],
    schritte: [{ baustein: "fuer_jedes_ziel", muster: { art: "kreis", radius: 1 }, effekt: "absud_trinken" }],
  },
  // die trübe Brühe eines misslungenen Absuds (daten/sude.js): eine milde Krankheit
  bruehe_trinken: {
    schritte: [{ baustein: "zustand_setzen", zustand: "unwohl" }],
  },
  bruehe_zerspringt: {
    tags: ["gebrautes"],
    schritte: [{ baustein: "fuer_jedes_ziel", muster: { art: "kreis", radius: 1 }, effekt: "bruehe_trinken" }],
  },
  // je Welttick des Zustands gestaerkt (daten/zustaende.js)
  gestaerkt_heilen: {
    schritte: [{ baustein: "heilen", wertName: "lp", menge: 1, mitStaerke: true }],
  },
  // Filmriss im Vollrausch (src/systeme/stoffwechsel.js): die Karte der Ebene ist vergessen bis auf das Sichtbare und
  // was filmriss.erinnerung (Standfestigkeit) in Brocken von bis zu 25 Feldern stehen lässt, dann eine Weile ohne
  // eigenes Handeln (Zustand filmriss in daten/zustaende.js)
  filmriss: {
    schritte: [{ baustein: "vergessen", brocken: 25 }, { baustein: "zustand_setzen", zustand: "filmriss" }],
  },
};
