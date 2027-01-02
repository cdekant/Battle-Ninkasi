// Regelwerte, die das Balancing ändern darf, ohne Code anzufassen.
export default {
  // Auslöser, siehe src/kern/ausloeser.js
  ausloeser: {
    daempfungProStufe: 50, // Prozent der Chance, die je Kettenstufe erhalten bleibt
    hoechsteKettentiefe: 5, // tiefer wird nichts mehr ausgelöst
  },
  // Fraktionen, siehe src/systeme/fraktionen.js
  fraktionen: {
    beziehungVorgabe: "feind", // für Paare ohne Angabe in daten/fraktionen.js
    // Ruf: gehört dieser Fraktion; Ansehen = Grundwert der Beziehung aus der Tabelle + Ruf, die Schwellen ordnen es
    // wieder zu (bis feind: feind, ab verbuendet: verbündet, dazwischen neutral); alle Zahlen vorläufig
    rufTraeger: "ninkasi",
    rufGrundwert: { feind: -100, neutral: 0, verbuendet: 100 },
    rufSchwellen: { feind: -50, verbuendet: 50 },
    rufToetungFeind: 10, // Tötung eines Wesens: Ruf bei den ausdrücklichen Feinden seiner Fraktion
    rufToetungEigene: -25, // Tötung eines Wesens: Ruf bei seiner eigenen Fraktion
    rufNurMitZeugen: true, // eine Tötung zählt für eine Fraktion nur, wenn eines ihrer Wesen Täterin oder Opfer sieht
  },
  // KI, siehe src/ki/handlungen.js und src/ki/nutzen.js: Zwecke der Handlung nutzen; benannte Kurven für die Bewertung
  // (Promille), die alle Wesen teilen; Umherziehen siehe src/ki/umherziehen.js; Zahlen vorläufig
  // Spielart "arena", siehe src/systeme/arena.js: Abstand der ersten Welle (Felder nach rechts), Wachzustand der Gegner,
  // Grenze für Werkzeug und Bot (Befehle bis zum Patt)
  arena: { abstand: 5, wachzustand: "jagt", grenzeBefehle: 500 },
  ki: {
    // durst: ein alkoholhaltiges Getränk, das den Durst löscht (src/systeme/durst.js); griff: Festhalten und, was ein
    // festgehaltenes Ziel braucht (Würgen), für die Taktik ringen (daten/taktiken.js); vorbereiten: was vor dem Kampf
    // stärkt (Meditieren), für die Taktik fernkampf; segnen und verfluchen: Segen auf sich, Flüche auf den Feind, für
    // die Taktik segnen; zermuerben: Schaden über Zeit (Pein der Qual), für die Taktik fernkampf;
    // anspringen und absetzen: Ortswechsel zum Feind hin (Taktik nahkampf) und von ihm weg (Taktik fernkampf), absetzen auch
    // für das Fortstoßen des Feinds (Psychokinese)
    zwecke: ["heilen", "angriff", "durst", "griff", "vorbereiten", "kontrolle", "vertreiben", "zermuerben", "schuetzen", "segnen", "verfluchen", "anspringen", "rundum", "absetzen", "beschwoeren"],
    kurven: {
      heilenNachLp: [[0, 1000], [20, 1000], [80, 0]], // LP in Prozent: dringend bis 20 %, ab 80 % gar nicht
    },
    wegpunktSicht: 7, // jedes begehbare Feld liegt in dieser Sichtweite eines Wegpunkts (Ebenenschritt wegpunkte)
    rudelAbstand: 5, // weiter entfernt geht ein Mitglied des Rudels zur Anführerin, sonst wartet es
  },
  // Wahrnehmung, siehe src/systeme/wahrnehmung.js; Vorbild Brogue, alle Zahlen vorläufig
  wahrnehmung: {
    heimlichkeitVorgabe: 7, // Heimlichkeitsweite ohne eigenen Kampfwert heimlichkeit
    heimlichkeitMindestens: 2,
    // nach der letzten eigenen Aktion, in Prozent: Kämpfen verdoppelt, Warten (Rasten) halbiert
    heimlichkeitNachAktion: { nahkampf: 200, faehigkeit: 200, schiessen: 200, warten: 50 },
    bemerkenChance: 25, // Prozent je Zug für ein Wesen innerhalb der Weite, das noch nichts bemerkt hat
    spurFaktor: 3, // ein jagendes Wesen verliert die Spur jenseits dieses Vielfachen der Weite
    laermNahkampf: 6, // Lautstärke eines Nahkampfs (Kosten der Ausbreitung, freies Feld 1)
    laermWurf: 4, // Lautstärke am Aufschlag eines geworfenen Gegenstands
    laermSchuss: 2, // Lautstärke am Abschuss, ohne schuss.laerm an der Waffe
    // Spüren (src/systeme/sinne.js): ein festes Feld (Wand, geschlossene Tür) kostet so viel wie fünf offene; durch eine
    // Wand reicht das Spüren also erst ab Reichweite 6, die Probegegner (3) und die volle Ahnung von Fallen (5) nie;
    // mit der vollen Reichweite der Gespür-Sets (20) noch 15 Felder hinter eine Wand, 10 hinter zwei, 5 hinter drei,
    // hinter vier nichts mehr
    spuerkostenFest: 5,
  },
  // Spur als Duft, siehe src/systeme/duft.js; Vorbild Brogue, alle Zahlen vorläufig
  duft: {
    jeZug: 3, // so viel steigt der Zähler mit jedem Zug der gesteuerten Entität (ein Schritt gerade kostet 2, schräg 3)
    reichweite: 8, // so weit legt sich ihr Duft in ihrer Sichtlinie, ohne Rücksicht auf Licht
    haltbarkeitZuege: 20, // älterem Duft folgt niemand mehr
  },
  // Licht, siehe src/systeme/licht.js; alle Zahlen vorläufig
  licht: {
    // Stufen der Helligkeit (0 bis 100) aufsteigend, die erste ab 0: Felder einer Stufe sieht ein Wesen bis zum Anteil
    // sichtAnteil (Prozent) seiner Sichtweite, abgerundet, nie unter sicht.imFinstern; heimlichkeit skaliert die
    // Heimlichkeitsweite in Prozent; Text unter licht.<name>; die oberste Stufe ist der Stand ohne Licht in den Daten
    // (Grundhelligkeit 100)
    stufen: [
      { name: "finster", ab: 0, heimlichkeit: 50, sichtAnteil: 0 },
      { name: "dunkel", ab: 20, heimlichkeit: 50, sichtAnteil: 50 },
      { name: "daemmrig", ab: 40, heimlichkeit: 70, sichtAnteil: 75 },
      { name: "hell", ab: 60, heimlichkeit: 85, sichtAnteil: 100 },
      { name: "taghell", ab: 80, heimlichkeit: 100, sichtAnteil: 100 },
    ],
    imFinstern: 1, // so weit sieht ein Wesen ohne eigene Angabe sicht.imFinstern auf finstere Felder
  },
  // Bewegung, siehe src/systeme/verschieben.js
  bewegung: {
    beimFestsitzen: "eingeklemmt", // Effekt auf ein Wesen in Gelände, das es nicht betreten kann, ohne eigenes beimFestsitzen
    // Steht ein Wesen, das kein Ziel ist, auf dem Weg eines Jägers, geht er um alle Wesen herum, wenn dieser Weg
    // höchstens so viele Felder länger ist; sonst wartet er (src/ki/jagen.js, Vorbild Brogue)
    umwegHoechstens: 4,
  },
  // Population, siehe src/systeme/beschwoerung.js und src/welt/population.js (Tabellen in datenproben/populationen.js)
  population: {
    hoechstWesen: 500, // mehr Wesen entstehen nicht (Beschwören, Erzeugen der Ebene), Meldung population_voll
    tieferChance: 10, // Prozent je Wurf der Population: ein Gegner aus einer tieferen Tiefe
    tieferBis: 2, // höchstens so viele Tiefen tiefer
    schlafChance: 50, // Prozent je Rudel: es schläft beim Erzeugen der Ebene, sonst ist es wach und zieht umher
  },
  // Nachrückende Gegner, die Uhr je Ebene, siehe src/systeme/nachruecken.js; eine Ebene in daten/ebenen.js überschreibt
  // sie mit nachruecken: { ... } oder schaltet sie mit false ab; Zahlen vorläufig
  nachruecken: {
    abstand: [400, 800], // Weltticks zwischen zwei Rudeln, gewürfelt
    hoechstens: 6, // so viele Nachgerückte leben höchstens zugleich auf der Ebene
    mindestAbstand: 15, // Felder zu Ninkasi, dazu außer ihrer Sicht
    epFaktor: 50, // Prozent der ep eines Nachgerückten
  },
  // Spielart "allmaechtig", siehe src/systeme/allmacht.js: diese Ebene aus daten/ebenen.js ersetzt die Vorlage dieser
  // Tiefe im Plan des Laufs, dort beginnt der Lauf
  // ausstattung: Stück je Zutat und je Gefäß im Gepäck und die Tragkraft in Gramm (Brauen ausprobieren ohne Sammeln)
  allmacht: { kammer: "testkammer", tiefe: 0, ausstattung: { zutaten: 10, gefaesse: 20, tragkraft: 200000 } },
  // Erzeugung der Ebenen in Schritten, siehe src/welt/ebene.js und src/welt/ebenenschritte.js; eine Ebene in
  // daten/ebenen.js kann mit schritte eine eigene Folge nennen
  ebenen: {
    schritteErzeugt: ["karte_digger", "tueren", "treppen", "gelaende_objekte", "wand_objekte", "erreichbarkeit", "ebene_anlegen", "wegpunkte", "freie_felder", "population", "gegenstaende", "fallen", "flora"],
    schritteFest: ["karte_fest", "erreichbarkeit", "ebene_anlegen"], // Ebenen mit fester karte, z.B. der Hub
    versuche: 10, // so viele Versuche mit neuem Zufall, wenn ein Schritt die Karte verwirft (z.B. Erreichbarkeit)
    folgen: { abstand: 1 }, // so nah muss ein Verfolger bei Ninkasi stehen, um über die Treppe mitzukommen (src/systeme/ebenen.js)
  },
  // Fallen, siehe src/systeme/fallen.js; Zahlen vorläufig
  fallen: {
    entdeckenVorgabe: 30, // Kampfwert entdecken ohne eigene Angabe
    reichweite: 5, // weiter entfernte Fallen werden nicht entdeckt
  },
  // Feldschichten und Feuer, siehe src/systeme/schichten.js; Zahlen vorläufig
  schichten: {
    hoechstOberflaeche: 10, // Menge einer Oberfläche je Feld ohne eigenes hoechstens
    hoechstGas: 1000, // Menge eines Gases je Feld ohne eigenes hoechstens
  },
  feuer: {
    brennen: "brennen", // Effekt auf Wesen in einem brennenden Feld, je Welttick und beim Betreten
    dauer: 3, // Brenndauer in Weltticks ohne eigene brenndauer
    rauch: "rauch", // Gas, das ein Feuer je Welttick erzeugt
    rauchMenge: 20,
    licht: { reichweite: 4, staerke: 70, farbe: "#ff9a3c" }, // jedes brennende Feld leuchtet (src/systeme/licht.js)
  },
  // Ausrüstung, siehe src/systeme/ausruestung.js: die Namen der Plätze, die Wesen und Gegenstände nennen dürfen
  ausruestung: {
    plaetze: ["hand", "kopf", "brust", "beine", "hals", "finger"],
    // Arten der Rüstung nach Tag: angelegt bremst ein Stück jede Aktion um so viele Zehntelprozent je kg gefühltes
    // Gewicht, statt zur Last zu zählen (src/systeme/ausruestung.js); 14 kg Plattenharnisch bremsen um 18 %; Schilde
    // bremsen wie leichte Rüstung, ihr Gewicht mindert Schildkampf (daten/skills.js)
    verlangsamungJeKg: { ruestung_leicht: 10, ruestung_schwer: 13, schild: 10 },
  },
  // Tragen, siehe src/systeme/inventar.js; das Set Tragen wirkt auf "tragkraft" und "ueberladung"
  tragen: {
    tragkraft: 20000, // in Gramm, ohne eigene tragkraft am Wesen
    stufen: [{ ab: 100, kosten: 25 }, { ab: 150, kosten: 100 }], // ab Prozent der Tragkraft kostet Bewegen so viel mehr
  },
  // Werfen, siehe src/systeme/werfen.js
  werfen: {
    // Reichweite in Feldern nach dem Gewicht in Gramm, ohne wurf.reichweite am Gegenstand
    reichweiteNachGewicht: [[0, 8], [500, 6], [1500, 4], [5000, 2]],
    // ein zerspringender Wurf (ohne wurf.genauigkeit) geht mit chance Prozent 1 bis weite Felder daneben
    streuung: { chance: 40, weite: 2 },
  },
  // Fernkampf, siehe src/systeme/fernkampf.js; alle Zahlen vorläufig
  fernkampf: {
    bruchchance: 15, // Prozent, mit der ein Geschoss oder eine Wurfwaffe nach dem Flug zerbricht, ohne eigene bruchchance
    // Abzug auf die Genauigkeit nach Entfernung (src/systeme/flug.js): bis frei Felder keiner, am Rand der Grundreichweite
    // amRand, dazwischen gleichmäßig; ein Kurzbogen (8) verliert so 3 bis 4 je Feld, eine Waffe mit 20 nur 1; die Waffe
    // kann beides in schuss.entfernung bzw. wurf.entfernung überschreiben
    entfernung: { frei: 2, amRand: 20 },
  },
  // Bestreichen von Waffen und Munition mit einem Absud, siehe src/systeme/bestreichen.js: so viele Treffer hält ein
  // Anstrich auf einer Waffe, so viele Stück Munition bestreicht ein Fläschchen (Modifikatoren auf "anstrichTreffer")
  bestreichen: { treffer: 3 },
  // Fähigkeiten, siehe src/systeme/faehigkeiten.js: Pegel (Hundertstel ‰) je fehlendem MP bzw. PP, den mpAusPegel bzw.
  // ppAusPegel deckt (Magie allgemein und Psi allgemein, göttlich); ein Zauber zu 10 MP oder eine Psi-Fähigkeit zu 10 PP
  // ganz aus dem Pegel kostet 2 ‰
  faehigkeiten: { pegelJeMp: 20, pegelJePp: 20 },
  // Lange Aktionen (Rituale, Brauen), siehe src/systeme/laufendeAktionen.js:
  // Gefahrenprüfungen (Register "gefahren"), die Ninkasi unterbrechen und fragen
  laufendeAktionen: {
    unterbrechen: ["gegner_in_sicht", "schaden"],
  },
  // Kampf, siehe src/systeme/kampf.js; alle Zahlen vorläufig
  // Halbwert: so viele Punkte ergeben 50 %, mehr Punkte nähern sich 100 % nur an
  kampf: {
    grundverteidigung: 20, // kommt zu jeder Verteidigung; Genauigkeit 80 gegen 0 Ausweichen trifft so zu 80 %
    halbwertWiderstand: 100, // 100 Punkte halber Schaden, 300 ein Viertel; -100 Punkte das Anderthalbfache
    halbwertBlocken: 50,
    halbwertParieren: 50, // Parieren mit einer Nahkampfwaffe (Kampfwert parieren), nach dem Blocken
    halbwertReaktion: 50, // Rettungswurf vor Fallen und Überraschungen (Kampfwert reaktion, src/systeme/reaktion.js)
    paradeErholung: 50, // Abklingzeit nach einer Parade in Prozent der Kosten der schnellsten Waffe in der Hand (Dolch 50 → 25)
    halbwertKritchance: 50,
    kritfaktor: 150, // in Prozent, x1,5; Modifikatoren auf "kritfaktor" heben ihn nach oben offen
    mindestschadenNachRuestung: 1, // Rüstung senkt einen Treffer mit Schaden nicht unter diesen Wert
    reichweiteHoechstens: 3, // größte reichweite eines Angriffsprofils (Datenprüfung); so weit sucht das Zuvorkommen (src/systeme/zuvorkommen.js)
    pegelJeSchaden: 10, // Pegel (Hundertstel ‰) je LP, den der Bierbauch auf den Pegel lenkt (src/systeme/bierbauch.js), 6 ‰ fangen 60 LP;
    // auch je abgewehrtem LP beim Pegel aus Widerstand (src/systeme/abwehr.js)
    ppJeSchaden: 1, // PP je abgewehrtem LP beim Vorrat aus Widerstand (src/systeme/abwehr.js, Willenskraft göttlich)
    mpJeSchaden: 1, // MP je abgewehrtem LP beim Vorrat aus Widerstand (src/systeme/abwehr.js, Magieabwehr göttlich)
    // Abzug der zweiten Hand mit zwei Waffen in Prozent (src/systeme/ausruestung.js): Genauigkeit und Schaden der zweiten,
    // Aufschlag auf die Kosten der ganzen Aktion; zwei Dolche ohne Skill etwa so stark wie einer (Set Zwei Waffen)
    zweiteHand: { genauigkeit: 40, schaden: 50, kosten: 50 },
    wechselAbklingzeit: 3000, // Abklingzeit des freien Waffenwechsels (src/systeme/ausruestung.js), wie der Sprint
    // Abklingzeit des Letzten Stands (src/systeme/letzterstand.js) vor dem Set, das sie schon ab Stufe 1 kürzt: mit Stufe 1
    // etwa drei gründlich gespielte Ebenen (der räumende Bot braucht im Median rund 1770 Weltticks je Ebene,
    // docs/Entwicklung.md, Messwerte)
    letzterStandAbklingzeit: 600000,
    losreissen: 25, // Chance in Prozent, sich mit einem Schritt aus dem Festhalten zu reißen (src/systeme/festhalten.js)
    nachwirkung: 500, // so lange nach dem letzten Angriff (eigener oder erlittener) ist ein Wesen im Kampf (src/systeme/kampfzustand.js)
  },
  // Abnehmende Kontrolle, siehe src/systeme/zustaende.js kontrollDauer: Wirkung der ersten, zweiten, dritten
  // Kontrolle in Folge in Prozent der Dauer, danach immun; die Folge beginnt neu, wenn so lange nach dem Ende der
  // letzten keine mehr kam; Zahlen vorläufig
  kontrolle: { stufen: [100, 50, 25], erholung: 1000 },
  // Glimmer und Psi-Jägerinnen, siehe src/systeme/glimmer.js; alle Zahlen vorläufig. Zuwachs je Psi-Fähigkeit: die
  // bezahlten PP, nüchtern mal 1, ab 32 ‰ mal 2; ab Glimmer 30 (etwa drei Psi-Fähigkeiten) kann eine Jägerin kommen:
  // beim Betreten einer Ebene 25 % bis 75 % bei 200, sie trifft 100 bis 1000 Weltticks später ein; bei jeder
  // Psi-Fähigkeit 2 % bis 10 %, sie erscheint sofort; mindestens 20 Schritte entfernt; ihr Auftreten senkt den Glimmer um ein Drittel
  glimmer: {
    zuwachs: [[0, 100], [3200, 200]],
    betreten: [[29, 0], [30, 25], [200, 75]],
    psi: [[29, 0], [30, 2], [200, 10]],
    eintreffen: [10000, 100000],
    abstand: 20,
    senkenBeimAuftreten: 33,
  },
  // Normierung, siehe werkzeuge/normierung.js und docs/Wesen.md, Normierung: Zielwerte gegen Ninkasi zu Beginn (Faust,
  // ohne Skills und Ausrüstung); Treffer bis zum Tod in beide Richtungen und EP je Stärke 1 bis 5, Trefferchancen in
  // Prozent, toleranz in Prozent der Treffer; dazu die Stufen von Kontrolldauer und Abklingzeit und der Verbrauch eines
  // Standardzaubers und einer Psi-Fähigkeit, nach denen sich Inhalt richtet; alle Zahlen vorläufig
  normierung: {
    toleranz: 10,
    trefferchance: { ninkasi: 80, wesen: 70 },
    sicht: { ninkasi: 3, wesen: 7 }, // Sichtweite zu Beginn und eines gewöhnlichen Wesens, je Lichtstufe nach regeln.licht
    staerken: [
      { ninkasiTreffer: 2, wesenTreffer: 25, ep: 35 }, // Futter
      { ninkasiTreffer: 3, wesenTreffer: 18, ep: 70 }, // gewöhnlich
      { ninkasiTreffer: 4, wesenTreffer: 12, ep: 140 }, // zäh
      { ninkasiTreffer: 6, wesenTreffer: 9, ep: 280 }, // gefährlich
      { ninkasiTreffer: 8, wesenTreffer: 6, ep: 560 }, // Elite, ein Duell
    ],
    kontrolle: { kurz: 100, mittel: 200, lang: 400 },
    abklingzeit: { kurz: 300, mittel: 1000, lang: 3000 },
    verbrauch: { zauber: { mp: 10 }, psi: { pp: 10 } },
    // Weltticks von leer bis voll außerhalb des Kampfes für Ninkasi zu Beginn (tests/stoffwechsel.test.js): nüchtern,
    // im Optimum der Kurve und bei pegelRausch (32 ‰, Ninkasis Stufe vollrausch); das Optimum der MP liegt
    // bei leichtem Pegel, nüchtern kommen keine zurück (docs/Stoffwechsel.md, Regeneration)
    regeneration: { pegelRausch: 3200, lp: { nuechtern: 770, optimum: 286, rausch: 667 }, mp: { optimum: 150 } },
  },
  // Tempo in Worten beim Untersuchen (src/systeme/untersuchen.js): stufen [bis Zeiteinheiten, Stufe] aufsteigend, darüber
  // die Stufe darueber; Texte tempo.bewegen.<stufe> und tempo.angriff.<stufe>; Norm 100, Ninkasi bewegt sich anfangs mit 120
  tempo: {
    stufen: [[50, "sehr_schnell"], [80, "schnell"], [110, "normal"], [160, "langsam"]],
    darueber: "sehr_langsam",
  },
  // Eigenschaften, Skills und EP, siehe docs/Charakter.md, src/systeme/skills.js und src/systeme/lernen.js; alle Zahlen vorläufig
  lernen: {
    eigenschaftStart: 10, // jede Eigenschaft beginnt hier
    eigenschaftPunkte: 20, // so viele Punkte verteilt die Spielerin bei der Erstellung
    eigenschaftHoechstens: 20, // Höchstwert bei der Erstellung; dauerhafte Gaben dürfen darüber heben
    bezugswert: 40, // Lernpunkte = EP x (2 x primär + sekundär) / bezugswert
    stufen: [50, 100, 200, 350, 550], // Kosten der Stufen 1 bis 5 in Lernpunkten bei Rang 1
    raengeNachTier: [1, 2, 4, 8], // Lehrling, Geselle, Meister, göttlich
    tierVoraussetzungen: [[], [3], [4, 3], [5, 4, 3]], // je Tier die nötigen Stufen der Tiers darunter im selben Set
    startEp: 300, // Startguthaben an EP statt Startskills
    // EP beim ersten Betreten einer Tiefe (Kurve über der Tiefe, darüber gleich); vorläufig so hoch, weil der
    // Probeinhalt wenig Wissen bietet (zwei Gegnerarten), siehe docs/Charakter.md, Anfangsbalance
    tiefenEp: [[1, 0], [2, 1000], [5, 2500]],
    wissenWesenart: 100, // EP beim ersten Sehen einer Wesenart, in Prozent ihrer EP (systeme/wissen.js)
    wissenGegenstand: 50, // EP beim Erkennen eines unbekannten Gegenstandstyps (systeme/wissen.js)
    wissenZutat: 20, // EP beim ersten Aufheben einer Zutatenart im Lauf (systeme/wissen.js)
    wissenKultur: 50, // EP beim Gewinn einer neuen Kultur (systeme/wissen.js)
    verrechnung: "multiplizieren", // Prozente verschiedener Skills: "multiplizieren" (ein mal je Eintrag) oder "addieren"
    topfFaktor: 3, // ein Topf je Abstammungslinie fasst so viele Male die EP der Mutter
    ort: "jederzeit", // wo EP verteilt werden dürfen; Orte (Altar, Hub) folgen vielleicht später
    // Abzug je fehlendem Punkt einer Anforderung an angelegter Ausrüstung (ohne eigenes abzugJePunkt)
    anforderungAbzug: [{ ziel: "genauigkeit", art: "prozent", betrag: -5 }, { ziel: "schaden", art: "prozent", betrag: -5 }],
  },
  // Brauen, siehe docs/Sude.md, src/systeme/sud.js und src/systeme/brauen.js; alle Zahlen vorläufig
  brauen: {
    // Achsen des Profils in fester Reihenfolge: Kennzahlen wie in daten/bierstile.js (Stammwürze und Alkohol in Zehnteln
    // °Plato bzw. Vol.-%, Bittere in IBU, Farbe in EBC), Aromen in Anteilen bis 100; hoechstens begrenzt die Achse und
    // gibt den Maßstab des Spinnennetzes, stufe rundet das fertige Profil, unschaerfe ist die halbe Breite der Vorschau
    achsen: {
      stammwuerze: { hoechstens: 250, stufe: 10, unschaerfe: 10 },
      alkohol: { hoechstens: 150, stufe: 5, unschaerfe: 5 },
      bittere: { hoechstens: 100, stufe: 5, unschaerfe: 5 },
      farbe: { hoechstens: 150, stufe: 5, unschaerfe: 5 },
      malz: { hoechstens: 100, stufe: 10, unschaerfe: 8 },
      roest: { hoechstens: 100, stufe: 10, unschaerfe: 8 },
      frucht: { hoechstens: 100, stufe: 10, unschaerfe: 8 },
      kraeuter: { hoechstens: 100, stufe: 10, unschaerfe: 8 },
      saeure: { hoechstens: 100, stufe: 10, unschaerfe: 8 },
      suesse: { hoechstens: 100, stufe: 10, unschaerfe: 8 },
    },
    // Gewürz früh gekocht gibt Bittere, spät gegeben Aroma (Prozent der Beiträge eines Gewürzes)
    gewuerz: {
      frueh: { bitter: 100, aroma: 50 },
      spaet: { bitter: 30, aroma: 100 },
    },
    verfahren: { gewuerz: "frueh" }, // Vorgabe, wenn der Befehl nichts sagt
    alkoholJeStammwuerze: 50, // Alkohol = vergorene Stammwürze x so viele Prozent (nach Balling rund die Hälfte)
    suesseJeRestzucker: 50, // Punkte der Süße je Zehntel °Plato Restzucker, in Prozent
    stueckeJePortion: 4, // so viele Stück Zutaten nimmt der Kessel je Portion höchstens
    // Gärungsarten der Kulturen (Eigenschaft gaerungsart) für die Bedingungen der Zielgebiete (src/systeme/sud.js);
    // die wilde Flora gärt spontan
    gaerungsarten: ["obergaerig", "untergaerig", "gemischt", "spontan"],
    // Arten der Rohstoffe nach den Tags der Zutaten, für die Skills der Rohstoffe (src/systeme/rohstoffe.js)
    rohstoffarten: { getreide: ["malz", "getreide", "brot"], frucht: ["frucht"], zucker: ["honig", "zucker"], kraeuter: ["kraut", "gewuerz"] },
    rezeptUnschaerfe: 30, // nach Rezept gebraut ist die Unschärfe so viele Prozent (src/systeme/rezepte.js)
    verderben: 10, // Chance in Prozent, dass ein Sud verdirbt, vor Kessel und Kultur
    // ein verdorbener Sud: dieser Gegenstand, die Achse steigt um plus, feste Güte, kein Zielgebiet
    verdorben: { getraenk: "sud_verdorben", achse: "saeure", plus: 40, guete: 30, stufe: "sauer" },
    // ein schwacher Wurf (nach der Chance des Verderbens) hebt die Säure um plus, ohne dass der Sud verdirbt
    schwach: { chance: 15, plus: 20 },
    // verdirbt ein Sud, entsteht mit chance Prozent neben dem Kessel ein Verderber (verderber der Kultur, sonst wesen;
    // null: keiner); das Grundgerüst hat keine Wesen, der Inhalt setzt sie (datenproben/index.js)
    verderber: { chance: 30, wesen: null },
    // Rest eines gestorbenen Wesens mit Kultur (src/systeme/kulturen.js): dieser Gegenstand trägt seine Kultur; null:
    // kein Rest; das Grundgerüst hat keine Gegenstände dafür, der Inhalt setzt ihn (datenproben/index.js)
    rest: null,
    // Stufen des Reifens und Verderbens im Gepäck (src/systeme/reifen.js): wirkung in Prozent des Budgets; reif nur für
    // Sude ab abStammwuerze; saeure kommt beim Erreichen dazu; adjektiv steht am Getränk; danach wird es zu essig
    stufen: [
      { name: "frisch", wirkung: 100 },
      { name: "reif", wirkung: 110, abStammwuerze: 160, adjektiv: "adjektiv.reif" },
      { name: "schal", wirkung: 80, adjektiv: "adjektiv.schal" },
      { name: "sauer", wirkung: 60, saeure: 20, adjektiv: "adjektiv.sauer" },
    ],
    essig: "essig",
    // Adjektive der Ausreißer mancher Brauschulen (src/systeme/brauschulen.js), am Getränk vor dem der Stufe
    ausreisserAdjektive: { praechtig: "adjektiv.praechtig", fade: "adjektiv.fade" },
    // Eigene Handschrift eines Hausrezepts (src/systeme/rezepte.js): zur Hälfte ein Bonus aus boni (Punkte auf das Budget),
    // sonst einer der zustaende als Zusatz mit gehalt; ohne zustaende immer ein Bonus, der Inhalt setzt sie
    handschrift: { boni: [10, 20, 30], gehalt: 20, zustaende: [] },
    // Veredeln und Mutation der Kulturen (src/systeme/kulturen.js): je portionenJeGrad gebrauchte Portionen ein Grad, je
    // Grad wirkung Prozent mehr Wirkung und verderben Punkte weniger; eine Mutation gibt höchstens hoechstMerkmale
    veredelung: { portionenJeGrad: 4, wirkung: 5, verderben: 1, hoechstMerkmale: 3 },
    // Dauer jeder Stufe: grund mal (100 + Zuschlag) Prozent, höchstens hoechstens Prozent; Zuschlag je Achse Wert mal
    // Gewicht durch 100, dazu Güte mal guete durch 100
    reifen: { grund: 30000, gewichte: { alkohol: 100, bittere: 100, kraeuter: 50, saeure: 100 }, guete: 30, hoechstens: 200 },
    // spontane Gärung (src/systeme/flora.js): Spannen der wilden Flora je Ebene, gewürfelt beim Erzeugen; unschaerfe in
    // Prozent der Vorschau
    spontan: {
      vergaerung: [40, 80], vertraegt: [30, 90], verderben: [5, 20], unschaerfe: 150,
      aromen: { frucht: [0, 30], saeure: [5, 40], kraeuter: [0, 20] },
    },
    getraenk: "sud", // Gegenstand eines gelungenen Suds
    gueteAmRand: 70, // Güte am Rand eines Zielgebiets, in der Mitte 100
    gueteStufe: 10, // die Güte wird darauf abgerundet
    gueteFrei: 60, // Güte eines Suds ohne Zielgebiet
    budgetProzent: 20, // Budget der Wirkung in Prozent der Stammwürze (Zehntel °Plato) bei Güte 100
    // was die Aromen füllen: ein Wertname wirkt sofort, { zustand, prozent } über die Zeit (Menge mal prozent, je
    // Menge ein Welttick des Zustands); Süße heilt nach und nach, dafür etwas mehr
    wirkungen: { malz: "lp", suesse: { zustand: "gestaerkt", prozent: 150 }, frucht: "mp", saeure: "mp", kraeuter: "pp" },
    wirkungOhneAroma: "lp", // wohin das Budget eines Suds ohne Aroma geht
    pegelProzent: 100, // Pegel in Promille-Hundertsteln je Zehntel Vol.-% Alkohol, wie das Bier des Probeinhalts
    gewichtJePortion: 500, // Gramm Inhalt je Portion, dazu das Gewicht des Gefäßes
    // Zusätze (src/systeme/sud.js zusatzGehalte): der Gehalt eines Krauts mal Stück durch Portionen gibt je Zustand
    // die Gehaltsstufe nach den Schwellen stufen (ab so viel Gehalt Gehaltsstufe 1, 2, 3; darunter wirkt nichts); trägt ein Sud mehr Zustände als
    // hoechstens (Modifikatoren auf brauen.zusaetze), heben sie sich auf
    zusatz: { stufen: [10, 20, 30], hoechstens: 1 },
    // Absud: ein Sud ohne Kultur (src/systeme/absud.js); Richtungen und ihre Getränke bringt der Inhalt mit
    absud: {
      maechtigkeitProzent: 100, // Mächtigkeit = Extrakt je Portion (Zehntel °Plato) mal so viele Prozent
      gradJe: 60, // so viel Mächtigkeit gibt einen Grad, mindestens 1, höchstens hoechstGrad
      hoechstGrad: 5,
      dauer: 3000, // Zeiteinheiten des Zustands, etwa 24 Züge Ninkasis
      // Chance der Absicht in Prozent: grund plus die mittlere Neigung der Zutaten (beim Gift minus), begrenzt
      absicht: { grund: 70, mindestens: 10, hoechstens: 95 },
      misslingen: 10, // Chance in Prozent, dass der Absud ganz misslingt, vor Kräutern und Grad
      misslingenJeGrad: 5, // je Grad über dem ersten steigt die Chance des Misslingens um so viele Punkte
      misslungen: "bruehe", // der Gegenstand eines misslungenen Absuds
      adjektive: { 1: "adjektiv.duenn", 4: "adjektiv.konzentriert", 5: "adjektiv.konzentriert" }, // Adjektiv je Grad
      // Vermutung über unbekannte Kräuter: richtig mit (grund + Kräuterkunde) / (grund + Kräuterkunde + Schwierigkeit)
      vermutung: { grund: 20 },
    },
  },
};
