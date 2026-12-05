# Battle Ninkasi - Skills

Stand: 2026-12-05

Mitprüfen bei Änderungen: [Charakter.md](Charakter.md), [Wesen.md](Wesen.md), [Welt.md](Welt.md), [Gegenstaende.md](Gegenstaende.md), [Wirkungen.md](Wirkungen.md), [Texte.md](Texte.md), [Brauen.md](Brauen.md), [Stoffwechsel.md](Stoffwechsel.md), [Entwicklung.md](Entwicklung.md)

Dieses Designdokument ist der Skillkatalog im Entwurf, die Vision eines tiefen Skillsystems für Ninkasi. Die Regeln des Systems (Aufbau, Kosten, Wirkung, Fähigkeiten) stehen in [Charakter.md](Charakter.md), Skills.

Form: Die Kategorien ordnen nach Themen, nicht nach Eigenschaften. Jedes Set nennt seine primäre und sekundäre Eigenschaft, woraus es lernt und was seine Tiers bewirken; ein Set hat einen bis vier Tiers. Die Wirkungen stehen in Worten und Verhältnissen; geratene Zahlen stehen als Probewerte in [Systemausbau.md](Systemausbau.md), Punkt 20, bis der Skill umgesetzt ist, danach im Grundgerüst in `daten/skills.js` (siehe [Entwicklung.md](Entwicklung.md), Grundgerüst). Alle Wirkungen sind erste Einschätzungen und werden in Arena und Simulation balanciert.

## Vorbilder

+ Die Vorbilder des Skillsystems stehen in [Charakter.md](Charakter.md), vorne; das primäre ist EVE Online
+ Umfang zum Vergleich (aus der Erinnerung, ungefähr): Dungeon Crawl Stone Soup rund 30 Skills, Skyrim 18 Skills mit rund 250 Perks, Caves of Qud rund 25 Bäume mit rund 100 Kräften, EVE Online rund 500 Skills, Path of Exile über 1000 Knoten mit wenigen Keystones; die Tiers hier entsprechen am ehesten den Perks in Skyrim
+ Vorbilder einzelner Sets stehen bei ihrer Kategorie

## Umfang

+ Der Katalog ist groß und darf es sein: die Zielzahl (in [Systemausbau.md](Systemausbau.md), Punkt 20) ist ein Mindestmaß, gezählt ohne die Sets späterer Epochen, mehr Sets sind willkommen
+ Ein Lauf erreicht nur einen kleinen Teil des Katalogs; der Katalog ist die Grundlage zum Planen von Builds, nicht das Ziel eines Laufs (Vorbild EVE Online)
+ Zuerst entstehen die Sets, deren Systeme stehen, voran die Kernsets der Archetypen; Sets, die ein noch fehlendes System brauchen (Gespräch, Handel, Begleiter, Schlösser, Anlagen, Rest des Brausystems), und Sets späterer Epochen folgen danach
+ Gegen die Uhren des Spiels (Durst, nachrückende Gegner) gibt es Skills, aber sie kosten doppelten Rang und nehmen den Druck nie ganz: wer EP lieber in Zeit als in Stärke steckt, darf es
+ Kein Skill gibt Glück oder einen neuen Wurf: der Zufall fällt nicht neu aus, auch nicht beim Zeitblinzeln (siehe Psi)

Umsetzung: offen, Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 20

## Archetypen

Die Archetypen aus [Spielverlauf.md](Spielverlauf.md), Was zwei Läufe unterscheidet, mit ihren Kernsets; sie sind Beispiele und Prüfsteine der Machtkurve, keine Klassen:

+ Brauserkerin: Nahkampf allgemein, Wuchtwaffen, Zweihand, Spezialisierung Braupaddel, Schwere Rüstung, Zähigkeit, Rauschkraft, Kampftrinken, Standfestigkeit, Bierbauch
+ Meuchelmörderin: Nahkampf allgemein, Kurze Klingen, Spezialisierung Dolch, Schleichen, Präzision, Bestreichen, Leichte Rüstung, Ausweichen, Werfen
+ Jägerin: Fernkampf allgemein, Spannwaffen, Spezialisierung Bogen, Fernsicht, Dauerlauf, Leichte Rüstung; das Tier mit Wesenskunde allgemein, Tiere und Führung, sobald es Begleiter gibt
+ Brau-Magierin: Magie allgemein, Bann, Zerstörung, Alchemie, Werfen, Klarer Kopf, Meditation, Brauen allgemein
+ Rausch-Seherin: Psi allgemein, Kontrolle, Furcht, Selbstbeherrschung, Schärfe, Rauschgeist, Kampfrausch, Abschirmen
+ Allen gemeinsam sind die günstigen Sets des Körpers und der Wahrnehmung (Zähigkeit, Dauerlauf, Fernsicht, Kennerschaft, Fallengespür)

Umsetzung: teilweise, siehe [Entwicklung.md](Entwicklung.md), Grundgerüst und Probeinhalt (die Archetypen als Muster der Arena; ihre Sets entstehen nach [Systemausbau.md](Systemausbau.md), Punkt 20)

## Körper und Bewegung

### Zähigkeit

+ Eigenschaften: Körperlichkeit, sekundär Trinkfestigkeit
+ Lernt aus: erlittenem Schaden
+ Mehr LP, über alle Tiers bis etwa das Dreifache des Startwerts
+ Die Regeneration der LP gehört zur Rauschheilung (siehe Stoffwechsel und Pegel), als Versuch
+ Vier Tiers, jeder gleich viel mehr LP im Verhältnis; die Tiers vervielfachen sich, so bleibt auch der teure göttliche Tier spürbar

### Letzter Stand

+ Ein tödlicher Treffer lässt Ninkasi mit 1 LP stehen
+ Ein eigenes Set mit nur einem Tier, nicht Teil der Zähigkeit
+ Offen: Eigenschaften und Lernanlass; wie oft er greift (eine Chance, die mit der Stufe wächst, eine Abklingzeit in Spielzeit oder beides; "einmal je Ebene" ist wenig nachvollziehbar); ohne Abklingzeit darf die Chance nie sicher werden, sonst wäre Ninkasi unsterblich; was die Stufen unterscheidet

### Dauerlauf

+ Eigenschaften: Gewandtheit, sekundär Körperlichkeit
+ Lernt aus: Entkommen
+ Bewegen wird schneller: Ninkasi beginnt etwa ein Fünftel langsamer als ein normal schnelles Wesen, die unteren Tiers holen das auf, die oberen machen sie schneller als normal schnelle Wesen (siehe [Grundlagen.md](Grundlagen.md), Zeit und Tempo)
+ Vier Tiers, jeder macht gleich viel schneller: Lehrling und Geselle holen den Rückstand auf, Meister und göttlich machen schneller als normal schnelle Wesen; Wasser gehört zum Schwimmen

### Sprint

+ Eigenschaften: Gewandtheit, sekundär Trinkfestigkeit
+ Lernt aus: Entkommen
+ Verbessert die angeborene Grundfähigkeit: stärker, länger, kürzere Abklingzeit, weniger Mehrverbrauch des Stoffwechsels
+ Tiers: Lehrling stärker, Geselle länger, Meister kürzere Abklingzeit, göttlich beendet der Sprint Festhalten und Verlangsamung

### Schwimmen

+ Eigenschaften: Körperlichkeit, sekundär Gewandtheit
+ Lernt aus: Entkommen im Wasser (Tag `wasser`)
+ Tiefes Wasser zieht mit der Strömung und lässt Last und Gepäck nicht in Ruhe (Idee in [Ausblick.md](Ausblick.md), Flüssigkeiten und Gase); das Set macht Ninkasi dort sicher
+ Tiers: Lehrling die Strömung versetzt seltener, Geselle die Last zieht weniger hinunter und weniger treibt ab, Meister im Wasser so schnell wie zu Fuß

### Tragen

+ Eigenschaften: Körperlichkeit, sekundär Gewandtheit
+ Lernt aus: nur freien EP
+ Mehr Tragkraft, über alle Tiers etwa das Doppelte; die Last bremst weniger, bei voller Spezialisierung etwa halb so stark
+ Tiers: Lehrling und Geselle mehr Tragkraft, Meister die Last bremst halb so stark

### Leichte Rüstung

+ Eigenschaften: Gewandtheit, sekundär Körperlichkeit
+ Lernt aus: Rüstung, wenn ein leichtes Stück den Schaden mindert
+ Gefühltes Gewicht und Verlangsamung sinken; bei voller Spezialisierung bremst leichte Rüstung kaum noch
+ Der Abzug aufs Ausweichen sinkt, bei voller Spezialisierung fast auf null
+ Tiers: Lehrling weniger Gewicht und Verlangsamung, Geselle weniger Abzug aufs Ausweichen, Meister bremst kaum noch

### Schwere Rüstung

+ Eigenschaften: Körperlichkeit, sekundär Trinkfestigkeit
+ Lernt aus: Rüstung, wenn ein schweres Stück den Schaden mindert
+ Gefühltes Gewicht und Verlangsamung sinken; bei voller Spezialisierung bremst schwere Rüstung spürbar weniger, aber nie gar nicht
+ Der Abzug aufs Ausweichen sinkt nur etwas; so bleibt die Wahl zwischen Panzern und Ausweichen (Vorbild Caves of Qud)
+ Tiers: Lehrling weniger Gewicht, Geselle weniger Verlangsamung, Meister etwas weniger Abzug aufs Ausweichen, göttlich schützt schwere Rüstung auch gegen Krits

Umsetzung: teilweise, siehe [Wesen.md](Wesen.md), Skills und Lernen; Zähigkeit und Dauerlauf im Grundgerüst (siehe [Entwicklung.md](Entwicklung.md), Grundgerüst); offen: Letzter Stand, Lernanlass Entkommen, Sprint, Schwimmen (mit dem tiefen Wasser), Tragen, Rüstungsskills, Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 20

## Stoffwechsel und Pegel

Die Kategorie hält alle Skills, die den Stoffwechsel verändern: Abbau des Pegels, Strafen des Rauschs, die Kurven der Regeneration aller drei Vorräte und die Abwehr gegen das, was im Körper wirkt. Magie und Psi verweisen für ihre Vorräte hierher. Wer im Rausch kämpft, lernt daraus (Lernanlass Berauscht).

### Leber

+ Eigenschaften: Trinkfestigkeit, sekundär Körperlichkeit
+ Lernt aus: nur freien EP, Trinken ist nichts Bewältigtes
+ Der Pegel baut schneller ab, über alle Tiers etwa doppelt so schnell; zweischneidig und bewusst einfach: hilft Magie, schadet Psi, ob man sie lernt, entscheidet der Build
+ Zwei Tiers

### Standfestigkeit

+ Eigenschaften: Trinkfestigkeit, sekundär Gewandtheit
+ Lernt aus: Berauscht
+ Mildert die Strafen des Rauschs (Torkeln, Fehlschläge, Filmriss), ohne die Schwellen zu verschieben; so bleibt, was an den Schwellen hängt (Mindestpegel, Regeneration der PP), wo es ist, und der Rausch wird nur weniger gefährlich
+ Die Hebel stehen: die Chancen von Torkeln, Danebenschlagen und Fehlschlägen lassen sich senken (siehe [Wesen.md](Wesen.md), Stoffwechsel, und [Wirkungen.md](Wirkungen.md), Fähigkeiten), die des Filmrisses ebenso
+ Tiers: je eine Strafe des Rauschs, Lehrling Torkeln milder, Geselle seltener Fehlschläge, Meister seltener Filmriss, göttlich Ortsgedächtnis: nach einem Filmriss bleibt die Karte der Ebene, vergessen ist nur, was sich in der verlorenen Zeit verändert hat

