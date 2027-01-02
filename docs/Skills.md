# Battle Ninkasi - Skills

Stand: 2027-01-02

Mitprüfen bei Änderungen: [Charakter.md](Charakter.md), [Wesen.md](Wesen.md), [Welt.md](Welt.md), [Gegenstaende.md](Gegenstaende.md), [Wirkungen.md](Wirkungen.md), [Texte.md](Texte.md), [Brauen.md](Brauen.md), [Sude.md](Sude.md), [Stoffwechsel.md](Stoffwechsel.md), [Entwicklung.md](Entwicklung.md)

Dieses Designdokument ist der Skillkatalog im Entwurf, die Vision eines tiefen Skillsystems für Ninkasi. Die Regeln des Systems (Aufbau, Kosten, Wirkung, Fähigkeiten) stehen in [Charakter.md](Charakter.md), Skills.

Form: Die Kategorien ordnen nach Themen, nicht nach Eigenschaften. Jedes Set nennt seine primäre und sekundäre Eigenschaft und was seine Tiers bewirken; ein Set hat einen bis vier Tiers. Grundsets (die Sets "... allgemein", Voraussetzung für die Gattungen, Schulen oder Arten ihrer Kategorie) haben immer vier Tiers: Lehrling und Geselle sind der billige Einstieg und die Voraussetzung, Meister und göttlich das teure Bekenntnis zur ganzen Kategorie; sie wirken unabhängig von Waffe, Schule oder Art und in eine andere Richtung als deren Muster, damit das Grundset die Gattungen stärkt, statt sie zu ersetzen. Jedes Set, das ein Grundset voraussetzt (Gattungen, Handhabung, Schulen, Wege, Disziplinen, Arten und die übrigen Sets der Kategorie, wo der Entwurf es sagt), hängt gestaffelt daran: sein Lehrling verlangt den Lehrling des Grundsets, sein Meister den Gesellen, beide auf Stufe 3; Meister und göttlich des Grundsets verlangt keine Gattung, sie bleiben ein freiwilliges Bekenntnis (die Spezialisierungen hängen ebenso gestaffelt an ihrer Gattung, siehe Kampf). Ein Set, das im Spiel ist, trägt unter seiner Überschrift als erste Zeile **Im Spiel**; die Zeile "Umsetzung" einer Kategorie nennt nur noch, was an Systemen fehlt. Die Wirkungen stehen in Worten und Verhältnissen; geratene Zahlen stehen als Probewerte in [Systemausbau.md](Systemausbau.md), Punkt 20, bis der Skill umgesetzt ist, danach im Grundgerüst in `daten/skills.js` (siehe [Entwicklung.md](Entwicklung.md), Grundgerüst). Alle Wirkungen sind erste Einschätzungen und werden in Arena und Simulation balanciert.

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
+ Brau-Magierin: Magie allgemein, Bann, Zerstörung, Fokus, Alchemie, Werfen, MP-Regeneration, Meditation, Brauen allgemein
+ Rausch-Seherin: Psi allgemein, Kontrolle, Furcht, Selbstbeherrschung, Schärfe, Rauschgeist, PP-Regeneration, Kampfrausch, Abschirmen
+ Allen gemeinsam sind die günstigen Sets des Körpers und der Wahrnehmung (Zähigkeit, Dauerlauf, Fernsicht, Kennerschaft, Fallengespür)

Umsetzung: teilweise, siehe [Entwicklung.md](Entwicklung.md), Grundgerüst und Probeinhalt (die Archetypen als Muster der Arena; ihre Sets entstehen nach [Systemausbau.md](Systemausbau.md), Punkt 20)

## Körper und Bewegung

### Zähigkeit

**Im Spiel**

+ Eigenschaften: Körperlichkeit, sekundär Trinkfestigkeit
+ Mehr LP, über alle Tiers bis etwa das Dreifache des Startwerts
+ Die Regeneration der LP gehört zu den Sets LP-Regeneration und Kampf-LP-Regeneration (siehe Stoffwechsel und Pegel)
+ Vier Tiers, jeder gleich viel mehr LP im Verhältnis; die Tiers vervielfachen sich, so bleibt auch der teure göttliche Tier spürbar

### Letzter Stand

**Im Spiel**

+ Eigenschaften: Trinkfestigkeit, sekundär Körperlichkeit
+ Ein tödlicher Treffer lässt Ninkasi mit 1 LP stehen; bis nach ihrer nächsten eigenen Handlung stirbt sie nicht, auch nicht an einem zweiten Gegner, an Gift oder Blutung, so bleibt ihr ein Zug zum Trinken, Fliehen oder Zuschlagen; ein erzwungenes Warten, etwa betäubt, zählt als Handlung
+ Ein eigenes Set mit nur einem Tier und hohem Rang, nicht Teil der Zähigkeit; ein göttlicher Tier brächte ihn nur näher an die Unsterblichkeit
+ Wie oft er greift, sagt allein eine Abklingzeit in Spielzeit, ohne Chance: schon die erste Stufe rettet sicher, mit etwa drei gründlich gespielten Ebenen zwischen zwei Rettungen, die Stufen kürzen sie auf etwa anderthalb; wer schnell absteigt, hat ihn auf der nächsten Ebene vielleicht noch nicht zurück
+ Ein rettender Gegenstand oder Zustand geht vor, der Letzte Stand bleibt dann bereit

### Dauerlauf

**Im Spiel**

+ Eigenschaften: Gewandtheit, sekundär Körperlichkeit
+ Bewegen wird schneller: Ninkasi beginnt etwa ein Fünftel langsamer als ein normal schnelles Wesen, die unteren Tiers holen das auf, die oberen machen sie schneller als normal schnelle Wesen (siehe [Grundlagen.md](Grundlagen.md), Zeit und Tempo)
+ Vier Tiers, jeder macht gleich viel schneller: Lehrling und Geselle holen den Rückstand auf, Meister und göttlich machen schneller als normal schnelle Wesen; Wasser gehört zum Schwimmen

### Sprint

**Im Spiel**

+ Eigenschaften: Gewandtheit, sekundär Trinkfestigkeit
+ Verbessert die angeborene Grundfähigkeit: stärker, länger, kürzere Abklingzeit, weniger Mehrverbrauch des Stoffwechsels
+ Tiers: Lehrling stärker, Geselle länger und mit weniger Mehrverbrauch, sodass der längere Sprint insgesamt weniger kostet, Meister kürzere Abklingzeit, göttlich beendet der Sprint Festhalten und Verlangsamung, auf den unteren Stufen nur mit einer Chance

### Schwimmen

+ Eigenschaften: Körperlichkeit, sekundär Gewandtheit
+ Tiefes Wasser zieht mit der Strömung und lässt Last und Gepäck nicht in Ruhe (Idee in [Ausblick.md](Ausblick.md), Flüssigkeiten und Gase); das Set macht Ninkasi dort sicher
+ Tiers: Lehrling die Strömung versetzt seltener, Geselle die Last zieht weniger hinunter und weniger treibt ab, Meister im Wasser so schnell wie zu Fuß

### Tragen

**Im Spiel**

+ Eigenschaften: Körperlichkeit, sekundär Gewandtheit
+ Mehr Tragkraft, über alle Tiers etwa das Dreifache; Überladung bremst weniger, bei voller Spezialisierung nur noch ein Bruchteil, damit Ninkasi mit dem Dauerlauf auch überladen normal schnellen Wesen davonläuft; das volle Set ist eine starke Festlegung und wird belohnt
+ Vier Tiers, jeder hebt die Tragkraft und senkt die Behinderung durch Überladung gleich viel im Verhältnis

### Leichte Rüstung

**Im Spiel**

+ Eigenschaften: Gewandtheit, sekundär Körperlichkeit
+ Das gefühlte Gewicht sinkt und mit ihm die Verlangsamung, die angelegte Rüstung aus ihrem Gewicht bringt; bei voller Spezialisierung bremst leichte Rüstung kaum noch
+ Der Abzug aufs Ausweichen sinkt stärker als das Gewicht, bei voller Spezialisierung auf ein Zehntel, kaum noch wahrnehmbar
+ Vier Tiers, jeder wirkt gleich auf Gewicht und Abzug; die Tiers vervielfachen sich

### Schwere Rüstung

**Im Spiel**

+ Eigenschaften: Körperlichkeit, sekundär Trinkfestigkeit
+ Wie Leichte Rüstung, nur schwächer: gefühltes Gewicht und mit ihm die Verlangsamung sinken; bei voller Spezialisierung bremst schwere Rüstung spürbar weniger, aber nie gar nicht
+ Der Abzug aufs Ausweichen sinkt nur etwas, schwächer als das Gewicht; so bleibt die Wahl zwischen Panzern und Ausweichen (Vorbild Caves of Qud)
+ Vier Tiers, jeder wirkt gleich auf Gewicht und Abzug; die Tiers vervielfachen sich
+ Schutz gegen Krits gehört nicht zu den Rüstungsskills: gegen magische und psionische Krits hilft keine Panzerung (Idee in [Ausblick.md](Ausblick.md), Schutz gegen Krits)

Umsetzung: teilweise, siehe [Wesen.md](Wesen.md), Skills und Lernen, Zahlen der Sets im Spiel in [Entwicklung.md](Entwicklung.md), Grundgerüst; offen: das tiefe Wasser (Schwimmen), Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 20

## Stoffwechsel und Pegel

Die Kategorie hält alle Skills, die den Stoffwechsel verändern: Abbau des Pegels, Strafen des Rauschs, die Kurven der Regeneration aller drei Vorräte und die Abwehr gegen das, was im Körper wirkt. Magie und Psi verweisen für ihre Vorräte hierher.

### Leber

**Im Spiel**

+ Eigenschaften: Trinkfestigkeit, sekundär Körperlichkeit
+ Der Pegel baut schneller ab, über alle Tiers etwa doppelt so schnell; zweischneidig und bewusst einfach: hilft Magie, schadet Psi, ob man sie lernt, entscheidet der Build
+ Zwei Tiers

### Standfestigkeit

**Im Spiel**

+ Eigenschaften: Trinkfestigkeit, sekundär Gewandtheit
+ Mildert die Strafen des Rauschs (Torkeln, Fehlschläge, Filmriss), ohne die Schwellen zu verschieben; so bleibt, was an den Schwellen hängt (Mindestpegel, Regeneration der PP), wo es ist, und der Rausch wird nur weniger gefährlich
+ Je Tier eine Strafe statt aller gleichmäßig: wer wenig trinkt, braucht nur die unteren Tiers, wer im Vollrausch kämpft, lernt weiter; keine Strafe verschwindet ganz
+ Tiers: Lehrling Torkeln seltener (nur Schritte); Geselle seltener Fehlschläge im Kampf (Danebenschlagen im Nahkampf, beim Schießen und Werfen, die schlechtere Genauigkeit) und in der Magie; Meister seltener Filmriss; göttlich Ortsgedächtnis: nach einem Filmriss bleiben zufällige Stücke der Karte stehen, voll ausgebaut die ganze

### LP-Regeneration

**Im Spiel**

+ Eigenschaften: Körperlichkeit, sekundär Trinkfestigkeit
+ Die LP regenerieren schneller, bei jedem Pegel im gleichen Verhältnis; über alle Tiers so viel mehr, wie Zähigkeit an LP gibt, so braucht Ninkasi mit beiden Sets so lange bis voll wie zu Beginn (siehe [Stoffwechsel.md](Stoffwechsel.md), Regeneration)
+ Das Optimum bleibt, wo es ist: wo Ninkasi am besten regeneriert, bleibt eine Entscheidung über den Pegel für alle Builds (siehe [Spielverlauf.md](Spielverlauf.md), Spannungen); ein Optimum, das zu einem Build wandert, ist kein Skill, sondern eine Idee für erzeugte Gegenstände (siehe [Ausblick.md](Ausblick.md), Erzeugte Gegenstände); das gilt für LP und MP
+ Vier Tiers, jeder gleich viel mehr im Verhältnis

### Kampf-LP-Regeneration

**Im Spiel**

+ Eigenschaften: Trinkfestigkeit, sekundär Körperlichkeit
+ Die LP regenerieren im Kampf schneller als in der Ruhe; ein Anteil der gewöhnlichen Rate, so wächst Kampf-LP-Regeneration mit LP-Regeneration und Pegel
+ Setzt LP-Regeneration fort: nur die Tiers Meister und göttlich, die Stufen der Tiers darunter verlangt sie aus LP-Regeneration
+ Tiers: Meister bis zur anderthalbfachen Rate im Kampf; göttlich Zweiter Wind: unter einem Viertel ihrer höchsten LP regeneriert Ninkasi im Kampf ein Vielfaches, das wendet knappe Kämpfe und bringt gewöhnlichen nichts
+ Die Schwelle misst an den höchsten LP mit Skills, Gegenständen und Zuständen, so hat auch eine zähe Ninkasi etwas davon

### MP-Regeneration

**Im Spiel**

+ Eigenschaften: Klugheit, sekundär Trinkfestigkeit
+ Wie LP-Regeneration für die MP: schneller bei jedem Pegel im gleichen Verhältnis, das Optimum bleibt, wo es ist; über alle Tiers gleich viel mehr wie bei den LP, aber kein Set vergrößert den Vorrat der MP, so ist es ein echter Gewinn an Tempo
+ Vier Tiers, jeder gleich viel mehr im Verhältnis

### Kampf-MP-Regeneration

**Im Spiel**

+ Eigenschaften: Trinkfestigkeit, sekundär Klugheit
+ Die MP regenerieren im Kampf schneller als in der Ruhe; ein Anteil der gewöhnlichen Rate
+ Setzt MP-Regeneration fort wie Kampf-LP-Regeneration die LP-Regeneration
+ Tiers: Meister bis zur anderthalbfachen Rate im Kampf, göttlich bis zur doppelten

### PP-Regeneration

**Im Spiel**

+ Eigenschaften: Sinnlichkeit, sekundär Trinkfestigkeit
+ Der Rausch hält die PP schon bei niedrigerem Pegel: darunter schwinden sie langsamer, darüber kommen sie zurück; für Psi-Builds, die nicht dauernd im tiefen Rausch leben wollen
+ Anders als bei LP und MP verschiebt das Set den Verlauf, statt nur die Rate zu heben: bei wenig Pegel gibt es keine Rate, die sich heben ließe
+ Tiers: Lehrling die PP kommen bei niedrigerem Pegel zurück, Geselle sie kommen schneller, Meister bei noch niedrigerem Pegel, göttlich im Kampf ein Vielfaches der Rate
+ Ein eigenes Set für den Kampf wie bei LP und MP gibt es nicht: dort füllen Treffer die PP (Rauschgeist), der göttliche Tier kommt dazu
+ Neben Rauschgeist: beide mindern den Schwund, PP-Regeneration über die Lage des Verlaufs, Rauschgeist (Lehrling) über seine Höhe; zusammen schwindet fast nichts mehr

### Rauschgeist

**Im Spiel**

+ Eigenschaften: Sinnlichkeit, sekundär Trinkfestigkeit
+ PP schwinden außerhalb des Kampfes weniger, im Kampf bringt jeder Treffer mehr; ein höherer Tier verschiebt den Gewinn, so bringt schon wenig Pegel so viel wie sonst ein hoher
+ Lehrling und Meister helfen vor allem bei wenig Pegel, der Geselle bei jedem
+ Neben PP-Regeneration, die den Schwund ebenfalls mindert (siehe dort); der Gewinn aus Treffern gehört allein hierher
+ Tiers: Lehrling weniger Schwund, Geselle mehr Gewinn je Treffer, Meister der volle Gewinn schon bei niedrigerem Pegel, göttlich Krits bringen ein Vielfaches, ausgeteilt wie erlitten

### Abwehr

**Im Spiel**

+ Eigenschaften: Trinkfestigkeit, sekundär Körperlichkeit
+ Mehr Widerstand gegen Gift und Alkohol; nie volle Immunität (siehe Kampf, Verteidigung)
+ Widerstand gegen äußere Schadensarten gehört zu Kampf, Verteidigung, gegen Magie und Psi in die eigenen Kategorien; mehr Schaden einer Art gehört zu dem, der ihn austeilt
+ Tiers: Lehrling und Geselle mehr Widerstand; Meister innere Leiden (Gift, Alkohol, Infektion, sobald es sie als Zustand gibt) halten kürzer; göttlich was die Göttin abwehrt, nährt ihren Rausch: der abgewehrte Schaden hebt den Pegel, so schützt sie nicht stärker, aber Gift wird ihr zum Trunk

### Kampftrinken

**Im Spiel**

+ Eigenschaften: Trinkfestigkeit, sekundär Gewandtheit
+ Das Trinken mitten im Kampf, das Brot der Bier-Göttin: schneller und wirksamer
+ Tiers: Lehrling Trinken kostet weniger Zeit, Geselle griffbereit: im Kampf kostet ein Getränk mit einer Chance gar keine Zeit, Meister ein zweiter Schluck desselben Getränks in derselben Aktion mit einer Chance, Göttlich Gebrautes wirkt im Kampf stärker
+ Geselle und Meister sparen beide Zeit, aber verschieden: der eine macht ein Getränk umsonst, der andere zwei zum Preis von einem
+ Aus einem angelegten Gefäß zu trinken, ohne es erst aus dem Gepäck zu holen, war der Entwurf des Gesellen; es braucht einen Platz für Gefäße und einen Aufschlag fürs Gepäck und bleibt eine Idee für den Inhalt (siehe [Systemausbau.md](Systemausbau.md), Punkt 20)

### Kampfrausch

**Im Spiel**

+ Eigenschaften: Trinkfestigkeit, sekundär Sinnlichkeit
+ Die Göttin berauscht sich am Kampf selbst: jeder Treffer, ausgeteilt wie erlitten, hebt den Pegel ein wenig; für Psi-Zauberinnen und Psi-Kämpferinnen, auch wenn Brand vorhanden ist, damit sie ihren Pegel ausschöpfen und seltener in Engpässe geraten (siehe [Brauen.md](Brauen.md), Brauen und Pegel)
+ Der Kampf berauscht erst, wer schon angeheitert ist; nüchtern hebt erst der göttliche Tier den Pegel, und weil jedes Steigen des Pegels den Durst löscht, ist das sein Lohn: eine Pegelklasse kann nüchtern in den Kampf gehen
+ Tiers: Lehrling im Kampf baut der Pegel nicht ab, Geselle ausgeteilte Treffer heben den Pegel, Meister erlittene ebenso, göttlich der Gewinn beginnt schon nüchtern
+ Neben Rauschgeist: Kampfrausch hebt den Pegel, Rauschgeist die PP aus Treffern beim Pegel; mehr Pegel bringt so auch mehr PP, gewollt; neben Abwehr (göttlich), die den Pegel aus abgewehrtem Gift hebt, eine eigene Quelle

### Rauschkraft

**Im Spiel**

+ Eigenschaften: Trinkfestigkeit, sekundär Körperlichkeit
+ Die körperliche Seite zur Ekstase (siehe Psi), für die Brauserkerin; steht allein
+ Tiers: Lehrling Nahkampfschaden steigt mit dem Pegel, Geselle Nahkampftreffer stoßen zurück, im Rausch weiter, Meister im hohen Rausch hält Betäubung kürzer, göttlich wer gegen ein Hindernis gestoßen wird, ist betäubt
+ Ninkasi spürt im Rausch nichts, das ist der Bierbauch; ein eigenes Schmerzsystem gibt es nicht
+ Der göttliche Tier greift auch beim Aufprall nach dem Fortstoßen (siehe Psi, Psychokinese)
+ Berührt Wuchtwaffen (göttlich betäubt beim Krit, die Rauschkraft beim Aufprall; beides zählt zur abnehmenden Kontrolle), Kampfrausch (hebt den Pegel, von dem sie lebt) und den Bierbauch (senkt ihn und schwächt sie so)

### Bierbauch

**Im Spiel**

