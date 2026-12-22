# Battle Ninkasi - Systemausbau

Stand: 2026-12-22

Mitprüfen bei Änderungen: alle Dokumente, deren Punkte hier umgesetzt werden

Arbeitsliste der offenen Arbeit an Systemen, Werkzeugen und Doku, bevor und während der Inhalt entsteht. Was umgesetzt ist, steht im zuständigen Dokument, wie es dazu kam, in der Git-Historie; wie Punkte entstehen und gestrichen werden, regelt [Dokumentation.md](Dokumentation.md), Lebenslauf einer Aussage. Ideen ohne Entscheidung stehen in [Ausblick.md](Ausblick.md), offene Fragen des Spieldesigns in [Grundlagen.md](Grundlagen.md), Offen, [Charakter.md](Charakter.md), Offen und [Spielverlauf.md](Spielverlauf.md), Offen.

## Arbeitsweise

+ Jeder Punkt wird vor der Umsetzung als Vorschlag ausgearbeitet und freigegeben
+ Status je Punkt: offen oder in Arbeit
+ Konkreter Inhalt (Gegner, Gegenstände, Effekte, Skills, Fähigkeiten, Rituale, Quests, Raumstrukturen) entsteht erst, wenn die Punkte 8, 10, 11, 16, 20 und 23 erledigt sind; bis dahin gibt es nur Probeinhalt zum Ausprobieren der Systeme (siehe [Entwicklung.md](Entwicklung.md), Probeinhalt)

## Reihenfolge

Stand 2026-11-25, vor dem Inhalt in dieser Folge, die Systemlücken nach ihrer Wirkung auf den Inhalt, das Kleine und Breite zuerst:

1. Spieldesign vor dem Inhalt mit der Machtkurve (Punkt 10) und das Brausystem (Punkt 23)
2. Ebenenbau: Ebenenbilder, Übergänge und feste Strukturen (Punkt 16)
3. Anleitungen, Werkzeuge und Grundgerüst (Punkt 11)
4. Danach der Inhalt (Punkt 14)

Daneben, ohne festen Platz: Begleiter (Punkt 25, zuerst im Gespräch), Skills für Anhänger (Punkt 21, Umbaurisiko gering, umgesetzt mit den Begleitern bzw. den Geistern früherer Läufe), kleinere Reste der Systeme mit dem ersten Bedarf (Punkt 8), Oberfläche (Punkt 12), Korpustexte aus dem Gilgamesch-Epos (Punkt 18), Auszeichnung in Texten (Punkt 19, spätestens mit dem Fenster des Glossars); zurückgestellt: Darstellung (Punkt 13), mit ihr der Rest des Klangs (Punkt 24). Erledigt sind Punkt 1 (Probeinhalt auslagern), Punkt 2 (Probedurchstich), Punkt 3 (Licht, Wahrnehmungsarten, Spüren und Duft), Punkt 4 (Ersatzwirkungen), Punkt 5 (gewährte und gelehrte Fähigkeiten), Punkt 6 (Teilung und Wachstum), Punkt 7 (KI: Unterstützung und Umherziehen), Punkt 9 (Englisch, Mehrzahl und Glossar), Punkt 15 (Reste des Effektsystems), Punkt 17 (Bierstile), Punkt 22 (Fernwaffen) und der Entwurf des Skillkatalogs in [Skills.md](Skills.md) (Grundlage von Punkt 20), die Nummern der übrigen bleiben.

Die Proben des Probedurchstichs stehen in `tests/probedurchstich.test.js`; jede Lücke dort ist ein Test mit `todo` und dem Punkt, der sie schließt, mit einem Entwurf der Daten (siehe [Entwicklung.md](Entwicklung.md), Tests und Balancing). Wer einen Punkt umsetzt, nimmt dort das `todo` weg.

## Bekannte Fehler

Derzeit keine.

## 8. Kleinere Reste der Systeme

Status: offen, jeweils mit dem ersten Bedarf

+ Ladungen als Verbrauch einer gewährten Fähigkeit (Zauberstab, Regel in [Grundlagen.md](Grundlagen.md), Spielkern): Entwurf `verbrauch: { ladungen: 1 }`, bezahlt vom zuerst angelegten Gegenstand der Quelle, der noch Ladungen hat; jede gewährte Fähigkeit kennt ihre Quelle (`gegenstandId`, siehe [Wirkungen.md](Wirkungen.md), Fähigkeiten); das Fähigkeitenfenster zeigt die Summe der Ladungen; prüfen, ob die Ladungen als Magazin ohne Nachladen ins Modell der Fernwaffen passen (siehe [Wesen.md](Wesen.md), Fernkampf)
+ Lesen mit Ziel: eine Rolle wirkt eine Fähigkeit einmal, ohne sie zu lehren (Entwurf `lesbar: { faehigkeit }`, Befehl `lesen { gegenstandId, ziel? }` über den Zielmodus); heute wirkt ein lesbarer Gegenstand nur auf die Leserin
+ Haken `zug_beginn` in Betrieb nehmen
+ Licht ein- und ausschalten: ein Zustand an der Quelle (Entwurf `licht.an`) und ein Befehl dafür (Lampe, Laterne, Fackel löschen), mit dem ersten Inhalt, der es braucht (siehe [Welt.md](Welt.md), Licht)
+ Ersatzwirkungen an weiteren Haken "davor" (z.B. `vor_angriff` für ein Ausweichen aus Daten) und eine Barriere als Puffer mit Fassungsvermögen statt ganzer Treffer (Entwurf `fasst`, Vorbild ToME), siehe [Wirkungen.md](Wirkungen.md), Ersatzwirkungen
+ Angefressene Waffen: wie sie schwächer werden, braucht einen Eingriff in die Schadensrechnung (siehe [Gegenstaende.md](Gegenstaende.md), Verschleiß)
+ Sturz in einen Abgrund auf die Ebene darunter (siehe [Wesen.md](Wesen.md), Bewegung)
+ Abzug einer Anforderung nur für den Angriff mit genau dieser Waffe (über Tags der Profile)
+ EP für das Bewältigen von Fallen und Schlössern, mit diesen Systemen
+ Ausdrückliches Suchen nach Fallen (mehrere Züge, doppeltes Entdecken), vielleicht zusammen mit dem Rasten
+ Index im `zwischenspeicher`, welche Entitäten Auslöser für einen Haken tragen (Vorbild "WantEvent" in Caves of Qud), erst wenn mehr als die Beteiligten gefragt werden
+ Nach dem Anspielen prüfen, ob die Sichtlinie Ersatzlinien oder einen symmetrischen Schattenwurf braucht (siehe [Wirkungen.md](Wirkungen.md), Zielauswahl)
+ Verzauberungen und Anstriche: mehrere zugleich an einem Stück, erster Fall der Säureschutz aus einem häufigen Rezept des Absuds als Anstrich für Rüstung (das Bestreichen von Waffen und Munition steht, siehe [Gegenstaende.md](Gegenstaende.md), Bestreichen); Elixiere, die auf der Waffe die Trägerin stärken statt den Getroffenen; Gegner, die bestreichen; Fähigkeiten, die einen fertigen Sud im Gepäck veredeln (ein Effekt oder Prozente in `sud.wirkung`, siehe [Sude.md](Sude.md), Wirkung), brauchen Fähigkeiten mit einem Gegenstand als Ziel; Spieldesign in [Grundlagen.md](Grundlagen.md), Spielkern, und [Brauen.md](Brauen.md), Absud und Bestreichen
+ Verträglichkeit für Gase je Wesen (Ausbaustufe b der Gasgrenze): ein Wert je Gasart (Arbeitsname `gasvertraeglichkeit.<art>`), der die Schwellen der Stufen für das Wesen anhebt, mit Modifikatoren aus Zuständen, Skills und Suden; Ansatzpunkt ist `gasGrenze` in `src/systeme/schichten.js` (Ausbaustufe a, die Grenze aus den Stufen und ihrem `wenn`, steht in [Welt.md](Welt.md), Feldschichten); so ist ein Keller für die eine Art eine Wand, für eine andere ein Versteck, und Ninkasi kann sich Verträglichkeit erarbeiten; mit dem ersten Inhalt, der es braucht
+ Platztausch unter Wesen (Vorbild Brogue: Verbündete tauschen), falls ein wartendes Wesen in einem Engpass einen Jäger dahinter aufhält; heute geht nur die gesteuerte Entität durch Tauschen an Freunden vorbei (siehe [Wesen.md](Wesen.md), Bewegung); erst, wenn das im Spiel auffällt
+ Leiser Lärm für Schritte, damit Lauschen mehr hört als Kämpfe; mit einer Prüfung der Leistung bei vielen Wesen; ändert die Fingerabdrücke in `tests/ebenen.test.js`
+ Aktionen ohne Zeit für die KI (Sprint der Gegner): eine Handlung dafür erst mit dem ersten Gegner, der sprinten soll; die Flucht nur vor Langsameren rechnet bisher ohne Sprint (Entscheidung 2026-11-24, siehe [Wirkungen.md](Wirkungen.md), Fähigkeiten)
+ Ortsbindung des Verteilens (`regeln.lernen.ort`), falls gewünscht
+ Leistung, wenn viele Wesen zugleich jagen (etwa nach Teilungen um Ninkasi): 389 Wesen etwa 12 ms je Befehl gegen das Ziel 2 ms für 300 (siehe [Entwicklung.md](Entwicklung.md), Messwerte); mit dem ersten Inhalt, der so viele Teilende bringt, Zielwahl der Handlungen und Umkreissuche verbessern, dazu einen Zähler je Typ für `anzahl_unter`