### Rauschheilung

+ Eigenschaften: Trinkfestigkeit, sekundär Körperlichkeit
+ Lernt aus: Berauscht
+ Das Optimum der Regeneration der LP wandert zu höherem Pegel, höhere Tiers heben auch die Rate; ein höherer Tier lässt die LP auch im Kampf regenerieren, wo sie sonst ruhen (siehe [Stoffwechsel.md](Stoffwechsel.md), Regeneration)
+ Tiers: Lehrling und Geselle verschieben das Optimum, Meister hebt die Rate

### Klarer Kopf

+ Eigenschaften: Klugheit, sekundär Trinkfestigkeit
+ Lernt aus: Berauscht
+ MP regenerieren auch bei mittlerem Pegel noch gut, die Kurve wandert zu höherem Pegel; erleichtert Mischbuilds aus Magie und Rausch
+ Zwei Tiers, jeder verschiebt die Kurve

### Rauschgeist

+ Eigenschaften: Sinnlichkeit, sekundär Trinkfestigkeit
+ Lernt aus: Berauscht
+ PP schwinden außerhalb des Kampfes weniger, im Kampf bringt jeder Treffer bei hohem Pegel mehr; ein höherer Tier lässt den Gewinn schon bei niedrigerem Pegel beginnen
+ Tiers: Lehrling weniger Schwund, Geselle mehr Gewinn bei hohem Pegel, Meister der Gewinn beginnt bei niedrigerem Pegel

### Abwehr

+ Eigenschaften: Trinkfestigkeit, sekundär Körperlichkeit
+ Lernt aus: erlittenem Schaden durch Gift und Alkohol
+ Mehr Widerstand gegen Gift und Alkohol, später gegen Infektion, sobald es sie als Zustand gibt; nie volle Immunität (siehe Kampf, Verteidigung)
+ Widerstand gegen äußere Schadensarten gehört zu Kampf, Verteidigung, gegen Magie und Psi in die eigenen Kategorien; mehr Schaden einer Art gehört zu dem, der ihn austeilt
+ Tiers: Lehrling und Geselle mehr Widerstand, Meister wirkt auch gegen Infektion

### Kampftrinken

+ Eigenschaften: Trinkfestigkeit, sekundär Gewandtheit
+ Lernt aus: Berauscht
+ Das Trinken mitten im Kampf, das Brot der Bier-Göttin: schneller und wirksamer
+ Tiers: Lehrling Trinken kostet weniger Zeit, Geselle aus einem Gefäß in der Hand trinken, ohne es erst aus dem Gepäck zu holen, Meister ein zweiter Schluck in derselben Aktion, Göttlich Getrunkenes wirkt im Kampf stärker

### Kampfrausch

+ Eigenschaften: Trinkfestigkeit, sekundär Sinnlichkeit
+ Lernt aus: Berauscht
+ Die Göttin berauscht sich am Kampf selbst: jeder Treffer, ausgeteilt wie erlitten, hebt den Pegel ein wenig; für Psi-Zauberinnen und Psi-Kämpferinnen, auch wenn Brand vorhanden ist, damit sie ihren Pegel ausschöpfen und seltener in Engpässe geraten (siehe [Brauen.md](Brauen.md), Brauen und Pegel)
+ Tiers: Lehrling Treffer heben den Pegel, Geselle mehr je Treffer, Meister im Kampf baut der Pegel nicht ab

### Rauschkraft

+ Eigenschaften: Trinkfestigkeit, sekundär Körperlichkeit
+ Lernt aus: Berauscht mit dem Tag `nahkampf`
+ Die körperliche Seite zur Ekstase (siehe Psi), für die Brauserkerin
+ Tiers: Lehrling Nahkampfschaden steigt mit dem Pegel, Geselle auch der Rückstoß, Meister im hohen Rausch spürt Ninkasi Schmerz später und Betäubung hält kürzer

### Fontäne

+ Eigenschaften: Trinkfestigkeit, sekundär Körperlichkeit
+ Lernt aus: Wirkung mit dem Tag `fontaene`
+ Die Bier- und Brandfontäne ist eine Fähigkeit aus der Welt: Getrunkenes im Kegel speien, kostet Pegel; das Set macht sie wirksamer
+ Tiers: Lehrling größerer Kegel, Geselle weniger Pegel als Kosten, Meister das Gebraute wirkt mit, ein Trank wird gespien

### Bierbauch

+ Eigenschaften: Trinkfestigkeit, sekundär Körperlichkeit
+ Lernt aus: erlittenem Schaden, solange der Pegel über einer Schwelle liegt
+ Im Rausch spürt Ninkasi nichts: Ein Teil des Schadens senkt den Pegel statt der LP, die Tank-Spielweise der Bier-Göttin (Vorbild Mind over Matter in Path of Exile)
+ Der Preis liegt im Pegel selbst: Wer viel einsteckt, wird schnell nüchtern, verliert Psi und Rauschkraft und kommt dem Durst näher
+ Tiers: Lehrling ein Teil des Schadens geht auf den Pegel, Geselle ein größerer Teil, Meister weniger Pegel je abgefangenem Schaden, göttlich auch Krits

### Durststrecke

+ Eigenschaften: Trinkfestigkeit, sekundär Körperlichkeit
+ Lernt aus: nur freien EP
+ Ein Skill gegen die Uhr des Dursts (siehe [Stoffwechsel.md](Stoffwechsel.md), Durst), mit doppeltem Rang; Ninkasi dürstet weiter, nur später und milder
+ Zwei Tiers: Lehrling der Durst wächst langsamer, Geselle seine Strafen sind milder

Umsetzung: offen, Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 20

## Wahrnehmung

Die Kategorie hält die eigenen Sinne der Göttin: Sehen, Spüren und Hören in der Nähe, nie durch Wände, dazu Fallen entdecken, Unbekanntes erkennen und als Gegenstück das Schleichen und die Unauffälligkeit. Orten über Entfernung und durch Wände, Hellsicht und Telepathie sind Fähigkeiten aus der Welt und gehören zu Magie und Psi. Wer Gefahr früh wahrnimmt, lernt daraus (Lernanlass Erspäht: ein Wesen wahrgenommen, bevor es Ninkasi bemerkt hat; die Art des Wahrnehmens entscheidet, welcher Skill lernt).

### Fernsicht

+ Eigenschaften: Sinnlichkeit, sekundär Gewandtheit
+ Lernt aus: Erspäht in der Ferne
+ Ninkasi beginnt knapp unter der Sichtweite eines gewöhnlichen Gegners und wird zuerst gesehen; schon wenige Lehrlingsstufen drehen das um, mit vertretbarem Aufwand sieht sie etwa doppelt so weit wie ein gewöhnlicher Gegner (siehe [Grundlagen.md](Grundlagen.md), Licht und Wahrnehmung)
+ Darüber bringt mehr Reichweite wenig, weil nur Beleuchtetes zu sehen ist; der göttliche Tier spezialisiert anders: Werte und Ausrüstung eines Wesens auf volle Sichtweite erkennen, weniger Abzug im Fernkampf auf große Entfernung
+ Querlernen zum Fernkampf
+ Tiers: Lehrling leicht weiter, Geselle und Meister bis etwa doppelt so weit wie ein gewöhnlicher Gegner, göttlich wie oben

### Nachtsicht

+ Eigenschaften: Sinnlichkeit, sekundär Trinkfestigkeit
+ Lernt aus: Erspäht im Finstern
+ Ninkasi sieht im Finstern weiter, zuletzt etwa halb so weit wie im Licht, nie ganz; das Licht behält seinen Wert
+ Drei Tiers: Lehrling und Geselle stufenweise weiter, Meister bis zur halben Sichtweite

### Dämmersicht

+ Eigenschaften: Sinnlichkeit, sekundär Klugheit
+ Lernt aus: Erspäht im Dunkeln
+ Ninkasi sieht auf dämmrigen und dunklen Feldern weiter, bis sie sie wie helle sieht
+ Zwei Tiers: Lehrling dämmrig wie hell, Geselle dunkel wie hell

### Gespür für Wesen

+ Eigenschaften: Sinnlichkeit, sekundär Braukunde
+ Lernt aus: Erspäht durch Spüren
+ Ninkasi spürt Wesen in der Nähe ohne Licht und durch Rauch, entlang von allem, was offen ist, wie die Wesen, die schon spüren
+ Zwei Tiers

### Gespür für Schätze

+ Eigenschaften: Sinnlichkeit, sekundär Klugheit
+ Lernt aus: nur freien EP, ein gespürter Gegenstand ist nichts Bewältigtes
+ Ninkasi spürt Gegenstände in der Nähe, entlang von allem, was offen ist
+ Zwei Tiers: Lehrling spürt Gegenstände, Geselle erkennt ihre Art (Waffe, Trank)

### Gespür für Magie

+ Eigenschaften: Sinnlichkeit, sekundär Braukunde
+ Lernt aus: nur freien EP
+ Ninkasi spürt Gegenstände und Wesen mit magischen Wirkungen in der Nähe, entlang von allem, was offen ist
+ Zwei Tiers: Lehrling spürt, Geselle unterscheidet Segen und Fluch

### Lauschen

+ Eigenschaften: Sinnlichkeit, sekundär Gewandtheit
+ Lernt aus: Erspäht durch Hören
+ Die Richtung eines Geräuschs kennt Ninkasi ohne Skill; die Tiers machen das Hören genauer: weiter hören, die Art erkennen ("ein Ork"), die Anzahl ("zwei Orks"), zuletzt gehörte Wesen kurz auf der Karte
+ Lohnt erst, wenn auch Schritte leisen Lärm machen
+ Tiers: Lehrling weiter hören, Geselle die Art, Meister die Anzahl, göttlich gehörte Wesen kurz auf der Karte

### Fallengespür

+ Eigenschaften: Sinnlichkeit, sekundär Klugheit
+ Lernt aus: entdeckten Fallen; das Entdecken bringt einen Teil der EP einer Falle, das Entschärfen den Rest (siehe Anlagen und Fallen)
+ Fallen werden öfter und aus größerer Entfernung entdeckt
+ Tiers: Lehrling öfter, Geselle weiter, Meister eine Warnung, dass in der Nähe eine Falle liegt

### Kennerschaft

+ Eigenschaften: Sinnlichkeit, sekundär Braukunde
+ Lernt aus: jedem erkannten Typ, je Typ einmal, auch beim Erkennen durch Trinken und Benutzen
+ Unbekanntes wird schneller erkannt; ein höherer Tier erkennt beim Aufheben schon die Art ("ein Fluch liegt darauf"), bevor der Typ bekannt ist
+ Sehen, was in einem Stück steckt: Verschleiß, Haltbarkeit, verborgene Eigenschaften und Affixe genauer
+ Pflegen: Waffen und Rüstung nutzen sich langsamer ab, Gegenstände verderben langsamer; einer der wirksamen Wege, Ausrüstung in Schuss zu halten (siehe [Grundlagen.md](Grundlagen.md), Spielkern)
+ Die Wirksamkeit im Gebrauch hebt Kennerschaft nicht, sie gehört den Skills der Waffen und Rüstungen; ein höherer Tier darf verborgene Stärken eines Stücks wecken, die erst wirken, wenn es erkannt ist
+ Später auch für Anlagen: unbekannte Anlagen tragen ein Etikett, Kennerschaft senkt das Risiko des ersten Inbetriebnehmens (mit Anlagen und Fallen)
+ Tiers: Lehrling schneller erkennen, Geselle die Art beim Aufheben, Meister die Pflege, göttlich verborgene Stärken wecken

