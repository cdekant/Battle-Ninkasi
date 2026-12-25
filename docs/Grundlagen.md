# Battle Ninkasi - Grundlagen

Stand: 2026-12-25

Mitprüfen bei Änderungen: [Charakter.md](Charakter.md), [Architektur.md](Architektur.md), [Wesen.md](Wesen.md), [Wirkungen.md](Wirkungen.md), [Welt.md](Welt.md), [Gegenstaende.md](Gegenstaende.md), [Tileset.md](Tileset.md), [Entwicklung.md](Entwicklung.md), [Ausblick.md](Ausblick.md), [Spielverlauf.md](Spielverlauf.md), [Fundus.md](Fundus.md), [Brauen.md](Brauen.md), [Stoffwechsel.md](Stoffwechsel.md), [Anzeige.md](Anzeige.md)

## Spiel

+ Dungeon-Crawler/Roguelike, rundenbasiert
+ Permadeath: die Spielart, um die das Spiel entwickelt wird; daneben eine weiche Spielart, die den Stand im Hub sichert (siehe [Spielverlauf.md](Spielverlauf.md), Hub)
+ Dauerhafter Fortschritt zwischen den Läufen höchstens als Wissen (Rezepte, Bestiarium, Glossar) und als freischaltbare Titelbilder (für Wesen, Bosse, Ereignisse und Erfolge, siehe [Titelbildschirm.md](Titelbildschirm.md), Entscheidungen), nie als stärkere Werte (entschieden 2026-11-22, Ideen in [Ausblick.md](Ausblick.md))
+ Dauerhaften Fortschritt bringen nur die Spielarten des echten Spiels, die mit Permadeath und die weiche; Spielarten zum Prüfen oder Erleichtern (Testkammer, Arena, später etwa ein friedlicher Modus) schalten nichts frei
+ Gesteuert wird vorerst nur Ninkasi, Besessenheit als Fähigkeit ist in Aussicht (siehe [Ausblick.md](Ausblick.md), Steuerung anderer Wesen); Begleiter handeln selbst und nehmen von ihr Vorrangbefehle an (entschieden 2026-11-22, siehe Begleiter und Befehle in [Ausblick.md](Ausblick.md))
+ Zufällig erzeugte Dungeons
+ Offene Tiefe in Kapiteln, jedes mit eigenen Ebenenbildern, Gegnern und einem Boss; zwei Läufe unterscheiden sich vor allem durch den klassenlosen Build und die Fundstücke (siehe [Spielverlauf.md](Spielverlauf.md))
+ Hub: fester Ort zwischen den Kapiteln mit Diensten (Händler u.a.), der im Lauf mit jedem Kapitel reicher wird (siehe [Spielverlauf.md](Spielverlauf.md), Hub); ähnliche Dienste unterwegs durch wandernde Händler und Nebengottheiten
+ Zielgruppe: zunächst nur privat; eine Veröffentlichung auf itch.io ist sehr fern gedacht
+ Open Source: Code unter GPL-3.0-or-later, Texte, Grafik und Klang unter CC BY-NC-SA 4.0, siehe [LIZENZEN.md](../LIZENZEN.md)

Umsetzung: teilweise, siehe [Welt.md](Welt.md), Ebenen und [Architektur.md](Architektur.md), Spielarten; offen: Kapitel, Dienste des Hubs, weiche Spielart, wandernde Händler und Nebengottheiten

## Spielkern

