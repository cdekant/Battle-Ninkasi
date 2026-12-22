# Battle Ninkasi - Oberfläche

Stand: 2026-12-16

Mitprüfen bei Änderungen: [Anzeige.md](Anzeige.md), [Bedienung.md](Bedienung.md), [Animationen.md](Animationen.md), [Klang.md](Klang.md), [Titelbildschirm.md](Titelbildschirm.md)

Schema der Oberfläche: Prinzipien, Layout, Leisten, Log, Fenster, Tastatur, Einstellungen. Alles hier ist Anzeige und Eingabe; die Logik kennt weder Fenster noch Leisten und bekommt nur gewöhnliche Befehle. Was heute umgesetzt ist, beschreibt [Anzeige.md](Anzeige.md) (Anzeige, Oberfläche), [Bedienung.md](Bedienung.md) (Eingabe, Zielmodus, Untersuchen); Bewegung und Effekte stehen in [Animationen.md](Animationen.md), die offene Arbeit in Punkt 12 von [Systemausbau.md](Systemausbau.md).

## Vorbilder

| Spiel | Hauptschirm | Was wir übernehmen |
|:--|:--|:--|
| Brogue | Seitenleiste mit Werten und den Wesen in Sicht nach Abstand, Log oben (3 Zeilen), Knopfreihe unten | Liste der Wesen in Sicht, Seitenleiste und Karte heben sich beim Darüberfahren gegenseitig hervor |
| DCSS (WebTiles) | Karte links, Werte und Gegnerliste rechts, Meldungen unten | Log mit Spalten (Zugmarke vorn), Fenster als Stapel |
| Cogmind | Karte mittig, Teileliste dauerhaft, Logs oben; Layouts voll, "semi-modal" und "modal" als Einstellung | Umschaltbare Layouts, getrennte Logs für Geschehen und Kampf, Skalieren über Schriftgröße und Zeilen, was nicht ständig Aufmerksamkeit braucht, wird zum Fenster |
| Caves of Qud | Modernes Overlay mit Fähigkeitenleiste, Systemmenü rechts oben, klassische Oberfläche abschaltbar | Leiste automatisch belegt und umbelegbar, mehrere Leisten, Suchfeld in Listen, Tastatur, Maus und Gamepad gleichwertig |
| ToME | Hotkey-Leiste unten mit Abklingzeit als Zahl, HUD-Teile verschiebbar, mehrere Stile | Abklingzeit in der Leiste, Stil getrennt vom Layout |
| Shattered Pixel Dungeon | Werkzeugleiste unten mit 4 bis 6 Schnellplätzen, spiegelbar | Schnellplätze zielen von selbst |
| Diablo, WoW, BG3 | Aktionsleiste unten mittig, Abklingzeit als Kreissegment, Minikarte oben rechts | Darstellung der Abklingzeit; BG3 zeigt, dass eine nur automatische Leiste stört |

## Prinzipien

1. Karte zuerst, die Minikarte als Zweites: die Karte bekommt den größten Teil des Schirms, die Minikarte den zweitwichtigsten Platz
2. Was eine erfahrene Spielerin ständig braucht, steht ohne Fenster da; alles andere öffnet sich bei Bedarf (Cogmind)
3. Jedes Element kostet Aufmerksamkeit (Shafer); Elemente stehen in Prioritätsstufen (siehe unten), höhere Stufen bekommen Platz, Größe und Kontrast
4. Tastatur zuerst, ohne Ziffernblock spielbar, Belegung angelehnt an vi bzw. neovim; die Maus kann alles auch, das Gamepad wird vorbereitet (siehe Gamepad)
5. Keine Information nur beim Darüberfahren: die Kurzfassung eines Feldes zeigt allein Untersuchen (X oder Rechtsklick), damit Tastatur und Gamepad nichts verpassen und der Zeiger die Sicht nicht verdeckt
6. Farbe nie allein, immer mit Form, Symbol oder Text; Symbole mit Text; Text untereinander statt nebeneinander
7. Vorsicht mit Reitern: sie verstecken Information vor Neulingen (Shafer); wo es Reiter gibt, zeigt die Kopfzeile alle
8. Rückmeldung zuerst auf der Karte, das Log liefert die Einzelheiten
9. Fenster folgen einer gemeinsamen Grammatik, Esc schließt das oberste
10. Skalieren über Schriftgröße und Zeilen, getrennt vom Zoom der Karte
11. Einstellungen nicht verstecken: vom ersten Start an erreichbar, alles Umstellbare ist Einstellung, gespeichert werden nur Abweichungen von der Vorgabe
12. Layout und Stil sind getrennt: Zonen und Anordnung sind das eine, Farben, Rahmen und Schriften das andere