+ Eigenschaften: Trinkfestigkeit, sekundär Körperlichkeit
+ Im Rausch spürt Ninkasi nichts: Ein Teil des Schadens senkt den Pegel statt der LP, die Tank-Spielweise der Bier-Göttin (Vorbild Mind over Matter in Path of Exile)
+ Der Preis liegt im Pegel selbst: Wer viel einsteckt, wird schnell nüchtern, verliert Psi und Rauschkraft und kommt dem Durst näher
+ Tiers: Lehrling ein Teil des Schadens geht auf den Pegel, Geselle ein größerer Teil, Meister weniger Pegel je abgefangenem Schaden, göttlich auch Krits; darunter fängt der Bierbauch keine Krits ab, sie bleiben seine Schwachstelle

### Durststrecke

**Im Spiel**

+ Eigenschaften: Trinkfestigkeit, sekundär Körperlichkeit
+ Ein Skill gegen die Uhr des Dursts (siehe [Stoffwechsel.md](Stoffwechsel.md), Durst), mit doppeltem Rang; Ninkasi dürstet weiter, nur später und milder
+ Zwei Tiers: Lehrling der Durst wächst langsamer, Geselle seine Strafen sind milder

Umsetzung: teilweise, siehe [Wesen.md](Wesen.md), Stoffwechsel (samt Schaden auf den Pegel, Vorrat aus Widerstand und Pegel aus Treffern je Seite), Zahlen der Sets im Spiel in [Entwicklung.md](Entwicklung.md), Grundgerüst; offen: die Bausteine der übrigen Sets der Kategorie, Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 20

## Wahrnehmung

Die Kategorie hält die eigenen Sinne der Göttin: Sehen, Spüren und Hören in der Nähe, dazu Fallen entdecken, Unbekanntes erkennen und als Gegenstück das Schleichen und die Unauffälligkeit. Die Sinne sagen, wo etwas ist, die Kennerschaft, was es ist: Fluch, Segen und andere verborgene Eigenschaften eines Stücks erkennt sie, nicht die Gespür-Sets. Jedes Gespür (Wesen, Fallen, Schätze, Magie) reicht auch durch Wände und geschlossene Türen, aber gedämpft: Festes kostet viel mehr von der Reichweite als ein offenes Feld, so spürt Ninkasi in den Raum nebenan, nicht über die Ebene. Orten über Entfernung und ungedämpft durch Wände, Hellsicht und Telepathie sind Fähigkeiten aus der Welt und gehören zu Magie und Psi.

### Fernsicht

**Im Spiel**

+ Eigenschaften: Sinnlichkeit, sekundär Gewandtheit
+ Ninkasi beginnt weit unter der Sichtweite eines gewöhnlichen Gegners und wird zuerst gesehen; schon wenige Lehrlingsstufen holen das auf und drehen es um (siehe [Grundlagen.md](Grundlagen.md), Licht und Wahrnehmung)
+ Jede Stufe macht sie gleich viel weiter, ohne Sonderwirkung; voll ausgebaut sieht sie ein Vielfaches eines gewöhnlichen Gegners, was in engen Ebenen wenig bringt, weil nur Beleuchtetes zu sehen ist, aber zusammen mit den übrigen Sets der Wahrnehmung, mit Licht und mit dem Fernkampf trägt
+ Vier Tiers, jeder wirkt gleich; weniger Abzug im Fernkampf auf große Entfernung gehört zu Fernkampf allgemein

### Nachtsicht

**Im Spiel**

+ Eigenschaften: Sinnlichkeit, sekundär Trinkfestigkeit
+ Ninkasi sieht im Finstern weiter, zuletzt halb so weit wie im Licht, nie ganz; das Licht behält seinen Wert
+ Die Nachtsicht wächst mit der Sichtweite: ohne Fernsicht bringt sie kaum etwas, mit ihr trägt sie weit ins Finstere
+ Drei Tiers: Lehrling und Geselle stufenweise weiter, Meister bis zur halben Sichtweite

### Dämmersicht

**Im Spiel**

+ Eigenschaften: Sinnlichkeit, sekundär Klugheit
+ Ninkasi sieht auf dämmrigen und dunklen Feldern weiter, bis sie sie wie helle sieht
+ Zwei Tiers: Lehrling dämmrig wie hell, Geselle dunkel wie hell

### Gespür für Wesen

**Im Spiel**

+ Eigenschaften: Sinnlichkeit, sekundär Braukunde
+ Ninkasi spürt Wesen in der Nähe ohne Licht und durch Rauch, wie die Wesen, die schon spüren: entlang von allem, was offen ist, und gedämpft durch Wände und geschlossene Türen (siehe Einleitung der Wahrnehmung)
+ Ohne das Set spürt sie nichts; sie spürt, dass dort etwas ist, nicht was
+ Zwei Tiers, beide nur Reichweite: der Lehrling spürt im Offenen weit über einen gewöhnlichen Gegner hinaus und voll in den Raum hinter einer Wand; der Geselle spürt voll so weit wie die übrigen Gespüre, durch mehrere Wände, immer weniger tief, hinter der vierten nichts mehr

### Gespür für Schätze

**Im Spiel**

+ Eigenschaften: Sinnlichkeit, sekundär Klugheit
+ Ninkasi spürt Gegenstände in der Nähe, entlang von allem, was offen ist, und gedämpft durch Wände (siehe Einleitung der Wahrnehmung); was sie spürt, behält die Karte, bis sie das Feld sieht oder nichts mehr spürt
+ Ohne das Set spürt sie keine Gegenstände; sie spürt, dass dort etwas liegt, nie welches Stück
+ Zwei Tiers: Lehrling spürt Gegenstände, schon in der zweiten Stufe in den Raum hinter einer Wand; Geselle erkennt ihre Art (Waffe, Getränk, Zutat und die übrigen), voll so weit, wie sie spürt
+ Kein göttlicher Tier: wo etwas liegt und was für eine Art, ist alles, was ein Gespür sagen darf; was das Stück ist, sagt die Kennerschaft, Orten über die Ebene gehört zu Magie und Psi

### Gespür für Magie

**Im Spiel**

+ Eigenschaften: Sinnlichkeit, sekundär Braukunde
+ Ninkasi spürt Gegenstände und Wesen mit magischen Wirkungen in der Nähe, entlang von allem, was offen ist, und gedämpft durch Wände (siehe Einleitung der Wahrnehmung); was sie an Gegenständen spürt, behält die Karte wie beim Gespür für Schätze, magische Wesen zeigt die Karte nur, solange sie sie spürt; Magie hat ein eigenes Zeichen und geht auf einem Feld vor gespürten Wesen und Gegenständen
+ Das Gespür sagt, wo Magisches ist, nicht welche Magie und nicht, was ein Stück ist: Fluch und Segen an Gegenständen erkennt die Kennerschaft, ein Fluch allein macht ein Stück nicht magisch
+ Zwei Tiers, beide nur Reichweite, wie beim Gespür für Wesen: der Lehrling spürt voll in den Raum hinter einer Wand, der Geselle voll so weit wie die übrigen Gespüre, hinter der vierten Wand nichts mehr
+ Kein göttlicher Tier: wo Magie ist, ist alles, was ein Gespür sagen darf; die Schule der Magie zu erkennen, steht unter Offen, Orten über die Ebene gehört zu Magie und Psi

### Lauschen

+ Eigenschaften: Sinnlichkeit, sekundär Gewandtheit
+ Die Richtung eines Geräuschs kennt Ninkasi ohne Skill; die Tiers machen das Hören genauer: weiter hören, die Art erkennen ("ein Ork"), die Anzahl ("zwei Orks"), zuletzt gehörte Wesen kurz auf der Karte
+ Lohnt erst, wenn auch Schritte leisen Lärm machen; zurückgestellt bis zur Animation, die Gehörtes auf der Karte zeigt (siehe [Animationen.md](Animationen.md))
+ Tiers: Lehrling weiter hören, Geselle die Art, Meister die Anzahl, göttlich gehörte Wesen kurz auf der Karte
+ Überschneidung mit Reaktion: wird das Hören ein Sinn, gilt ein gehörtes Wesen als wahrgenommen, und sein Angriff überrascht Ninkasi nicht mehr; Lauschen nimmt dem Meister der Reaktion dann Anlässe, beide wirken nie zugleich auf denselben Angriff

### Fallengespür

**Im Spiel**

+ Eigenschaften: Sinnlichkeit, sekundär Klugheit
+ Fallen werden öfter und aus größerer Entfernung entdeckt
+ Tiers: Lehrling öfter, Geselle weiter, Meister eine Ahnung, dass in der Nähe eine Falle liegt, ohne den Ort, auch im Dunkeln, nicht weit genug, um durch eine Wand zu reichen; Reisen halten dabei an; göttlich Tastsinn: Fallen auf Nachbarfeldern entdeckt sie sicher, auch ohne Licht, jede Stufe bis zu einer besser getarnten, die letzte jede
+ Fallengespür wirkt, bevor Ninkasi in eine Falle tritt, die Reaktion (siehe Kampf, Reaktion), wenn sie ausgelöst ist; voll göttlich tritt sie Schritt für Schritt in keine Falle mehr, die Reaktion bleibt für Fallen, auf die sie gestoßen wird oder springt, und für Überraschungen ohne Falle

### Kennerschaft

**Im Spiel**

+ Eigenschaften: Sinnlichkeit, sekundär Braukunde
+ Die Kennerschaft sagt, was ein Stück ist, das Ninkasi in der Hand hat; wo etwas ist, sagen die Gespür-Sets (Gespür für Magie meldet Magisches nur, ohne Fluch und Segen zu nennen)
+ Unbekanntes wird schneller erkannt, beim Aufheben und im Gebrauch
+ Beim Aufheben spürt ein höherer Tier verborgene Eigenschaften eines Stücks, bevor der Typ bekannt ist ("ein Fluch liegt darauf"); heute gibt es davon nur den Fluch, später auch Segen und Affixe
+ Pflegen: Waffen und Rüstung nutzen sich langsamer ab, was sie trägt, verdirbt langsamer; einer der wirksamen Wege, Ausrüstung in Schuss zu halten (siehe [Grundlagen.md](Grundlagen.md), Spielkern); das Reifen der Sude gehört dem Brauen, nicht der Pflege
+ Die Wirksamkeit im Gebrauch hebt Kennerschaft nicht, sie gehört den Skills der Waffen und Rüstungen; ein göttlicher Tier darf verborgene Stärken eines Stücks wecken, die erst wirken, wenn es erkannt ist; er folgt mit den Affixen
+ Später auch für Anlagen: unbekannte Anlagen tragen ein Etikett, Kennerschaft senkt das Risiko des ersten Inbetriebnehmens (mit Anlagen und Fallen)
+ Tiers: Lehrling schneller erkennen, Geselle verborgene Eigenschaften beim Aufheben (heute den Fluch), Meister die Pflege; göttlich verborgene Stärken wecken erst mit den Affixen

### Schleichen

**Im Spiel**

+ Eigenschaften: Gewandtheit, sekundär Sinnlichkeit
+ Ninkasi wird später bemerkt (Heimlichkeit); ein höherer Tier hinterlässt weniger Duft, Jäger verlieren ihre Spur früher
+ Heimlichkeit ist ein Wert jedes Wesens, Gegner tragen ihn fest in ihren Daten; Fähigkeiten wie "im Schatten verstecken" kommen aus der Welt, Schleichen ist ihre Voraussetzung und macht sie wirksamer
+ Tiers: Lehrling Heimlichkeit, Geselle weniger Duft (ihre Spur trägt weniger weit von ihrem Weg), Meister Jäger verlieren die Spur früher (der Duft verfliegt schneller), göttlich bleibt ein tödlicher Hinterhalt im Nahkampf still: kein Lärm weckt die Umstehenden, und der Mord zählt für die Heimlichkeit nicht als Kampf; wer ihn sieht, kann sie weiter bemerken

### Unauffälligkeit

**Im Spiel**

+ Eigenschaften: Gewandtheit, sekundär Sinnlichkeit
+ Ein Skill gegen die Uhr der nachrückenden Gegner (siehe [Spielverlauf.md](Spielverlauf.md), Spannungen), mit doppeltem Rang; die Uhr läuft weiter, nur langsamer
+ Tiers: Lehrling Gegner rücken seltener nach, Geselle weniger zugleich, Meister sie erscheinen weiter von Ninkasi entfernt

Umsetzung: teilweise, siehe [Wesen.md](Wesen.md), Wahrnehmung (Sichtweite, Sicht je Lichtstufe und im Finstern, Spüren, Heimlichkeit als Werte mit Modifikatoren), [Wesen.md](Wesen.md), Kampfwerte (lautloser Tod), [Welt.md](Welt.md), Duft (Reichweite und Haltbarkeit mit Modifikatoren), [Welt.md](Welt.md), Nachrückende Gegner (Abstand, Höchstzahl und Mindestabstand mit Modifikatoren), [Welt.md](Welt.md), Gelände (Entdecken) und [Gegenstaende.md](Gegenstaende.md), Unbekanntes (Kennerschaft, Fluchgespür) und Verschleiß (Pflege), Zahlen der Sets im Spiel in [Entwicklung.md](Entwicklung.md), Grundgerüst; [Welt.md](Welt.md), Sicht und Erinnerung (Gespür für Schätze, Gespür für Magie, magische Wesen als eigener Sinn); offen: Lauschen über den Lärm, verborgene Stärken und Affixe an Gegenständen (Kennerschaft, göttlich), Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 20

## Kampf

Die breiteste Kategorie, in sechs Unterkategorien: Verteidigung, waffenloser Kampf, Nahkampf mit Waffen, Handhabung, Fernkampf, Schilde, dazu Präzision für alles, was trifft, und Bestreichen für Waffen und Munition. Vorbilder: DCSS (ein Skill je Waffengattung), EVE Online (Grundskill, Waffensystem, Spezialisierung je Typ), Tales of Maj'Eyal (Kampfstile wie Zweihand oder Schild). Rüstung gehört zu Körper und Bewegung, Willenskraft zu Psi.

Gattungen ordnen nach ihrem Prinzip, nicht nach der Epoche: Spätere Waffen (Steampunk, Motoren, Schusswaffen, Science-Fiction, siehe [Spielverlauf.md](Spielverlauf.md), Epochen und Wertschöpfungskette) passen im Nahkampf in dieselben Gattungen und zeigen ihre Epoche über Schadensart und Spezialisierung; im Fernkampf ändert die Epoche die Mechanik und bekommt eigene Gattungen. Gattungen späterer Epochen werden erst mit dem ersten Fund einer solchen Waffe lernbar, damit ein Lauf in Sumer keine Laser-Skills zeigt.

Muster der Tiers einer Gattung, einzelne Sets weichen ab: Lehrling Genauigkeit, Geselle Schaden, Meister Tempo (geringere Kosten des Angriffs), göttlich qualitativ und je Gattung eigen. Die Krits gehören den oberen Tiers von Nahkampf allgemein; die Gattungen und die Handhabung geben keine Kritchance und keinen Kritfaktor, ihre göttlichen Tiers bringen aber eigene Folgen an Treffer oder Krit (bluten, betäuben, ein zweiter Schlag). Waffen tragen Tags für Gattung und Handhabung, über die die Skills wirken. Fähigkeiten wie Kopfstoß, Festhalten, Anstürmen, Rundumschlag oder Schildschlag kommen aus der Welt; die Skills sind ihre Voraussetzung und machen sie wirksamer.

Wehrlos: Ein Gegner, der betäubt, gefesselt oder umgeworfen ist, wird sicher und ohne Blocken getroffen, aber nicht von selbst kritisch; der Hinterhalt gegen Ahnungslose bleibt wehrlos und kritisch. Skills dürfen gegen Wehrlose stärker machen und ihnen einen Krit erlauben (Spezialisierung Dolch). Wer festgehalten wird, ist nicht wehrlos: Er kann sich nicht bewegen und weicht schlechter aus, wehrt sich aber noch (siehe Waffenloser Kampf, Ringen).

### Verteidigung

Jede Schadensart hat ihre Abwehr an genau einer Stelle: Stumpf und Schnitt Rüstung und Zähigkeit (Körper und Bewegung), Gift und Alkohol Abwehr (Stoffwechsel und Pegel), Feuer, Säure, Lauge, Elektrisch und Kälte die Abhärtung hier, Magie und Psi in ihren Kategorien; neue Schadensarten späterer Epochen (etwa Strahlung) bringen ihre eigene Abhärtung nach demselben Muster mit. Skills geben nie volle Immunität: Spezialisierung, Gegenstände, Buffs und Fähigkeiten nähern den Widerstand zusammen einer Obergrenze, die nur sehr schwer zu erreichen ist; Skills allein tragen etwa die Hälfte. Angeborene Immunität von Gegnern ist Gegnerdesign und bleibt.

#### Ausweichen

**Im Spiel**

+ Eigenschaften: Gewandtheit, sekundär Sinnlichkeit
+ Ein Set allein für das Ausweichen, gegen Nahkampf und Fernkampf gleich; jede Stufe macht Ninkasi gleich viel schwerer zu treffen, der Gewinn je Stufe wird von selbst kleiner, unverwundbar wird sie nie
+ Vier Tiers, jeder wirkt gleich
+ Der Abzug der Rüstung aufs Ausweichen gehört den Rüstungsskills (siehe Körper und Bewegung)
+ Der Ausweichschritt (nach einem Ausweichen im Nahkampf tritt Ninkasi ohne Zeit auf ein freies Feld vom Angreifer weg und bricht Umzingelungen) ist eine Fähigkeit aus der Welt, die Ninkasi findet; Ausweichen ist ihre Voraussetzung

#### Entrinnen

**Im Spiel**

+ Eigenschaften: Gewandtheit, sekundär Sinnlichkeit
+ Gegen Flächen und Explosionen: Weicht Ninkasi aus, nimmt sie weniger als den halben Schaden, manchmal gar keinen, aber nie sicher keinen (Vorbild Evasion in D&D)
+ Nur gegen Flächen für einen Augenblick (Explosion, Feuerball, Schwall), denen ein Ausweichen gilt; liegende Flächen (Säure, Brand, Gas am Boden) wirken jede Runde, ihnen entgeht Ninkasi, indem sie das Feld verlässt; angekündigten Flächen entgeht sie, indem sie hinausgeht, die Warnung ist schon ihre Chance
+ Zwei Tiers, die sich stapeln: Lehrling gleichmäßig weniger Schaden nach dem Ausweichen, Geselle eine gedeckelte Chance, ganz ohne Schaden zu bleiben
+ Überschneidung mit Schildkampf: dessen Deckung mindert Flächenschaden immer, solange Ninkasi einen Schild trägt, Entrinnen nur nach einem Ausweichen; beide wirken nacheinander

#### Reaktion

**Im Spiel**

+ Eigenschaften: Gewandtheit, sekundär Sinnlichkeit
+ Ein eigener Rettungswurf vor der Überraschung, nicht das Ausweichen: er kommt vor dem Trefferwurf und hebt das Ausweichen nicht; die Chance wächst mit jeder Stufe, sicher wird sie nie
+ Lehrling: Rettungswurf gegen ausgelöste Fallen
+ Geselle: weniger Schaden durch Fallen; gegen eine Falle mit Säure oder Feuer stapelt er mit der Abhärtung, bis die Obergrenze des Widerstands kommt
+ Meister: Rettungswurf auch gegen andere Überraschungen, heute gegen jeden Angriff eines Wesens, das Ninkasi nicht wahrnimmt (ein Schütze aus dem Dunkeln), später etwa herabfallende Steine; er nutzt die Reaktion des Lehrlings, mit jeder Stufe einen größeren Teil davon
+ Göttlich: beim Auslösen verpufft die Falle mit einer Chance ganz, noch vor dem Rettungswurf, für alle, die nach Ninkasi kommen; Ninkasi bleibt stehen
+ Jeder Sinn, der Ninkasi mehr wahrnehmen lässt (Lauschen, später Telepathie), macht weniger Angriffe zu Überraschungen; Fallengespür entdeckt Fallen vorher, Reaktion rettet, wenn das misslingt

#### Parieren

**Im Spiel**