+ Ninkasi ist die Inkarnation der mesopotamischen Göttin des Bieres, alkoholaffin
+ Alkohol ist Ressource: Bier braut Ninkasi selbst, Wein und Brand findet sie nur (siehe [Brauen.md](Brauen.md), Getränke)
+ Drei Vorräte: Lebenspunkte (LP), Magiepunkte (MP), Psi-Punkte (PP)
+ Dazu der Pegel, gemessen in Promille, nach oben offen; in der Oberfläche als ‰, in Text und Doku "Pegel"
+ Magie und Psi sind getrennte Systeme mit eigenem Vorrat
+ Magie: gebunden an Ritual, Schrift und Alchemie, kostet neben MP auch Zeit und Material; langsamer, wirkt über die Zeit, etwas mehr in Richtung Crowd Control
+ Psi: wirkt aus dem Geist, meist auch auf den Geist, meist sofort, auch über Zeit, hohes Risiko, hoher Ertrag; wirkt vornehmlich auf Einzelziele (Gedanken, Furcht, Kontrolle, Teleport, Vorahnung); Wirksamkeit und Risiko steigen mit dem Pegel; jede Ninkasi kann durch Zeitblinzeln einen Zug zurückgehen, der Zufall fällt dabei nicht neu aus (siehe [Skills.md](Skills.md), Psi)
+ Der Pegel ist die Achse des Spielkerns: jeder Vorrat regeneriert mit eigenem Verlauf über ihm, im Kampf wie in der Ruhe, die PP als Kampfespegel dazu mit jedem Treffer; die Stufen des Rauschs bringen Strafen, Psi Risiko und Glimmer, bleibt Ninkasi zu lange nüchtern, dürstet sie; Magie lebt von leichtem Pegel, Psi von hohem, Mischbuilds müssen ihren Rausch planen; im Einzelnen in [Stoffwechsel.md](Stoffwechsel.md)
+ Waffen und Rüstung verlieren nur unter Umständen an Haltbarkeit, durch besondere Wirkungen wie Säure: einfache Treffer nutzen Rüstung nie ab, gewöhnlicher Gebrauch Waffen nur in seltensten Fällen, denn Pflege als Pflichtarbeit soll es nicht geben (anders als in Brogue); Säure trifft sie nur mäßig, Leder ist gegen sie unempfindlich, und Säureschutz ist leicht zu bekommen (siehe [Brauen.md](Brauen.md), Absud); ein Stück kann mehrere Verzauberungen und Anstriche zugleich tragen; gegen den Verschleiß gibt es wirksame Gegenmaßnahmen, die weder schwer noch teuer sind (Pflege über Kennerschaft, siehe [Skills.md](Skills.md), Wahrnehmung, und Reparatur über das Handwerk, siehe [Skills.md](Skills.md), Anlagen und Fallen)
+ Gegenstände wirken nur angelegt, das Gepäck ist Vorrat: Waffen, Rüstung, Schmuck und Zauberstäbe geben ihre Werte und Fähigkeiten erst in der Hand oder am Körper, ein Wechsel kostet Zeit; aus dem Gepäck wird nur getrunken, gelesen, geworfen und verbraucht; Ausnahmen sind passive Wirkungen wie ein Bier, das einmal vor dem Tod bewahrt
+ Rüstung gehört immer zu einer von zwei Familien, leicht oder schwer; das Gewicht ist davon unabhängig ein eigener Wert des Stücks
+ Ein Zauberstab, in der Spielwelt ein verzaubertes Braupaddel, bezahlt seine Fähigkeit mit eigenen Ladungen statt mit den Vorräten der Trägerin; trägt sie zwei gleiche, wird zuerst der zuerst angelegte geleert
+ Fähigkeiten aus Fundstücken: ein angelegter Gegenstand gewährt sie, solange er angelegt ist; ein Lehrstück (Schriftrolle, HACCP-Aushang) lehrt sie dauerhaft, gelernt ist gelernt; daneben gibt es Verbrauchsgegenstände, die einmal wirken
+ Brausystem mit Zutaten, Kulturen und Rezepten, im Einzelnen in [Brauen.md](Brauen.md)
+ Brauen ist die einzige Herstellung von Bier, Elixieren und Giften; Elixiere und Gifte entstehen als Absud, dessen Gärung die Magie lenkt (siehe [Brauen.md](Brauen.md), Absud); Bauen und Reparieren gehören zum Handwerk; Brauen kann jede Ninkasi von Anfang an (siehe [Skills.md](Skills.md), Brauen)
+ Gebraut wird an festen Altären (Braukessel) oder in mobilen Kesseln
+ Brauen ist ein Rätsel ohne Pflichtarbeit: ein Sud kostet so viel Zeit wie eine gewöhnliche Aktion und beginnt nur außerhalb des Kampfes, Ninkasi steht nicht wartend am Kessel
+ Kessel in Tiers nach Material, von Holz mit heißen Steinen bis Edelstahl (siehe [Brauen.md](Brauen.md), Kessel)

Umsetzung: teilweise, siehe [Wesen.md](Wesen.md), Stoffwechsel; siehe [Wirkungen.md](Wirkungen.md), Fähigkeiten; siehe [Gegenstaende.md](Gegenstaende.md), Inventar, das Brausystem über [Brauen.md](Brauen.md); offen: Rest des Brausystems, Ladungen der Zauberstäbe, Lesen mit Ziel, Reparatur

## Zeit und Tempo