Umsetzung: siehe [Anzeige.md](Anzeige.md), Oberfläche; siehe [Bedienung.md](Bedienung.md), Eingabe

## Klassen der Elemente

Nach Fagerholt und Lorentzon ("Beyond the HUD", 2009): diegetisch (in Geschichte und Raum), nicht-diegetisch (weder noch), räumlich (im Raum, nicht in der Geschichte), meta (in der Geschichte, nicht im Raum).

+ Nicht-diegetisch: fast alles, Leisten, Seitenleiste, Log, Fenster
+ Räumlich: Markierungen auf der Karte (Ankündigungen, Zielvorschau, Wegvorschau, Randmarker, später schwebende Zahlen und Lebensbalken über Wesen)
+ Meta: Bildschirmeffekte, die Ninkasis Zustand spürbar machen, ohne etwas anzuzeigen (bei hohem Pegel Verschwimmen, Schwanken, Doppelbilder; bei wenig LP ein roter Rand); reine Anzeige, umgesetzt mit der Darstellung (Punkt 13)
+ Vorbereitet ist eine eigene Effektschicht über der Karte und unter der Oberfläche, so dass die Effekte nur die Karte treffen und Texte lesbar bleiben; jeder Effekt hat einen eigenen Schalter in den Einstellungen, "Bewegung reduzieren" schaltet alle bewegten Effekte zugleich ab
+ Diegetisch: zunächst nichts; denkbar sind Rezeptbuch und Etiketten als Gegenstände der Welt

Umsetzung: teilweise, siehe [Anzeige.md](Anzeige.md), Oberfläche (Effektschicht noch leer); offen: Metaeffekte, schwebende Zahlen, siehe [Systemausbau.md](Systemausbau.md), Punkt 13

## Prioritätsstufen

| Stufe | Elemente | Ort |
|:--|:--|:--|
| Kritisch | Karte, LP, Pegel, angekündigte Angriffe, Gefahr in Sicht | Karte, Kopf der Seitenleiste |
| Wichtig | MP, PP, Zustände, Schnellleiste mit Abklingzeit, Wesen in Sicht, Zielen und Untersuchen | Seitenleiste, Schnellleiste |
| Information | Log, Minikarte, laufende Aktion, Heimlichkeit, Tiefe und Zeit | Log, Seitenleiste (Kopf mit Ort und Zeit) |
| Hintergrund | Knöpfe, Hilfe, Version | Bedienzeile, Fenster |

Umsetzung: siehe [Anzeige.md](Anzeige.md), Oberfläche

## Bildschirme

+ Titel: Hauptmenü mit Titelbild ohne "Drücke eine Taste", Fortsetzen mit Vorschau, Neues Spiel, Einstellungen, Hilfe, Mitwirkende, Beenden; der erste Klick ist die Geste, die der Browser für Ton und Vollbild verlangt; Entwurf, Entscheidungen und Ideen in [Titelbildschirm.md](Titelbildschirm.md)
+ Idee: Intro-Film mit Lore und Vorgeschichte als Bildfolge in Pixelart (klein, im Stil) statt Video, jede Taste überspringt, eine Einstellung zeigt ihn nur beim ersten Start oder nie; mit der Darstellung (Punkt 13); Bild und Ton unter CC BY-NC-SA 4.0 in `LIZENZEN.md`
+ Charaktererstellung: Eigenschaften verteilen (die Logik nimmt die Verteilung als Startoption)
+ Spiel: das Layout unten
+ Nach dem Lauf (Tod oder Sieg): ein eigener Bildschirm, siehe [Titelbildschirm.md](Titelbildschirm.md)

Umsetzung: teilweise, siehe [Titelbildschirm.md](Titelbildschirm.md), Titel und Plätze; siehe [Bedienung.md](Bedienung.md), Fenster; offen: Intro-Film, Laufbericht, Ruhmeshalle

## Layout

Bezugsgröße 1920x1080. Zonen als CSS-Grid, Maße als Variablen, Schriftgrößen in `rem`, so dass die Größe der Oberfläche eine Einstellung ist, getrennt vom Zoom der Tiles.

### Variante A (Vorgabe)