## 10. Spieldesign vor dem Inhalt

Status: in Arbeit; jeweils zuerst in [Grundlagen.md](Grundlagen.md), [Charakter.md](Charakter.md) oder [Spielverlauf.md](Spielverlauf.md) entscheiden, mit Recherche bei anderen Spielen; der Rahmen (offene Tiefe in Kapiteln, erstes Kapitel, Epochen, Bosse, was Läufe unterscheidet) steht in [Spielverlauf.md](Spielverlauf.md), Breite und Spezialisierung in [Charakter.md](Charakter.md), Skills

+ Brausystem: das Spieldesign steht in [Brauen.md](Brauen.md), die Umsetzung in Punkt 23; im Spieldesign noch zu klären (dort unter Offen): die Zuordnung der Wirkungen mit dem Inhalt, weitere Familien von Zielgebieten nach den antiken (ägyptisch, mittelalterlich) und ihre Zuordnung zu den Epochen (siehe [Spielverlauf.md](Spielverlauf.md), Epochen und Wertschöpfungskette)
+ Machtkurve: entschieden ist die gleichmäßig wachsende Bedrohung (siehe [Spielverlauf.md](Spielverlauf.md), Kreisläufe), die Zahlen werden mit dem Inhalt erprobt (Punkt 14); Budget je Tiefe für alle Arten von Inhalt als Regelwerte, ein Werkzeug warnt bei Ausreißern (Vorläufer `werkzeuge/normierung.js`, siehe [Wesen.md](Wesen.md), Normierung); braucht Pegel und Brausystem; darin:
  + Ziel der Anfangsbalance am Ende des ersten Kapitels für eine ausgewogene und eine spezialisierte Ninkasi (siehe [Charakter.md](Charakter.md), Skills)
  + die Archetypen mit ihren Kernsets als Prüfsteine für Arena und Simulation (siehe [Skills.md](Skills.md), Archetypen)
  + Fundstücke, die mit der Tiefe wachsen, und einfache Waffen jeder Art, die verlässlich zu bekommen sind
  + Ninkasis Grundausstattung als Bezug: was sie ohne Skills auf der ersten Tiefe kann; entschieden ist Dolch und Wurfwaffen ohne Rüstung (siehe [Charakter.md](Charakter.md), Startwerte), damit ändert sich der Bezug der Normierung von der Faust zum Dolch
  + Befund des räumenden Bots (siehe [Entwicklung.md](Entwicklung.md), Messwerte): die Gegner der ersten Ebene treffen ihr Ziel, die Erkundung bringt mit 1 EP je Feld etwa 3000 statt 700 bis 1000 EP, zusammen reicht es für fast vier statt zwei Lehrlingsskills auf Stufe 5; entschieden: keine EP je Feld, dafür Tiefen-EP und Wissens-EP (siehe [Charakter.md](Charakter.md), EP sammeln und verteilen); die gründlich spielende Ninkasi überlebt die erste Ebene immer und trinkt kaum, das ist gewollt (siehe [Spielverlauf.md](Spielverlauf.md), Erstes Kapitel); offen ist, wie die Härte ab der zweiten Ebene steigt
  + Die Tiefen-EP senken, sobald echter Inhalt mehr Wissen bringt (heute 1000 für Tiefe 2, weil der Probeinhalt nur zwei Wesenarten hat); Wissens-EP für Zutaten und Kulturen mit dem Brausystem (Punkt 23), für besondere Orte mit dem Ebenenbau (Punkt 16)
  + Eine eilige Strategie für den räumenden Bot (zielstrebig zur Treppe) als Untergrenze des EP-Budgets
  + Fernwaffen nachregeln: mit den Probewerten fällt ein Gegner der Stärke 3 auf Abstand 8 fast immer vor der Berührung (siehe [Entwicklung.md](Entwicklung.md), Messwerte); der räumende Bot legt Fernwaffen noch nicht an, die Taktik `fernkampf` hält keinen Abstand (siehe Punkt 11, Arena)
  + Ziele für Skills in der Arena, sobald es Waffenskills und die Arena in EP mit Mustern gibt (Punkt 20)
  + Ökonomie der Vorräte als ein Kreislauf mit Skill- und Brausystem: Rasten und Regeneration, Bier als Heilung, Brauen als Quelle, Skills als Hebel, der Durst gegen endloses Rasten (siehe [Spielverlauf.md](Spielverlauf.md), Kreisläufe); darin Rasten als Weg zu heilen gegen den Zeitdruck, was der Sprint verbraucht (heute nur doppelter Pegelabbau) und der Verbrauch je Ebene mit Ninkasis Anfangstempo als Maßstab
  + EP aus Erkundung gegen EP aus Gegnern, bezogen auf die zu erwartenden Skillstufen je Ebene und die Builds, die daraus folgen (Messwerte in [Entwicklung.md](Entwicklung.md), Messwerte)
  + der Befund der Arena: die Prüfstücke zeigen, dass Ausrüstung mit passenden Werten deutlich wirkt (siehe [Entwicklung.md](Entwicklung.md), Messwerte); offen bleiben die Skills und die Gegner mit Säure, gegen die Rüstung kaum schützt
  + Die Norm der Regeneration (siehe [Wesen.md](Wesen.md), Normierung) und der Gewinn der PP im Kampf mit der Arena prüfen, sobald es Psi-Fähigkeiten gibt
  + Pegel und Regeneration als Balance in Tests, nicht im Design (siehe [Stoffwechsel.md](Stoffwechsel.md), Regeneration): Tempo des Abbaus (in ersten Spielen der Ebenen 1 bis 3 zu schnell; Skills können es heben), Lage der Optima und Form der Verläufe (ob die LP bei sehr hohem Pegel schwinden, ob die MP auf null fallen)
  + Durst und Regeneration als Balance (siehe [Wesen.md](Wesen.md), Durst): Schwellen und Strafen der Stufen mit Ninkasis Verbrauch je Ebene abstimmen, die halbierte Regeneration der LP mit dem räumenden Bot prüfen
  + Zahlen der nachrückenden Gegner (siehe [Welt.md](Welt.md), Nachrückende Gegner) mit dem Inhalt nachregeln; die Probeebenen stellen die Uhr zum Beurteilen scharf (Messwerte in [Entwicklung.md](Entwicklung.md), Messwerte), danach zurück auf die Vorgabe und ohne Hinweis
  + Messlatte für die Normierung: eine Abklingzeit länger als ein Kampf bewertet die Fähigkeit als einmal je Kampf (siehe [Grundlagen.md](Grundlagen.md), Zeit und Tempo)