+ Eigenschaften: Gewandtheit, sekundär Körperlichkeit
+ Mit einer Nahkampfwaffe in der Hand blockt Ninkasi manchmal einen Nahkampfangriff, nie ein Geschoss; Klingen und Stangen bekommen so eine Rolle in der Verteidigung, auch ohne Schild
+ Wie gut, hängt von der Waffe ab: schwere Waffen und kurze Klingen parieren schlechter als ein Schwert; wie oft, von ihrem Tempo: nach einer Parade braucht die Waffe einen Augenblick, bis sie wieder bereit ist, eine schnelle Waffe fängt im Gedränge so mehrere Schläge kurz hintereinander ab, eine schwere nur den ersten
+ Lehrling: Chance zu parieren
+ Geselle: höhere Chance
+ Meister: Riposte, nach einem Parieren schlägt Ninkasi mit einer Chance zurück, die mit jeder Stufe steigt; sie kostet keine Zeit, auf eine Riposte folgt keine weitere
+ Göttlich: höhere Chance der Riposte
+ Die Riposte ist eine passive Reaktion ohne eigenen Befehl; eine Fähigkeit aus der Welt wie eine Konterhaltung (für einige Züge kontert jedes Parieren) ist die aktive Fassung, Parieren ihre Voraussetzung

#### Abhärtung

**Im Spiel**

+ Hitze: Feuer; Körperlichkeit, sekundär Trinkfestigkeit
+ Ätzendes: Säure und Lauge, das Brauereithema Reinigungsmittel; Körperlichkeit, sekundär Braukunde
+ Strom: Elektrisch; Körperlichkeit, sekundär Gewandtheit
+ Kälte: Kälte, Frost wie das Eis des Lagerkellers; Körperlichkeit, sekundär Trinkfestigkeit
+ Je drei Tiers: Lehrling und Geselle Widerstand, Meister Folgeschaden wie Brennen oder Verätzen hält kürzer

### Waffenloser Kampf

Die Faust ist, was bleibt, wenn die Waffe bricht, und sie soll bis in die Tiefe mithalten: Fäuste wachsen nicht mit der Tiefe wie Fundstücke, das gleichen kräftige Skills und Waffen für die Faust aus (Vorbild der waffenlose Kampf in DCSS, der spät mit Waffen mithält). Waffen für die Faust tragen den Tag `waffenlos` und bleiben so Faustkampf, durch die Epochen: Cestus, Schlagring, Krallenhandschuh, Dampffaust, Energiehandschuh; manche sind extrem schnell und schlagen viel öfter als jede Waffe.

#### Faustkampf

**Im Spiel**

+ Eigenschaften: Körperlichkeit, sekundär Gewandtheit
+ Die nüchterne Technik, das Boxen; steht allein ohne Grundset, Nahkampf allgemein wirkt zusätzlich auf die Faust
+ Lehrling: Genauigkeit
+ Geselle: Schaden, kräftig steigend
+ Meister: Kombination, nach einem Treffer folgt mit einer Chance ein zweiter Schlag, nach einem Fehlschlag nie (anders als das Nachsetzen der Langen Klingen); der Skill baut den angeborenen Angriff aus, er gibt keine Fähigkeit
+ Göttlich: die Faust der Göttin ignoriert einen Teil der Rüstung
+ Voraussetzung für den Kopfstoß, eine Fähigkeit aus der Welt (kurz betäubend, mit einer Chance auf Rückschlag gegen Ninkasi selbst)

#### Trunkene Faust

**Im Spiel**

+ Eigenschaften: Trinkfestigkeit, sekundär Gewandtheit
+ Was der Pegel sonst bestraft, wird im waffenlosen Kampf zum Vorteil, Gegenstück zur Standfestigkeit; der Faustkampf schlägt öfter, die Trunkene Faust weicht aus und wirft; steht allein ohne Grundset
+ Lehrling: Torkeln gibt Ausweichen, je höher der Pegel, desto mehr, nur ohne Waffe in der Hand
+ Geselle: Tritt, der waffenlose Angriff bekommt mit einer Chance einen zweiten, der zurückstößt; der Skill baut den angeborenen Angriff aus, er gibt keine Fähigkeit; auch der zweite Schlag der Kombination (Faustkampf, Meister) kann treten
+ Meister: Gegenwurf, weicht Ninkasi ohne Waffe in der Hand einem Nahkampfangriff aus, wirft sie den Angreifer mit einer Chance um, er ist bis zu seinem nächsten Zug wehrlos
+ Göttlich: im Rausch wird die Strafe des Pegels auf die Genauigkeit für waffenlose Angriffe zum Bonus, erst auf den höheren Stufen ganz; das Danebenschlagen bleibt, das mildert die Standfestigkeit

#### Ringen

**Im Spiel**

+ Eigenschaften: Körperlichkeit, sekundär Gewandtheit
+ Das Halten selbst; Grundset für Griffe, mit vier Tiers
+ Erschließt das Festhalten als Technik (siehe [Charakter.md](Charakter.md), Fähigkeiten): nur mit freien Händen, ein Wesen daneben, eines auf einmal; das Ziel kann sich nicht bewegen und weicht schlechter aus, ein Schritt von ihm ist ein Versuch, sich loszureißen; ein Schritt weg oder eine Waffe in der Hand lässt los
+ Lehrling: Chance des Festhaltens
+ Geselle: das Festhalten hält länger
+ Meister: Ninkasi reißt sich leichter los, wenn sie selbst gehalten wird, die Seite der Abwehr
+ Göttlich: Klammern, jeder waffenlose Treffer hält das Ziel mit einer Chance fest; anders als die Kombination des Faustkampfs, die nur ein zweites Mal schlägt
+ Ein Kopfstoß gegen ein festgehaltenes Ziel wirkt stärker; der Kopfstoß selbst gehört zum Faustkampf

#### Griffe

**Im Spiel**

+ Eigenschaften: Gewandtheit, sekundär Körperlichkeit
+ Was Ninkasi mit einem Gehaltenen macht; hängt gestaffelt an Ringen; die Griffe gehen nur gegen ein Ziel, das Ninkasi selbst festhält; das Würgen erschließt das Set als Technik (siehe [Charakter.md](Charakter.md), Fähigkeiten), weil alle Tiers an ihm hängen, die übrigen Griffe wie der Schulterwurf sind Fähigkeiten aus der Welt
+ Würgen: lässt nicht los, der Schaden steigt, solange der Griff hält, an der Rüstung vorbei; die Hände bleiben dabei frei für die Faust; damit lohnt Ringen gegen einzelne, zähe Gegner, und das längere Halten aus Ringen (Geselle) wird zum Hebel
+ Schulterwurf: gibt frei, wirft das Ziel ein Feld weg und um, ein Hindernis gibt Aufprall
+ Lehrling: Schaden der Griffe
+ Geselle: das Würgen steigt schneller
+ Meister: das Würgen steigt höher
+ Göttlich: Ohnmacht, wer bis zur gewöhnlichen Höhe des Würgens gewürgt ist, wird einmal je Griff bewusstlos und wehrlos, je Stufe länger; die gewöhnliche Höhe statt der des Meisters, damit der Meister die Ohnmacht nicht hinauszögert; anders als der Gegenwurf der Trunkenen Faust, der beim Ausweichen umwirft

### Nahkampf mit Waffen

Drei Schichten: Nahkampf allgemein, vier Gattungen, Spezialisierungen je Waffentyp. Was eine einzelne Waffe besonders macht (schnell oder langsam, Reichweite, Rüstung durchschlagen, schwer zu blocken, trifft alle Nachbarn), tragen ihre Daten; eine Axt ist so eine Klinge mit dem Zielmuster angrenzend, ein Flegel eine Wuchtwaffe, die sich nicht blocken lässt. Zweihändig ist keine Gattung, sondern Handhabung. Bei einem Stich mit dem Dolch wirken Nahkampf, kurze Klingen, Dolch und die Handhabung zusammen.

#### Nahkampf allgemein

**Im Spiel**

+ Eigenschaften: Körperlichkeit, sekundär Gewandtheit
+ Grundset mit vier Tiers für alles im Nahkampf, die Faust eingeschlossen wie jede Waffe
+ Lehrling: Genauigkeit, so viel, wie ein Tier Ausweichen beim Gegner nimmt
+ Geselle: etwas Schaden
+ Meister: Kritchance
+ Göttlich: Kritfaktor, der Krit trifft doppelt
+ Voraussetzung für jede Gattung und die Handhabung; die Tiefe liegt in den Gattungen, Lehrling und Geselle bleiben billig, Meister und göttlich stärken die Krits, an denen die göttlichen Tiers der Gattungen hängen

#### Gattungen

Muster: Lehrling Genauigkeit, Geselle Schaden, Meister Tempo, göttlich wie bei der Gattung.

+ Kurze Klingen: siehe unten
+ Lange Klingen: siehe unten
+ Wuchtwaffen: siehe unten
+ Stangenwaffen: siehe unten

##### Kurze Klingen

**Im Spiel**

+ Eigenschaften: Gewandtheit, sekundär Sinnlichkeit
+ Schnell, Krit, Hinterhalt, die Meuchelmörderin; Hopfenmesser, Dolch, Sichel, später Vibromesser
+ Lehrling Genauigkeit, Geselle Schaden, Meister Tempo des Angriffs nach dem Muster
+ Göttlich: Blutung, jeder Treffer setzt mit einer Chance, die mit der Stufe wächst, einen Stapel; die Stapel bluten an der Rüstung vorbei und halten nur kurz, wer schnell sticht, hält sie hoch; Wesen ohne Blut (etwa Hefen, Bakterien, Automaten) sind immun, das ist Gegnerdesign
+ Hängt gestaffelt an Nahkampf allgemein (siehe vorne, Form)

##### Wuchtwaffen

**Im Spiel**

+ Eigenschaften: Körperlichkeit, sekundär Trinkfestigkeit
+ Stumpf, langsam, viel Schaden, die Brauserkerin; Schöpfkelle, Fasshammer, Streitkolben, Braupaddel, später Dampfhammer und Elektroschlagstock
+ Lehrling Genauigkeit, Geselle Schaden, Meister Tempo des Angriffs nach dem Muster
+ Göttlich: ein Krit betäubt kurz mit einer Chance, die mit der Stufe wächst, betäubt ist wehrlos; erst der nächste Krit nach dem Erwachen betäubt wieder, Betäubungen in Folge werden kürzer, so bleibt es ein Atemholen und keine Fessel
+ Hängt gestaffelt an Nahkampf allgemein (siehe vorne, Form)

##### Lange Klingen

**Im Spiel**

+ Eigenschaften: Gewandtheit, sekundär Körperlichkeit
+ Schaden, Parieren, die Fechterin; Schwert, Säbel, Zweihänder (mit Zweihand), später Kettensäge
+ Lehrling Genauigkeit, Geselle Schaden, Meister Tempo des Angriffs nach dem Muster
+ Göttlich: Nachsetzen, nach jedem Angriff, ob Treffer oder nicht, folgt mit einer Chance sofort ein zweiter; nicht an den Krit gebunden, sonst würden Krits verheerend
+ Hängt gestaffelt an Nahkampf allgemein (siehe vorne, Form)

##### Stangenwaffen

**Im Spiel**

+ Eigenschaften: Gewandtheit, sekundär Klugheit
+ Reichweite und Abstand halten als Taktik; Maischegabel, Speer, Hellebarde, später Bajonett und Energielanze; die Reichweite trägt die Waffe, kein Skill hebt sie, und mehr Gegner in einer Linie wäre ein Kniff einer Spezialisierung
+ Lehrling Genauigkeit, Geselle Schaden, Meister Tempo des Angriffs nach dem Muster
+ Göttlich: Zuvorkommen, wer in die Reichweite tritt, wird mit einer Chance, die mit der Stufe wächst, sofort getroffen, bevor er daneben steht
+ Hängt gestaffelt an Nahkampf allgemein (siehe vorne, Form)

#### Spezialisierungen

+ Je Waffentyp vier Tiers, wirksam nur für Waffen mit dem Tag ihres Typs
+ Voraussetzungen: der Lehrling die Gattung im Gesellen-Tier auf Stufe 3, der Meister die Gattung im Meister-Tier auf Stufe 3, Geselle und göttlich nur die Leiter im eigenen Set; so kommt sie früh genug, um einen Fund zu nutzen, ist aber nicht der erste Kauf
+ Der Rang folgt dieser Stellung, nicht dem Tier im eigenen Set: der Lehrling kostet wie ein Geselle, der Geselle wie ein Meister, Meister und göttlich beide wie ein göttlicher Tier
+ Muster: Lehrling, Geselle und Meister bringen je mehr Schaden und einen eigenen Kniff, göttlich ist allein ein Kniff, der die Waffe anders spielen lässt
+ Wenige Typen je Gattung, und jede Waffe gehört zu genau einem: der Typ ist ein Tag an der Waffe, eine neue Waffe braucht kein neues Set, und keine Waffe bleibt auf Dauer ohne Spezialisierung hinter den anderen zurück; was eine einzelne Waffe besonders macht, tragen ihre Werte und Fähigkeiten, die Schöpfkelle etwa schöpft Flüssigkeit vom Boden und schleudert sie
+ Typen im Entwurf:
  + Kurze Klingen: Dolch (Dolche, Messer)
  + Lange Klingen: Schwert (alle Schwerter), Axt (alle Äxte)
  + Wuchtwaffen: Braupaddel (Paddel, Schöpfkelle), Keule (Keule, Streitkolben, Fasshammer)
  + Stangenwaffen: Speer (Speer, Maischegabel), Hellebarde
+ Jede hat ihre eigenen Kniffe, etwa Dolch und Braupaddel (siehe unten)
+ Sie entstehen mit den Waffen des Inhalts, der Katalog legt nur das Muster fest; Ausnahmen sind der Dolch, mit dem Ninkasi beginnt, das Braupaddel, die Waffe der Brauserkerin, und der Bogen, die Waffe der Jägerin
+ Hinterhalt: Schleichen bringt Ninkasi ungesehen heran (siehe Wahrnehmung), die Waffe bestimmt, was er anrichtet (kurze Klingen, Spezialisierung Dolch); kein eigenes Set

##### Dolch

**Im Spiel**

+ Eigenschaften: Gewandtheit, sekundär Sinnlichkeit
+ Die Waffe der Meuchelmörderin: sie lebt davon, dass das Opfer sie nicht kommen sieht oder sich nicht wehren kann
+ Lehrling: mehr Schaden, und der Hinterhalt gegen Ahnungslose schlägt härter zu
+ Geselle: mehr Schaden, und ein Krit gegen Wehrlose, die sonst nie kritisch getroffen werden
+ Meister, Zwischen die Rippen: mehr Schaden, und gegen Ahnungslose und Wehrlose zählt die Rüstung weniger, voll gelernt gar nicht; anders als der Panzerbrecher der Präzision, der einen Krit braucht
+ Göttlich, Mordserie: nach einem tödlichen Stich sind Ninkasis nächste Stiche kurz Hinterhalte, anfangs nur manchmal, voll gelernt immer; so stärkt er alle Tiers darunter und lohnt in der Gruppe, gegen einen einzelnen Gegner bringt er nichts
+ Mit dem Ortswechsel (Meister) teilt er sich den Hinterhalt gegen wache Gegner: das Blinzeln eröffnet, die Mordserie setzt fort

##### Braupaddel

**Im Spiel**

+ Eigenschaften: Körperlichkeit, sekundär Trinkfestigkeit
+ Die Waffe der Brauserkerin: sie schlägt schwächer zu als ein Zweihänder und lebt von dem, was sie mitbringt, dem Rundumschlag gegen viele und dem Anstürmen gegen Ferne; das Set macht beide stärker
+ Die Kniffe wirken nur mit dem Braupaddel in der Hand; Rundumschlag und Anstürmen anderer Waffen stärkt Zweihand
+ Lehrling, Weiter Schwung: mehr Schaden, und der Rundumschlag ist schneller wieder bereit
+ Geselle, Wucht des Anlaufs: mehr Schaden, und das Anstürmen trifft härter
+ Meister, Umrennen: mehr Schaden, und ein Treffer beim Anstürmen wirft das Ziel um, anfangs nur manchmal, voll gelernt immer, bei Wiederholung kürzer wie jede Kontrolle
+ Göttlich, Neuer Schwung: nach einem tödlichen Hieb sind Rundumschlag und Anstürmen sofort wieder bereit, anfangs nur manchmal, voll gelernt immer; lohnt in der Gruppe wie die Mordserie des Dolchs, gibt aber Fähigkeiten statt Hinterhalten
+ Umrennen und die Betäubung der Wuchtwaffen (göttlich) machen beide wehrlos; die abnehmende Kontrolle hält sie zusammen im Zaum

### Handhabung

Quer zu den Gattungen: Bei einer Waffe wirken beide Seiten, das Braupaddel als Wuchtwaffe und als Zweihand. Die Handhabung hat ihr eigenes Muster, damit Gattung und Handhabung nicht beide Genauigkeit und Schaden geben. Vier Wahlen für die Hände: Zweihänder, zwei Waffen, Waffe und freie Hand (Fechten), Waffe und Schild (siehe Schilde). Die zweite Hand trifft schlechter, schwächer und langsamer; Zwei Waffen baut diesen Abzug ab, damit zwei Waffen eine Wahl sind und nicht einfach mehr.

Zweihand, Zwei Waffen und Fechten hängen wie die Gattungen gestaffelt an Nahkampf allgemein (siehe vorne, Form).

#### Zweihand

**Im Spiel**

+ Eigenschaften: Körperlichkeit, sekundär Gewandtheit
+ Lehrling: die Anforderungen zweihändiger Waffen sinken, schwere Waffen werden früher führbar; eine Eigenschaft über der Anforderung bringt nichts dazu, Eigenschaften speisen keine Kampfwerte (siehe [Charakter.md](Charakter.md), Eigenschaften)
+ Geselle: der Abzug zweihändiger Waffen aufs Ausweichen sinkt, wie bei den Rüstungsskills; der Kritfaktor gehört zu Nahkampf allgemein (göttlich)
+ Meister: Rundumschlag und Anstürmen werden stärker, mit kürzerer Abklingzeit; beide kommen als Fähigkeiten mit der Waffe, heute am Braupaddel, der Rundumschlag auch am Probezweihänder
+ Göttlich: Durchschlag, was ein tödlicher Hieb an Schaden übrig hat, trifft einen Feind daneben, den Ninkasi erreicht; ohne Trefferwurf, ohne Krit und nie weiter
+ Überschneidung mit der Spezialisierung Braupaddel: auch sie stärkt Rundumschlag und Anstürmen; beide wirken über den Tag der Fähigkeit und stapeln

#### Zwei Waffen

**Im Spiel**

+ Eigenschaften: Gewandtheit, sekundär Sinnlichkeit
+ Ohne das Set sind zwei Waffen etwa so stark wie eine: die zweite Hand trifft schlechter und schwächer, und die ganze Aktion dauert länger; das Set baut die Abzüge ab, voll ganz, und erst dann sind zwei Waffen mehr als eine
+ Lehrling: der Abzug der zweiten Hand auf die Genauigkeit sinkt
+ Geselle: der Abzug auf den Schaden sinkt
+ Meister: der Abzug auf das Tempo sinkt, die Aktion kostet nicht mehr als die langsamere Waffe
+ Göttlich: Wechselschlag, nach einem Krit der einen Waffe schlägt die andere sofort noch einmal, auch weiter im Wechsel
+ Lehrling und Geselle geben keine Genauigkeit und keinen Schaden über den Grundwert, sie bauen nur den Abzug der zweiten Hand ab; das Muster der Handhabung bleibt so gewahrt
+ Eine Fackel in der zweiten Hand ist eine Waffe und trägt den Abzug; wer Licht ohne Abzug will, nimmt die Laterne

#### Fechten

**Im Spiel**