### Schleichen

+ Eigenschaften: Gewandtheit, sekundär Sinnlichkeit
+ Lernt aus: Hinterhalt
+ Ninkasi wird später bemerkt (Heimlichkeit); ein höherer Tier hinterlässt weniger Duft, Jäger verlieren ihre Spur früher
+ Heimlichkeit ist ein Wert jedes Wesens, Gegner tragen ihn fest in ihren Daten; Fähigkeiten wie "im Schatten verstecken" kommen aus der Welt, Schleichen ist ihre Voraussetzung und macht sie wirksamer
+ Tiers: Lehrling Heimlichkeit, Geselle weniger Duft, Meister Jäger verlieren die Spur früher, göttlich bemerken Zeugen Ninkasi nach einem tödlichen Hinterhalt nicht

### Unauffälligkeit

+ Eigenschaften: Gewandtheit, sekundär Sinnlichkeit
+ Lernt aus: nur freien EP
+ Ein Skill gegen die Uhr der nachrückenden Gegner (siehe [Spielverlauf.md](Spielverlauf.md), Spannungen), mit doppeltem Rang; die Uhr läuft weiter, nur langsamer
+ Tiers: Lehrling Gegner rücken seltener nach, Geselle weniger zugleich, Meister sie erscheinen weiter von Ninkasi entfernt

Umsetzung: teilweise, siehe [Wesen.md](Wesen.md), Wahrnehmung (Sichtweite, Sicht je Lichtstufe und im Finstern, Spüren, Heimlichkeit als Werte mit Modifikatoren), [Welt.md](Welt.md), Gelände (Entdecken) und [Gegenstaende.md](Gegenstaende.md), Unbekanntes (Kennerschaft); offen: alle Skills, Lernanlässe Erspäht und Hinterhalt, Unauffälligkeit auf die nachrückenden Gegner, Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 20

## Kampf

Die breiteste Kategorie, in sechs Unterkategorien: Verteidigung, waffenloser Kampf, Nahkampf mit Waffen, Handhabung, Fernkampf, Schilde, dazu Präzision für alles, was trifft, und Bestreichen für Waffen und Munition. Vorbilder: DCSS (ein Skill je Waffengattung), EVE Online (Grundskill, Waffensystem, Spezialisierung je Typ), Tales of Maj'Eyal (Kampfstile wie Zweihand oder Schild). Rüstung gehört zu Körper und Bewegung, Willenskraft zu Psi.

Gattungen ordnen nach ihrem Prinzip, nicht nach der Epoche: Spätere Waffen (Steampunk, Motoren, Schusswaffen, Science-Fiction, siehe [Spielverlauf.md](Spielverlauf.md), Epochen und Wertschöpfungskette) passen im Nahkampf in dieselben Gattungen und zeigen ihre Epoche über Schadensart und Spezialisierung; im Fernkampf ändert die Epoche die Mechanik und bekommt eigene Gattungen. Gattungen späterer Epochen werden erst mit dem ersten Fund einer solchen Waffe lernbar, damit ein Lauf in Sumer keine Laser-Skills zeigt.

Muster der Tiers einer Gattung, einzelne Sets weichen ab: Lehrling Genauigkeit, Geselle Schaden, Meister Tempo (geringere Kosten des Angriffs), göttlich qualitativ und je Gattung eigen. Waffen tragen Tags für Gattung und Handhabung, über die sie wirken und lernen. Fähigkeiten wie Kopfstoß, Festhalten, Anstürmen, Rundumschlag oder Schildschlag kommen aus der Welt; die Skills sind ihre Voraussetzung und machen sie wirksamer.

Wehrlos: Ein Gegner, der betäubt, gefesselt oder umgeworfen ist, wird sicher und ohne Blocken getroffen, aber nicht von selbst kritisch; der Hinterhalt gegen Ahnungslose bleibt wehrlos und kritisch. Skills dürfen gegen Wehrlose stärker machen. Wer festgehalten wird, ist nicht wehrlos: Er kann sich nicht bewegen und weicht schlechter aus, wehrt sich aber noch (siehe Waffenloser Kampf, Ringen).

### Verteidigung

Jede Schadensart hat ihre Abwehr an genau einer Stelle: Stumpf und Schnitt Rüstung und Zähigkeit (Körper und Bewegung), Gift und Alkohol Abwehr (Stoffwechsel und Pegel), Feuer, Säure, Lauge und Elektrisch die Abhärtung hier, Magie und Psi in ihren Kategorien; neue Schadensarten späterer Epochen (etwa Kälte, Strahlung) bringen ihr eigenes Set mit. Skills geben nie volle Immunität: Spezialisierung, Gegenstände, Buffs und Fähigkeiten nähern den Widerstand zusammen einer Obergrenze, die nur sehr schwer zu erreichen ist; Skills allein tragen etwa die Hälfte. Angeborene Immunität von Gegnern ist Gegnerdesign und bleibt.

#### Ausweichen

+ Eigenschaften: Gewandtheit, sekundär Sinnlichkeit
+ Lernt aus: jedem Angriff, dem Ninkasi ausweicht
+ Lehrling: mehr Ausweichen
+ Geselle: gegen Flächen und Explosionen bleibt Ninkasi bei gelungenem Rettungswurf ganz ohne Schaden statt mit halbem (Vorbild Evasion in D&D)
+ Meister: mehr Ausweichen gegen Geschosse
+ Göttlich: Ausweichschritt, nach einem Ausweichen im Nahkampf tritt Ninkasi ohne Zeit auf ein freies Feld vom Angreifer weg; bricht Umzingelungen
+ Der Abzug der Rüstung aufs Ausweichen gehört den Rüstungsskills (siehe Körper und Bewegung)

#### Reaktion

+ Eigenschaften: Gewandtheit, sekundär Sinnlichkeit
+ Lernt aus: gelungenen Rettungswürfen gegen Wesen (Flächen, Angriffe aus dem Verborgenen); überlebt Ninkasi eine ausgelöste Falle, bringt sie einmal den Teil ihrer EP, den sonst das Entdecken gebracht hätte (siehe Wahrnehmung, Fallengespür)
+ Lehrling: Rettungswurf gegen ausgelöste Fallen
+ Geselle: weniger Schaden durch Fallen
+ Meister: Rettungswurf auch gegen andere Überraschungen, etwa herabfallende Steine oder einen Angriff aus dem Verborgenen
+ Göttlich: beim Auslösen springt Ninkasi auf ein Nachbarfeld, die Falle verpufft
+ Querlernen zu Fallenstellen und Entschärfen (siehe Anlagen und Fallen)

#### Parieren

+ Eigenschaften: Gewandtheit, sekundär Körperlichkeit
+ Lernt aus: jedem Blocken mit einer Waffe
+ Mit einer Nahkampfwaffe in der Hand blockt Ninkasi manchmal einen Nahkampfangriff, nie ein Geschoss; Klingen und Stangen bekommen so eine Rolle in der Verteidigung, auch ohne Schild
+ Lehrling: Chance zu parieren
+ Geselle: höhere Chance
+ Meister: Riposte, nach einem Parieren schlägt Ninkasi mit einer Chance zurück, die mit jeder Stufe steigt; sie kostet keine Zeit, auf eine Riposte folgt keine weitere
+ Göttlich: höhere Chance der Riposte
+ Die Riposte ist ein Auslöser am Skill, eine passive Reaktion ohne eigenen Befehl; eine Fähigkeit aus der Welt wie eine Konterhaltung (für einige Züge kontert jedes Parieren) ist die aktive Fassung, Parieren ihre Voraussetzung

#### Abhärtung

+ Hitze: Feuer; Körperlichkeit, sekundär Trinkfestigkeit
+ Ätzendes: Säure und Lauge, das Brauereithema Reinigungsmittel; Körperlichkeit, sekundär Braukunde
+ Strom: Elektrisch; Körperlichkeit, sekundär Gewandtheit
+ Je drei Tiers: Lehrling und Geselle Widerstand, Meister Folgeschaden wie Brennen oder Verätzen hält kürzer; jedes lernt aus erlittenem Schaden seiner Art

### Waffenloser Kampf

Die Faust ist, was bleibt, wenn die Waffe bricht, und sie soll bis in die Tiefe mithalten: Fäuste wachsen nicht mit der Tiefe wie Fundstücke, das gleichen kräftige Skills und Waffen für die Faust aus (Vorbild der waffenlose Kampf in DCSS, der spät mit Waffen mithält). Waffen für die Faust tragen den Tag `waffenlos` und bleiben so Faustkampf, durch die Epochen: Cestus, Schlagring, Krallenhandschuh, Dampffaust, Energiehandschuh; manche sind extrem schnell und schlagen viel öfter als jede Waffe.

#### Faustkampf

+ Eigenschaften: Körperlichkeit, sekundär Gewandtheit
+ Lernt aus: Wirkung mit dem Tag `waffenlos`
+ Die nüchterne Technik, das Boxen
+ Lehrling: Genauigkeit
+ Geselle: Schaden, kräftig steigend
+ Meister: Kombination, mit einer Chance folgt ein zweiter Schlag; der Skill baut den angeborenen Angriff aus, er gibt keine Fähigkeit
+ Göttlich: die Faust der Göttin ignoriert einen Teil der Rüstung
+ Voraussetzung für den Kopfstoß, eine Fähigkeit aus der Welt (kurz betäubend, mit einer Chance auf Rückschlag gegen Ninkasi selbst)

#### Trunkene Faust

+ Eigenschaften: Trinkfestigkeit, sekundär Gewandtheit
+ Lernt aus: Berauscht mit dem Tag `waffenlos`
+ Was der Pegel sonst bestraft, wird im waffenlosen Kampf zum Vorteil, Gegenstück zur Standfestigkeit; der Faustkampf schlägt öfter, die Trunkene Faust weicht aus und wirft
+ Lehrling: Torkeln gibt Ausweichen, je höher der Pegel, desto mehr
+ Geselle: Tritt, der waffenlose Angriff bekommt mit einer Chance einen zweiten, der zurückstößt; der Skill baut den angeborenen Angriff aus, er gibt keine Fähigkeit
+ Meister: Gegenwurf, weicht Ninkasi einem Nahkampfangriff aus, wirft sie den Angreifer mit einer Chance um, er ist dann wehrlos
+ Göttlich: im Rausch wird die Strafe des Pegels für waffenlose Angriffe zum Bonus

#### Ringen

+ Eigenschaften: Körperlichkeit, sekundär Gewandtheit
+ Lernt aus: Wirkung mit dem Tag `ringen`
+ Voraussetzung für Fähigkeiten aus der Welt: Festhalten (das Ziel kann sich nicht bewegen und weicht schlechter aus) und Griffe, die nur gegen ein festgehaltenes Ziel gehen und es danach wieder freigeben: Gegner werfen (ein Feld weit, danach umgeworfen und damit wehrlos), Würgen, ein Kopfstoß mit mehr Wirkung
+ Tiers: Lehrling Chance des Festhaltens, Geselle Dauer, Meister Schaden und Weite der Griffe, göttlich auch große Wesen halten (braucht eine Größe der Wesen)

### Nahkampf mit Waffen