+ Flüssigkeiten und Gase in einer eigenen Sitzung: tiefes Wasser, Strömung und Schwimmen, Fließen, Verdunsten zu Gas, Schwere des Gases (siehe [Ausblick.md](Ausblick.md), Flüssigkeiten und Gase); entschieden ist, dass Lachen sich nicht mischen (siehe [Brauen.md](Brauen.md), Grundsätze)
+ Die Ebenen des Spieldesigns nach dem Rahmen, im Gespräch zu klären (siehe [Spielverlauf.md](Spielverlauf.md), Offen): Machtkurve, Inhaltsplan grob (Kreisläufe, Spannungen und Ökonomie stehen in [Spielverlauf.md](Spielverlauf.md)); die Unterpunkte dieses Punkts gehören dazu
+ Noch in [Spielverlauf.md](Spielverlauf.md) zu klären (dort unter Offen): welche Systeme tieferen Kapiteln vorbehalten bleiben; welche Figuren in den Hub ziehen, wodurch, und was eine Stufe des Hubs ausmacht; wann der Hopfen kommt (Freischaltung durch den ersten Fund oder hoch im Skillbaum); wie die Erzählung drinnen und draußen und die Reise durch die Zeit begründet; die Rohstoffe Sumers mit Quellen; der Boss des ersten Kapitels (mit dem Inhaltsplan)
+ Inhaltsplan grob für das erste Kapitel: Systeme, die tieferen Kapiteln vorbehalten bleiben, Gegnerfamilien (Mikroorganismen mit eigener Mechanik, offen in [Grundlagen.md](Grundlagen.md), Gegner), der erste Boss, Rolle des Hubs, Rohstoffe Sumers (offen in [Spielverlauf.md](Spielverlauf.md), Offen); im Einzelnen zuletzt

## 11. Anleitungen, Werkzeuge und Grundgerüst

Status: offen

+ Anleitungen zum Anlegen von Inhalten, je Art eine (Gegner, Gegenstand, Effekt, Skill, Fähigkeit, Ritual, Quest, Raumstruktur, Rezept für Bier und Absud mit Ausprobieren in der Testkammer): Datenformat, Einordnung in die Machtkurve, Tile nach der Fibel, Texte in beiden Sprachen, Tests; Form: Claude-Code-Skills unter `.claude/skills/`; Beispiel Gegner: Tiefe und Rolle geben das Budget, daraus Werte, Angriffe, Fähigkeiten und EP, dann Thema, Verhalten, Tile, Texte; braucht die Machtkurve (Punkt 10)
+ Tiles für das Grundgerüst vor dem ersten echten Inhalt: Tür offen und zu, Treppe hinauf und hinab, Feuer, der Braukessel, die Getränke aus dem Brauen und der Essig; danach `TILES_AUSSTEHEND` in `werkzeuge/luecken.js` leeren (siehe [Tileset.md](Tileset.md), Ablauf)
+ Tiles ableiten: für ganz neue Figuren, die zuerst in 128 px gezeichnet werden, einen Entwurf in 64 px ableiten, der dann von Hand nachgearbeitet wird und wie bisher die Vorlage der kleinen Sätze ist; ein vorhandenes Tile in 64 px ersetzt das Werkzeug dabei nie, 128 px wird nicht zur Quelle aller Sätze (siehe [Tileset.md](Tileset.md), Detailsatz)
+ Testkammer: ein Feld zum Erzeugen über den Zielmodus wählen, Wesen und Gegenstände entfernen (siehe [Architektur.md](Architektur.md), Spielarten)
+ Arena: eigene Aufstellungen im Browser (siehe [Titelbildschirm.md](Titelbildschirm.md), Ideen für später), bessere Taktiken (Abstand halten, Engpass suchen, Wurfwaffen im Nahkampf erst auf den Anlauf werfen, damit die Meuchelmörderin Werfen nutzt), Statistiken über erzeugte Dungeons (siehe [Entwicklung.md](Entwicklung.md), Tests und Balancing)
+ Kompendium: Abdeckung der Texte je Eintrag (siehe [Texte.md](Texte.md), Offen); die Bereiche des Brauens als Arten in `ARTEN` (Kulturen, Brauschulen, Zielgebiete, Rezepte, Absudrichtungen, Bierstile, Risikotabellen), verschachtelte wie Zielgebiete und Rezepte mit eigener Darstellung, ohne die Beschreibung im Spiel zu stören
+ Skill für Begriffe des Glossars: legt einen Begriff an allen drei Stellen an (`daten/glossar.js`, beide Sprachdateien), mit Prüfung von Name und Gebiet und dem Test des Glossars; die Texte schreibt die Nutzerin bzw. der Nutzer, der Skill entwirft nur auf Zuruf (siehe [Texte.md](Texte.md), Glossar)
+ Schutz der Ablagen: die gesammelten Kandidaten, darunter eine Prüfsumme des Codes im Spielstand, damit auch eine Codeänderung ohne neue Version alte Stände ungültig macht (siehe [Ausblick.md](Ausblick.md), Schutz der Ablagen)
+ Messung der Leistung mit dem heutigen Stand wiederholen (siehe [Architektur.md](Architektur.md), Leistung)
+ Werkzeug für die Weltzeit je Ebene (Erkunden, Kampf nach Taktik, Rasten bis voll) als Maßstab für den Verbrauch je Ebene, dazu die Bilanz der Vorräte (Getränke, Zutaten, Flaschen gefunden und verbraucht; siehe [Spielverlauf.md](Spielverlauf.md), Ökonomie), aussagekräftig erst mit dem Ebenenbau; ein erster Versuch blieb an Rändern hängen, die Erkunden nicht erreicht (`kein_weg`, siehe Punkt 12), und kam nur in 3 von 20 Läufen auf Tiefe 1 durch (rund 1050 Ticks)

## 12. Oberfläche

Status: offen, ohne festen Platz in der Reihenfolge

+ Im Browser prüfen: Einstellungen, Tastenbelegung, Befehlszeile, Suche im Verlauf, Klicks in allen Fenstern, Titelbildschirm, Skillfenster, Charaktererstellung, Verteilen der EP, Inventarfenster, Gewinn der Kulturen neben dem Wesen oder als Befehl (siehe [Brauen.md](Brauen.md), Offen), Platztausch mit Neutralen und Vorsatz angreifen (v); dazu kleine Nacharbeiten an den Fenstern und die Gestaltung des Titels
+ Laufen hält noch nicht an Abzweigungen in Gängen (wie DCSS)
+ Automatisches Erkunden über eine Dijkstra-Karte (Vorbild Brogue): Ziele mit Gewichten (unentdeckte Felder, erinnerte Gegenstände zum Aufheben), Gefahren und später Kosten je Gelände; heute geht es zum nächsten Rand (Quellen in [Ausblick.md](Ausblick.md), Recherche)
+ Gehörten Lärm nachprüfen, sobald Gegner untereinander kämpfen, Beschworene und Fallen Lärm machen (im Probeinhalt kommt er kaum vor)
+ Reise und Erkunden halten mit `kein_weg`, wenn eine entdeckte Falle den einzigen Weg versperrt; später vielleicht mit Nachfrage
+ Skillfenster umschaltbar für Anfänger, etwa alle Skills oder nur die gerade lernbaren (siehe [Charakter.md](Charakter.md), Skills)
+ Treppe per Maus (Reise zur Treppe und hinüber)
+ Fallenlassen einer Teilmenge (Abfrage der Anzahl)
+ Suche mit / in langen Listen (siehe [Oberflaeche.md](Oberflaeche.md), Fenster), damit das Filtern der Getränke nach Wirkung im Inventar (siehe [Brauen.md](Brauen.md), Inventar)
+ Gefahreneinschätzung beim Untersuchen
+ Blocken in der angezeigten Chance; Vorschau von Wirkungen innerhalb eines Effekts (siehe [Ausblick.md](Ausblick.md), Vorschau durch Simulation)
+ Abklingzeiten ohne Fähigkeit sichtbar machen, etwa im Charakterfenster beim Skill: Letzter Stand (Merker `letzterStandBereitAb`), freier Waffenwechsel (`wechselBereitAb`); heute sieht man nur den Zustand Letzter Stand nach der Rettung
+ Schnellleisten-Komfort (siehe [Bedienung.md](Bedienung.md), Schnellleiste), zuerst als Vorschlag:
  + Einträge entfernen, deren Gegenstand nicht mehr im Gepäck ist oder deren Fähigkeit fehlt: Entf wirkt nur im Inventar und im Fähigkeitenfenster auf das dort Gewählte, einen aufgebrauchten Gegenstand gibt es dort nicht mehr; bleibt nur das Ziehen aus der Leiste, das nirgends im Spiel erklärt wird; zu prüfen, ob es in Firefox überhaupt geht (die Plätze sind `button` mit `draggable`, Verdacht: Firefox beginnt daran kein Ziehen, dann ginge auch das Tauschen nicht)
  + Durchschaubar machen: was von selbst auf die Leiste kommt und was nur von Hand, wie man belegt (im Fähigkeitenfenster die Ziffer, im Inventar Umschalt+Q und dann die Ziffer), tauscht, entfernt und die Leiste wechselt, und dass Heruntergenommenes nicht von selbst wiederkommt