```
+---------------------------------------------------------------+----------------------+
|                                                               | Tiefe 3 · Zug 1234   |
|                                                               +----------------------+
|                                                               | MINIKARTE            |
|                                                               +----------------------+
|                          KARTE                                | NINKASI              |
|            (Markierungen, Tooltip, Randmarker)                | LP, MP, PP, Pegel    |
|                                                               | Zustände, Aktion     |
|                                                               +----------------------+
|                                                               | ZIELEN/UNTERSUCHEN   |
|                                                               | (nur bei Bedarf)     |
|                                                               +----------------------+
|                                                               | IN SICHT, GEFÄHRTEN  |
+-------------------------------+-------------------------------+                      |
| Log Geschehen (8 Zeilen)      | Log Kampf (8 Zeilen)          |                      |
+-------------------------------+-------------------------------+----------------------+
| Schnellleiste [1]..[0], Nummer der Leiste                     | [i] [f] [c] [m]      |
|                                                               | [r] [o] [?] [Esc]    |
+---------------------------------------------------------------+----------------------+
```

+ Höhen: Log 8 Zeilen etwa 176 px, Bedienzeile etwa 56 px; für die Karte bleiben etwa 1520x848 px, bei 16 px etwa 95x53 Felder, bei 32 px etwa 47x26
+ Seitenleiste etwa 400 px; die Minikarte zeigt die ganze Ebene in der Breite der Seitenleiste (Maße in [Anzeige.md](Anzeige.md), Oberfläche)
+ Das Log liegt zwischen Karte und Bedienzeile: nah am Geschehen, die Schnellleiste dafür am unteren Rand wie in Diablo, WoW, BG3 und ToME

### Variante B (umstellbar)

```
+------------------+---------------------------------------------+------------------+
| MINIKARTE        |                                             | Tiefe 3 · Zug    |
|                  |                                             +------------------+
+------------------+                   KARTE                     | NINKASI          |
| LOG              |                                             | ZIELEN           |
| (hoch, etwa      |                                             | IN SICHT         |
|  40 Zeilen,      |                                             |                  |
|  einspaltig)     +---------------------------------------------+------------------+
|                  | Schnellleiste [1]..[0]                      | [i] [f] [c] [m]  |
|                  |                                             | [r] [o] [?] [Esc]|
+------------------+---------------------------------------------+------------------+
```

+ Linke Spalte (Minikarte und Log) etwa 420 px (`--breite-log-links` 28rem), rechte etwa 390 px; Karte etwa 1100x1024 px, bei 16 px etwa 68x64 Felder, bei 32 px etwa 34x32
+ Mehr Logzeilen und eine höhere Karte, dafür schmaler; Spalten im Log passen hier nicht, Geschehen und Kampf liegen als Umschalter übereinander

### Weitere Varianten

+ Log oben wie Brogue und Cogmind; die Bedienzeile bleibt unten
+ Seitenleiste links; die Knöpfe wandern mit ihr
+ Kompakt für kleine Fenster: Log 3 Zeilen, Wesen in Sicht als Fenster (Vorbild das "modale" Layout von Cogmind)

Umsetzung: teilweise, siehe [Anzeige.md](Anzeige.md), Oberfläche; offen: Log oben, Seitenleiste links

## Bedienzeile

+ Am unteren Rand in jeder Variante dieselbe Zeile: links die Schnellleiste unter der Karte, rechts die Knöpfe unten in der Seitenleiste; so bleibt die Handbewegung beim Wechsel des Layouts gleich
+ Knöpfe für die Maus: klickbar, jeder mit Taste und kurzem Wort (z. B. "[i] Gepäck"), für die häufigsten Fenster und Abläufe; welche es sind, steht in [Anzeige.md](Anzeige.md), Oberfläche
+ Die Knöpfe entstehen aus dem Aktionskatalog (siehe Tastatur)
+ Eine Kopfleiste gibt es nicht; Ort und Zeit (Tiefe, Ebene, Zug) stehen im Kopf der Seitenleiste wie bei Brogue, die Karte gewinnt so etwa 28 px Höhe

Umsetzung: siehe [Anzeige.md](Anzeige.md), Oberfläche

## Seitenleiste

