# Battle Ninkasi - Bedienung

Stand: 2026-11-27

Zuständig für: `src/eingabe/aktionskatalog.js`, `src/eingabe/befehlszeile.js`, `src/eingabe/belegung.js`, `src/eingabe/belegunganpassen.js`, `src/eingabe/charakter.js`, `src/eingabe/brauen.js`, `src/eingabe/anruehren.js`, `src/eingabe/rezeptbuch.js`, `src/eingabe/eingabe.js`, `src/eingabe/einstellungen.js`, `src/eingabe/einstellungsfenster.js`, `src/eingabe/einstellungskatalog.js`, `src/eingabe/erkunden.js`, `src/eingabe/arenakampf.js`, `src/eingabe/erstellung.js`, `src/eingabe/esckette.js`, `src/eingabe/faehigkeiten.js`, `src/eingabe/fenster.js`, `src/eingabe/fernangriff.js`, `src/eingabe/hilfe.js`, `src/eingabe/inventar.js`, `src/eingabe/karte.js`, `src/eingabe/laufen.js`, `src/eingabe/maus.js`, `src/eingabe/menue.js`, `src/eingabe/rasten.js`, `src/eingabe/reise.js`, `src/eingabe/schnellleiste.js`, `src/eingabe/texteingabe.js`, `src/eingabe/verlauf.js`, `src/eingabe/zielmodus.js`, `src/anzeige/fenster.js`, `src/anzeige/charakterfenster.js`, `src/anzeige/braufenster.js`, `src/anzeige/spinnennetz.js`, `src/anzeige/systemfenster.js`, `src/anzeige/einstellungsanzeige.js`, `src/systeme/vorschau.js`, `src/systeme/untersuchen.js`

Mitprüfen bei Änderungen: [Anzeige.md](Anzeige.md), [Oberflaeche.md](Oberflaeche.md), [Titelbildschirm.md](Titelbildschirm.md), [Charakter.md](Charakter.md), [Gegenstaende.md](Gegenstaende.md), [Animationen.md](Animationen.md), [Welt.md](Welt.md), [Architektur.md](Architektur.md), [Brauen.md](Brauen.md), [Sude.md](Sude.md)

## Zweck

Technik der Eingabe: wie Tasten und Maus über Aktionskatalog und Belegung zu Befehlen werden, die Abläufe (Reise, Laufen, Rasten, Erkunden), der Fensterstapel mit allen Fensterarten, Schnellleiste, Zielmodus, Untersuchen und Einstellungen. Das Schema der Oberfläche (was wo liegt, warum) steht in [Oberflaeche.md](Oberflaeche.md). Grundsatz: alles hier ist reine Tasten- und Mauslogik ohne DOM, damit es testbar ist; die Logik bekommt nur gewöhnliche Befehle. Jeder Abschnitt nennt, soweit vorhanden, Daten, Schnittstellen und Regeln.

## Eingabe

Daten:

+ Aktionskatalog (`AKTIONEN` in `src/eingabe/aktionskatalog.js`): jede Aktion der Oberfläche einmal, `id: { text, gruppe, befehl?, knopf?, platz?, leiste?, ohneTaste? }`
  + `gruppe` aus `GRUPPEN` (bewegen, handeln, schnellleiste, ablaeufe, fenster, anzeige; Reihenfolge der Hilfe)
  + `befehl`: Vorlage des Befehls an die Logik (Bewegen, Warten, Treppe, Aufheben, Trinken, Fortsetzen, Nachladen); Aktionen ohne `befehl` wertet `src/main.js` aus (Fenster, Abläufe, Laufen, Schnellleiste, Zoom, Esc-Kette, Neustart)
  + `knopf`: Wort auf dem Knopf der Bedienzeile (`KNOEPFE`: inventar, faehigkeiten, charakter, karte, rasten, erkunden, hilfe, abbrechen)
  + `platz`: Stelle in der Schnellleiste (`schnellplatz_1` bis `schnellplatz_10`, `PLAETZE_DER_LEISTE` = 10); `leiste`: die Leiste, auf die umgeschaltet wird (`leiste_1` bis `leiste_5`)
  + `ohneTaste`: in der Vorgabe ohne Taste (bisher `einstellungen`), erreichbar über Spielmenü und Befehlszeile, belegbar im Einstellungsfenster
+ Belegung (Vorgabe in `src/eingabe/belegung.js`): `tasten` (physische Taste nach `KeyboardEvent.code` zu Aktion, in der Hilfe genannt), `weitereTasten` (wirken gleich, ohne Nennung, z.B. die US-Lage von + und -), `zeichen` (nach `KeyboardEvent.key`, für Zeichen ohne feste Lage wie `?`, `.`, `<`, `>`), `umschaltBewegen` (Aktion für Umschalt plus Bewegungstaste, `laufen`), `umschaltTasten` (physische Tasten mit Umschalt, Umschalt+1 bis 5 wechselt die Leiste), dazu Maustasten (links handeln, rechts untersuchen) und Mausrad (Zoom)
+ Eigene Belegung (`src/eingabe/belegunganpassen.js`): Abweichungen `{ tasten: { code: aktion | null }, zeichen: { zeichen: aktion | null } }` über der Vorgabe, gespeichert unter `battle-ninkasi.belegung`

Schnittstellen:

+ `uebersetzen(tastenereignis, belegung, spiel)` (`src/eingabe/eingabe.js`) gibt `{ aktion, befehl? }` bzw. beim Laufen `{ aktion, richtung }`; `angriffInRichtung(ergebnis)` macht nach dem Vorsatz `angreifen` aus dem Ergebnis der nächsten Taste einen Angriff (`bewegen` mit `angreifen: true`) oder null; `aktionsergebnis(aktion, spiel)` macht dasselbe für eine Aktion ohne Taste (Befehlszeile)
+ `aktionDerTaste`, `platzDerTaste`, `befehlDerAktion`, `tastenDerAktion` (`src/eingabe/aktionskatalog.js`); auch der Zielmodus liest die Bewegungstasten über den Katalog
+ `abweichungenAnwenden` baut beim Start und nach jeder Änderung die wirksame Belegung; `tasteSetzen` (meldet die verdrängte Aktion), `tasteEntfernen`, `aktionAufVorgabe`, `konfliktVon`, `tasteGesperrt`, `aenderbareTasten`, `abweichungenGueltig`
+ Befehlszeile (`:`, `src/eingabe/befehlszeile.js`, Fensterart `befehlszeile`): Register der Quellen `befehlsquelleAnmelden(name, (kontext) => [{ schluessel, text, ziel }])`, bisher `aktionen` (ohne Laufen), `einstellungen` und `allmacht` (nur im allmächtigen Lauf: "Erzeugen: <Name>" für jedes Wesen und jeden Gegenstand aus `erzeugbareTypen`, "Nach Tiefe <n>" für jede Tiefe des Plans, siehe [Architektur.md](Architektur.md), Spielarten); `ziel` ist `{ aktion }`, `{ einstellung }` oder `{ befehl }`; `befehlstreffer` liefert höchstens `HOECHSTE_TREFFER` = 10
+ Texteingabe in Fenstern (`texteingabeTaste` in `src/eingabe/texteingabe.js`, höchstens 60 Zeichen): druckbare Zeichen hängen an, die Rücktaste löscht; `suchform` für Suchen ohne Rücksicht auf Groß- und Kleinschreibung, Umlaute als ae, oe, ue
+ Esc-Kette (`escSchritt({ zielModus, fensterStapel, laufenderAblauf })` in `src/eingabe/esckette.js`)

Regeln:

+ Vorgabe für die Bewegung nach den vi-Tasten der Roguelikes, nach der Lage der Taste: h j k l für links, unten, oben, rechts, y u b n für die Diagonalen (auf der deutschen Tastatur liegt y auf der Aufschrift Z, Code `KeyY`), `.` wartet; Ziffernblock (5 wartet) und Pfeiltasten bleiben belegt; Umschalt plus Richtung läuft
+ Weitere Tasten: g hebt auf, t trinkt (das erste Getränk im Gepäck), Leertaste setzt eine unterbrochene lange Aktion fort (`fortsetzen`), r rastet bis voll, o erkundet automatisch, a kämpft in der Arena automatisch, i öffnet das Inventarfenster (siehe [Gegenstaende.md](Gegenstaende.md), Inventar), f das Fähigkeitenfenster, c Charakter und Skills, Tab den Verlauf, ? die Hilfe, x untersucht, `<` oder `>` nimmt die Treppe, `:` öffnet die Befehlszeile, 1 bis 0 die Plätze der Schnellleiste, Umschalt+1 bis 5 wechselt die Leiste (auch bei offenem Fenster), d lässt fallen und w wirft (beide über das Inventar), s ist der Fernangriff (siehe Zielmodus), e lädt die angelegte Fernwaffe nach (Befehl `nachladen`), p öffnet am Kessel das Braufenster, m öffnet die Übersichtskarte, + und - zoomen, Esc die Esc-Kette; die Hilfe nennt Buchstaben klein, wie sie ohne Umschalt getippt werden
+ Vorsatz angreifen (Taste v): die nächste Taste gibt die Richtung, der Schritt greift jedes Wesen dort an, auch Neutrale und Verbündete (siehe [Wesen.md](Wesen.md), Bewegung); jede andere Taste bricht ab (Hinweis im Log); ohne Vorsatz tauscht Ninkasi mit Neutralen den Platz
+ `aktionDerTaste` sucht in dieser Reihenfolge: Umschalt-Tasten (gehen allem vor), Zeichen (gehen den physischen Tasten vor), Tasten, weitere Tasten
+ Buchstaben in den Fenstern gelten nach dem Zeichen der Taste (`KeyboardEvent.key`, `buchstabeDerTaste` in `src/eingabe/inventar.js`), so passen sie zu jeder Tastaturbelegung; die Belegung selbst nennt physische Tasten (`KeyboardEvent.code`)
+ Offene Fenster und der Zielmodus bekommen jede Taste, bevor die Belegung greift; während ein Fenster Text oder eine Taste aufnimmt, fängt `src/main.js` weder `?` noch Umschalt+Ziffer ab
+ Esc als Kette: erst den Zielmodus abbrechen, dann das oberste Fenster schließen (das Fenster entscheidet selbst, z.B. erst zurück zur Liste), dann einen Ablauf abbrechen, sonst das Spielmenü öffnen
+ Eigene Belegung: gespeicherte Abweichungen auf Aktionen, die der Katalog nicht mehr kennt (umbenannt oder entfernt), fallen beim Lesen weg (`abweichungenGueltig`; siehe [Architektur.md](Architektur.md), Speichern)
+ Eigene Belegung: neu belegt wird immer die physische Taste; hat ihr Zeichen schon eine Aktion (z.B. `.`), verliert das Zeichen sie (Zeichen gehen sonst vor); gespeichert werden nur Abweichungen; nicht belegbar sind Esc, Enter, Tab, `?`, die Funktionstasten und Umschalt, Strg, Alt allein; Umschalt+Richtung und Umschalt+1 bis 5 sind fest
+ Es gibt eine einzige Belegung: für eine Tastatur mit Ziffernblock, aber ohne ihn spielbar (vi-Tasten); Ziffernblock und Pfeile liegen zusätzlich auf der Bewegung; Belegungssätze gibt es nicht
+ Befehlszeile: Treffer am Anfang des Texts zuerst, dann am Wortanfang oder am Anfang der ID, dann als Teilwort in Text oder ID, bei gleichem Rang alphabetisch; Tab übernimmt, Pfeile wählen, Enter führt aus (eine Aktion wie ihre Taste, eine Einstellung öffnet das Einstellungsfenster an diesem Eintrag, ein Befehl geht durch die Eingangstür); später können sich Bierrezepte, Lore-Texte oder Bücher als Quelle anmelden; Zusatzangaben wie `:zoom 32` folgen später
+ Einstellungen haben Vorgaben in `src/eingabe/einstellungen.js`; der Browser speichert nur Abweichungen davon (siehe Einstellungen)

## Maus, Reise, Laufen, Rasten und Erkunden

Daten:

+ Klickregeln (`KLICKREGELN` in `src/eingabe/maus.js`), geordnet, die erste passende greift: `aufheben` (eigenes Feld mit Gegenstand), `angreifen` (angrenzender sichtbarer Feind), `brauen` (Kessel daneben oder darunter, als Gelände oder Gegenstand am Boden, Ergebnis `{ aktion: "brauen" }` wie die Taste p), `reisen` (sonst); weitere Regeln (Händler) kommen in die Liste
+ Ablauf: Zustand in `src/main.js`, je Art ein Kern ohne Timer und DOM: Reise (`src/eingabe/reise.js`), Laufen (`src/eingabe/laufen.js`, mit `bemerkt`), Rasten (`src/eingabe/rasten.js`), Erkunden (`src/eingabe/erkunden.js`), automatischer Kampf in der Arena (`src/eingabe/arenakampf.js`)
+ Einstellungen dazu: `reisePause` (Takt), `reiseTrotzFeinden`, `reiseHalt` (Vorgabe `gegner_in_sicht`, `schaden`, `gegenstand`), `rastenBis` (Vorgabe LP und MP), `rastenTrotzFeinden`, `rastenHalt` (`gegner_in_sicht`, `schaden`), `rastenHoechstens` (1000)

Schnittstellen:

+ `klickDeuten(spiel, feld, regeln)`; je Ablauf ein Beginn und ein Schritt: `reiseBeginnen`/`naechsterReiseschritt`, `laufenBeginnen`/`naechsterLaufschritt` (dazu `bemerkenswerteNachbarn`), `rastenBeginnen`/`naechsterRastschritt`, `erkundenBeginnen`/`naechsterErkundungsschritt`, `arenakampfBeginnen`/`naechsterArenaschritt` (dazu `arenataktik`); jeder Schritt liefert einen gewöhnlichen Befehl oder einen Haltegrund
+ `unterwegsPruefen(spiel, ablauf, haltgruende)` in `src/eingabe/reise.js`: die Prüfung nach jedem Schritt, gemeinsam für alle Abläufe (Gefahrenprüfungen aus dem Register `gefahren`, siehe [Welt.md](Welt.md), Gefahrenprüfung)
+ Erkunden nutzt die Breitensuche `naechstesFeldMit` in `src/welt/wege.js`

Regeln:

+ Die Maus erzeugt nur gewöhnliche Befehle; die Logik kennt weder Maus noch Reise, Laufen, Rasten oder Erkunden; Browser und Bot benutzen dieselben Kerne, den Takt gibt im Browser `src/main.js` vor, alle Abläufe gleich
+ Ein Rechtsklick untersucht das Feld wie x (Zielmodus mit `{ zweck: "untersuchen" }`, Cursor auf dem Feld); das Kontextmenü des Browsers bleibt über der Karte zu; das Mausrad zoomt
+ Gereist wird nur über bekannte Felder und nach dem bekannten Gelände (siehe [Welt.md](Welt.md), Sicht und Erinnerung), der Weg wird bei jedem Schritt neu berechnet; beim Darüberfahren zeigt die Anzeige den Weg als Vorschau
+ Reise, Laufen und Erkunden beginnen auch mit Feinden in Sicht und halten nur bei einem neuen Feind (`reiseTrotzFeinden`, Vorgabe an; aus, beginnt mit Feinden in Sicht nichts); neu heißt: im Schritt davor nicht zu sehen, wer aus der Sicht gerät und wieder auftaucht, hält also erneut (Prüfung `gegner_in_sicht`, Vorbild Brogue)
+ Als Feind in Sicht zählt hier jeder, den Ninkasi wahrnimmt, auch nur gespürt (siehe [Welt.md](Welt.md), Gefahrenprüfung)
+ Eine Reise hält bei den Gründen aus `reiseHalt`, außerdem bei Ankunft, fehlendem Weg, versperrtem Feld (ein Wesen, mit dem Ninkasi nicht den Platz tauschen kann; Reise und Erkunden gleich), Tod und jeder Taste oder jedem Klick; jede Taste und jeder Klick bricht jeden Ablauf ab
+ Laufen (Umschalt plus Richtung) geht geradeaus; beginnt nicht vor einem Hindernis (`versperrt`); hält wie die Reise, vor einem Hindernis (`hindernis`) oder Wesen (`versperrt`), vor einer bekannten Falle oder Gefahr (`gefahr_voraus`) und wenn neben Ninkasi eine Tür, eine Treppe oder ein Gegenstand neu in Reichweite kommt (`bemerkenswert`; schon Bemerktes hält nicht noch einmal); das Halten an Abzweigungen in Gängen fehlt noch
+ Rasten wartet, bis die Vorräte aus `rastenBis` voll sind; beginnt auch mit bekannten Feinden in Sicht (`rastenTrotzFeinden`), nicht aber, wenn schon alles voll ist; hält bei `rastenHalt` und nach höchstens `rastenHoechstens` Schritten, falls sich nichts mehr füllt (z.B. MP bei hohem Pegel)
+ Erkunden geht zum nächsten bekannten Feld am Rand des nie Gesehenen, nur über bekannte Felder (ein kartiertes, ungesehenes Gebiet wird also auch erkundet), nächster Rand per Breitensuche, bei jedem Schritt neu gewählt; hält wie die Reise und wenn nichts mehr zu erkunden ist
+ Erkunden meidet bekannte Fallen und Gefahren (Säure, CO2, Feuer) auch bei der Wahl des Ziels; liegt das Unerkundete nur noch hinter ihnen, hält es einmal mit `gefahr_im_weg` und sagt das; wer danach wieder erkundet, nimmt das Risiko in Kauf: `src/main.js` merkt sich den Halt (`gefahrGemeldet`) und gibt dem nächsten Erkunden `trotzGefahr` mit, dann geht es auch über die Gefahr, solange es kein sicheres Ziel gibt
+ Automatischer Kampf (Aktion `autokampf`, Taste a): nur in der Arena (sonst "keine_arena"); jeder Schritt ist der Befehl der Taktik aus der Aufstellung (`optionen.arena.taktik`, siehe [Wesen.md](Wesen.md), KI), handlungsunfähig wartet Ninkasi; hält, wenn der Lauf vorbei ist, und wie jeder Ablauf bei jeder Taste; a beginnt wieder, so lässt sich jederzeit zwischen Hand und Automatik wechseln; im Takt `reisePause`; beginnt die Arena automatisch (siehe [Titelbildschirm.md](Titelbildschirm.md), Arena), läuft er gleich nach dem Start
+ Im Zielmodus setzt die Maus den Cursor, ein Klick bestätigt; der Tooltip zeigt beim Darüberfahren die Kurzfassung des Feldes (siehe Untersuchen)

## Geführte Züge

Handelt Ninkasi nicht selbst, weil ein Zustand ihr eine KI gibt (Filmriss, Furcht, Kontrolle), soll die Spielerin die Züge miterleben statt nur das Ende zu sehen.

+ `src/main.js` setzt `spiel.fuehrungZeigen`; die Logik hält dann vor jedem geführten Zug an (siehe [Architektur.md](Architektur.md), Befehle)
+ Einstellungen: `fuehrungPause` (Vorgabe 300 ms zwischen zwei geführten Zügen, 0 führt alle sofort aus) und `gefuehrteZuegeBestaetigen` (Vorgabe aus: jeder geführte Zug wartet auf eine Taste)
+ Jede Taste ohne offenes Fenster führt den anstehenden Zug sofort aus; Befehle der Spielerin gibt es solange nicht (`nicht_am_zug`); ein offenes Fenster bleibt bedienbar
+ Ein laufender Ablauf (Reise, Rasten, Erkunden) endet still, wenn ein geführter Zug ansteht

## Fenster

Daten:

+ Fensterstapel (`src/eingabe/fenster.js`): `[{ art, zustand }]`, Anzeige-Zustand in `src/main.js`, nicht im Spielzustand
+ Fensterarten (Register der Eingabe, nicht das der Logik): `titel` (unterste Ebene, siehe [Titelbildschirm.md](Titelbildschirm.md)), `laeufe` (Speicherplätze), `arenawahl` und `mitwirkende` (aus dem Titel), `anruehren` (aus dem Inventar), `ende` (nach dem Tod), `einstellungen` (aus Spielmenü, Titel, Befehlszeile), `befehlszeile` (`:`), `inventar` (i, mit `absicht` aus d und w), `faehigkeiten` (f), `brauen` (p oder Klick auf den Kessel, nur neben einem Kessel), `charakter` (c), `verlauf` (Tab), `karte` (m, `src/eingabe/karte.js`), `menue` (Esc ohne anderes Offenes), `bestaetigung`, `hilfe` (?, auch aus jedem Fenster), `erstellung` (vor jedem neuen Lauf)
+ Zustände der Arten: Inventar `{ gewaehlt, absicht }` (`ABSICHTEN`: fallenlassen, werfen), Spielmenü `{ gewaehlt }` (`MENUE_EINTRAEGE`), Bestätigung `{ frage, werte?, aktion }`, Verlauf `{ filter, versatz, suche, sucheAktiv }`, Charakter `{ gewaehlt, eingabe }`, Erstellung `{ eigenschaften, gewaehlt }`, Fähigkeiten `{ gewaehlt }`, Brauen `{ kessel, portionen, mengen, maische, gewuerz, kultur, absicht, abfuellen, schule, liste }`, Anrühren `{ gegenstandId }`, Hilfe `{ thema? }`, Einstellungen siehe dort
+ Fensterinhalt (Anzeige, je Art `(umgebung, zustand) => { titel, kopf?, liste, details?, fuss, breit?, knoepfe?, ohneSchliessen?, hilfewerte?, ebene? }`): `breit: true` auch ohne Einzelheiten breit (Verlauf), `knoepfe: [{ taste, text }]` als Knöpfe in der Fußzeile, `ohneSchliessen` ohne × (Charaktererstellung), `hilfewerte` für die Hilfe zu diesem Fenster, `ebene: true` für eine eigene Ebene statt eines Fensters (bisher der Titel)
+ Klickziele im HTML: `data-taste` (der Tastendruck, für den das Element steht, `tasteAttribut`, `buchstabeAttribut`), `data-ziel` (`zielAttribut`, z.B. `{ stelle }`, `{ zeile, schritt }`, `{ reiter }`), `data-ziehen` (Eintrag zum Ziehen auf die Schnellleiste)
+ Gespeichert: die letzte gültige Verteilung der Charaktererstellung unter `battle-ninkasi.eigenschaften`

Schnittstellen:

+ `fensterartAnmelden(name, { taste, klick? })`, `fensterart`, `oberstesFenster`, `fensterOeffnen`, `fensterTaste(stapel, taste, kontext)`, `fensterKlick(stapel, ziel, kontext)`
+ `taste(zustand, { code, zeichen, umschalt }, kontext)`, `kontext` wie die Umgebung der Anzeige (`spiel`, `daten`, `texte`, `belegung`, `belegungsVorgabe`, `abweichungen`, `einstellungen`, `vorgaben`, `leisten` ...), gibt `{ zustand, oeffnen?, befehl?, auswahl?, grund?, start?, aktion?, leiste?, befehlszeile?, einstellungen?, abweichungen? }` zurück:
  + `zustand: null` schließt das Fenster; `oeffnen` legt ein Fenster auf
  + `befehl` geht an die Logik; `auswahl` leert den Stapel und öffnet den Zielmodus; `grund` nennt das Log
  + `start` beginnt einen Lauf mit Startoptionen; `aktion` führt `fensteraktionAusfuehren` in `src/main.js` aus (ein Name oder `{ art, ... }`, z.B. `neustart`, `zum_titel`, `{ art: "neuesSpiel", stelle }`, Vollbild, Beenden)
  + `einstellungen` und `abweichungen` übernimmt `src/main.js` sofort und speichert sie; `befehlszeile` ist das Ziel eines Treffers; `leiste` ändert die Schnellleiste (`{ belegen: { stelle, platz } }` oder `{ entfernen: platz }`)
+ `klick(zustand, ziel, kontext)` der Fensterart (Inventar, Charakter, Erstellung, Einstellungen, Befehlszeile) für `data-ziel`
+ `listeBedienen` (`src/eingabe/menue.js`) für senkrechte Listen wie Menü, Titel, Läufe und Ende: Pfeile oder j/k rundum, Enter, Buchstabe wählt direkt
+ Anzeige: `fensterHtml` (`src/anzeige/fenster.js`); Inhalte von Charakter und Erstellung in `src/anzeige/charakterfenster.js`, des Braufensters in `src/anzeige/braufenster.js` (das Spinnennetz in `src/anzeige/spinnennetz.js`), von Spielmenü, Bestätigung, Verlauf, Übersichtskarte und Ende in `src/anzeige/systemfenster.js`, von Einstellungen und Befehlszeile in `src/anzeige/einstellungsanzeige.js`
+ Lesefunktionen für das Charakterfenster in `src/systeme/skills.js`: `skillUebersicht`, `epBisStufe` (darauf `epBisHoechststufe`), `lernvorschau` (dieselbe Rechnung wie `epAufSkill`, ändert nichts), `lerntempoProzent` (100 bei 2 x primär + sekundär = `bezugswert`), `ermoeglicht`; für die Erstellung `punkteZuVerteilen`, `restpunkte`, `vorgabeEigenschaften`, `erstellungHilfewerte` in `src/eingabe/erstellung.js`

Regeln:

+ Das oberste Fenster bekommt jede Taste, Fenster kosten keine Spielzeit; gezeigt wird nur das oberste, der Titel nennt den Weg durch den Stapel ("Charakter › Hilfe"); ohne Einzelheiten ist das Fenster schmal (600 statt 1100 px); ein offenes Fenster schluckt Klicks auf die Karte
+ Nach dem Tod öffnen sich nur Fenster, die nichts am Lauf ändern (`FENSTER_NACH_DEM_TOD` in `src/main.js`): Menü, Hilfe, Verlauf, Karte, Einstellungen, Befehlszeile, Bestätigung und Ende
+ Eine eigene Ebene (`ebene: true`) zeichnet `fensterHtml` nicht und lässt sie aus dem Weg durch den Stapel, ihr `fuss` gilt aber für die Hilfe darüber; gezeichnet wird sie von `titelHtml` (`src/anzeige/titel.js`) in `#titel`
+ Maus in Fenstern, Grundsatz "Klick ist Taste": `src/main.js` gibt `data-taste` als gewöhnliche Taste an `fensterTaste`; so gibt es keinen zweiten Weg durch die Logik, und Tastatur und Gamepad können nie weniger als die Maus; `data-ziel` wählt wie die Pfeile, die schon gewählte Zeile wirkt wie Enter
+ Das × in der Titelzeile trägt Esc; ein Rechtsklick im Fenster wirkt wie Esc (im Inventar also erst zurück zur Liste); ein Klick außerhalb des obersten Fensters (Karte, Seitenleiste, Log, Knopf Menü) schließt es, außer Charaktererstellung, Bestätigung und Titel; das Rad blättert im Verlauf, sonst die Listen des Browsers; Darüberfahren hebt hervor, ohne die Auswahl zu ändern
+ Inventar (`src/eingabe/inventar.js`): i öffnet und schließt, d und w öffnen mit Absicht; a bis z wählt den Gegenstand an dieser Stelle des Gepäcks, dann t trinken, l lesen, a anlegen oder ablegen (je nachdem), f fallen lassen (der ganze Stapel), w werfen (weiter im Zielmodus), r anrühren (Trockenbier, siehe Anrühren), eine Ziffer legt die Art auf die Schnellleiste, Entf nimmt sie von allen Leisten, Esc zurück zur Auswahl; lesen, anlegen und ablegen lassen das Fenster offen und den Gegenstand gewählt, trinken, fallen lassen und werfen schließen es; liegt der gewählte Gegenstand nicht mehr im Gepäck (die letzte Rolle ist gelesen), zeigt das Fenster wieder die Auswahl; Angelegtes ist im Gepäck markiert; Enter hat eine Standardhandlung (trinken, wenn trinkbar, lesen, wenn lesbar, anrühren, wenn Trockenbier, sonst anlegen oder ablegen, wenn ausrüstbar); mit Absicht lässt der Buchstabe den Gegenstand gleich fallen bzw. öffnet den Zielmodus zum Werfen, Titel und Fußzeile nennen die Absicht; die Einzelheiten eines gebrauten Getränks zeigen sein Profil als Spinnennetz mit dem Umriss seines Zielgebiets, die Güte, was es der gesteuerten Entität gibt (Mengen je Wert und Zustand nach `wirkungBerechnen` mit ihren Prozenten als Trinkerin, dazu die Zusätze mit ihrer Stärke, ohne Pegel und Effekte, siehe [Sude.md](Sude.md), Wirkung) und die Stufe
+ Braufenster (`src/eingabe/brauen.js`): `braufensterOeffnen(spiel)` gibt den Zustand am Kessel neben oder unter Ninkasi oder den Grund `kein_kessel`, vorbelegt mit `regeln.brauen.verfahren`, der ersten Kultur und so vielen Portionen, wie Kessel und leere Gefäße erlauben (mindestens 1); + und - ändern die Portionen zwischen 1 und dem, was der Kessel hergibt; Tab wechselt die linke Liste zwischen Zutaten und Rezepten (`rezepteImBuch`, gefundene vor Hausrezepten, je mit Portionen und Güte); in den Rezepten wählt a bis z ein Rezept (`rezeptVerteilen`): es setzt Maische, Gewürzgabe, Kultur und Schule, wählt die meisten Portionen bis zu den gewählten, bei denen jede Menge ganz aufgeht (sonst die wenigsten darüber bis zum Kessel), verteilt die Zutaten aus dem Gepäck, so weit sie reichen, und kehrt zu den Zutaten zurück; sonst gibt a bis z ein Stück der Zutat an dieser Stelle in den Kessel (höchstens so viele, wie der Stapel hat), mit Umschalt nimmt sie eines heraus, ein Klick auf die Zeile wirkt wie der Buchstabe; 1 wechselt die Maische, 2 die Gabe des Gewürzes, 3 die Kultur (ohne, spontan, wo die Ebene eine Flora hat, dann die Kulturen Ninkasis), 4 die Absicht des Absuds (Elixier oder Gift), 5 das Abfüllen (`ABFUELLEN` in `src/systeme/brauen.js`: in Gefäße oder als Trockenbier; ein Rezept lässt es, wie es war), 6 die Brauschule (ohne, dann die Schulen Ninkasis; der Befehl trägt `schule` nur, wenn eine gewählt ist, beim Absud nie; siehe [Sude.md](Sude.md), Brauschulen), Rücktaste leert, Enter schließt und gibt `braubefehl(spiel, zustand)` an die Logik, Esc schließt; der Kopf nennt Portionen, den Kessel mit Namen und seine Füllung (Stück im Kessel und höchstens für diese Portionen), Verfahren, Kultur, die Schule (nicht beim Absud) und ob nach Rezept oder frei gebraut wird, die Einzelheiten die Vorschau aus `sudVorbereiten` als Spinnennetz, nach Rezept mit dessen Punkt als gestrichelter Marke, darunter je Achse den Bereich als Zahl, fehlende Gefäße, die Wirkung der Brauerin je Name in Prozent, wo sie nicht 100 ist (`wirkung` aus `sudVorbereiten`, ohne Zielgebiet), die Zusätze mit ihrer Stärke im frischen Sud oder "zu schwach" (`zusaetze` aus `sudVorbereiten`), eine Warnung, wenn sie sich aufheben, und nur "?", solange ein Kraut mit Zusatz unbekannt ist, den Restzucker, die Chancen des Verderbens und des Sauerwerdens und die erreichbaren Zielgebiete, hinter einem mit verfehlten Bedingungen, welche Arten fehlen, und liegt die Mitte in einem solchen Gebiet, den Hinweis wie nach dem Sud (`bedingungHinweis`, siehe [Sude.md](Sude.md), Zielgebiete); kann noch nicht gebraut werden (etwa nur Wasser im Kessel), steht das Spinnennetz trotzdem da, mit den Umrissen der aufgedeckten Zielgebiete, ohne Band und Punkt der Vorschau, darunter der Grund (siehe [Sude.md](Sude.md), Befehl), damit das Fenster mit der ersten Zutat nicht springt; ohne Kultur ist es ein Absud: der Kopf nennt die Absicht, die Einzelheiten statt des Spinnennetzes Balken je Richtung (die führende hervorgehoben, ohne Richtung ein Hinweis), die Mächtigkeit mit Stärke als Balken, die Wirkung des gewählten Pols, fehlende Gefäße und die Chancen der drei Ausgänge, alles nach der Vermutung über unbekannte Kräuter, die in der Liste ein "?" tragen, mit einem Hinweis darauf (siehe [Sude.md](Sude.md), Absud); als Trockenbier nennt der Kopf statt Kultur und Absicht nur das Abfüllen, die Einzelheiten zeigen das Spinnennetz der Würze ohne Umrisse der Zielgebiete, den Bereich je Achse ohne Alkohol und den Hinweis, dass Kultur und Zielgebiet beim Anrühren dazukommen; der Befehl trägt dann `abfuellen: "trocken"` und keine Kultur (siehe [Sude.md](Sude.md), Trockenbier)
+ Rezeptbuch (`src/eingabe/rezeptbuch.js`, Inhalt in `src/anzeige/braufenster.js`): q öffnet überall, auch fern vom Kessel, nur zum Lesen; Zustand `{ gewaehlt }`; links die Rezepte wie im Tab des Braufensters (`rezepteImBuch`, gefundene vor den Hausrezepten), a bis z oder ein Klick wählt, Pfeil hoch und runter ebenso, Esc schließt; rechts das gewählte mit Spinnennetz (Umriss seines Zielgebiets, sein Punkt als Marke), Art, Zielgebiet, Zutaten für seine Portionen, Maische und Gewürz, Kultur und Schule, Güte, ob es schon gelang, die Arten der Bedingungen seines Zielgebiets und bei einem gefundenen der Kniff (Bonus als Prozent, ein Effekt nur als Hinweis); gebraut wird weiter am Kessel
+ Anrühren (`src/eingabe/anruehren.js`, Anzeige in `src/anzeige/braufenster.js`): r oder Enter auf einem Trockenbier im Inventar öffnet die Fensterart `anruehren` darüber mit den Kulturen zur Wahl (`kulturenZumAnruehren`: spontan, wo die Ebene eine Flora hat, dann die Kulturen Ninkasis), je mit der Dauer in Zügen oder dem Grund, warum es nicht geht (`anruehrenVorbereiten`); a bis z oder ein Klick gibt den Befehl `anruehren` und schließt, Esc schließt
+ Spinnennetz (`spinnennetzSvg(achsen, { bereich?, punkt?, marke?, umrisse?, beschriftungen?, titel? })` in `src/anzeige/spinnennetz.js`, ein SVG als Text): je Achse eine Speiche in der Reihenfolge von `regeln.brauen.achsen`, oben beginnend im Uhrzeigersinn, linear bis `hoechstens`, Ringe bei 25, 50, 75 und 100 %; der Bereich der Vorschau als Band, die Mitte oder ein fertiger Sud als Profil mit Punkten, der Punkt eines Rezepts als gestricheltes Profil mit Ringen (`marke`), Zielgebiete als Abschnitte nur auf ihren genannten Achsen (freie Achsen bleiben leer); im Braufenster nur die aufgedeckten Zielgebiete, hervorgehoben das der Mitte, wenn es aufgedeckt ist, sonst das erste erreichbare; höchstens 35rem breit; `role="img"` mit Titel, die Zahlen stehen als Tabelle daneben; `achsenBeschriftungen(achsen, text)` holt die Namen der Achsen
+ Spielmenü: Fortsetzen, Hilfe und Einstellungen (legen sich darüber), Neuer Lauf (fragt über `bestaetigung` nach, abschaltbar mit `neustartNachfragen`; der alte Lauf geht als aufgegeben in die Chronik), Zum Titel (speichert), Beenden (`window.close()`; im Fenster aus `starten.py` erlaubt über `dom.allow_scripts_to_close_windows`, sonst nennt das Log Strg+W); der Fuß nennt Startwert und Version
+ Bestätigung: j, y oder Enter gibt die Aktion zurück, n oder Esc schließt; `werte` füllen die Platzhalter der Frage
+ Fenster nach dem Lauf (`ende`, `endeTaste`, `ENDE_EINTRAEGE`): öffnet sich nach dem Tod von selbst, nennt Tiefe und Züge; Neuer Lauf (derselbe Platz), Zum Titel, Verlauf ansehen; Esc schließt, Enter öffnet es wieder
+ Verlauf: das ganze Log, `VERLAUF_SEITE` = 30 Zeilen je Seite, Filter `VERLAUF_FILTER` (alle, geschehen, kampf, gefahr, fund, lernen, hinweis) per Buchstabe, Pfeile oder j/k, Bild auf und ab, Pos1 und Ende blättern; `/` beginnt die Suche (Tippen filtert nach Text wie die Befehlszeile, Enter beendet die Eingabe, die Suche bleibt stehen), Esc löscht erst die Suche und schließt dann, Tab schließt
+ Charakter und Skills: Kopf mit den sechs Eigenschaften (Grundwert, abweichender wirksamer Wert in Klammern) und den freien EP; Liste aus `skillUebersicht` nach Set und Tier mit Stufe (●●○○○) und "noch N EP"; gesperrte Skills ausgegraut, Skills mit `freischaltung` erst nach der Freischaltung sichtbar; Einzelheiten mit Tier, Stufe, EP bis zur nächsten und zur höchsten Stufe, Lerntempo in Prozent mit den Eigenschaften, Wirkung je Stufe (jetzt), Wirkungen ab Stufe, Voraussetzungen mit ✓ und ✗, ermöglichte Skills, Lernanlässe und Querlernen, dazu die Vorschau des Verteilens
+ Verteilen: Pfeile, Bild auf und ab (26 je Seite) und A bis Z wählen; Enter verteilt bis zur nächsten Stufe, Umschalt+Enter bis Stufe 5, Ziffern tippen eine Zahl, Rücktaste löscht, jeweils höchstens die freien EP; der Befehl ist `lernen` (ohne Spielzeit); Esc löscht erst die Zahl, dann schließt es; gesperrt oder ohne EP gibt es einen Grund statt eines Befehls
+ Charaktererstellung: vor jedem neuen Lauf (Fortsetzen eines Platzes überspringt sie); hinter dem Fenster liegt schon die Karte des Laufs, Enter beginnt ihn mit demselben Startwert und der Verteilung als Startoption, aber nur ohne Restpunkte (sonst Grund `punkte_uebrig`); Pfeile hoch und runter wählen, links und rechts oder - und + ändern, A holt die ausgewogene Vorgabe (`eigenschaften` an Ninkasi in `daten/ninkasi.js`), Esc tut nichts; vorbelegt mit der letzten gültigen Verteilung; die zu verteilenden Punkte rechnet allein `punkteZuVerteilen` (bisher `eigenschaftPunkte`, später mit Makeln und Vorzügen); ohne Erklärtext im Fenster, die Erklärung steht in der Hilfe, deren Text `{start}`, `{punkte}` und `{hoechstens}` aus `erstellungHilfewerte` füllt
+ Hilfe (`src/eingabe/hilfe.js`) in zwei Arten: aus einem Fenster mit `?` geöffnet trägt sie dessen Art als Thema und zeigt nur die Hilfe zum Fenster, den Text `hilfe.thema.<art>` (bisher Charaktererstellung, Charakter und Brauen; sonst die allgemeine Erklärung der Fenster) und die Tasten aus der Fußzeile des Fensters darunter (`umgebung.darunter`); im Spiel ohne Fenster die allgemeine Hilfe mit allen Tasten aus Aktionskatalog und Belegung (`hilfeGruppen`), Tastennamen über `taste.<code>` in der Sprachdatei oder aus dem Code (`tastenname`, Buchstaben klein); Aktionen mit demselben Text stehen in einer Zeile (die zehn Plätze der Schnellleiste)
+ Tests ziehen `data-taste` und `data-ziel` aus dem HTML jedes Fensters und lösen sie aus; der Bot tut dasselbe alle 500 Befehle am echten Spielstand