+ Fernwaffen verständlich machen (siehe [Bedienung.md](Bedienung.md), Zielmodus), zuerst als Vorschlag: dass s mit der angelegten Fernwaffe schießt und e nachlädt, steht nur in der Tastenliste der Hilfe; zu klären, wo das Spiel es zeigt (Einzelheiten der Waffe im Inventar, Hinweis beim Anlegen, die Taste in der Seitenleiste neben der Munition, die dort schon steht, eigener Abschnitt in der Hilfe) und ob eine angelegte Fernwaffe auf die Schnellleiste gehört
+ Mindestpegel als Kante an der Schnellleiste; Restzeit des Verderbens im Gepäck ("frisch", "bald sauer")
+ Farbpalette des Spiels festlegen: die Farben der Oberfläche (heute verstreute Variablen in `stil.css`, Farben von Gelände und Schichten in `daten/zeichen.js`, Minikarte, Effekte des Titels in `src/anzeige/titeleffekte.js`) als eine benannte Liste mit Bedeutung, abgestimmt auf die Pixel-Palette (`grafik/palette.js`, [Tileset.md](Tileset.md)) und die Signalfarben, dazu die Palette für Farbenblinde; dokumentiert an einer Stelle in [Anzeige.md](Anzeige.md)
+ Titelbilder als Fortschritt (siehe [Titelbildschirm.md](Titelbildschirm.md), Entscheidungen): die Chronik zählt nur in den Spielarten, die freischalten dürfen, als Liste der zählenden statt `SPIELARTEN_OHNE_ZAEHLER`, damit eine neue Spielart von selbst nichts freischaltet; ein neu freigeschaltetes Bild zuerst zeigen und im Fenster `ende` melden; die Bilder selbst entstehen mit dem Inhalt
+ Ablage: die Zugriffe auf `localStorage` in `src/main.js` hinter eine Schnittstelle (lesen, schreiben, löschen je Schlüssel), damit später Dateien darunter liegen können (siehe [Ausblick.md](Ausblick.md), Spielstände als Dateien); dauerhaften Speicher anfordern (`navigator.storage.persist()`); im Titel Läufe und Chronik als Datei sichern und wieder laden (Wechsel des Browsers, Sicherung von Hand); im Spielmenü "Speichern und zum Titel"
+ Inventar ordnen: Gegenstände im Gepäck hoch und runter schieben, damit das Wichtige auf die 36 Tasten (a bis z, 0 bis 9) kommt; dabei offen, ob das Gepäck doch eine Höchstzahl an Stapeln braucht (heute nur das Gewicht, siehe [Bedienung.md](Bedienung.md), Fenster); dagegen spricht, dass Sude nach Charge, Rezept und Reife in viele Stapel zerfallen
+ Braufenster, Modifikationsschritt: neben jeder Wahl in der Mitte ein kleiner Hinweis, was sie an der Vorschau ändert (etwa „Bittere +12 IBU“), und ein Satz, der den nächsten sinnvollen Schritt nennt (etwa „Zutaten fehlen“, „Kultur wählen“); dafür braucht die Vorschau eine Rechnung je Wahl (siehe [Bedienung.md](Bedienung.md), Fenster)
+ Offenes aus dem Schema in [Oberflaeche.md](Oberflaeche.md) und [Titelbildschirm.md](Titelbildschirm.md), Ideen für später

## 13. Darstellung

Status: begonnen (Posen, Schichten und Varianten in [Tileset.md](Tileset.md)), sonst zurückgestellt, Entwurf in [Animationen.md](Animationen.md) und [Tileset.md](Tileset.md), Bewegte Tiles; reine Anzeige ohne Einfluss auf die Logik

+ Gerüst für Effekte im Bildtakt statt `src/anzeige/animation.js`
+ Kampfanimation: schwebende Zahlen für Schaden, Krit und Heilung, Aufblitzen bei Treffern, Explosion und Schwall aus der Meldung `flaeche`, Geschosse
+ Weitere Varianten und Schmuck für Boden und Wand (siehe [Tileset.md](Tileset.md), Varianten), Vorderseite der Wand
+ Bodenarten als eigene Gelände (Erde, Stein, Holz, Metall) mit Eigenschaften, etwa Geräusch beim Schritt, jede mit eigenen Varianten; zurückgestellt bis zum leisen Lärm für Schritte, weil sie sich ohne Geräusch in der Logik nicht unterscheiden; der Ebenenbau legt sie dann je Ebene (`ebenendaten.gelaende.boden`) und später je Raum, `zerstoerbar.wird` und `verbrenntZu` der Tür verweisen dann auf den Boden der Ebene statt auf `boden`; ändert Fingerabdrücke und Bot
+ Bewegte Tiles
+ Schichten für Waffen in der Hand und Schmuck an Hals und Finger, für Wesen außer Ninkasi und echte Bilder statt der Probeschichten (siehe [Tileset.md](Tileset.md), Schichten)
+ Eigene Folgen der Posen je Aktion (Angriff, Zauber) und nach Lage (im Kampf, ein bestimmter Spruch): die Daten tragen Folgen je Aktionsart schon (siehe [Tileset.md](Tileset.md), Posen), Lage und Spruch brauchen eine Bedingung in `grafik/posen.js` und Bilder
+ Metaeffekte des Pegels und der LP (siehe [Oberflaeche.md](Oberflaeche.md), Klassen der Elemente)
+ Weiches Scrollen der Kamera (siehe [Anzeige.md](Anzeige.md), Kamera)
+ Licht: leuchtende Pixel (Augen, Glut) nach der Abdunklung neu zeichnen, mit einer Maske je Tile; Flackern über den kosmetischen Zufall; dieselbe Abdunklung auch für erinnerte Felder (siehe [Anzeige.md](Anzeige.md), Anzeige und [Tileset.md](Tileset.md))

## 14. Mit dem Inhalt

Status: offen; was der Inhalt abdecken muss, damit keine Mechanik ungenutzt bleibt; jeweils mit dem Spieldesign in den Design-Dokumenten

+ Skillkatalog nach dem Entwurf aus Punkt 20, darin Kennerschaft, Nachtsicht und Fernsicht als Skills, ein Skill gegen den Psi-Rückschlag (Modifikatoren auf Psi-Schaden verstärken auch den Rückschlag, siehe [Wirkungen.md](Wirkungen.md), Fähigkeiten), Kampfwerte aus Skills (Ausweichen aus Gewandtheit, Widerstand gegen Gift aus Trinkfestigkeit), Tragkraft; Makel und Vorzüge in der Charaktererstellung mit ihrem Katalog (siehe [Charakter.md](Charakter.md), Charaktererstellung)
+ Brauen (siehe [Brauen.md](Brauen.md), Zielgebiete): die Familien der Zielgebiete in der Folge antik, mittelalterlich mit Grut, Reinheitsgebot, Craft, die Biere der späten Epochen, dazu Biere außerhalb Europas (Kwass, Chicha, Sake, Hirsebier) und Essig, mit ihren Rezepten; die gefundenen Getränke (Wein, Met, Brand, Kombucha u.a., siehe [Brauen.md](Brauen.md), Getränke); die modernen Stile aus `daten/bierstile.js` mit Hopfen, der Achse der Stammwürze bis 30 °P (die stärksten Stile reichen bis 28 °P) und Spannen auf den Aromaachsen von Hand; die Zustände der Achsen (Röst härtet ab und schützt vor Feuer, Säure schützt vor Gift) über `regeln.brauen.wirkungen`; Posca und Oxymel als Rezepte des Absuds mit Essig
+ Ninkasis eigene Fähigkeiten statt der `testfaehigkeit`
+ Zustände im Inhalt, darunter Benommenheit und Ersticken statt Giftschaden
+ Erster Auslöser im Inhalt (z.B. Säurespritzer des Essigbakteriums beim Tod)
+ Waffen mit Muster (Rundumschlag, Speer), Gegner mit Wurfgegenständen, Flüche und unbekannte Gegenstände (die Biersorten nutzen die Gruppe `biere`), ein Gegenstand mit `fluch_aufheben`
+ Dienste des Hubs, Reparieren, Verwertung der Reste als Material, leere Flaschen werfen und befüllen
+ Verderben weiterer Dinge (Zutaten, Leichen), Leichen als gärende Hinterlassenschaft
+ Mehr Ebenenarten, Themenräume, Hebel mit Wirkung in der Ferne, verschlossene Türen mit Schlüssel (Ideen in [Ausblick.md](Ausblick.md), Themenräume und Rätsel)
+ Abstraktes Nachholen verlassener Ebenen, falls die Machtkurve es verlangt (siehe [Spielverlauf.md](Spielverlauf.md), Spannungen)
+ Ruf bei ganzen Fraktionen: weitere Taten (siehe [Ausblick.md](Ausblick.md), Fraktionen: Ruf und Beistand)