+ Eigenschaften: Gewandtheit, sekundär Klugheit
+ Mehr Ausweichen und Parieren, solange die zweite Hand frei ist; ohne diesen Stil hätte die freie Hand keinen Wert; was die zweite Hand hält, auch eine Laterne, macht sie unfrei
+ Tiers: Lehrling Ausweichen (keine Genauigkeit, die geben die Gattungen, siehe Handhabung), Geselle Parieren, Meister die Finte: nach jedem Angriff, ob Treffer oder nicht, ist das Ziel mit einer Chance, die mit der Stufe wächst, getäuscht, seine Verteidigung sinkt bis nach dem nächsten Angriff gegen es, wer auch immer ihn führt; göttlich Blöße: gegen ein getäuschtes Ziel krittet Ninkasi weit öfter
+ Passt zu langen Klingen und Parieren, die Fechterin
+ Überschneidung mit Parieren: der Geselle hebt dieselbe Chance zu parieren wie Parieren selbst, nur solange die zweite Hand frei ist; beide stapeln sich, Fechten gibt also keine eigene Parade, sondern eine bessere
+ Überschneidung mit Präzision: deren Lehrling senkt das Ausweichen des Ziels bei jedem Angriff, die Finte nur nach ihrem Wurf, dafür auch Blocken und Parieren; beide wirken nacheinander
+ Die Finte nützt nur gegen ein Ziel, das sich verteidigt; gegen Wesen ohne Ausweichen, Blocken und Parieren täuscht sie ins Leere

#### Waffenwechsel

**Im Spiel**

+ Eigenschaften: Gewandtheit, sekundär Körperlichkeit
+ Quer zu den Wahlen für die Hände und zu Fern- und Nahkampf, deshalb steht es allein, ohne Grundset: Der Wechsel kostet Zeit (siehe [Grundlagen.md](Grundlagen.md), Zeit und Tempo), das Set macht ihn billiger, ohne die Abwägung aufzuheben
+ Tiers: Lehrling der Wechsel kostet weniger Zeit, Geselle der Wechsel zwischen Fern- und Nahkampf noch weniger, Meister der Angriff direkt nach dem Wechsel trifft genauer, göttlich einmal je Abklingzeit ein Wechsel ohne Zeit

### Fernkampf

Werfen ist eine angeborene Grundfähigkeit wie der Sprint: Jede Ninkasi wirft, der Skill macht es besser. Was ein Wurf oder Schuss trifft: ein Geschoss das erste Wesen auf der Bahn, auch ein Strahl, denn alles in einer Linie zu treffen wäre zu mächtig und bleibt den göttlichen Tiers der Spann- und Energiewaffen vorbehalten; Zerplatzendes (Tränke, Flaschen) trifft eine Fläche um den Aufschlag. Bei Flächen kommt es auf genaues Zielen weniger an: Ein Fehlwurf landet ein, zwei Felder daneben und trifft trotzdem das meiste; das Werfen macht die Streuung kleiner. Die Reichweite eines Wurfs folgt dem Gewicht des Gegenstands und wächst mit dem Skill.

Auf Entfernung trifft jeder Wurf und Schuss schlechter; eine Waffe, die weiter reicht, bleibt auch länger genau, und manche Waffen weichen davon ab (die Schrotflinte trifft nah gut und weit kaum). Skills, Ausrüstung und Gefundenes können den Abzug mindern. Ein Fehlschuss ist nicht verloren: er fliegt weiter und kann treffen, wer dahinter steht, Feind wie Freund; in eine Reihe von Gegnern zu schießen lohnt sich, Verbündete hinter dem Ziel sind in Gefahr.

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

**Im Spiel**

+ Eigenschaften: Gewandtheit, sekundär Sinnlichkeit
+ Grundset mit vier Tiers wie Nahkampf allgemein, für alle Schusswaffen, nicht für das Werfen
+ Lehrling: Genauigkeit auf Entfernung, voll ausgebaut bleibt nur ein kleiner Teil des Abzugs
+ Geselle: etwas Schaden
+ Meister: Reichweite; die neuen Felder kosten Genauigkeit wie die alten, dazu passt der Lehrling
+ Göttlich: Kritfaktor, der Krit trifft doppelt; vor allem der erste Schuss auf ein ahnungsloses Ziel aus der Ferne
+ Voraussetzung für die Schusswaffen; Meister und göttlich wirken unabhängig von der Gattung und außerhalb ihres Musters (Genauigkeit, Schaden, Tempo)

#### Werfen

**Im Spiel**

+ Eigenschaften: Gewandtheit, sekundär Körperlichkeit
+ Steht allein: auch die Brau-Magierin ohne Fernkampf wirft ihre Tränke, ein wenig Werfen reicht ihr, weil Flächen verzeihen
+ Lehrling: Genauigkeit und weniger Streuung
+ Geselle: Reichweite
+ Meister: Tempo
+ Göttlich: Doppelwurf, mit einer Chance fliegt ohne Zeit ein zweites Stück desselben Stapels hinterher; nur Wurfwaffen, denn Zerspringendes ist das Metier der Brau-Magierin, die größere Fläche des Gebrauten gibt die Alchemie
+ Wurfwaffen: Wurfmesser, Speer, Bumerang, später Granaten

#### Spannwaffen

**Im Spiel**

+ Eigenschaften: Gewandtheit, sekundär Körperlichkeit
+ Schleuder, Bogen, Armbrust; die Jägerin
+ Munition: Pfeile, Bolzen und Steine landen und lassen sich aufheben, mit einer Chance zu brechen (Vorbild Brogue)
+ Schleuder und Bogen ohne Magazin, die Armbrust lässt sich vorladen und lädt lange nach wie eine Feuerwaffe
+ Lehrling Genauigkeit, Geselle Schaden, Meister Tempo des Spannens (Schuss und Nachladen), göttlich Durchschuss: der Pfeil fliegt durch das erste Ziel weiter, mit höheren Stufen durch mehrere
+ Hängt gestaffelt an Fernkampf allgemein (siehe vorne, Form)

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

+ Je Waffentyp vier Tiers nach dem Muster des Nahkampfs: Bogen (siehe unten) und Armbrust bei den Spannwaffen, offen ist, wohin die Schleuder gehört; Feuer-, Druck- und Energiewaffen bekommen ihre Typen nach derselben Regel mit dem Inhalt

##### Bogen

**Im Spiel**

+ Eigenschaften: Gewandtheit, sekundär Sinnlichkeit
+ Die Waffe der Jägerin: sie bleibt stehen, schießt sich ein und hält die Gegner auf Abstand
+ Lehrling, Eingeschossen: mehr Schaden, und wer gerade geschossen hat, trifft beim nächsten Schuss öfter kritisch; ein Schritt dazwischen, und der Vorteil ist weg
+ Geselle, Festnageln: mehr Schaden, und ein Krit nagelt das Ziel fest, es kann kurz keinen Schritt tun, aber weiter zuschlagen und schießen; anfangs nur manchmal, voll gelernt immer, bei Wiederholung kürzer wie jede Kontrolle
+ Meister, Stehendes Ziel: mehr Schaden, und Festgenagelte trifft sie viel öfter kritisch
+ Göttlich, Pfeil auf der Sehne: nach einem tödlichen Schuss liegt der nächste Pfeil schon bereit, er und die folgenden gehen kurz doppelt so schnell, anfangs nur manchmal, voll gelernt immer; lohnt in der Gruppe wie die Mordserie des Dolchs, gibt aber Tempo statt Hinterhalten
+ Die Krits addieren sich mit denen der Präzision (Geselle); der erste Schuss auf ein ahnungsloses Ziel krittet immer und nagelt darum auch fest

### Schilde

#### Schildkampf

**Im Spiel**

+ Eigenschaften: Körperlichkeit, sekundär Gewandtheit
+ Steht allein, ohne Grundset
+ Ein Schild blockt Angriffe im Nahkampf und Geschosse; besondere, magische Schilde auch Magie, Psi und Strahlen, wenn ihre Daten es sagen
+ Jeder Tier senkt nebenbei Gewicht und Verlangsamung des Schilds: wer mit dem Schild blockt, trägt ihn auch leichter; Schilde brauchen so keine Rüstungsskills
+ Lehrling: mehr Blocken
+ Überschneidung mit Parieren: das Blocken des Schilds kommt vor dem Parieren der Waffe und ist ein eigener Wurf; Schild und Waffe wehren also nacheinander ab, keiner hebt den Wert des anderen
+ Geselle: Deckung, hinter dem Schild trifft Ninkasi von Flächen und Explosionen nur ein Teil
+ Überschneidung mit Entrinnen: beide mindern Schaden von Flächen und Explosionen, Entrinnen nur nach einem Ausweichen, die Deckung immer, solange Ninkasi einen Schild trägt; beide wirken nacheinander
+ Meister: der Schildschlag wird stärker, eine Fähigkeit, die mit dem Schild kommt und stößt oder kurz betäubt; wie der Rundumschlag beim Zweihänder führt ihn jede, die den Schild trägt, der Meister macht ihn wirksamer
+ Göttlich: Zurückwerfen, ein geblocktes Geschoss oder ein geblockter Strahl prallt mit einer Chance auf die Schützin zurück; nur, was der Schild blocken kann; Psychokinese (Meister) lenkt Geschosse schon vorher ab, ohne sie zurückzuwerfen
+ Schildarten in den Daten: Buckler (leicht, schnell, passt zum Fechten), Schild, Turmschild (schwer, viel Deckung, bremst), später etwa ein Energieschild; damit der Buckler zum Fechten passt, braucht es eine Handhabung für Waffe und Schild, heute zählt der Schild in der zweiten Hand wie eine Laterne

### Präzision

**Im Spiel**

+ Eigenschaften: Gewandtheit, sekundär Sinnlichkeit
+ Nur für körperliche Angriffe (Nahkampf, Fernkampf, Wurf); Magie und Psi haben eigene Skills für Krits, sonst würde Präzision zum Pflichtskill jedes Builds
+ Steht allein und umgeht die Abwehr, statt Krits zu verstärken: Kritchance im Nahkampf und Kritfaktor geben schon Meister und göttlich der Grundsets Nahkampf allgemein und Fernkampf allgemein
+ Lehrling: gezielter Treffer, ein Teil des Ausweichens des Ziels zählt nicht
+ Geselle: Kritchance für Schüsse und Würfe, das Gegenstück zum Meister von Nahkampf allgemein
+ Meister: Panzerbrecher, bei einem Krit zählt ein Teil der Rüstung des Ziels nicht
+ Göttlich: Schwachstelle, ein Krit macht das Ziel für kurze Zeit verwundbar (weniger Rüstung), auch für Verbündete

### Bestreichen

**Im Spiel**

+ Eigenschaften: Gewandtheit, sekundär Braukunde
+ Elixiere und Gifte auf Waffen und Munition (siehe [Brauen.md](Brauen.md), Bestreichen); wie stark das Gebraute wirkt, bestimmt die Alchemie (siehe Magie, Wege), das Set bestimmt, wie lange und wie bequem; passt zur Meuchelmörderin (Vorbilder die Öle in The Witcher 3 und die Gifte in Skyrim)
+ Steht allein wie Präzision; bestreichen lässt sich auch ohne das Set und auch im Kampf, nur langsam
+ Tiers: Lehrling ein Anstrich hält mehr Treffer, Geselle Auftragen kostet weniger Zeit und taugt so im Kampf, Meister ein Fläschchen reicht für einen ganzen Stapel Munition, göttlich ein Krit trifft auch mit dem Anstrich kritisch, er wirkt stärker

Umsetzung: teilweise, siehe [Wesen.md](Wesen.md), Kampfwerte (Profile mit Tags, Gattungen und Handhabung, Kampfwerte, Wehrlos, Bedingungen `gegenueber_ahnungslos`, `gegenueber_wehrlos`, `gegenueber_zustand`, `pegel_ab`, `waffenlos` und `handhabung`, Chance der Profile über `profilchance`), Skills und Lernen, Fernkampf (das Modell der Fernwaffen mit Munition, Magazin und Salve, Abzug nach Entfernung, Weiterflug, Durchschuss), Tempo der Gattungen über die Tags an den Zeitkosten von Nahkampf, Schuss und Nachladen und Bewegung (Werfen mit Reichweite nach Gewicht, Streuung und Doppelwurf), Reichweite im Nahkampf und Zuvorkommen, Parieren mit Abklingzeit nach dem Tempo der Waffe und Riposte, Abzug der zweiten Hand mit Minderung über `zweiteHand.<abzug>`, Abwehr des Ziels umgehen über `ausweichen_des_ziels`, `ruestung_des_ziels` und `ruestung_bei_krit`, Rettungswurf vor Fallen und Überraschungen, Zurückwerfen, Entrinnen nach dem Ausweichen gegen Flächen, [Gegenstaende.md](Gegenstaende.md), Ausrüstung (Tags des Waffenwechsels, freier Wechsel mit Abklingzeit, Schilde mit Blocken nach den Tags des Angriffs, Deckung über den Tag `flaeche`), [Wirkungen.md](Wirkungen.md), Zustände (Folgeschaden mit dem Tag seiner Schadensart, kürzer über `dauer.zustand`, Blutung, Immunität gegen Zustände nach Tags, Betäubung, Umgeworfen, Festhalten mit Losreißen, längeres Halten über `zustandsdauer_gesetzt`, Griffe gegen Festgehaltene mit wachsendem Würgen und Ohnmacht bei einer Zahl der Stapel, Verwundbar, Getäuscht bis zum nächsten Angriff, Auslöser nur bei Krit oder nach dem Grund); offen: eine Handhabung für Waffe und Schild, der Ausweichschritt als Fähigkeit aus der Welt, Tags der Waffentypen für die Spezialisierungen außer Dolch und Bogen, Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 20

## Brauen

Brauen ist die einzige Herstellung von Bier, Tränken und Giften: gebraut wird nur Bier im engen Sinn (siehe [Brauen.md](Brauen.md), Getränke), Tränke und Gifte entstehen als Absud; Magie hat keine eigene Alchemie neben dem Brauen: sie lenkt die Gärung des Absuds und steigert die Wirkung des Gebrauten (siehe Magie). Bauen und Reparieren gehören zum Handwerk (siehe Anlagen und Fallen). Brauen ist eine Gabe der Göttin, eine angeborene Fähigkeit jeder Ninkasi wie das Werfen (siehe [Charakter.md](Charakter.md), Fähigkeiten); die Skills heben Gelingen, Ausbeute und Güte und erweitern die Fähigkeiten in Ausbaustufen. Die Sets folgen den Schritten des Brauens und dem, was ein Sud ergibt, das Brausystem steht in [Brauen.md](Brauen.md). Vorbilder: EVE Online (Industry macht die Fertigung schneller), RimWorld (die Fertigkeit senkt die Gefahr verdorbener Speisen, die Sauberkeit wirkt daneben), Caves of Qud (Baupläne finden sich unterwegs, die Skills machen sie baubar).

Muster der Tiers: Lehrling Gelingen, Geselle Ausbeute, Meister Güte; einzelne Sets weichen ab. Die Schulen schließen sich so wenig aus wie die Waffengattungen. Die Kessel aufzustellen, zu bauen und zu pflegen gehört zu Anlagen und Fallen.

### Rezepte

+ Was ein Rezept ist, wie Hausrezepte entstehen und was sich stapelt, steht in [Brauen.md](Brauen.md), Rezepte
+ Ein Rezept nennt die Arten seiner Zutaten, seine Kultur und seine Schule als Tags, über die die Sets wirken
+ Das erste Gelingen jedes gefundenen Rezepts bringt EP (siehe [Charakter.md](Charakter.md), EP aus Bewältigtem); Hausrezepte nicht, weil es endlos viele gäbe

### Brauen allgemein

**Im Spiel**

+ Eigenschaften: Braukunde, sekundär Klugheit
+ Lehrling: der Sud gelingt öfter, er verdirbt seltener, und der Absud misslingt seltener
+ Geselle: mehr Ausbeute als Stärke je Portion (anders als die Ausbeute der Rohstoffe, die mehr Extrakt gibt): dasselbe Profil wirkt stärker, der Absud wird mächtiger; Stil und Rezept bleiben, wie sie sind, voll ausgeskillt über das physikalisch Mögliche hinaus (siehe [Brauen.md](Brauen.md), Grundsätze)
+ Meister: Sude halten länger, jede Stufe des Reifens und Verderbens dauert länger
+ Göttlich: Brauen aus der Hand, Ninkasi braut kleine Sude ohne Kessel, je Stufe eine Portion mehr; ein echter Kessel in der Nähe geht vor, im Kampf bleibt Brauen verboten; die einzige Ausnahme vom Brauen am Kessel (siehe [Brauen.md](Brauen.md), Kessel)
+ Grundset mit vier Tiers; Meister und göttlich wirken unabhängig von der Schule und anders als das Muster der Schulen (Güte); mehrere Kessel zugleich bleiben ein Konzept (siehe Offen)
+ Voraussetzung für alle anderen Sets der Kategorie

### Hygiene

**Im Spiel**

+ Eigenschaften: Klugheit, sekundär Braukunde
+ Zwei Tiers: Lehrling seltener verdorbene Sude, Geselle ein misslungener Sud bleibt öfter nur sauer, statt zu verderben, ohne dass ein Verderber entsteht; voll ausgeskillt bleibt ein Restrisiko
+ Der Lehrling senkt das Verderben ein zweites Mal neben Brauen allgemein (Lehrling), multiplikativ, wie eine Gattung neben ihrem Grundset
+ Gilt beim Brauen; was sonst im Gepäck verdirbt, pflegt die Kennerschaft (siehe Wahrnehmung), das Reifen der Sude bleibt beim Brauen

### Rohstoffe

Ein Set je Art von Rohstoffen mit drei Tiers: Ohne Skill gibt eine Art weniger Ausbeute und Güte; Lehrling mehr Ausbeute (mehr Extrakt je Stück, also ein stärkerer Sud mit mehr Alkohol oder Süße), Geselle stärkere Wirkung, Meister höhere Güte. Wirkung und Güte zählen nach dem Anteil der Art an den Grundstoffen, so geben alle Sets der Grundstoffe zusammen nie mehr als das stärkste allein. Kräuter und Würze folgen dem Muster nur zum Teil: Kräuter geben keinen Extrakt und sind kein Grundstoff, ihr Set stärkt feste Wirkungen und PP, seine Güte kommt zu der der Grundstoffe dazu. Die Sets wirken beim Brauen, nicht beim Sammeln: Rohstoffe aufzulesen braucht keinen Skill, ein tiefes System des Sammelns ist nicht geplant.

+ Getreide: siehe unten
+ Früchte: siehe unten
+ Honig und Zucker: siehe unten
+ Kräuter und Würze: siehe unten
+ Hopfen: Bittere und Haltbarkeit; Braukunde, sekundär Sinnlichkeit; erst mit dem ersten Hopfenfund lernbar (`freischaltung`); das Aroma gehört der Schule Hopfenstopfen

#### Getreide

**Im Spiel** (Zahlen in [Entwicklung.md](Entwicklung.md), Grundgerüst)

+ Eigenschaften: Braukunde, sekundär Klugheit
+ Gerste, Emmer, Weizen, Malz und Brot (Kvas, Bappir); die Grundlage, schon ohne Skill brauchbar
+ Hängt gestaffelt an Brauen allgemein (siehe vorne, Form)
+ Lehrling: mehr Ausbeute, auch im Absud; was die Kultur nicht verträgt, bleibt als Süße, mit Hefen und Kulturen (Lehrling) vergärt es
+ Geselle: Sude wirken stärker, nach dem Anteil des Getreides, neben Brauen allgemein (Geselle)
+ Meister: höhere Güte, nach dem Anteil des Getreides, in kleinen Schritten neben Sumerische Tradition (Meister), Hefen (Meister) und Rezeptur (Lehrling)
+ Göttlich: rohes Getreide wird so stark wie Malz, schmeckt aber kaum durch; eine kräftige Grundlage, in der die anderen Zutaten den Ton angeben

#### Früchte

**Im Spiel** (Zahlen in [Entwicklung.md](Entwicklung.md), Grundgerüst)

+ Eigenschaften: Braukunde, sekundär Sinnlichkeit
+ Datteln, Feigen, Granatäpfel, später Trauben und Äpfel; im Bier meist Beigabe zum Getreide (siehe [Brauen.md](Brauen.md), Getränke)
+ Hängt gestaffelt an Brauen allgemein (siehe vorne, Form)
+ Lehrling: mehr Ausbeute, auch im Absud; was die Kultur nicht verträgt, bleibt als Süße
+ Geselle: Sude wirken stärker, nach dem Anteil der Früchte; neben Getreide (Geselle) wirkt so auch der gemischte Sud ganz
+ Meister: höhere Güte, nach dem Anteil der Früchte, in größeren Schritten als bei Getreide, weil Früchte selten die Grundlage sind
+ Göttlich: Sude füllen mehr MP, nach dem Anteil der Früchte; mehr MP bei gleichem Pegel, das Bier der Magierin

