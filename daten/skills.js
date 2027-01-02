// Skills (siehe docs/Wesen.md, Skills und Lernen; Spieldesign in docs/Charakter.md, Katalog im Entwurf in
// docs/Skills.md). Grundgerüst, kein Probeinhalt: die Skills entstehen Set für Set nach docs/Skills.md
// (docs/Systemausbau.md, Punkt 20). Alle Zahlen vorläufig.
//   name: { text, set, tier, rang?, primaer, sekundaer, voraussetzungen?, freischaltung?, jeStufe?, abStufe? }
//   Felder im Einzelnen: src/systeme/skills.js; Skills wachsen nur aus EP (src/systeme/lernen.js)

// Zähigkeit: je Tier gleich viel mehr LP im Verhältnis, +7 % je Stufe; bei regeln.lernen.verrechnung "multiplizieren"
// mal 1,35 je vollendetem Tier, über alle vier mal 1,35^4 (rund 3,3)
const ZAEHIGKEIT = {
  set: "zaehigkeit", primaer: "koerperlichkeit", sekundaer: "trinkfestigkeit",
  jeStufe: [{ ziel: "lp", art: "prozent", betrag: 7 }],
};

// Letzter Stand: ein Tier, Rang 4 (src/systeme/letzterstand.js); ab Stufe 1 lässt ein tödlicher Treffer Ninkasi mit
// 1 LP stehen und schützt sie so bis nach ihrer nächsten eigenen Aktion (daten/zustaende.js letzter_stand); danach ruht er
// für regeln.kampf.letzterStandAbklingzeit 600000 Zeiteinheiten, -11 % je Stufe: Stufe 1 534000 (etwa drei gründliche
// Ebenen), Stufe 5 270000 (etwa anderthalb); keine Chance, kein Würfeln
const LETZTER_STAND = { set: "letzter_stand", primaer: "trinkfestigkeit", sekundaer: "koerperlichkeit" };

// Dauerlauf: Bewegen wird schneller, -2 % Kosten fürs Bewegen je Stufe; bei "multiplizieren" mal 0,9 je vollendetem
// Tier: Ninkasis 120 werden zu 108, 97, 87 und 79, Lehrling und Geselle holen den Rückstand auf die Norm 100 auf
const DAUERLAUF = {
  set: "dauerlauf", primaer: "gewandtheit", sekundaer: "koerperlichkeit",
  jeStufe: [{ ziel: "kosten.bewegen", art: "prozent", betrag: -2 }],
};

// Sprint: verbessert die angeborene Fähigkeit (daten/faehigkeiten.js, Zustand in daten/zustaende.js: Bewegen -50 %,
// Dauer 750, Abklingzeit 3000, Abbau des Pegels +100 %); bei "multiplizieren" je vollendetem Tier:
//   Lehrling stärker, -4 % Bewegen je Stufe im Sprint, mal 0,8: ein Schritt kostet 40 % statt 50 %
//   Geselle länger, +10 % Dauer je Stufe, mal 1,5: 750 werden 1125; dazu -6 % Abbau des Pegels je Stufe im Sprint,
//     mal 0,7: 1,4-fach statt doppelt, der ganze Sprint kostet so 450 statt 750 Zeiteinheiten Mehrverbrauch
//   Meister kürzere Abklingzeit, -8 % je Stufe, mal 0,6: 3000 werden 1800
//   göttlich befreit: je Stufe 20 % Chance, dass der Sprint Zustände mit dem Tag verlangsamung löst, ab Stufe 5 sicher
const SPRINT = { set: "sprint", primaer: "gewandtheit", sekundaer: "trinkfestigkeit" };
const IM_SPRINT = [{ bedingung: "hat_zustand", zustand: "sprint" }];

// Tragen: mehr Tragkraft und weniger Behinderung durch Überladung, je Stufe +6 % Tragkraft und -9 % auf den Zuschlag
// der Überladung; bei "multiplizieren" je vollendetem Tier mal 1,3 bzw. mal 0,55: 20 kg werden zu 26, 33,8, 43,9 und
// 57,1 kg, die Zuschläge +25 % und +100 % zu rund +2 % und +9 % (ein Elftel), so läuft Ninkasi mit vollem Dauerlauf
// auch überladen normal schnellen Wesen davon
const TRAGEN = {
  set: "tragen", primaer: "koerperlichkeit", sekundaer: "gewandtheit",
  jeStufe: [{ ziel: "tragkraft", art: "prozent", betrag: 6 }, { ziel: "ueberladung", art: "prozent", betrag: -9 }],
};

// Leichte Rüstung: angelegte leichte Rüstung bremst nach ihrem gefühlten Gewicht (daten/regeln.js
// ausruestung.verlangsamungJeKg); je Stufe -6 % auf das gefühlte Gewicht, bei "multiplizieren" mal 0,7 je vollendetem
// Tier, über alle vier rund mal 0,24, und -9 % auf den Abzug aufs Ausweichen, mal 0,55 je Tier, über alle vier rund
// mal 0,09: der Polsterrock (6 kg, 6 %, Abzug 5) bremst dann um 1 % und kostet kaum noch Ausweichen
const LEICHTE_RUESTUNG = {
  set: "leichte_ruestung", primaer: "gewandtheit", sekundaer: "koerperlichkeit",
  jeStufe: [{ ziel: "gewicht.ruestung_leicht", art: "prozent", betrag: -6 }, { ziel: "ausweichabzug.ruestung_leicht", art: "prozent", betrag: -9 }],
};

// Schwere Rüstung: wie Leichte Rüstung, aber schwächer; je Stufe -4 % auf das gefühlte Gewicht, bei "multiplizieren"
// mal 0,8 je vollendetem Tier, über alle vier rund mal 0,41, und -2 % auf den Abzug aufs Ausweichen, mal 0,9 je Tier,
// über alle vier rund mal 0,66: der Plattenharnisch (14 kg, 18 %, Abzug 12) bremst dann noch um 7 % und kostet 8
// Ausweichen; schwere Rüstung bremst nie gar nicht, und die Wahl zwischen Panzern und Ausweichen bleibt
const SCHWERE_RUESTUNG = {
  set: "schwere_ruestung", primaer: "koerperlichkeit", sekundaer: "trinkfestigkeit",
  jeStufe: [{ ziel: "gewicht.ruestung_schwer", art: "prozent", betrag: -4 }, { ziel: "ausweichabzug.ruestung_schwer", art: "prozent", betrag: -2 }],
};

// Leber: der Pegel baut schneller ab, +8 % auf den Abbau je Stufe; bei "multiplizieren" mal 1,4 je vollendetem Tier,
// über beide mal 1,96: Ninkasis 2 Pegelpunkte (0,02 ‰) je Welttick werden zu 2,8 und 3,92 (0,039 ‰); zweischneidig,
// hilft Magie und schadet Psi
const LEBER = {
  set: "leber", primaer: "trinkfestigkeit", sekundaer: "koerperlichkeit",
  jeStufe: [{ ziel: "abbau.pegel", art: "prozent", betrag: 8 }],
};

// LP-Regeneration: die LP regenerieren schneller, +7 % je Stufe wie bei Zähigkeit; bei "multiplizieren" mal 1,35 je
// vollendetem Tier, über alle vier rund mal 3,3: Ninkasi ist im Optimum der Kurve in rund 86 statt 286 Weltticks voll,
// nüchtern in 233 statt 770; mit voller Zähigkeit braucht sie so lange wie zu Beginn. Das Optimum bleibt, wo es ist
const LP_REGENERATION = {
  set: "lp_regeneration", primaer: "koerperlichkeit", sekundaer: "trinkfestigkeit",
  jeStufe: [{ ziel: "regeneration.lp", art: "prozent", betrag: 7 }],
};

// Kampf-LP-Regeneration: setzt LP-Regeneration fort, beginnt bei Meister und verlangt die Stufen der Tiers darunter aus
// der LP-Regeneration (wie regeln.lernen.tierVoraussetzungen). Meister: je Stufe 10 Prozentpunkte mehr Anteil der Rate im
// Kampf, bis 150 %. Göttlich, Zweiter Wind: unter 25 % der höchsten LP (mit Zähigkeit und Gegenständen) je Stufe 50 mehr,
// zusammen bis 400 %
const KAMPF_LP_REGENERATION = {
  set: "kampf_lp_regeneration", primaer: "trinkfestigkeit", sekundaer: "koerperlichkeit",
};

// MP-Regeneration: wie LP-Regeneration für die MP, +7 % je Stufe, über alle vier Tiers rund mal 3,3: Ninkasi ist
// nüchtern in rund 60 statt 200 Weltticks voll, im Optimum (3 ‰) in rund 45 statt 150, bei 8 ‰ in rund 120 statt 400;
// anders als bei den LP wächst kein Set den Vorrat, das Tempo ist ein echter Gewinn. Das Optimum bleibt, wo es ist
const MP_REGENERATION = {
  set: "mp_regeneration", primaer: "klugheit", sekundaer: "trinkfestigkeit",
  jeStufe: [{ ziel: "regeneration.mp", art: "prozent", betrag: 7 }],
};

// Kampf-MP-Regeneration: setzt MP-Regeneration fort wie Kampf-LP-Regeneration die LP-Regeneration; je Stufe 10
// Prozentpunkte mehr Anteil der Rate im Kampf: Meister bis 150 %, göttlich bis 200 %
const KAMPF_MP_REGENERATION = {
  set: "kampf_mp_regeneration", primaer: "trinkfestigkeit", sekundaer: "klugheit",
  jeStufe: [{ ziel: "imKampf.mp", art: "plus", betrag: 10 }],
};

// PP-Regeneration: der Rausch hält die PP schon bei niedrigerem Pegel (daten/ninkasi.js, stoffwechsel.regeneration.pp,
// src/systeme/stoffwechsel.js). Lehrling und Meister: die Kurve je -80 Pegel je Stufe, zusammen 8 ‰ nach links: die PP
// kommen ab 8 bzw. 4 statt 12 ‰ zurück, nüchtern schwinden 17 bzw. 7 statt 30 Hundertstel je Welttick. Geselle: +10 % je
// Stufe auf die Rate, mal 1,5. Göttlich: im Kampf je Stufe 80 Prozentpunkte mehr Anteil der Rate, bis 500 %: mit allen
// Tiers bei 12 ‰ knapp 1 PP je Welttick, in einem Kampf also etwa eine Psi-Fähigkeit (10 PP)
const PP_REGENERATION = { set: "pp_regeneration", primaer: "sinnlichkeit", sekundaer: "trinkfestigkeit" };

// Rauschgeist: die PP schwinden außerhalb des Kampfes weniger und kommen im Kampf leichter (daten/ninkasi.js,
// stoffwechsel.regeneration.pp und kampfgewinn.pp, src/systeme/stoffwechsel.js). Lehrling: Schwund -15 % je Stufe, mal
// 0,25 (nüchtern 30 → 7,5 Hundertstel je Welttick). Geselle: Gewinn je Treffer +10 % je Stufe, mal 1,5 bei jedem Pegel.
// Meister: die Kurve des Gewinns -80 Pegel je Stufe, 4 ‰ nach links: nüchtern 1,7 PP je Treffer statt 1, bei 2 ‰ 2 PP wie
// sonst erst bei 6 ‰, den Höchstwert schon ab 12 ‰. Göttlich: ein Krit, ausgeteilt wie erlitten, +40 % je Stufe, bringt das Dreifache des Gewinns.
const RAUSCHGEIST = { set: "rauschgeist", primaer: "sinnlichkeit", sekundaer: "trinkfestigkeit" };

// Kampfrausch: der Kampf selbst hebt den Pegel (stoffwechsel.kampfgewinn.pegel in daten/ninkasi.js, Grundwert 0, Kurve
// ab 2 ‰, src/systeme/stoffwechsel.js). Lehrling: Abbau des Pegels im Kampf -20 % je Stufe, auf Stufe 5 keiner mehr.
// Geselle: ausgeteilte Treffer +400 Hundertstel je Stufe nach der Norm, auf Stufe 5 0,2 ‰ je Normschlag (ein Dolchstich
// die Hälfte). Meister: dasselbe für erlittene Treffer; ein Kampf mit 3 ausgeteilten und 2 erlittenen Normschlägen bringt
// mit beiden auf 5 also 1 ‰. Göttlich: die Kurve -40 je Stufe nach links, auf Stufe 5 beginnt der Gewinn bei 0 ‰; dann
// hebt jeder Treffer auch nüchtern den Pegel und löscht damit den Durst (src/systeme/durst.js), gewollt als Lohn
const KAMPFRAUSCH = { set: "kampfrausch", primaer: "trinkfestigkeit", sekundaer: "sinnlichkeit" };

// Abwehr: gegen die inneren Schadensarten Gift und Alkohol, das Gegenstück zur Abhärtung. Lehrling und Geselle +10
// Widerstand je Stufe: nach Lehrling 50 Punkte (Schaden mal 2/3), nach Geselle 100 (bei regeln.kampf.halbwertWiderstand
// 100 der halbe Schaden), so viel tragen Skills allein. Meister -10 % je Stufe auf die Dauer von Zuständen mit dem Tag
// gift, alkohol oder infektion, bei "multiplizieren" mal 0,5: innere Leiden halten halb so lang, die Infektion, sobald
// es sie als Zustand gibt. Göttlich +20 % je Stufe auf pegelAusWiderstand (src/systeme/abwehr.js): der abgewehrte
// Schaden hebt den Pegel, voll ganz, zu regeln.kampf.pegelJeSchaden 10 je LP (20 Gift, 10 abgewehrt: +1 ‰)
const ABWEHR = { set: "abwehr", primaer: "trinkfestigkeit", sekundaer: "koerperlichkeit" };
const ABWEHR_ARTEN = ["gift", "alkohol"];
const ABWEHR_JE_TIER = [
  ABWEHR_ARTEN.map((schadensart) => ({ ziel: "widerstand", tag: schadensart, art: "plus", betrag: 10 })),
  ABWEHR_ARTEN.map((schadensart) => ({ ziel: "widerstand", tag: schadensart, art: "plus", betrag: 10 })),
  [...ABWEHR_ARTEN, "infektion"].map((tag) => ({ ziel: "dauer.zustand", tag, art: "prozent", betrag: -10 })),
  ABWEHR_ARTEN.map((schadensart) => ({ ziel: "pegelAusWiderstand", tag: schadensart, art: "plus", betrag: 20 })),
];

// Rauschkraft: die körperliche Seite des Rauschs, für die Brauserkerin; steht allein. Lehrling: +2 % Nahkampfschaden je
// Stufe ab 4, 8, 12 und 20 ‰ (je ein Eintrag, bei "multiplizieren" mal 1,1 je Schwelle): ab 4 ‰ +10 %, ab 8 ‰ +21 %,
// ab 12 ‰ +33 %, ab 20 ‰ +46 %. Geselle: ab 4 ‰ stößt ein Nahkampftreffer mit 5 % je Stufe (bis 25 %) das Ziel ein Feld
// zurück, ab 12 ‰ zwei Felder (daten/effekte.js rauschstoss, Aufprall 1W6 je verbliebenem Feld). Meister: ab 12 ‰ hält
// eine Betäubung -10 % je Stufe kürzer, mal 0,5 (src/systeme/betaeubung.js). Göttlich: wen Ninkasi gegen ein Hindernis
// stößt, ist mit 15 % je Stufe (bis 75 %) betäubt; ohne Dämpfung der Kette, sonst halbierte sie die Chance nach dem Stoß
const RAUSCHKRAFT = { set: "rauschkraft", primaer: "trinkfestigkeit", sekundaer: "koerperlichkeit" };
const RAUSCHKRAFT_SCHWELLEN = [400, 800, 1200, 2000];
const RAUSCHSTOSS = { bei: "nach_treffer", rolle: "quelle", tag: "nahkampf", ziel: "ziel", chance: 5 };

// Bierbauch: ein Teil des Schadens senkt den Pegel statt der LP (src/systeme/bierbauch.js, Kosten
// regeln.kampf.pegelJeSchaden 10 Pegel je LP); der Pegel begrenzt, was abgefangen wird. Lehrling und Geselle je +5
// Prozentpunkte Anteil je Stufe: 25 %, zusammen 50 %. Meister -10 % Kosten je Stufe, bei "multiplizieren" mal 0,5:
// 5 Pegel je LP, 6 ‰ fangen dann 120 LP. Göttlich: Krits zählen mit 20 % des Anteils je Stufe, voll ausgebaut wie
// jeder Treffer; ohne ihn fängt der Bierbauch Krits gar nicht ab.
const BIERBAUCH = { set: "bierbauch", primaer: "trinkfestigkeit", sekundaer: "koerperlichkeit" };
const BIERBAUCH_JE_TIER = [
  [{ ziel: "schadenAufPegel", art: "plus", betrag: 5 }],
  [{ ziel: "schadenAufPegel", art: "plus", betrag: 5 }],
  [{ ziel: "pegelJeSchaden", art: "prozent", betrag: -10 }],
  [{ ziel: "schadenAufPegelKrit", art: "plus", betrag: 20 }],
];

// Kampftrinken: das Trinken im Kampf (src/systeme/inventar.js, Befehl trinken), je Tier eine eigene Wirkung, die
// Chancen nur im Kampf. Lehrling -10 % Zeit je Stufe für jedes Getränk (100 → 50), Geselle +10 % Chance je Stufe, dass
// ein Getränk im Kampf keine Zeit kostet (bis 50 %; höchstens eine Aktion ohne Zeit zwischen zweien mit Zeit), Meister
// +10 % Chance je Stufe auf einen zweiten Schluck desselben Getränks in derselben Aktion (bis 50 %, verbraucht ein
// zweites Stück), göttlich +10 % Wirkung je Stufe für gebraute Sude im Kampf (trinken.wirkung, bis +50 %)
const KAMPFTRINKEN = { set: "kampftrinken", primaer: "trinkfestigkeit", sekundaer: "gewandtheit" };
const IM_KAMPF = [{ bedingung: "im_kampf" }];

// Durststrecke: gegen die Uhr des Dursts (src/systeme/durst.js, Stufen in daten/ninkasi.js), mit doppeltem Rang (2 und
// 4 statt 1 und 2), nimmt den Druck nie ganz; je Tier -10 % je Stufe, bei "multiplizieren" mal 0,5. Lehrling: der Durst
// wächst halb so schnell ("wachstum.durst"), "durstig" nach 3000 statt 1500 Weltticks, "ausgedorrt" nach 14 000 statt
// 7000. Geselle: die Strafen halb so stark ("strafen.durst"), "durstig" +5 % Zeit und -37 % Regeneration statt +10 %
// und -75 %, "ausgedorrt" +100 % und -44 % statt +200 % und -88 %.
const DURSTSTRECKE = { set: "durststrecke", primaer: "trinkfestigkeit", sekundaer: "koerperlichkeit" };

// Unauffälligkeit: gegen die Uhr der nachrückenden Gegner (regeln.nachruecken, src/systeme/nachruecken.js), doppelter
// Rang (2, 4, 8); die Uhr läuft weiter, nur langsamer. Lehrling +20 % Abstand je Stufe (mal 2: [400, 800] → [800, 1600]
// Weltticks), Geselle -10 % Höchstzahl je Stufe (mal 0,5: 6 → 3 zugleich, nie unter 1), Meister +3 Felder
// Mindestabstand je Stufe (15 → 30)
const UNAUFFAELLIGKEIT = { set: "unauffaelligkeit", primaer: "gewandtheit", sekundaer: "sinnlichkeit" };

// Kennerschaft (src/systeme/kennen.js, src/systeme/verschleiss.js): Lehrling +12 Kennerschaft je Stufe (0 → 60; ein
// Absud mit Schwierigkeit 50 beim Aufheben zu 19 → 55 % erkannt, beim Benutzen schneller), Geselle +20 % Fluchgespür je
// Stufe (beim Aufheben spürt sie den Fluch eines Stücks, ab Stufe 5 sicher), Meister +10 Pflege je Stufe (0 → 50: so oft
// tut ein Abnutzen ihrer Ausrüstung nichts, ihr Gepäck verdirbt halb so schnell, ohne die Sude); göttlich (verborgene
// Stärken wecken) folgt mit den Affixen
const KENNERSCHAFT = { set: "kennerschaft", primaer: "sinnlichkeit", sekundaer: "braukunde" };

// Standfestigkeit: mildert die Strafen des Rauschs, ohne die Schwellen zu verschieben, je Tier eine (daten/ninkasi.js,
// stoffwechsel.rausch und filmriss). Lehrling: Torkeln -9 % je Stufe, bei "multiplizieren" mal 0,55 (30 % ab 32 ‰
// werden 16,5 %). Geselle: Danebenschlagen (Nahkampf, Schießen, Werfen) und verpatzte Magie (daten/risiken.js) je
// -9 % je Stufe, mal 0,55 (Magie bei 32 ‰ 50 → 27,5 %), dazu +1 Genauigkeit je Stufe ab 8 ‰, der Abzug von bis zu -20
// wird -15 und verschwindet bei 8 bis 12 ‰ ganz. Meister: Filmriss -12 % je Stufe, mal 0,4 (25 % ab 64 ‰ werden 10 %).
// Göttlich: nach dem Filmriss bleiben je Stufe 20 % der erinnerten Karte in Brocken stehen, voll ausgebaut die ganze
const STANDFESTIGKEIT = { set: "standfestigkeit", primaer: "trinkfestigkeit", sekundaer: "gewandtheit" };
const STANDFESTIGKEIT_JE_TIER = [
  [{ ziel: "rausch.abweichen", art: "prozent", betrag: -9 }],
  [
    { ziel: "rausch.daneben_schlagen", art: "prozent", betrag: -9 },
    { ziel: "risiko.verpatzt", art: "prozent", betrag: -9 },
    { ziel: "genauigkeit", art: "plus", betrag: 1, wenn: [{ bedingung: "pegel_ab", wert: 800 }] },
  ],
  [{ ziel: "rausch.filmriss", art: "prozent", betrag: -12 }],
  [{ ziel: "filmriss.erinnerung", art: "plus", betrag: 20 }],
];

// Fernsicht: Ninkasi sieht weiter, +2 Felder Sichtweite je Stufe; aus 3 Feldern (daten/ninkasi.js) werden 13, 23, 33
// und 43, ab Lehrling 3 sieht sie weiter als ein gewöhnliches Wesen (7); je Lichtstufe nach regeln.licht der Anteil davon
const FERNSICHT = {
  set: "fernsicht", primaer: "sinnlichkeit", sekundaer: "gewandtheit",
  jeStufe: [{ ziel: "reichweiteSicht", art: "plus", betrag: 2 }],
};

// Dämmersicht: Ninkasi sieht auf dämmrigen und dunklen Feldern weiter, bis sie sie wie helle sieht; Lehrling +5
// Prozentpunkte je Stufe auf den Anteil dämmrig (75 → 100), Geselle +10 je Stufe auf dunkel (50 → 100); finstere Felder
// bleiben der Nachtsicht
const DAEMMERSICHT = { set: "daemmersicht", primaer: "sinnlichkeit", sekundaer: "klugheit" };

// Nachtsicht: Ninkasi sieht auf finstere Felder einen Anteil ihrer Sichtweite (sichtAnteil.finster, Vorgabe 0), nie
// weniger als sicht.imFinstern (2); Lehrling und Geselle je Stufe +4 Prozentpunkte (20, 40), Meister +2 (50): voll die
// halbe Sichtweite, so weit wie dunkel ohne Dämmersicht; mit voller Fernsicht (43) 8, 17 und 21 Felder, mit der
// Startsicht (3) bleibt es bei 2
const NACHTSICHT = { set: "nachtsicht", primaer: "sinnlichkeit", sekundaer: "trinkfestigkeit" };