## 16. Ebenenbau

Status: offen, in eigenen Sitzungen; das Spieldesign steht in [Spielverlauf.md](Spielverlauf.md), Ebenenbilder und Übergänge

+ Reihenfolge: zuerst eine eigene Raumbeschreibung (Felder, Zugänge, ein Mittelpunkt sicher auf dem Boden, Art des Raums), hinter der der Digger verpackt wird; heute sind `bau.raeume` Raumobjekte von rot.js, und `tueren`, `treppen`, `gelaende_objekte`, `wand_objekte` lesen `getCenter()` und `getDoors()`, das tragen nur Rechtecke; dann Größe (mit Streuung) und Bauweise in der Vorlage; dann ein Generator, der Räume aus einem gewichteten Katalog von Formen anfügt (Vorbild Brogue), Masken für den Umriss der Ebene und Raster nach BSP; dann feste Strukturen; zuletzt draußen; Generatoren entstehen erst, wenn ein Bild sie braucht; rot.js bringt mit `Cellular` Höhlen und mit den Labyrinthen Gänge mit, beide hinter derselben Raumbeschreibung
+ Ebenenbilder als Daten: Bauweise, Wand- und Bodentiles, Ausstattung, Gegner; Größe im Mittel etwa 3400 Felder (Brogue 79x29 und die Hälfte mehr), je Bild streuend; Regler der Gliederung je Bauweise (Anteil an Schleifen, Länge der Gänge, Sackgassen), gemessen mit dem räumenden Bot je Bild
+ Population nach der Bauweise: Vorlieben der Wesenarten für Arten von Räumen (offene Fläche, Nische, Durchgang), braucht die Raumbeschreibung
+ Lage der Treppen je Vorlage: frei oder an der Stelle der Treppe hinab der Ebene darüber (Vorbild Brogue), z.B. Katakomben unter Ruinen
+ Übergänge über mehrere Level: der Plan des Laufs gibt jeder Tiefe einen Anteil je Bild, die Ebenenschritte lesen ihn; die Merkmale dürfen versetzt überblenden (siehe [Welt.md](Welt.md), Plan des Laufs)
+ Feste Strukturen und Raumstrukturen in den zufälligen Ebenen (siehe [Ausblick.md](Ausblick.md), Feste Strukturen), darunter Fundorte von Kulturen: ein alter Kessel mit Gärrest in der ersten Ebene, alte Flaschen in Schatzkammern (siehe [Brauen.md](Brauen.md), Kulturen)
+ Der erste Abschnitt des ersten Kapitels als Einführung: dort lernt Ninkasi die Sumerische Tradition, ihre erste Brauschule (heute eine Tontafel im Keller des Probeinhalts, siehe [Sude.md](Sude.md), Brauschulen)
+ Ebenen unter freiem Himmel: gegliedert durch Bäume, Mauern und Gebäude statt Räumen und Gängen, ein Rand im Bild, eigene Regel für den Ort nachrückender Gegner (fast alles ist in Sicht); Themenräume und feste Strukturen sperren ihre Felder für das Nachrücken (heute nur Boden außer Sicht, `nachrueckfelder` in `src/systeme/nachruecken.js`), Licht und Sichtweite verändern das Gewicht von Fernkampf und Schleichen
+ Hub zwischen den Kapiteln im Plan des Laufs: der Lauf beginnt im leeren Hub, nach dem Boss führt der Weg in den Hub der nächsten Stufe, Figuren aus den Leveln seit dem letzten Boss ziehen ein (siehe [Spielverlauf.md](Spielverlauf.md), Hub); heute steht der Hub im Probeinhalt als Tiefe 0 vor dem ersten Level
+ Weiche Spielart (siehe [Spielverlauf.md](Spielverlauf.md), Hub): Eintrag in `SPIELARTEN`, bei jedem Betreten des Hubs ein Schnappschuss im Speicherstand (am Haken `ebene_betreten`, also beim Ankommen; ein späteres Betreten ersetzt ihn), nach dem Tod ein Fenster mit Aufgeben (weiter wie mit Permadeath zu `ende`, `laufAbschliessen`) oder Rückkehr (Schnappschuss einsetzen, kein Eintrag in die Chronik), Auswahl im Titel; die Rückkehr übernimmt `oberflaeche.gesehen` aus dem laufenden Stand statt aus dem Schnappschuss, sonst zählt `gesehen.<typ>` doppelt; die Aufzeichnung führt vom Schnappschuss beim Betreten des Hubs weiter, der Zweig von dort bis zum Tod fällt weg

## 18. Korpustexte aus dem Gilgamesch-Epos

Status: in Arbeit; das Epos ist ganz nachgedichtet (siehe [Texte.md](Texte.md), Korpus)

+ `ungnad1911gilgamesch` (gemeinfrei) aus `privat/literatur/` einlesen und an ausgewählten Stellen Varianten (`-b`) mit seiner Lesart gewinnen, in beiden Sprachen
+ Weitere Werke aus dem eBL-Korpus nach Bedarf (umgesetzt: Ištar, Gilgamesch, Dattelpalme und Weinstock, Maqlû, Omen der Schenke; siehe [Texte.md](Texte.md), Korpus)

## 19. Auszeichnung in Texten

Status: offen

+ Eine kleine Auszeichnung nach Markdown in den Sprachdateien: `**fett**`, `*kursiv*`, `\n` als Zeilenumbruch, eine Leerzeile als neuer Absatz; heute sind Texte schlichte Zeichenketten mit Platzhaltern (siehe [Texte.md](Texte.md), Sprachdateien), ein `\n` wird zum Leerzeichen und Sternchen erscheinen wörtlich (so in `glossar.hopfen.erklaerung`)
+ Eine Funktion in `src/anzeige/texte.js` maskiert den Text und setzt danach die Auszeichnung in HTML um; wo kein HTML entsteht (Log, Tooltips), entfernt sie nur die Zeichen
+ Alle Fenster zeigen Texte über diese Funktion; heute maskieren Log, Titel und Systemfenster, während Hilfe und Einstellungen Texte roh als HTML einsetzen (z.B. `src/anzeige/einstellungsanzeige.js`)
+ `tests/sprachen.test.js` prüft, dass jede Auszeichnung geschlossen ist; das Kompendium zeigt die Auszeichnung ebenso

## 20. Umsetzung der Skills

Status: in Arbeit; der Entwurf aller Kategorien steht in [Skills.md](Skills.md), die Umsetzung läuft Set für Set; das Dokument ist der Skillkatalog im Entwurf und gehört zu den Grundfesten des Spieldesigns