#### Honig und Zucker

**Im Spiel** (Zahlen in [Entwicklung.md](Entwicklung.md), Grundgerüst)

+ Eigenschaften: Braukunde, sekundär Trinkfestigkeit
+ Honig, Dattelsirup und andere eingekochte Süße; im Bier Beigabe zum Getreide, viel Extrakt je Stück
+ Hängt gestaffelt an Brauen allgemein (siehe vorne, Form)
+ Lehrling: mehr Ausbeute, auch im Absud; was die Kultur nicht verträgt, bleibt als Süße, mit Hefen und Kulturen (Lehrling) vergärt mehr davon
+ Geselle: Sude wirken stärker, nach dem Anteil des Zuckers
+ Meister: höhere Güte, nach dem Anteil des Zuckers, in denselben Schritten wie bei Früchten
+ Göttlich: die Süße heilt länger nach, nach dem Anteil des Zuckers; nicht schneller, darum für lange Kämpfe und die Zeit danach

#### Kräuter und Würze

**Im Spiel** (Zahlen in [Entwicklung.md](Entwicklung.md), Grundgerüst)

+ Eigenschaften: Braukunde, sekundär Sinnlichkeit
+ Gruit, die Würze vor dem Hopfen, mit festen Wirkungen (siehe [Brauen.md](Brauen.md), Zutaten); Früchte füllen MP, Honig heilt lange nach, Kräuter füllen PP und geben dem Sud eine Wirkung für die Trinkerin
+ Hängt gestaffelt an Brauen allgemein (siehe vorne, Form)
+ Lehrling: Kräuterkunde, die Vermutung über unbekannte Kräuter stimmt öfter (siehe [Brauen.md](Brauen.md), Absud), und Sude füllen mehr PP, gleich woher die Kräuternote kommt
+ Geselle: feste Wirkungen brauchen weniger Kraut, werden bei gleicher Menge stärker und halten auch in schalen Suden eher; länger macht sie allein die Alchemie (Geselle)
+ Meister: höhere Güte, nach dem Anteil der Kräuter an allen Zutaten; auf die feste Wirkung hat die Güte keinen Einfluss
+ Göttlich, Gruit: eine zweite, andere feste Wirkung bleibt im Sud, anfangs nur kurz, voll gelernt so lange wie die erste; die Schule Gruit (siehe [Brauen.md](Brauen.md), Brauschulen) erlaubt daneben eine weitere

### Hefen und Kulturen

**Im Spiel** (Zahlen in [Entwicklung.md](Entwicklung.md), Grundgerüst)

+ Eigenschaften: Braukunde, sekundär Sinnlichkeit
+ Hängt gestaffelt an Brauen allgemein (siehe vorne, Form)
+ Kulturen: Bierhefe, wilde Hefe, Brettanomyces, Kveik, Milchsäure- und Essigbakterien, Koji, Sauerteig; wie Ninkasi sie gewinnt und trägt, steht in [Brauen.md](Brauen.md), Kulturen
+ Koji verzuckert rohes Getreide wie Getreide (göttlich); kommt es ins Spiel, braucht es daneben etwas Eigenes
+ Lehrling: höherer Vergärungsgrad, die Kultur verträgt mehr Alkohol, auch die wilde Flora; der Sud wird stärker und trockener, süße Biere verlieren etwas Süße
+ Geselle: Veredeln, je öfter eine Kultur gebraucht wird, desto stärker wirken ihre Sude und desto seltener verderben sie; je Stufe ein höherer Grad; die Wirkung hebt auch Brauen allgemein (Geselle), das Verderben senken auch Brauen allgemein und Hygiene (Lehrling), hier aber erst durch Gebrauch
+ Meister: höhere Güte der Gärung, nur mit einer eigenen Kultur, nicht mit der wilden Flora; in kleinen Schritten neben Sumerische Tradition (Meister) und Rezeptur (Lehrling)
+ Göttlich: Mutation, beim Brauen entsteht manchmal eine neue Form der Kultur mit einem zufälligen Merkmal; die alte bleibt, die neue erbt ihre Veredelung; der dritte Weg zu seltenen Formen neben Begegnung und Fund
+ Die Hefe als Wesen gehört nicht hierher (siehe Soziales, Wesenskunde)

### Brauschulen

Je Schule ein Set nach dem Muster der Kategorie, wirksam nur für Rezepte mit ihrem Tag, dazu ein Kniff je Schule:

+ Sumerische Tradition: siehe unten
+ Spontane Gärung: siehe unten
+ Reinheitsgebot: siehe unten
+ Hopfenstopfen: Hopfen kalt in den fertigen Sud, Aroma statt Bittere, späte Epoche; Braukunde, sekundär Sinnlichkeit; mit dem ersten Hopfen lernbar
+ Weitere Kandidaten nach Epochen stehen in [Brauen.md](Brauen.md), Brauschulen

#### Sumerische Tradition

**Im Spiel** (Zahlen in [Entwicklung.md](Entwicklung.md), Grundgerüst)

+ Eigenschaften: Braukunde, sekundär Sinnlichkeit
+ Bappir, Datteln, Honig, Tonkrug, die Brauweise Ninkasis; wirkt nur auf Sude, die Ninkasi mit dieser Schule braut, die Schule selbst lernt sie in der Welt
+ Hängt gestaffelt an Brauen allgemein (siehe vorne, Form)
+ Lehrling: Sude verderben seltener und werden seltener von selbst sauer; das Sauerwerden senkt sonst nur Reinheitsgebot (Lehrling) mit seiner Schule, das Verderben schon Brauen allgemein und Hygiene
+ Geselle: Sude wirken stärker, neben Brauen allgemein (Geselle)
+ Meister: höhere Güte, auch ohne getroffenes Zielgebiet; in kleinen Schritten, weil Rohstoffe, Hefen (Meister) und Rezeptur (Lehrling) ebenfalls Güte geben und sie eine Obergrenze hat
+ Göttlich: Überfließender Kessel, jede Portion ergibt manchmal eine zweite, unverdünnt, solange leere Gefäße da sind; ein verdorbener Sud läuft nicht über; anders als Brauen allgemein (Geselle), das die einzelne Portion stärkt (Vorbild die Ninkasi-Hymne, in der das Bier strömt wie Tigris und Euphrat)

#### Spontane Gärung

**Im Spiel** (Zahlen in [Entwicklung.md](Entwicklung.md), Grundgerüst)

+ Eigenschaften: Braukunde, sekundär Trinkfestigkeit
+ Wilde Hefen aus der Luft; die Schule braut nur mit der wilden Flora der Ebene oder mit wilder Hefe, die Schule selbst lernt Ninkasi in der Welt
+ Kennzeichen sind die Ausreißer: ein gelungener Sud gerät oft prächtig (stärkere Wirkung) oder bleibt fade (schwächere), ohne Skill gleich oft und gleich stark; das Gegenstück zur verlässlichen Sumerischen Tradition, mit dem Set im Mittel höchstens gleichauf, im besten Fall weit darüber
+ Hängt gestaffelt an Brauen allgemein (siehe vorne, Form)
+ Lehrling: Sude verderben seltener, neben Brauen allgemein und Hygiene
+ Geselle: prächtige Sude wirken noch stärker, fade bleiben, wie sie sind
+ Meister: Glückliche Hand, ein Ausreißer gerät öfter prächtig als fade; keine Güte wie im Muster der Kategorie, hohe Güte gehört zum Reinheitsgebot
+ Göttlich: Laune der Luft, ein prächtiger Sud trägt manchmal eine zufällige Zusatzwirkung, die keine Zutat gegeben hat; Kräuter gehen vor

#### Reinheitsgebot

**Im Spiel** (Zahlen in [Entwicklung.md](Entwicklung.md), Grundgerüst)

+ Eigenschaften: Braukunde, sekundär Klugheit
+ Nur Wasser, Malz, Hopfen und Hefe: die Schule lehnt jede andere Zutat und jede wilde oder gemischte Gärung ab, die Schule selbst lernt Ninkasi in der Welt, später mit dem ersten Hopfen
+ Kennzeichen ist die hohe Güte; der enge Rohstoff ist ihr Preis, mit dem Set wirken ihre Sude etwa so gut wie die der Sumerischen Tradition, die alles nimmt
+ Hängt gestaffelt an Brauen allgemein (siehe vorne, Form)
+ Lehrling: Sude werden seltener von selbst sauer, denn die Säure bringt reines Bier am ehesten aus seinem Zielgebiet; das Verderben senkt er nicht, die Streuung engt schon die Schule ein; bei dunklem Bier hilft er kaum
+ Geselle: Sude wirken stärker, neben Brauen allgemein (Geselle)
+ Meister: höhere Güte, in größeren Schritten als bei Sumerische Tradition (Meister)
+ Göttlich: Vollendung, noch mehr Güte, und sie steigt über ihre Obergrenze; so zählt auch, was Rohstoffe, Hefen (Meister) und Rezeptur (Lehrling) darüber hinaus geben

### Rezeptur

**Im Spiel** (Zahlen in [Entwicklung.md](Entwicklung.md), Grundgerüst)

+ Eigenschaften: Klugheit, sekundär Braukunde
+ Das genaue Brauen, quer zu den Schulen; hängt gestaffelt an Brauen allgemein (siehe vorne, Form)
+ Lehrling: die Vorschau des Suds wird enger, er trifft sein Zielgebiet öfter; dazu etwas Güte, denn die engere Vorschau allein hebt sie nicht
+ Geselle: Abwandeln, eine Zutat des Rezepts gegen eine verwandte tauschen, ohne es zu verlassen; je Stufe bleibt mehr von seinem Kniff
+ Meister: Nachsteuern, ein knapp verfehltes, schon entdecktes Zielgebiet zieht einen freien Sud heran; so gelingen freie Sude verlässlicher und werden leichter zum Hausrezept
+ Göttlich: Eigene Handschrift, ein Hausrezept bekommt manchmal einen zufälligen Kniff, stärkere Wirkung oder eine Zusatzwirkung, und behält ihn, wenn es besser wird; die Ausnahme von der Regel, dass Hausrezepte nicht stärker sind als gefundene

Umsetzung: teilweise, siehe [Sude.md](Sude.md), Brauschulen und Befehl; offen: Tags der Rezepte, Freischaltung durch Hopfen, Arbeit in [Systemausbau.md](Systemausbau.md), Punkte 20 und 23

## Anlagen und Fallen

Die Kategorie der Klugheit: Fallen entschärfen und stellen, Schlösser öffnen, Anlagen bedienen, bauen und reparieren. Anlagen sind Kessel (feste Altäre und mobile Kessel, siehe Brauen), Gärbottiche, Pumpen, Ventile, Druckkessel, später Dampfmaschinen. Entdecken gehört zur Wahrnehmung (Fallengespür), Rettungswurf und Ausweichen vor Fallen zur Verteidigung (Reaktion, quer verwandt mit Entschärfen und Fallenstellen). Rätsel bekommen keinen Skill: Sie löst die Spielerin, ein Skill nähme ihnen den Sinn. Vorbilder: Brogue (Fallen treffen Gegner wie die Spielerin), Cataclysm DDA (ein misslungenes Entschärfen löst die Falle aus), Tales of Maj'Eyal (ein ganzer Baum für Fallen, der Köder lockt Wesen und löst zuletzt Fallen in der Nähe aus).

Gegner und Fallen: Ein Wesen kennt die Fallen der Ebene, auf der es erzeugt wurde, und meidet sie; ein Verfolger auf einer fremden Ebene kennt dort keine, Ninkasis eigene Fallen kennt kein Gegner. Unbekannten Fallen entgehen Gegner nach ihren Daten auf verschiedene Weise: sie entdecken sie (Kontrolleure oft), lösen sie nicht aus (Fliegende), weichen aus oder halten die Wirkung aus.

Falle und Wurf: Die Falle bestimmt die Form, das Gebraute die Wirkung. Ein Trank wirkt in der Falle so stark wie geworfen, Güte und Alchemie steigern beides gleich, Fallenstellen steigert die Wirkung nicht. Die Art der Falle gibt die Form (Düse ein Feld, Sprengfalle eine Fläche, Stolperdraht eine Linie). Die Falle trifft genau, ohne Streuung und Ausweichen, solange ihre Tarnung hält, und kostet Zeit vorher statt im Kampf, aber ob ein Gegner hineintritt, ist nicht sicher; der Wurf wirkt sofort, wo es brennt, kann aber streuen und kostet eine Aktion im Kampf. Fallen und Köder sind Gegenstände aus der Welt, gefunden oder geborgen.

### Entschärfen

+ Eigenschaften: Klugheit, sekundär Gewandtheit
+ Entschärfen ist eine Grundaktion wie Benutzen, keine Fähigkeit; misslingt es, kann die Falle auslösen
+ Lehrling: höhere Chance
+ Geselle: ein Fehlschlag löst die Falle seltener aus
+ Meister: Bergen, die entschärfte Falle wird ein Gegenstand, den Ninkasi wieder aufstellen kann
+ Göttlich: Umpolen, die Falle bleibt liegen und gehört nun Ninkasi

### Fallenstellen

+ Eigenschaften: Klugheit, sekundär Sinnlichkeit
+ Lehrling: bessere Tarnung
+ Geselle: Laden, eine Falle wirkt mit Gebrautem, das Ninkasi in sie füllt (Trank, Gift, Bier), nach dessen Wirkung in der Form der Falle
+ Meister: schneller aufstellen, auch kurz vor einem Kampf
+ Göttlich: Kettenfalle, eine ausgelöste Falle löst Ninkasis Fallen in der Nähe mit aus

### Schlösser

+ Eigenschaften: Klugheit, sekundär Gewandtheit
+ Lehrling: höhere Chance
+ Geselle: leiser und schneller
+ Meister: Fallen an Schlössern und Truhen fallen beim Öffnen auf
+ Göttlich: Verschließen, Ninkasi schließt Türen hinter sich ab und hält Verfolger auf
+ Die Türen von Schatzräumen öffnet nur ihr Schlüssel (siehe [Ausblick.md](Ausblick.md), Schatzräume mit Schlüssel)

### Anlagenkunde

+ Eigenschaften: Klugheit, sekundär Braukunde
+ Lehrling: weniger Risiko beim Bedienen
+ Geselle: eine Anlage wirkt voll; ein Kessel aus edlem Material entfaltet sein Tier erst mit dem Skill, ohne ihn ist er nutzbar, aber riskant (siehe [Charakter.md](Charakter.md), Fähigkeiten, Fundstück ohne passenden Skill)
+ Meister: Überlasten, eine Anlage wird absichtlich zur Falle, etwa ein Druckkessel, der platzt
+ Die Kennerschaft erkennt eine Anlage, die Anlagenkunde bedient sie (siehe Wahrnehmung, Kennerschaft)

### Handwerk

+ Eigenschaften: Klugheit, sekundär Körperlichkeit
+ Lehrling: Reparieren mit Werkzeug und Material wirkt mehr, an Ausrüstung, Kesseln und Anlagen
+ Geselle: mobile Kessel und Fallen schneller aufstellen und abbauen
+ Meister: Bauen, Barrikaden und einfache Anlagen aus Teilen
+ Die Pflege bleibt bei der Kennerschaft, die Reparatur gehört hierher (siehe [Grundlagen.md](Grundlagen.md), Spielkern)

Umsetzung: teilweise, siehe [Welt.md](Welt.md), Gelände (Fallen mit Tarnung und Effekt, Entdecken, Benutzen); offen: alle Sets, Kenntnis der Fallen je Ebene, eigene Fallen, Schlösser, Anlagen, Reparatur, Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 20

## Soziales

Die Kategorie der Sinnlichkeit im sozialen Sinn: Gespräch, Handel, Ruf, Täuschung, Taschendiebstahl, Zechen, dazu Verbündete führen, ausbilden und bewirten und Wesen zähmen. Gespräch und Täuschung wirken nur auf Wesen, die verstehen (Händler, Kontrolleure, Abstinenzler, Figuren); Tiere und Mikroorganismen gehören der Wesenskunde. Psi wirkt dagegen auf jeden Geist, sofort und riskant; Soziales ist langsamer und ohne Gefahr für Ninkasis Verstand. Die Gunst der Nebengottheiten und die Beschwörung selbst gehören zur Magie. Vorbilder: Caves of Qud (Überreden in Arten mit Ego gegen die geistige Abwehr; Bekehren macht ein Wesen zum Begleiter, ein Fehlschlag macht es nicht feindlich, beim Betören schon; ein eigener Skill für Preise), Brogue (Verbündete lernen Fähigkeiten besiegter Gegner).

Kampflos bewältigt: Ein Wesen, das Ninkasi überredet, einschüchtert, verführt, unter den Tisch trinkt, zähmt oder bekehrt, bringt seine EP wie beim Tod, je Wesen einmal (siehe [Charakter.md](Charakter.md), EP aus Bewältigtem). Stirbt es später, bringt es nichts mehr.

### Gespräch

Das Gespräch ist eine Grundaktion wie das Entschärfen, keine Fähigkeit: Jede Ninkasi kann mit Wesen sprechen, die verstehen, und dabei überreden, einschüchtern oder verführen, als Wahlen im Gespräch. Ohne Skill gelingt das kaum, außer gegen die Schwächsten; die Skills machen die Probe stärker und schalten weitere Wahlen frei (Bedingung Skillstufe). Besondere Fähigkeiten wie Bekehren, Bestechen oder eine Befehlsstimme kommen aus der Welt, die Skills sind ihre Voraussetzung. Aufbau wie im Nahkampf: ein allgemeines Set und drei Arten wie Gattungen, Muster der Arten Lehrling Probe, Geselle Wirkung, Meister stärkste Wirkung.

+ Gespräch allgemein: Sinnlichkeit, sekundär Klugheit; Grundset mit vier Tiers, Lehrling Proben im Gespräch, Geselle Neutrale umstimmen, das hebt den Ruf, Meister und göttlich offen; Voraussetzung für die Arten
+ Überreden: Sinnlichkeit, sekundär Klugheit; die Art der Vernunft, zuletzt zieht ein Feind ab; ein Fehlschlag schadet nicht; Voraussetzung für Bekehren
+ Einschüchtern: Sinnlichkeit, sekundär Körperlichkeit; die Art der Drohung, Schwächere fliehen, zuletzt ergibt sich ein Ziel und ist wehrlos oder lässt sich ausplündern
+ Verführen: Sinnlichkeit, sekundär Gewandtheit; die Art des Begehrens, ein Wesen hilft, solange der Reiz hält, zuletzt lässt es sich ausnutzen (Ware, Wissen, Schlüssel); ein Fehlschlag macht wütend

### Handeln

+ Eigenschaften: Sinnlichkeit, sekundär Klugheit
+ Lehrling: bessere Preise
+ Geselle: Händler zeigen mehr und seltenere Ware
+ Meister: Händler nehmen Gebrautes zu seinem vollen Wert an
+ Göttlich: Händler ziehen leichter in den Hub (siehe [Spielverlauf.md](Spielverlauf.md), Hub)

### Ruf

+ Eigenschaften: Sinnlichkeit, sekundär Klugheit
+ Lehrling: gute Taten heben den Ruf stärker, schlechte senken ihn schwächer
+ Geselle: Beistand öfter
+ Meister: Zorn verraucht schneller
+ Göttlich: Gesandte, verfeindete Fraktionen hören zuerst zu, bevor sie angreifen

### Täuschung

+ Eigenschaften: Sinnlichkeit, sekundär Gewandtheit
+ Lehrling: Verkleidungen halten länger und fliegen später auf
+ Geselle: Lügen als Wahl im Gespräch
+ Meister: Zeugen erkennen Ninkasi nicht, ihre Taten verschieben den Ruf nicht
+ Passt zur Meuchelmörderin, quer verwandt mit dem Schleichen (siehe Wahrnehmung)

### Taschendiebstahl