+ Ein Tick der Weltuhr ist die Norm: So lange dauert ein Schritt oder ein Angriff eines normal schnellen Wesens
+ Jedes Wesen hat ein eigenes Tempo für Bewegen und für Kampfaktionen; daran hängt, wer wem davonlaufen kann
+ Ninkasi ist zu Beginn zu Fuß etwa ein Fünftel langsamer als ein normal schnelles Wesen und im Kampf gleich schnell: Einem normal schnellen Gegner kann sie anfangs nicht davonlaufen, einem sehr langsamen schon; Skills machen sie schneller, bis sie spät auch normal schnellen Wesen davonläuft
+ Die Waffe bestimmt das Tempo des Angriffs: schnelle wie die Fäuste brauchen etwa die halbe Zeit, Zweihänder die Norm; mehr Schläge heißt mehr Würfe und mehr Wirkungen beim Treffer (etwa eine Blutung, die sich stapelt), ein einzelner Schlag wiegt dafür weniger und prallt eher an Rüstung ab; schwere Waffen schlagen durch
+ Sprint: Jede Ninkasi hat ihn von Anfang an als angeborene Fähigkeit (siehe [Charakter.md](Charakter.md), Skills); er beginnt ohne Zeit, macht für eine Weile das Bewegen schneller und hat eine Abklingzeit; solange er wirkt, steigt der Stoffwechsel; er hilft gegen viele Gegner, nicht gegen alle
+ Der Sprint ist vorerst die einzige Aktion ohne Zeit; zwischen zwei Aktionen mit Zeit gibt es höchstens eine ohne
+ Alle anderen Aktionen kosten Zeit: Trinken und Werfen etwa die Norm, der Waffenwechsel nach den Stücken, die ab- und angelegt werden (vom Tausch zweier Dolche bis zum Wechsel vom Zweihänder auf Schwert und Schild), eine Tür etwas mehr als der Schritt; diagonale Schritte kosten so viel wie gerade, das ist taktisch nutzbar
+ Manche Aktionen beginnen nur außerhalb eines Kampfes
+ Abklingzeiten laufen in Weltzeit, nicht in eigenen Aktionen: Schnelle Waffen beschleunigen nicht nebenbei alle Fähigkeiten
+ Eine Abklingzeit, die länger als ein Kampf dauert, macht eine Fähigkeit zu einer für einmal je Kampf; sie darf dafür entsprechend mächtig sein
+ Betäubung schiebt die nächste Aktion des Ziels hinaus; Kontrollwirkungen wirken bei Wiederholung schwächer, bis eine Weile ohne sie vergangen ist, damit niemand dauerhaft festgehalten wird
+ Rüstung bremst nach ihrem Gewicht: Angelegt zählt sie nicht zur Last, sondern verlangsamt alle Aktionen gleichmäßig, je schwerer, desto mehr, schwere Rüstung je Kilo stärker als leichte; im Gepäck ist sie Last wie alles andere. Skills für leichte und schwere Rüstung lassen das Gewicht leichter wirken und mindern den Abzug aufs Ausweichen; bei voller Spezialisierung bremst leichte Rüstung kaum noch, schwere spürbar weniger, aber nie gar nicht
+ Magie in zwei Arten: Kampfzauber etwa so schnell wie ein Wurf; Rituale sind lange Aktionen, die nur außerhalb des Kampfes beginnen und dafür mächtig oder lange wirken
+ Fernkämpfer bewegen sich oder schießen, nie beides zugleich; ihr Fernangriff hat eine Abklingzeit oder begrenzte Munition, bei Schützen beides; so wechseln sie zwischen Schießen und Ausweichen und halten Ninkasi nicht dauerhaft auf Abstand
+ Wesen fliehen nur vor Langsameren
+ Durchschaubar: Ninkasis eigene Kosten, Restdauern und Abklingzeiten zeigt die Oberfläche auf eine Zeiteinheit genau, ebenso Zustände, die sie anderen zugefügt hat; das Tempo anderer Wesen steht in Worten in ihrer Beschreibung (siehe [Oberflaeche.md](Oberflaeche.md), Seitenleiste)
+ Handeln mehrere Wesen dicht hintereinander, zeigt die Animation sie nacheinander (siehe [Animationen.md](Animationen.md), Entschieden)

Umsetzung: teilweise, siehe [Architektur.md](Architektur.md), Zeitmodell; siehe [Wirkungen.md](Wirkungen.md), Kontrolle; siehe [Gegenstaende.md](Gegenstaende.md), Ausrüstung; Rüstung, Türen und Waffenwechsel mit Probewerten, Fernkämpfer wechseln im Probeinhalt zwischen Schießen und Ausweichen, Rituale nur außerhalb des Kampfes über die Bedingung `ausser_kampf`; der Sprint ist angeboren (Zahlen in [Entwicklung.md](Entwicklung.md), Grundgerüst); offen: die Zahlen mit dem Inhalt, Normierung in [Systemausbau.md](Systemausbau.md), Punkt 10