+ Umgesetzte Sets im Grundgerüst (Zahlen in [Entwicklung.md](Entwicklung.md), Grundgerüst): Zähigkeit, Letzter Stand, Dauerlauf, Sprint, Tragen, Leichte Rüstung, Schwere Rüstung, Leber, Standfestigkeit, Fernsicht, Nachtsicht, Dämmersicht, Gespür für Wesen, Gespür für Schätze, Gespür für Magie, Fallengespür, Schleichen, Unauffälligkeit, Kennerschaft, Ausweichen, Entrinnen, Reaktion, Abhärtung (Hitze, Ätzendes, Strom, Kälte), Faustkampf, Trunkene Faust, Ringen, Griffe, Nahkampf allgemein, Kurze Klingen, Lange Klingen, Wuchtwaffen, Stangenwaffen, Zweihand, Zwei Waffen, Fernkampf allgemein, Werfen, Spannwaffen, Schildkampf, Präzision, Bestreichen, Waffenwechsel, LP-Regeneration, Kampf-LP-Regeneration, MP-Regeneration, Kampf-MP-Regeneration, Rauschgeist, Abwehr, Kampftrinken, Rauschkraft, Bierbauch, Durststrecke, Willenskraft, Magieabwehr, Fokus, Magie allgemein, Meditation, Selbstbeherrschung, Psi allgemein, Kampfrausch, Abschirmen, Schärfe, Parieren, Fechten, Brauen allgemein, Hygiene, Zerstörung, Alchemie, Bann, Furcht; in [Skills.md](Skills.md) mit **Im Spiel** markiert
+ Zielzahl des Katalogs (siehe [Skills.md](Skills.md), Umfang): mindestens rund 100 Sets mit rund 350 Skills ohne die Sets späterer Epochen, mehr sind willkommen; der Entwurf hat heute rund 120 Sets mit rund 410 Skills, ohne die sieben Sets späterer Epochen rund 113 mit rund 385, dazu die Spezialisierungen je Waffentyp
+ Reihenfolge der Umsetzung, je Schritt eine Version der Reihe 0.100:
  + Set für Set nach [Skills.md](Skills.md) als Grundgerüst in `daten/skills.js`, nicht als Probeinhalt, weil sie das Spiel stark bestimmen; je Set ein Commit und eine Fix-Version, jedes gemessen gegen die Muster
  + die Kernsets der Archetypen (siehe [Skills.md](Skills.md), Archetypen), deren Mechanik steht, sind umgesetzt, mit Bestreichen auch das letzte, das einen kleinen Baustein brauchte; als Nächstes die übrigen Sets, deren Mechanik steht oder einen Modifikator braucht
  + zuletzt die Sets mit eigenem fehlendem System (Gespräch, Handel, Begleiter, Schlösser, Anlagen, Rest des Brausystems, tiefes Wasser) und die späterer Epochen