+ Kopf: Ort und Zeit (Tiefe, Ebene, Zug)
+ Minikarte (Variante A, in B oben in der linken Spalte): bekannte Felder, Ninkasi, Treppen, bekannte Wesen; Klick reist dorthin; die große Übersichtskarte (Taste m) zeichnet derselbe Renderer
+ Ninkasi: LP, MP, PP als Balken, Pegel logarithmisch mit Schwellen, Zustände mit Stärke und Restdauer, laufende Aktion, Heimlichkeit, Helligkeit des eigenen Feldes (Licht, nur wo es wirkt); ihre eigenen Kosten für Bewegen und Angriff, Restdauern und Abklingzeiten auf eine Zeiteinheit genau (siehe [Grundlagen.md](Grundlagen.md), Zeit und Tempo)
+ Zielen und Untersuchen: nur sichtbar, solange der Zielmodus offen ist
+ In Sicht: Wesen nach Abstand mit Wachzustand und Zuständen, "wirkt etwas" bei laufender Aktion; darüber Gefährten (Beschworene, Verbündete, Beherrschte) mit LP, bei Beherrschten auch Zustände und Restdauer; Zustände, die Ninkasi einem Wesen zugefügt hat, mit Restdauer auf eine Zeiteinheit genau
+ Tempo anderer Wesen ohne Zahlen, in Worten in ihrer Beschreibung beim Untersuchen ("unglaublich flink, aber zerbrechlich"); kleine Kennzeichen in Sicht als Idee in [Ausblick.md](Ausblick.md), Kennzeichen in Sicht
+ Seitenleiste und Karte heben sich beim Darüberfahren und beim Untersuchen gegenseitig hervor (Brogue)
+ Ausrüstung als schmale Zeile bei Ninkasi: die Bilder der angelegten Stücke, die Hände zuerst, ohne leere Plätze, der Name beim Darüberfahren; das volle Schema steht im Inventar
+ Gepäck und Fähigkeitenliste stehen nicht mehr in der Seitenleiste, sondern in Fenstern; die Schnellleiste zeigt das Wichtigste davon

Umsetzung: teilweise, siehe [Anzeige.md](Anzeige.md), Oberfläche; offen: Helligkeit des eigenen Feldes

## Schnellleiste

+ 10 Plätze auf den Tasten 1 bis 0; belegbar mit Fähigkeiten und Gegenständen (Getränke, Wurfwaffen, Schriftrollen)
+ Automatische Belegung: neu gelernte Fähigkeiten und neue Arten von Getränken rücken auf den ersten freien Platz (Vorbild Qud); umbelegen und umsortieren im Fähigkeiten- bzw. Inventarfenster und per Ziehen mit der Maus; ein von Hand belegter Platz wird nie automatisch überschrieben
+ Mehrere Leisten (Vorbild Qud), umgeschaltet mit einer Taste, die Nummer der Leiste steht daneben
+ Gegenstände liegen nach ihrer Art auf dem Platz, nicht als einzelnes Stück: ist ein Stapel aufgebraucht, bleibt der Platz grau mit Anzahl 0 und füllt sich wieder, sobald Ninkasi ein Stück derselben Art trägt
+ Je Platz: Symbol, Taste, Anzahl bzw. Ladungen, Abklingzeit als Zahl der Zeiteinheiten mit abgedunkeltem Symbol (ToME, Qud), Mindestpegel als Kante mit eigener Form, nicht verfügbar grau mit dem Grund aus der Prüfung des Befehls im Tooltip
+ Unbekannte Gegenstände zeigen, was Ninkasi weiß (siehe Unbekanntes in [Gegenstaende.md](Gegenstaende.md)): Etikett statt Name, Ladungen als "?", bis sie bekannt sind; eine Abklingzeit zeigt der Platz erst, wenn die Art bekannt ist oder Ninkasi sie einmal erlebt hat; die Leiste verrät nie mehr als das Inventarfenster
+ Zielen: braucht die Wirkung ein Ziel, öffnet die Taste den Zielmodus mit vorbelegtem Cursor; ein zweiter Druck derselben Taste bestätigt (Vorbild DCSS), Tab wechselt das Ziel, Esc bricht ab
+ Vorbelegung des Cursors nach der Art der Wirkung: schädlich auf den nächsten Feind in Sicht, nützlich auf den nächsten verletzten Gefährten bzw. Ninkasi selbst; lebt das zuletzt gewählte Ziel und ist in Sicht, gewinnt es; die Art steht als Angabe `zielvorgabe` ("feind", "gefaehrte", "selbst") in den Daten der Fähigkeit bzw. des Gegenstands, ohne Angabe folgt sie aus den Tags der Wirkung
+ Einstellung "sofort auslösen": mit vorbelegtem Ziel ohne Bestätigung wirken (Vorbild Shattered Pixel Dungeon), Vorgabe aus

Umsetzung: teilweise, siehe [Bedienung.md](Bedienung.md), Schnellleiste; offen: Mindestpegel als Kante, Ladungen und Abklingzeit unbekannter Arten (bisher zeigt der Platz nur das Etikett)

## Log