Drei Schichten: Nahkampf allgemein, vier Gattungen, Spezialisierungen je Waffentyp. Was eine einzelne Waffe besonders macht (schnell oder langsam, Reichweite, Rüstung durchschlagen, schwer zu blocken, trifft alle Nachbarn), tragen ihre Daten; eine Axt ist so eine Klinge mit dem Zielmuster angrenzend, ein Flegel eine Wuchtwaffe, die sich nicht blocken lässt. Zweihändig ist keine Gattung, sondern Handhabung. Ein Stich mit dem Dolch lernt Nahkampf, kurze Klingen, Dolch und die Handhabung, die EP teilen sich gleich.

#### Nahkampf allgemein

+ Eigenschaften: Körperlichkeit, sekundär Gewandtheit
+ Lernt aus: Wirkung mit dem Tag `nahkampf`
+ Zwei Tiers: Lehrling Genauigkeit, Geselle etwas Schaden für alles im Nahkampf
+ Voraussetzung für jede Gattung; die Tiefe liegt in den Gattungen, die allgemeine Fertigkeit bleibt billig

#### Gattungen

Muster: Lehrling Genauigkeit, Geselle Schaden, Meister Tempo, göttlich wie bei der Gattung.

+ Kurze Klingen: Gewandtheit, sekundär Sinnlichkeit; schnell, Krit, Hinterhalt, die Meuchelmörderin; Hopfenmesser, Dolch, Sichel, später Vibromesser; göttlich mehr Krit gegen Wehrlose und Ahnungslose, zusammen mit Wurf und Betäubung eine eigene Kette
+ Lange Klingen: Gewandtheit, sekundär Körperlichkeit; Schaden, Parieren, die Fechterin; Schwert, Säbel, Zweihänder (mit Zweihand), später Kettensäge; göttlich lässt ein Krit bluten; Querlernen zum Parieren
+ Wuchtwaffen: Körperlichkeit, sekundär Trinkfestigkeit; stumpf, langsam, viel Schaden, die Brauserkerin; Schöpfkelle, Fasshammer, Streitkolben, Braupaddel, später Dampfhammer und Elektroschlagstock; göttlich betäubt ein Krit kurz, betäubt ist wehrlos
+ Stangenwaffen: Gewandtheit, sekundär Klugheit; Reichweite und Abstand halten als Taktik; Maischegabel, Speer, Hellebarde, später Bajonett und Energielanze; göttlich wird zuerst getroffen, wer in die Reichweite tritt

#### Spezialisierungen

+ Je Waffentyp ein oder zwei Tiers, wirksam nur für Waffen mit dem Tag ihres Typs
+ Voraussetzungen: der erste Tier die Gattung im Gesellen-Tier auf Stufe 3, der zweite die Gattung im Meister-Tier auf Stufe 3; so kommt sie früh genug, um einen Fund zu nutzen, ist aber nicht der erste Kauf
+ Der Rang folgt dieser Stellung, nicht dem Tier im eigenen Set: der erste Tier kostet wie ein Geselle, der zweite wie ein Meister
+ Jede bringt mehr Schaden und einen eigenen Kniff, etwa Dolch (mehr Kritfaktor im Hinterhalt), Braupaddel (Rundumschlag und Anstürmen stärker), Schöpfkelle (schöpft Flüssigkeit vom Boden und schleudert sie)
+ Sie entstehen mit den Waffen des Inhalts, der Katalog legt nur das Muster fest
+ Hinterhalt: Schleichen bringt Ninkasi ungesehen heran (siehe Wahrnehmung), die Waffe bestimmt, was er anrichtet (kurze Klingen, Spezialisierung Dolch); kein eigenes Set

### Handhabung

Quer zu den Gattungen: Eine Waffe lernt beide Seiten, das Braupaddel als Wuchtwaffe und als Zweihand. Die Handhabung hat ihr eigenes Muster, damit Gattung und Handhabung nicht beide Genauigkeit und Schaden geben. Vier Wahlen für die Hände: Zweihänder, zwei Waffen, Waffe und freie Hand (Fechten), Waffe und Schild (siehe Schilde). Die zweite Hand trifft schlechter, schwächer und langsamer; Zwei Waffen baut diesen Abzug ab, damit zwei Waffen eine Wahl sind und nicht einfach mehr.

#### Zweihand

+ Eigenschaften: Körperlichkeit, sekundär Gewandtheit
+ Lernt aus: Wirkung mit dem Tag `zweihand`
+ Lehrling: der Abzug fehlender Körperlichkeit sinkt, schwere Waffen werden früher führbar
+ Geselle: mehr Kritfaktor, wuchtige Hiebe
+ Meister: Rundumschlag und Anstürmen werden stärker, mit kürzerer Abklingzeit
+ Göttlich: Durchschlag, was ein tödlicher Hieb an Schaden übrig hat, trifft einen Feind daneben
+ Voraussetzung für Rundumschlag und Anstürmen, Fähigkeiten aus der Welt

#### Zwei Waffen

+ Eigenschaften: Gewandtheit, sekundär Sinnlichkeit
+ Lernt aus: Wirkung mit zwei angelegten Waffen
+ Lehrling: der Abzug der zweiten Hand auf die Genauigkeit sinkt
+ Geselle: der Abzug auf den Schaden sinkt
+ Meister: der Abzug auf das Tempo sinkt, die Aktion kostet nicht mehr als die langsamere Waffe
+ Göttlich: nach einem Krit der einen Waffe schlägt die andere sofort noch einmal

#### Fechten

+ Eigenschaften: Gewandtheit, sekundär Klugheit
+ Lernt aus: Wirkung mit einer einzelnen Waffe in einer Hand, die andere frei
+ Mehr Genauigkeit und Parieren, solange die zweite Hand frei ist; ohne diesen Stil hätte die freie Hand keinen Wert
+ Tiers: Lehrling Genauigkeit, Geselle Parieren, Meister die Finte: sie senkt die Verteidigung des Ziels für den nächsten Angriff
+ Passt zu langen Klingen und Parieren, die Fechterin

#### Waffenwechsel

+ Eigenschaften: Gewandtheit, sekundär Körperlichkeit
+ Lernt aus: dem ersten Treffer nach einem Waffenwechsel (Tag `gewechselt`)
+ Quer zu den Wahlen für die Hände: Der Wechsel kostet Zeit (siehe [Grundlagen.md](Grundlagen.md), Zeit und Tempo), das Set macht ihn billiger, ohne die Abwägung aufzuheben
+ Tiers: Lehrling der Wechsel kostet weniger Zeit, Geselle der Wechsel zwischen Fern- und Nahkampf noch weniger, Meister der erste Angriff nach dem Wechsel trifft genauer, göttlich einmal je Abklingzeit ein Wechsel ohne Zeit

### Fernkampf

Werfen ist eine angeborene Grundfähigkeit wie der Sprint: Jede Ninkasi wirft, der Skill macht es besser. Was ein Wurf oder Schuss trifft, sagt seine Zielart: ein Geschoss das erste Wesen auf der Bahn, ein Strahl alles in einer Linie, Zerplatzendes (Tränke, Flaschen) eine Fläche um den Aufschlag. Bei Flächen kommt es auf genaues Zielen weniger an: Ein Fehlwurf landet ein, zwei Felder daneben und trifft trotzdem das meiste; das Werfen macht die Streuung kleiner. Die Reichweite eines Wurfs folgt dem Gewicht des Gegenstands und wächst mit dem Skill.

Alle Fernwaffen folgen einem Modell, von der Schleuder bis zum Laser; was sie unterscheidet, sind ihre Werte, nicht ihre Regeln:

+ Waffen ohne Magazin (Schleuder, Bogen) nehmen für jeden Schuss ein Stück Munition aus dem Gepäck und laden es vor dem Schuss selbst; das Laden steckt in der Zeit des Schusses, deshalb sind sie langsam
+ Waffen mit Magazin (Armbrust, Feuer-, Druck- und Energiewaffen) lassen sich vorladen und geladen mitnehmen; geladen schießen sie normal schnell bis eher schnell
+ Nachladen ist eine eigene, lange Aktion, die immer das ganze Magazin füllt; nachgeladen wird nie von selbst, denn steht der Feind schon daneben, nutzt die Spielerin die Zeit lieber für den Nahkampf
+ Automatische Waffen schießen Salven; Magazin und Nachladen halten sie im Zaum, damit das automatische Gewehr nicht alles schlägt
+ Munition wiegt; Pfeile, Bolzen und Steine landen nach dem Schuss und lassen sich aufheben, mit einer kleinen Chance zu brechen, Kugeln und Zellen sind verbraucht; besondere Munition bringt eine eigene Wirkung mit (Feuerpfeil)
+ Lärm ist ein Wert der Waffe; Fernwaffen verschleißen nicht durch Gebrauch, eine Waffe überhitzt nicht (siehe [Grundlagen.md](Grundlagen.md), Spielkern)
+ Das Werfen folgt denselben Regeln für Treffer, Landen und Bruch, eine Wurfwaffe ist ihre eigene Munition; geworfen wird alles, auch eine Bierflasche
+ Verhältnisse für die Balance: eine Wurfwaffe macht etwa drei Viertel des Schadens eines Dolchs je Treffer; ein Bogen trifft deutlich härter als ein Schwerthieb, braucht dafür aber etwa doppelt so lange

#### Fernkampf allgemein

+ Eigenschaften: Gewandtheit, sekundär Sinnlichkeit
+ Lernt aus: Wirkung mit einer Gattung der Schusswaffen (`spann`, `feuer`, `druck`, `energie`), nicht aus dem Wurf
+ Zwei Tiers wie Nahkampf allgemein: Genauigkeit auf Entfernung, dann etwas Schaden
+ Voraussetzung für die Schusswaffen, nicht für das Werfen

#### Werfen

+ Eigenschaften: Gewandtheit, sekundär Körperlichkeit
+ Lernt aus: Wirkung mit dem Tag `wurf`
+ Steht allein: auch die Brau-Magierin ohne Fernkampf wirft ihre Tränke, ein wenig Werfen reicht ihr, weil Flächen verzeihen
+ Lehrling: Genauigkeit und weniger Streuung
+ Geselle: Reichweite
+ Meister: Tempo
+ Göttlich: Zerspringendes wirkt in größerem Umkreis
+ Wurfwaffen: Wurfmesser, Speer, Bumerang, später Granaten

#### Spannwaffen

+ Eigenschaften: Gewandtheit, sekundär Körperlichkeit
+ Schleuder, Bogen, Armbrust; die Jägerin
+ Munition: Pfeile, Bolzen und Steine landen und lassen sich aufheben, mit einer Chance zu brechen (Vorbild Brogue)
+ Schleuder und Bogen ohne Magazin, die Armbrust lässt sich vorladen und lädt lange nach wie eine Feuerwaffe
+ Lehrling Genauigkeit, Geselle Schaden, Meister Tempo des Spannens, göttlich Durchschuss (der Pfeil fliegt durch das erste Ziel weiter)

#### Feuerwaffen

+ Eigenschaften: Gewandtheit, sekundär Klugheit
+ Von der Muskete bis zum Maschinengewehr
+ Munition: Kugeln sind verbraucht; Lauf oder Magazin sind voll, angebrochen oder leer und lassen sich vorladen, Nachladen kostet viel Zeit
+ Laut: Ein Schuss ist weit zu hören, viel weiter als ein Nahkampf, aber nicht auf der ganzen Ebene; Wände dämpfen ihn, ein Schalldämpfer ist ein Gegenstand
+ Lehrling Genauigkeit, Geselle schneller nachladen, Meister Schaden, göttlich Salve (mehrere Schüsse in einer Aktion, wo die Waffe es kann); weicht vom Muster ab, weil das Nachladen das Tempo der Feuerwaffe bestimmt