+ Alle Kategorien entworfen: Körper und Bewegung, Stoffwechsel und Pegel, Wahrnehmung, Kampf, Brauen, Anlagen und Fallen, Soziales, Magie, Psi; offen bleibt die Umsetzung je Kategorie, wie unten aufgeführt
+ Angeborene Grundfähigkeiten: körperliche ohne Vorrat (Faustschlag, Werfen), die Gaben der Göttin ohne Vorrat (Brauen) und höchstens eine je Vorrat; die erste ist der Sprint (im Grundgerüst), die zweite das Zeitblinzeln für die PP; das Meditieren für die MP ist eine Technik des Sets Meditation (siehe [Charakter.md](Charakter.md), Fähigkeiten)
+ Kennerschaft, göttlich (verborgene Stärken wecken, Spieldesign in [Skills.md](Skills.md), Kennerschaft): braucht verborgene Eigenschaften und Affixe an Gegenständen, die erst nach dem Erkennen wirken (siehe [Ausblick.md](Ausblick.md), Erzeugte Gegenstände); dann vierter Tier `kennerschaft_goettlich`, und der Geselle spürt beim Aufheben auch Segen und Affixe, nicht nur den Fluch
+ Lauschen braucht einen Modifikator auf die Reichweite, mit der Lärm Ninkasi erreicht, die Nennung von Art und Anzahl im Log (Lärm eines Zugs gebündelt) und die Art der Wahrnehmung `gehoert` für die Anzeige auf der Karte
+ Kampf: Gattungen späterer Epochen mit `freischaltung` beim ersten Fund (die Gattungen und die Tags der Handhabung stehen, siehe [Wesen.md](Wesen.md), Kampfwerte)
+ Trunkene Faust: Waffen für die Faust (Cestus, Schlagring) ersetzen als angelegte Waffen alle eigenen Profile Ninkasis, mit der Faust also auch den Tritt; mit dem ersten solchen Fund entscheiden, ob der Tritt (ein Bein, keine Hand) bleibt, etwa über einen Tag an eigenen Profilen, die angelegte Waffen nicht ersetzen
+ Verteidigung: Obergrenze des Widerstands als Regelwert (Entwurf `regeln.kampf.widerstandHoechstens` 90 %, gilt für Widerstand aus Modifikatoren, nicht für `immun` in den Daten); der Ausweichschritt als Fähigkeit aus der Welt mit Ausweichen als Voraussetzung, ein Auslöser bei `verfehlt` mit Grund `ausgewichen` und eine Bewegung ohne Zeit; Flächen und Explosionen mit Trefferwurf und `sonst` als Inhalt, gegen die Entrinnen wirkt (heute nur die Prüfexplosion der Arena `entrinnen`)
+ Ringen und Griffe (Spieldesign in [Skills.md](Skills.md), Ringen und Griffe) stehen (Technik `festhalten` über das Skillfeld `techniken`, Losreißen, Loslassen über Abstand und Waffe, eines auf einmal, längeres Halten über `zustandsdauer_gesetzt`, Klammern; Baustein `griff`, Technik `wuergen` mit dem Zustand `gewuergt`, Schulterwurf im Probeinhalt, Zweck `griff` und Taktik `ringen`, Modifikatorziele `hoechststapel`, `zweiterStapel` und `ohnmacht`, Ohnmacht über das Zustandsfeld `beiStapel` und `dauerVon` am Baustein `betaeuben`; siehe [Wirkungen.md](Wirkungen.md), Kontrolle; das Muster `ringerin` der Arena kämpft nach der Taktik `ringen`); offen: der Kopfstoß (Faustkampf) gegen Festgehaltene stärker über `gegenueber_zustand`; die KI anderer Wesen reißt sich noch nicht los; eine Größe der Wesen erst mit dem Inhalt
+ Nahkampf mit Waffen: Tags der Waffentypen für die Spezialisierungen (`dolch`, `braupaddel` usw.); Eigenheiten einzelner Waffen über ihre Daten (Kosten, `linie`, `angrenzend`, `unblockbar`, `ignoriert_ruestung`)
+ Handhabung: Anstürmen als Fähigkeit aus der Welt (Bewegung und Angriff in einer Aktion, mit dem Tag `anstuermen`, den Zweihand, Meister, dann mitstärkt); der Rundumschlag steht heute nur am Prüfzweihänder (`datenproben/faehigkeiten.js`), mit dem Inhalt kommt er an Braupaddel und Zweihänder
+ Schilde: eine Handhabung für Waffe und Schild (heute zählt der Schild wie eine Laterne, die Handhabung ist keine), damit der Buckler zum Fechten passt (siehe [Skills.md](Skills.md), Schildkampf); Schildarten (Buckler, Turmschild, Energieschild) mit dem Inhalt; der Schildschlag steht heute nur am Prüfschild (`datenproben/faehigkeiten.js`)
+ Telepathie als Sinn im Register `sinne`: nimmt durch Wände wahr, nur Wesen mit Geist (nicht Automaten, Kleinstwesen), mit einem Modifikator, über den Abschirmen (Meister) ihn gegen Ninkasi schwächt; erst mit telepathischen Gegnern im Inhalt, bis dahin blendet der Meister nur die Psi-Jägerin
+ Kampftrinken, Entwurf des Gesellen für später: Trinken aus einem angelegten Gefäß (ein Platz oder die Hand als Quelle des Befehls `trinken`) mit einem Aufschlag für das Holen aus dem Gepäck; heute wirkt der Geselle über eine Chance auf ein Getränk ohne Zeit (siehe [Skills.md](Skills.md), Kampftrinken)
+ Abwehr nach Kategorien: innere Schadensarten (Gift, Alkohol, Infektion) bei Stoffwechsel und Pegel, die Infektion als Zustand mit dem Tag `infektion` (den der Meister der Abwehr schon kürzt), äußere (Feuer, Säure, Lauge, Elektrisch, Kälte, später Strahlung) bei Kampf, Verteidigung, Magie und Psi in ihren Kategorien
+ Brauen, alles mit dem Brausystem aus Punkt 23: angeborene Fähigkeit `brauen`; ein Wert der Kräuterkunde aus dem Set Kräuter und Würze für die Vermutung über unbekannte Kräuter; Tags an den Rezepten für die Art der Zutaten, die Kultur und die Schule (Entwurf `getreide`, `frucht`, `honig`, `kraeuter`, `milch`, `tee`, `hopfen`, `bierhefe`, `weinhefe`, `wilde_hefe`, `sumerisch`, `spontan`, `reinheitsgebot`, `hopfenstopfen`); Hausrezepte als Typen, die im Lauf entstehen, mit erzeugtem Namen und ohne `ep`; Stapeln nach Rezept und Gütestufe; Freischaltung von Hopfen, Reinheitsgebot und Hopfenstopfen beim ersten Hopfenfund; Kulturen, die sich durch Gebrauch verbessern, und Skills auf `brauen.vertraegt`; die Sets der Rohstoffe auf Ausbeute, Wirkung und Güte ihrer Zutaten, der göttliche Tier von Getreide auf die Stärke aus unvermälztem Getreide
+ Anlagen und Fallen: Kenntnis der Fallen je Heimatebene statt "Wesen mit KI meiden alle Fallen" (siehe [Welt.md](Welt.md), Gelände): ein Wesen kennt die Fallen der Ebene, auf der es erzeugt wurde, Ninkasis eigene keiner; Entdecken als Wert auch an Gegnern, Reaktion als Kampfwert an Gegnern für ihren Rettungswurf gegen Fallen; Entschärfen als Befehl mit Chance und Auslösen beim Fehlschlag; Fallen als Gegenstände zum Aufstellen (Befehl mit Zeitkosten) und Bergen, gestellte Fallen mit Ninkasi als Urheberin und dem Tag `falle`; Laden einer Falle mit Gebrautem, dessen Effekt die Falle in ihrer Zielart wirkt, mit der Alchemie der Stellerin (heute zählt die Quelle, und das wäre die Falle); Schlösser an Türen und Truhen mit Befehl und EP beim Öffnen, Verschließen; Arten von Anlagen mit Etikett, Überlasten; Reparatur als Befehl mit Werkzeug und Material, ohne EP; Bauen von Barrikaden braucht veränderbares Gelände (siehe [Ausblick.md](Ausblick.md), Veränderbares Gelände)
+ Soziales: Befehl `sprechen` mit Gesprächen als Daten (siehe [Ausblick.md](Ausblick.md), Handel, Währung, Gespräch), Wahlen mit der Bedingung Skillstufe und den Tags der Arten (`ueberreden`, `einschuechtern`, `verfuehren`, `luegen`), über die die Sets wirken; ein Merkmal "versteht" an Wesen für Gespräch und Täuschung; kampflos bewältigt als neuer Abschluss neben dem Tod, der die EP des Wesens frei auszahlt, je Wesen einmal, danach ohne EP (Ergeben, Abzug, Freundschaft, Zähmen, Bekehren); Wettrinken als lange Aktion zweier Wesen mit Pegel und Schwelle; Zähmen und Gezähmte als Begleiter mit dem Tag `begleiter` und dem Tag ihrer Gattung (`hefe`, `bakterie`, `schimmel`, `tier`, `automat`); Obergrenze der Verbündeten als Wert, den Führung hebt; Ausbildung braucht Punkt 21
+ Magie: Tags der Schulen (`zerstoerung` und `bann` stehen an Probezaubern, offen `segen`, `fluch`, `beschworen`, `hellsicht`; `fluch` an Zuständen kürzt die Magieabwehr schon), der Wege (`formel`, `gabe`, ein eigener für die Zauber des Braupaddels) und `ritual` an Fähigkeiten, über die die Sets wirken; das verzauberte Braupaddel als Waffe mit gewährtem Zauber und Ladungen, zwei Skills mit gleichem Namen und eigener Kennung; Schriftrollen schreiben als Befehl, nur nüchtern; Magieabwehr als Widerstand gegen `magie` und gegen Zustände mit dem Tag `magie`
+ Psi: Tags der Disziplinen (`furcht` steht, offen `telepathie`, `gedankenkontrolle`, `ortswechsel`, `psychokinese`, `vorahnung`) an Fähigkeiten, über die die Sets wirken; der Tag `geist` an jedem Zustand geistiger Kontrolle (Beherrschung, Zwietracht), sobald es ihn gibt, damit Willenskraft (Meister) ihn kürzt; Glimmer als Wert mit Folgen (Psi-Jägerinnen, Geister) und ein Modifikator, der sein Wachsen bremst; Psi-Zustände (Schrecken und Grauen stehen, offen Kontrolle und der Nachhall der Qual) für die findbare Nachwirkende Schärfe (siehe [Skills.md](Skills.md), Offen), die `zustandsdauer_bei_krit` mit dem Tag `psi` nutzt; Ekstase (ein findbarer Skill mit `freischaltung`) als passiver Zustand, der ab einem Pegel im Kampf mit Schaden genommen und ausgeteilt wächst, auf dem Gewinn der PP je Treffer (siehe [Wesen.md](Wesen.md), Stoffwechsel)
+ Set Kontrolle (Spieldesign in [Skills.md](Skills.md), Kontrolle), nächstes Set, Plan im Entwurf, Zahlen vor der Umsetzung messen und den Plan zur Freigabe vorlegen:
  + Tag der Disziplin `gedankenkontrolle`, nicht `kontrolle`: den tragen schon alle Zustände mit abnehmender Wirkung, auch Bann und Furcht; die Zustände tragen `kontrolle`, `geist` und `gedankenkontrolle`
  + Tiers: Lehrling `zustandsdauer_wirken` +10 % je Stufe (400 auf 440 bis 600), Geselle `verbrauch.pp` -5 %, Meister Hingabe `zustandskraft` +20 % (Beherrschte und Zerstrittene +20 % Schaden als Grundwert, mit Kraft bis +40 %; bei Liebe die Chance, einen Angriff zu überstehen), göttlich neues Modifikatorziel `vermaechtnis` +20 je Stufe; Voraussetzungen und Kosten wie Furcht
  + Vermächtnis: eigenes System am Haken `nach_tod`, die Täterin steht dort als `urheberId`; nur eine lebende Feindin der Quelle, die den Zustand nicht schon trägt, ohne Grenze der Reichweite; Halbierung über `spruenge` wie beim Bann, volle Dauer; Tod ohne Täterin gibt nichts weiter
  + Probeinhalt: drei Fähigkeiten auf Tontafeln (Beherrschung und Zwietracht über das Zustandsfeld `fraktion` mit `"urheber"` und `"eigene"`, Liebe), je 10 PP, 6 Felder, Trefferwurf 70 gegen `willenskraft`, ohne Lehrling 1 unsicher (`ohne_skill`)
  + Liebe braucht einen kleinen Baustein: eine eigene Fraktion wäre nach der Vorgabe mit den früheren Gefährten verfeindet; Entwurf ein Zustandsfeld für Frieden mit der Urheberin, das `beziehungZwischen` liest, dazu `endetNachAngriff`
  + Zorn geht heute vor jeder Fraktion: ein erzürntes neutrales Wesen bliebe auch beherrscht Ninkasis Feind; er muss ruhen, solange die Kontrolle wirkt
  + EP: volle EP für Wesen, die eine Beherrschte tötet (entschieden; heute keine, weil der Tod ihr und nicht Ninkasi zugerechnet wird), ohne dabei die Täterin zu verlieren, die das Vermächtnis braucht
  + Zu entscheiden: EP für Kontrollierte, die durch Feinde sterben (heute keine)
  + Anzeige: Beherrschte auf der Karte erkennbar, Restdauer in Runden
  + Arena: das Muster `rausch_seherin` nennt `kontrolle` schon vor `furcht` und verdrängt sie damit, also zusätzlich ohne das Set messen; dazu eine Prüfarena `kontrolle` im Gang und auf offenem Feld gegen drei Gegner