+ Unten in zwei Spalten (Variante A): links das Geschehen (Erzählung, Bemerktes, Gehörtes, Hinweise), rechts der Kampf mit Zahlen (Trefferchance, Schaden, Abzug der Rüstung, Krit); Vorbild Cogmind mit getrenntem Kampflog
+ Jede Zeile in Spalten: Zug (Zugmarke, ein Strich trennt die Aktionen Ninkasis wie bei DCSS), Art als Symbol, Text, rechtsbündig die Zahlen
+ Gleiche Zeilen hintereinander werden zusammengefasst ("x3")
+ Neueste Zeile unten, ältere werden blasser
+ Arten mit Farbe und Symbol: Gefahr, Schaden genommen, Schaden ausgeteilt, Heilung, Pegel, Fund, Gespräch, Hinweis
+ Verlauf als Fenster (Tab): ganze Länge, Filter nach Art, Suche mit /
+ Das Log zeigt weiterhin nur, was Ninkasi wahrnimmt
+ Farben im Kampf nach der Seite, die handelt: Ninkasi in Grüntönen, Verbündete in Blautönen, Gegner in Rot, Orange, Gelb und Lila, Neutrale grau; der Ton folgt dem Ausgang (Treffer, Krit hell und fett, abgewehrt gedämpft), bei Gegnern Gelb für angekündigte Angriffe und Lila für Psi und Magie; Symbole bleiben, damit nichts nur an der Farbe hängt
+ Zahlen im Kampf in festen, schmalen Spalten mit kurzer Kopfzeile ("%", "DMG", "×", "–"): Chance, Schaden, Krit (Faktor), Abzug (Rüstung und Widerstand zusammen, die Aufteilung im Tooltip); Reflektieren und Absorbieren bekommen ihren Platz, sobald es sie gibt

Umsetzung: siehe [Anzeige.md](Anzeige.md), Log

## Fenster

+ Ein Stapel über der Karte; das oberste bekommt jede Taste zuerst; Fenster kosten keine Spielzeit
+ Grammatik: Titel mit allen Reitern, links eine Liste mit Buchstaben, rechts die Einzelheiten des Gewählten, unten Knöpfe und Angaben zum Fenster, aber keine Erklärung der Tasten; Suche mit / in langen Listen (Qud)
+ Bewegung in Listen überall gleich: Pfeile hoch und runter bewegen die Markierung, die Leertaste wirkt auf sie, links und rechts wechseln die Reiter, wo die Pfeile nichts anderes tun; j/k/h/l nur in Listen ohne Buchstaben; ein Buchstabe wählt direkt; Enter bestätigt, was das Fenster als Ganzes tut (im Braufenster brauen); Esc schließt; das Spielmenü ist kurz genug für Pfeile allein und trägt keine Buchstaben
+ Erklärungen stehen nicht im Fenster selbst, sondern in der Hilfe zum Fenster: `?` in einem Fenster zeigt nur den Text zu diesem Fenster, `?` im Spiel die allgemeine Hilfe mit allen Tasten (Texte zuerst für Charaktererstellung und Charakter); die ganze Belegung steht nie dauerhaft auf dem Schirm, sichtbar ist, was gerade gilt: die Tasten auf den Knöpfen eines Fensters und auf Plätzen und Knöpfen der Bedienzeile; weil Listen überall gleich gehen, braucht kein Fenster eine Zeile, die seine Tasten erklärt
+ Inventar und Ausrüstung: Reiter Alles, Getränke und Kulturen; Buchstaben a bis z, dann Ziffern 0 bis 9 wählen immer, Handlungen liegen auf Umschalt+Buchstabe, damit sich Wählen und Handeln nie überschneiden; dahinter Pfeile und Maus, weil das Gepäck nur durch das Gewicht begrenzt ist und keine Höchstzahl an Stapeln hat (Sude zerfallen nach Charge, Rezept und Reife in viele Stapel); das Fenster bleibt beim Wechsel der Reiter und der Auswahl gleich groß, rechts eher leer als springend; im Reiter Alles rechts über den Einzelheiten das Schema der Ausrüstung in drei Reihen, Hände (Waffen und Schilde, keine Handschuhe), Rüstung (Kopf, Brust, Beine) und Schmuck (Hals, zwei Finger), jeder Platz mit dem Bild des angelegten Stücks oder grau mit seinem Namen, ein Klick wählt das Stück; Getränke lassen sich nach Gepäck, Wirkung und Stärke sortieren, Kulturen stehen dort nur zum Lesen; das Bild ist das Tile, ohne Tile das Zeichen der Karte, so braucht das Schema keine eigene Grafik
+ Fähigkeiten (mit Belegung der Schnellleiste)
+ Charakter und Skills: Skills nach Gruppen (die Kategorien des Katalogs, als Überschriften auch, solange sie noch leer sind) und darin nach Sets, die sich auf- und zuklappen lassen und offen bleiben, wie man sie verlassen hat; ohne eigene Wahl sind nur die Sets offen, in denen schon gelernt ist; gesperrte und vollendete Skills lassen sich ein- und ausblenden; ohne Buchstaben, weil sie für viele Skills nicht reichen
+ Fenster mit Einzelheiten rechts zeigen die rechte Spalte immer, auch leer, und Fenster, deren Inhalt beim Wählen wechselt, haben feste Größe: beim Wählen springt nichts
+ Logverlauf
+ Übersichtskarte
+ Hilfe mit Tastenübersicht aus dem Aktionskatalog
+ Spielmenü: Fortsetzen, Einstellungen, Hilfe, Neustart, Beenden
+ Einstellungen
+ Bestätigung
+ Brauen am Kessel: Zutaten oder die Rezepte im Buch, die Vorschau als Spinnennetz
+ Rezeptbuch außerhalb des Kessels: die Rezepte des Laufs mit ihrem Punkt im Spinnennetz, nur zum Lesen
+ Später: Handel und Dienste, Gespräch (Händler, Nebengottheiten), Ritual und Schriftrollen schreiben, Journal (Ziel des Laufs)