#### Druckwaffen

+ Eigenschaften: Klugheit, sekundär Braukunde
+ Steampunk: Dampf, Druckluft, die CO2-Kanone aus dem Gärkessel; Ninkasis Brücke zwischen Brauen und Kampf
+ Munition: Der Druck baut sich mit der Zeit in der Waffe auf, ein Magazin, das sich ohne Munition selbst füllt; jeder Schuss verbraucht davon; vielleicht tankt die Waffe CO2 aus der Luft über Gärbottichen schneller
+ Tiers: schnellerer Druckaufbau, höherer Höchstdruck, Rückstoß stößt das Ziel, göttlich Überdruck, der am Ziel platzt; weicht vom Muster ab, weil der Druck Tempo und Schaden zugleich bestimmt

#### Energiewaffen

+ Eigenschaften: Klugheit, sekundär Sinnlichkeit
+ Laser und Plasma
+ Munition: Zellen im Magazin; Hitze und Überhitzen gibt es nicht
+ Tiers: Lehrling Genauigkeit, Geselle schneller nachladen und sparsamer mit der Ladung, Meister Schaden, göttlich ein Strahl durch alle Ziele in einer Linie

#### Spezialisierungen im Fernkampf

+ Je Waffentyp nach dem Muster des Nahkampfs: Bogen, Schleuder, Muskete und weitere mit dem Inhalt
+ Fernsicht lernt quer zum Fernkampf (siehe Wahrnehmung)

### Schilde

#### Schildkampf

+ Eigenschaften: Körperlichkeit, sekundär Gewandtheit
+ Lernt aus: Blocken mit dem Schild (Tag `schild`)
+ Ein Schild blockt Angriffe im Nahkampf und Geschosse; besondere, magische Schilde auch Magie, Psi und Strahlen, wenn ihre Daten es sagen
+ Jeder Tier senkt nebenbei Gewicht und Verlangsamung des Schilds: Wer mit dem Schild blockt, lernt ihn auch zu tragen; Schilde brauchen so keine Rüstungsskills
+ Lehrling: mehr Blocken
+ Geselle: Deckung, hinter dem Schild trifft Ninkasi von Flächen und Explosionen nur ein Teil
+ Meister: der Schildschlag wird stärker, eine Fähigkeit aus der Welt, die stößt oder kurz betäubt; Schildkampf ist ihre Voraussetzung
+ Göttlich: Zurückwerfen, ein geblocktes Geschoss oder ein geblockter Strahl prallt mit einer Chance auf die Schützin zurück; nur, was der Schild blocken kann
+ Schildarten in den Daten: Buckler (leicht, schnell, passt zum Fechten), Schild, Turmschild (schwer, viel Deckung, bremst), später etwa ein Energieschild

### Präzision

+ Eigenschaften: Gewandtheit, sekundär Sinnlichkeit
+ Lernt aus: jedem Krit (Lernanlass Kritisch)
+ Nur für körperliche Angriffe (Nahkampf, Fernkampf, Wurf); Magie und Psi haben eigene Skills für Krits, sonst würde Präzision zum Pflichtskill jedes Builds
+ Lehrling: Kritchance
+ Geselle: Kritfaktor
+ Meister: gezielter Treffer, ein Teil des Ausweichens des Ziels zählt nicht
+ Göttlich: Schwachstelle, ein Krit macht das Ziel für kurze Zeit verwundbar (weniger Rüstung), auch für Verbündete

### Bestreichen

+ Eigenschaften: Gewandtheit, sekundär Braukunde
+ Lernt aus: Wirkung mit dem Tag `anstrich`, einem Treffer mit bestrichener Waffe oder Munition
+ Elixiere und Gifte auf Waffen und Munition (siehe [Brauen.md](Brauen.md), Bestreichen); wie stark das Gebraute wirkt, bestimmt die Alchemie (siehe Magie, Wege), das Set bestimmt, wie lange und wie bequem; passt zur Meuchelmörderin (Vorbilder die Öle in The Witcher 3 und die Gifte in Skyrim)
+ Tiers: Lehrling ein Anstrich hält mehr Treffer, Geselle Auftragen kostet weniger Zeit, auch im Kampf, Meister ein Fläschchen reicht für einen ganzen Stapel Munition, göttlich ein Krit verbraucht den Anstrich nicht

Umsetzung: teilweise, siehe [Wesen.md](Wesen.md), Kampfwerte (Profile mit Tags, Gattungen und Handhabung, Kampfwerte, Wehrlos, Bedingungen `gegenueber_ahnungslos`, `gegenueber_wehrlos` und `pegel_ab`), Skills und Lernen, Fernkampf (das Modell der Fernwaffen mit Munition, Magazin, Salve und Strahl) und Bewegung (Werfen mit Reichweite nach Gewicht und Streuung); offen: alle Sets, Tags der Waffentypen für die Spezialisierungen, Abzug der zweiten Hand, Waffenwechsel, Bestreichen, Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 20

## Brauen

Brauen ist die einzige Herstellung von Bier, Tränken und Giften: gebraut wird nur Bier im engen Sinn (siehe [Brauen.md](Brauen.md), Getränke), Tränke und Gifte entstehen als Absud; Magie hat keine eigene Alchemie neben dem Brauen: sie lenkt die Gärung des Absuds und steigert die Wirkung des Gebrauten (siehe Magie). Bauen und Reparieren gehören zum Handwerk (siehe Anlagen und Fallen). Brauen ist eine Gabe der Göttin, eine angeborene Fähigkeit jeder Ninkasi wie das Werfen (siehe [Charakter.md](Charakter.md), Fähigkeiten); die Skills heben Gelingen, Ausbeute und Güte und erweitern die Fähigkeiten in Ausbaustufen. Die Sets folgen den Schritten des Brauens und dem, was ein Sud ergibt, das Brausystem steht in [Brauen.md](Brauen.md). Vorbilder: EVE Online (Industry macht die Fertigung schneller), RimWorld (die Fertigkeit senkt die Gefahr verdorbener Speisen, die Sauberkeit wirkt daneben), Caves of Qud (Baupläne finden sich unterwegs, die Skills machen sie baubar).

Muster der Tiers: Lehrling Gelingen, Geselle Ausbeute, Meister Güte; einzelne Sets weichen ab. Die Schulen schließen sich so wenig aus wie die Waffengattungen. Die Kessel aufzustellen, zu bauen und zu pflegen gehört zu Anlagen und Fallen.

### Rezepte

+ Was ein Rezept ist, wie Hausrezepte entstehen und was sich stapelt, steht in [Brauen.md](Brauen.md), Rezepte
+ Ein Rezept nennt die Arten seiner Zutaten, seine Kultur und seine Schule als Tags, über die die Sets wirken und lernen
+ Lernanlass ist das erste Gelingen jedes gefundenen Rezepts (siehe [Charakter.md](Charakter.md), Gebundene EP); seine EP teilen sich nach den Tags des Rezepts auf die Sets; Hausrezepte bringen keine gebundenen EP, weil es endlos viele gäbe

### Brauen allgemein

+ Eigenschaften: Braukunde, sekundär Klugheit
+ Lernt aus: jedem Rezept
+ Lehrling: der Sud gelingt öfter
+ Geselle: mehr Ausbeute
+ Meister: höhere Güte
+ Voraussetzung für alle anderen Sets der Kategorie

### Hygiene

+ Eigenschaften: Klugheit, sekundär Braukunde
+ Lernt aus: jedem Rezept
+ Zwei Tiers: Lehrling seltener verdorbene Sude, Geselle ein misslungener Sud bleibt öfter nur minderwertig, statt zu verderben
+ Gilt beim Brauen; was im Gepäck verdirbt, pflegt die Kennerschaft (siehe Wahrnehmung)
+ Querlernen zur Abhärtung gegen Ätzendes (siehe Kampf, Verteidigung)

### Rohstoffe

Ein Set je Art von Rohstoffen mit drei Tiers: Ohne Skill gibt eine Art weniger Ausbeute und Güte; Lehrling mehr Ausbeute, Geselle stärkere Wirkung, Meister höhere Güte. Jedes lernt aus den Rezepten mit seiner Art. Die Sets wirken beim Brauen, nicht beim Sammeln: Rohstoffe aufzulesen braucht keinen Skill, ein tiefes System des Sammelns ist nicht geplant.

+ Getreide: Gerste, Emmer, Weizen, Brot (Kvas, Bappir); Braukunde, sekundär Klugheit; die Grundlage, schon ohne Skill brauchbar; dazu ein göttlicher Tier, der mehr Stärke aus unvermälztem Getreide holt
+ Früchte: Datteln, Feigen, Trauben, Granatäpfel, Äpfel; Braukunde, sekundär Sinnlichkeit
+ Honig und Zucker: Braukunde, sekundär Trinkfestigkeit
+ Kräuter und Würze: Gruit, die Würze vor dem Hopfen, mit festen Wirkungen (siehe [Brauen.md](Brauen.md), Zutaten); Braukunde, sekundär Sinnlichkeit; die Kräuterkunde macht die Vermutung über unbekannte Kräuter genauer (siehe [Brauen.md](Brauen.md), Absud)
+ Milch: Braukunde, sekundär Trinkfestigkeit
+ Tee: Braukunde, sekundär Klugheit
+ Hopfen: Bittere und Haltbarkeit; Braukunde, sekundär Sinnlichkeit; erst mit dem ersten Hopfenfund lernbar (`freischaltung`); das Aroma gehört der Schule Hopfenstopfen

### Hefen und Kulturen

+ Eigenschaften: Braukunde, sekundär Sinnlichkeit
+ Lernt aus: den Rezepten, nach dem Tag ihrer Kultur
+ Kulturen: Bierhefe, wilde Hefe, Brettanomyces, Kveik, Milchsäure- und Essigbakterien, Koji, Sauerteig; wie Ninkasi sie gewinnt und trägt, steht in [Brauen.md](Brauen.md), Kulturen
+ Lehrling: höherer Vergärungsgrad, die Kultur verträgt mehr Alkohol
+ Geselle: Stämme veredeln, eine Kultur verbessert ihre Werte, je öfter sie gebraucht wird
+ Meister: höhere Güte der Gärung
+ Die Hefe als Wesen gehört nicht hierher (siehe Soziales, Wesenskunde)

### Brauschulen

Je Schule ein Set nach dem Muster der Kategorie, wirksam nur für Rezepte mit ihrem Tag, dazu ein Kniff je Schule:

+ Sumerische Tradition: Bappir, Datteln, Honig, Tonkrug, die Brauweise Ninkasis; Braukunde, sekundär Sinnlichkeit
+ Spontane Gärung: wilde Hefen aus der Luft, riskant, mit starken Ausreißern nach oben und unten und seltsamen Wirkungen; Braukunde, sekundär Trinkfestigkeit
+ Reinheitsgebot: nur Wasser, Malz, Hopfen und Hefe, verlässlich und von hoher Güte; Braukunde, sekundär Klugheit; mit dem ersten Hopfen lernbar
+ Hopfenstopfen: Hopfen kalt in den fertigen Sud, Aroma statt Bittere, späte Epoche; Braukunde, sekundär Sinnlichkeit; mit dem ersten Hopfen lernbar
+ Weitere Kandidaten nach Epochen stehen in [Brauen.md](Brauen.md), Brauschulen

### Rezeptur