+ Zeitblinzeln (Spieldesign in [Skills.md](Skills.md), Psi): Haltepunkte als Kopien des Zustands vor den letzten eigenen Zügen (der Schnappschuss existiert, siehe [Architektur.md](Architektur.md), Speichern); die Umkehr ist selbst ein Befehl, beim Nachspielen entstehen dieselben Haltepunkte von selbst; der Zufallszustand kehrt mit zurück; nach der Umkehr übertragen: Erinnerung der Karte, Kosten und Abklingzeit des Blinzelns, Glimmer; verworfen: EP und Meldungen der verworfenen Zeit, das Log vermerkt die Vorahnung; zu klären: ob Haltepunkte in den Spielstand gehören; Vorkehrung weiter: alles außerhalb des Zustands ableitbar halten (räumlicher Index, Zwischenspeicher) und nichts Laufbezogenes in die Chronik schreiben, bevor der Lauf endet; Umbaurisiko mittel; die Vision des göttlichen Tiers braucht einen Lauf auf einer Kopie des Zustands (siehe [Ausblick.md](Ausblick.md), Vorschau durch Simulation)
+ Neue Sets aus der Analyse des Skillbaums: Schwimmen das tiefe Wasser (siehe [Ausblick.md](Ausblick.md), Flüssigkeiten und Gase); Ausschank ein Getränk an Verbündete reichen und den Tag `ausschank` an ihren Treffern; Taschendiebstahl Gegenstände, die Wesen bei sich tragen, einen Befehl Stehlen und das Unterjubeln
+ Tags aus der Analyse: `klarheit` und `ekstase` an Treffern unter dem Buff der Meditation bzw. in der Raserei; die Spezialisierungen mit `rang` 2 und 4; der Dolch übernimmt Kritfaktor gegen Ahnungslose und `kritchance_wehrlos` (früher Kurze Klingen, göttlich); Wesen ohne Blut tragen mit dem Inhalt `immunGegenZustaende: ["blutung"]`
+ Keystones (Spieldesign in [Skills.md](Skills.md), Keystones): Vorlagen mit Platzhaltern als Daten, ausgewürfelt im Lauf und freigeschaltet durch Fundstücke; die erzeugten Skills liegen im Zustand statt in `daten/skills.js`, Lernen, Datenprüfung, Lesefunktionen des Charakterfensters und die Bibliothek der Geister lesen sie mit; Name aus der Grammatik
+ Erholung (siehe [Skills.md](Skills.md), Offen) kann den Modifikator `nachwirkung` der Meditation (Meister) mitnutzen (siehe [Wesen.md](Wesen.md), Kampfzustand)
+ Fund (Schildkampf): Angriffsprofile der Gegner tragen keine Tags wie `nahkampf`, nur Ninkasis Profile und Waffen; jede Abwehr, die nach den Tags des Angriffs fragt, sieht sie darum nicht (das Blocken des Schilds behilft sich mit dem Merkmal `nahkampf` des Trefferwurfs, siehe [Wesen.md](Wesen.md), Kampfwerte); zu entscheiden: eine Regel der Datenprüfung (Gattung oder `nahkampf` an jedem Profil) oder ein Tag, den `einzelangriff` setzt; beides verschiebt Fingerabdrücke und Arena nicht, solange kein Modifikator an Gegnern danach fragt
+ Probewerte aus dem Entwurf, bis die Skills umgesetzt sind: Faustwaffen bis Kosten 30 gegen 50 der bloßen Faust

## 21. Skills für Anhänger

Status: offen, ohne festen Platz; nach dem Umbaurisiko eingeordnet

+ Vorschlag: Gegner bekommen feste Werte in ihren Daten, Verbündete (Begleiter, das Tier der Jägerin) und die Geister früherer Läufe tragen Skills; die Geister brauchen das, weil sie den Build einer früheren Ninkasi tragen (siehe [Ausblick.md](Ausblick.md), Geister früherer Läufe)
+ Umbaurisiko gering: Modifikator- und Auslöserquelle `skills`, die Bedingung `skill_ab` und der Ausbau der Fähigkeiten lesen den Lernstand an jedem Wesen; an Ninkasi gebunden sind nur das Einrichten, das Gewinnen von EP, die Datenprüfung der Startskills und die Arena (siehe [Wesen.md](Wesen.md), Skills und Lernen)
+ Umsetzung mit den Begleitern bzw. den Geistern früherer Läufe; das Set Ausbildung braucht es, damit Verbündete mitlernen (siehe [Skills.md](Skills.md), Soziales)

## 23. Brausystem

Status: in Arbeit; der Kern steht in [Sude.md](Sude.md) (Profil je Portion mit Restzucker, Zielgebiete, Befehl am Kessel, Wirkung sofort und über die Zeit, Kulturproben zum Aufheben, Nebel und Rezeptbuch, Reifen und Verderben, Verderber, spontane Gärung, Absud, Brauschulen und Bedingungen der Zielgebiete, Modifikatoren auf die Wirkung von Brauerin, Kultur, Zutaten und Trinkerin, feste Wirkungen der Kräuter als Zusätze, eigene Zielgebiete der Rezepte, Rezepte des Absuds mit Kniff und Hausrezept, freie Sude als Einzelstücke), das Braufenster mit Spinnennetz, das Rezeptbuch und die Reiter für Getränke und Kulturen im Inventar in [Bedienung.md](Bedienung.md), Fenster, Spieldesign in [Brauen.md](Brauen.md)

Schnitt der Versionen: begrenzt auf die Grundsysteme, auf denen der Inhalt aufbaut, die Stile und Rezepte selbst sind Inhalt (Punkt 14)

+ Wirkung: Potenzen und Exponenten der Brauwirklichkeit als Kurven, wenn die linearen Formeln nicht tragen
+ Der Zufallsbot braut selten (er steht kaum mit Zutaten und Flaschen an einem Kessel); ein Bot, der Zutaten sammelt und zum Kessel geht, mit der eiligen Strategie (Punkt 10)
+ Mit den Skills (Punkt 20): die Tags der Rezepte und die Brauskills; die Tiers des Schnellsuds
+ Mit der Machtkurve (Punkt 10): die Zahlen der Stufen, des Reifens, des schwachen Wurfs, des Verderbers und der Schwellen der Zusätze nachregeln
+ Später, nicht vor dem Inhalt: zum Absud Güte der Zutaten und Magie als Quellen der Mächtigkeit, ob der Absud MP kostet (siehe [Brauen.md](Brauen.md), Offen); Eigenheiten der Kesselmaterialien (Holz mit heißen Steinen gibt Röst und Karamell, Ton ohne Feuer); Kessel und Brauräume als feste Strukturen auf den Ebenen mit dem Ebenenbau (Punkt 16)

## 24. Klang

Status: in Arbeit; der Prototyp steht in [Anzeige.md](Anzeige.md), Klang (Katalog mit Mustern über die Meldungen, Takt über den Einsatz, Nachhall, Ausdünnen, Übergänge, Stimmen nach Vorrang, Kanal Effekte, Reiter Klang in den Einstellungen, Klänge bei den Mitwirkenden), Spieldesign in [Klang.md](Klang.md); der Rest kommt mit der Darstellung (Punkt 13) und dem Inhalt

+ Mit dem Gerüst für Effekte: Schritte der Kaskade nach dem Takt der Animation, der Einsatz nur noch als Mindestdauer; Schalter für Reise, Rasten und Erkunden
+ Gehörter Lärm gedämpft und aus seiner Richtung, Lautstärke nach Entfernung, schwankende Tonhöhe; Umgebungsklänge im Bildtakt mit eigenem Kanal; gleiche Klänge staffeln
+ Kanal Oberfläche, wenn es die ersten Klänge dafür gibt; Musik siehe [Klang.md](Klang.md), Offen
+ Klänge für den Probeinhalt nach Bedarf (Rohaufnahmen in `privat/klang/`)

## 25. Begleiter und Befehle

Status: offen; zuerst im Gespräch, die Umsetzung ist bis dahin zurückgestellt; die Idee steht in [Ausblick.md](Ausblick.md), Begleiter und Befehle, entschieden ist, dass Begleiter nach eigener KI handeln und Vorrangbefehle annehmen (siehe [Grundlagen.md](Grundlagen.md), Spiel)

+ Vorbereitet sind das Register `mitnehmen` für den Ebenenwechsel (siehe [Welt.md](Welt.md), Ebenen) und die Vorrangbefehle `ki.vorrang` (siehe [Wesen.md](Wesen.md), KI)
+ Im Gespräch zu klären: wie ein Wesen Begleiter wird (Überreden, Befreien, Beschwören, Mikroorganismen aus den Kulturen), wie viele es gibt und was sie über Läufe und Ebenen trägt, Tod und Verlust, Zurechnung der EP, Begleiter im Hub
+ Gefolgschaft der Disziplin Kontrolle (siehe [Skills.md](Skills.md), Kontrolle) ist ein Weg zu Begleitern: sie bindet PP, solange sie besteht; braucht einen Vorrat mit gebundenem Anteil
+ Danach: Befehlsart `befehlen { zielId, anweisung }`, KI-Modul `begleiten`, Taste und Anzeige in Seitenleiste und Untersuchen, der Bot