// Gespür für Wesen: Ninkasi spürt Wesen ohne Licht (src/systeme/sinne.js), ein offenes Feld kostet 1, ein festes 5
// (regeln.wahrnehmung.spuerkostenFest); ohne das Set gar nicht. Lehrling +2 Reichweite je Stufe, voll 10 (die
// Probegegner spüren 3): offen weit, durch eine Wand 5 Felder in den Raum dahinter; Geselle +2 je Stufe, voll 20 wie
// die übrigen Gespüre: hinter eine Wand 15 Felder, hinter zwei 10, hinter drei 5, hinter vier nichts
const GESPUER_WESEN = { set: "gespuer_wesen", primaer: "sinnlichkeit", sekundaer: "braukunde" };

// Gespür für Schätze (src/systeme/schatzgespuer.js): Ninkasi spürt aufhebbare Gegenstände auf Feldern, die sie nicht
// sieht, und erinnert sie auf der Karte, gedämpft durch Festes wie das Gespür für Wesen; ohne das Set gar nicht.
// Lehrling +4 reichweiteSchaetze je Stufe (4 → 20: ab Stufe 2 durch eine Wand in den Raum dahinter, voll 15 Felder
// hinter eine Wand, 10 hinter zwei, 5 hinter drei), Geselle +4 reichweiteSchatzart je Stufe, bis dahin spürt sie auch die Art (Waffe, Getränk usw.),
// voll so weit wie das Spüren selbst
const GESPUER_SCHAETZE = { set: "gespuer_schaetze", primaer: "sinnlichkeit", sekundaer: "klugheit" };

// Gespür für Magie (src/systeme/magiegespuer.js): Ninkasi spürt magische Gegenstände und Wesen auf Feldern, die sie
// nicht sieht, gedämpft durch Festes wie das Gespür für Wesen; ohne das Set gar nicht; nie welche Magie. Lehrling +2
// reichweiteMagie je Stufe, voll 10: offen weit, durch eine Wand 5 Felder in den Raum dahinter; Geselle +2 je Stufe,
// voll 20 wie die übrigen Gespüre: hinter eine Wand 15 Felder, hinter zwei 10, hinter drei 5, hinter vier nichts
const GESPUER_MAGIE = { set: "gespuer_magie", primaer: "sinnlichkeit", sekundaer: "braukunde" };

// Fallengespür (src/systeme/fallen.js): Lehrling +12 Entdecken je Stufe (30 → 90; gegen Tarnung 40 daneben 43 → 69 %,
// auf 3 Felder 27 → 53 % je Zug), Geselle +1 Feld Reichweite des Entdeckens je Stufe (regeln.fallen.reichweite 5 →
// 10), Meister +1 Feld Ahnung je Stufe (0 → 5 Kosten des Spürens, ohne Licht, nie hinter eine Wand (kostet 5): eine Meldung
// ohne Ort, Reisen halten an), göttlich +20 Tastsinn je Stufe: Fallen auf Nachbarfeldern bis zu dieser Tarnung
// entdeckt sie sicher, ohne Licht (plumpe mit 20 ab Stufe 1, meisterhafte mit 80 ab Stufe 4, alle bis 100 mit Stufe 5)
const FALLENGESPUER = { set: "fallengespuer", primaer: "sinnlichkeit", sekundaer: "klugheit" };

// Schleichen: Ninkasi wird später bemerkt und schwerer verfolgt. Lehrling -8 % Heimlichkeitsweite je Stufe (mal 0,6;
// aus 7 Feldern werden 4, im Hellen 6 → 3, nach einem Kampf 14 → 8; die Spurweite, dreimal die Weite, fällt mit, 21 →
// 12), Geselle -1 Feld Reichweite des Dufts je Stufe (regeln.duft.reichweite 8 → 3: Jäger abseits ihres Wegs finden
// die Spur seltener, ihr Weg selbst trägt sie weiter), Meister -10 % Haltbarkeit des Dufts je Stufe (mal 0,5, frisch
// 20 → 10 Züge, Jäger verlieren die Spur früher; beide in src/systeme/duft.js), göttlich lautloser Tod: eine
// Nahkampfaktion, die nur Ahnungslose angreift und alle tötet, macht mit 20 % je Stufe (voll sicher) keinen Lärm und
// zählt für die Heimlichkeit nicht als Kampf (src/systeme/kampf.js); wer den Mord sieht, kann sie weiter bemerken
const SCHLEICHEN = { set: "schleichen", primaer: "gewandtheit", sekundaer: "sinnlichkeit" };

// Ausweichen: +4 Ausweichen je Stufe in jedem Tier, gegen jeden Trefferwurf gegen Ausweichen (Nahkampf, Schüsse, Würfe,
// zielende Zauber); aus 0 werden 20, 40, 60 und 80, ein Angriff mit Genauigkeit 70 trifft so (mit der Grundverteidigung
// 20) statt zu 78 % zu 64, 54, 47 und 41 %
const AUSWEICHEN = {
  set: "ausweichen", primaer: "gewandtheit", sekundaer: "sinnlichkeit",
  jeStufe: [{ ziel: "ausweichen", art: "plus", betrag: 4 }],
};

// Abhärtung, vier Sets mit je drei Tiers gegen die äußeren Schadensarten (Hitze: Feuer, Ätzendes: Säure und Lauge,
// Strom: Elektrisch, Kälte: Kälte; Strahlung später nach demselben Muster). Lehrling und Geselle +10 Widerstand je Stufe: nach Lehrling 50 Punkte (Schaden mal 2/3), nach
// Geselle 100 (bei regeln.kampf.halbwertWiderstand 100 der halbe Schaden), so viel tragen Skills allein. Meister -10 %
// je Stufe auf die Dauer des Folgeschadens (Zustände mit dem Tag der Schadensart, src/systeme/zustaende.js,
// zustandsdauer), bei "multiplizieren" mal 0,5: brennend und verätzt halten halb so lang
function abhaertungJeTier(schadensarten) {
  return [
    schadensarten.map((schadensart) => ({ ziel: "widerstand", tag: schadensart, art: "plus", betrag: 10 })),
    schadensarten.map((schadensart) => ({ ziel: "widerstand", tag: schadensart, art: "plus", betrag: 10 })),
    schadensarten.map((schadensart) => ({ ziel: "dauer.zustand", tag: schadensart, art: "prozent", betrag: -10 })),
  ];
}
const ABHAERTUNG_HITZE = { set: "abhaertung_hitze", primaer: "koerperlichkeit", sekundaer: "trinkfestigkeit" };
const ABHAERTUNG_HITZE_JE_TIER = abhaertungJeTier(["feuer"]);
const ABHAERTUNG_AETZENDES = { set: "abhaertung_aetzendes", primaer: "koerperlichkeit", sekundaer: "braukunde" };
const ABHAERTUNG_AETZENDES_JE_TIER = abhaertungJeTier(["saeure", "lauge"]);
const ABHAERTUNG_STROM = { set: "abhaertung_strom", primaer: "koerperlichkeit", sekundaer: "gewandtheit" };
const ABHAERTUNG_STROM_JE_TIER = abhaertungJeTier(["elektrisch"]);
const ABHAERTUNG_KAELTE = { set: "abhaertung_kaelte", primaer: "koerperlichkeit", sekundaer: "trinkfestigkeit" };
const ABHAERTUNG_KAELTE_JE_TIER = abhaertungJeTier(["kaelte"]);

// Nahkampf allgemein: Grundset mit vier Tiers, wirkt für jeden Angriff mit dem Tag nahkampf, die Faust eingeschlossen.
// Lehrling +4 Genauigkeit je Stufe (+20, hebt einen vollen Tier Ausweichen auf: der Dolch mit 90 trifft ein Ziel mit 80
// Ausweichen zu 55 statt 47 %), Geselle +3 % Schaden je Stufe (bei "multiplizieren" mal 1,15), Meister +2 Kritchance je
// Stufe (+10, bei regeln.kampf.halbwertKritchance 50 krittet der Dolch mit 10 zu 29 statt 17 %, die Faust zu 17 statt
// 0 %), göttlich +10 Kritfaktor je Stufe (regeln.kampf.kritfaktor 150 → 200, der Krit verdoppelt); Meister und
// göttlich gelten unabhängig von der Waffe und stärken die Krits, an denen die göttlichen Tiers der Gattungen hängen
const NAHKAMPF_ALLGEMEIN = { set: "nahkampf_allgemein", primaer: "koerperlichkeit", sekundaer: "gewandtheit" };
const NAHKAMPF_ALLGEMEIN_JE_TIER = [
  [{ ziel: "genauigkeit", tag: "nahkampf", art: "plus", betrag: 4 }],
  [{ ziel: "schaden", tag: "nahkampf", art: "prozent", betrag: 3 }],
  [{ ziel: "kritchance", tag: "nahkampf", art: "plus", betrag: 2 }],
  [{ ziel: "kritfaktor", tag: "nahkampf", art: "plus", betrag: 10 }],
];

// Fernkampf allgemein: Grundset mit vier Tiers, wirkt für jeden Schuss mit dem Tag fernkampf, nicht für Würfe (wurf).
// Lehrling -15 % Abzug nach Entfernung je Stufe (src/systeme/flug.js; voll bleibt ein Viertel: der Kurzbogen verliert
// auf 8 Felder 5 statt 20), Geselle +3 % Schaden je Stufe (mal 1,15), Meister +1 Reichweite je Stufe (+5, der
// Kurzbogen reicht 13 statt 8 Felder; der Abzug wächst dort im selben Takt weiter), göttlich +10 Kritfaktor je Stufe
// (150 → 200, macht vor allem den ersten Schuss auf ein ahnungsloses Ziel stark, der immer krittet); Meister und
// göttlich gelten unabhängig von der Gattung und gehen nicht in ihr Muster (Genauigkeit, Schaden, Tempo)
const FERNKAMPF_ALLGEMEIN = { set: "fernkampf_allgemein", primaer: "gewandtheit", sekundaer: "sinnlichkeit" };
const FERNKAMPF_ALLGEMEIN_JE_TIER = [
  [{ ziel: "entfernungsabzug", tag: "fernkampf", art: "prozent", betrag: -15 }],
  [{ ziel: "schaden", tag: "fernkampf", art: "prozent", betrag: 3 }],
  [{ ziel: "reichweite", tag: "fernkampf", art: "plus", betrag: 1 }],
  [{ ziel: "kritfaktor", tag: "fernkampf", art: "plus", betrag: 10 }],
];

// Spannwaffen: Gattung des Fernkampfs (Schleuder, Bogen, Armbrust), wirkt für jeden Schuss mit dem Tag spann. Lehrling
// +4 Genauigkeit je Stufe (+20, der Kurzbogen trifft mit 105 statt 85), Geselle +5 % Schaden je Stufe (mal 1,25),
// Meister -4 % Zeit je Stufe für Schuss und Nachladen (mal 0,8: Kurzbogen 150 → 120, Schleuder 100 → 80, die Armbrust
// lädt 250 → 200 nach; src/systeme/fernkampf.js gibt die Tags des Schusses an die Zeitkosten), göttlich Durchschuss
// ab Stufe 1, 3 und 5 je ein Wesen mehr (1, 2, 3; src/systeme/flug.js). Staffel zum Grundset (Regel vorne in docs/Skills.md):
// der Lehrling braucht Fernkampf allgemein (Lehrling) 3, der Meister Fernkampf allgemein (Geselle) 3; Krits bleiben
// bei Fernkampf allgemein (göttlich)
const SPANNWAFFEN = { set: "spannwaffen", primaer: "gewandtheit", sekundaer: "koerperlichkeit" };

// Schildkampf (src/systeme/ausruestung.js, Schilde; src/systeme/schild.js): steht allein. Jeder Tier -5 % je Stufe auf
// Gewicht und Ausweichabzug des Schilds (je Tier mal 0,75, alle vier mal 0,32: der Prüfschild bremst 1 statt 4 % und
// nimmt 1 statt 3 Ausweichen). Lehrling +4 Blocken je Stufe nur für den Schild (der Prüfschild blockt mit 20 Punkten und dem Halbwert
// 50 29 %, mit Stufe 5 40/90 = 44 %); Geselle Deckung +16 Widerstand gegen Flächen je Stufe, nur mit Schild (mit den 20
// des Prüfschilds 100: halber Schaden); Meister +20 % Schaden des Schildschlags je Stufe (mal 2), die Fähigkeit kommt
// mit dem Schild; göttlich +10 % Zurückwerfen je Stufe: ein geblocktes Geschoss fliegt zu 50 % auf die Schützin zurück
const SCHILDKAMPF = { set: "schildkampf", primaer: "koerperlichkeit", sekundaer: "gewandtheit" };
const SCHILD_LEICHTER = [{ ziel: "gewicht.schild", art: "prozent", betrag: -5 }, { ziel: "ausweichabzug.schild", art: "prozent", betrag: -5 }];
const MIT_SCHILD = [{ bedingung: "traegt_tag", tag: "schild" }];
const EIN_DURCHSCHUSS = { modifikatoren: [{ ziel: "durchschuss", tag: "spann", art: "plus", betrag: 1 }] };

// Werfen: steht allein, ohne Grundset (die Brau-Magierin wirft Tränke auch ohne Fernkampf), wirkt für jeden Wurf mit dem
// Tag wurf (Wurfwaffen und Zerspringendes, nicht für Schüsse). Lehrling +4 Genauigkeit je Stufe (+20, das Wurfmesser
// trifft mit 100 statt 80) und -6 Streuung je Stufe (Chance 40 % → 10 %), Geselle +1 Reichweite je Stufe (+5, Wurfmesser
// 5 → 10; die neuen Felder kosten Genauigkeit wie die alten), Meister -4 % Zeit je Stufe (mal 0,8, Wurfmesser 70 → 56,
// Vorgabe 100 → 80), göttlich Doppelwurf: nach dem Wurf einer Wurfwaffe mit 10 % je Stufe (voll 50 %) ohne Zeit ein
// zweites Stück desselben Stapels auf dasselbe Ziel (src/systeme/werfen.js), nie ein drittes; Zerspringendes bleibt
// außen vor, die größere Fläche des Gebrauten gehört der Alchemie
const WERFEN = { set: "werfen", primaer: "gewandtheit", sekundaer: "koerperlichkeit" };

// Kurze Klingen: Gattung des Nahkampfs (Hopfenmesser, Dolch, Sichel), wirkt für jeden Angriff mit dem Tag kurze_klinge.
// Lehrling +4 Genauigkeit je Stufe (+20, der Dolch trifft mit 110 statt 90), Geselle +5 % Schaden je Stufe (mal 1,25,
// der Dolchstich 1W6+4 im Mittel 7,5 → 9,4), Meister -4 % Zeit je Stufe für den Angriff (mal 0,8, Dolch 50 → 40),
// göttlich Blutung: jeder Treffer mit kurzer Klinge setzt mit 20 % je Stufe (voll sicher) einen Stapel (daten/zustaende.js
// blutung, 1 Schnittschaden je Stapel und Welttick an der Rüstung vorbei, bis 10); der Dolch mit Meister sticht 2,5-mal
// je Welttick, nach rund 4 Weltticks sind es 10 Stapel und gut 40 % mehr Schaden, gegen Rüstung mehr. Staffel
// zum Grundset: der Lehrling braucht Nahkampf allgemein (Lehrling) 3, der Meister Nahkampf allgemein (Geselle) 3
const KURZE_KLINGEN = { set: "kurze_klingen", primaer: "gewandtheit", sekundaer: "sinnlichkeit" };

// Lange Klingen: Gattung des Nahkampfs (Schwert, Säbel, Zweihänder), wirkt für jeden Angriff mit dem Tag lange_klinge.
// Lehrling +4 Genauigkeit je Stufe (+20, das Schwert trifft mit 100 statt 80, der Zweihänder mit 90 statt 70), Geselle
// +5 % Schaden je Stufe (mal 1,25, der Schwerthieb 1W6+15 im Mittel 18,5 → 23,1), Meister -4 % Zeit je Stufe für den
// Angriff (mal 0,8, Schwert 70 → 56, Zweihänder 100 → 80), göttlich Nachsetzen: nach jedem Angriff mit langer Klinge,
// ob Treffer oder nicht, mit 5 % je Stufe (voll 25 %) sofort ein zweiter ohne Zeit (daten/effekte.js nachsetzen); er
// kann selbst nachsetzen, gedämpft je Kettenstufe (regeln.ausloeser.daempfungProStufe), im Mittel rund 29 % mehr
// Angriffe. Staffel zum Grundset: der Lehrling braucht Nahkampf allgemein (Lehrling) 3, der Meister Nahkampf
// allgemein (Geselle) 3
const LANGE_KLINGEN = { set: "lange_klingen", primaer: "gewandtheit", sekundaer: "koerperlichkeit" };
const NACHSETZEN = { rolle: "quelle", tag: "lange_klinge", ziel: "ziel", effekt: "nachsetzen", chance: 5 };

// Faustkampf: waffenloser Kampf, steht allein ohne Grundset, wirkt für jeden Angriff mit dem Tag waffenlos (die
// angeborene Faust, später Waffen für die Faust); Nahkampf allgemein wirkt über den Tag nahkampf zusätzlich. Lehrling
// +4 Genauigkeit je Stufe (+20, die Faust trifft mit 100 statt 80), Geselle +15 % Schaden je Stufe (mal 1,75, der
// Faustschlag 1W6+2 im Mittel 5,5 → 9,6), Meister Kombination: nach jedem Treffer der Faust mit 5 % je Stufe (voll 25 %)
// sofort ein zweiter Schlag ohne Zeit (daten/effekte.js kombination), der selbst weiterketten kann, gedämpft je
// Kettenstufe (regeln.ausloeser.daempfungProStufe); göttlich die Faust der Göttin, -10 % ruestung_des_ziels je Stufe
// (src/systeme/kampf.js), voll zählt bei jedem Treffer nur die halbe Rüstung
const FAUSTKAMPF = { set: "faustkampf", primaer: "koerperlichkeit", sekundaer: "gewandtheit" };

// Trunkene Faust: waffenloser Kampf im Rausch, steht allein wie der Faustkampf; Lehrling und Meister gelten nur, wenn
// Ninkasi waffenlos kämpft (Bedingung waffenlos, src/systeme/kampf.js), Geselle und göttlich über den Tag waffenlos.
// Lehrling Torkeln: +1 Ausweichen je Stufe ab 4, 8, 12 und 20 ‰ (bei 20 ‰ +4 je Stufe, voll +20 wie ein Tier
// Ausweichen; ein Angriff mit Genauigkeit 70 trifft dann zu 64 statt 78 %). Geselle Tritt: +5 % je Stufe auf die chance
// des Profils tritt an Ninkasi (daten/ninkasi.js, chance 0), voll 25 %; der Tritt folgt der Faust in derselben Aktion
// (daten/effekte.js tritt, 1W6 und ein Feld zurück). Meister Gegenwurf: weicht Ninkasi einem Nahkampfangriff aus, wirft
// sie den Angreifer mit 5 % je Stufe (voll 25 %) um, er ist bis zu seinem nächsten Zug wehrlos (daten/effekte.js
// gegenwurf, Zustand umgeworfen). Göttlich: +2 Genauigkeit je Stufe für waffenlose Angriffe an jeder Schwelle der
// Rauschstrafe (8, 12, 20, 32 ‰, -5 je Schwelle in daten/ninkasi.js stoffwechsel.rausch): Stufe 1 -3, Stufe 3 +1,
// Stufe 5 +5 je Schwelle, bei 32 ‰ also +20 statt -20; das Danebenschlagen bleibt
const TRUNKENE_FAUST = { set: "trunkene_faust", primaer: "trinkfestigkeit", sekundaer: "gewandtheit" };
const TORKELN_SCHWELLEN = [400, 800, 1200, 2000];
const RAUSCHSTRAFE_SCHWELLEN = [800, 1200, 2000, 3200];

// Ringen: das Halten selbst, Grundset für Griffe; der Lehrling erschließt die Technik festhalten (daten/faehigkeiten.js,
// Feld techniken), nur waffenlos. Lehrling +3 Genauigkeit je Stufe für das Festhalten (Tag festhalten, dazu Nahkampf
// allgemein über nahkampf; voll 95 statt 80, gegen Ausweichen 20 trifft es mit 70 % statt 67 %), Geselle
// +20 % je Stufe zustandsdauer_gesetzt mit dem Tag des Zustands festgehalten (src/systeme/zustaende.js dauerDerQuelle;
// 300 → 360, voll 600, vor der abnehmenden Kontrolle), Meister +10 je Stufe auf losreissen (25 % → 35 %, voll 75 %;
// src/systeme/festhalten.js), göttlich Klammern: jeder waffenlose Treffer hält das Ziel mit 10 % je Stufe (voll 50 %)
// fest (daten/effekte.js festhalten_treffer); wer schon ein anderes hält, lässt es dafür los
const RINGEN = { set: "ringen", primaer: "koerperlichkeit", sekundaer: "gewandtheit" };

// Griffe: was Ninkasi mit einem Gehaltenen macht, hängt gestaffelt an Ringen; der Lehrling erschließt die Technik wuergen
// (daten/faehigkeiten.js; Zustand gewuergt in daten/zustaende.js, 2 Schaden je Stapel und Welttick an der Rüstung
// vorbei, ein Stapel mehr je Welttick bis 5). Lehrling +10 % je Stufe Schaden mit dem Tag griff (mal 1,5: Stapel
// 2/4/6/8/10 → 3/6/9/12/15, auch der Schulterwurf), Geselle +20 % je Stufe zweiterStapel mit dem Tag wuergen (voll
// 100 %: zwei Stapel je Welttick, Stapel 5 nach zwei statt vier), Meister +1 je Stufe hoechststapel (5 → 10, 20 Schaden
// je Welttick, mit dem Lehrling 30), göttlich Ohnmacht: +100 je Stufe auf ohnmacht, erreicht das Würgen Stapel 5,
// ist das Ziel 100 bis 500 Zeiteinheiten ohnmächtig und wehrlos (daten/effekte.js wuergen_ohnmacht, Baustein
// betaeuben mit dauerVon, einmal je Würgen, abnehmende Kontrolle). Staffel zum Grundset: der Lehrling braucht Ringen
// (Lehrling) 3, der Meister Ringen (Geselle) 3
const GRIFFE = { set: "griffe", primaer: "gewandtheit", sekundaer: "koerperlichkeit" };

// Wuchtwaffen: Gattung des Nahkampfs (Schöpfkelle, Fasshammer, Streitkolben), wirkt für jeden Angriff mit dem Tag
// wucht. Lehrling +4 Genauigkeit je Stufe (+20, der Fasshammer trifft mit 90 statt 70), Geselle +5 % Schaden je Stufe
// (mal 1,25, der Hammerschlag 2W6+3 im Mittel 10 → 12,5), Meister -4 % Zeit je Stufe für den Angriff (mal 0,8,
// Fasshammer 100 → 80, Schöpfkelle 70 → 56), göttlich Betäubung: ein Krit mit der Wuchtwaffe betäubt mit 20 % je Stufe
// (voll sicher) für 100 Zeiteinheiten (daten/effekte.js betaeubender_schlag); Wehrlose werden nie von selbst kritisch
// getroffen, so betäubt erst der nächste Krit nach dem Erwachen, und die abnehmende Kontrolle (regeln.kontrolle) kürzt
// Betäubungen in Folge. Staffel zum Grundset: der Lehrling braucht Nahkampf allgemein (Lehrling) 3, der Meister
// Nahkampf allgemein (Geselle) 3; die Kritchance kommt aus Nahkampf allgemein (Meister)
const WUCHTWAFFEN = { set: "wuchtwaffen", primaer: "koerperlichkeit", sekundaer: "trinkfestigkeit" };