+ Eigenschaften: Klugheit, sekundär Braukunde
+ Lernt aus: jedem Rezept
+ Lehrling: die Vorschau des Suds wird enger, er trifft sein Zielgebiet genauer, das gibt Güte
+ Geselle: Rezepte abwandeln, eine Zutat gegen eine verwandte tauschen, ohne das Rezept zu verlassen
+ Meister: freie Sude gelingen verlässlicher und werden leichter zum Hausrezept

Umsetzung: offen, braucht das Brausystem (Spieldesign in [Brauen.md](Brauen.md), Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 23), Arbeit in Punkt 20

## Anlagen und Fallen

Die Kategorie der Klugheit: Fallen entschärfen und stellen, Schlösser öffnen, Anlagen bedienen, bauen und reparieren. Anlagen sind Kessel (feste Altäre und mobile Kessel, siehe Brauen), Gärbottiche, Pumpen, Ventile, Druckkessel, später Dampfmaschinen. Entdecken gehört zur Wahrnehmung (Fallengespür), Rettungswurf und Ausweichen vor Fallen zur Verteidigung (Reaktion, quer verwandt mit Entschärfen und Fallenstellen). Rätsel bekommen keinen Skill: Sie löst die Spielerin, ein Skill nähme ihnen den Sinn. Vorbilder: Brogue (Fallen treffen Gegner wie die Spielerin), Cataclysm DDA (ein misslungenes Entschärfen löst die Falle aus), Tales of Maj'Eyal (ein ganzer Baum für Fallen, der Köder lockt Wesen und löst zuletzt Fallen in der Nähe aus).

Gegner und Fallen: Ein Wesen kennt die Fallen der Ebene, auf der es erzeugt wurde, und meidet sie; ein Verfolger auf einer fremden Ebene kennt dort keine, Ninkasis eigene Fallen kennt kein Gegner. Unbekannten Fallen entgehen Gegner nach ihren Daten auf verschiedene Weise: sie entdecken sie (Kontrolleure oft), lösen sie nicht aus (Fliegende), weichen aus oder halten die Wirkung aus.

Falle und Wurf: Die Falle bestimmt die Form, das Gebraute die Wirkung. Ein Trank wirkt in der Falle so stark wie geworfen, Güte und Alchemie steigern beides gleich, Fallenstellen steigert die Wirkung nicht. Die Art der Falle gibt die Form (Düse ein Feld, Sprengfalle eine Fläche, Stolperdraht eine Linie). Die Falle trifft genau, ohne Streuung und Ausweichen, solange ihre Tarnung hält, und kostet Zeit vorher statt im Kampf, aber ob ein Gegner hineintritt, ist nicht sicher; der Wurf wirkt sofort, wo es brennt, kann aber streuen und kostet eine Aktion im Kampf. Fallen und Köder sind Gegenstände aus der Welt, gefunden oder geborgen.

### Entschärfen

+ Eigenschaften: Klugheit, sekundär Gewandtheit
+ Lernt aus: jeder entschärften Falle, mit dem Teil ihrer EP, den das Entdecken übrig lässt (siehe Wahrnehmung, Fallengespür)
+ Entschärfen ist eine Grundaktion wie Benutzen, keine Fähigkeit; misslingt es, kann die Falle auslösen
+ Lehrling: höhere Chance
+ Geselle: ein Fehlschlag löst die Falle seltener aus
+ Meister: Bergen, die entschärfte Falle wird ein Gegenstand, den Ninkasi wieder aufstellen kann
+ Göttlich: Umpolen, die Falle bleibt liegen und gehört nun Ninkasi

### Fallenstellen

+ Eigenschaften: Klugheit, sekundär Sinnlichkeit
+ Lernt aus: Wirkung mit dem Tag `falle`, wenn Ninkasi die Falle gestellt hat; sie ist die Urheberin, das Beitragsbuch zählt wie bei einer Waffe
+ Lehrling: bessere Tarnung
+ Geselle: Laden, eine Falle wirkt mit Gebrautem, das Ninkasi in sie füllt (Trank, Gift, Bier), nach dessen Wirkung in der Form der Falle
+ Meister: schneller aufstellen, auch kurz vor einem Kampf
+ Göttlich: Kettenfalle, eine ausgelöste Falle löst Ninkasis Fallen in der Nähe mit aus

### Schlösser

+ Eigenschaften: Klugheit, sekundär Gewandtheit
+ Lernt aus: jedem geöffneten Schloss
+ Lehrling: höhere Chance
+ Geselle: leiser und schneller
+ Meister: Fallen an Schlössern und Truhen fallen beim Öffnen auf
+ Göttlich: Verschließen, Ninkasi schließt Türen hinter sich ab und hält Verfolger auf
+ Die Türen von Schatzräumen öffnet nur ihr Schlüssel (siehe [Ausblick.md](Ausblick.md), Schatzräume mit Schlüssel)

### Anlagenkunde

+ Eigenschaften: Klugheit, sekundär Braukunde
+ Lernt aus: dem ersten Inbetriebnehmen jeder Art von Anlage, je Art einmal wie die Kennerschaft je Typ
+ Lehrling: weniger Risiko beim Bedienen
+ Geselle: eine Anlage wirkt voll; ein Kessel aus edlem Material entfaltet sein Tier erst mit dem Skill, ohne ihn ist er nutzbar, aber riskant (siehe [Charakter.md](Charakter.md), Fähigkeiten, Fundstück ohne passenden Skill)
+ Meister: Überlasten, eine Anlage wird absichtlich zur Falle, etwa ein Druckkessel, der platzt
+ Die Kennerschaft erkennt eine Anlage, die Anlagenkunde bedient sie (siehe Wahrnehmung, Kennerschaft)

### Handwerk

+ Eigenschaften: Klugheit, sekundär Körperlichkeit
+ Lernt aus: freien EP und quer von der Anlagenkunde; Reparieren bringt keine gebundenen EP, sonst ließe es sich endlos wiederholen
+ Lehrling: Reparieren mit Werkzeug und Material wirkt mehr, an Ausrüstung, Kesseln und Anlagen
+ Geselle: mobile Kessel und Fallen schneller aufstellen und abbauen
+ Meister: Bauen, Barrikaden und einfache Anlagen aus Teilen
+ Die Pflege bleibt bei der Kennerschaft, die Reparatur gehört hierher (siehe [Grundlagen.md](Grundlagen.md), Spielkern)

Umsetzung: teilweise, siehe [Welt.md](Welt.md), Gelände (Fallen mit Tarnung und Effekt, Entdecken, Benutzen); offen: alle Sets, Kenntnis der Fallen je Ebene, eigene Fallen, Schlösser, Anlagen, Reparatur, Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 20

## Soziales

Die Kategorie der Sinnlichkeit im sozialen Sinn: Gespräch, Handel, Ruf, Täuschung, Taschendiebstahl, Zechen, dazu Verbündete führen, ausbilden und bewirten und Wesen zähmen. Gespräch und Täuschung wirken nur auf Wesen, die verstehen (Händler, Kontrolleure, Abstinenzler, Figuren); Tiere und Mikroorganismen gehören der Wesenskunde. Psi wirkt dagegen auf jeden Geist, sofort und riskant; Soziales ist langsamer und ohne Gefahr für Ninkasis Verstand. Die Gunst der Nebengottheiten und die Beschwörung selbst gehören zur Magie. Vorbilder: Caves of Qud (Überreden in Arten mit Ego gegen die geistige Abwehr; Bekehren macht ein Wesen zum Begleiter, ein Fehlschlag macht es nicht feindlich, beim Betören schon; ein eigener Skill für Preise), Brogue (Verbündete lernen Fähigkeiten besiegter Gegner).

Kampflos bewältigt: Ein Wesen, das Ninkasi überredet, einschüchtert, verführt, unter den Tisch trinkt, zähmt oder bekehrt, bringt seine EP wie beim Tod, je Wesen einmal; sie teilen sich über das Beitragsbuch auf die Sets seiner Lernanlässe (siehe [Charakter.md](Charakter.md), Gebundene EP). Stirbt es später, bringt es nichts mehr.

### Gespräch

Das Gespräch ist eine Grundaktion wie das Entschärfen, keine Fähigkeit: Jede Ninkasi kann mit Wesen sprechen, die verstehen, und dabei überreden, einschüchtern oder verführen, als Wahlen im Gespräch. Ohne Skill gelingt das kaum, außer gegen die Schwächsten; die Skills machen die Probe stärker und schalten weitere Wahlen frei (Bedingung Skillstufe). Besondere Fähigkeiten wie Bekehren, Bestechen oder eine Befehlsstimme kommen aus der Welt, die Skills sind ihre Voraussetzung. Aufbau wie im Nahkampf: ein allgemeines Set und drei Arten wie Gattungen, Muster der Arten Lehrling Probe, Geselle Wirkung, Meister stärkste Wirkung.

+ Gespräch allgemein: Sinnlichkeit, sekundär Klugheit; zwei Tiers, Lehrling Proben im Gespräch, Geselle Neutrale umstimmen, das hebt den Ruf; Voraussetzung für die Arten
+ Überreden: Sinnlichkeit, sekundär Klugheit; die Art der Vernunft, zuletzt zieht ein Feind ab; ein Fehlschlag schadet nicht; Voraussetzung für Bekehren
+ Einschüchtern: Sinnlichkeit, sekundär Körperlichkeit; die Art der Drohung, Schwächere fliehen, zuletzt ergibt sich ein Ziel und ist wehrlos oder lässt sich ausplündern
+ Verführen: Sinnlichkeit, sekundär Gewandtheit; die Art des Begehrens, ein Wesen hilft, solange der Reiz hält, zuletzt lässt es sich ausnutzen (Ware, Wissen, Schlüssel); ein Fehlschlag macht wütend
+ Lernt aus: Wirkung im Gespräch mit dem Tag der Art, je Wesen einmal

### Handeln

+ Eigenschaften: Sinnlichkeit, sekundär Klugheit
+ Lernt aus: dem ersten Handel mit jedem Händler, ein fester Betrag, je Händler einmal
+ Lehrling: bessere Preise
+ Geselle: Händler zeigen mehr und seltenere Ware
+ Meister: Händler nehmen Gebrautes zu seinem vollen Wert an
+ Göttlich: Händler ziehen leichter in den Hub (siehe [Spielverlauf.md](Spielverlauf.md), Hub)

### Ruf

+ Eigenschaften: Sinnlichkeit, sekundär Klugheit
+ Lernt aus: jeder Schwelle, die Ninkasi bei einer Fraktion zum ersten Mal erreicht
+ Lehrling: gute Taten heben den Ruf stärker, schlechte senken ihn schwächer
+ Geselle: Beistand öfter
+ Meister: Zorn verraucht schneller
+ Göttlich: Gesandte, verfeindete Fraktionen hören zuerst zu, bevor sie angreifen

### Täuschung

+ Eigenschaften: Sinnlichkeit, sekundär Gewandtheit
+ Lernt aus: Wirkung unter Verkleidung und Lügen im Gespräch, je Wesen einmal
+ Lehrling: Verkleidungen halten länger und fliegen später auf
+ Geselle: Lügen als Wahl im Gespräch
+ Meister: Zeugen erkennen Ninkasi nicht, ihre Taten verschieben den Ruf nicht
+ Passt zur Meuchelmörderin, quer verwandt mit dem Schleichen (siehe Wahrnehmung)

### Taschendiebstahl