## Schnellleiste

Daten:

+ Anzeige-Zustand (`src/eingabe/schnellleiste.js`), gespeichert im Teil `oberflaeche` des Speicherstands: `{ leisten: [5 x 10 Plätze], aktiveLeiste, abgelegt }` (`ANZAHL_LEISTEN` = 5)
+ Platz: `{ art: "faehigkeit", faehigkeit, vonHand? }` oder `{ art: "gegenstand", typ, vonHand? }`; `platzSchluessel` macht daraus den Schlüssel für `abgelegt` und `stellenVon`

Schnittstellen:

+ `neueLeisten`, `leistenGueltig`, `aktivePlaetze`
+ `leistenNachfuehren(spiel, leisten)` nach jedem angenommenen Befehl
+ Umbelegen: `platzBelegen` (zieht von einem anderen Platz um, gilt als von Hand), `plaetzeTauschen`, `platzLeeren` und `ohneSchluessel` (merken den Schlüssel als abgelegt), `leisteWechseln`
+ `platzZustand(spiel, platz)`: bei Gegenständen die Anzahl aller Stücke der Art, bei Fähigkeiten die verbleibende Abklingzeit in Zeiteinheiten (`zeitBisBereit`), dazu ein Grund aus `faehigkeitPruefen`, der nicht am Ziel liegt
+ `platzAusloesen(spiel, leisten, stelle)`: ein trinkbarer Gegenstand wird sofort zum Befehl `trinken` mit dem ersten Stück der Art (`erstesStueck`), ein lesbarer zu `lesen`, ein anderer zur Auswahl zum Werfen, eine Fähigkeit zur Auswahl für den Zielmodus mit `platz`; ein leerer Platz tut nichts
+ `stellenVon(leisten, schluessel)` sagt, wo ein Eintrag liegt; Inventar und Fähigkeitenfenster zeigen es in den Einzelheiten

Regeln:

+ Gegenstände liegen nach ihrer Art auf dem Platz: ist ein Stapel aufgebraucht, bleibt der Platz grau mit Anzahl 0 (Grund `nichts_mehr_davon`) und füllt sich wieder, sobald Ninkasi ein Stück derselben Art trägt; aufgebraucht zeigt er den Namen aus den Daten, eine unbekannte Art ihr Etikett
+ Nachführen: neue Fähigkeiten (`faehigkeitenVon`, also auch gewährte; fällt die Quelle weg, bleibt der Platz grau mit dem Grund `nicht_gelernt`) und neue Getränkearten in der Reihenfolge des Gepäcks rücken auf den ersten freien Platz der Leiste 1, dann der Leisten 2 bis 5; was heruntergenommen wurde (`abgelegt`), kommt nicht von selbst wieder; von Hand belegte Plätze bleiben; Wurfwaffen und Lesbares kommen nur von Hand dazu
+ Im Inventar und im Fähigkeitenfenster legt eine Ziffer das Gewählte auf diesen Platz der aktiven Leiste, Entf nimmt es von allen Leisten (Fensterergebnis `leiste`); mit der Maus tauscht ein Platz auf einen anderen gezogen, ein Eintrag aus diesen Fenstern (`data-ziehen`) belegt, ein Platz aus der Leiste gezogen wird leer
+ Ein Grund, der nicht am Ziel liegt, macht den Platz grau, der Tooltip nennt ihn

## Zielmodus

Vorbilder: DCSS (Cursor mit Tab zum nächsten Ziel, Vorschau getrennt von der Wirkung), Brogue (Bahn und Fläche vor dem Wurf sichtbar), Into the Breach (die Vorschau sagt, was passiert).

Daten:

+ Auswahl: `{ zweck: "werfen", gegenstandId }`, `{ zweck: "schiessen", waffeId }`, `{ zweck: "faehigkeit", faehigkeit }` oder `{ zweck: "untersuchen" }`
+ Zustand nur in der Anzeige (`src/eingabe/zielmodus.js`): `{ auswahl, zielart, cursor, platz? }`; `letztesZielId` in `src/main.js`, gesetzt bei jedem angenommenen Befehl mit Ziel; `letzteWurfwaffe` (Typ) in `src/main.js`, gesetzt bei jedem angenommenen Wurf einer Wurfwaffe
+ Feste Tasten: `TASTEN_BESTAETIGEN` (Enter), `TASTE_NAECHSTES_ZIEL` (Tab), `TASTE_ABBRECHEN` (Esc), `TASTE_UNTERSUCHEN` (x)

Schnittstellen:

+ `zielmodusBeginnen(spiel, auswahl, { platz, letztesZielId })` gibt den Modus zurück, bei Fähigkeiten ohne Ziel, mit Zielart `selbst` oder `aufrecht` gleich den Befehl, bei Gründen, die nicht am Ziel liegen (z.B. `abklingend`, `zu_wenig_mp`), den Grund
+ `zielmodusTaste`, `cursorSetzen`, `zielmodusBestaetigen`, `zielmodusVorschau`, `zieleInSicht`, `zielvorgabeVon`, `zielangabeVon`
+ Fernangriff (`src/eingabe/fernangriff.js`, Taste s): `fernangriffAuswahl(spiel, letzteWurfwaffe)` gibt die Auswahl zum Schießen mit der ersten angelegten Fernwaffe, ohne sie zum Werfen eines Stücks der zuletzt geworfenen Wurfwaffe, sonst der ersten Wurfwaffe im Gepäck, sonst den Grund `kein_fernangriff`; `wurfwaffeFuerFernangriff`, `geworfeneWurfwaffe`
+ Fähigkeitenfenster (`src/eingabe/faehigkeiten.js`, Taste f): listet eigene, dann gewährte Fähigkeiten (`faehigkeitenVon`); a bis z wählt und zeigt bei gewährten die Quelle ("Gewährt von"), dazu Verbrauch, ob sie ohne Zeit geht, Abklingzeit und Platz in der Schnellleiste, Enter oder derselbe Buchstabe wirkt, Esc zurück bzw. schließt
+ Vorschau (`src/systeme/vorschau.js`, ändert nichts, würfelt nicht): `zielvorschau(spiel, akteur, auswahl, zielangabe)` gibt `ok`, den Grund (aus der Prüfung des Befehls), die Auflösung aus `zielAufloesen` (Felder, Bahn, siehe [Wirkungen.md](Wirkungen.md), Zielauswahl), die betroffenen Wesen mit ihrer Trefferchance und `streuung` (die Felder, auf die ein zerspringender Wurf streuen kann, sonst leer) zurück; `trefferchanceVorschau`, `nahkampfchanceVorschau`
+ Geschossbahn: `src/anzeige/animation.js` (ohne Timer und DOM), abgespielt für jede Meldung `geschoss`, Takt `geschossPause` aus `src/main.js`