+ Eigenschaften: Gewandtheit, sekundär Sinnlichkeit
+ Wesen tragen Gegenstände bei sich, etwa den Schlüssel eines Schatzraums (siehe [Ausblick.md](Ausblick.md), Schatzräume mit Schlüssel); Stehlen ist eine Grundaktion wie das Entschärfen, ein Fehlschlag macht das Wesen feindlich
+ Tiers: Lehrling höhere Chance, Geselle ein Fehlschlag fällt nicht auf, Meister auch Angelegtes, göttlich Unterjubeln, Ninkasi tauscht einen Gegenstand gegen einen eigenen, etwa Bier gegen Gift

### Zechen

+ Eigenschaften: Trinkfestigkeit, sekundär Sinnlichkeit
+ Das Wettrinken ist eine lange Aktion mit dem Pegel, kein eigenes Minispiel: Beide trinken Runde um Runde, wer zuerst über eine Schwelle kommt, verliert; wer Ninkasi unterliegt, wird Freund, verrät etwas oder gibt Rabatt
+ Lehrling: mehr Pegel im Wettstreit verkraften
+ Geselle: die Gegnerin trinkt schneller, Ninkasi schenkt nach
+ Meister: ein unterlegenes Wesen bleibt Ninkasis Freund
+ Die Fähigkeit kommt aus der Welt, etwa von einem Wirt; Orte sind Tavernen als feste Strukturen oder Themenräume (siehe [Ausblick.md](Ausblick.md), Feste Strukturen) und der Wirt im Hub; wie das als Inhalt einzieht, entscheidet sich mit dem Inhalt

### Führung

+ Eigenschaften: Sinnlichkeit, sekundär Klugheit
+ Gilt für alle unter Ninkasis Befehl: Begleiter, Gezähmte, Bekehrte, Beschworene
+ Lehrling: mehr Verbündete zugleich
+ Geselle: Verbündete werden stärker
+ Meister: Vorrangbefehle wirken auch über Entfernung
+ Göttlich: Verbündete fliehen nie und halten bis zuletzt

### Ausbildung

+ Eigenschaften: Sinnlichkeit, sekundär Braukunde
+ Lehrling: Verbündete lernen mit, ein Teil von Ninkasis EP fließt in ihre eigenen Skills (siehe [Systemausbau.md](Systemausbau.md), Punkt 21)
+ Geselle: sie lernen Fähigkeiten besiegter Gegner
+ Meister: sie heilen nach dem Kampf schneller

### Ausschank

+ Eigenschaften: Sinnlichkeit, sekundär Braukunde
+ Die Wirtin der Göttin: Getränke an Verbündete reichen statt selbst trinken
+ Tiers: Lehrling ein Getränk einem Verbündeten in der Nähe reichen, er fängt es, Geselle Getränke wirken auf Verbündete stärker, Meister eine Runde, ein Getränk wirkt auf alle Verbündeten in der Nähe

### Wesenskunde

Aufbau wie im Nahkampf: ein allgemeines Set und Gattungen, das "Kreaturen verstehen" der Braukunde. Gezähmte tragen den Tag `begleiter` und den Tag ihrer Gattung, über die die Sets wirken.

+ Wesenskunde allgemein: Braukunde, sekundär Sinnlichkeit; Grundset mit vier Tiers (Meister und göttlich offen), Lehrling Tiere und Kleinstwesen bleiben öfter neutral, Geselle Zähmen gelingt öfter (die Fähigkeit kommt aus der Welt, etwa mit Futter oder Würze); Voraussetzung für die Gattungen
+ Muster der Gattungen: Lehrling Zähmen dieser Gattung, Geselle Gezähmte stärker, Meister Gezähmte dieser Gattung zählen nur halb gegen die Obergrenze der Führung, göttlich je Gattung eigen, an ihrer Mechanik (siehe [Grundlagen.md](Grundlagen.md), Gegner)
+ Hefen: Braukunde, sekundär Sinnlichkeit; göttlich sprosst eine verbündete Hefe für Ninkasi, die Kulturhefe als Verbündete
+ Bakterien: Braukunde, sekundär Klugheit; göttlich teilen sich Gezähmte für Ninkasi, als eigene Abstammungslinie
+ Schimmel: Braukunde, sekundär Körperlichkeit; göttlich wächst ein gezähmtes Myzel zum Schutzwall
+ Tiere: Braukunde, sekundär Gewandtheit; göttlich wächst das Tier der Jägerin mit ihr
+ Automaten aus späteren Epochen: Klugheit, sekundär Braukunde; mit `freischaltung` beim ersten Fund

Umsetzung: teilweise, siehe [Wesen.md](Wesen.md), Fraktionen (Ruf, Zorn, Beistand) und KI (Vorrangbefehle); offen: alle Sets, Gespräch, Handel, Begleiter, Zähmen, kampflos Bewältigtes, Stehlen, Ausschank, Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 20

## Magie

Magie ist an Ritual, Schrift und Alchemie gebunden, kostet MP, Zeit und Material und wirkt eher über die Zeit und als Kontrolle (siehe [Grundlagen.md](Grundlagen.md), Spielkern). Zauber sind Fähigkeiten aus der Welt; ohne Skill sind sie nutzbar, aber mit hohem Risiko des Fehlschlags (Risikotabelle nach den fehlenden Stufen, siehe [Charakter.md](Charakter.md), Fähigkeiten). Aufbau wie im Kampf: Magie allgemein, Schulen nach der Wirkung wie die Gattungen, Wege nach der Quelle wie die Handhabung, dazu das Ritual quer zu beiden; ein Zauber trägt die Tags seiner Schule und seines Wegs und beide wirken, wie beim Dolch Gattung und Handhabung. Die Regeneration der MP gehört zu Stoffwechsel und Pegel (MP-Regeneration, Kampf-MP-Regeneration). Vorbilder: DCSS (Schulen nach Wirkung, die Fehlschlagrate folgt dem allgemeinen Skill und den Schulen des Zaubers), Brogue (Stäbe laden sich mit der Zeit wieder auf).

### Magie allgemein

**Im Spiel**

+ Eigenschaften: Klugheit, sekundär Braukunde
+ Grundset mit vier Tiers, unabhängig von Schule und Weg und ohne Krits, die trägt der Fokus
+ Lehrling: Zauber verpatzen erst bei höherem Pegel; die Standfestigkeit senkt dasselbe Verpatzen, statt die Schwelle zu verschieben, beide wirken zusammen
+ Geselle: geringere Kosten an MP; der Lehrling der Schulen senkt sie zusätzlich
+ Meister: Zauber klingen schneller ab
+ Göttlich: fehlen MP, bezahlt Ninkasi den Rest mit ihrem Pegel; Bier wird zu Magie, und nüchterner zaubert sie danach sicherer
+ Voraussetzung für Schulen, Wege und Ritual
+ Psi allgemein kann seinen Lehrling nicht ebenso über eine verschobene Schwelle bauen, weil Psi nüchtern unsicher ist und ein Optimum im leichten Rausch hat; Selbstbeherrschung kann die Schwelle des Rückschlags auf dieselbe Weise verschieben

### Meditation

**Im Spiel**

Die Brücke vom Pegel zur Magie: Nach einem Kampf hat Ninkasi Pegel aufgebaut, der auf dem Weg zum nächsten ohnehin verfliegt. Meditieren fasst ihn in eine Sammlung, die bis zum nächsten Kampf hält, so lange es auch dauert. Die Sammlung entlädt sich beim ersten Schaden, den Ninkasi nimmt, oder bei der ersten magischen Fähigkeit, die sie wirkt, und wird zu Klarheit: einige Runden lang wirken ihre Zauber stärker und länger, der erste schon. Mehr Pegel gibt eine stärkere Sammlung, bis zu einer Obergrenze; der Preis ist der Pegel selbst, mit ihm sinkt der Schutz vor dem Durst. Eine lange Abklingzeit hält das Meditieren rar, sonst wandelte Ninkasi nach jedem Kampf.

+ Eigenschaften: Klugheit, sekundär Sinnlichkeit
+ Erschließt das Meditieren als Technik (siehe [Charakter.md](Charakter.md), Fähigkeiten): eine gewöhnliche Aktion, nur außerhalb eines Kampfes
+ Lehrling: erschließt die Technik, eine stärkere Sammlung je Pegel
+ Geselle: die Klarheit hält länger
+ Meister: Ninkasi gilt früher als außerhalb des Kampfes und wandelt so mehr Pegel, bevor er verfliegt
+ Göttlich: die Abklingzeit wird kürzer, voll ausgebaut meditiert Ninkasi zweimal so oft
+ Magie allgemein (göttlich) bezahlt fehlende MP mit dem Pegel: beide leben vom selben Pegel, wer ihn fasst, hat ihn nicht mehr zum Zaubern, gewollt

### Fokus

**Im Spiel**

+ Eigenschaften: Klugheit, sekundär Sinnlichkeit
+ Kritchance und Kritfaktor der Magie, das Gegenstück zur Präzision (siehe Kampf, Präzision); steht allein ohne Magie allgemein, deren Meister und göttlich deshalb keine Krits geben
+ Lehrling: Kritchance der Zauber
+ Geselle: Kritfaktor der Zauber
+ Meister: ein Krit verlängert die Zustände des Zaubers, bevor die Abwehr des Ziels sie kürzt; die Magieabwehr eines Gegners hebt das teils wieder auf, gewollt
+ Göttlich: ein Zauber mit mindestens einem Krit erstattet mit einer Chance die bezahlten MP, einmal je Wirken, auch wenn eine Fläche mehrere Ziele kritisch trifft

### Schulen

Muster: Lehrling geringere Kosten, Geselle Wirkung, Meister Dauer der gesetzten Zustände, göttlich je Schule eigen; jede Schule hängt gestaffelt an Magie allgemein (siehe vorne, Form).

+ Zerstörung: siehe unten
+ Bann: siehe unten
+ Segen und Fluch: siehe unten
+ Beschwörung: siehe unten
+ Hellsicht: siehe unten

#### Zerstörung

**Im Spiel**

+ Eigenschaften: Klugheit, sekundär Braukunde
+ Feuer, Säure und Lauge, Strom, reine Magie, Flächen
+ Lehrling geringere Kosten, Geselle Wirkung, Meister Dauer der gesetzten Zustände nach dem Muster
+ Göttlich: größere Reichweite und, ab höheren Stufen, größere Fläche der Zauber; Flächen sind das Kennzeichen der Schule
+ Magie allgemein (Geselle) senkt die Kosten ebenfalls, beide wirken zusammen; die Alchemie (Meister) vergrößert die Fläche des Gebrauten auf demselben Weg

#### Bann

**Im Spiel** (Zahlen in [Entwicklung.md](Entwicklung.md), Grundgerüst)

+ Eigenschaften: Klugheit, sekundär Sinnlichkeit
+ Die Kontrolle der Magie: ein Bann legt sich von außen auf Körper und Trieb (Trägheit, Volltrunkenheit, Jähzorn, Schlaf); Psi greift in den Geist, Furcht, Zuneigung und Beherrschung gehören dort zu den Disziplinen Furcht und Kontrolle
+ Die Zauber kommen aus der Welt, das Set macht sie wirksamer; ohne den Lehrling misslingen sie oft
+ Wer bannt, kann auch lösen: Kontrolle an Ninkasi oder einem anderen Wesen aufheben gehört zum Bann, stärken zu Segen und Fluch
+ Lehrling geringere Kosten nach dem Muster
+ Geselle: der Bann wirkt kräftiger, Trägheit bremst mehr, Volltrunkene fehlen öfter, Jähzornige schlagen härter zu, Schlafende schlafen nach einem Angriff manchmal weiter
+ Meister Dauer nach dem Muster; die Magieabwehr eines Ziels hebt das teils wieder auf, gewollt
+ Göttlich: läuft ein Bann ab oder stirbt sein Ziel, springt er auf einen Feind in der Nähe über, anfangs nur manchmal, voll gelernt immer; jeder weitere Sprung gelingt halb so oft wie der vorige, ein frisch gewirkter Bann zählt neu
+ Kontrolle wirkt bei Wiederholung weiter schwächer (siehe [Grundlagen.md](Grundlagen.md), Zeit und Tempo); Fokus (Meister) und Meditation verlängern ebenfalls, alle multiplizieren sich
+ Jähzorn trifft auch Ninkasi: wirkt ein Gegner ihn auf sie, greift sie eine Weile an, wer am nächsten steht

#### Segen und Fluch

**Im Spiel**

+ Eigenschaften: Braukunde, sekundär Sinnlichkeit
+ Hängt gestaffelt an Magie allgemein (siehe vorne, Form)
+ Ein Segen stärkt oder schützt Ninkasi und ihre Verbündeten eine Weile, ein Fluch schwächt einen Gegner; beides ändert nur Werte und ist keine Kontrolle, wirkt bei Wiederholung also nicht schwächer
+ Die Zauber kommen aus der Welt, das Set macht sie wirksamer: Segen der Kraft (mehr Schaden), Schild (fängt eine Menge Schaden ab, dann zerbricht er), Erneuerung (Heilung über Zeit), Fluch der Schwäche (weniger Schaden), Fluch der Blöße (weniger Rüstung)
+ Lehrling geringere Kosten, Geselle Kraft, Meister Dauer nach dem Muster; die Magieabwehr (Meister) eines Ziels kürzt Flüche
+ Göttlich: je Stufe ein Ziel mehr, ein Segen trifft Ninkasi und die nächsten Verbündeten in Sicht, ein Fluch das Ziel und die nächsten Feinde in Sicht, jeder mit eigenem Trefferwurf; anders als der Bann, der am Ende überspringt, und die Furcht, die nur Nachbarn ansteckt

#### Beschwörung

**Im Spiel** (Zahlen in [Entwicklung.md](Entwicklung.md), Grundgerüst)

+ Eigenschaften: Braukunde, sekundär Klugheit
+ Hängt gestaffelt an Magie allgemein (siehe vorne, Form)
+ Beschworene kämpfen eine Weile für Ninkasi, folgen ihr und verschwinden dann; was sie töten, zählt als ihr Sieg
+ Die Zauber kommen aus der Welt, das Set macht sie wirksamer; ohne den Lehrling misslingen sie oft
+ Wie viele Verbündete zugleich, regelt die Führung (siehe Soziales); je Zauber steht nur eine Beschwörung, neues Wirken ersetzt die alte
+ Lehrling geringere Kosten nach dem Muster
+ Geselle: Beschworene halten mehr aus und schlagen härter zu; die Führung (Geselle) stärkt alle Verbündeten, beide wirken zusammen
+ Meister Dauer nach dem Muster, die Beschworenen bleiben länger
+ Göttlich: Abschiedsschlag, stirbt eine Beschworene oder läuft ihre Zeit ab, greift sie ein letztes Mal an, wer sie getötet hat, sonst den nächsten Feind in Reichweite; je Stufe stärker, voll gelernt ist der Schlag immer kritisch, wenn er trifft; wird sie durch neues Wirken ersetzt, schlägt sie nicht zu, sonst wäre das Ersetzen selbst ein Angriff

#### Hellsicht

**Im Spiel** (Zahlen in [Entwicklung.md](Entwicklung.md), Grundgerüst)

+ Eigenschaften: Klugheit, sekundär Sinnlichkeit
+ Hängt gestaffelt an Magie allgemein (siehe vorne, Form)
+ Sehen über Entfernung, ungedämpft durch Wände: die Karte im Umkreis, Gegenstände, Magie; jeder Zauber hält eine Weile und wandert mit Ninkasi mit. Telepathie, das Spüren von Geistern, gehört zu Psi
+ Die Zauber kommen aus der Welt, das Set macht sie wirksamer; ohne den Lehrling misslingen sie oft
+ Orten sagt nur, wo etwas ist: die Art eines Gegenstands sagt das Gespür für Schätze (Geselle), was er ist, die Kennerschaft; die Gespüre wirken immer und ohne Kosten, aber nah und gedämpft
+ Die Karte zeigt, wo es weitergeht, erkundet ist damit nichts; nur Geortetes hält Reise und Rast nicht an, wie bei der Telepathie
+ Lehrling geringere Kosten, Geselle Wirkung (ein größerer Umkreis), Meister Dauer nach dem Muster
+ Göttlich: erschließt die Technik Fremde Augen, je Stufe mit einem Wesen mehr zugleich
  + Ninkasi wählt ein Wesen, das sie sieht, und sieht eine Weile auch, was es sieht, selbst wenn es weggeht; gesteuert wird weiter sie selbst, ihr eigenes Sichtfeld bleibt daneben bestehen; das Wesen merkt nichts
  + Es geht mit jedem Wesen, nicht nur mit Beschworenen: ein Beherrschter späht hinter die Tür, ein Fliehender deckt die Karte und sein Rudel auf; Begleiter und Beschworene kommen später von selbst dazu
  + Es gelten die Augen des Wesens, seine Sichtweite und seine Sicht im Dunkeln; schläft es, sieht Ninkasi nur, wo es liegt, und erfährt so, wann es erwacht
  + Was sie so sieht, hat sie gesehen: es zählt als erkundet und bringt EP für Wissen, und sie darf dorthin zielen, mit Reichweite und Sichtlinie von sich aus; Fallen entdeckt sie nur mit eigenen Augen
  + Ein Feind, der durch fremde Augen neu in Sicht kommt, unterbricht Reise und Rast wie ein selbst gesehener; sperren tun beide nur Feinde, die sie selbst wahrnimmt, sonst käme sie mit einem Band an einem Feind nicht mehr vom Fleck
  + Wechsel der Ebene: das Band reißt, wenn Ninkasi das Wesen zurücklässt, denn verlassene Ebenen ruhen; folgt es ihr über die Treppe, hält es

### Wege

+ Formel: Zauber aus Schriftrollen, Keilschrifttafeln und HACCP-Aushängen; Klugheit, sekundär Braukunde; Geselle Schriftrollen schreiben gelingt (nur nüchtern), Meister eine gelesene Rolle bleibt mit einer Chance erhalten
+ Alchemie: siehe unten
+ Göttliche Gabe: Gaben von Altären und Nebengottheiten wirken stärker; Braukunde, sekundär Sinnlichkeit; hängt an der Gunst (Idee in [Ausblick.md](Ausblick.md), Gunst der Nebengottheiten); Tiers: Lehrling stärkere Gaben, Geselle die Gunst wächst schneller, Meister der Zorn der Gottheit fällt milder aus
+ Braupaddel: die Zauberstäbe der Welt sind verzauberte Braupaddel, in der Hand eine Wuchtwaffe, als Stab ein Zauber mit eigenen Ladungen; Klugheit, sekundär Gewandtheit; Lehrling Wirkung, Geselle sparsamer mit Ladungen, Meister laden sich schneller wieder auf; schlägt Ninkasi mit dem Paddel, wirken Wuchtwaffen und die Spezialisierung Braupaddel (siehe Kampf, Nahkampf mit Waffen), zaubert sie damit, dieser Weg

#### Alchemie

**Im Spiel**

+ Eigenschaften: Braukunde, sekundär Klugheit
+ Hängt gestaffelt an Magie allgemein (siehe vorne, Form)
+ Sie stellt nichts her, das tut allein das Brauen; sie steigert das Gebraute im Gebrauch, darum auch gefundene Tränke, getrunken, geworfen und auf der Waffe gleich, in Fallen, sobald sie sich laden lassen (siehe Anlagen und Fallen)
+ Lehrling: Sude und Absude wirken stärker; ein schwacher Absud gewinnt erst auf der höchsten Stufe, ein mächtiger von Anfang an
+ Geselle: Absude wirken länger, ebenso die festen Wirkungen der Kräuter in ihren Suden (siehe [Brauen.md](Brauen.md), Zutaten); die Süße eines Suds nicht, ihre Dauer ist die Heilmenge
+ Meister: die Absicht im Absud gelingt öfter (siehe [Brauen.md](Brauen.md), Absud), ab der mittleren Stufe zerspringt Gebrautes auf größerer Fläche, auch die Brandflasche
+ Göttlich, gezielte Wolke: geworfenes Gift verschont Ninkasi und ihre Verbündeten, ein geworfenes Elixier stärkt keine Feinde, anfangs nur manchmal, voll gelernt immer; die größere Fläche des Meisters wird damit erst sicher; Feuer am Boden verschont niemanden
+ Brauen allgemein stärkt die Portion schon beim Brauen (Geselle), die Alchemie multipliziert sie im Gebrauch; das Misslingen des Absuds senkt allein Brauen allgemein (Lehrling)
+ Kampftrinken (göttlich) stärkt Sude im Kampf ebenso, beide multiplizieren sich