+ Eigenschaften: Gewandtheit, sekundär Sinnlichkeit
+ Lernt aus: jedem bestohlenen Wesen, je Wesen einmal
+ Wesen tragen Gegenstände bei sich, etwa den Schlüssel eines Schatzraums (siehe [Ausblick.md](Ausblick.md), Schatzräume mit Schlüssel); Stehlen ist eine Grundaktion wie das Entschärfen, ein Fehlschlag macht das Wesen feindlich
+ Tiers: Lehrling höhere Chance, Geselle ein Fehlschlag fällt nicht auf, Meister auch Angelegtes, göttlich Unterjubeln, Ninkasi tauscht einen Gegenstand gegen einen eigenen, etwa Bier gegen Gift

### Zechen

+ Eigenschaften: Trinkfestigkeit, sekundär Sinnlichkeit
+ Lernt aus: jedem gewonnenen Wettrinken, je Wesen einmal
+ Das Wettrinken ist eine lange Aktion mit dem Pegel, kein eigenes Minispiel: Beide trinken Runde um Runde, wer zuerst über eine Schwelle kommt, verliert; wer Ninkasi unterliegt, wird Freund, verrät etwas oder gibt Rabatt
+ Lehrling: mehr Pegel im Wettstreit verkraften
+ Geselle: die Gegnerin trinkt schneller, Ninkasi schenkt nach
+ Meister: ein unterlegenes Wesen bleibt Ninkasis Freund
+ Die Fähigkeit kommt aus der Welt, etwa von einem Wirt; Orte sind Tavernen als feste Strukturen oder Themenräume (siehe [Ausblick.md](Ausblick.md), Feste Strukturen) und der Wirt im Hub; wie das als Inhalt einzieht, entscheidet sich mit dem Inhalt

### Führung

+ Eigenschaften: Sinnlichkeit, sekundär Klugheit
+ Lernt aus: Wirkung mit den Tags `begleiter` und `beschworen`; neben dem Skill der Beschwörung in Magie, die EP teilen sich gleich
+ Gilt für alle unter Ninkasis Befehl: Begleiter, Gezähmte, Bekehrte, Beschworene
+ Lehrling: mehr Verbündete zugleich
+ Geselle: Verbündete werden stärker
+ Meister: Vorrangbefehle wirken auch über Entfernung
+ Göttlich: Verbündete fliehen nie und halten bis zuletzt

### Ausbildung

+ Eigenschaften: Sinnlichkeit, sekundär Braukunde
+ Lernt aus: Wirkung mit dem Tag `begleiter`
+ Lehrling: Verbündete lernen mit, ein Teil von Ninkasis EP fließt in ihre eigenen Skills (siehe [Systemausbau.md](Systemausbau.md), Punkt 21)
+ Geselle: sie lernen Fähigkeiten besiegter Gegner
+ Meister: sie heilen nach dem Kampf schneller

### Ausschank

+ Eigenschaften: Sinnlichkeit, sekundär Braukunde
+ Lernt aus: Treffern Verbündeter, die unter einem Getränk aus Ninkasis Hand stehen (Tag `ausschank`)
+ Die Wirtin der Göttin: Getränke an Verbündete reichen statt selbst trinken
+ Tiers: Lehrling ein Getränk einem Verbündeten in der Nähe reichen, er fängt es, Geselle Getränke wirken auf Verbündete stärker, Meister eine Runde, ein Getränk wirkt auf alle Verbündeten in der Nähe

### Wesenskunde

Aufbau wie im Nahkampf: ein allgemeines Set und Gattungen, das "Kreaturen verstehen" der Braukunde. Gezähmte lernen über den Tag `begleiter` mit dem Tag ihrer Gattung; die Gattungen lernen quer zu Führung und Ausbildung, was Gezähmte tun, stärkt so beide Seiten.

+ Wesenskunde allgemein: Braukunde, sekundär Sinnlichkeit; zwei Tiers, Lehrling Tiere und Kleinstwesen bleiben öfter neutral, Geselle Zähmen gelingt öfter (die Fähigkeit kommt aus der Welt, etwa mit Futter oder Würze); Voraussetzung für die Gattungen
+ Muster der Gattungen: Lehrling Zähmen dieser Gattung, Geselle Gezähmte stärker, Meister Gezähmte dieser Gattung zählen nur halb gegen die Obergrenze der Führung, göttlich je Gattung eigen, an ihrer Mechanik (siehe [Grundlagen.md](Grundlagen.md), Gegner)
+ Hefen: Braukunde, sekundär Sinnlichkeit; göttlich sprosst eine verbündete Hefe für Ninkasi, die Kulturhefe als Verbündete
+ Bakterien: Braukunde, sekundär Klugheit; göttlich teilen sich Gezähmte für Ninkasi, als eigene Abstammungslinie
+ Schimmel: Braukunde, sekundär Körperlichkeit; göttlich wächst ein gezähmtes Myzel zum Schutzwall
+ Tiere: Braukunde, sekundär Gewandtheit; göttlich wächst das Tier der Jägerin mit ihr
+ Automaten aus späteren Epochen: Klugheit, sekundär Braukunde; mit `freischaltung` beim ersten Fund

Umsetzung: teilweise, siehe [Wesen.md](Wesen.md), Fraktionen (Ruf, Zorn, Beistand) und KI (Vorrangbefehle); offen: alle Sets, Gespräch, Handel, Begleiter, Zähmen, kampflos Bewältigtes, Stehlen, Ausschank, Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 20

## Magie

Magie ist an Ritual, Schrift und Alchemie gebunden, kostet MP, Zeit und Material und wirkt eher über die Zeit und als Kontrolle (siehe [Grundlagen.md](Grundlagen.md), Spielkern). Zauber sind Fähigkeiten aus der Welt; ohne Skill sind sie nutzbar, aber mit hohem Risiko des Fehlschlags (Risikotabelle nach den fehlenden Stufen, siehe [Charakter.md](Charakter.md), Fähigkeiten). Aufbau wie im Kampf: Magie allgemein, Schulen nach der Wirkung wie die Gattungen, Wege nach der Quelle wie die Handhabung, dazu das Ritual quer zu beiden; ein Zauber trägt die Tags seiner Schule und seines Wegs und lernt beide, wie ein Dolch Gattung und Handhabung lernt. Die Kurve der MP gehört zu Stoffwechsel und Pegel (Klarer Kopf). Vorbilder: DCSS (Schulen nach Wirkung, die Fehlschlagrate folgt dem allgemeinen Skill und den Schulen des Zaubers), Brogue (Stäbe laden sich mit der Zeit wieder auf).

### Magie allgemein

+ Eigenschaften: Klugheit, sekundär Braukunde
+ Lernt aus: Wirkung mit dem Tag `magie`
+ Zwei Tiers: Lehrling seltener Fehlschläge, Geselle geringere Kosten an MP
+ Voraussetzung für Schulen, Wege und Ritual

### Meditation

Meditieren ist die angeborene Fähigkeit des MP-Vorrats (siehe [Charakter.md](Charakter.md), Fähigkeiten). Es beginnt nur außerhalb eines Kampfes und legt eine Sammlung an, die mit der Dauer wächst, bis zu einer Obergrenze; währenddessen kommen MP schneller zurück. Die Sammlung hält, bis Ninkasi zum ersten Mal Schaden nimmt oder austeilt; halten Verbündete die Gegner beschäftigt, meditiert sie weiter, auch wenn um sie gekämpft wird. Dann entlädt sich die Sammlung, je nach Art der Meditation als kurzer Buff (Kraft für Schaden, Klarheit für MP und sichere Zauber, Schutz und weitere) oder als massiver erster Schlag. Die Grundform gibt wenig, die Arten kommen als Fähigkeiten aus der Welt (Lehrer, Schriftrollen). Am besten meditiert Ninkasi bei einem leichten Pegel: je nüchterner, desto besser, aber ganz nüchtern etwas schwächer als im Optimum, darüber immer schwächer.

+ Eigenschaften: Klugheit, sekundär Sinnlichkeit
+ Lernt aus: Wirkung mit dem Tag `sammlung`: der Schlag einer entladenen Sammlung und jeder Treffer unter ihrem Buff
+ Lehrling: die Sammlung wächst schneller
+ Geselle: der Buff hält länger, der Schlag trifft härter
+ Meister: Ninkasi gilt früher als außerhalb des Kampfes und kann so zwischen zwei Kämpfen meditieren
+ Göttlich: die Sammlung entlädt sich auch auf Verbündete in der Nähe

### Fokus

+ Eigenschaften: Klugheit, sekundär Sinnlichkeit
+ Lernt aus: jedem Krit mit dem Tag `magie` (Lernanlass Kritisch)
+ Kritchance und Kritfaktor der Magie, das Gegenstück zur Präzision (siehe Kampf, Präzision)
+ Tiers: Lehrling Kritchance, Geselle Kritfaktor, Meister ein Krit verlängert die Zustände des Zaubers, göttlich ein Krit erstattet die MP

### Schulen

Muster: Lehrling Wirkung, Geselle geringere Kosten, Meister Fläche und Reichweite, göttlich je Schule eigen.

+ Zerstörung: Feuer, Säure und Lauge, Strom, reine Magie, Flächen; Klugheit, sekundär Braukunde; göttlich springt die Wirkung auf ein Ziel daneben über
+ Bann: Verwirrung, Schlaf, Verlangsamen, die Kontrolle der Magie; Klugheit, sekundär Sinnlichkeit; göttlich springt ein Bann bei seinem Ende auf einen Nachbarn über; Kontrolle wirkt bei Wiederholung weiter schwächer (siehe [Grundlagen.md](Grundlagen.md), Zeit und Tempo)
+ Segen und Fluch: Stärkung Ninkasis und ihrer Verbündeten, Schwächung der Gegner; Braukunde, sekundär Sinnlichkeit; göttlich wirkt ein Segen auf alle Verbündeten in Sicht
+ Beschwörung: lernt aus dem Tag `beschworen`, neben der Führung (siehe Soziales); Beschworene werden stärker und bleiben länger, wie viele zugleich, regelt die Führung; Braukunde, sekundär Klugheit; göttlich bringen Beschworene beim Tod einen Nachhall hervor
+ Hellsicht: Orten von Gegenständen und Magie, Kartieren; Klugheit, sekundär Sinnlichkeit; göttlich sieht Ninkasi durch die Augen einer Beschworenen; Telepathie gehört zu Psi

### Wege

+ Formel: Zauber aus Schriftrollen, Keilschrifttafeln und HACCP-Aushängen; Klugheit, sekundär Braukunde; Geselle Schriftrollen schreiben gelingt (nur nüchtern), Meister eine gelesene Rolle bleibt mit einer Chance erhalten
+ Alchemie: Braukunde, sekundär Klugheit; lernt aus den Tags `trank` und `gift`; Gebrautes wirkt stärker und länger, getrunken, geworfen und in Fallen gleich (siehe Anlagen und Fallen); sie stellt nichts her, das tut allein das Brauen; Tiers: Lehrling stärker, Geselle länger (auch die festen Wirkungen der Kräuter im Sud, sonst ohne Weg zu längerer Dauer, siehe [Brauen.md](Brauen.md), Zutaten), Meister größere Fläche des Gebrauten; dazu verschiebt sie die Chance der Absicht im Absud und senkt sein Misslingen (siehe [Brauen.md](Brauen.md), Absud)
+ Göttliche Gabe: Gaben von Altären und Nebengottheiten wirken stärker; Braukunde, sekundär Sinnlichkeit; hängt an der Gunst (Idee in [Ausblick.md](Ausblick.md), Gunst der Nebengottheiten); Tiers: Lehrling stärkere Gaben, Geselle die Gunst wächst schneller, Meister der Zorn der Gottheit fällt milder aus
+ Braupaddel: die Zauberstäbe der Welt sind verzauberte Braupaddel, in der Hand eine Wuchtwaffe, als Stab ein Zauber mit eigenen Ladungen; Klugheit, sekundär Gewandtheit; Lehrling Wirkung, Geselle sparsamer mit Ladungen, Meister laden sich schneller wieder auf; schlägt Ninkasi mit dem Paddel, lernt sie Wuchtwaffen und die Spezialisierung Braupaddel (siehe Kampf, Nahkampf mit Waffen), zaubert sie damit, diesen Weg