Regeln:

+ Werfen kommt aus dem Inventarfenster (Gegenstand wählen, dann w) oder dem Fernangriff, Schießen aus dem Fernangriff, Fähigkeiten aus dem Fähigkeitenfenster oder der Schnellleiste
+ Fernangriff (s, Vorbild der Köcher in DCSS): mit angelegter Fernwaffe schießt Ninkasi, sonst wirft sie die Wurfwaffe, die sie zuletzt geworfen hat; eine leere Waffe oder fehlende Munition hindert schon den Beginn des Zielmodus, das Log nennt den Grund; nachgeladen wird nur mit e
+ Der Cursor beginnt nach der Zielvorgabe: `zielvorgabe` an der Fähigkeit ("feind", "gefaehrte", "selbst", von der Datenprüfung geprüft), ohne Angabe "gefaehrte" bei den Tags `heilung` oder `nuetzlich` an Fähigkeit oder Wirkung, sonst "feind"; Werfen und Schießen zielen auf Feinde; "feind" ist das nächste nicht verbündete Wesen in Sicht, "gefaehrte" die nächste verletzte Verbündete oder Ninkasi, "selbst" Ninkasi; lebt das zuletzt gewählte Ziel und ist unter den Kandidaten, gewinnt es; ohne Kandidaten steht er auf Ninkasi
+ Die Bewegungstasten der Belegung schieben den Cursor, die Maus setzt ihn, Tab springt reihum zu den Wesen in Sicht (nach Abstand, dann ID), Enter oder Klick bestätigt, aus der Schnellleiste auch dieselbe Ziffer noch einmal (`platz`, Vorbild DCSS), Esc bricht ab; nennt die Vorschau einen Grund, bleibt der Zielmodus offen und das Log nennt ihn
+ Zielangabe aus dem Cursor nach Zielart: `wesen` die ID des Wesens dort (sonst keine), `richtung` das Vorzeichen des Versatzes, sonst das Feld
+ Betroffene wie bei der Wirkung (`wirkungsziele` in `src/systeme/faehigkeiten.js`, beim Wurf mit `wurf.effekt` das erste Wesen der Bahn, ohne Effekt niemand, beim Schuss das erste Wesen der Bahn, mit einem Strahl alle), für Ninkasi nur, was sie sieht; Wurfwaffen und Schüsse zeigen die Chance ihres eigenen Trefferwurfs (beim Schuss mit der Munition, die als nächste fliegt)
+ Trefferchance: beginnt die Wirkung mit `trefferwurf`, die Prozentzahl aus `trefferanteil` mit den Tags der Wirkung und der Effekte, gegen ein ahnungsloses Ziel 100 % als Hinterhalt; ohne Trefferwurf "sicher"; steckt er nur verschachtelt (z.B. in `fuer_jedes_ziel`), bleibt die Chance offen ("?"), dafür bräuchte es eine Simulation auf einer Kopie des Zustands; Blocken ist nicht eingerechnet
+ Anzeige: der Renderer zeigt die Bahn hell, die Fläche bläulich, den Bereich der Streuung rötlich, die Betroffenen gelb umrandet und den Cursor grün (ginge) oder rot (Grund dagegen); die Seitenleiste nennt oben unter "Zielen", womit gezielt wird (Werfen oder Schießen mit der Waffe), den Grund und die Betroffenen mit Chance; Wirkungen innerhalb eines Effekts (z.B. der Brandkreis der Brandflasche) zeigt die Vorschau nicht
+ Geschossbahn: mit den Feldern, die Ninkasi sieht, ein helles Quadrat je Feld im Takt `geschossPause` (30 ms, 0 schaltet ab); mehrere Bahnen nacheinander, jede Taste überspringt sie und wirkt trotzdem; der Zustand ist dann schon weiter, die Animation ist reine Anzeige
+ Der Bot benutzt Ninkasis Fähigkeiten über dieselbe Logik (Tab oder Feld in der Nähe), auch mit Zielen, die abgelehnt werden

## Untersuchen

Vorbilder: DCSS (Beschreibung mit Trefferchance in beide Richtungen), Brogue (Seitenleiste und Beschreibung des Feldes unter dem Zeiger).

Daten:

+ Geländearten haben dafür einen Namen (`text` in `daten/gelaende.js`, die Datenprüfung verlangt ihn)

Schnittstellen (`src/systeme/untersuchen.js`, reine Lesefunktionen):

+ `feldBeschreiben(spiel, feld)`: nichts für ein unbekanntes Feld, für ein bekanntes, das Ninkasi gerade nicht sieht, das Erinnerte (Gelände, Oberfläche ohne Menge, unter `erinnert` Gegenstände und Fallen als Aussehen ohne ID), für ein sichtbares Gelände, Feldschichten mit Menge, Gegenstände, bekannte Fallen und Wesen; Wesen, die Ninkasi nur spürt, zählt `gespuert` ohne ihre Art, auch auf einem unbekannten Feld (dann ist `gelaende` null; `gespuerteWesenAuf`)
+ `wesenBeschreiben`: LP, Zustände mit Restdauer (`zustaendeVon`: `restzeit` in Zeiteinheiten; null bei unbegrenzter Dauer und an anderen Wesen bei Zuständen, die Ninkasi nicht zugefügt hat), Wachzustand, laufende Aktion (`laufendeAktionVon`), Tempo anderer Wesen in Stufen (`tempoVon`: `{ bewegen, angriff }` nach `regeln.tempo`, `stufen` als `[bis, Stufe]` aufsteigend, darüber `darueber`; Texte `tempo.bewegen.<stufe>` und `tempo.angriff.<stufe>`), Trefferchance des ersten Angriffsprofils in beide Richtungen (`nahkampfchanceVorschau`)
+ `kostenVon`: Ninkasis eigene Kosten `{ bewegen, angriff }` mit allen Modifikatoren für die Seitenleiste (`angriff` null ohne Angriffsprofil)
+ `werteAufschluesseln`: Höchstwerte, Genauigkeit des ersten Profils, Kampfwerte, Sichtweite, Sicht im Finstern und Spüren Ninkasis, je mit Grundwert, Wert und jedem Modifikator samt Herkunft (`herkunftVon`: angeboren, Gegenstand, Zustand, Aura); nach der Sichtweite die Sicht auf den Stufen zwischen finster und hell (`sicht.<stufe>`) als fertiger Abstand ohne Modifikatoren
+ Tooltip: `tooltipHtml` in `src/anzeige/oberflaeche.js`, Element `#tooltip` über der Karte (siehe [Anzeige.md](Anzeige.md), Oberfläche)

Regeln:

+ Taste x oder ein Rechtsklick öffnet den Zielmodus mit der Auswahl `{ zweck: "untersuchen" }`: derselbe Cursor (Bewegungstasten, Maus, Tab), keine Vorschau, kein Befehl, keine Spielzeit; Enter und Klick tun nichts, Esc oder x schließt
+ Gegen Ahnungslose zeigt die Trefferchance 100 % als Hinterhalt, Blocken ist nicht eingerechnet
+ Gespürte Wesen nennt Untersuchen nur als "Du spürst etwas Lebendiges." mit ihrer Anzahl
+ Die Aufschlüsselung zeigt nur Werte, die nicht 0 sind oder Modifikatoren haben; Modifikatoren mit Bedingungen an ein Gegenüber zählen dort nicht
+ Der Tooltip zeigt die Kurzfassung des Feldes unter dem Zeiger, beim Untersuchen unter dem Cursor, also auch per Tastatur; rechts neben dem Feld, am rechten Rand links davon; nicht während eines Ablaufs
+ Der Bot untersucht alle zehn Befehle Ninkasis Feld samt Werten, per Tab das nächste Wesen und ein Feld daneben, und zählt, welche Meldungen das Log zeigen, verbergen oder hören würde

## Einstellungen

Daten:

+ Vorgaben (`src/eingabe/einstellungen.js`): `sprache` ("browser", "de", "en"), `layout` ("a", "b", "kompakt"), `oberflaecheGroesse` (15), `logZeilen` (8), `minikarte`, `zoom` (16) mit `zoomstufen` (16, 32, 48, 64), `reisePause` und `geschossPause` (je 30 ms), `fuehrungPause` (300 ms), `gefuehrteZuegeBestaetigen`, `reiseTrotzFeinden`, `reiseHalt`, `rastenBis`, `rastenTrotzFeinden`, `rastenHalt`, `rastenHoechstens`, `sofortAusloesen`, `neustartNachfragen`, `bewegungReduzieren`, `hoherKontrast`, `farbenblind`
+ Gespeichert werden nur Abweichungen, unter `battle-ninkasi.einstellungen`; Einstellungen sind keine Befehle und kommen nicht in den Spielstand
+ Einstellungskatalog (`EINSTELLUNGEN` in `src/eingabe/einstellungskatalog.js`): jede Einstellung einmal mit Reiter (`REITER`: anzeige, spiel, tasten, barrierefreiheit) und Art: `schalter`, `auswahl` (feste Werte), `zahl` (min, max, schritt, einheit), `listenschalter` (ein Eintrag einer Liste, z.B. `gegenstand` in `reiseHalt`), `knopf` (Aktion ohne gespeicherten Wert, z.B. Vollbild)
+ Texte `einstellung.<id>` und `.erklaerung`, Werte einer Auswahl `einstellung.<id>.wert.<wert>`, die Null einer Zahl darf eigenen Text haben (`.null`, z.B. "aus")
+ Zustand des Einstellungsfensters (`src/eingabe/einstellungsfenster.js`, Inhalt `src/anzeige/einstellungsanzeige.js`): `{ reiter, gewaehlt, tastenStelle, aufnahme, konflikt, hinweis }`

Schnittstellen:

+ `einstellungenImReiter`, `einstellungLesen`, `einstellungSetzen` (bringt Zahlen auf Grenzen und Schritt), `einstellungSchritt`, `einstellungVorgabe`
+ `spracheWaehlen(einstellung, browserSprachen)`: die gewählte Sprache aus `SPRACHEN`, bei "browser" die erste der Sprachen des Browsers (`navigator.languages`, nach den ersten zwei Buchstaben), die es gibt, sonst Englisch
+ `einstellungenAnwenden` in `src/main.js`: `data-layout` an `#spiel`, `--log-zeilen` in Layout A, Schriftgröße von `:root`, `data-kontrast` und `data-palette` an `<html>` (überschreiben Farbvariablen in `stil.css`), Minikarte ein oder aus

Regeln:

+ Reiter Anzeige: Layout (A, B, kompakt), Größe der Oberfläche (Schriftgröße von `:root` in px, 12 bis 22, alle Maße in `rem` folgen), Zoom, Logzeilen (Layout A), Minikarte, Vollbild, Sprache (automatisch, Deutsch, English; ein Wechsel lädt die Seite neu, siehe [Texte.md](Texte.md), Sprachdateien); Spiel: Reisetempo (auch für Laufen, Rasten, Erkunden), Geschossbahn (0 aus), Tempo geführter Züge, geführte Züge bestätigen, Reisen und Rasten trotz Feinden, Halt bei Gegenständen, Schnellleiste sofort auslösen, Neustart nachfragen; Barrierefreiheit: Bewegung reduzieren (Geschossbahn, Effekte des Titelbilds), hoher Kontrast, Palette für Farbenblinde (Blau und Orange statt Grün und Rot)
+ Layout kompakt ist A mit 3 Logzeilen, Seitenleiste 20rem und kleineren Knöpfen, nur von Hand einstellbar
+ Sofort auslösen: ein Platz der Schnellleiste mit vorbelegtem, gültigem Ziel wirkt ohne zweiten Tastendruck; sonst bleibt der Zielmodus offen
+ Einstellungsfenster: die Kopfzeile nennt alle Reiter, Tab und Umschalt+Tab wechseln; Buchstabe oder Pfeile wählen, links und rechts oder - und + ändern, Enter schaltet um bzw. löst aus, Entf stellt die Vorgabe her; die Einzelheiten nennen Erklärung und Vorgabe; jede Änderung wirkt sofort und wird gespeichert
+ Reiter Tasten: alle Aktionen in der Reihenfolge der Hilfe außer den festen (Laufen, Leisten) mit ihren Tasten und einem freien Platz dahinter; Pfeile wählen Aktion und Taste, Enter nimmt eine neue Taste auf (ersetzt die gewählte oder kommt hinzu), eine gesperrte Taste nennt das Fenster, eine schon belegte als Konflikt mit der anderen Aktion (Enter verschiebt sie, Esc bricht ab), Entf nimmt die Taste weg, Rücktaste stellt die Aktion auf die Vorgabe, die letzte Zeile alle Tasten; geänderte Aktionen sind markiert
+ Ein Test prüft Reiter, Texte und Vorgaben des Katalogs

## Tests

+ `tests/aktionskatalog.test.js` (Katalog, Belegung, Übersetzen), `tests/fernkampf.test.js` (Fernangriff, Zielmodus und Vorschau beim Schießen, Streuung in der Vorschau), `tests/einstellungen.test.js` (Katalog, eigene Belegung), `tests/fenster.test.js` und `tests/fensterklick.test.js` (Fensterstapel, Fensterarten, Klicks über `data-taste` und `data-ziel`), `tests/arena.test.js` (automatischer Kampf), `tests/oberflaeche.test.js` (Esc-Kette, Menü, Verlauf, dazu Log, Seitenleiste und Minikarte aus [Anzeige.md](Anzeige.md)), `tests/schnellleiste.test.js`, `tests/zielmodus.test.js` (Cursor, Zielvorgabe, Vorschau), `tests/untersuchen.test.js`, `tests/ablaeufe.test.js` (Reise, Laufen, Rasten, Erkunden)
+ Der Bot benutzt Abläufe, Zielmodus, Untersuchen und alle Fenster am echten Spielstand (siehe [Entwicklung.md](Entwicklung.md), Bot und Werkzeuge)

## Verweise

+ Schema der Oberfläche: [Oberflaeche.md](Oberflaeche.md); Titel, Läufe und Chronik: [Titelbildschirm.md](Titelbildschirm.md); Darstellung von Karte, Seitenleiste und Log: [Anzeige.md](Anzeige.md)
+ Offene Reste in [Systemausbau.md](Systemausbau.md), Punkt 12, u.a. Halten an Abzweigungen, Vorschau verschachtelter Wirkungen, Blocken in der angezeigten Chance

Pflege: Dieses Dokument folgt [Dokumentation.md](Dokumentation.md), Pflichten bei jeder Änderung.