### Ritual

+ Eigenschaften: Klugheit, sekundär Trinkfestigkeit
+ Die zweite Art zu zaubern neben dem Kampfzauber, quer zu den Schulen: Rituale sind lange Aktionen, die nur außerhalb des Kampfes beginnen und dafür mächtig oder lange wirken (siehe [Grundlagen.md](Grundlagen.md), Zeit und Tempo)
+ Tiers offen, bis die Rituale eine Gestalt im Spiel haben (siehe Offen)

### Magieabwehr

**Im Spiel**

+ Eigenschaften: Klugheit, sekundär Trinkfestigkeit
+ Widerstand gegen die Schadensart `magie` und gegen magische Kontrolle, mit der Obergrenze aller Widerstände (siehe Kampf, Verteidigung)
+ Magische Kontrolle sind die Zustände der Schule Bann, Flüche die der Schule Fluch; Flüche an Gegenständen haben keine Dauer und bleiben unberührt
+ Eine magische Verwirrung ist zugleich geistige Kontrolle: Willenskraft (Meister) und Magieabwehr (Geselle) kürzen sie beide (siehe Psi, Willenskraft)
+ Tiers: Lehrling Widerstand, Geselle magische Kontrolle hält kürzer, Meister Flüche halten kürzer, göttlich wer sie mit Magie trifft, nährt ihre Zauber: der abgewehrte Magieschaden füllt die MP, das Gegenstück zum göttlichen Tier der Willenskraft

Umsetzung: teilweise, siehe [Wesen.md](Wesen.md), Kampfwerte (Schadensart und Tag `magie`) und Stoffwechsel (Vorrat aus Widerstand), [Wirkungen.md](Wirkungen.md), Fähigkeiten (Risikotabellen mit verschobener Kurve, MP aus dem Pegel, Unterhalt, lange Aktionen, Lehren, Haken `faehigkeit_vollendet`, Meditation mit Sammlung und Klarheit) und Zustände (Tags `bann` und `fluch`, Dauer bei Krit und nach dem Mittel, Kraft und Überspringen); offen: die Systeme der übrigen Sets, verzauberte Braupaddel, Schriftrollen schreiben, Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 20

## Psi

Psi wirkt aus dem Geist, meist auch auf den Geist (Psychokinese und Ortswechsel bewegen Körper), und vornehmlich auf Einzelziele, meist sofort, aber auch über Zeit (siehe Disziplinen, Qual), mit hohem Risiko und hohem Ertrag; Wirksamkeit und Risiko steigen mit dem Pegel (siehe [Stoffwechsel.md](Stoffwechsel.md), Psi und Pegel). Psi-Fähigkeiten kommen aus der Welt, ohne Skill mit hohem Risiko (Risikotabelle nach den fehlenden Stufen). Aufbau wie bei der Magie: Psi allgemein, Disziplinen nach der Wirkung wie die Gattungen, dazu Sets quer zu ihnen für Risiko, Krits, Glimmer und Abwehr. Muster der Disziplinen: Lehrling Wirkung, Geselle geringere Kosten, Meister qualitativ, göttlich je Disziplin eigen; Tiers für Fläche gibt es nicht. Die Kurve der PP gehört zu Stoffwechsel und Pegel (PP-Regeneration, Rauschgeist). Vorbild Caves of Qud (Glimmer als Summe geistiger Macht, ab einer Schwelle jagen Psi-Jäger die Spielerin, häufiger und stärker mit wachsendem Glimmer; Präkognition als Vision, aus der man zurückkehrt).

Drei Wege zu den Vorräten des Geistes: Die Meditation ist aktiv und wandelt nach dem Kampf den Pegel für den nächsten (siehe Magie), die Ekstase passiv und im Rausch während des Kampfes, das Zeitblinzeln die Rettung im Moment.

### Psi allgemein

**Im Spiel** (Zahlen in [Entwicklung.md](Entwicklung.md), Grundgerüst)

+ Eigenschaften: Sinnlichkeit, sekundär Klugheit
+ Grundset mit vier Tiers, unabhängig von der Disziplin, ohne die Krits (Schärfe) und ohne Rückschlag und Kontrollverlust (Selbstbeherrschung): Lehrling seltener Fehlschläge, nüchtern wie im Rausch, Geselle geringere Kosten an PP, Meister ein Fehlschlag gibt einen Teil der PP zurück (der mildere Fehlschlag neben dem selteneren), göttlich fehlende PP deckt der Pegel, der Rausch selbst wird zum Treibstoff; der Glimmer wächst dabei nach den vollen Kosten
+ Voraussetzung für Disziplinen und die Sets quer zu ihnen (Selbstbeherrschung, Schärfe, Abschirmen, Willenskraft)

### Ekstase

+ Ein findbarer Skill, kein Set zum freien Lernen: erst mit einem Fund lernbar (`freischaltung`, siehe [Charakter.md](Charakter.md), Fähigkeiten)
+ Eigenschaften: Trinkfestigkeit, sekundär Sinnlichkeit
+ Passiv, keine Fähigkeit: Ab einem hohen Pegel wächst die Ekstase im Kampf mit jedem Schaden, den Ninkasi nimmt oder austeilt, und entlädt sich als Psi-Stoß oder als Raserei; die Form des Kampfespegels, der die PP im Kampf füllt (siehe [Stoffwechsel.md](Stoffwechsel.md), Regeneration)
+ Neben Kampfrausch: beide wachsen mit Treffern, ausgeteilt wie erlitten, Kampfrausch aber auf dem Pegel, Ekstase als eigener Wert mit Entladung
+ Lehrling: wächst schneller
+ Geselle: hält länger
+ Meister: stärkere Entladung
+ Göttlich: nach der Entladung bleibt die Strafe aus

### Zeitblinzeln

Die angeborene Fähigkeit des PP-Vorrats (siehe [Charakter.md](Charakter.md), Fähigkeiten): Ninkasi geht einen eigenen Zug zurück, für PP, mit einer Abklingzeit in Weltzeit und dem Risiko der Psi über den Pegel. Der Zufall fällt danach nicht neu aus: wer dasselbe tut, bekommt dasselbe, es lohnt nur anderes Handeln, und die Spielerin wird anders entscheiden. Erhalten bleiben Ninkasis Wissen (was sie gesehen hat, bleibt in der Erinnerung der Karte, das ist die Vorahnung), die Kosten und die Abklingzeit des Blinzelns und der gestiegene Glimmer; alles andere wird verworfen, auch EP und Meldungen aus der verworfenen Zeit, das Log vermerkt die Vorahnung. Vorbilder: Into the Breach (Zurücksetzen bei vorhersehbarem Ausgang, darum zählt nur anderes Handeln), Caves of Qud (Präkognition).

### Disziplinen

+ Telepathie: siehe unten
+ Furcht: siehe unten
+ Kontrolle: siehe unten
+ Ortswechsel: siehe unten
+ Psychokinese: siehe unten
+ Qual: siehe unten
+ Vorahnung: Sinnlichkeit, sekundär Klugheit; verbessert das Zeitblinzeln: Lehrling geringere Kosten, Geselle mehrere Züge zurück, Meister kürzere Abklingzeit, göttlich Vision, Ninkasi spielt einige Züge voraus und entscheidet danach, ob sie gelten, stirbt sie in der Vision, ist sie zurück am Anfang

#### Telepathie

**Im Spiel** (Zahlen in [Entwicklung.md](Entwicklung.md), Grundgerüst)

+ Eigenschaften: Sinnlichkeit, sekundär Klugheit
+ Hängt gestaffelt an Psi allgemein (siehe vorne, Form)
+ Der Geist trifft den Geist: der Gedankenstich schadet sofort, wo Qual lange nagt; dazu spürt Ninkasi andere Geister
+ Einen Geist hat, wer selbst Psi hat; alle anderen Wesen sind für die Telepathie stumm, bis das Gedankenband sie bindet
+ Lehrling: telepathische Fähigkeiten schaden mehr
+ Geselle: geringere Kosten an PP
+ Meister, Geister spüren: Ninkasi spürt Geister ungedämpft durch Wände, voll gelernt weiter, als sie mit der besten Fernsicht sieht; sie spürt, wo einer ist, nicht, wer; das ergänzt das Gespür für Wesen, das alles Lebendige spürt, aber gedämpft durch Wände und weniger weit
+ Göttlich, Gedankenband: wen eine telepathische Fähigkeit trifft, der bleibt eine Weile gebunden und zählt für Ninkasi wie ein Wesen mit Psi; Geister und Gebundene trifft sie auch ohne Sicht, anfangs direkt hinter der Wand, voll gelernt weiter als mit Sicht: zustechen, hinter die Ecke treten und weiterstechen
+ Ferne Geister unterbrechen weder Rast noch Reise, sonst käme Ninkasi auf einer Ebene mit einem Geist nie zur Ruhe

#### Furcht

**Im Spiel** (Zahlen in [Entwicklung.md](Entwicklung.md), Grundgerüst)

+ Eigenschaften: Sinnlichkeit, sekundär Körperlichkeit
+ Hängt gestaffelt an Psi allgemein (siehe vorne, Form)
+ Furcht vertreibt und schwächt, sie lenkt nicht: wen das Ziel angreift oder wem es dient, bestimmt die Disziplin Kontrolle; den Körper lähmt der Bann
+ Die Fähigkeiten kommen aus der Welt: Schrecken vertreibt (das Ziel flieht, bis es angegriffen wird), Grauen schwächt (es bleibt, trifft aber schlechter und schlägt schwächer zu), Schreckensglanz schützt (wer Ninkasi trifft, erschrickt oft; Vorbild Ḫumbaba, siehe [Fundus.md](Fundus.md)); das Set macht sie wirksamer, ohne den Lehrling misslingen sie oft
+ Wer vor Schrecken flieht und in die Enge gerät, wartet nur; darum bringt ein Angriff ihn zur Besinnung, sonst wäre er leichte Beute
+ Lehrling: die Furcht hält länger
+ Geselle: geringere Kosten an PP
+ Meister, Terror: der Schrecken übersteht einen Angriff, anfangs nur manchmal, voll gelernt immer; Grauen schwächt bis doppelt so stark
+ Göttlich, Panik: wer direkt neben dem Ziel steht, erschrickt sofort mit, anfangs nur manchmal, voll gelernt immer; Angesteckte stecken niemanden an; anders als der Bann, der erst am Ende überspringt
+ Kontrolle wirkt bei Wiederholung schwächer (siehe [Grundlagen.md](Grundlagen.md), Zeit und Tempo), auch die Furcht; Willenskraft (Meister) kürzt sie, auch an Ninkasi, wenn ein Gegner sie in die Flucht schlägt

#### Kontrolle

**Im Spiel** (Zahlen in [Entwicklung.md](Entwicklung.md), Grundgerüst), ohne die Gefolgschaft

+ Eigenschaften: Sinnlichkeit, sekundär Klugheit
+ Hängt gestaffelt an Psi allgemein (siehe vorne, Form)
+ Kontrolle lenkt: sie bestimmt, wem ein Wesen dient und wen es angreift; Furcht vertreibt und schwächt, der Bann legt sich auf Körper und Trieb
+ Zwei Arten, als eigene Fähigkeiten mit eigenen Namen getrennt, damit die Spielerin sie nie verwechselt: Beherrschung leiht, Gefolgschaft bindet
+ Kurz und im Kampf, die Fähigkeiten kommen aus der Welt: Beherrschung (das Ziel kämpft für Ninkasi, im Gang wird der erste Gegner zum Schild gegen die übrigen), Zwietracht (es ist mit allen verfeindet), Liebe (es greift Ninkasi nicht an, bis es angegriffen wird); danach ist das Ziel wieder ihr Feind, oft direkt neben ihr
+ Lang und nur außerhalb des Kampfes: Gefolgschaft bindet einen Teil der PP, solange sie besteht, und hält, bis Ninkasi sie löst oder das Wesen stirbt; anfangs ein Wesen, mehr regelt die Führung (siehe Soziales, Führung); kommt erst mit den Begleitern
+ Lehrling: die Kontrolle hält länger
+ Geselle: geringere Kosten an PP
+ Meister, Hingabe: Beherrschte und Zerstrittene kämpfen härter, Liebe übersteht einen Angriff, anfangs nur manchmal, voll gelernt immer
+ Was eine Beherrschte tötet, bringt Ninkasi die vollen EP, sonst kostete der Schild im Gang sie Erfahrung
+ Göttlich, Vermächtnis: wer eine Kontrollierte tötet, verfällt selbst derselben Kontrolle, anfangs nur manchmal, voll gelernt das erste Mal immer, jedes weitere Mal halb so oft; tötet Ninkasi sie selbst, geschieht nichts; bei der Liebe selten, weil kaum jemand die Verliebte angreift, gewollt
+ Drei Wege der Ausbreitung: der Bann springt am Ende auf den Nächsten, Furcht steckt am Anfang die Nachbarn an, Kontrolle trifft die Täterin
+ Kontrolle wirkt bei Wiederholung schwächer (siehe [Grundlagen.md](Grundlagen.md), Zeit und Tempo); Willenskraft (Meister) kürzt sie
+ Voraussetzung, falls die Besessenheit kommt (Idee in [Ausblick.md](Ausblick.md), Steuerung anderer Wesen)

#### Qual

**Im Spiel** (Zahlen in [Entwicklung.md](Entwicklung.md), Grundgerüst)

+ Eigenschaften: Sinnlichkeit, sekundär Trinkfestigkeit
+ Hängt gestaffelt an Psi allgemein (siehe vorne, Form)
+ Qual schadet über Zeit: sie nagt am Geist des Ziels, während Ninkasi schon anderes tut; der Gedankenstich der Telepathie wirkt sofort, Furcht und Kontrolle schaden nicht
+ Die Fähigkeiten kommen aus der Welt: Pein setzt sich im Geist fest, schmerzt eine Weile und schwillt dabei an; ohne den Lehrling misslingt sie oft
+ Lohnt vor allem gegen einzelne, zähe Gegner, gegen Gruppen kaum
+ Lehrling: die Qual hält länger, statt je Augenblick stärker zu schmerzen, denn so kleine Zahlen verschluckten die ersten Stufen
+ Geselle: geringere Kosten an PP
+ Meister, Anschwellen: die Qual schwillt höher und schneller an
+ Göttlich, Zehren: Ninkasi nährt sich an der Qual, ihr Schaden bringt manchmal PP zurück, bis zum schweren Rausch weniger, als er gekostet hat
+ Im Rausch wächst die Qual doppelt, sie schmerzt stärker und hält länger; vorerst gewollt (siehe [Stoffwechsel.md](Stoffwechsel.md), Psi und Pegel)

#### Ortswechsel

**Im Spiel** (Zahlen in [Entwicklung.md](Entwicklung.md), Grundgerüst)

+ Eigenschaften: Sinnlichkeit, sekundär Gewandtheit
+ Hängt gestaffelt an Psi allgemein (siehe vorne, Form)
+ Die einzige Disziplin, die Ninkasi selbst bewegt statt auf den Geist anderer zu wirken; wer mit Waffen kämpft, hat so viel davon wie eine Seherin, sofern die PP reichen
+ Die Fähigkeiten kommen aus der Welt: Blinzeln versetzt sie schnell auf ein Feld, das sie sieht, zum Feind hin oder von ihm weg; wie weit sie sieht, bestimmt die Fernsicht
+ Lehrling: kürzere Abklingzeit, sie blinzelt öfter
+ Geselle: geringere Kosten an PP
+ Meister, Aus dem Nichts: nach dem Blinzeln trifft Ninkasi im Nahkampf kurz wie aus dem Hinterhalt, anfangs nur manchmal, voll gelernt immer; so wird aus der Flucht ein Angriff, über die Vorderreihe hinweg zum Schützen, und die Abklingzeit verlangt die Wahl zwischen beidem
+ Göttlich, Durch die Wand: Ninkasi blinzelt auch auf Felder, die sie kennt, aber nicht sieht, anfangs nur hinter eine dünne Wand, voll gelernt durch ganze Räume; aus der Sackgasse in den Nachbarraum, während die Verfolger außen herum müssen; Unbekanntes bleibt verschlossen, die Kenntnis der Karte wird zur Waffe
+ Wer sie festhält, hält sie auch vom Blinzeln ab
+ Mit dem Schleichen teilt sich der Meister den Hinterhalt: Schleichen bringt sie ungesehen heran, das Blinzeln überrascht auch wache Gegner; still ist nur ein Mord an Ahnungslosen

#### Psychokinese

**Im Spiel** (Zahlen in [Entwicklung.md](Entwicklung.md), Grundgerüst)

+ Eigenschaften: Sinnlichkeit, sekundär Trinkfestigkeit
+ Hängt gestaffelt an Psi allgemein (siehe vorne, Form)
+ Die einzige Disziplin, die mit dem Geist auf Körper und Dinge wirkt: sie bewegt andere, der Ortswechsel Ninkasi selbst
+ Die Fähigkeiten kommen aus der Welt: Fortstoßen wirft ein Ziel schnell von ihr weg; prallt es gegen eine Wand oder ein anderes Wesen, schmerzt es umso mehr, je weiter es noch geflogen wäre
+ Lohnt gegen Gruppen und für alle, die Abstand brauchen; gegen einen einzelnen starken Gegner bringt es wenig
+ Lehrling: der Stoß wirft weiter und prallt härter auf
+ Geselle: geringere Kosten an PP
+ Meister, Ablenken: Ninkasi lenkt Schüsse, Würfe und Geschosse ab, die sie sonst träfen, anfangs selten, voll gelernt jedes zweite; immer wach, ohne Taste und ohne PP, darum sagt es das Log jedes Mal; nicht gegen Flächen und Strahlen, nicht aus dem Hinterhalt und nicht, wenn sie wehrlos ist; das Geschoss fliegt weiter und kann treffen, wer hinter ihr steht
+ Göttlich, Kraftfeld: nach einer Psychokinese umgibt sie kurz ein Feld, das etwas Schaden abfängt, anfangs nur manchmal, voll gelernt immer; schwächer und kürzer als der Schild von Segen und Fluch, dafür ohne eigene Aktion
+ Ablenken und Schildkampf (göttlich) teilen sich die Geschosse: der Geist lenkt sie zuerst ab, nur was durchkommt, kann der Schild blocken und zurückwerfen
+ Rauschkraft (göttlich) betäubt bei jedem Aufprall, auch nach dem Fortstoßen, gewollt

### Selbstbeherrschung

**Im Spiel**

+ Eigenschaften: Sinnlichkeit, sekundär Trinkfestigkeit
+ Hängt gestaffelt an Psi allgemein (siehe vorne, Form)
+ Willenskraft mildert Rückschlag und Kontrollverlust schon über Widerstand und Dauer; Selbstbeherrschung setzt deshalb an Chance und Stärke der Ausgänge der Risikotabelle an und wirkt zusätzlich
+ Lehrling: ein Rückschlag wird schwächer
+ Geselle: seltener
+ Meister: ein Kontrollverlust schmerzt weniger und dauert kürzer
+ Göttlich: der Rückschlag trifft das Ziel statt Ninkasi, anfangs nur manchmal, voll gelernt jedes Mal; nie bei Flächen

### Schärfe

**Im Spiel** (Zahlen in [Entwicklung.md](Entwicklung.md), Grundgerüst)

+ Eigenschaften: Sinnlichkeit, sekundär Klugheit
+ Krits der Psi, das Gegenstück zu Präzision und Fokus, für Psi-Fähigkeiten mit Trefferwurf gegen die Willenskraft des Ziels; hängt gestaffelt an Psi allgemein (siehe vorne, Form)
+ Jeder Tier wirkt auf Psi allgemein, unabhängig von der Disziplin und davon, ob eine Fähigkeit Zustände setzt
+ Lehrling: Psi krittet öfter
+ Geselle: ein Krit der Psi trifft härter
+ Meister, Gedankenbrecher: ein Krit übergeht einen Teil des Widerstands des Ziels gegen Psi, eine Verwundbarkeit bleibt; Rüstung zählt gegen Psi ohnehin nicht
+ Göttlich: ein Krit erstattet mit einer Chance die bezahlten PP, wie der Fokus die MP