// Stangenwaffen: Gattung des Nahkampfs (Maischegabel, Speer, Hellebarde), wirkt für jeden Angriff mit dem Tag stange.
// Lehrling +4 Genauigkeit je Stufe (+20, der Prüfspeer trifft mit 100 statt 80), Geselle +5 % Schaden je Stufe (mal 1,25,
// der Speerstoß 1W8+11 im Mittel 15,5 → 19,4), Meister -4 % Zeit je Stufe für den Angriff (mal 0,8, Prüfspeer 70 → 56),
// göttlich Zuvorkommen: tritt ein Feind in die Reichweite der Stangenwaffe, sticht sie mit 20 % je Stufe (voll sicher)
// sofort zu, ohne Zeit (src/systeme/zuvorkommen.js); mit Reichweite 2 meist schon zwei Felder vor ihr. Staffel zum
// Grundset: der Lehrling braucht Nahkampf allgemein (Lehrling) 3, der Meister Nahkampf allgemein (Geselle) 3
// Entrinnen (src/systeme/kampf.js, Entrinnen): nur nach einem Ausweichen gegen einen Trefferwurf mit dem Tag flaeche und
// einem Effekt sonst (Explosion, Feuerball, Schwall für einen Augenblick; liegende Flächen haben keinen Trefferwurf).
// Lehrling -10 % je Stufe entrinnenSchaden auf den Schaden aus sonst (Stufe 1 mal 0,9, Stufe 5 mal 0,5: vom halben
// Schaden einer Explosion bleibt ein Viertel); Geselle +10 je Stufe entrinnenChance, sonst entfällt ganz (10 bis 50 %,
// nie sicher keinen Schaden)
const ENTRINNEN = { set: "entrinnen", primaer: "gewandtheit", sekundaer: "sinnlichkeit" };

// Reaktion (src/systeme/reaktion.js): Rettungswurf mit dem Kampfwert reaktion gegen den Halbwert
// regeln.kampf.halbwertReaktion 50. Lehrling +10 Reaktion je Stufe: einer ausgelösten Falle entgeht Ninkasi mit 17 %
// (Stufe 1) bis 50 % (Stufe 5); Geselle +20 Widerstand je Stufe gegen Schaden mit dem Tag falle (100: halber Schaden);
// Meister +20 % je Stufe reaktionUeberraschung: gegen Angriffe von Wesen, die sie nicht wahrnimmt, zählt dieser Anteil
// der Reaktion (mit Lehrling 5 von 17 % bis 50 %); göttlich +10 % je Stufe fallenVerpuffen: die Falle verpufft beim
// Auslösen ganz, vor dem Rettungswurf (50 %, zusammen mit dem Lehrling entgeht sie drei von vier Fallen)
const REAKTION = { set: "reaktion", primaer: "gewandtheit", sekundaer: "sinnlichkeit" };

// Parieren (src/systeme/kampf.js, Parieren): nur im Nahkampf und mit einer Nahkampfwaffe in der Hand, nach dem Blocken,
// danach eine Abklingzeit nach dem Tempo der Waffe (regeln.kampf.paradeErholung). Lehrling und Geselle +3 Parieren je
// Stufe: 15 Punkte parieren mit dem Halbwert 50 23 % der Nahkampftreffer, 30 Punkte 37,5 %; die Waffe wirkt darauf
// (der Fasshammer halbiert). Meister und göttlich je +5 % Riposte je Stufe (25 %, zusammen 50 %): nach einer Parade
// schlägt Ninkasi ohne Zeit mit ihren Nahkampfwaffen zurück
const PARIEREN = { set: "parieren", primaer: "gewandtheit", sekundaer: "koerperlichkeit" };
const PARADE = [{ ziel: "parieren", art: "plus", betrag: 3 }];
const RIPOSTE = [{ ziel: "riposte", art: "plus", betrag: 5 }];

const STANGENWAFFEN = { set: "stangenwaffen", primaer: "gewandtheit", sekundaer: "klugheit" };

// Dolch: Spezialisierung der Kurzen Klingen, wirkt für jeden Angriff mit dem Tag dolch. Spezialisierungen haben den rang
// 2, 4, 8 und 8 (docs/Skills.md, Spezialisierungen). Lehrling bis Meister geben je +4 % Schaden je Stufe (je Tier mal
// 1,2, zusammen mal 1,73) und einen Kniff: Lehrling +20 Kritfaktor je Stufe gegen Ahnungslose (der Hinterhalt macht das
// 2,5- statt 1,5-Fache), Geselle +20 Kritchance je Stufe gegen Wehrlose, die sonst nie kritisch getroffen werden
// (die Punkte sättigen über halbwertKritchance, 29 % Krits auf Stufe 1, 67 % auf Stufe 5), Meister Zwischen die Rippen, -20 %
// Rüstung des Ziels je Stufe, wenn es ahnungslos oder wehrlos ist (voll keine), göttlich Mordserie: nach einem
// tödlichen Stich sind mit 20 % je Stufe die nächsten Stiche kurz Hinterhalte (daten/zustaende.js mordserie)
const DOLCH = { set: "dolch", primaer: "gewandtheit", sekundaer: "sinnlichkeit" };

// Bogen: Spezialisierung der Spannwaffen, wirkt für jeden Schuss mit dem Tag bogen; rang wie beim Dolch. Lehrling bis
// Meister geben je +4 % Schaden je Stufe (je Tier mal 1,2, zusammen mal 1,73) und einen Kniff: Lehrling Eingeschossen,
// +4 Kritchance je Stufe, wenn die letzte Aktion schon ein Schuss war (über halbwertKritchance 7 % Krits auf Stufe 1,
// 29 % auf Stufe 5), Geselle Festnageln: ein Krit hält das Ziel mit 20 % je Stufe fest (daten/zustaende.js
// festgenagelt), Meister Stehendes Ziel, +10 Kritchance je Stufe gegen Festgenagelte (mit dem Lehrling 58 %), göttlich
// Pfeil auf der Sehne: nach einem tödlichen Schuss kosten er und die nächsten mit 20 % je Stufe kurz die halbe Zeit
// (daten/zustaende.js pfeil_auf_der_sehne)
const BOGEN = { set: "bogen", primaer: "gewandtheit", sekundaer: "sinnlichkeit" };
const BOGENSCHADEN = { ziel: "schaden", tag: "bogen", art: "prozent", betrag: 4 };

// Braupaddel: Spezialisierung der Wuchtwaffen, Ränge und Staffel wie beim Dolch. Lehrling bis Meister geben je +4 %
// Schaden je Stufe für Angriffe mit dem Tag braupaddel (je Tier mal 1,2, zusammen mal 1,73) und einen Kniff, der nur mit
// angelegtem Braupaddel gilt (MIT_BRAUPADDEL), denn die Tags rundumschlag und anstuermen tragen auch andere Waffen:
// Lehrling, Weiter Schwung, -6 % Abklingzeit des Rundumschlags je Stufe (600 → 420, mit Zweihand, Meister, 210),
// Geselle, Wucht des Anlaufs, +10 % Schaden beim Anstürmen je Stufe (mal 1,5), Meister, Umrennen, ein Treffer beim
// Anstürmen wirft mit 20 % je Stufe um (wehrlos bis zur nächsten Aktion, als Kontrolle bei Wiederholung kürzer),
// göttlich Neuer Schwung: ein tödlicher Hieb macht Rundumschlag und Anstürmen mit 20 % je Stufe sofort wieder bereit
const BRAUPADDEL = { set: "braupaddel", primaer: "koerperlichkeit", sekundaer: "trinkfestigkeit" };
const PADDELSCHADEN = { ziel: "schaden", tag: "braupaddel", art: "prozent", betrag: 4 };
const MIT_BRAUPADDEL = [{ bedingung: "traegt_tag", tag: "braupaddel" }];

// Zweihand: Handhabung mit einer Waffe, die beide Hände belegt (Tag zweihand am Profil und am Stück,
// src/systeme/ausruestung.js tagsDesStuecks). Lehrling -1 je Stufe auf jede Anforderung der Zweihandwaffe (-5: bei
// Körperlichkeit 10 trägt Ninkasi den Prüfzweihänder mit 15 ohne Abzug statt mit -25 % Genauigkeit und Schaden),
// Geselle -12 % Ausweichabzug je Stufe (mal 0,4: der Fasshammer nimmt 2 statt 5 Ausweichen), Meister +10 % Schaden und
// -10 % Abklingzeit je Stufe für Rundumschlag und Anstürmen (mal 1,5 bzw. mal 0,5; die Fähigkeit kommt mit der Waffe), göttlich
// Durchschlag: 20 % je Stufe des Schadens über die letzten LP eines getöteten Ziels trifft einen Feind daneben (100 %,
// src/systeme/durchschlag.js). Staffel zum Grundset: der Lehrling braucht Nahkampf allgemein (Lehrling) 3, der
// Meister Nahkampf allgemein (Geselle) 3
const ZWEIHAND = { set: "zweihand", primaer: "koerperlichkeit", sekundaer: "gewandtheit" };
const WUCHTIGE_SCHLAEGE = (ziel, betrag) => ["rundumschlag", "anstuermen"].map((tag) => ({ ziel, tag, art: "prozent", betrag }));

// Zwei Waffen: Handhabung mit zwei Waffen (Tag zwei_waffen, die Hände erste_hand und zweite_hand nach der Reihenfolge
// des Anlegens, src/systeme/ausruestung.js); ohne Skill trifft die zweite Hand um 40 % schlechter und um 50 % schwächer,
// die Aktion kostet 50 % mehr (regeln.kampf.zweiteHand), zwei Dolche sind so etwa so stark wie einer. Jeder Tier baut
// einen Abzug um 20 % je Stufe ab, voll ganz: Lehrling die Genauigkeit (der zweite Dolch trifft mit 54 → 90), Geselle
// den Schaden, Meister den Aufschlag, die Aktion kostet dann so viel wie die langsamere Waffe; mit allen dreien sind
// zwei Dolche doppelt so stark wie einer, mit Lehrling und Geselle ein Drittel stärker. Göttlich Wechselschlag: nach
// einem Krit der einen Hand schlägt die andere mit 20 % je Stufe (voll sicher) sofort noch einmal, ohne Zeit
// (daten/effekte.js schlag_der_ersten_hand und schlag_der_zweiten_hand), auch weiter im Wechsel, gedämpft je
// Kettenstufe. Staffel zum Grundset: der Lehrling braucht Nahkampf allgemein (Lehrling) 3, der Meister Nahkampf
// allgemein (Geselle) 3
const ZWEI_WAFFEN = { set: "zwei_waffen", primaer: "gewandtheit", sekundaer: "sinnlichkeit" };
const WECHSELSCHLAG = (tag, effekt) => ({ bei: "nach_treffer", rolle: "quelle", tag, nurKritisch: true, ziel: "ziel", effekt, chance: 20 });

// Fechten: Handhabung mit einer einhändigen Waffe und freier zweiter Hand (Bedingung bzw. Tag einhand_frei,
// src/systeme/ausruestung.js); eine Laterne oder ein Schild in der zweiten Hand macht sie nicht frei. Lehrling +3
// Ausweichen je Stufe (+15, ein Tier Ausweichen gibt +20; keine Genauigkeit, die geben die Gattungen), Geselle +3
// Parieren je Stufe (+15, stapelt mit Parieren: mit dessen vollen Tiers 45 Punkte, 47 statt 37,5 % der Nahkampftreffer),
// Meister Finte: nach jedem Angriff mit freier Hand, ob Treffer oder nicht, ist das Ziel mit 5 % je Stufe (voll 25 %)
// getäuscht (daten/zustaende.js, -50 % Ausweichen, Blocken und Parieren bis nach dem nächsten Angriff gegen es),
// göttlich Blöße: +10 Kritchance je Stufe gegen getäuschte Ziele (+50, der Dolch krittet zu 55 statt 17 %). Staffel
// zum Grundset: der Lehrling braucht Nahkampf allgemein (Lehrling) 3, der Meister Nahkampf allgemein (Geselle) 3
const FECHTEN = { set: "fechten", primaer: "gewandtheit", sekundaer: "klugheit" };
const FREIE_HAND = [{ bedingung: "handhabung", tag: "einhand_frei" }];
const FINTE = { rolle: "quelle", tag: "einhand_frei", ziel: "ziel", effekt: "finte", chance: 5 };

// Waffenwechsel: steht allein, quer zu Fern- und Nahkampf; ein Wechsel ist jedes An- oder Ablegen, an dem eine Waffe
// beteiligt ist (src/systeme/ausruestung.js, Tags waffenwechsel und fern_nah). Lehrling -6 % Zeit je Stufe für jeden
// Wechsel (mal 0,7: zwei Dolche tauschen 200 → 140), Geselle -8 % je Stufe zwischen Fern- und Nahkampf (mal 0,6, mit
// dem Lehrling 0,42: Schwert und Schild gegen den Bogen 300 → 126), Meister +4 Genauigkeit je Stufe (+20) für den
// körperlichen Angriff direkt nach einem Wechsel, göttlich ab Stufe 1 ein Wechsel ohne Zeit je Abklingzeit
// (regeln.kampf.wechselAbklingzeit 3000), -10 % Abklingzeit je Stufe (mal 0,5: 1500)
const WAFFENWECHSEL = { set: "waffenwechsel", primaer: "gewandtheit", sekundaer: "koerperlichkeit" };
const WECHSELKOSTEN = (tag, betrag) => ["kosten.anlegen", "kosten.ablegen"].map((ziel) => ({ ziel, tag, art: "prozent", betrag }));
const NACH_DEM_WECHSEL = [{ bedingung: "letzte_aktion", aktion: "waffenwechsel" }];

// Präzision: steht allein, wirkt für körperliche Angriffe (Tags nahkampf, fernkampf, wurf), nicht für Magie und Psi; sie
// umgeht die Abwehr, statt die Krits der Grundsets zu doppeln. Lehrling gezielter Treffer: -6 % Ausweichen des Ziels je
// Stufe (mal 0,7; der Dolch mit 90 trifft ein Ziel mit 80 Ausweichen zu 54 statt 47 %, die Grundverteidigung bleibt),
// Geselle +2 Kritchance je Stufe nur für Schüsse und Würfe (+10, das Gegenstück zu Nahkampf allgemein (Meister); der
// Kurzbogen krittet zu 17 statt 0 %), Meister Panzerbrecher: bei einem Krit -10 % Rüstung des Ziels je Stufe (voll halb),
// göttlich Schwachstelle: ein Krit macht das Ziel mit 20 % je Stufe (voll sicher) verwundbar (daten/zustaende.js
// verwundbar, -30 % Rüstung für 300 Zeiteinheiten, für alle, die es angreifen)
const PRAEZISION = { set: "praezision", primaer: "gewandtheit", sekundaer: "sinnlichkeit" };
const KOERPERLICH = ["nahkampf", "fernkampf", "wurf"];
const SCHWACHSTELLE = KOERPERLICH.map((tag) => ({ bei: "nach_treffer", rolle: "quelle", tag, nurKritisch: true, ziel: "ziel", effekt: "schwachstelle", chance: 20 }));
// Bestreichen (src/systeme/bestreichen.js): Lehrling 3 → 8 Treffer je Anstrich bzw. Stück Munition je Fläschchen,
// Geselle Auftragen 150 → 60 Zeiteinheiten, Meister Munition und Wurfwaffen x6 (mit vollem Lehrling 48 Stück je
// Fläschchen), göttlich Krit-Faktor des Anstrichs auf seine Stärke x1,2 → x2,0
const BESTREICHEN = { set: "bestreichen", primaer: "gewandtheit", sekundaer: "braukunde" };

// Willenskraft: gegen Psi, die Abwehr des Geistes (Spieldesign in docs/Skills.md, Psi). Lehrling +8 Willenskraft je
// Stufe (+40; ein Psi-Trefferwurf mit Genauigkeit 70 trifft mit der Grundverteidigung 20 zu 54 statt 78 %), Geselle +20
// Widerstand gegen psi je Stufe (100 Punkte, bei regeln.kampf.halbwertWiderstand 100 der halbe Schaden, so viel tragen
// Skills allein), Meister -10 % je Stufe auf die Dauer von Zuständen mit dem Tag geist (geistige Kontrolle wie
// verwirrt), bei "multiplizieren" mal 0,5, göttlich +20 % je Stufe auf ppAusWiderstand (src/systeme/abwehr.js): der
// abgewehrte Psi-Schaden füllt die PP, voll ganz, zu regeln.kampf.ppJeSchaden 1 je LP (20 Psi, 10 abgewehrt: +10 PP).
// Wirkt auch gegen Rückschlag und Kontrollverlust der eigenen Psi, Selbstbeherrschung kommt dazu. Hängt gestaffelt an
// Psi allgemein, eine Stufe milder als die übrigen Sets der Psi (Lehrling 2, Geselle 2), weil die Abwehr auch Builds
// ohne viel eigene Psi dient.
const WILLENSKRAFT = { set: "willenskraft", primaer: "klugheit", sekundaer: "trinkfestigkeit" };
const WILLENSKRAFT_JE_TIER = [
  [{ ziel: "willenskraft", art: "plus", betrag: 8 }],
  [{ ziel: "widerstand", tag: "psi", art: "plus", betrag: 20 }],
  [{ ziel: "dauer.zustand", tag: "geist", art: "prozent", betrag: -10 }],
  [{ ziel: "ppAusWiderstand", tag: "psi", art: "plus", betrag: 20 }],
];

// Magie allgemein: Grundset der Magie (Spieldesign in docs/Skills.md, Magie), alles für Zauber mit dem Tag magie, ohne
// Krits (die trägt der Fokus). Lehrling +100 je Stufe auf risikoverschiebung.verpatzt (src/systeme/faehigkeiten.js): die
// Kurve des Verpatzens (daten/risiken.js) rückt um 1 ‰ je Stufe nach rechts, Fehlschläge erst ab 9 bis 13 ‰ statt 8 ‰,
// bei 32 ‰ 40 statt 50 %; die Standfestigkeit (Geselle) senkt dieselbe Chance in Prozent, beide zusammen wirken. Geselle
// -5 % je Stufe auf die MP-Kosten (bei "multiplizieren" mal 0,75), Meister -10 % je Stufe auf die Abklingzeit (mal 0,5);
// göttlich +20 je Stufe auf mpAusPegel: fehlende MP deckt der Pegel bis zu 20 bis 100 % der Kosten, zu
// regeln.faehigkeiten.pegelJeMp je MP; nüchterner zaubert Ninkasi danach auch sicherer
const MAGIE_ALLGEMEIN = { set: "magie_allgemein", primaer: "klugheit", sekundaer: "braukunde" };
const MAGIE_ALLGEMEIN_JE_TIER = [
  [{ ziel: "risikoverschiebung.verpatzt", tag: "magie", art: "plus", betrag: 100 }],
  [{ ziel: "verbrauch.mp", tag: "magie", art: "prozent", betrag: -5 }],
  [{ ziel: "abklingzeit", tag: "magie", art: "prozent", betrag: -10 }],
  [{ ziel: "mpAusPegel", tag: "magie", art: "plus", betrag: 20 }],
];

// Brauen allgemein: Grundset der Kategorie Brauen (Spieldesign in docs/Skills.md, Brauen), Voraussetzung für alle anderen
// Sets der Kategorie; Meister und göttlich wirken unabhängig von der Schule und anders als deren Muster (Güte). Lehrling
// -10 % je Stufe auf brauen.verderben und brauen.misslingen (mal 0,9 bis 0,5: ein Sud verdirbt zu 9 bis 5 statt 10 %, im
// Holzkessel zu 13 bis 7 statt 15 %, ein Absud misslingt zu 9 bis 5 statt 10 % vor Kräutern und Grad; Hygiene senkt das
// Verderben später multiplikativ dazu). Geselle +10 % je Stufe auf brauen.wirkung (beim Brauen in sud.wirkung
// festgeschrieben, src/systeme/brauen.js) und brauen.maechtigkeit des Absuds (src/systeme/absud.js): dasselbe Profil
// wirkt 110 bis 150 %, über das physikalisch Mögliche hinaus (docs/Brauen.md, Grundsätze); Stil und Rezept bleiben,
// ein mächtigerer Absud steigt im Grad und misslingt dadurch eher. Meister +10 % je Stufe auf brauen.haltbarkeit
// (src/systeme/reifen.js): jede Stufe des Reifens und Verderbens dauert 1,1- bis 1,5-mal so lang. Göttlich +1 je Stufe
// auf handkessel (src/systeme/brauen.js kesselUm): ohne echten Kessel braut Ninkasi aus der Hand, 1 bis 5 Portionen,
// ohne Verderben und Streuung des Kessels
const BRAUEN_ALLGEMEIN = { set: "brauen_allgemein", primaer: "braukunde", sekundaer: "klugheit" };
const BRAUEN_ALLGEMEIN_JE_TIER = [
  [{ ziel: "brauen.verderben", art: "prozent", betrag: -10 }, { ziel: "brauen.misslingen", art: "prozent", betrag: -10 }],
  [{ ziel: "brauen.wirkung", art: "prozent", betrag: 10 }, { ziel: "brauen.maechtigkeit", art: "prozent", betrag: 10 }],
  [{ ziel: "brauen.haltbarkeit", art: "prozent", betrag: 10 }],
  [{ ziel: "handkessel", art: "plus", betrag: 1 }],
];

// Hygiene: sauber brauen (Spieldesign in docs/Skills.md, Brauen), quer zur Kategorie, zwei Tiers. Lehrling -10 % je Stufe
// auf brauen.verderben, ein zweites Mal neben Brauen allgemein (Lehrling) und mit ihm multipliziert: mal 0,9 bis 0,5,
// mit beiden auf Stufe 5 mal 0,25 (ein Sud verdirbt zu 2 statt 10 %, im Holzkessel zu 3 statt 15 %). Geselle +15 je Stufe
// auf brauen.retten (src/systeme/brauen.js): 15 bis 75 % der Chance des Verderbens werden zur Chance, nur sauer zu
// werden (Säure +schwach.plus, kein Essig, kein Verderber); höchstens 75, damit ein Restrisiko bleibt
const HYGIENE = { set: "hygiene", primaer: "klugheit", sekundaer: "braukunde" };

// Sumerische Tradition: Brauschule (Spieldesign in docs/Skills.md, Brauen, Brauschulen), hängt gestaffelt an Brauen
// allgemein; wirkt nur beim Brauen mit der Schule sumerische_tradition, deren Name der Tag ist (src/systeme/brauschulen.js).
// Lehrling -10 % je Stufe auf brauen.verderben und brauen.sauer (mal 0,9 bis 0,5; Sauerwerden 15 → 14 bis 8 %), Geselle +5 % je
// Stufe auf brauen.wirkung (mal 1,05 bis 1,25, mit Brauen allgemein bis 1,88), Meister +3 je Stufe auf brauen.guete
// (Güte +3 bis +15, höchstens 100; klein, weil Rohstoffe, Hefen und Rezeptur auch Güte geben sollen), göttlich
// Überfließender Kessel +10 je Stufe auf ueberfluss: jede Portion ergibt mit 10 bis 50 % eine zweite
const SUMERISCHE_TRADITION = { set: "sumerische_tradition", primaer: "braukunde", sekundaer: "sinnlichkeit" };

// Spontane Gärung: Brauschule des Wagnisses, hängt gestaffelt an Brauen allgemein; wirkt nur mit der Schule
// spontane_gaerung, deren Name der Tag ist; ihre Ausreißer und Launen stehen an der Schule (src/systeme/brauschulen.js).
// Lehrling -10 % je Stufe auf brauen.verderben (mal 0,9 bis 0,5), Geselle +20 Punkte je Stufe auf ausreisser.plus
// (prächtige Sude +70 bis +150 statt +50 % Wirkung), Meister Glückliche Hand +6 Punkte je Stufe auf ausreisser.praechtig
// (56 bis 80 statt 50 % der Ausreißer sind prächtig), göttlich Laune der Luft +20 Punkte je Stufe auf ausreisser.laune
// (20 bis 100 % der prächtigen Sude tragen einen zufälligen Zustand)
const SPONTANE_GAERUNG = { set: "spontane_gaerung", primaer: "braukunde", sekundaer: "trinkfestigkeit" };