## Charakter

+ Charaktererstellung, Eigenschaften, Skills und EP: siehe [Charakter.md](Charakter.md)

Umsetzung: siehe [Wesen.md](Wesen.md), Skills und Lernen

## Gegner

+ Mikroorganismen verschiedener Art
+ Betriebskontrolleure
+ Abstinenzler
+ Bosse am Ende jedes Kapitels, Sobrietas am Ende größerer Bögen: siehe [Spielverlauf.md](Spielverlauf.md), Bosse
+ Stoff für Bosse, Figuren und lästige Kleingegner aus der babylonischen Literatur (Ḫumbaba, Skorpionmenschen, Dämonen, Ungeziefer im Keller): siehe [Fundus.md](Fundus.md)
+ Vorschlag, noch nicht bestätigt: Hefen ambivalent, Milchsäurebakterien, Essigbakterien und Schimmel als Verderber
+ Idee, noch nicht bestätigt: Mikroorganismen teilen sich, ausgehend von einer Mutterzelle
+ Bakterien: Zweiteilung in zwei gleiche Zellen, schnelles Wachstum (Milchsäure, Essig, Fäulnis)
+ Hefen: Sprossung, die Mutterzelle bleibt und sprosst weiter; Kulturhefe als möglicher Verbündeter, wilde Hefe (Brettanomyces) als Verderber
+ Schimmel: kaum beweglich, Myzel wächst Feld für Feld, setzt beim Tod Sporen frei (Vorbild: Flechte in Brogue)
+ Zerfall: aus den Resten besiegter Mikroorganismen entstehen neue, lästige Wesen (zweite Phase eines Kampfes)
+ Biofilm: Kolonie, die sich gemeinsam panzert, einzeln schwach, im Verbund zäh
+ Endosporen: ruhende Bakterien, erwachen später (Wärme, Feuer)
+ Protozoen und Amöben: einzelne Jäger, die andere Mikroorganismen fressen
+ Gegner haben eine Stärke auf einer festen Skala von Futter bis Elite, gemessen an der Ninkasi zu Beginn; ein gewöhnlicher Gegner ist allein nie ebenbürtig, gefährlich wird die Menge, und selbst eine Elite bleibt allein knapp schlagbar
+ Mit jeder Stärke wächst die Gefahr ungefähr auf das Doppelte, die EP wachsen mit; Stärke kommt aus Leben und Schaden, nicht aus der Trefferchance, die bleibt den Skills

Umsetzung: teilweise, siehe [Entwicklung.md](Entwicklung.md), Probeinhalt; siehe [Wesen.md](Wesen.md), KI; Stärke siehe [Wesen.md](Wesen.md), Normierung; Teilung, Sprossung, Myzel, Zerfall und Bossphasen gehen aus Daten, siehe [Wirkungen.md](Wirkungen.md), Effektsystem; offen: die Mikroorganismen und Bosse als Inhalt

## Licht und Wahrnehmung

+ Licht ist Spielmechanik, Stimmung ein Nebeneffekt
+ Ebenen sind je nach Plan des Laufs hell oder dunkel; kein Wechsel von Tag und Nacht, weil Warten auf Dunkelheit das Rasten belohnte; später vielleicht helle Räume und dunkle Gänge auf derselben Ebene
+ Lichtquellen leuchten in einem Umkreis und werden zum Rand hin schwächer: Wandfackeln, Feuer, getragene Laternen; Kontrolleure tragen Taschenlampen
+ Helligkeit in fünf Stufen, so fein, dass mehr als hell, mittel und dunkel entsteht, und so grob, dass man jeden Unterschied bemerkt; nur die finsterste verbirgt ganz, die übrigen begrenzen die Sicht und machen das Schleichen stufenweise leichter
+ Ninkasi sieht zu Beginn deutlich weniger weit als ein gewöhnlicher Gegner und wird zuerst gesehen; schon wenige Stufen Fernsicht drehen das um
+ Im Finstern sieht man nur aus nächster Nähe, Ninkasi als Göttin etwas weiter als Sterbliche; Nachtsicht und Fernsicht kommen als Skills
+ Wer Licht trägt, sieht weiter und wird selbst von weitem gesehen
+ Manche Wesen spüren ihre Beute ohne Licht aus der Nähe, wie einen Geruch: entlang von allem, was offen ist, und gedämpft auch durch Wände und geschlossene Türen, die viel mehr Weite kosten als offene Felder; ungedämpft durch Wände und über Entfernung reichen erst eigene Sinne wie Telepathie
+ Wer Ninkasi aus den Augen verliert, folgt ihrer Spur, bis sie zu alt oder Ninkasi zu weit fort ist; Heimlichkeit hilft auch dagegen