### Abschirmen

**Im Spiel** (Zahlen in [Entwicklung.md](Entwicklung.md), Grundgerüst)

+ Eigenschaften: Sinnlichkeit, sekundär Klugheit
+ Der Glimmer wächst langsamer, Psi-Jägerinnen und Geister früherer Läufe finden Ninkasi später (siehe [Ausblick.md](Ausblick.md), Geister früherer Läufe), telepathische Gegner spüren sie schlechter; die Heimlichkeit gegen den Geist, wie Schleichen und Unauffälligkeit die des Körpers; gegen das körperliche Spüren wirkt es nicht
+ Hängt gestaffelt an Psi allgemein (siehe vorne, Form); Psi allgemein (göttlich) lässt den Glimmer nach den vollen Kosten wachsen, Abschirmen ist der Weg, ihn zu bremsen und zu senken
+ Lehrling: der Glimmer wächst langsamer
+ Geselle: Jägerinnen finden Ninkasi später, nach dem Betreten einer Ebene treffen sie später ein, bei einer Psi-Fähigkeit erscheinen sie ferner
+ Meister: telepathische Gegner spüren sie schlechter; heute ist das die Jägerin, die mit einer Chance Ninkasis Ort nicht kennt und sie erst bemerken muss; ein telepathischer Sinn, der durch Wände nur Wesen mit Geist wahrnimmt, kommt mit dem Inhalt
+ Göttlich: wer eine Jägerin besiegt, senkt den Glimmer; die Jagd wird zur Läuterung

### Willenskraft

**Im Spiel**

+ Eigenschaften: Klugheit, sekundär Trinkfestigkeit
+ Hängt gestaffelt an Psi allgemein, eine Stufe milder als die übrigen Sets der Psi (Lehrling und Meister verlangen Lehrling bzw. Geselle des Grundsets auf Stufe 2), weil die Abwehr des Geistes auch Builds dient, die selbst wenig Psi wirken
+ Hebt die Verteidigung `willenskraft` gegen Psi und den Widerstand gegen die Schadensart `psi`, mit der Obergrenze aller Widerstände (siehe Kampf, Verteidigung)
+ Geistige Kontrolle sind Zustände, die bestimmen, was ein Wesen will, nicht was sein Körper kann: Verwirrung, Beherrschung, Zwietracht, Furcht; Betäubung, Festhalten und Verlangsamung sind körperlich und gehören nicht dazu
+ Wirkt gegen jeden Psi-Schaden und jede geistige Kontrolle, auch gegen Rückschlag und Kontrollverlust der eigenen Psi; Selbstbeherrschung wirkt dort zusätzlich, gegen eine magische Verwirrung Magieabwehr (siehe Magie, Magieabwehr)
+ Tiers: Lehrling Verteidigung, Geselle Widerstand gegen Psi, Meister geistige Kontrolle hält kürzer, göttlich wer in ihren Geist greift, nährt ihn: der abgewehrte Psi-Schaden füllt die PP, das Gegenstück zum göttlichen Tier der Abwehr

Umsetzung: teilweise, siehe [Wirkungen.md](Wirkungen.md), Fähigkeiten (Risikotabelle `psi` mit Fehlschlag, Rückschlag und Kontrollverlust, Stärke, Umlenkung und Erstattung der Ausgänge, PP aus dem Pegel, Glimmer als vorbereiteter Wert, Kontrolle über die Fraktion, Springen) und Zustände (Tag `geist` für geistige Kontrolle, Ansteckung, Vermächtnis, Friede), [Wesen.md](Wesen.md), Kampfwerte (`willenskraft` als Verteidigung des Trefferwurfs, Schadensart `psi`, `widerstand_bei_krit`) und Stoffwechsel (Vorrat aus Widerstand); Glimmer und Psi-Jägerinnen in [Wesen.md](Wesen.md), Glimmer; offen: die Systeme der übrigen Sets, Ekstase, Zeitblinzeln, Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 20

## Keystones

Seltene Skills, die einen Build umwerfen statt ihn zu stärken (Vorbild die Keystones in Path of Exile): ein Vorteil mit einem echten Nachteil.

+ Keystones werden nicht entworfen, sondern im Lauf aus Vorlagen erzeugt: eine Vorlage nennt Vorteil, Nachteil und Platzhalter, der Lauf würfelt sie aus, etwa "gegen ‹Gattung der Gegner› immer kritisch, gegen alle anderen nie" oder "‹Schadensart› heilt Ninkasi, ‹andere Schadensart› trifft sie doppelt"; dazu ein erzeugter Name
+ Fundstücke schalten sie frei (Keilschrifttafeln, Altäre, Nebengottheiten); feste Keystones im Katalog gibt es nicht
+ Ein Keystone ist ein Set mit einem Tier und steht im Charakterfenster wie jedes Set, sobald er freigeschaltet ist, mit den ausgewürfelten Werten
+ Vorteil und Nachteil gelten ab der ersten Stufe, höhere Stufen heben nur den Vorteil
+ Die Vorlagen sind Inhalt, sie entstehen mit dem Katalog

Umsetzung: offen, Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 20

## Offen

+ Rasten: Ninkasi heilt schneller, solange sie rastet; ein Set neben Kampf-LP-Regeneration, braucht eine Bedingung "rastet"
+ Erholung: der Kampf endet für Ninkasi früher, alle Regeneration setzt früher ein; derselbe Modifikator wie bei Meditation (Meister), ob als eigenes Set oder nur dort, ist offen
+ Raub als findbarer Skill: was ein Fluch dem Ziel nimmt, bekommt Ninkasi als passenden Segen; entworfen als göttlicher Tier von Segen und Fluch und dort nicht genommen, weil der göttliche Tier mehr Ziele wurde
+ Wandernder Segen als eigenes Set um einen Zauber: wird die Gesegnete getroffen, heilt er sie und springt zur nächsten Verbündeten, ohne Verbündete bleibt er; Kandidaten für die Tiers: mehr Heilung, Heilung über Zeit, solange er nicht ausgelöst ist, mehr Sprünge
+ Heilzauber: eine schnelle, kleine und teure Heilung gegen eine langsame, große und billige, die jeder erlittene Schaden verzögert; offen, zu welchem Set sie gehören und wie Bier und Rasten daneben ihren Wert behalten
+ Geteilte Klarheit als findbarer Skill: die Sammlung der Meditation entlädt sich auch auf Verbündete in der Nähe; entworfen als göttlicher Tier der Meditation und dort nicht genommen, weil es Verbündete braucht; als Fund denkbar (Gabe eines Fundstücks oder Vorlage eines Keystones)
+ Rituale: wie sie als lange Aktionen außerhalb des Kampfes ins Spiel kommen und was sie lohnend macht; danach die Tiers des Sets Ritual (siehe Magie)
+ Die Schule gespürter Magie erkennen (Bann, Segen, Fluch und die übrigen): entworfen als Geselle von Gespür für Magie und dort nicht genommen, weil es über das Wo hinaus sagt, was ein Stück ist, und so an die Kennerschaft rührt; als findbarer Skill oder als Fähigkeit aus der Welt (Hellsicht) denkbar, braucht die Tags der Schulen an Fähigkeiten und Gegenständen
+ Zerplatzen als Eigenheit eines einzelnen beschworenen Wesens (etwa ein gärendes Fass): stirbt es, schadet es allem daneben; erwogen als göttlicher Tier der Beschwörung und dort nicht genommen, weil Flächen das Kennzeichen der Zerstörung sind und jedes Wesen zur Bombe würde
+ Verwandlung als mögliche Schule der Magie (Idee in [Ausblick.md](Ausblick.md), Verwandlung)
+ Krit der Spezialisierung Dolch als findbarer Skill: statt in der Spezialisierung auch als Fund denkbar (Keystone oder Gabe eines Fundstücks); Modifikatorziel `kritchance_wehrlos` und die Bedingung `gegenueber_ahnungslos` stehen
+ Todesstoß als findbarer Skill oder Fähigkeit: ein Stich mit dem Dolch tötet ein Ziel mit sehr wenig LP sofort; erwogen als göttlicher Tier der Spezialisierung Dolch und dort nicht genommen, die Mordserie spielt sich eigener; als Fund denkbar (Gabe eines Fundstücks oder Vorlage eines Keystones)
+ Absetzen als findbarer Skill: nach einem Treffer mit dem Bogen geht Ninkasis nächster Schritt viel schneller, so schießt sie im Zurückweichen; entworfen als göttlicher Tier der Spezialisierung Bogen und dort nicht genommen, weil sie in der Arena mit stetem Zurückweichen schlechter kämpfte als mit dem Meister allein; als Fund denkbar (Gabe eines Fundstücks oder Vorlage eines Keystones), technisch ein Auslöser bei `nach_treffer` mit einem kurzen Zustand auf `kosten.bewegen`
+ Findbare Skills zu Ringen, entworfen als göttlicher Tier und dort nicht genommen: Mitschleifen (geht Ninkasi, folgt ihr der Gehaltene ein Feld, Halten als Kontrolle über die Bewegung, in Fallen und aus dem Rudel; braucht einen Befehl zum Loslassen), Schleudern (der Schulterwurf wirft weiter, der Aufprall schadet je verbliebenem Feld, gegen die Wand wird die Nähe zum Schaden; technisch ein Modifikator auf die Weite des Stoßens, das Ziel `stossweite` steht), große Wesen halten (braucht eine Größe der Wesen)
+ Siegestrunk als findbarer Skill oder Fähigkeit: ein Todesstoß Ninkasis hebt ihren Pegel (etwa 1 ‰), entworfen für Kampfrausch und dort nicht genommen; als Fund denkbar (Gabe eines Fundstücks oder Vorlage eines Keystones), technisch ein Auslöser bei `nach_tod` in der Rolle `quelle`
+ Fontäne als findbarer Skill oder Fähigkeit: Getrunkenes im Kegel speien, kostet Pegel, Schaden der Art Alkohol; entworfen als Set unter Stoffwechsel und Pegel (Kegel größer, weniger Pegel, der zuletzt getrunkene Trank wirkt mit, ab hohem Pegel eine Brandfontäne) und dort nicht genommen; als Fund denkbar (Gabe eines Fundstücks oder Vorlage eines Keystones), technisch eine Fähigkeit mit Zielmuster Kegel und `verbrauch.pegel`, dazu ein Modifikator auf die Länge des Musters und ein Merker des letzten Schlucks
+ Verfliegen als findbarer Skill oder Fähigkeit: beim Betreten einer Ebene verfliegt ein Teil des Glimmers, entworfen als göttlicher Tier von Abschirmen und dort nicht genommen; als Fund denkbar, technisch ein Modifikator am Haken `ebene_betreten` vor dem Wurf auf eine Jägerin
+ Klingenspiel als findbarer Skill: nach einer Parade ist der Angreifer getäuscht (siehe Fechten), die Riposte trifft ihn so gleich geschwächt; entworfen als göttlicher Tier von Fechten und dort nicht genommen; als Fund denkbar, technisch ein Auslöser bei `verfehlt` mit Grund `pariert` und dem Effekt `finte`
+ Schnelle Paraden als findbarer Skill: nach einer Parade ist die Waffe schneller wieder bereit (siehe Parieren), damit Ninkasi auch im Gedränge mehrere Angriffe kurz hintereinander pariert; als Fund denkbar (Gabe eines Fundstücks oder Vorlage eines Keystones), technisch ein Modifikator auf die Abklingzeit der Parade
+ Durchschuss als findbarer Skill: ein Schuss durchschlägt das erste Wesen und trifft auch die dahinter; außer in den göttlichen Tiers von Spannwaffen und Energiewaffen auch als Fund denkbar, etwa als Vorlage eines Keystones mit Nachteil (siehe Keystones) oder als Gabe eines Fundstücks; offen, welche der beiden Formen und ob für alle Schusswaffen oder je Gattung
+ Gemeinsames Trinken als findbarer oder eigener Skill: trinkt Ninkasi, wirkt der Sud anteilig auch auf Verbündete in der Nähe, wie beim Trinken mit Halmen aus einem Krug; erwogen als göttlicher Tier von Sumerische Tradition und dort nicht genommen; berührt Ausschank (Meister), dessen Runde ein Getränk ganz an alle Verbündeten gibt
+ Launen der Luft weiter gedacht (Idee des Nutzers zur Spontanen Gärung): ein besonders gelungener wilder Sud bringt ein zufällig erzeugtes Rezept, das Ninkasi ins Buch nimmt, oder einen zufällig erzeugten Skill; Rezepte bräuchten erzeugte Zielgebiete mit eigenem Kniff und Namen, Skills eine Vorlage aus Modifikatoren mit Wertebereichen, beide je Lauf aus dem Startwert und im Zustand gespeichert; ein Anfang ist die Eigene Handschrift (siehe Rezeptur), die Hausrezepten einen zufälligen Kniff gibt; offen, wie selten sie sind und ob ein solcher Skill Lernpunkte braucht
+ Eingefangene Luft als findbarer Skill: Ninkasi nimmt die wilde Flora einer Ebene als eigene Kultur mit und braut überall damit; erwogen als göttlicher Tier von Spontane Gärung und dort nicht genommen, weil es Hefen und Kulturen vorgreift
+ Mischkultur als findbarer Skill: zwei Kulturen in einem Sud verbinden Aromen und Stärken; Alternative zur Mutation der Hefen und Kulturen und dort nicht genommen, weil sie Befehl, Braufenster und Rezepte umbaut
+ Unerschöpflicher Speicher als findbarer Skill: ein Stück Getreide wird beim Brauen manchmal nicht verbraucht; Alternative zum göttlichen Tier von Getreide und dort nicht genommen, weil sie dem Überfließenden Kessel ähnelt
+ Reines Bier hält ewig als findbarer Skill: Sude nach dem Reinheitsgebot verderben beim Brauen nie; Alternative zum göttlichen Tier von Reinheitsgebot und dort nicht genommen, weil Brauen allgemein und Hygiene das Verderben schon senken
+ Wilde Schale als findbarer Skill: Sude mit Früchten verderben seltener; Alternative zum göttlichen Tier von Früchte und dort nicht genommen, weil Brauen allgemein, Hygiene und die Schulen das Verderben schon senken
+ Unverderblicher Honig als findbarer Skill: Sude mit Honig altern langsamer; Alternative zum göttlichen Tier von Honig und Zucker und dort nicht genommen, weil sie Brauen allgemein (Meister) wiederholt
+ Sparsame Hand als findbarer Skill: Kräuter werden beim Brauen manchmal nicht verbraucht; Alternative zum göttlichen Tier von Kräuter und Würze und dort nicht genommen, weil sie nur spart und keine neuen Biere erlaubt
+ Zwei in einem als findbarer Skill: ein Sud, der in zwei Zielgebieten liegt, bekommt beide Boni; Alternative zur Eigenen Handschrift und dort nicht genommen
+ Brauen im Rausch: betrunken braut Ninkasi am besten; ein Brauskill, der beim Brauen mit Pegel Gelingen oder Güte hebt statt einer Strafe, als Set oder als Kniff einer Schule; das Brauen kennt heute keinen Abzug durch den Pegel (siehe [Brauen.md](Brauen.md), Brauen und Pegel)
+ Mehrere Kessel zugleich (Vorbild Mass Production in EVE Online), nur als Konzept: ein späterer Tier von Brauen allgemein, wenn das Brausystem es trägt; nebeneinander stehende Kessel widersprechen dem Bleiben am Kessel nicht
+ Nachwirkende Schärfe als findbarer Skill: ein Krit der Psi verlängert die Zustände der Fähigkeit wie der Fokus (Meister) die der Zauber; entworfen als Meister von Schärfe und dort nicht genommen, weil Schärfe nur Psi allgemein verbessern soll; als Fund denkbar
+ Jähe Pein als findbarer Skill: Ninkasi löst eine laufende Qual auf einen Schlag aus, der übrige Schaden fällt sofort an; beim Entwurf der Qual erwogen und dort nicht genommen; als Fund denkbar, braucht einen Baustein, der einen Zustand vorzeitig abrechnet
+ Stechende Qual als findbarer Skill: mehr Schaden je Welttick statt längerer Dauer; Entwurf des Lehrlings der Qual, dort nicht genommen, weil kleine Zahlen gerundet werden; als Fund mit fester Menge denkbar
+ Rückkehr als findbare Fähigkeit: ein Anker bleibt, wo Ninkasi losblinzelt, und holt sie kurz danach zurück; hinspringen, zuschlagen und wieder hinter die Tür, Gegner weglocken und an ihnen vorbei zurück, einen Raum erkunden mit sicherem Rückweg; anders als das Zeitblinzeln versetzt sie nur Ninkasi, die Zeit läuft weiter, Wunden und Kosten bleiben; beim Entwurf des Ortswechsels erwogen
+ Mitreißen als findbare Fähigkeit: Ninkasi reißt einen Gegner neben sich mit auf ein Feld ihrer Wahl, um ihn von den übrigen zu trennen; Entwurf des Meisters von Ortswechsel, dort nicht genommen, weil das lohnendste Ziel selten daneben steht; braucht einen Zielmodus mit zwei Zielen oder eine feste Regel, wen sie mitnimmt
+ Rochade als findbare Fähigkeit: Ninkasi tauscht mit einem sichtbaren Gegner den Platz, etwa mit dem Hintersten im Gang oder um ihn in das Gas zu stellen, in dem sie steht; Entwurf des göttlichen Tiers von Ortswechsel, dort nicht genommen, weil die Momente dafür selten sind; der Baustein `tauschen` steht
+ Gedankenlesen als findbare Fähigkeit: Ninkasi liest die Absicht und das Tempo eines Wesens; stand im Entwurf der Telepathie und passte in keinen ihrer Tiers
+ Gedankenleere als findbarer Skill: ein telepathischer Treffer betäubt das Ziel manchmal kurz; Alternative zum Gedankenband, dort nicht genommen, weil sie der Ohnmacht der Griffe ähnelt
+ Pyrokinese als findbare Fähigkeit: Ninkasi entzündet Getrunkenes oder Alkohol am Boden mit dem Geist; stand im Entwurf der Psychokinese, dort nicht genommen, weil die Disziplin beim Bewegen bleibt; als Fund denkbar, das Set senkte ihre Kosten mit
+ Weiter Sprung als findbarer Skill: das Blinzeln reicht weiter; nicht im Set, weil die Sicht die Weite ohnehin begrenzt
+ Überspringende Zerstörung als findbarer Skill: die Wirkung eines Zaubers der Zerstörung springt auf ein Ziel daneben über; entworfen als göttlicher Tier von Zerstörung und dort nicht genommen, weil der göttliche Tier Reichweite und Fläche wurde; als Fund denkbar, technisch der Baustein `springen` (siehe [Wirkungen.md](Wirkungen.md))
+ Verbündeter Verderber als findbarer Skill: ein Verderber aus dem eigenen Kessel entsteht auf Ninkasis Seite, statt sie anzugreifen; entworfen als göttlicher Tier von Hygiene (mit einem Meister, der seltener Verderber entstehen lässt) und dort nicht genommen, weil Hygiene ein schmales Nebenset bleibt; berührt Wesenskunde, Bakterien
+ Nachwehen als findbarer Skill: endet die Kontrolle über ein Wesen, ist es kurz benommen, statt Ninkasi sofort anzugreifen; entworfen als Meister von Kontrolle und dort nicht genommen, weil Hingabe besser zum Schild im Gang passt; als Fund denkbar, technisch `beimAblauf` am Zustand
+ Weitere Fähigkeiten der Furcht aus der Welt: Wahn (das Ziel flieht vor jedem, auch vor den eigenen Leuten, und zerstreut die Gruppe; braucht eine Flucht ohne feste Bedrohung), Scheu (es wagt sich nicht näher als zwei Felder heran, kämpft aus der Ferne aber weiter; braucht ein Verhalten der KI), Todesangst (Schrecken, der stärker wirkt, je weniger LP das Ziel noch hat; braucht eine Dauer nach den LP), Verzagen (das Ziel verliert Willenskraft, weitere Psi trifft es leichter; lohnt erst gegen Gegner mit Willenskraft)