// Reinheitsgebot: Brauschule der hohen Güte, hängt gestaffelt an Brauen allgemein; wirkt nur mit der Schule
// reinheitsgebot, deren Name der Tag ist und die nur mit Malz und ober- oder untergäriger Hefe braut
// (src/systeme/brauschulen.js). Lehrling -15 % je Stufe auf brauen.sauer (mal 0,85 bis 0,25; Sauerwerden 15 → 13 bis 4 %),
// Geselle +5 % je Stufe auf brauen.wirkung (mal 1,05 bis 1,25), Meister +4 je Stufe auf brauen.guete (+4 bis +20, höchstens
// 100), göttlich Vollendung +5 je Stufe auf brauen.guete und brauen.gueteHoechstens (die Grenze steigt auf 105 bis 125)
const REINHEITSGEBOT = { set: "reinheitsgebot", primaer: "braukunde", sekundaer: "klugheit" };

// Rezeptur: genau brauen (Spieldesign in docs/Skills.md, Brauen), mit jeder Schule und ohne, hängt gestaffelt an Brauen
// allgemein. Lehrling -10 % je Stufe auf brauen.unschaerfe (mal 0,9 bis 0,5) und +2 auf brauen.guete (+2 bis +10, höchstens
// 100): die engere Streuung trifft öfter, hebt die Güte aber nicht. Geselle Abwandeln +20 je Stufe auf rezept.abwandeln: eine
// Zutat gegen eine verwandte getauscht, 20 bis 100 % des Kniffs bleiben. Meister Nachsteuern +2 je Stufe auf
// brauen.nachsteuern: ein aufgedecktes Zielgebiet zieht einen freien Sud um bis zu 2 bis 10 % jeder Achse heran. Göttlich Eigene
// Handschrift +20 je Stufe auf hausrezept.kniff: ein Hausrezept bekommt mit 20 bis 100 % einen zufälligen Kniff
// (src/systeme/rezepte.js, brauen.js)
const REZEPTUR = { set: "rezeptur", primaer: "klugheit", sekundaer: "braukunde" };

// Getreide: das erste Set der Rohstoffe (Spieldesign in docs/Skills.md, Brauen, Rohstoffe), hängt gestaffelt an Brauen
// allgemein; wirkt über die Rohstoffart getreide aus regeln.brauen.rohstoffarten: Malz, rohes Getreide und Brot
// (src/systeme/rohstoffe.js). Lehrling +5 % je Stufe auf den Extrakt (Gerstenmalz 80 → 84 bis 100), Geselle +5 % je Stufe
// Wirkung und Meister +2 je Stufe Güte, beide nach dem Anteil des Getreides an den Grundstoffen (reiner Malzsud +5 bis
// +25 % und +2 bis +10). Göttlich +20 je Stufe auf rohstoff.staerke: unvermälztes Getreide holt 20 bis 100 % seines
// Rückstands auf Malz auf (Gerste 20 → 32 bis 80, mit Lehrling 5 bis 100)
const GETREIDE = { set: "getreide", primaer: "braukunde", sekundaer: "klugheit" };

// Früchte: wie Getreide, über die Rohstoffart frucht (Datteln, Feigen, Granatäpfel; src/systeme/rohstoffe.js). Lehrling +5 %
// je Stufe auf den Extrakt (Datteln 90 → 95 bis 113), Geselle +5 % je Stufe Wirkung und Meister +3 je Stufe Güte, beide nach
// dem Anteil der Früchte an den Grundstoffen (ein Drittel: +1 bis +8 % und +1 bis +5). Der Meister gibt mehr als bei
// Getreide, weil Früchte im Bier meist Beigabe sind und +2 auf Stufe 1 sonst verfiele. Göttlich +20 % je Stufe auf die MP
// des Suds, ebenso nach Anteil (ein Drittel: +6 bis +33 %, zwei Drittel: +13 bis +66 %)
const FRUECHTE = { set: "fruechte", primaer: "braukunde", sekundaer: "sinnlichkeit" };

// Honig und Zucker: wie Früchte, über die Rohstoffart zucker (Honig, Dattelsirup; src/systeme/rohstoffe.js). Lehrling +5 % je
// Stufe auf den Extrakt (Honig 100 → 105 bis 125), Geselle +5 % je Stufe Wirkung und Meister +3 je Stufe Güte, beide nach
// dem Anteil an den Grundstoffen (ein Drittel: +1 bis +8 % und +1 bis +5). Göttlich +20 % je Stufe auf die Heilung über die
// Zeit (gestaerkt), ebenso nach Anteil (ein Drittel: +6 bis +33 %, zwei Drittel: +13 bis +66 %): sie hält länger an, 1 LP je
// Welttick bleibt
const HONIG_UND_ZUCKER = { set: "honig_und_zucker", primaer: "braukunde", sekundaer: "trinkfestigkeit" };

// Kräuter und Würze: Gruit (Spieldesign in docs/Skills.md, Brauen, Rohstoffe), hängt gestaffelt an Brauen allgemein; weil
// Kräuter keinen Extrakt geben und nicht als Grundstoff zählen, anders als die übrigen Rohstoffe. Lehrling +20 je Stufe
// auf kraeuterkunde (die Vermutung über Senf stimmt zu 57 bis 80 statt 40 %, über Bilsenkraut zu 40 bis 66 statt 25 %)
// und +10 % auf die PP aller Sude. Geselle +10 % je Stufe auf brauen.zusatzgehalt, den Gehalt der festen Wirkungen (für
// Gehaltsstufe 1 auf 4 Portionen 3 statt 4 Kräuter, für Gehaltsstufe 3 11 bis 8 statt 12). Meister +4 je Stufe Güte über die
// Rohstoffart kraeuter, nach dem Anteil der Gewürze an allen Stücken (ein Drittel: +1 bis +6, die Hälfte: +2 bis +10).
// Göttlich +20 je Stufe auf brauen.weitererZusatz: eine zweite feste Wirkung bleibt mit 20 bis 100 % ihrer Dauer
const KRAEUTER_UND_WUERZE = { set: "kraeuter_und_wuerze", primaer: "braukunde", sekundaer: "sinnlichkeit" };

// Hefen und Kulturen: die Gärung selbst (Spieldesign in docs/Skills.md, Brauen), hängt gestaffelt an Brauen allgemein.
// Lehrling +5 % je Stufe auf brauen.vergaerung und +10 % auf brauen.vertraegt (wilde Hefe 60 → 63 bis 75 % und 6 → 6,6 bis
// 9 % Alkohol), auch mit der wilden Flora. Geselle Veredeln +1 je Stufe auf kultur.veredeln, den höchsten Grad einer
// Kultur (je Grad +5 % Wirkung und -1 Punkt Verderben, Grad 5 nach 20 Portionen). Meister +2 je Stufe auf brauen.guete (+2
// bis +10), nur mit einer eigenen Kultur (Tag zuchtkultur), nicht mit der Flora. Göttlich Mutation +3 je Stufe auf
// kultur.mutation: 3 bis 15 % je Portion, bei 4 Portionen rund 11 bis 48 % je Sud (src/systeme/kulturen.js)
const HEFEN_UND_KULTUREN = { set: "hefen_und_kulturen", primaer: "braukunde", sekundaer: "sinnlichkeit" };

// Psi allgemein: Grundset der Psi (Spieldesign in docs/Skills.md, Psi), Voraussetzung für Disziplinen und die Sets quer zu
// ihnen; ohne Krits (die trägt die Schärfe) und ohne Rückschlag und Kontrollverlust (die trägt die Selbstbeherrschung).
// Lehrling -10 % je Stufe auf risiko.fehlschlag (mal 0,9 bis 0,5; nüchtern 30 → 15 %, bei 6 ‰ 5 → 3 %): Prozente statt
// einer verschobenen Kurve, weil Psi ihr Optimum im leichten Rausch hat. Geselle -5 % je Stufe auf die PP-Kosten (mal
// 0,75). Meister +20 je Stufe auf risikoerstattung.fehlschlag (src/systeme/faehigkeiten.js): ein Fehlschlag gibt 20 bis
// 100 % der bezahlten PP zurück, Zeit, Abklingzeit und Glimmer bleiben; göttlich +20 je Stufe auf ppAusPegel: fehlende
// PP deckt der Pegel bis zu 20 bis 100 % der Kosten, zu regeln.faehigkeiten.pegelJePp je PP; der Glimmer zählt die
// vollen Kosten
const PSI_ALLGEMEIN = { set: "psi_allgemein", primaer: "sinnlichkeit", sekundaer: "klugheit" };
const PSI_ALLGEMEIN_JE_TIER = [
  [{ ziel: "risiko.fehlschlag", tag: "psi", art: "prozent", betrag: -10 }],
  [{ ziel: "verbrauch.pp", tag: "psi", art: "prozent", betrag: -5 }],
  [{ ziel: "risikoerstattung.fehlschlag", tag: "psi", art: "plus", betrag: 20 }],
  [{ ziel: "ppAusPegel", tag: "psi", art: "plus", betrag: 20 }],
];

// Selbstbeherrschung: Psi im Rausch beherrschen (Spieldesign in docs/Skills.md, Psi), quer zu den Disziplinen. Willenskraft
// mildert Rückschlag und Kontrollverlust schon über Widerstand und Dauer; Selbstbeherrschung setzt an Stärke und Chance
// der Ausgänge der Risikotabelle an (src/systeme/faehigkeiten.js) und wirkt zusätzlich; hängt gestaffelt an Psi allgemein. Lehrling -10 % je Stufe auf
// risikostaerke.rueckschlag (mal 0,9 bis 0,5: der Rückschlag halb so stark), Geselle +100 je Stufe auf
// risikoverschiebung.rueckschlag (Rückschläge erst ab 13 bis 17 statt 12 ‰, bei 32 ‰ 15 statt 20 %), Meister -10 % je
// Stufe auf risikostaerke.kontrollverlust (Schaden und Verwirrung mal 0,9 bis 0,5), göttlich +20 je Stufe auf
// risikoumlenkung.rueckschlag: mit 20 bis 100 % trifft der Rückschlag das einzelne Ziel statt Ninkasi, mit voller Stärke
const SELBSTBEHERRSCHUNG = { set: "selbstbeherrschung", primaer: "sinnlichkeit", sekundaer: "trinkfestigkeit" };
const SELBSTBEHERRSCHUNG_JE_TIER = [
  [{ ziel: "risikostaerke.rueckschlag", tag: "psi", art: "prozent", betrag: -10 }],
  [{ ziel: "risikoverschiebung.rueckschlag", tag: "psi", art: "plus", betrag: 100 }],
  [{ ziel: "risikostaerke.kontrollverlust", tag: "psi", art: "prozent", betrag: -10 }],
  [{ ziel: "risikoumlenkung.rueckschlag", tag: "psi", art: "plus", betrag: 20 }],
];

// Schärfe: Krits der Psi, das Gegenstück zu Fokus und Präzision (Spieldesign in docs/Skills.md, Psi), quer zu den
// Disziplinen, hängt gestaffelt an Psi allgemein; für Psi-Fähigkeiten mit Trefferwurf (der Gedankenstich würfelt gegen
// die Willenskraft). Lehrling +2 Kritchance je Stufe (+10; eine Fähigkeit ohne eigene Kritchance krittet zu 17 statt 0 %),
// Geselle +10 Kritfaktor je Stufe (x1,5 → x2,0), Meister Gedankenbrecher -10 % je Stufe auf widerstand_bei_krit
// (src/systeme/kampf.js): ein Krit übergeht 10 bis 50 % des Psi-Widerstands des Ziels; göttlich bei
// faehigkeit_vollendet mit Krit mit 10 % je Stufe (voll 50 %) die bezahlten PP zurück, höchstens einmal je Wirken
const SCHAERFE = { set: "schaerfe", primaer: "sinnlichkeit", sekundaer: "klugheit" };
const SCHAERFE_ERSTATTUNG = [{ bei: "faehigkeit_vollendet", rolle: "quelle", tag: "psi", nurKritisch: true, ziel: "selbst", effekt: "schaerfe_erstatten", chance: 10 }];

// Abschirmen: die Heimlichkeit gegen den Geist (Spieldesign in docs/Skills.md, Psi), quer zu den Disziplinen, hängt
// gestaffelt an Psi allgemein; wirkt auf Glimmer und Psi-Jägerinnen (src/systeme/glimmer.js). Lehrling -10 % je Stufe auf
// den Zuwachs des Glimmers (mal 0,9 bis 0,5), Geselle +20 % je Stufe auf die Zeit bis zum Eintreffen nach dem Betreten
// einer Ebene (mal 1,2 bis 2, also 200 bis 2000 statt 100 bis 1000 Weltticks) und +2 Schritte je Stufe auf den Abstand
// beim sofortigen Erscheinen (22 bis 30 statt 20), Meister +20 je Stufe Chance, dass die Jägerin Ninkasis Ort nicht kennt
// und wach statt jagend kommt (20 bis 100 %), göttlich +10 je Stufe: tötet Ninkasi eine Jägerin, sinkt ihr Glimmer um 10
// bis 50 %, zusätzlich zu dem Drittel beim Auftreten
const ABSCHIRMEN = { set: "abschirmen", primaer: "sinnlichkeit", sekundaer: "klugheit" };
const ABSCHIRMEN_JE_TIER = [
  [{ ziel: "glimmer", art: "prozent", betrag: -10 }],
  [{ ziel: "jaegerinEintreffen", art: "prozent", betrag: 20 }, { ziel: "jaegerinAbstand", art: "plus", betrag: 2 }],
  [{ ziel: "jaegerinOhneSpur", art: "plus", betrag: 20 }],
  [{ ziel: "glimmerBeimSieg", art: "plus", betrag: 10 }],
];

// Meditation (src/systeme/meditation.js): der Lehrling erschließt die Technik meditieren (daten/faehigkeiten.js, nur
// außerhalb des Kampfes, Abklingzeit 180000, etwa eine gründliche Ebene): sie fasst den Pegel bis 10 ‰ in die Sammlung,
// 5 Stärke je ‰; die entlädt sich beim ersten erlittenen Schaden oder beim ersten Zauber mit dem Tag magie in die
// Klarheit (daten/zustaende.js, Dauer 500): je Stärke +1 % Schaden und Dauer gesetzter Zustände für Zauber.
// Lehrling +20 % je Stufe sammlungsstaerke (6 bis 10 Stärke je ‰; 2 ‰ geben 12 bis 20 %, 10 ‰ 60 bis 100 %), Geselle
// +20 % je Stufe dauer.zustand mit dem Tag klarheit (600 bis 1000), Meister -10 % je Stufe nachwirkung (der Kampf endet
// für sie nach 450 bis 250 statt 500, so bleibt mehr Pegel zum Fassen), göttlich -10 % je Stufe abklingzeit mit dem
// Tag meditieren (162000 bis 90000, voll zweimal je Ebene)
const MEDITATION = { set: "meditation", primaer: "klugheit", sekundaer: "sinnlichkeit" };

// Fokus: Krits der Magie, das Gegenstück zur Präzision (Spieldesign in docs/Skills.md, Magie), für Zauber mit dem Tag
// magie und Trefferwurf. Lehrling +2 Kritchance je Stufe (+10, wie Nahkampf allgemein (Meister); ein Zauber ohne eigene
// Kritchance krittet zu 17 statt 0 %), Geselle +10 Kritfaktor je Stufe (x1,5 → x2,0), Meister +20 % je Stufe auf
// zustandsdauer_bei_krit (src/systeme/zustaende.js): Zustände eines kritischen Zaubers halten 1,2- bis 2-mal so lang, vor
// den Kürzungen des Ziels; göttlich bei faehigkeit_vollendet mit Krit (src/systeme/faehigkeiten.js) mit 10 % je Stufe
// (voll 50 %) die bezahlten MP zurück, höchstens einmal je Wirken, auch bei mehreren Krits einer Fläche
const FOKUS = { set: "fokus", primaer: "klugheit", sekundaer: "sinnlichkeit" };
const FOKUS_ERSTATTUNG = [{ bei: "faehigkeit_vollendet", rolle: "quelle", tag: "magie", nurKritisch: true, ziel: "selbst", effekt: "fokus_erstatten", chance: 10 }];

// Zerstörung: Schule der Magie (Spieldesign in docs/Skills.md, Magie, Schulen), wirkt für Fähigkeiten mit dem Tag
// zerstoerung; hängt gestaffelt an Magie allgemein. Lehrling -5 % je Stufe auf verbrauch.mp (mal 0,75, mit Magie
// allgemein (Geselle) mal 0,56: der Probezauber kostet 6 statt 10 MP), Geselle +5 % Schaden je Stufe (mal 1,25, wie der
// Geselle der Gattungen), Meister +20 % je Stufe auf zustandsdauer_wirken (src/systeme/zustaende.js): Zustände des
// Zaubers halten bis doppelt so lang, vor den Kürzungen des Ziels; göttlich +1 je Stufe auf die Reichweite und ab Stufe 3
// und 5 je +1 auf den Radius des Musters (zielartVon, src/systeme/faehigkeiten.js): der Probezauber reicht 7 bis 11
// statt 6 Felder weit, seine Fläche wächst von Radius 1 auf 2 und 3
const ZERSTOERUNG = { set: "zerstoerung", primaer: "klugheit", sekundaer: "braukunde" };
const ZERSTOERUNG_RADIUS = { modifikatoren: [{ ziel: "radius", tag: "zerstoerung", art: "plus", betrag: 1 }] };

// Bann: Schule der magischen Kontrolle (Spieldesign in docs/Skills.md, Magie, Schulen), wirkt auf Fähigkeiten mit dem Tag
// bann; hängt gestaffelt an Magie allgemein. Lehrling -5 % je Stufe auf verbrauch.mp (10 → 8, mit Magie allgemein (Geselle)
// 6 MP), Geselle +10 % je Stufe auf zustandskraft (src/systeme/zustaende.js): was der Zustand bewirkt, mal 1,1 bis 1,5,
// etwa Trägheit +110 bis +150 statt +100 % Zeit; mehr als der Geselle der Gattungen, weil sonst nichts die Kraft hebt.
// Meister +20 % je Stufe auf zustandsdauer_wirken (400 → 800), vor den Kürzungen des Ziels, die Magieabwehr (Geselle)
// hebt das gerade auf; göttlich +20 je Stufe auf zustandssprung (src/systeme/zustandssprung.js): läuft ein Bann ab oder
// stirbt sein Ziel, springt er zu 20 bis 100 % auf einen Feind in der Nähe, jeder weitere Sprung halb so oft
const BANN = { set: "bann", primaer: "klugheit", sekundaer: "sinnlichkeit" };

// Beschwörung: Schule der Beschworenen (Spieldesign in docs/Skills.md, Magie, Schulen), wirkt auf Fähigkeiten mit dem Tag
// beschwoerung; hängt gestaffelt an Magie allgemein. Lehrling -5 % je Stufe auf verbrauch.mp (Lehmdiener 20 → 15),
// Geselle +10 % je Stufe auf zustandskraft: LP und Schaden der Beschworenen bis +50 % (src/systeme/beschwoerung.js),
// Meister +20 % je Stufe auf zustandsdauer_wirken: sie bleiben 360 bis 600 statt 300 Zeiteinheiten. Göttlich der
// Abschiedsschlag (src/systeme/abschied.js): 100 % ihres Schadens auf Stufe 1, je Stufe 50 mehr, 300 % auf Stufe 5 und
// dann sicher kritisch
const BESCHWOERUNG = { set: "beschwoerung", primaer: "braukunde", sekundaer: "klugheit" };

// Hellsicht: Schule des Sehens über Entfernung (Spieldesign in docs/Skills.md, Magie, Schulen), wirkt auf Fähigkeiten mit dem
// Tag hellsicht; hängt gestaffelt an Magie allgemein. Lehrling -5 % je Stufe auf verbrauch.mp (10 → 8, mit Magie allgemein
// (Geselle) 6 MP), Geselle +10 % je Stufe auf zustandskraft: der Umkreis der Zauber wächst von 15 auf 16 bis 22 Felder,
// Meister +20 % je Stufe auf zustandsdauer_wirken: sie wandern 600 bis 1000 statt 500 Zeiteinheiten mit. Göttlich die Technik
// fremde_augen (daten/faehigkeiten.js, src/systeme/sicht.js) und +1 je Stufe auf fremdeAugen: durch die Augen von 1 bis 5
// Wesen zugleich
const HELLSICHT = { set: "hellsicht", primaer: "klugheit", sekundaer: "sinnlichkeit" };

// Segen und Fluch: Schule der Stärkung und Schwächung (Spieldesign in docs/Skills.md, Magie, Schulen), wirkt auf
// Fähigkeiten mit dem Tag segen oder fluch, keine trägt beide; hängt gestaffelt an Magie allgemein. Tiers wie beim Bann:
// Lehrling -5 % je Stufe auf verbrauch.mp (10 → 8, mit Magie allgemein (Geselle) 6 MP), Geselle +10 % je Stufe auf
// zustandskraft (Segen der Kraft +44 bis +60 statt +40 % Schaden, der Schild fasst 17 bis 23 statt 15 LP), Meister +20 %
// je Stufe auf zustandsdauer_wirken (1000 → 2000); Flüche kürzt die Magieabwehr (Meister) des Ziels. Göttlich +1 je
// Stufe auf zusatzziele (zusatzzieleVon, src/systeme/zielauswahl.js): der Zauber trifft 2 bis 6 statt eines Ziels
const SEGEN_UND_FLUCH = { set: "segen_und_fluch", primaer: "braukunde", sekundaer: "sinnlichkeit" };
const jeSegenUndFluch = (modifikator) => ["segen", "fluch"].map((tag) => ({ ...modifikator, tag }));

// Furcht: Disziplin der Psi (Spieldesign in docs/Skills.md, Psi, Disziplinen), hängt gestaffelt an Psi allgemein; wirkt
// auf Fähigkeiten mit dem Tag furcht. Lehrling +10 % je Stufe auf zustandsdauer_wirken (400 → 440 bis 600), Geselle -5 %
// je Stufe auf die PP-Kosten (mal 0,95 bis 0,75, mit Psi allgemein bis 0,56), Meister Terror +20 % je Stufe auf
// zustandskraft: Schrecken übersteht einen Angriff zu 20 bis 100 % (endetNachAngriff), Grauen schwächt 1,2- bis 2-fach;
// göttlich Panik +20 je Stufe auf ansteckung (src/systeme/ansteckung.js): jeder Feind neben dem Ziel erschrickt zu 20 bis
// 100 % sofort mit
const FURCHT = { set: "furcht", primaer: "sinnlichkeit", sekundaer: "koerperlichkeit" };

// Kontrolle: Disziplin der Psi (Spieldesign in docs/Skills.md, Psi, Disziplinen), hängt gestaffelt an Psi allgemein; wirkt
// auf Fähigkeiten mit dem Tag gedankenkontrolle (kontrolle trägt jeder Zustand mit abnehmender Wirkung, auch Bann und
// Furcht). Lehrling +10 % je Stufe auf zustandsdauer_wirken (400 → 440 bis 600, Liebe 800 → 880 bis 1200), Geselle -5 %
// je Stufe auf die PP-Kosten (mal 0,95 bis 0,75, mit Psi allgemein bis 0,56), Meister Hingabe +20 % je Stufe auf
// zustandskraft: Beherrschte und Zerstrittene +48 bis +80 statt +40 % Schaden, Liebe übersteht einen Angriff zu 20 bis
// 100 % (endetNachAngriff); göttlich +20 je Stufe auf vermaechtnis (src/systeme/vermaechtnis.js): wer die Kontrollierte
// tötet, verfällt ihr zu 20 bis 100 % selbst, jedes weitere Mal halb so oft
const KONTROLLE = { set: "kontrolle", primaer: "sinnlichkeit", sekundaer: "klugheit" };