Umsetzung: teilweise, siehe [Welt.md](Welt.md), Licht, [Welt.md](Welt.md), Duft und [Wesen.md](Wesen.md), Wahrnehmung; offen: Licht ein- und ausschalten, weitere Sinne

## Technik

+ Läuft im Browser (HTML, CSS, JavaScript)
+ Eine Fassung auf itch.io liefe ebenso im Browser, ohne Verpacken
+ Karte auf Canvas, Oberfläche und Effekte als HTML/CSS darüber
+ Effekte wie schwebende Krit-Zahlen (größer, anders gefärbt) per CSS-Animation
+ rot.js für Dungeon-Erzeugung, Sichtfeld, Wegfindung, Zufall mit Startwert, Zugreihenfolge
+ Keine Spiele-Engine, kein Build-Schritt
+ Spiellogik getrennt von der Anzeige
+ Modularität, Flexibilität und Erweiterbarkeit gehen vor einfachem Code; lesbar bleibt er durch ausdrückliche Namen und Kommentare (siehe CLAUDE.md)
+ Läufe aus Startwert und Befehlsliste reproduzierbar, Inhalte als Daten, Zeitmodell mit Aktionskosten
+ Kamera mit Scrollen, Tile-Größe einstellbar
+ Texte zweisprachig über Sprachdateien, Textkorpus für erzeugte Texte
+ Details: [Architektur.md](Architektur.md) und die übrigen technischen Dokumente (Übersicht in CLAUDE.md), [Texte.md](Texte.md)

Umsetzung: siehe [Architektur.md](Architektur.md), Grundsätze

## Tileset

+ Pixelart in Draufsicht, in mehreren Größen; Claude zeichnet die Tiles
+ Echter Inhalt kommt gleich als Tile ins Spiel, nicht als Zeichen
+ Stil, Palette, Regel für Tiles, Pixeldaten und Ablauf verbindlich in [Tileset.md](Tileset.md)

Umsetzung: siehe [Tileset.md](Tileset.md), Pixeldaten

## Design

+ Tonfall: bis ins Mark sarkastisch, schwarzer Humor, düster, blutig, mit einer guten Portion Sex/Pornographie
+ Farbwelt: Biertöne, Edelstahl, Kupfer, Stein
+ Dazu eine eigene Palette Signalfarben
+ Palette der Tiles festgelegt: `grafik/palette.js`, siehe [Tileset.md](Tileset.md)
+ Schriften: eine Schwabacher nur für das Titelbild, große Überschriften und die wenigen Verse des Spruchs im Titel, mit der deutschen Anmutung alter Bierkrüge und Kneipenschilder; ihre gebrochenen Formen sind für Fließtext zu schwer und werden dort nie verwendet; jede Schrift steht unter einer freien Lizenz, bis eine Schwabacher gewählt ist, steht die Fraktur UnifrakturMaguntia an ihrer Stelle
+ Korpustexte (außer dem Spruch im Titel) und Chronik in IBM Plex Serif, damit lange Lektüre ruhig bleibt
+ Oberfläche in IBM Plex Sans, Log, Eingabe und Zahlen in IBM Plex Mono; alle drei aus derselben Familie, damit das Schriftbild einheitlich wirkt
+ Mehr Schriften sind nicht vorgesehen

Umsetzung: teilweise, siehe [Tileset.md](Tileset.md), Artstyle-Fibel, und [Anzeige.md](Anzeige.md), Oberfläche (Schriften); offen: Signalfarben, die Schwabacher, große Überschriften außerhalb des Titels

## Offen

+ Magie im Detail: welche Wirkungen über die Zeit (Schaden, Flächen, Segen und Fluch, Beschwörung)
+ Welche Aktionen einen Mindestpegel verlangen
+ Unterschiede der Mikroorganismen ausarbeiten (Hefen, Bakterien, Schimmel, weitere Gruppen)
+ Dienste des Hubs im Detail
+ Ob der Pegel beeinflusst, wie weit Ninkasi im Dunkeln sieht