Umsetzung: teilweise, siehe [Bedienung.md](Bedienung.md), Fenster; offen: Handel, Gespräch, Ritual, Journal

## Unterbrechungen

+ Ein Fenster, das bestätigt werden muss, nur bei Tod, einer Treppe ohne Rückweg und riskanten Handlungen (Lava, unbekannten Fluch anlegen, Angriff auf Neutrale); jede Bestätigung ist in den Einstellungen abschaltbar
+ Die Liste der bestätigungspflichtigen Fälle ist Daten und erweiterbar
+ Alles andere bleibt in Log und Karte

Umsetzung: teilweise, siehe [Bedienung.md](Bedienung.md), Fenster (Bestätigung bei Neustart und Speicherplätzen); offen: Treppe ohne Rückweg, riskante Handlungen, Liste als Daten

## Esc als Kette

+ Esc nimmt immer das Nächstliegende zurück (Zielmodus, Fenster, Ablauf) und öffnet zuletzt das Spielmenü; die Reihenfolge steht in [Bedienung.md](Bedienung.md), Eingabe

Umsetzung: siehe [Bedienung.md](Bedienung.md), Eingabe

## Tastatur

+ Spielbar ohne Ziffernblock; Ziffernblock und Pfeiltasten bleiben zusätzlich belegt
+ Bewegung nach den vi-Tasten der Roguelikes (seit Rogue, NetHack): h j k l für links, unten, oben, rechts, y u b n für die Diagonalen; Umschalt plus Richtung läuft, bis etwas Bemerkenswertes passiert
+ Die Belegung nennt physische Tasten (`KeyboardEvent.code`), so bleibt die Form erhalten: auf der deutschen Tastatur liegt die Diagonale links oben auf der Taste mit der Aufschrift Z (entschieden: nach Lage, nicht nach Buchstabe)
+ Zeichen ohne feste Lage (`:`, `/`, `?`, `<`, `>`) gelten nach dem Zeichen (`KeyboardEvent.key`), weil sie auf der deutschen Tastatur anders liegen
+ Aus neovim übernommen: Modi statt Tastenkombinationen (Normalmodus, Zielmodus mit denselben Richtungstasten, Fenster), `:` öffnet eine Befehlszeile mit Vervollständigung über alle Aktionen des Katalogs, `/` sucht in Listen, `?` zeigt die Hilfe, Esc verlässt jeden Modus
+ Nicht übernommen: Zahlen vor einem Befehl (sie gehören der Schnellleiste); das Laufen mit Umschalt deckt den häufigsten Fall ab
+ Aktionskatalog: jede Aktion der Oberfläche hat eine ID, einen Text aus der Sprachdatei, eine Vorgabetaste und optional eine Schaltfläche; daraus entstehen die Knöpfe der Bedienzeile, Hilfe, Befehlszeile, Tooltips und die Seite zur Tastenbelegung
+ Eine einzige Vorgabe der Belegung (vi-Tasten, dazu Ziffernblock und Pfeile), eigene Änderungen liegen darüber; Belegungssätze gibt es nicht

Vorgabe, Buchstaben nach der deutschen Aufschrift:

| Taste | Aktion | Stand |
|:--|:--|:--|
| h j k l, z u b n | Bewegen (z ist die Lage von y) | umgesetzt, dazu Ziffernblock und Pfeile |
| Umschalt + Richtung | Laufen | umgesetzt |
| . | Warten | umgesetzt, dazu Ziffernblock 5 |
| g | Aufheben | umgesetzt |
| d | Fallenlassen | umgesetzt |
| t | Trinken (wählt im Zweifel) | umgesetzt |
| w | Werfen (fragt nach dem Gegenstand) | umgesetzt |
| v + Richtung | Angreifen, auch Neutrale und Verbündete (sonst tauscht Ninkasi mit ihnen den Platz) | umgesetzt |
| i | Inventar | umgesetzt |
| f | Fähigkeiten | umgesetzt |
| c | Charakter und Skills | umgesetzt |
| q | Rezeptbuch | umgesetzt |
| x | Untersuchen | umgesetzt |
| r | Rasten | umgesetzt |
| o | Erkunden | umgesetzt |
| a | in der Arena automatisch kämpfen | umgesetzt |
| m | Übersichtskarte | umgesetzt |
| Umschalt + 1 bis 5 | Leiste wechseln | umgesetzt |
| < > | Treppe | umgesetzt, nach dem Zeichen |
| Leertaste | Fortsetzen | umgesetzt |
| 1 bis 0 | Schnellleiste | umgesetzt |
| Tab | Verlauf | umgesetzt |
| : | Befehlszeile | umgesetzt |
| / (im Verlauf) | Suche | umgesetzt |
| ? | Hilfe | umgesetzt |
| p | Brauen am Kessel (Sudpfanne) | umgesetzt |
| Esc | Kette (siehe oben) | umgesetzt |
| + - | Zoom | umgesetzt |

+ Die Leisten wechselt Umschalt+1 bis 5; Strg+1 bis 5 schied aus, weil es im Browser die Reiter wechselt und sich nicht sicher abfangen lässt

Umsetzung: siehe [Bedienung.md](Bedienung.md), Eingabe

## Maus

+ Klickregeln wie bisher (aufheben, angreifen, reisen), dazu Klick auf Minikarte, Schaltflächen, Plätze der Schnellleiste und Wesen in der Seitenleiste
+ Wer mit etwas umgehen kann (bisher der Kessel), muss nicht erst daneben stehen: ein Klick aus der Entfernung geht hin und handelt bei der Ankunft, ein Schritt dagegen handelt gleich; hält der Weg wegen einer Gefahr, geschieht nichts
+ Ziehen belegt die Schnellleiste
+ Rechtsklick auf ein Feld schaltet Untersuchen ein und aus wie X, das Kontextmenü des Browsers wird dafür unterdrückt; der linke Klick handelt wie bisher
+ Mausrad zoomt über der Karte und blättert über Listen und Log
+ In Fenstern: ein Klick wirkt wie die Taste des Eintrags oder Knopfs; der zweite Klick auf die gewählte Zeile wie Enter; Rechtsklick wie Esc; Klick außerhalb des obersten Fensters schließt es, außer Charaktererstellung und Bestätigung; Darüberfahren hebt nur hervor

Umsetzung: siehe [Bedienung.md](Bedienung.md), Maus, Reise, Laufen, Rasten und Erkunden; siehe [Bedienung.md](Bedienung.md), Fenster

## Gamepad

Für später; vorbereiten kostet fast nichts, wenn drei Regeln von Anfang an gelten:

+ Jede Handlung steht im Aktionskatalog, keine ist nur per Maus erreichbar
+ Jedes Fenster ist mit Richtung, Bestätigen und Zurück bedienbar, der Fokus ist immer sichtbar
+ Keine Information nur beim Darüberfahren (Prinzip 5); Zielmodus und Untersuchen haben schon einen Cursor

Die eigentliche Anbindung (Gamepad-API im Takt von `src/main.js`, Belegung der Knöpfe, ein Ringmenü für die Schnellleiste, Knopfsymbole in Hilfe und Fußzeilen) wäre dann eine eigene, überschaubare Version.

Umsetzung: offen

## Einstellungen

+ Anzeige: Zoom, Größe der Oberfläche, Schriftgröße, Vollbild, Layout (Variante A, B, kompakt), Seitenleiste links oder rechts, Log oben oder unten und seine Zeilen, Minikarte an oder aus
+ Klang: an oder aus, Gesamtlautstärke, je Kanal ein Regler (siehe [Klang.md](Klang.md), Katalog, Kanäle und Dateien)
+ Spiel: Reisetempo, Haltegründe, Bestätigungen, Animationen und Geschossbahn, "sofort auslösen" der Schnellleiste
+ Tasten: Belegung jeder Aktion mit Erkennung von Konflikten, Vorgabe wiederherstellen
+ Barrierefreiheit: Kontrast, Palette für Farbenblinde, Bewegung reduzieren (schaltet alle bewegten Effekte ab), jeder Metaeffekt einzeln an oder aus, Stärke der Metaeffekte
+ Später: Gamepad
+ Gespeichert wird wie bisher nur die Abweichung von der Vorgabe (`src/eingabe/einstellungen.js`)