// Qual: Disziplin der Psi (Spieldesign in docs/Skills.md, Psi, Disziplinen), hängt gestaffelt an Psi allgemein; wirkt auf
// Fähigkeiten und Zustände mit dem Tag qual. Lehrling +10 % je Stufe auf zustandsdauer_wirken (500 → 550 bis 750; auf den
// kleinen Schaden je Tick gerechnet fielen +10 % der Rundung zum Opfer), Geselle -5 % je Stufe auf die PP-Kosten (mal
// 0,95 bis 0,75, mit Psi allgemein bis 0,56), Meister Anschwellen +1 je Stufe auf hoechststapel (Pein 2 → 3 bis 7) und
// +20 Punkte je Stufe auf zweiterStapel, damit sie die Obergrenze in ihrer Dauer auch erreicht; göttlich Zehren: jeder
// Schaden der Qual gibt zu 10 bis 50 % einen PP, weniger, als eine Pein kostet, bis zum schweren Rausch
const QUAL = { set: "qual", primaer: "sinnlichkeit", sekundaer: "trinkfestigkeit" };

// Ortswechsel: Disziplin der Psi (Spieldesign in docs/Skills.md, Psi, Disziplinen), hängt gestaffelt an Psi allgemein; wirkt
// auf Fähigkeiten mit dem Tag ortswechsel. Lehrling -10 % je Stufe auf die Abklingzeit (Blinzeln 1000 → 900 bis 500),
// Geselle -5 % je Stufe auf die PP-Kosten, Meister Aus dem Nichts: nach dem Blinzeln sind Angriffe im Nahkampf zu 20 bis
// 100 % kurz Hinterhalte (Zustand aus_dem_nichts); göttlich Durch die Wand: +2 Felder je Stufe auf durchDieWand (2 bis 10),
// in dieser Weite genügt ein bekanntes Feld ohne Sicht, auf Stufe 1 also direkt hinter einer dünnen Wand
const ORTSWECHSEL = { set: "ortswechsel", primaer: "sinnlichkeit", sekundaer: "gewandtheit" };

// Psychokinese: Disziplin der Psi (Spieldesign in docs/Skills.md, Psi, Disziplinen), hängt gestaffelt an Psi allgemein.
// Lehrling +1 Feld je Stufe auf stossweite mit dem Tag psychokinese (Fortstoßen 3 bis 7 statt 2 Felder, vor einem
// Hindernis auch mehr Aufprall), Geselle -5 % je Stufe auf die PP-Kosten, Meister Ablenken: +10 je Stufe auf ablenken
// (src/systeme/kampf.js), 10 bis 50 % der Geschosse, die sonst träfen, immer und ohne PP; göttlich Kraftfeld: nach einer
// Fähigkeit der Psychokinese entsteht zu 20 bis 100 % der Zustand kraftfeld (daten/zustaende.js)
const PSYCHOKINESE = { set: "psychokinese", primaer: "sinnlichkeit", sekundaer: "trinkfestigkeit" };

// Telepathie: Disziplin der Psi (Spieldesign in docs/Skills.md, Psi, Disziplinen), hängt gestaffelt an Psi allgemein; wirkt
// auf Fähigkeiten mit dem Tag telepathie. Lehrling +10 % je Stufe auf den Schaden (Gedankenstich im Mittel 7 → 7,8 bis
// 10,8), Geselle -5 % je Stufe auf die PP-Kosten (mal 0,95 bis 0,75, mit Psi allgemein bis 0,56), Meister Geister spüren:
// +10 Felder je Stufe auf reichweiteTelepathie (src/systeme/telepathie.js), Wesen mit Psi ungedämpft durch Wände, voll 50
// und damit weiter als die volle Fernsicht (43); göttlich Gedankenband: wen eine telepathische Fähigkeit trifft, der
// zählt eine Weile wie ein Wesen mit Psi (daten/zustaende.js, ab Stufe 1 immer), und +2 Felder je Stufe auf ohneSicht (2
// bis 10), in dieser Weite treffen telepathische Fähigkeiten, wen Ninkasi telepathisch spürt, auch hinter Wänden
const TELEPATHIE = { set: "telepathie", primaer: "sinnlichkeit", sekundaer: "klugheit" };

// Alchemie: Weg der Magie über das Gebraute (Spieldesign in docs/Skills.md, Magie, Wege), hängt gestaffelt an Magie
// allgemein; stellt nichts her und wirkt an der, die das Gebraute benutzt, darum auch bei Funden. Lehrling +10 % je Stufe
// auf trinken.wirkung (Sude mal 1,1 bis 1,5, im Kampf mit Kampftrinken (göttlich) bis 2,25) und auf absudstaerke
// (src/systeme/absud.js, ganze Stärken: Grad 1 erst ab Stufe 5 auf 2, Grad 3 auf 3 bis 5, Grad 5 auf 6 bis 8). Geselle
// +10 % je Stufe auf zustandsdauer_wirken mit dem Tag absud (3300 bis 4500 statt 3000) und auf brauen.zusatzdauer (die
// festen Wirkungen der Kräuter, beim Brauen festgeschrieben). Meister +5 je Stufe auf brauen.absicht (75 bis 95 statt
// 70 %, das ist die Obergrenze) und ab Stufe 3 +1 Radius mit dem Tag gebrautes (musterDesMittels,
// src/systeme/zielauswahl.js), nur eins, weil ein Fläschchen rund 5 Felder weit fliegt und bis 2 streut. Göttlich +20 je
// Stufe auf absudverschonung: geworfenes Gift verschont zu 20 bis 100 % Ninkasi und Verbündete, ein Elixier Feinde.
// Das Misslingen des Absuds senkt allein Brauen allgemein (Lehrling)
const ALCHEMIE = { set: "alchemie", primaer: "braukunde", sekundaer: "klugheit" };

// Magieabwehr: gegen Magie (Spieldesign in docs/Skills.md, Magie). Gegen Magie gibt es keine eigene Verteidigung, darum
// gibt schon der Lehrling +20 Widerstand gegen magie je Stufe (100 Punkte, bei regeln.kampf.halbwertWiderstand 100 der
// halbe Schaden), Geselle -10 % je Stufe auf die Dauer von Zuständen mit dem Tag bann (magische Kontrolle), Meister
// dasselbe mit dem Tag fluch, bei "multiplizieren" je mal 0,5; göttlich +20 % je Stufe auf mpAusWiderstand
// (src/systeme/abwehr.js): der abgewehrte Magieschaden füllt die MP, voll ganz, zu regeln.kampf.mpJeSchaden 1 je LP.
// Eine magische Verwirrung mit den Tags geist und bann kürzen Willenskraft (Meister) und Magieabwehr (Geselle) beide.
const MAGIEABWEHR = { set: "magieabwehr", primaer: "klugheit", sekundaer: "trinkfestigkeit" };
const MAGIEABWEHR_JE_TIER = [
  [{ ziel: "widerstand", tag: "magie", art: "plus", betrag: 20 }],
  [{ ziel: "dauer.zustand", tag: "bann", art: "prozent", betrag: -10 }],
  [{ ziel: "dauer.zustand", tag: "fluch", art: "prozent", betrag: -10 }],
  [{ ziel: "mpAusWiderstand", tag: "magie", art: "plus", betrag: 20 }],
];