### Ritual

+ Eigenschaften: Klugheit, sekundär Trinkfestigkeit
+ Lernt aus: Wirkung mit dem Tag `ritual`
+ Die zweite Art zu zaubern neben dem Kampfzauber, quer zu den Schulen: Rituale sind lange Aktionen, die nur außerhalb des Kampfes beginnen und dafür mächtig oder lange wirken (siehe [Grundlagen.md](Grundlagen.md), Zeit und Tempo)
+ Tiers offen, bis die Rituale eine Gestalt im Spiel haben (siehe Offen)

### Magieabwehr

+ Eigenschaften: Klugheit, sekundär Trinkfestigkeit
+ Lernt aus: erlittenem Schaden und erlittenen Zuständen mit dem Tag `magie`
+ Widerstand gegen die Schadensart `magie` und gegen magische Kontrolle, mit der Obergrenze aller Widerstände (siehe Kampf, Verteidigung)
+ Tiers: Lehrling Widerstand, Geselle magische Kontrolle hält kürzer, Meister Flüche halten kürzer

Umsetzung: teilweise, siehe [Wesen.md](Wesen.md), Kampfwerte (Schadensart und Tag `magie`) und [Wirkungen.md](Wirkungen.md), Fähigkeiten (Risikotabellen, Unterhalt, lange Aktionen, Lehren); offen: alle Sets, Meditieren und Sammlung, verzauberte Braupaddel, Schriftrollen schreiben, Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 20

## Psi

Psi wirkt sofort und rein geistig auf Einzelziele, mit hohem Risiko und hohem Ertrag; Wirksamkeit und Risiko steigen mit dem Pegel (siehe [Stoffwechsel.md](Stoffwechsel.md), Psi und Pegel). Psi-Fähigkeiten kommen aus der Welt, ohne Skill mit hohem Risiko (Risikotabelle nach den fehlenden Stufen). Aufbau wie bei der Magie: Psi allgemein, Disziplinen nach der Wirkung wie die Gattungen, dazu Sets quer zu ihnen für Risiko, Krits, Glimmer und Abwehr. Muster der Disziplinen: Lehrling Wirkung, Geselle geringere Kosten, Meister qualitativ, göttlich je Disziplin eigen; Tiers für Fläche gibt es nicht. Die Kurve der PP gehört zu Stoffwechsel und Pegel (Rauschgeist). Vorbild Caves of Qud (Glimmer als Summe geistiger Macht, ab einer Schwelle jagen Psi-Jäger die Spielerin, häufiger und stärker mit wachsendem Glimmer; Präkognition als Vision, aus der man zurückkehrt).

Drei Wege zu den Vorräten des Geistes: Die Meditation ist aktiv und bei leichtem Pegel vor dem Kampf (siehe Magie), die Ekstase passiv und im Rausch während des Kampfes, das Zeitblinzeln die Rettung im Moment.

### Psi allgemein

+ Eigenschaften: Sinnlichkeit, sekundär Klugheit
+ Lernt aus: Wirkung mit dem Tag `psi`
+ Zwei Tiers: Lehrling seltener Fehlschläge, Geselle geringere Kosten an PP
+ Voraussetzung für Disziplinen und die Sets quer zu ihnen

### Ekstase

+ Eigenschaften: Trinkfestigkeit, sekundär Sinnlichkeit
+ Lernt aus: Wirkung mit dem Tag `ekstase`: der Psi-Stoß einer entladenen Ekstase und jeder Treffer in der Raserei
+ Passiv, keine Fähigkeit: Ab einem hohen Pegel wächst die Ekstase im Kampf mit jedem Schaden, den Ninkasi nimmt oder austeilt, und entlädt sich als Psi-Stoß oder als Raserei; die Form des Kampfespegels, der die PP im Kampf füllt (siehe [Stoffwechsel.md](Stoffwechsel.md), Regeneration)
+ Lehrling: wächst schneller
+ Geselle: hält länger
+ Meister: stärkere Entladung
+ Göttlich: nach der Entladung bleibt die Strafe aus

### Zeitblinzeln

Die angeborene Fähigkeit des PP-Vorrats (siehe [Charakter.md](Charakter.md), Fähigkeiten): Ninkasi geht einen eigenen Zug zurück, für PP, mit einer Abklingzeit in Weltzeit und dem Risiko der Psi über den Pegel. Der Zufall fällt danach nicht neu aus: wer dasselbe tut, bekommt dasselbe, es lohnt nur anderes Handeln, und die Spielerin wird anders entscheiden. Erhalten bleiben Ninkasis Wissen (was sie gesehen hat, bleibt in der Erinnerung der Karte, das ist die Vorahnung), die Kosten und die Abklingzeit des Blinzelns und der gestiegene Glimmer; alles andere wird verworfen, auch EP und Meldungen aus der verworfenen Zeit, das Log vermerkt die Vorahnung. Vorbilder: Into the Breach (Zurücksetzen bei vorhersehbarem Ausgang, darum zählt nur anderes Handeln), Caves of Qud (Präkognition).

### Disziplinen

+ Telepathie: Sinnlichkeit, sekundär Klugheit; Wesen durch Wände spüren, Gedanken lesen (Absichten, Tempo), Gedankenstich als Psi-Schaden; göttlich sieht Ninkasi durch die Sinne eines Ziels
+ Furcht: Sinnlichkeit, sekundär Körperlichkeit; Furcht, Panik, Wahn; göttlich steckt Panik die Nachbarn an
+ Kontrolle: Sinnlichkeit, sekundär Klugheit; ein Wesen kämpft für Ninkasi, Zwietracht; göttlich springt die Kontrolle beim Tod des Ziels über; Voraussetzung, falls die Besessenheit kommt (Idee in [Ausblick.md](Ausblick.md), Steuerung anderer Wesen)
+ Ortswechsel: Sinnlichkeit, sekundär Gewandtheit; Blinzeln, Teleport; Meister nimmt ein Ziel mit, göttlich Platztausch mit einem Gegner
+ Psychokinese: Sinnlichkeit, sekundär Trinkfestigkeit; Stoßen, Geschosse ablenken, Pyrokinese (Getrunkenes oder Alkohol am Boden mit dem Geist entzünden); göttlich ein Kraftfeld
+ Vorahnung: Sinnlichkeit, sekundär Klugheit; verbessert das Zeitblinzeln: Lehrling geringere Kosten, Geselle mehrere Züge zurück, Meister kürzere Abklingzeit, göttlich Vision, Ninkasi spielt einige Züge voraus und entscheidet danach, ob sie gelten, stirbt sie in der Vision, ist sie zurück am Anfang

### Selbstbeherrschung

+ Eigenschaften: Sinnlichkeit, sekundär Trinkfestigkeit
+ Lernt aus: Fehlschlägen und Rückschlägen der Psi, die Ninkasi überlebt
+ Lehrling: ein Rückschlag wird schwächer
+ Geselle: seltener
+ Meister: ein Kontrollverlust dauert kürzer
+ Göttlich: der Rückschlag trifft das Ziel statt Ninkasi

### Schärfe

+ Eigenschaften: Sinnlichkeit, sekundär Klugheit
+ Lernt aus: jedem Krit mit dem Tag `psi` (Lernanlass Kritisch)
+ Kritchance und Kritfaktor der Psi, das Gegenstück zu Präzision und Fokus
+ Tiers: Lehrling Kritchance, Geselle Kritfaktor, Meister ein Krit verlängert die Zustände der Fähigkeit, göttlich ein Krit erstattet die PP

### Abschirmen

+ Eigenschaften: Sinnlichkeit, sekundär Klugheit
+ Lernt aus: freien EP und quer von Psi allgemein
+ Der Glimmer wächst langsamer, Psi-Jägerinnen und Geister früherer Läufe finden Ninkasi später (siehe [Ausblick.md](Ausblick.md), Geister früherer Läufe), telepathische Gegner spüren sie schlechter; die Heimlichkeit gegen den Geist
+ Tiers: Lehrling Glimmer langsamer, Geselle Jägerinnen finden Ninkasi später, Meister telepathische Gegner spüren sie schlechter

### Willenskraft

+ Eigenschaften: Klugheit, sekundär Trinkfestigkeit
+ Lernt aus: Psi, das Ninkasi trifft oder das sie abwehrt
+ Hebt die Verteidigung `willenskraft` gegen Psi und den Widerstand gegen die Schadensart `psi`, mit der Obergrenze aller Widerstände (siehe Kampf, Verteidigung)
+ Tiers: Lehrling Verteidigung, Geselle Widerstand gegen Psi, Meister geistige Kontrolle hält kürzer

Umsetzung: teilweise, siehe [Wirkungen.md](Wirkungen.md), Fähigkeiten (Risikotabelle `psi` mit Fehlschlag und Rückschlag, Glimmer als vorbereiteter Wert, Kontrolle über die Fraktion, Springen) und [Wesen.md](Wesen.md), Kampfwerte (`willenskraft`, Schadensart `psi`); Glimmer und Psi-Jägerinnen in [Wesen.md](Wesen.md), Glimmer; offen: alle Sets, Ekstase, Zeitblinzeln, Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 20

## Keystones

Seltene Skills, die einen Build umwerfen statt ihn zu stärken (Vorbild die Keystones in Path of Exile): ein Vorteil mit einem echten Nachteil.

+ Keystones werden nicht entworfen, sondern im Lauf aus Vorlagen erzeugt: eine Vorlage nennt Vorteil, Nachteil und Platzhalter, der Lauf würfelt sie aus, etwa "gegen ‹Gattung der Gegner› immer kritisch, gegen alle anderen nie" oder "‹Schadensart› heilt Ninkasi, ‹andere Schadensart› trifft sie doppelt"; dazu ein erzeugter Name
+ Fundstücke schalten sie frei (Keilschrifttafeln, Altäre, Nebengottheiten); feste Keystones im Katalog gibt es nicht
+ Ein Keystone ist ein Set mit einem Tier, lernt aus freien EP und steht im Charakterfenster wie jedes Set, sobald er freigeschaltet ist, mit den ausgewürfelten Werten
+ Vorteil und Nachteil gelten ab der ersten Stufe, höhere Stufen heben nur den Vorteil
+ Die Vorlagen sind Inhalt, sie entstehen mit dem Katalog

Umsetzung: offen, Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 20

## Offen

+ Rituale: wie sie als lange Aktionen außerhalb des Kampfes ins Spiel kommen und was sie lohnend macht; danach die Tiers des Sets Ritual (siehe Magie)
+ Verwandlung als mögliche Schule der Magie (Idee in [Ausblick.md](Ausblick.md), Verwandlung)
+ Mehrere Kessel zugleich (Vorbild Mass Production in EVE Online), nur als Konzept: ein späterer Tier von Brauen allgemein, wenn das Brausystem es trägt; nebeneinander stehende Kessel widersprechen dem Bleiben am Kessel nicht