Umsetzung: teilweise, siehe [Bedienung.md](Bedienung.md), Einstellungen; offen: weitere Kanäle des Klangs, Gamepad, Metaeffekte, Seitenleiste links, Log oben, Schnellleiste an oder aus, Bestätigungen außer beim Neustart

## Mechaniken, die noch kommen, und ihr Platz

Die Oberfläche lässt sich jetzt durchplanen; was noch fehlt, bekommt einen vorbereiteten Platz:

+ Brausystem: Fenster Brauen und Rezeptbuch, laufende Aktion in der Seitenleiste (vorhanden)
+ Hub, Händler, Nebengottheiten: Fenster Handel und Gespräch, Klickregel für Händler (die für den Kessel ist vorhanden)
+ Magie mit Ritual, Schrift und Material: Fähigkeitenfenster und laufende Aktion, Fenster für Schriftrollen
+ Licht: Abdunklung der Karte (Renderer) und Helligkeit des eigenen Feldes in der Seitenleiste (vorhanden)
+ Schwellen des Pegels: in der Pegelanzeige eingezeichnet (vorhanden), Mindestpegel an der Schnellleiste
+ Beschworene und Verbündete: Abschnitt Gefährten
+ Charaktererstellung, Titel, Tod mit Laufbericht, Bestenliste: eigene Bildschirme
+ Ziel des Laufs: Journal als Fenster

Umsetzung: offen

## Festlegen, später, umschaltbar

Jetzt festzulegen, weil spätere Änderungen teuer wären:

+ Aktionskatalog als einzige Quelle für Tasten, Schaltflächen, Hilfe und Befehlszeile
+ Fensterstapel mit gemeinsamer Grammatik
+ Zonen als CSS-Grid mit Variablen, Größe der Oberfläche über `rem`
+ Ablage der Belegung der Schnellleiste
+ Esc-Kette und Vorrang der Eingabe (Zielmodus, Fenster, Abläufe, Belegung)

Später festlegbar, ohne dass etwas bricht:

+ Farben, Rahmen, Schriften, Stile (eventuell mehrere wie bei ToME)
+ Symbole der Fähigkeiten (Tiles)
+ Metaeffekte des Pegels, schwebende Zahlen, Lebensbalken über Wesen (Punkt 13)
+ Ton, Gamepad, Tutorial
+ Zahl der Plätze und Leisten

Als Einstellung umschaltbar:

+ Layout-Variante, Seite der Seitenleiste, Lage und Zeilen des Logs, Minikarte, Schnellleiste an oder aus, Bestätigungen, Tooltip

Umsetzung: keine, Grundsätze der Planung

## Quellen

+ Cogmind, Full UI Upscaling: [Teil 1](https://www.gridsagegames.com/blog/2024/01/full-ui-upscaling-part-1-history-and-theory/), [Teil 2](https://www.gridsagegames.com/blog/2024/01/full-ui-upscaling-part-2-holy-mockups/), [Teil 5](https://www.gridsagegames.com/blog/2024/02/full-ui-upscaling-part-5-completion-and-demos/)
+ Caves of Qud: [Spring Molting](https://freeholdgames.itch.io/cavesofqud/devlog/744713/the-spring-molting-update-is-now-live), [Gamepad und Abilities](https://freeholdgames.itch.io/cavesofqud/devlog/552024/gamepad-support-new-abilities-screen-beta-is-now-live)
+ Jon Shafer, [Building a Solid UI](https://gamedeveloper.com/design/building-a-solid-ui)
+ [Shattered Pixel Dungeon v0.3.1](https://shatteredpixel.com/blog/shattered-pixel-dungeon-v031.html)
+ ToME, [Interface Style](https://te4.org/wiki/Interface_Style)
+ DCSS, [tileweb.h](https://sources.debian.org/src/crawl/2%3A0.34.0-1/source/tileweb.h)
+ Xbox Accessibility Guidelines [107](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107) und [112](https://devdocs.xbox.com/gaming/accessibility/xbox-accessibility-guidelines/112), [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/basic/), [Unity zu Barrierefreiheit](https://unity.com/blog/video-game-accessibility-basics)
+ Fagerholt und Lorentzon, [Zusammenfassung](https://gamedeveloper.com/design/user-interface-design-in-video-games)
+ [Modale Fenster in Spielen](https://indieklem.substack.com/p/5-best-practices-for-modals-in-video), [Hierarchie nach Gewichtung](https://www.strayspark.studio/blog/game-ui-ux-design-principles)
+ BG3, [Hotbar](https://www.gfinityesports.com/guides/baldurs-gate-3-edit-hotbar)
+ Angaben zu Brogue, DCSS-Layout, ToME-Leiste, Diablo, WoW und BG3 ohne Link aus eigener Kenntnis der Spiele, nicht eigens belegt