export default {
  zaehigkeit_lehrling: { ...ZAEHIGKEIT, text: "skill.zaehigkeit_lehrling", tier: 1 },
  zaehigkeit_geselle: { ...ZAEHIGKEIT, text: "skill.zaehigkeit_geselle", tier: 2 },
  zaehigkeit_meister: { ...ZAEHIGKEIT, text: "skill.zaehigkeit_meister", tier: 3 },
  zaehigkeit_goettlich: { ...ZAEHIGKEIT, text: "skill.zaehigkeit_goettlich", tier: 4 },
  letzter_stand: {
    ...LETZTER_STAND, text: "skill.letzter_stand", tier: 1, rang: 4,
    jeStufe: [{ ziel: "abklingzeit", tag: "letzter_stand", art: "prozent", betrag: -11 }],
    abStufe: { 1: { modifikatoren: [{ ziel: "letzterStand", art: "plus", betrag: 1 }] } },
  },
  dauerlauf_lehrling: { ...DAUERLAUF, text: "skill.dauerlauf_lehrling", tier: 1 },
  dauerlauf_geselle: { ...DAUERLAUF, text: "skill.dauerlauf_geselle", tier: 2 },
  dauerlauf_meister: { ...DAUERLAUF, text: "skill.dauerlauf_meister", tier: 3 },
  dauerlauf_goettlich: { ...DAUERLAUF, text: "skill.dauerlauf_goettlich", tier: 4 },
  sprint_lehrling: {
    ...SPRINT, text: "skill.sprint_lehrling", tier: 1,
    jeStufe: [{ ziel: "kosten.bewegen", art: "prozent", betrag: -4, wenn: IM_SPRINT }],
  },
  sprint_geselle: {
    ...SPRINT, text: "skill.sprint_geselle", tier: 2,
    jeStufe: [{ ziel: "dauer.zustand", tag: "sprint", art: "prozent", betrag: 10 }, { ziel: "abbau.pegel", art: "prozent", betrag: -6, wenn: IM_SPRINT }],
  },
  sprint_meister: {
    ...SPRINT, text: "skill.sprint_meister", tier: 3,
    jeStufe: [{ ziel: "abklingzeit", tag: "sprint", art: "prozent", betrag: -8 }],
  },
  sprint_goettlich: {
    ...SPRINT, text: "skill.sprint_goettlich", tier: 4,
    ausloeserJeStufe: [{ bei: "faehigkeit_gewirkt", rolle: "quelle", tag: "sprint", ziel: "quelle", effekt: "sprint_befreien", chance: 20 }],
  },
  tragen_lehrling: { ...TRAGEN, text: "skill.tragen_lehrling", tier: 1 },
  tragen_geselle: { ...TRAGEN, text: "skill.tragen_geselle", tier: 2 },
  tragen_meister: { ...TRAGEN, text: "skill.tragen_meister", tier: 3 },
  tragen_goettlich: { ...TRAGEN, text: "skill.tragen_goettlich", tier: 4 },
  leichte_ruestung_lehrling: { ...LEICHTE_RUESTUNG, text: "skill.leichte_ruestung_lehrling", tier: 1 },
  leichte_ruestung_geselle: { ...LEICHTE_RUESTUNG, text: "skill.leichte_ruestung_geselle", tier: 2 },
  leichte_ruestung_meister: { ...LEICHTE_RUESTUNG, text: "skill.leichte_ruestung_meister", tier: 3 },
  leichte_ruestung_goettlich: { ...LEICHTE_RUESTUNG, text: "skill.leichte_ruestung_goettlich", tier: 4 },
  schwere_ruestung_lehrling: { ...SCHWERE_RUESTUNG, text: "skill.schwere_ruestung_lehrling", tier: 1 },
  schwere_ruestung_geselle: { ...SCHWERE_RUESTUNG, text: "skill.schwere_ruestung_geselle", tier: 2 },
  schwere_ruestung_meister: { ...SCHWERE_RUESTUNG, text: "skill.schwere_ruestung_meister", tier: 3 },
  schwere_ruestung_goettlich: { ...SCHWERE_RUESTUNG, text: "skill.schwere_ruestung_goettlich", tier: 4 },
  leber_lehrling: { ...LEBER, text: "skill.leber_lehrling", tier: 1 },
  leber_geselle: { ...LEBER, text: "skill.leber_geselle", tier: 2 },
  standfestigkeit_lehrling: { ...STANDFESTIGKEIT, text: "skill.standfestigkeit_lehrling", tier: 1, jeStufe: STANDFESTIGKEIT_JE_TIER[0] },
  standfestigkeit_geselle: { ...STANDFESTIGKEIT, text: "skill.standfestigkeit_geselle", tier: 2, jeStufe: STANDFESTIGKEIT_JE_TIER[1] },
  standfestigkeit_meister: { ...STANDFESTIGKEIT, text: "skill.standfestigkeit_meister", tier: 3, jeStufe: STANDFESTIGKEIT_JE_TIER[2] },
  standfestigkeit_goettlich: { ...STANDFESTIGKEIT, text: "skill.standfestigkeit_goettlich", tier: 4, jeStufe: STANDFESTIGKEIT_JE_TIER[3] },
  fernsicht_lehrling: { ...FERNSICHT, text: "skill.fernsicht_lehrling", tier: 1 },
  fernsicht_geselle: { ...FERNSICHT, text: "skill.fernsicht_geselle", tier: 2 },
  fernsicht_meister: { ...FERNSICHT, text: "skill.fernsicht_meister", tier: 3 },
  fernsicht_goettlich: { ...FERNSICHT, text: "skill.fernsicht_goettlich", tier: 4 },
  daemmersicht_lehrling: { ...DAEMMERSICHT, text: "skill.daemmersicht_lehrling", tier: 1, jeStufe: [{ ziel: "sichtAnteil.daemmrig", art: "plus", betrag: 5 }] },
  daemmersicht_geselle: { ...DAEMMERSICHT, text: "skill.daemmersicht_geselle", tier: 2, jeStufe: [{ ziel: "sichtAnteil.dunkel", art: "plus", betrag: 10 }] },
  nachtsicht_lehrling: { ...NACHTSICHT, text: "skill.nachtsicht_lehrling", tier: 1, jeStufe: [{ ziel: "sichtAnteil.finster", art: "plus", betrag: 4 }] },
  nachtsicht_geselle: { ...NACHTSICHT, text: "skill.nachtsicht_geselle", tier: 2, jeStufe: [{ ziel: "sichtAnteil.finster", art: "plus", betrag: 4 }] },
  nachtsicht_meister: { ...NACHTSICHT, text: "skill.nachtsicht_meister", tier: 3, jeStufe: [{ ziel: "sichtAnteil.finster", art: "plus", betrag: 2 }] },
  gespuer_wesen_lehrling: { ...GESPUER_WESEN, text: "skill.gespuer_wesen_lehrling", tier: 1, jeStufe: [{ ziel: "reichweiteSpueren", art: "plus", betrag: 2 }] },
  gespuer_wesen_geselle: { ...GESPUER_WESEN, text: "skill.gespuer_wesen_geselle", tier: 2, jeStufe: [{ ziel: "reichweiteSpueren", art: "plus", betrag: 2 }] },
  gespuer_schaetze_lehrling: { ...GESPUER_SCHAETZE, text: "skill.gespuer_schaetze_lehrling", tier: 1, jeStufe: [{ ziel: "reichweiteSchaetze", art: "plus", betrag: 4 }] },
  gespuer_schaetze_geselle: { ...GESPUER_SCHAETZE, text: "skill.gespuer_schaetze_geselle", tier: 2, jeStufe: [{ ziel: "reichweiteSchatzart", art: "plus", betrag: 4 }] },
  gespuer_magie_lehrling: { ...GESPUER_MAGIE, text: "skill.gespuer_magie_lehrling", tier: 1, jeStufe: [{ ziel: "reichweiteMagie", art: "plus", betrag: 2 }] },
  gespuer_magie_geselle: { ...GESPUER_MAGIE, text: "skill.gespuer_magie_geselle", tier: 2, jeStufe: [{ ziel: "reichweiteMagie", art: "plus", betrag: 2 }] },
  fallengespuer_lehrling: { ...FALLENGESPUER, text: "skill.fallengespuer_lehrling", tier: 1, jeStufe: [{ ziel: "entdecken", art: "plus", betrag: 12 }] },
  fallengespuer_geselle: { ...FALLENGESPUER, text: "skill.fallengespuer_geselle", tier: 2, jeStufe: [{ ziel: "reichweiteEntdecken", art: "plus", betrag: 1 }] },
  fallengespuer_meister: { ...FALLENGESPUER, text: "skill.fallengespuer_meister", tier: 3, jeStufe: [{ ziel: "reichweiteWarnung", art: "plus", betrag: 1 }] },
  fallengespuer_goettlich: { ...FALLENGESPUER, text: "skill.fallengespuer_goettlich", tier: 4, jeStufe: [{ ziel: "tastsinn", art: "plus", betrag: 20 }] },
  schleichen_lehrling: { ...SCHLEICHEN, text: "skill.schleichen_lehrling", tier: 1, jeStufe: [{ ziel: "heimlichkeit", art: "prozent", betrag: -8 }] },
  schleichen_geselle: { ...SCHLEICHEN, text: "skill.schleichen_geselle", tier: 2, jeStufe: [{ ziel: "reichweiteDuft", art: "plus", betrag: -1 }] },
  schleichen_meister: { ...SCHLEICHEN, text: "skill.schleichen_meister", tier: 3, jeStufe: [{ ziel: "haltbarkeitDuft", art: "prozent", betrag: -10 }] },
  schleichen_goettlich: { ...SCHLEICHEN, text: "skill.schleichen_goettlich", tier: 4, jeStufe: [{ ziel: "lautloserTod", tag: "nahkampf", art: "plus", betrag: 20 }] },
  ausweichen_lehrling: { ...AUSWEICHEN, text: "skill.ausweichen_lehrling", tier: 1 },
  ausweichen_geselle: { ...AUSWEICHEN, text: "skill.ausweichen_geselle", tier: 2 },
  ausweichen_meister: { ...AUSWEICHEN, text: "skill.ausweichen_meister", tier: 3 },
  ausweichen_goettlich: { ...AUSWEICHEN, text: "skill.ausweichen_goettlich", tier: 4 },
  entrinnen_lehrling: { ...ENTRINNEN, text: "skill.entrinnen_lehrling", tier: 1, jeStufe: [{ ziel: "entrinnenSchaden", art: "prozent", betrag: -10 }] },
  entrinnen_geselle: { ...ENTRINNEN, text: "skill.entrinnen_geselle", tier: 2, jeStufe: [{ ziel: "entrinnenChance", art: "plus", betrag: 10 }] },
  reaktion_lehrling: { ...REAKTION, text: "skill.reaktion_lehrling", tier: 1, jeStufe: [{ ziel: "reaktion", art: "plus", betrag: 10 }] },
  reaktion_geselle: { ...REAKTION, text: "skill.reaktion_geselle", tier: 2, jeStufe: [{ ziel: "widerstand", tag: "falle", art: "plus", betrag: 20 }] },
  reaktion_meister: { ...REAKTION, text: "skill.reaktion_meister", tier: 3, jeStufe: [{ ziel: "reaktionUeberraschung", art: "plus", betrag: 20 }] },
  reaktion_goettlich: { ...REAKTION, text: "skill.reaktion_goettlich", tier: 4, jeStufe: [{ ziel: "fallenVerpuffen", art: "plus", betrag: 10 }] },
  parieren_lehrling: { ...PARIEREN, text: "skill.parieren_lehrling", tier: 1, jeStufe: PARADE },
  parieren_geselle: { ...PARIEREN, text: "skill.parieren_geselle", tier: 2, jeStufe: PARADE },
  parieren_meister: { ...PARIEREN, text: "skill.parieren_meister", tier: 3, jeStufe: RIPOSTE },
  parieren_goettlich: { ...PARIEREN, text: "skill.parieren_goettlich", tier: 4, jeStufe: RIPOSTE },
  abhaertung_hitze_lehrling: { ...ABHAERTUNG_HITZE, text: "skill.abhaertung_hitze_lehrling", tier: 1, jeStufe: ABHAERTUNG_HITZE_JE_TIER[0] },
  abhaertung_hitze_geselle: { ...ABHAERTUNG_HITZE, text: "skill.abhaertung_hitze_geselle", tier: 2, jeStufe: ABHAERTUNG_HITZE_JE_TIER[1] },
  abhaertung_hitze_meister: { ...ABHAERTUNG_HITZE, text: "skill.abhaertung_hitze_meister", tier: 3, jeStufe: ABHAERTUNG_HITZE_JE_TIER[2] },
  abhaertung_aetzendes_lehrling: { ...ABHAERTUNG_AETZENDES, text: "skill.abhaertung_aetzendes_lehrling", tier: 1, jeStufe: ABHAERTUNG_AETZENDES_JE_TIER[0] },
  abhaertung_aetzendes_geselle: { ...ABHAERTUNG_AETZENDES, text: "skill.abhaertung_aetzendes_geselle", tier: 2, jeStufe: ABHAERTUNG_AETZENDES_JE_TIER[1] },
  abhaertung_aetzendes_meister: { ...ABHAERTUNG_AETZENDES, text: "skill.abhaertung_aetzendes_meister", tier: 3, jeStufe: ABHAERTUNG_AETZENDES_JE_TIER[2] },
  abhaertung_strom_lehrling: { ...ABHAERTUNG_STROM, text: "skill.abhaertung_strom_lehrling", tier: 1, jeStufe: ABHAERTUNG_STROM_JE_TIER[0] },
  abhaertung_strom_geselle: { ...ABHAERTUNG_STROM, text: "skill.abhaertung_strom_geselle", tier: 2, jeStufe: ABHAERTUNG_STROM_JE_TIER[1] },
  abhaertung_strom_meister: { ...ABHAERTUNG_STROM, text: "skill.abhaertung_strom_meister", tier: 3, jeStufe: ABHAERTUNG_STROM_JE_TIER[2] },
  abhaertung_kaelte_lehrling: { ...ABHAERTUNG_KAELTE, text: "skill.abhaertung_kaelte_lehrling", tier: 1, jeStufe: ABHAERTUNG_KAELTE_JE_TIER[0] },
  abhaertung_kaelte_geselle: { ...ABHAERTUNG_KAELTE, text: "skill.abhaertung_kaelte_geselle", tier: 2, jeStufe: ABHAERTUNG_KAELTE_JE_TIER[1] },
  abhaertung_kaelte_meister: { ...ABHAERTUNG_KAELTE, text: "skill.abhaertung_kaelte_meister", tier: 3, jeStufe: ABHAERTUNG_KAELTE_JE_TIER[2] },
  nahkampf_allgemein_lehrling: { ...NAHKAMPF_ALLGEMEIN, text: "skill.nahkampf_allgemein_lehrling", tier: 1, jeStufe: NAHKAMPF_ALLGEMEIN_JE_TIER[0] },
  nahkampf_allgemein_geselle: { ...NAHKAMPF_ALLGEMEIN, text: "skill.nahkampf_allgemein_geselle", tier: 2, jeStufe: NAHKAMPF_ALLGEMEIN_JE_TIER[1] },
  nahkampf_allgemein_meister: { ...NAHKAMPF_ALLGEMEIN, text: "skill.nahkampf_allgemein_meister", tier: 3, jeStufe: NAHKAMPF_ALLGEMEIN_JE_TIER[2] },
  nahkampf_allgemein_goettlich: { ...NAHKAMPF_ALLGEMEIN, text: "skill.nahkampf_allgemein_goettlich", tier: 4, jeStufe: NAHKAMPF_ALLGEMEIN_JE_TIER[3] },
  fernkampf_allgemein_lehrling: { ...FERNKAMPF_ALLGEMEIN, text: "skill.fernkampf_allgemein_lehrling", tier: 1, jeStufe: FERNKAMPF_ALLGEMEIN_JE_TIER[0] },
  fernkampf_allgemein_geselle: { ...FERNKAMPF_ALLGEMEIN, text: "skill.fernkampf_allgemein_geselle", tier: 2, jeStufe: FERNKAMPF_ALLGEMEIN_JE_TIER[1] },
  fernkampf_allgemein_meister: { ...FERNKAMPF_ALLGEMEIN, text: "skill.fernkampf_allgemein_meister", tier: 3, jeStufe: FERNKAMPF_ALLGEMEIN_JE_TIER[2] },
  fernkampf_allgemein_goettlich: { ...FERNKAMPF_ALLGEMEIN, text: "skill.fernkampf_allgemein_goettlich", tier: 4, jeStufe: FERNKAMPF_ALLGEMEIN_JE_TIER[3] },
  spannwaffen_lehrling: {
    ...SPANNWAFFEN, text: "skill.spannwaffen_lehrling", tier: 1,
    voraussetzungen: [{ skill: "fernkampf_allgemein_lehrling", stufe: 3 }],
    jeStufe: [{ ziel: "genauigkeit", tag: "spann", art: "plus", betrag: 4 }],
  },
  spannwaffen_geselle: { ...SPANNWAFFEN, text: "skill.spannwaffen_geselle", tier: 2, jeStufe: [{ ziel: "schaden", tag: "spann", art: "prozent", betrag: 5 }] },
  spannwaffen_meister: {
    ...SPANNWAFFEN, text: "skill.spannwaffen_meister", tier: 3,
    voraussetzungen: [{ skill: "fernkampf_allgemein_geselle", stufe: 3 }],
    jeStufe: [{ ziel: "kosten.schiessen", tag: "spann", art: "prozent", betrag: -4 }, { ziel: "kosten.nachladen", tag: "spann", art: "prozent", betrag: -4 }],
  },
  spannwaffen_goettlich: { ...SPANNWAFFEN, text: "skill.spannwaffen_goettlich", tier: 4, abStufe: { 1: EIN_DURCHSCHUSS, 3: EIN_DURCHSCHUSS, 5: EIN_DURCHSCHUSS } },
  schildkampf_lehrling: { ...SCHILDKAMPF, text: "skill.schildkampf_lehrling", tier: 1, jeStufe: [...SCHILD_LEICHTER, { ziel: "blocken.schild", art: "plus", betrag: 4 }] },
  schildkampf_geselle: { ...SCHILDKAMPF, text: "skill.schildkampf_geselle", tier: 2, jeStufe: [...SCHILD_LEICHTER, { ziel: "widerstand", tag: "flaeche", art: "plus", betrag: 16, wenn: MIT_SCHILD }] },
  schildkampf_meister: { ...SCHILDKAMPF, text: "skill.schildkampf_meister", tier: 3, jeStufe: [...SCHILD_LEICHTER, { ziel: "schaden", tag: "schildschlag", art: "prozent", betrag: 20 }] },
  schildkampf_goettlich: { ...SCHILDKAMPF, text: "skill.schildkampf_goettlich", tier: 4, jeStufe: [...SCHILD_LEICHTER, { ziel: "zurueckwerfen", art: "plus", betrag: 10 }] },
  werfen_lehrling: {
    ...WERFEN, text: "skill.werfen_lehrling", tier: 1,
    jeStufe: [{ ziel: "genauigkeit", tag: "wurf", art: "plus", betrag: 4 }, { ziel: "streuung.chance", tag: "wurf", art: "plus", betrag: -6 }],
  },
  werfen_geselle: { ...WERFEN, text: "skill.werfen_geselle", tier: 2, jeStufe: [{ ziel: "reichweite", tag: "wurf", art: "plus", betrag: 1 }] },
  werfen_meister: { ...WERFEN, text: "skill.werfen_meister", tier: 3, jeStufe: [{ ziel: "kosten.werfen", tag: "wurf", art: "prozent", betrag: -4 }] },
  werfen_goettlich: { ...WERFEN, text: "skill.werfen_goettlich", tier: 4, jeStufe: [{ ziel: "doppelwurf", tag: "wurf", art: "plus", betrag: 10 }] },
  faustkampf_lehrling: { ...FAUSTKAMPF, text: "skill.faustkampf_lehrling", tier: 1, jeStufe: [{ ziel: "genauigkeit", tag: "waffenlos", art: "plus", betrag: 4 }] },
  faustkampf_geselle: { ...FAUSTKAMPF, text: "skill.faustkampf_geselle", tier: 2, jeStufe: [{ ziel: "schaden", tag: "waffenlos", art: "prozent", betrag: 15 }] },
  faustkampf_meister: {
    ...FAUSTKAMPF, text: "skill.faustkampf_meister", tier: 3,
    ausloeserJeStufe: [{ bei: "nach_treffer", rolle: "quelle", tag: "waffenlos", ziel: "ziel", effekt: "kombination", chance: 5 }],
  },
  faustkampf_goettlich: { ...FAUSTKAMPF, text: "skill.faustkampf_goettlich", tier: 4, jeStufe: [{ ziel: "ruestung_des_ziels", tag: "waffenlos", art: "prozent", betrag: -10 }] },
  trunkene_faust_lehrling: {
    ...TRUNKENE_FAUST, text: "skill.trunkene_faust_lehrling", tier: 1,
    jeStufe: TORKELN_SCHWELLEN.map((wert) => ({ ziel: "ausweichen", art: "plus", betrag: 1, wenn: [{ bedingung: "pegel_ab", wert }, { bedingung: "waffenlos" }] })),
  },
  trunkene_faust_geselle: { ...TRUNKENE_FAUST, text: "skill.trunkene_faust_geselle", tier: 2, jeStufe: [{ ziel: "profilchance", tag: "tritt", art: "plus", betrag: 5 }] },
  trunkene_faust_meister: {
    ...TRUNKENE_FAUST, text: "skill.trunkene_faust_meister", tier: 3,
    ausloeserJeStufe: [{ bei: "verfehlt", rolle: "ziel", tag: "nahkampf", grund: "ausgewichen", ziel: "quelle", effekt: "gegenwurf", chance: 5, wenn: [{ bedingung: "waffenlos" }] }],
  },
  trunkene_faust_goettlich: {
    ...TRUNKENE_FAUST, text: "skill.trunkene_faust_goettlich", tier: 4,
    jeStufe: RAUSCHSTRAFE_SCHWELLEN.map((wert) => ({ ziel: "genauigkeit", tag: "waffenlos", art: "plus", betrag: 2, wenn: [{ bedingung: "pegel_ab", wert }] })),
  },
  ringen_lehrling: {
    ...RINGEN, text: "skill.ringen_lehrling", tier: 1, techniken: ["festhalten"],
    jeStufe: [{ ziel: "genauigkeit", tag: "festhalten", art: "plus", betrag: 3 }],
  },
  ringen_geselle: { ...RINGEN, text: "skill.ringen_geselle", tier: 2, jeStufe: [{ ziel: "zustandsdauer_gesetzt", tag: "festhalten", art: "prozent", betrag: 20 }] },
  ringen_meister: { ...RINGEN, text: "skill.ringen_meister", tier: 3, jeStufe: [{ ziel: "losreissen", art: "plus", betrag: 10 }] },
  ringen_goettlich: {
    ...RINGEN, text: "skill.ringen_goettlich", tier: 4,
    ausloeserJeStufe: [{ bei: "nach_treffer", rolle: "quelle", tag: "waffenlos", ziel: "ziel", effekt: "festhalten_treffer", chance: 10 }],
  },
  griffe_lehrling: {
    ...GRIFFE, text: "skill.griffe_lehrling", tier: 1, techniken: ["wuergen"],
    voraussetzungen: [{ skill: "ringen_lehrling", stufe: 3 }],
    jeStufe: [{ ziel: "schaden", tag: "griff", art: "prozent", betrag: 10 }],
  },
  griffe_geselle: { ...GRIFFE, text: "skill.griffe_geselle", tier: 2, jeStufe: [{ ziel: "zweiterStapel", tag: "wuergen", art: "plus", betrag: 20 }] },
  griffe_meister: {
    ...GRIFFE, text: "skill.griffe_meister", tier: 3,
    voraussetzungen: [{ skill: "ringen_geselle", stufe: 3 }],
    jeStufe: [{ ziel: "hoechststapel", tag: "wuergen", art: "plus", betrag: 1 }],
  },
  griffe_goettlich: { ...GRIFFE, text: "skill.griffe_goettlich", tier: 4, jeStufe: [{ ziel: "ohnmacht", tag: "wuergen", art: "plus", betrag: 100 }] },
  kurze_klingen_lehrling: {
    ...KURZE_KLINGEN, text: "skill.kurze_klingen_lehrling", tier: 1,
    voraussetzungen: [{ skill: "nahkampf_allgemein_lehrling", stufe: 3 }],
    jeStufe: [{ ziel: "genauigkeit", tag: "kurze_klinge", art: "plus", betrag: 4 }],
  },
  kurze_klingen_geselle: { ...KURZE_KLINGEN, text: "skill.kurze_klingen_geselle", tier: 2, jeStufe: [{ ziel: "schaden", tag: "kurze_klinge", art: "prozent", betrag: 5 }] },
  kurze_klingen_meister: {
    ...KURZE_KLINGEN, text: "skill.kurze_klingen_meister", tier: 3,
    voraussetzungen: [{ skill: "nahkampf_allgemein_geselle", stufe: 3 }],
    jeStufe: [{ ziel: "kosten.nahkampf", tag: "kurze_klinge", art: "prozent", betrag: -4 }],
  },
  kurze_klingen_goettlich: {
    ...KURZE_KLINGEN, text: "skill.kurze_klingen_goettlich", tier: 4,
    ausloeserJeStufe: [{ bei: "nach_treffer", rolle: "quelle", tag: "kurze_klinge", ziel: "ziel", effekt: "bluten_lassen", chance: 20 }],
  },
  lange_klingen_lehrling: {
    ...LANGE_KLINGEN, text: "skill.lange_klingen_lehrling", tier: 1,
    voraussetzungen: [{ skill: "nahkampf_allgemein_lehrling", stufe: 3 }],
    jeStufe: [{ ziel: "genauigkeit", tag: "lange_klinge", art: "plus", betrag: 4 }],
  },
  lange_klingen_geselle: { ...LANGE_KLINGEN, text: "skill.lange_klingen_geselle", tier: 2, jeStufe: [{ ziel: "schaden", tag: "lange_klinge", art: "prozent", betrag: 5 }] },
  lange_klingen_meister: {
    ...LANGE_KLINGEN, text: "skill.lange_klingen_meister", tier: 3,
    voraussetzungen: [{ skill: "nahkampf_allgemein_geselle", stufe: 3 }],
    jeStufe: [{ ziel: "kosten.nahkampf", tag: "lange_klinge", art: "prozent", betrag: -4 }],
  },
  lange_klingen_goettlich: {
    ...LANGE_KLINGEN, text: "skill.lange_klingen_goettlich", tier: 4,
    ausloeserJeStufe: [{ bei: "nach_treffer", ...NACHSETZEN }, { bei: "verfehlt", ...NACHSETZEN }],
  },
  wuchtwaffen_lehrling: {
    ...WUCHTWAFFEN, text: "skill.wuchtwaffen_lehrling", tier: 1,
    voraussetzungen: [{ skill: "nahkampf_allgemein_lehrling", stufe: 3 }],
    jeStufe: [{ ziel: "genauigkeit", tag: "wucht", art: "plus", betrag: 4 }],
  },
  wuchtwaffen_geselle: { ...WUCHTWAFFEN, text: "skill.wuchtwaffen_geselle", tier: 2, jeStufe: [{ ziel: "schaden", tag: "wucht", art: "prozent", betrag: 5 }] },
  wuchtwaffen_meister: {
    ...WUCHTWAFFEN, text: "skill.wuchtwaffen_meister", tier: 3,
    voraussetzungen: [{ skill: "nahkampf_allgemein_geselle", stufe: 3 }],
    jeStufe: [{ ziel: "kosten.nahkampf", tag: "wucht", art: "prozent", betrag: -4 }],
  },
  wuchtwaffen_goettlich: {
    ...WUCHTWAFFEN, text: "skill.wuchtwaffen_goettlich", tier: 4,
    ausloeserJeStufe: [{ bei: "nach_treffer", rolle: "quelle", tag: "wucht", nurKritisch: true, ziel: "ziel", effekt: "betaeubender_schlag", chance: 20 }],
  },
  stangenwaffen_lehrling: {
    ...STANGENWAFFEN, text: "skill.stangenwaffen_lehrling", tier: 1,
    voraussetzungen: [{ skill: "nahkampf_allgemein_lehrling", stufe: 3 }],
    jeStufe: [{ ziel: "genauigkeit", tag: "stange", art: "plus", betrag: 4 }],
  },
  stangenwaffen_geselle: { ...STANGENWAFFEN, text: "skill.stangenwaffen_geselle", tier: 2, jeStufe: [{ ziel: "schaden", tag: "stange", art: "prozent", betrag: 5 }] },
  stangenwaffen_meister: {
    ...STANGENWAFFEN, text: "skill.stangenwaffen_meister", tier: 3,
    voraussetzungen: [{ skill: "nahkampf_allgemein_geselle", stufe: 3 }],
    jeStufe: [{ ziel: "kosten.nahkampf", tag: "stange", art: "prozent", betrag: -4 }],
  },
  stangenwaffen_goettlich: { ...STANGENWAFFEN, text: "skill.stangenwaffen_goettlich", tier: 4, jeStufe: [{ ziel: "zuvorkommen", tag: "stange", art: "plus", betrag: 20 }] },
  dolch_lehrling: {
    ...DOLCH, text: "skill.dolch_lehrling", tier: 1, rang: 2,
    voraussetzungen: [{ skill: "kurze_klingen_geselle", stufe: 3 }],
    jeStufe: [
      { ziel: "schaden", tag: "dolch", art: "prozent", betrag: 4 },
      { ziel: "kritfaktor", tag: "dolch", art: "plus", betrag: 20, wenn: [{ bedingung: "gegenueber_ahnungslos" }] },
    ],
  },
  dolch_geselle: {
    ...DOLCH, text: "skill.dolch_geselle", tier: 2, rang: 4,
    jeStufe: [
      { ziel: "schaden", tag: "dolch", art: "prozent", betrag: 4 },
      { ziel: "kritchance_wehrlos", tag: "dolch", art: "plus", betrag: 20 },
    ],
  },
  dolch_meister: {
    ...DOLCH, text: "skill.dolch_meister", tier: 3, rang: 8,
    voraussetzungen: [{ skill: "kurze_klingen_meister", stufe: 3 }],
    jeStufe: [
      { ziel: "schaden", tag: "dolch", art: "prozent", betrag: 4 },
      { ziel: "ruestung_des_ziels", tag: "dolch", art: "prozent", betrag: -20, wenn: [{ bedingung: "gegenueber_ahnungslos" }] },
      { ziel: "ruestung_des_ziels", tag: "dolch", art: "prozent", betrag: -20, wenn: [{ bedingung: "gegenueber_wehrlos" }] },
    ],
  },
  dolch_goettlich: {
    ...DOLCH, text: "skill.dolch_goettlich", tier: 4, rang: 8,
    ausloeserJeStufe: [{ bei: "nach_tod", rolle: "quelle", tag: "dolch", ziel: "selbst", effekt: "mordserie", chance: 20 }],
  },
  braupaddel_lehrling: {
    ...BRAUPADDEL, text: "skill.braupaddel_lehrling", tier: 1, rang: 2,
    voraussetzungen: [{ skill: "wuchtwaffen_geselle", stufe: 3 }],
    jeStufe: [PADDELSCHADEN, { ziel: "abklingzeit", tag: "rundumschlag", art: "prozent", betrag: -6, wenn: MIT_BRAUPADDEL }],
  },
  braupaddel_geselle: {
    ...BRAUPADDEL, text: "skill.braupaddel_geselle", tier: 2, rang: 4,
    jeStufe: [PADDELSCHADEN, { ziel: "schaden", tag: "anstuermen", art: "prozent", betrag: 10, wenn: MIT_BRAUPADDEL }],
  },
  braupaddel_meister: {
    ...BRAUPADDEL, text: "skill.braupaddel_meister", tier: 3, rang: 8,
    voraussetzungen: [{ skill: "wuchtwaffen_meister", stufe: 3 }],
    jeStufe: [PADDELSCHADEN],
    ausloeserJeStufe: [{ bei: "nach_treffer", rolle: "quelle", tag: "anstuermen", wenn: MIT_BRAUPADDEL, ziel: "ziel", effekt: "umrennen", chance: 20 }],
  },
  braupaddel_goettlich: {
    ...BRAUPADDEL, text: "skill.braupaddel_goettlich", tier: 4, rang: 8,
    ausloeserJeStufe: [{ bei: "nach_tod", rolle: "quelle", tag: "braupaddel", ziel: "selbst", effekt: "neuer_schwung", chance: 20 }],
  },
  bogen_lehrling: {
    ...BOGEN, text: "skill.bogen_lehrling", tier: 1, rang: 2,
    voraussetzungen: [{ skill: "spannwaffen_geselle", stufe: 3 }],
    jeStufe: [BOGENSCHADEN, { ziel: "kritchance", tag: "bogen", art: "plus", betrag: 4, wenn: [{ bedingung: "letzte_aktion", aktion: "schiessen" }] }],
  },
  bogen_geselle: {
    ...BOGEN, text: "skill.bogen_geselle", tier: 2, rang: 4,
    jeStufe: [BOGENSCHADEN],
    ausloeserJeStufe: [{ bei: "nach_treffer", rolle: "quelle", tag: "bogen", nurKritisch: true, ziel: "ziel", effekt: "festnageln", chance: 20 }],
  },
  bogen_meister: {
    ...BOGEN, text: "skill.bogen_meister", tier: 3, rang: 8,
    voraussetzungen: [{ skill: "spannwaffen_meister", stufe: 3 }],
    jeStufe: [BOGENSCHADEN, { ziel: "kritchance", tag: "bogen", art: "plus", betrag: 10, wenn: [{ bedingung: "gegenueber_zustand", zustand: "festgenagelt" }] }],
  },
  bogen_goettlich: {
    ...BOGEN, text: "skill.bogen_goettlich", tier: 4, rang: 8,
    ausloeserJeStufe: [{ bei: "nach_tod", rolle: "quelle", tag: "bogen", ziel: "selbst", effekt: "pfeil_auf_der_sehne", chance: 20 }],
  },
  zweihand_lehrling: {
    ...ZWEIHAND, text: "skill.zweihand_lehrling", tier: 1,
    voraussetzungen: [{ skill: "nahkampf_allgemein_lehrling", stufe: 3 }],
    jeStufe: [{ ziel: "anforderung.zweihand", art: "plus", betrag: -1 }],
  },
  zweihand_geselle: { ...ZWEIHAND, text: "skill.zweihand_geselle", tier: 2, jeStufe: [{ ziel: "ausweichabzug.zweihand", art: "prozent", betrag: -12 }] },
  zweihand_meister: {
    ...ZWEIHAND, text: "skill.zweihand_meister", tier: 3,
    voraussetzungen: [{ skill: "nahkampf_allgemein_geselle", stufe: 3 }],
    jeStufe: [...WUCHTIGE_SCHLAEGE("schaden", 10), ...WUCHTIGE_SCHLAEGE("abklingzeit", -10)],
  },
  zweihand_goettlich: { ...ZWEIHAND, text: "skill.zweihand_goettlich", tier: 4, jeStufe: [{ ziel: "durchschlag", art: "plus", betrag: 20 }] },
  zwei_waffen_lehrling: {
    ...ZWEI_WAFFEN, text: "skill.zwei_waffen_lehrling", tier: 1,
    voraussetzungen: [{ skill: "nahkampf_allgemein_lehrling", stufe: 3 }],
    jeStufe: [{ ziel: "zweiteHand.genauigkeit", art: "prozent", betrag: -20 }],
  },
  zwei_waffen_geselle: { ...ZWEI_WAFFEN, text: "skill.zwei_waffen_geselle", tier: 2, jeStufe: [{ ziel: "zweiteHand.schaden", art: "prozent", betrag: -20 }] },
  zwei_waffen_meister: {
    ...ZWEI_WAFFEN, text: "skill.zwei_waffen_meister", tier: 3,
    voraussetzungen: [{ skill: "nahkampf_allgemein_geselle", stufe: 3 }],
    jeStufe: [{ ziel: "zweiteHand.kosten", art: "prozent", betrag: -20 }],
  },
  zwei_waffen_goettlich: {
    ...ZWEI_WAFFEN, text: "skill.zwei_waffen_goettlich", tier: 4,
    ausloeserJeStufe: [WECHSELSCHLAG("erste_hand", "schlag_der_zweiten_hand"), WECHSELSCHLAG("zweite_hand", "schlag_der_ersten_hand")],
  },
  fechten_lehrling: {
    ...FECHTEN, text: "skill.fechten_lehrling", tier: 1,
    voraussetzungen: [{ skill: "nahkampf_allgemein_lehrling", stufe: 3 }],
    jeStufe: [{ ziel: "ausweichen", art: "plus", betrag: 3, wenn: FREIE_HAND }],
  },
  fechten_geselle: { ...FECHTEN, text: "skill.fechten_geselle", tier: 2, jeStufe: [{ ziel: "parieren", art: "plus", betrag: 3, wenn: FREIE_HAND }] },
  fechten_meister: {
    ...FECHTEN, text: "skill.fechten_meister", tier: 3,
    voraussetzungen: [{ skill: "nahkampf_allgemein_geselle", stufe: 3 }],
    ausloeserJeStufe: [{ bei: "nach_treffer", ...FINTE }, { bei: "verfehlt", ...FINTE }],
  },
  fechten_goettlich: {
    ...FECHTEN, text: "skill.fechten_goettlich", tier: 4,
    jeStufe: [{ ziel: "kritchance", art: "plus", betrag: 10, wenn: [{ bedingung: "gegenueber_zustand", zustand: "getaeuscht" }] }],
  },
  waffenwechsel_lehrling: { ...WAFFENWECHSEL, text: "skill.waffenwechsel_lehrling", tier: 1, jeStufe: WECHSELKOSTEN("waffenwechsel", -6) },
  waffenwechsel_geselle: { ...WAFFENWECHSEL, text: "skill.waffenwechsel_geselle", tier: 2, jeStufe: WECHSELKOSTEN("fern_nah", -8) },
  waffenwechsel_meister: {
    ...WAFFENWECHSEL, text: "skill.waffenwechsel_meister", tier: 3,
    jeStufe: KOERPERLICH.map((tag) => ({ ziel: "genauigkeit", tag, art: "plus", betrag: 4, wenn: NACH_DEM_WECHSEL })),
  },
  waffenwechsel_goettlich: {
    ...WAFFENWECHSEL, text: "skill.waffenwechsel_goettlich", tier: 4,
    jeStufe: [{ ziel: "abklingzeit", tag: "waffenwechsel", art: "prozent", betrag: -10 }],
    abStufe: { 1: { modifikatoren: [{ ziel: "wechselOhneZeit", art: "plus", betrag: 1 }] } },
  },
  praezision_lehrling: {
    ...PRAEZISION, text: "skill.praezision_lehrling", tier: 1,
    jeStufe: KOERPERLICH.map((tag) => ({ ziel: "ausweichen_des_ziels", tag, art: "prozent", betrag: -6 })),
  },
  praezision_geselle: {
    ...PRAEZISION, text: "skill.praezision_geselle", tier: 2,
    jeStufe: ["fernkampf", "wurf"].map((tag) => ({ ziel: "kritchance", tag, art: "plus", betrag: 2 })),
  },
  praezision_meister: {
    ...PRAEZISION, text: "skill.praezision_meister", tier: 3,
    jeStufe: KOERPERLICH.map((tag) => ({ ziel: "ruestung_bei_krit", tag, art: "prozent", betrag: -10 })),
  },
  praezision_goettlich: { ...PRAEZISION, text: "skill.praezision_goettlich", tier: 4, ausloeserJeStufe: SCHWACHSTELLE },
  bestreichen_lehrling: { ...BESTREICHEN, text: "skill.bestreichen_lehrling", tier: 1, jeStufe: [{ ziel: "anstrichTreffer", art: "plus", betrag: 1 }] },
  bestreichen_geselle: { ...BESTREICHEN, text: "skill.bestreichen_geselle", tier: 2, jeStufe: [{ ziel: "kosten.bestreichen", art: "prozent", betrag: -12 }] },
  bestreichen_meister: { ...BESTREICHEN, text: "skill.bestreichen_meister", tier: 3, jeStufe: [{ ziel: "anstrichTreffer", tag: "munition", art: "prozent", betrag: 100 }] },
  bestreichen_goettlich: { ...BESTREICHEN, text: "skill.bestreichen_goettlich", tier: 4, jeStufe: [{ ziel: "anstrichKritfaktor", art: "plus", betrag: 20 }] },
  lp_regeneration_lehrling: { ...LP_REGENERATION, text: "skill.lp_regeneration_lehrling", tier: 1 },
  lp_regeneration_geselle: { ...LP_REGENERATION, text: "skill.lp_regeneration_geselle", tier: 2 },
  lp_regeneration_meister: { ...LP_REGENERATION, text: "skill.lp_regeneration_meister", tier: 3 },
  lp_regeneration_goettlich: { ...LP_REGENERATION, text: "skill.lp_regeneration_goettlich", tier: 4 },
  kampf_lp_regeneration_meister: {
    ...KAMPF_LP_REGENERATION, text: "skill.kampf_lp_regeneration_meister", tier: 3,
    jeStufe: [{ ziel: "imKampf.lp", art: "plus", betrag: 10 }],
    voraussetzungen: [{ skill: "lp_regeneration_lehrling", stufe: 4 }, { skill: "lp_regeneration_geselle", stufe: 3 }],
  },
  kampf_lp_regeneration_goettlich: {
    ...KAMPF_LP_REGENERATION, text: "skill.kampf_lp_regeneration_goettlich", tier: 4,
    jeStufe: [{ ziel: "imKampf.lp", art: "plus", betrag: 50, wenn: [{ bedingung: "wert_unter_anteil", wert: "lp", prozent: 25 }] }],
    voraussetzungen: [{ skill: "lp_regeneration_lehrling", stufe: 5 }, { skill: "lp_regeneration_geselle", stufe: 4 }],
  },
  mp_regeneration_lehrling: { ...MP_REGENERATION, text: "skill.mp_regeneration_lehrling", tier: 1 },
  mp_regeneration_geselle: { ...MP_REGENERATION, text: "skill.mp_regeneration_geselle", tier: 2 },
  mp_regeneration_meister: { ...MP_REGENERATION, text: "skill.mp_regeneration_meister", tier: 3 },
  mp_regeneration_goettlich: { ...MP_REGENERATION, text: "skill.mp_regeneration_goettlich", tier: 4 },
  kampf_mp_regeneration_meister: {
    ...KAMPF_MP_REGENERATION, text: "skill.kampf_mp_regeneration_meister", tier: 3,
    voraussetzungen: [{ skill: "mp_regeneration_lehrling", stufe: 4 }, { skill: "mp_regeneration_geselle", stufe: 3 }],
  },
  kampf_mp_regeneration_goettlich: {
    ...KAMPF_MP_REGENERATION, text: "skill.kampf_mp_regeneration_goettlich", tier: 4,
    voraussetzungen: [{ skill: "mp_regeneration_lehrling", stufe: 5 }, { skill: "mp_regeneration_geselle", stufe: 4 }],
  },
  pp_regeneration_lehrling: {
    ...PP_REGENERATION, text: "skill.pp_regeneration_lehrling", tier: 1,
    jeStufe: [{ ziel: "kurvenverschiebung.pp", art: "plus", betrag: -80 }],
  },
  pp_regeneration_geselle: {
    ...PP_REGENERATION, text: "skill.pp_regeneration_geselle", tier: 2,
    jeStufe: [{ ziel: "regeneration.pp", art: "prozent", betrag: 10 }],
  },
  pp_regeneration_meister: {
    ...PP_REGENERATION, text: "skill.pp_regeneration_meister", tier: 3,
    jeStufe: [{ ziel: "kurvenverschiebung.pp", art: "plus", betrag: -80 }],
  },
  pp_regeneration_goettlich: {
    ...PP_REGENERATION, text: "skill.pp_regeneration_goettlich", tier: 4,
    jeStufe: [{ ziel: "imKampf.pp", art: "plus", betrag: 80 }],
  },
  rauschgeist_lehrling: {
    ...RAUSCHGEIST, text: "skill.rauschgeist_lehrling", tier: 1,
    jeStufe: [{ ziel: "schwund.pp", art: "prozent", betrag: -15 }],
  },
  rauschgeist_geselle: {
    ...RAUSCHGEIST, text: "skill.rauschgeist_geselle", tier: 2,
    jeStufe: [{ ziel: "kampfgewinn.pp", art: "prozent", betrag: 10 }],
  },
  rauschgeist_meister: {
    ...RAUSCHGEIST, text: "skill.rauschgeist_meister", tier: 3,
    jeStufe: [{ ziel: "kurvenverschiebung.kampfgewinn.pp", art: "plus", betrag: -80 }],
  },
  rauschgeist_goettlich: {
    ...RAUSCHGEIST, text: "skill.rauschgeist_goettlich", tier: 4,
    jeStufe: [{ ziel: "kampfgewinnKrit.pp", art: "prozent", betrag: 40 }],
  },
  kampfrausch_lehrling: {
    ...KAMPFRAUSCH, text: "skill.kampfrausch_lehrling", tier: 1,
    jeStufe: [{ ziel: "abbau.pegel", art: "prozent", betrag: -20, wenn: [{ bedingung: "im_kampf" }] }],
  },
  kampfrausch_geselle: {
    ...KAMPFRAUSCH, text: "skill.kampfrausch_geselle", tier: 2,
    jeStufe: [{ ziel: "kampfgewinn.pegel", tag: "ausgeteilt", art: "plus", betrag: 400 }],
  },
  kampfrausch_meister: {
    ...KAMPFRAUSCH, text: "skill.kampfrausch_meister", tier: 3,
    jeStufe: [{ ziel: "kampfgewinn.pegel", tag: "erlitten", art: "plus", betrag: 400 }],
  },
  kampfrausch_goettlich: {
    ...KAMPFRAUSCH, text: "skill.kampfrausch_goettlich", tier: 4,
    jeStufe: [{ ziel: "kurvenverschiebung.kampfgewinn.pegel", art: "plus", betrag: -40 }],
  },
  abwehr_lehrling: { ...ABWEHR, text: "skill.abwehr_lehrling", tier: 1, jeStufe: ABWEHR_JE_TIER[0] },
  abwehr_geselle: { ...ABWEHR, text: "skill.abwehr_geselle", tier: 2, jeStufe: ABWEHR_JE_TIER[1] },
  abwehr_meister: { ...ABWEHR, text: "skill.abwehr_meister", tier: 3, jeStufe: ABWEHR_JE_TIER[2] },
  abwehr_goettlich: { ...ABWEHR, text: "skill.abwehr_goettlich", tier: 4, jeStufe: ABWEHR_JE_TIER[3] },
  rauschkraft_lehrling: {
    ...RAUSCHKRAFT, text: "skill.rauschkraft_lehrling", tier: 1,
    jeStufe: RAUSCHKRAFT_SCHWELLEN.map((wert) => ({ ziel: "schaden", tag: "nahkampf", art: "prozent", betrag: 2, wenn: [{ bedingung: "pegel_ab", wert }] })),
  },
  rauschkraft_geselle: {
    ...RAUSCHKRAFT, text: "skill.rauschkraft_geselle", tier: 2,
    ausloeserJeStufe: [
      { ...RAUSCHSTOSS, effekt: "rauschstoss", wenn: [{ bedingung: "pegel_ab", wert: 400 }, { bedingung: "pegel_unter", wert: 1200 }] },
      { ...RAUSCHSTOSS, effekt: "rauschstoss_weit", wenn: [{ bedingung: "pegel_ab", wert: 1200 }] },
    ],
  },
  rauschkraft_meister: {
    ...RAUSCHKRAFT, text: "skill.rauschkraft_meister", tier: 3,
    jeStufe: [{ ziel: "dauer.zustand", tag: "betaeubung", art: "prozent", betrag: -10, wenn: [{ bedingung: "pegel_ab", wert: 1200 }] }],
  },
  rauschkraft_goettlich: {
    ...RAUSCHKRAFT, text: "skill.rauschkraft_goettlich", tier: 4,
    ausloeserJeStufe: [{ bei: "nach_schaden", rolle: "quelle", tag: "aufprall", ziel: "ziel", effekt: "aufprall_betaeubung", chance: 15, daempfung: 100 }],
  },
  bierbauch_lehrling: { ...BIERBAUCH, text: "skill.bierbauch_lehrling", tier: 1, jeStufe: BIERBAUCH_JE_TIER[0] },
  bierbauch_geselle: { ...BIERBAUCH, text: "skill.bierbauch_geselle", tier: 2, jeStufe: BIERBAUCH_JE_TIER[1] },
  bierbauch_meister: { ...BIERBAUCH, text: "skill.bierbauch_meister", tier: 3, jeStufe: BIERBAUCH_JE_TIER[2] },
  bierbauch_goettlich: { ...BIERBAUCH, text: "skill.bierbauch_goettlich", tier: 4, jeStufe: BIERBAUCH_JE_TIER[3] },
  kampftrinken_lehrling: { ...KAMPFTRINKEN, text: "skill.kampftrinken_lehrling", tier: 1, jeStufe: [{ ziel: "kosten.trinken", art: "prozent", betrag: -10 }] },
  kampftrinken_geselle: {
    ...KAMPFTRINKEN, text: "skill.kampftrinken_geselle", tier: 2,
    jeStufe: [{ ziel: "trinkenOhneZeit", art: "plus", betrag: 10, wenn: IM_KAMPF }],
  },
  kampftrinken_meister: {
    ...KAMPFTRINKEN, text: "skill.kampftrinken_meister", tier: 3,
    jeStufe: [{ ziel: "zweiterSchluck", art: "plus", betrag: 10, wenn: IM_KAMPF }],
  },
  kampftrinken_goettlich: {
    ...KAMPFTRINKEN, text: "skill.kampftrinken_goettlich", tier: 4,
    jeStufe: [{ ziel: "trinken.wirkung", art: "prozent", betrag: 10, wenn: IM_KAMPF }],
  },
  durststrecke_lehrling: {
    ...DURSTSTRECKE, text: "skill.durststrecke_lehrling", tier: 1, rang: 2,
    jeStufe: [{ ziel: "wachstum.durst", art: "prozent", betrag: -10 }],
  },
  durststrecke_geselle: {
    ...DURSTSTRECKE, text: "skill.durststrecke_geselle", tier: 2, rang: 4,
    jeStufe: [{ ziel: "strafen.durst", art: "prozent", betrag: -10 }],
  },
  unauffaelligkeit_lehrling: {
    ...UNAUFFAELLIGKEIT, text: "skill.unauffaelligkeit_lehrling", tier: 1, rang: 2,
    jeStufe: [{ ziel: "nachruecken.abstand", art: "prozent", betrag: 20 }],
  },
  unauffaelligkeit_geselle: {
    ...UNAUFFAELLIGKEIT, text: "skill.unauffaelligkeit_geselle", tier: 2, rang: 4,
    jeStufe: [{ ziel: "nachruecken.hoechstens", art: "prozent", betrag: -10 }],
  },
  unauffaelligkeit_meister: {
    ...UNAUFFAELLIGKEIT, text: "skill.unauffaelligkeit_meister", tier: 3, rang: 8,
    jeStufe: [{ ziel: "nachruecken.mindestAbstand", art: "plus", betrag: 3 }],
  },
  kennerschaft_lehrling: { ...KENNERSCHAFT, text: "skill.kennerschaft_lehrling", tier: 1, jeStufe: [{ ziel: "kennerschaft", art: "plus", betrag: 12 }] },
  kennerschaft_geselle: { ...KENNERSCHAFT, text: "skill.kennerschaft_geselle", tier: 2, jeStufe: [{ ziel: "fluchGespuer", art: "plus", betrag: 20 }] },
  kennerschaft_meister: { ...KENNERSCHAFT, text: "skill.kennerschaft_meister", tier: 3, jeStufe: [{ ziel: "gegenstandspflege", art: "plus", betrag: 10 }] },
  willenskraft_lehrling: {
    ...WILLENSKRAFT, text: "skill.willenskraft_lehrling", tier: 1, jeStufe: WILLENSKRAFT_JE_TIER[0],
    voraussetzungen: [{ skill: "psi_allgemein_lehrling", stufe: 2 }],
  },
  willenskraft_geselle: { ...WILLENSKRAFT, text: "skill.willenskraft_geselle", tier: 2, jeStufe: WILLENSKRAFT_JE_TIER[1] },
  willenskraft_meister: {
    ...WILLENSKRAFT, text: "skill.willenskraft_meister", tier: 3, jeStufe: WILLENSKRAFT_JE_TIER[2],
    voraussetzungen: [{ skill: "psi_allgemein_geselle", stufe: 2 }],
  },
  willenskraft_goettlich: { ...WILLENSKRAFT, text: "skill.willenskraft_goettlich", tier: 4, jeStufe: WILLENSKRAFT_JE_TIER[3] },
  psi_allgemein_lehrling: { ...PSI_ALLGEMEIN, text: "skill.psi_allgemein_lehrling", tier: 1, jeStufe: PSI_ALLGEMEIN_JE_TIER[0] },
  psi_allgemein_geselle: { ...PSI_ALLGEMEIN, text: "skill.psi_allgemein_geselle", tier: 2, jeStufe: PSI_ALLGEMEIN_JE_TIER[1] },
  psi_allgemein_meister: { ...PSI_ALLGEMEIN, text: "skill.psi_allgemein_meister", tier: 3, jeStufe: PSI_ALLGEMEIN_JE_TIER[2] },
  psi_allgemein_goettlich: { ...PSI_ALLGEMEIN, text: "skill.psi_allgemein_goettlich", tier: 4, jeStufe: PSI_ALLGEMEIN_JE_TIER[3] },
  selbstbeherrschung_lehrling: {
    ...SELBSTBEHERRSCHUNG, text: "skill.selbstbeherrschung_lehrling", tier: 1, jeStufe: SELBSTBEHERRSCHUNG_JE_TIER[0],
    voraussetzungen: [{ skill: "psi_allgemein_lehrling", stufe: 3 }],
  },
  selbstbeherrschung_geselle: { ...SELBSTBEHERRSCHUNG, text: "skill.selbstbeherrschung_geselle", tier: 2, jeStufe: SELBSTBEHERRSCHUNG_JE_TIER[1] },
  selbstbeherrschung_meister: {
    ...SELBSTBEHERRSCHUNG, text: "skill.selbstbeherrschung_meister", tier: 3, jeStufe: SELBSTBEHERRSCHUNG_JE_TIER[2],
    voraussetzungen: [{ skill: "psi_allgemein_geselle", stufe: 3 }],
  },
  selbstbeherrschung_goettlich: { ...SELBSTBEHERRSCHUNG, text: "skill.selbstbeherrschung_goettlich", tier: 4, jeStufe: SELBSTBEHERRSCHUNG_JE_TIER[3] },
  schaerfe_lehrling: {
    ...SCHAERFE, text: "skill.schaerfe_lehrling", tier: 1, jeStufe: [{ ziel: "kritchance", tag: "psi", art: "plus", betrag: 2 }],
    voraussetzungen: [{ skill: "psi_allgemein_lehrling", stufe: 3 }],
  },
  schaerfe_geselle: { ...SCHAERFE, text: "skill.schaerfe_geselle", tier: 2, jeStufe: [{ ziel: "kritfaktor", tag: "psi", art: "plus", betrag: 10 }] },
  schaerfe_meister: {
    ...SCHAERFE, text: "skill.schaerfe_meister", tier: 3, jeStufe: [{ ziel: "widerstand_bei_krit", tag: "psi", art: "prozent", betrag: -10 }],
    voraussetzungen: [{ skill: "psi_allgemein_geselle", stufe: 3 }],
  },
  schaerfe_goettlich: { ...SCHAERFE, text: "skill.schaerfe_goettlich", tier: 4, ausloeserJeStufe: SCHAERFE_ERSTATTUNG },
  abschirmen_lehrling: {
    ...ABSCHIRMEN, text: "skill.abschirmen_lehrling", tier: 1, jeStufe: ABSCHIRMEN_JE_TIER[0],
    voraussetzungen: [{ skill: "psi_allgemein_lehrling", stufe: 3 }],
  },
  abschirmen_geselle: { ...ABSCHIRMEN, text: "skill.abschirmen_geselle", tier: 2, jeStufe: ABSCHIRMEN_JE_TIER[1] },
  abschirmen_meister: {
    ...ABSCHIRMEN, text: "skill.abschirmen_meister", tier: 3, jeStufe: ABSCHIRMEN_JE_TIER[2],
    voraussetzungen: [{ skill: "psi_allgemein_geselle", stufe: 3 }],
  },
  abschirmen_goettlich: { ...ABSCHIRMEN, text: "skill.abschirmen_goettlich", tier: 4, jeStufe: ABSCHIRMEN_JE_TIER[3] },
  furcht_lehrling: {
    ...FURCHT, text: "skill.furcht_lehrling", tier: 1, jeStufe: [{ ziel: "zustandsdauer_wirken", tag: "furcht", art: "prozent", betrag: 10 }],
    voraussetzungen: [{ skill: "psi_allgemein_lehrling", stufe: 3 }],
  },
  furcht_geselle: { ...FURCHT, text: "skill.furcht_geselle", tier: 2, jeStufe: [{ ziel: "verbrauch.pp", tag: "furcht", art: "prozent", betrag: -5 }] },
  furcht_meister: {
    ...FURCHT, text: "skill.furcht_meister", tier: 3, jeStufe: [{ ziel: "zustandskraft", tag: "furcht", art: "prozent", betrag: 20 }],
    voraussetzungen: [{ skill: "psi_allgemein_geselle", stufe: 3 }],
  },
  furcht_goettlich: { ...FURCHT, text: "skill.furcht_goettlich", tier: 4, jeStufe: [{ ziel: "ansteckung", tag: "furcht", art: "plus", betrag: 20 }] },
  kontrolle_lehrling: {
    ...KONTROLLE, text: "skill.kontrolle_lehrling", tier: 1, jeStufe: [{ ziel: "zustandsdauer_wirken", tag: "gedankenkontrolle", art: "prozent", betrag: 10 }],
    voraussetzungen: [{ skill: "psi_allgemein_lehrling", stufe: 3 }],
  },
  kontrolle_geselle: { ...KONTROLLE, text: "skill.kontrolle_geselle", tier: 2, jeStufe: [{ ziel: "verbrauch.pp", tag: "gedankenkontrolle", art: "prozent", betrag: -5 }] },
  kontrolle_meister: {
    ...KONTROLLE, text: "skill.kontrolle_meister", tier: 3, jeStufe: [{ ziel: "zustandskraft", tag: "gedankenkontrolle", art: "prozent", betrag: 20 }],
    voraussetzungen: [{ skill: "psi_allgemein_geselle", stufe: 3 }],
  },
  kontrolle_goettlich: { ...KONTROLLE, text: "skill.kontrolle_goettlich", tier: 4, jeStufe: [{ ziel: "vermaechtnis", tag: "gedankenkontrolle", art: "plus", betrag: 20 }] },
  qual_lehrling: {
    ...QUAL, text: "skill.qual_lehrling", tier: 1, jeStufe: [{ ziel: "zustandsdauer_wirken", tag: "qual", art: "prozent", betrag: 10 }],
    voraussetzungen: [{ skill: "psi_allgemein_lehrling", stufe: 3 }],
  },
  qual_geselle: { ...QUAL, text: "skill.qual_geselle", tier: 2, jeStufe: [{ ziel: "verbrauch.pp", tag: "qual", art: "prozent", betrag: -5 }] },
  qual_meister: {
    ...QUAL, text: "skill.qual_meister", tier: 3,
    jeStufe: [{ ziel: "hoechststapel", tag: "qual", art: "plus", betrag: 1 }, { ziel: "zweiterStapel", tag: "qual", art: "plus", betrag: 20 }],
    voraussetzungen: [{ skill: "psi_allgemein_geselle", stufe: 3 }],
  },
  qual_goettlich: {
    ...QUAL, text: "skill.qual_goettlich", tier: 4,
    ausloeserJeStufe: [{ bei: "nach_schaden", rolle: "quelle", tag: "qual", ziel: "selbst", effekt: "qual_zehren", chance: 10 }],
  },
  ortswechsel_lehrling: {
    ...ORTSWECHSEL, text: "skill.ortswechsel_lehrling", tier: 1, jeStufe: [{ ziel: "abklingzeit", tag: "ortswechsel", art: "prozent", betrag: -10 }],
    voraussetzungen: [{ skill: "psi_allgemein_lehrling", stufe: 3 }],
  },
  ortswechsel_geselle: { ...ORTSWECHSEL, text: "skill.ortswechsel_geselle", tier: 2, jeStufe: [{ ziel: "verbrauch.pp", tag: "ortswechsel", art: "prozent", betrag: -5 }] },
  ortswechsel_meister: {
    ...ORTSWECHSEL, text: "skill.ortswechsel_meister", tier: 3,
    ausloeserJeStufe: [{ bei: "faehigkeit_vollendet", rolle: "quelle", tag: "ortswechsel", ziel: "selbst", effekt: "aus_dem_nichts", chance: 20 }],
    voraussetzungen: [{ skill: "psi_allgemein_geselle", stufe: 3 }],
  },
  ortswechsel_goettlich: { ...ORTSWECHSEL, text: "skill.ortswechsel_goettlich", tier: 4, jeStufe: [{ ziel: "durchDieWand", tag: "ortswechsel", art: "plus", betrag: 2 }] },
  psychokinese_lehrling: {
    ...PSYCHOKINESE, text: "skill.psychokinese_lehrling", tier: 1, jeStufe: [{ ziel: "stossweite", tag: "psychokinese", art: "plus", betrag: 1 }],
    voraussetzungen: [{ skill: "psi_allgemein_lehrling", stufe: 3 }],
  },
  psychokinese_geselle: { ...PSYCHOKINESE, text: "skill.psychokinese_geselle", tier: 2, jeStufe: [{ ziel: "verbrauch.pp", tag: "psychokinese", art: "prozent", betrag: -5 }] },
  psychokinese_meister: {
    ...PSYCHOKINESE, text: "skill.psychokinese_meister", tier: 3, jeStufe: [{ ziel: "ablenken", art: "plus", betrag: 10 }],
    voraussetzungen: [{ skill: "psi_allgemein_geselle", stufe: 3 }],
  },
  psychokinese_goettlich: {
    ...PSYCHOKINESE, text: "skill.psychokinese_goettlich", tier: 4,
    ausloeserJeStufe: [{ bei: "faehigkeit_vollendet", rolle: "quelle", tag: "psychokinese", ziel: "selbst", effekt: "kraftfeld", chance: 20 }],
  },
  telepathie_lehrling: {
    ...TELEPATHIE, text: "skill.telepathie_lehrling", tier: 1, jeStufe: [{ ziel: "schaden", tag: "telepathie", art: "prozent", betrag: 10 }],
    voraussetzungen: [{ skill: "psi_allgemein_lehrling", stufe: 3 }],
  },
  telepathie_geselle: { ...TELEPATHIE, text: "skill.telepathie_geselle", tier: 2, jeStufe: [{ ziel: "verbrauch.pp", tag: "telepathie", art: "prozent", betrag: -5 }] },
  telepathie_meister: {
    ...TELEPATHIE, text: "skill.telepathie_meister", tier: 3, jeStufe: [{ ziel: "reichweiteTelepathie", art: "plus", betrag: 10 }],
    voraussetzungen: [{ skill: "psi_allgemein_geselle", stufe: 3 }],
  },
  telepathie_goettlich: {
    ...TELEPATHIE, text: "skill.telepathie_goettlich", tier: 4, jeStufe: [{ ziel: "ohneSicht", tag: "telepathie", art: "plus", betrag: 2 }],
    abStufe: { 1: { ausloeser: [{ bei: "nach_treffer", rolle: "quelle", tag: "telepathie", ziel: "ziel", effekt: "gedankenband" }] } },
  },
  brauen_allgemein_lehrling: { ...BRAUEN_ALLGEMEIN, text: "skill.brauen_allgemein_lehrling", tier: 1, jeStufe: BRAUEN_ALLGEMEIN_JE_TIER[0] },
  brauen_allgemein_geselle: { ...BRAUEN_ALLGEMEIN, text: "skill.brauen_allgemein_geselle", tier: 2, jeStufe: BRAUEN_ALLGEMEIN_JE_TIER[1] },
  brauen_allgemein_meister: { ...BRAUEN_ALLGEMEIN, text: "skill.brauen_allgemein_meister", tier: 3, jeStufe: BRAUEN_ALLGEMEIN_JE_TIER[2] },
  brauen_allgemein_goettlich: { ...BRAUEN_ALLGEMEIN, text: "skill.brauen_allgemein_goettlich", tier: 4, jeStufe: BRAUEN_ALLGEMEIN_JE_TIER[3] },
  hygiene_lehrling: { ...HYGIENE, text: "skill.hygiene_lehrling", tier: 1, jeStufe: [{ ziel: "brauen.verderben", art: "prozent", betrag: -10 }] },
  hygiene_geselle: { ...HYGIENE, text: "skill.hygiene_geselle", tier: 2, jeStufe: [{ ziel: "brauen.retten", art: "plus", betrag: 15 }] },
  sumerische_tradition_lehrling: {
    ...SUMERISCHE_TRADITION, text: "skill.sumerische_tradition_lehrling", tier: 1,
    voraussetzungen: [{ skill: "brauen_allgemein_lehrling", stufe: 3 }],
    jeStufe: ["brauen.verderben", "brauen.sauer"].map((ziel) => ({ ziel, tag: "sumerische_tradition", art: "prozent", betrag: -10 })),
  },
  sumerische_tradition_geselle: { ...SUMERISCHE_TRADITION, text: "skill.sumerische_tradition_geselle", tier: 2, jeStufe: [{ ziel: "brauen.wirkung", tag: "sumerische_tradition", art: "prozent", betrag: 5 }] },
  sumerische_tradition_meister: {
    ...SUMERISCHE_TRADITION, text: "skill.sumerische_tradition_meister", tier: 3,
    voraussetzungen: [{ skill: "brauen_allgemein_geselle", stufe: 3 }],
    jeStufe: [{ ziel: "brauen.guete", tag: "sumerische_tradition", art: "plus", betrag: 3 }],
  },
  sumerische_tradition_goettlich: { ...SUMERISCHE_TRADITION, text: "skill.sumerische_tradition_goettlich", tier: 4, jeStufe: [{ ziel: "ueberfluss", tag: "sumerische_tradition", art: "plus", betrag: 10 }] },
  spontane_gaerung_lehrling: {
    ...SPONTANE_GAERUNG, text: "skill.spontane_gaerung_lehrling", tier: 1,
    voraussetzungen: [{ skill: "brauen_allgemein_lehrling", stufe: 3 }],
    jeStufe: [{ ziel: "brauen.verderben", tag: "spontane_gaerung", art: "prozent", betrag: -10 }],
  },
  spontane_gaerung_geselle: { ...SPONTANE_GAERUNG, text: "skill.spontane_gaerung_geselle", tier: 2, jeStufe: [{ ziel: "ausreisser.plus", tag: "spontane_gaerung", art: "plus", betrag: 20 }] },
  spontane_gaerung_meister: {
    ...SPONTANE_GAERUNG, text: "skill.spontane_gaerung_meister", tier: 3,
    voraussetzungen: [{ skill: "brauen_allgemein_geselle", stufe: 3 }],
    jeStufe: [{ ziel: "ausreisser.praechtig", tag: "spontane_gaerung", art: "plus", betrag: 6 }],
  },
  spontane_gaerung_goettlich: { ...SPONTANE_GAERUNG, text: "skill.spontane_gaerung_goettlich", tier: 4, jeStufe: [{ ziel: "ausreisser.laune", tag: "spontane_gaerung", art: "plus", betrag: 20 }] },
  reinheitsgebot_lehrling: {
    ...REINHEITSGEBOT, text: "skill.reinheitsgebot_lehrling", tier: 1,
    voraussetzungen: [{ skill: "brauen_allgemein_lehrling", stufe: 3 }],
    jeStufe: [{ ziel: "brauen.sauer", tag: "reinheitsgebot", art: "prozent", betrag: -15 }],
  },
  reinheitsgebot_geselle: { ...REINHEITSGEBOT, text: "skill.reinheitsgebot_geselle", tier: 2, jeStufe: [{ ziel: "brauen.wirkung", tag: "reinheitsgebot", art: "prozent", betrag: 5 }] },
  reinheitsgebot_meister: {
    ...REINHEITSGEBOT, text: "skill.reinheitsgebot_meister", tier: 3,
    voraussetzungen: [{ skill: "brauen_allgemein_geselle", stufe: 3 }],
    jeStufe: [{ ziel: "brauen.guete", tag: "reinheitsgebot", art: "plus", betrag: 4 }],
  },
  reinheitsgebot_goettlich: {
    ...REINHEITSGEBOT, text: "skill.reinheitsgebot_goettlich", tier: 4,
    jeStufe: ["brauen.guete", "brauen.gueteHoechstens"].map((ziel) => ({ ziel, tag: "reinheitsgebot", art: "plus", betrag: 5 })),
  },
  rezeptur_lehrling: {
    ...REZEPTUR, text: "skill.rezeptur_lehrling", tier: 1,
    voraussetzungen: [{ skill: "brauen_allgemein_lehrling", stufe: 3 }],
    jeStufe: [{ ziel: "brauen.unschaerfe", art: "prozent", betrag: -10 }, { ziel: "brauen.guete", art: "plus", betrag: 2 }],
  },
  rezeptur_geselle: { ...REZEPTUR, text: "skill.rezeptur_geselle", tier: 2, jeStufe: [{ ziel: "rezept.abwandeln", art: "plus", betrag: 20 }] },
  rezeptur_meister: {
    ...REZEPTUR, text: "skill.rezeptur_meister", tier: 3,
    voraussetzungen: [{ skill: "brauen_allgemein_geselle", stufe: 3 }],
    jeStufe: [{ ziel: "brauen.nachsteuern", art: "plus", betrag: 2 }],
  },
  rezeptur_goettlich: { ...REZEPTUR, text: "skill.rezeptur_goettlich", tier: 4, jeStufe: [{ ziel: "hausrezept.kniff", art: "plus", betrag: 20 }] },
  getreide_lehrling: {
    ...GETREIDE, text: "skill.getreide_lehrling", tier: 1,
    voraussetzungen: [{ skill: "brauen_allgemein_lehrling", stufe: 3 }],
    jeStufe: [{ ziel: "rohstoff.ausbeute", tag: "getreide", art: "prozent", betrag: 5 }],
  },
  getreide_geselle: { ...GETREIDE, text: "skill.getreide_geselle", tier: 2, jeStufe: [{ ziel: "rohstoff.wirkung", tag: "getreide", art: "prozent", betrag: 5 }] },
  getreide_meister: {
    ...GETREIDE, text: "skill.getreide_meister", tier: 3,
    voraussetzungen: [{ skill: "brauen_allgemein_geselle", stufe: 3 }],
    jeStufe: [{ ziel: "rohstoff.guete", tag: "getreide", art: "plus", betrag: 2 }],
  },
  getreide_goettlich: { ...GETREIDE, text: "skill.getreide_goettlich", tier: 4, jeStufe: [{ ziel: "rohstoff.staerke", tag: "getreide", art: "plus", betrag: 20 }] },
  fruechte_lehrling: {
    ...FRUECHTE, text: "skill.fruechte_lehrling", tier: 1,
    voraussetzungen: [{ skill: "brauen_allgemein_lehrling", stufe: 3 }],
    jeStufe: [{ ziel: "rohstoff.ausbeute", tag: "frucht", art: "prozent", betrag: 5 }],
  },
  fruechte_geselle: { ...FRUECHTE, text: "skill.fruechte_geselle", tier: 2, jeStufe: [{ ziel: "rohstoff.wirkung", tag: "frucht", art: "prozent", betrag: 5 }] },
  fruechte_meister: {
    ...FRUECHTE, text: "skill.fruechte_meister", tier: 3,
    voraussetzungen: [{ skill: "brauen_allgemein_geselle", stufe: 3 }],
    jeStufe: [{ ziel: "rohstoff.guete", tag: "frucht", art: "plus", betrag: 3 }],
  },
  fruechte_goettlich: { ...FRUECHTE, text: "skill.fruechte_goettlich", tier: 4, jeStufe: [{ ziel: "rohstoff.wirkung.mp", tag: "frucht", art: "prozent", betrag: 20 }] },
  honig_und_zucker_lehrling: {
    ...HONIG_UND_ZUCKER, text: "skill.honig_und_zucker_lehrling", tier: 1,
    voraussetzungen: [{ skill: "brauen_allgemein_lehrling", stufe: 3 }],
    jeStufe: [{ ziel: "rohstoff.ausbeute", tag: "zucker", art: "prozent", betrag: 5 }],
  },
  honig_und_zucker_geselle: { ...HONIG_UND_ZUCKER, text: "skill.honig_und_zucker_geselle", tier: 2, jeStufe: [{ ziel: "rohstoff.wirkung", tag: "zucker", art: "prozent", betrag: 5 }] },
  honig_und_zucker_meister: {
    ...HONIG_UND_ZUCKER, text: "skill.honig_und_zucker_meister", tier: 3,
    voraussetzungen: [{ skill: "brauen_allgemein_geselle", stufe: 3 }],
    jeStufe: [{ ziel: "rohstoff.guete", tag: "zucker", art: "plus", betrag: 3 }],
  },
  honig_und_zucker_goettlich: { ...HONIG_UND_ZUCKER, text: "skill.honig_und_zucker_goettlich", tier: 4, jeStufe: [{ ziel: "rohstoff.wirkung.gestaerkt", tag: "zucker", art: "prozent", betrag: 20 }] },
  kraeuter_und_wuerze_lehrling: {
    ...KRAEUTER_UND_WUERZE, text: "skill.kraeuter_und_wuerze_lehrling", tier: 1,
    voraussetzungen: [{ skill: "brauen_allgemein_lehrling", stufe: 3 }],
    jeStufe: [{ ziel: "kraeuterkunde", art: "plus", betrag: 20 }, { ziel: "brauen.wirkung.pp", art: "prozent", betrag: 10 }],
  },
  kraeuter_und_wuerze_geselle: { ...KRAEUTER_UND_WUERZE, text: "skill.kraeuter_und_wuerze_geselle", tier: 2, jeStufe: [{ ziel: "brauen.zusatzgehalt", art: "prozent", betrag: 10 }] },
  kraeuter_und_wuerze_meister: {
    ...KRAEUTER_UND_WUERZE, text: "skill.kraeuter_und_wuerze_meister", tier: 3,
    voraussetzungen: [{ skill: "brauen_allgemein_geselle", stufe: 3 }],
    jeStufe: [{ ziel: "rohstoff.guete", tag: "kraeuter", art: "plus", betrag: 4 }],
  },
  kraeuter_und_wuerze_goettlich: { ...KRAEUTER_UND_WUERZE, text: "skill.kraeuter_und_wuerze_goettlich", tier: 4, jeStufe: [{ ziel: "brauen.weitererZusatz", art: "plus", betrag: 20 }] },
  hefen_und_kulturen_lehrling: {
    ...HEFEN_UND_KULTUREN, text: "skill.hefen_und_kulturen_lehrling", tier: 1,
    voraussetzungen: [{ skill: "brauen_allgemein_lehrling", stufe: 3 }],
    jeStufe: [{ ziel: "brauen.vergaerung", art: "prozent", betrag: 5 }, { ziel: "brauen.vertraegt", art: "prozent", betrag: 10 }],
  },
  hefen_und_kulturen_geselle: { ...HEFEN_UND_KULTUREN, text: "skill.hefen_und_kulturen_geselle", tier: 2, jeStufe: [{ ziel: "kultur.veredeln", art: "plus", betrag: 1 }] },
  hefen_und_kulturen_meister: {
    ...HEFEN_UND_KULTUREN, text: "skill.hefen_und_kulturen_meister", tier: 3,
    voraussetzungen: [{ skill: "brauen_allgemein_geselle", stufe: 3 }],
    jeStufe: [{ ziel: "brauen.guete", tag: "zuchtkultur", art: "plus", betrag: 2 }],
  },
  hefen_und_kulturen_goettlich: { ...HEFEN_UND_KULTUREN, text: "skill.hefen_und_kulturen_goettlich", tier: 4, jeStufe: [{ ziel: "kultur.mutation", art: "plus", betrag: 3 }] },
  magie_allgemein_lehrling: { ...MAGIE_ALLGEMEIN, text: "skill.magie_allgemein_lehrling", tier: 1, jeStufe: MAGIE_ALLGEMEIN_JE_TIER[0] },
  magie_allgemein_geselle: { ...MAGIE_ALLGEMEIN, text: "skill.magie_allgemein_geselle", tier: 2, jeStufe: MAGIE_ALLGEMEIN_JE_TIER[1] },
  magie_allgemein_meister: { ...MAGIE_ALLGEMEIN, text: "skill.magie_allgemein_meister", tier: 3, jeStufe: MAGIE_ALLGEMEIN_JE_TIER[2] },
  magie_allgemein_goettlich: { ...MAGIE_ALLGEMEIN, text: "skill.magie_allgemein_goettlich", tier: 4, jeStufe: MAGIE_ALLGEMEIN_JE_TIER[3] },
  meditation_lehrling: {
    ...MEDITATION, text: "skill.meditation_lehrling", tier: 1, techniken: ["meditieren"],
    jeStufe: [{ ziel: "sammlungsstaerke", art: "prozent", betrag: 20 }],
  },
  meditation_geselle: { ...MEDITATION, text: "skill.meditation_geselle", tier: 2, jeStufe: [{ ziel: "dauer.zustand", tag: "klarheit", art: "prozent", betrag: 20 }] },
  meditation_meister: { ...MEDITATION, text: "skill.meditation_meister", tier: 3, jeStufe: [{ ziel: "nachwirkung", art: "prozent", betrag: -10 }] },
  meditation_goettlich: { ...MEDITATION, text: "skill.meditation_goettlich", tier: 4, jeStufe: [{ ziel: "abklingzeit", tag: "meditieren", art: "prozent", betrag: -10 }] },
  fokus_lehrling: { ...FOKUS, text: "skill.fokus_lehrling", tier: 1, jeStufe: [{ ziel: "kritchance", tag: "magie", art: "plus", betrag: 2 }] },
  fokus_geselle: { ...FOKUS, text: "skill.fokus_geselle", tier: 2, jeStufe: [{ ziel: "kritfaktor", tag: "magie", art: "plus", betrag: 10 }] },
  fokus_meister: { ...FOKUS, text: "skill.fokus_meister", tier: 3, jeStufe: [{ ziel: "zustandsdauer_bei_krit", tag: "magie", art: "prozent", betrag: 20 }] },
  fokus_goettlich: { ...FOKUS, text: "skill.fokus_goettlich", tier: 4, ausloeserJeStufe: FOKUS_ERSTATTUNG },
  zerstoerung_lehrling: {
    ...ZERSTOERUNG, text: "skill.zerstoerung_lehrling", tier: 1,
    voraussetzungen: [{ skill: "magie_allgemein_lehrling", stufe: 3 }],
    jeStufe: [{ ziel: "verbrauch.mp", tag: "zerstoerung", art: "prozent", betrag: -5 }],
  },
  zerstoerung_geselle: { ...ZERSTOERUNG, text: "skill.zerstoerung_geselle", tier: 2, jeStufe: [{ ziel: "schaden", tag: "zerstoerung", art: "prozent", betrag: 5 }] },
  zerstoerung_meister: {
    ...ZERSTOERUNG, text: "skill.zerstoerung_meister", tier: 3,
    voraussetzungen: [{ skill: "magie_allgemein_geselle", stufe: 3 }],
    jeStufe: [{ ziel: "zustandsdauer_wirken", tag: "zerstoerung", art: "prozent", betrag: 20 }],
  },
  zerstoerung_goettlich: {
    ...ZERSTOERUNG, text: "skill.zerstoerung_goettlich", tier: 4,
    jeStufe: [{ ziel: "reichweite", tag: "zerstoerung", art: "plus", betrag: 1 }],
    abStufe: { 3: ZERSTOERUNG_RADIUS, 5: ZERSTOERUNG_RADIUS },
  },
  alchemie_lehrling: {
    ...ALCHEMIE, text: "skill.alchemie_lehrling", tier: 1,
    voraussetzungen: [{ skill: "magie_allgemein_lehrling", stufe: 3 }],
    jeStufe: [{ ziel: "trinken.wirkung", art: "prozent", betrag: 10 }, { ziel: "absudstaerke", art: "prozent", betrag: 10 }],
  },
  alchemie_geselle: {
    ...ALCHEMIE, text: "skill.alchemie_geselle", tier: 2,
    jeStufe: [{ ziel: "zustandsdauer_wirken", tag: "absud", art: "prozent", betrag: 10 }, { ziel: "brauen.zusatzdauer", art: "prozent", betrag: 10 }],
  },
  alchemie_meister: {
    ...ALCHEMIE, text: "skill.alchemie_meister", tier: 3,
    voraussetzungen: [{ skill: "magie_allgemein_geselle", stufe: 3 }],
    jeStufe: [{ ziel: "brauen.absicht", art: "plus", betrag: 5 }],
    abStufe: { 3: { modifikatoren: [{ ziel: "radius", tag: "gebrautes", art: "plus", betrag: 1 }] } },
  },
  alchemie_goettlich: { ...ALCHEMIE, text: "skill.alchemie_goettlich", tier: 4, jeStufe: [{ ziel: "absudverschonung", art: "plus", betrag: 20 }] },
  bann_lehrling: {
    ...BANN, text: "skill.bann_lehrling", tier: 1,
    voraussetzungen: [{ skill: "magie_allgemein_lehrling", stufe: 3 }],
    jeStufe: [{ ziel: "verbrauch.mp", tag: "bann", art: "prozent", betrag: -5 }],
  },
  bann_geselle: { ...BANN, text: "skill.bann_geselle", tier: 2, jeStufe: [{ ziel: "zustandskraft", tag: "bann", art: "prozent", betrag: 10 }] },
  bann_meister: {
    ...BANN, text: "skill.bann_meister", tier: 3,
    voraussetzungen: [{ skill: "magie_allgemein_geselle", stufe: 3 }],
    jeStufe: [{ ziel: "zustandsdauer_wirken", tag: "bann", art: "prozent", betrag: 20 }],
  },
  bann_goettlich: { ...BANN, text: "skill.bann_goettlich", tier: 4, jeStufe: [{ ziel: "zustandssprung", tag: "bann", art: "plus", betrag: 20 }] },
  segen_und_fluch_lehrling: {
    ...SEGEN_UND_FLUCH, text: "skill.segen_und_fluch_lehrling", tier: 1,
    voraussetzungen: [{ skill: "magie_allgemein_lehrling", stufe: 3 }],
    jeStufe: jeSegenUndFluch({ ziel: "verbrauch.mp", art: "prozent", betrag: -5 }),
  },
  segen_und_fluch_geselle: { ...SEGEN_UND_FLUCH, text: "skill.segen_und_fluch_geselle", tier: 2, jeStufe: jeSegenUndFluch({ ziel: "zustandskraft", art: "prozent", betrag: 10 }) },
  segen_und_fluch_meister: {
    ...SEGEN_UND_FLUCH, text: "skill.segen_und_fluch_meister", tier: 3,
    voraussetzungen: [{ skill: "magie_allgemein_geselle", stufe: 3 }],
    jeStufe: jeSegenUndFluch({ ziel: "zustandsdauer_wirken", art: "prozent", betrag: 20 }),
  },
  segen_und_fluch_goettlich: { ...SEGEN_UND_FLUCH, text: "skill.segen_und_fluch_goettlich", tier: 4, jeStufe: jeSegenUndFluch({ ziel: "zusatzziele", art: "plus", betrag: 1 }) },
  beschwoerung_lehrling: {
    ...BESCHWOERUNG, text: "skill.beschwoerung_lehrling", tier: 1,
    voraussetzungen: [{ skill: "magie_allgemein_lehrling", stufe: 3 }],
    jeStufe: [{ ziel: "verbrauch.mp", tag: "beschwoerung", art: "prozent", betrag: -5 }],
  },
  beschwoerung_geselle: { ...BESCHWOERUNG, text: "skill.beschwoerung_geselle", tier: 2, jeStufe: [{ ziel: "zustandskraft", tag: "beschwoerung", art: "prozent", betrag: 10 }] },
  beschwoerung_meister: {
    ...BESCHWOERUNG, text: "skill.beschwoerung_meister", tier: 3,
    voraussetzungen: [{ skill: "magie_allgemein_geselle", stufe: 3 }],
    jeStufe: [{ ziel: "zustandsdauer_wirken", tag: "beschwoerung", art: "prozent", betrag: 20 }],
  },
  beschwoerung_goettlich: {
    ...BESCHWOERUNG, text: "skill.beschwoerung_goettlich", tier: 4,
    jeStufe: [{ ziel: "abschiedsschlag", art: "plus", betrag: 50 }],
    abStufe: {
      1: { modifikatoren: [{ ziel: "abschiedsschlag", art: "plus", betrag: 50 }] },
      5: { modifikatoren: [{ ziel: "abschiedskrit", art: "plus", betrag: 1 }] },
    },
  },
  hellsicht_lehrling: {
    ...HELLSICHT, text: "skill.hellsicht_lehrling", tier: 1,
    voraussetzungen: [{ skill: "magie_allgemein_lehrling", stufe: 3 }],
    jeStufe: [{ ziel: "verbrauch.mp", tag: "hellsicht", art: "prozent", betrag: -5 }],
  },
  hellsicht_geselle: { ...HELLSICHT, text: "skill.hellsicht_geselle", tier: 2, jeStufe: [{ ziel: "zustandskraft", tag: "hellsicht", art: "prozent", betrag: 10 }] },
  hellsicht_meister: {
    ...HELLSICHT, text: "skill.hellsicht_meister", tier: 3,
    voraussetzungen: [{ skill: "magie_allgemein_geselle", stufe: 3 }],
    jeStufe: [{ ziel: "zustandsdauer_wirken", tag: "hellsicht", art: "prozent", betrag: 20 }],
  },
  hellsicht_goettlich: { ...HELLSICHT, text: "skill.hellsicht_goettlich", tier: 4, techniken: ["fremde_augen"], jeStufe: [{ ziel: "fremdeAugen", art: "plus", betrag: 1 }] },
  magieabwehr_lehrling: { ...MAGIEABWEHR, text: "skill.magieabwehr_lehrling", tier: 1, jeStufe: MAGIEABWEHR_JE_TIER[0] },
  magieabwehr_geselle: { ...MAGIEABWEHR, text: "skill.magieabwehr_geselle", tier: 2, jeStufe: MAGIEABWEHR_JE_TIER[1] },
  magieabwehr_meister: { ...MAGIEABWEHR, text: "skill.magieabwehr_meister", tier: 3, jeStufe: MAGIEABWEHR_JE_TIER[2] },
  magieabwehr_goettlich: { ...MAGIEABWEHR, text: "skill.magieabwehr_goettlich", tier: 4, jeStufe: MAGIEABWEHR_JE_TIER[3] },
};
