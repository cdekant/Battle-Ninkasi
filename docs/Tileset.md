# Battle Ninkasi - Tileset

Stand: 2026-12-22

Zuständig für: `grafik/palette.js`, `grafik/quellenangabe.js`, `grafik/tileset.js`, `grafik/posen.js`, `grafik/schichten.js`, `grafik/varianten.js`, `src/anzeige/posen.js`, `src/anzeige/varianten.js`, `grafik/vorschau.html`, `grafik/tiles/*`, `src/anzeige/tilebilder.js`, `daten/zeichen.js`, `werkzeuge/tiles-ableiten.js`, `werkzeuge/palette-exportieren.js`, `werkzeuge/png.js`, `werkzeuge/png-einlesen.js`, `werkzeuge/png-ausgeben.js`

Mitprüfen bei Änderungen: [Anzeige.md](Anzeige.md), [Grundlagen.md](Grundlagen.md)

Plan für das Zeichnen der Tiles; wird nach Bedarf umgebaut. Regeln zur Anzeige (Sätze, Zoom, Ersatz fehlender Tiles) stehen in [Anzeige.md](Anzeige.md), Grundsätze in [Grundlagen.md](Grundlagen.md).

## Artstyle-Fibel

Verbindliche Regeln für jedes Tile, damit das Tileset wie aus einem Guss wirkt; jedes neue Tile wird gegen sie geprüft. Nach der Stilprobe bestätigt (2026-11-17); Änderungen nur mit Absprache. Referenztiles: `boden`, `wand`, `ninkasi`, `essigbakterium`, `bier`.

### Grundsätze

+ Draufsicht für den Boden, Figuren und Wände frontal bis leicht von vorn
+ Licht von links oben: Höhen oben links in der hellsten, Schatten unten rechts in der dunkelsten Stufe der eigenen Rampe; kein Licht von rechts, keine Glanzpunkte unten
+ Figuren mit dunklem Rand, Umgebung gedämpft, damit Figuren und Gegenstände sich abheben
+ Keine laufende Animation: ein Wesen darf Posen haben, die je Aktion ein Bild weiterschalten (siehe Posen), die Bilder einer Pose unterscheiden sich nur in den bewegten Teilen; Flackern von Licht entsteht in der Lichtkarte, nicht im Tile (Entwurf siehe Bewegte Tiles)
+ Dynamisches Licht kommt zur eingezeichneten Beleuchtung hinzu (Lichtkarte über der Karte, siehe Licht in [Welt.md](Welt.md)); Tiles mit leuchtenden Pixeln (Augen, Glut) bekommen dafür später eine Maske
+ Farbwelt: Biertöne, Edelstahl, Kupfer, Stein, dazu Signalfarben (siehe Design in [Grundlagen.md](Grundlagen.md))

### Raster und Maße

+ Figuren stehen auf einer gemeinsamen Fußlinie etwa 4 px über dem unteren Rand und sind waagerecht mittig
+ Ninkasi ist das Maß: etwa 50 px hoch in 64 px; andere Wesen werden relativ zu ihr festgelegt (Bakterium klein, Kontrolleur gleich groß, Bosse dürfen das Tile sprengen)
+ Gegenstände bleiben im inneren Bereich von etwa 32 px

### Umriss

+ Figuren und Gegenstände tragen einen geschlossenen Rand in Schwarz `0`, einen Pixel breit, außen um die Form
+ Gelände trägt keinen Rand

### Kontrast nach Ebenen

+ Boden dunkel und ruhig (Stein `1` bis `2`, wenig Körnung)
+ Wand hell (Stein `3` bis `5`), klar vom Boden getrennt
+ Figuren und Gegenstände satt und kräftig
+ Signal- und Leuchtfarben nur als Akzente
+ Ziel: auch in 16 px sofort lesbar, wo man gehen kann, wo nicht und was sich bewegt

### Farbbudget

+ Je Figur höchstens etwa drei Rampen, je Geländetile höchstens zwei, Schwarz nicht mitgezählt
+ Jede Farbe kommt in einem Tile in mindestens zwei Pixeln vor, damit kein Rauschen entsteht

### Detaildichte

+ In 64 px Formen statt Linien; keine Linien schmaler als 2 px außer Umriss, Fugen und angedeuteten Körperlinien
+ Gesichter knapp: Augen als zwei Pixel mit Lichtpunkt, Brauen, Mund als kurzer Strich
+ Kleinere Sätze (48, 32, 16 px) haben dieselben Formen wie 64 px, weil sie daraus abgeleitet werden (siehe Werkzeuge)
+ Signalakzente wie rote Augen bleiben in jeder Größe sichtbar (in 16 px als einzelne Pixel), Gelände behält erkennbare Fugen und Quader; das Werkzeug sorgt dafür und warnt, wo es nicht gelingt
+ Ableitungsfreundlich zeichnen: wichtige Details in 64 px mindestens 4x4 px groß, getrennte Details (z. B. zwei Augen) mindestens 8 px voneinander entfernt (Mitte zu Mitte), damit sie in 16 px nicht verschmelzen; Fugen als durchgehende Linien
+ 16 px: Silhouette, Hauptfarben und ein Akzent genügen; Gesichter außer leuchtenden Augen dürfen verschwinden

### Prüfungen

+ Silhouettentest: Jede Figur ist als reine Schwarzfläche erkennbar
+ Gelände ist nahtlos kachelbar, geprüft in der 3x3-Ansicht, ohne auffällige Wiederholung
+ Später in der Tilewerkstatt: Prüfansichten für Silhouette, Graustufen und Verkleinerung; automatisch prüfbar sind erlaubte Zeichen, geschlossener Umriss und Zahl der Rampen je Tile

### Formensprache

+ Ninkasi und Verbündete: warm, rund, Biertöne und Haut
+ Mikroorganismen: organisch, Form und Farbe nach mikroskopischem Vorbild (z. B. Essigbakterium als pralles, blassgrünes, körniges Stäbchen), die Bedrohung zeigen Signalakzente wie leuchtend rote Augen
+ Kontrolleure und Abstinenzler: grau, kühl und eckig, Stahl und Stein
+ So zeigt schon die Form, wer Freund und wer Feind ist

### Nacktheit

+ Ninkasi startet nackt ohne Ausrüstung; der Körper wird mit Umriss und Schattierung gezeichnet, Brust mit angedeuteten Brustwarzen, Scham als angedeutetes Y mit Haar, ohne weitere Einzelheiten

## Werkzeuge

+ Claude zeichnet die Tiles direkt als Pixeldaten, ohne Bildprogramm und ohne Claude Design
+ Claude Design (Artifact-Typ "Design") arbeitet mit HTML, CSS und SVG statt mit einem Pixelraster und taugt deshalb nicht für die Tiles selbst; höchstens für Stimmungsentwürfe vorab
+ Das Werkzeug DesignSync gleicht nur UI-Komponenten eines Design-Systems ab und kommt nicht in Frage
+ Eine direkte Verbindung zwischen Repo und Claude Design gibt es nicht; Claude überträgt Dateien bei Bedarf von Hand
+ Zum Zeichnen von Hand dient Pixelorama (MIT-Lizenz), lokal entpackt in `werkzeuge/pixelorama/` und wie sein Archiv `werkzeuge/Pixelorama-*.tar.gz` nicht im Repo (`.gitignore`, ausgenommen in `tests/doku.test.js`); Start mit `./werkzeuge/pixelorama/Pixelorama.x86_64`; neu einrichten oder aktualisieren: `Pixelorama-Linux-64bit.tar.gz` von https://github.com/Orama-Interactive/Pixelorama/releases mit `tar -xzf <Archiv> -C werkzeuge/pixelorama --strip-components=1` entpacken
+ `node werkzeuge/palette-exportieren.js [Zieldatei]` schreibt die Palette als GIMP-Palette, ohne Zieldatei nach `werkzeuge/pixelorama/battle-ninkasi.gpl` (nicht im Repo, nach jeder Änderung der Palette neu erzeugen); Farben in der Reihenfolge der Palette, benannt "Zeichen Rampe Stufe"; Durchsichtig ist keine Farbe der Datei, im Malprogramm wird radiert; bricht ab, wenn zwei Zeichen denselben Hexwert tragen, weil sich aus einem Bild dann das Zeichen nicht bestimmen ließe; in Pixelorama über das Palettenfeld importieren und als Palette wählen
+ `node werkzeuge/png-ausgeben.js [--satz 64] [--ueberschreiben] [tilename ...]` gibt Tiles als PNG (RGBA, 8 Bit) nach `privat/grafik/<Größe>/<tilename>.png` aus (siehe [Entwicklung.md](Entwicklung.md), Privates Material), ohne `--satz` den Satz 64, ohne Namen alle Tiles des Satzes; ein vorhandenes PNG bleibt ohne `--ueberschreiben` unberührt, weil es schon bemalt sein kann; jedes Zeichen in seiner Palettenfarbe, Durchsichtig mit Deckkraft 0
+ `node werkzeuge/png-einlesen.js <bild.png> <tilename> [--ueberschreiben] [--von <kürzel>]` schreibt aus einem PNG die Datendatei `grafik/tiles/<Größe>/<tilename>.js`; die Kantenlänge des quadratischen Bildes bestimmt den Satz (128, 64, 48, 32 oder 16); Deckkraft 0 wird Durchsichtig, Deckkraft 255 das Zeichen mit genau diesem RGB-Wert; Teildeckung (Kantenglättung) und Farben außerhalb der Palette brechen ab, die Meldung nennt die ersten zehn Pixel mit der nächsten Palettenfarbe; ohne `--ueberschreiben` bleibt eine vorhandene Datei unberührt; das Tile bekommt die Quellenangabe `{ art: "chd" }`, mit `--von <kürzel>` die einer anderen Person `{ art: "von", wer }` (siehe [Texte.md](Texte.md), Quellenangabe), auch beim Überschreiben eines Tiles von Claude; der Kopfkommentar einer vorhandenen Datei bleibt, ein neues Tile bekommt einen Platzhalter zum Nachtragen, die Sätze 48, 32 und 16 tragen darin "nicht überschreiben"; danach `node werkzeuge/tiles-ableiten.js <tilename>`, das fehlende Sätze ableitet und `grafik/tileset.js` schreibt (vorhandene kleine Sätze erst mit `--ueberschreiben` neu)
+ `werkzeuge/png.js` liest und schreibt PNG ohne Abhängigkeiten (nur `node:zlib`): lesen in 8 Bit je Kanal aller Farbarten mit allen Zeilenfiltern und tRNS, ohne Interlace; schreiben immer RGBA ohne Zeilenfilter; ein Bild ist `{ breite, hoehe, rgba }`
+ `werkzeuge/tiles-ableiten.js` leitet aus dem Satz 64 die Sätze 48, 32 und 16 ab und schreibt `grafik/tileset.js` neu; Aufruf `node werkzeuge/tiles-ableiten.js [--ueberschreiben] [tilename ...]`
+ Verfahren je Zielpixel über die Fläche der Vorlage (auch beim krummen Faktor 64 zu 48):
  + Umriss der Vorlage ausblenden; zu wenig Deckung ergibt Durchsichtigkeit
  + Vorrangfarben: Kommt eine Signalfarbe (Rampen in `signalRampen` der Palette) in der Fläche vor, gewinnt sie; Augen, Wunden und Glut bleiben so in jeder Größe sichtbar
  + Fugen: Bei Gelände (ohne Durchsichtigkeit) gewinnt die dunkelste Farbe, wenn sie etwa eine durchgehende Linie von 1 px über die Fläche bildet; einzelne dunkle Körner zählen nicht
  + sonst Flächenmittel, gesetzt auf die nächste Farbe aus den Farben der Vorlage
  + Umriss in Schwarz neu setzen, wenn die Vorlage einen hatte
+ Prüfung: Das Werkzeug vergleicht jedes abgeleitete Tile (auch vorhandene, nachgearbeitete) mit der Vorlage und warnt bei verschwundenen Signalfarben, zerfallenen Figuren (mehr zusammenhängende Teile als die Vorlage) und ausgedünnten Fugen (dunkelste Farbe auf weniger als die Hälfte ihres Anteils gesunken)
+ Ohne Warnung genügt ein kurzer Blick in die Tilewerkstatt; was kein Werkzeug beurteilen kann, ist die Wirkung, etwa ob ein Gesicht klein noch stimmt
+ Ohne `--ueberschreiben` bleiben vorhandene Dateien unberührt, damit Handnacharbeit erhalten bleibt; nachgearbeitete Dateien tragen im Kopfkommentar "nicht überschreiben"
+ Bisher von Hand: nur die Augen des Essigbakteriums in 48, 32 und 16 px getrennt (die Vorrangregel ließ die eng stehenden Augen zu einem Fleck verschmelzen); Gelände braucht seit der Fugenregel keine Nacharbeit mehr
+ Ablauf für ein neues Tile: in 64 px zeichnen (Claude direkt in der Datendatei, von Hand in Pixelorama mit der exportierten Palette und `png-einlesen.js`), `node werkzeuge/tiles-ableiten.js <tilename>` aufrufen, Warnungen nacharbeiten, in der Tilewerkstatt ansehen; stammt es nicht von Claude, bekommt die Vorlage ihre eigene Quellenangabe (siehe Ablage und Lizenz), die das Werkzeug in die abgeleiteten Sätze übernimmt
+ Warum nicht zur Laufzeit verkleinern: ohne Glättung verschwinden einzelne Pixel (Umriss, Augen) und bei 48 px werden Pixel ungleich breit; mit Glättung wird alles weich und verlässt die Palette

## Pixeldaten

+ Ein Tile ist eine JS-Datendatei (`export default { groesse, pixel }`) mit einer Pixelmatrix: je Zeile eine Zeichenkette, je Pixel ein Zeichen, das für eine Farbe der Palette steht; Punkt für durchsichtig
+ Die Palette (`grafik/palette.js`) ist eine eigene Datendatei mit begrenzter Farbzahl, jede Farbe mit Zeichen, Rampe, Stufe und Hexwert; alle Tiles teilen sie
+ Palette mit 62 Farben, Schlüssel sind genau die Zeichen `0`-`9`, `a`-`z`, `A`-`Z`; mehr Farben nur, wenn dafür eine andere wegfällt
+ Jedes Tile darf jede Farbe benutzen, die Rampen ordnen nur
+ Materialien: `0` Schwarz (Umriss, tiefster Schatten, Stout), `1` bis `5` Stein, `a` bis `g` Bier (Porter bis Pils), `6` `7` Schaum, `8` Glanz, `h` `i` `j` Holz, `k` `l` `m` Kupfer, `n` `o` `p` Edelstahl, `q` `r` `s` Gold, `t` `u` `v` Hopfen, `w` `x` `y` Rosa, `A` bis `F` Haut, `G` `H` `I` Lapis
+ Geteilte Schatten: Rampen mit drei Stufen leihen sich ihre dunkelste Farbe bei einer Nachbarrampe (Holz und Kupfer bei Bier und Haut, Stahl bei Stein, Gold und Hopfen bei Holz, Rosa bei Blut und Magie, Lapis beim Schwarz)
+ Signalfarben mit je drei Stufen: `J` `K` `L` Blut, `M` `N` `O` Säure, `P` `Q` `R` Gift, `S` `T` `U` Lauge, `V` `W` `X` Psi, `Y` `Z` `z` Magie; Säure, Gift, Psi und Magie enden in einer Leuchtfarbe, dazu `9` Leuchtrot einzeln; welche Rampen Signalfarben sind, steht einzig im Feld `signalRampen` der Palette, das Ableiten, Tilewerkstatt und `tilesetPruefen` (jede genannte Rampe muss Farben haben) lesen
+ Innerhalb einer Rampe von dunkel nach hell; `.` ist durchsichtig
+ Signalfarben tragen eine Bedeutung im Spiel und stehen nicht großflächig für neutrales Material (Hopfen hat deshalb eine eigene Rampe); kleine Akzente wie rote Augen sind erlaubt
+ Die Namen der Tiles folgen den Schlüsseln in `daten/zeichen.js` (`boden`, `wand`, `ninkasi`, `essigbakterium`, `bier` usw.)
+ Ninkasi ist frontal nach dem Burney-Relief gezeichnet (gemeinfreies altbabylonisches Relief, nur als Vorlage benutzt), nackt, da sie ohne Ausrüstung startet; drei Bilder für ihre Posen (`ninkasi`, `ninkasi_2`, `ninkasi_3`): von Bild 1 auf 2 ändern sich nur die Beine, von 2 auf 3 Kopf, Arme und Oberkörper; Rüstung liegt als Pixelschicht über ihr (siehe Schichten); die Lippen sind in allen Bildern Rosa, keine Signalfarbe, weil diese beim Ableiten Vorrang hat und in 16 und 32 px das Gesicht rot färbt
+ Erste Entwürfe darf Claude mit einem Hilfsskript vorzeichnen (Fugen, Rauschen) und dann von Hand nacharbeiten; maßgeblich ist allein die Datendatei, das Hilfsskript kommt nicht ins Repo
+ Der Renderer baut die Bilder beim Start aus den Pixeldaten (Offscreen-Canvas); kein Build-Schritt, keine PNG-Dateien im Repo
+ Vorteile: Änderungen sind im Git-Diff lesbar, Claude kann jedes Pixel gezielt ändern, Palettenwechsel färbt alle Tiles zugleich um
+ PNG gibt es nur als Arbeitsform beim Malen von Hand, außerhalb des Repos (siehe Werkzeuge)

## Detailsatz

Einzelne Tiles dürfen zusätzlich in 128 px gezeichnet sein, mit Einzelheiten, für die 64 px zu klein sind; gezeigt werden sie nur auf der Zoomstufe 128.

Daten:

+ `grafik/tiles/128/<tilename>.js`, gleicher Name wie in 64 px, eigene Quellenangabe wie jedes Tile; heute noch leer

Schnittstellen (`src/anzeige/tilebilder.js`):

+ `VORLAGENSATZ` (64), `tilesDerVorlage(tileset)`: der Satz, gegen den Posen, Schichten und Varianten geprüft werden
+ `pflichtgroessen(tileset)`: die Sätze, die vollständig sein müssen (64 und kleiner), gelesen von Tests und Lückenprüfung

Regeln:

+ Freiwillig je Tile: fehlt eines, zeigt die Zoomstufe 128 das Tile aus 64 px verdoppelt; auch einzelne Bilder einer Pose, Schichten und Varianten dürfen fehlen
+ 64 px bleibt Pflicht und Vorlage: ein Tile nur in 128 px ist ein Fehler (`tilesetPruefen`); die kleinen Sätze entstehen allein aus 64 px, das Ableiten liest und schreibt den Detailsatz nie
+ Dieselbe Form, Lage und Farbwelt wie in 64 px, alle Maße der Fibel verdoppelt (Fußlinie etwa 8 px, Ninkasi etwa 100 px hoch), der Umriss 2 px breit, damit feine und verdoppelte Tiles nebeneinander passen; neu sind nur die Einzelheiten
+ Zu einer Figur gehören alle Bilder ihrer Pose und ihre Schichten, sonst wechselt sie beim Handeln zwischen fein und grob oder trägt grobe Rüstung
+ Ablauf: `png-ausgeben.js` gibt das Tile in 64 px aus, im Malprogramm ohne Glättung auf 128 px verdoppeln, Einzelheiten zeichnen, mit `png-einlesen.js` einlesen und `tiles-ableiten.js <tilename>` aufrufen, das `grafik/tileset.js` neu schreibt

## Wände von vorn

+ Vorerst ein einziges Wand-Tile: helle Quader mit Mauerkrone, deutlich heller als der dunkle Boden
+ Später möglich: zwei Ansichten (Oberseite, Vorderseite), der Renderer wählt die Vorderseite, wenn unter der Wand ein begehbares Feld liegt; reine Anzeige, weitere Nachbarschaftsregeln (Ecken, Übergänge) erst bei Bedarf

## Posen

Ein Wesen kann statt eines Tiles mehrere Bilder haben, zwischen denen es mit jeder eigenen Aktion weiterschaltet; das Bild läuft nicht von selbst, sondern zeigt, dass gehandelt wurde.

Daten:

+ `grafik/posen.js`: je Aussehen (Schlüssel wie in `daten/zeichen.js`) `bilder` als Nummer zu Tile-Schlüssel und `folgen` als Liste von Nummern je Aktionsart, dazu Pflicht `vorgabe`; heute nur Ninkasi mit `vorgabe: [1, 2, 3, 2]`
+ Aktionsarten einer Folge sind die Werte der letzten Aktion: die Schlüssel in `daten/aktionen.js` und die eigenen Namen `waffenwechsel` und `lautlos` (siehe [Architektur.md](Architektur.md), Befehle); eine eigene Folge für Angriff oder Zauber ist ein weiterer Eintrag unter `folgen`
+ Die Bilder sind gewöhnliche Tiles mit eigener Quellenangabe; ihr Ersatz ist das Zeichen ihres Aussehens

Schnittstellen (`src/anzeige/posen.js`, ohne DOM):

+ `poseBildnummer(pose, entitaet)`: Folge nach `entitaet.letzteAktion`, sonst `vorgabe`, Stelle `zuege` modulo Länge; null ohne Folge
+ `posenPruefen(posen, tileset, aktionsarten)`: jedes Bild ein Tile im Satz 64, jede Folge eine bekannte Aktionsart, nicht leer, nur vorhandene Bilder, `vorgabe` vorhanden; `aktionsartenDerPosen(daten)` liefert die erlaubten Aktionsarten; `src/main.js` prüft beim Start, Fehler erscheinen wie Datenfehler
+ `aussehenDesTiles(posen, tile, schichten?)`: das Aussehen, zu dessen Pose ein Tile gehört, oder das Stück, dessen Schicht es ist (Mitwirkende nennen die Bilder einmal unter ihm)

Regeln:

+ Reine Anzeige ohne eigenen Zustand: `zuege` und `letzteAktion` führt die Logik ohnehin (`befehlAusfuehren` in `src/kern/spiel.js`), nur Aktionen mit Zeit zählen; ein geladener Stand zeigt dasselbe Bild
+ Der Renderer zeichnet für Wesen das Bild der Pose, fehlt es im passenden Satz, das Tile unter dem Aussehen

## Schichten

Angelegte Rüstung liegt als eigene Pixelschicht über dem Bild der Trägerin, passend zum Bild ihrer Pose; so braucht ein Stück keine eigene Figur, und Stücke lassen sich frei kombinieren.

Daten:

+ `grafik/schichten.js`: `reihenfolge` der Plätze von unten nach oben (heute `beine`, `brust`, `kopf`; Hand, Hals und Finger ohne Schicht) und `stuecke` je Gegenstand (Schlüssel wie sein Aussehen) und Aussehen der Trägerin die Tiles je Bild der Pose; eine Trägerin ohne Posen hat nur Bild 1
+ Ein Schicht-Tile heißt nach Stück und Trägerin (`lederhose_ninkasi`), weitere Bilder mit ihrer Nummer (`lederhose_ninkasi_2`); Bilder, die gleich aussehen, teilen sich ein Tile
+ Schichten sind Figuren nach der Fibel (Umriss, Licht von links oben), deckungsgleich mit der Trägerin gezeichnet und ohne Zeichen als Ersatz
+ Heute Probeschichten von Claude für die sieben Rüstungsteile des Probeinhalts (Lederhose, Lederwams, Lederschürze, Polsterrock, Schuppenhemd, Plattenharnisch, Kupferhelm), aus der Körperfläche der Pose in der Rampe des Materials gefärbt, Säume, wo die Schicht an Haut grenzt

Schnittstellen (`src/anzeige/posen.js`):

+ `schichtTiles(schichten, traegerAussehen, bildnummer, stuecke)`: Tiles in Zeichenfolge; `stuecke` sind die angelegten Stücke als `{ aussehen, platz }`, ohne Pose gilt Bild 1; Stücke ohne Schicht oder auf Plätzen außerhalb der Reihenfolge fallen weg
+ `schichtenPruefen(schichten, tileset, posen, daten)`: jedes Tile im Satz 64, jedes Stück ein Gegenstand zum Anlegen mit Platz in der Reihenfolge, jedes Bild der Pose belegt und kein anderes, jeder Platz der Reihenfolge einer aus `regeln.ausruestung.plaetze`; `src/main.js` prüft beim Start mit den Posen

Regeln:

+ Der Renderer zeichnet die Schichten über ein Wesen, das als Tile gezeichnet ist, im selben Satz; fehlt das Bild der Pose im Satz, gilt für Figur und Schichten Bild 1; fehlt eine Schicht im Satz, fällt nur sie weg
+ Waffen in der Hand und Schmuck haben noch keine Schicht (siehe [Systemausbau.md](Systemausbau.md), Punkt 13)

## Varianten

Boden und Wände sind nicht alle gleich, sondern zeigen hier und da eine Variante, damit die Karte lebendiger wirkt.

Daten:

+ `grafik/varianten.js`: je Gelände (Schlüssel wie in `daten/gelaende.js`) eine Liste `{ tile, gewicht }` mit ganzen Gewichten; das Grundbild steht selbst in der Liste; heute `boden` mit `boden` 86, `erde_01` 7 und `wiese_01` 7 (Erde von dpd, Wiese von chd)
+ Varianten sind gewöhnliche Tiles mit eigener Quellenangabe und dem Zeichen ihres Geländes als Ersatz; die Mitwirkenden nennen sie unter ihrem Gelände

Schnittstellen (`src/anzeige/varianten.js`, ohne DOM):

+ `streuwert(tiefe, x, y)`: ganze Zahl von 0 bis 2^32-1, gemischt nach Art von murmur3 mit `Math.imul`
+ `variantenTile(varianten, gelaende, tiefe, x, y)`: Tile nach Gewicht aus dem Streuwert, ohne Varianten das Gelände
+ `variantenPruefen(varianten, tileset, daten)`: jedes Gelände vorhanden, Liste nicht leer, jedes Tile im Satz 64, jedes Gewicht eine ganze Zahl über 0; `src/main.js` prüft beim Start mit Posen und Schichten

Regeln:

+ Der Renderer wählt die Variante fest nach Tiefe (`zustand.tiefe`) und Feld, nicht mit dem Spiel-Zufall: gleich nach dem Neuladen und beim Wiederkehren, das Nachspielen bleibt unberührt; erinnerte Felder zeigen dieselbe Variante; fehlt die Variante im passenden Satz, das Tile des Geländes
+ Zwei Stufen sind entschieden: Grundvarianten mit kaum sichtbaren Unterschieden (etwa 3 je Geländeart) und seltene Schmuckstücke (Risse, Pfützen, Moos); Schmuck wahlweise später als eigene Schicht über dem Boden, dann frei kombinierbar
+ Regeln für die Fibel: dieselbe Palette, kein neuer Blickfang, nahtlos kachelbar (Prüfung in der 3x3-Kachelung der Vorschau); die kleinen Sätze werden wie gewohnt abgeleitet; Erde und Wiese bleiben vorerst wie gemalt, auch wenn die Wiese heller als der Boden ist und Signalfarben nutzt: Lauge (`S`) großflächig, das in den kleinen Sätzen durch den Vorrang zunimmt, und Magie für die Blüten (siehe [Ausblick.md](Ausblick.md), Palette und Signalfarben)
+ Die Vorderseite der Wand (siehe Wände von vorn) passt in dasselbe Paket

## Bewegte Tiles

Entwurf, zurückgestellt; gehört zu Punkt 13 in [Systemausbau.md](Systemausbau.md), die Effektschicht steht in [Animationen.md](Animationen.md).

+ Bewegte Tiles (blubbernder Gärbottich, flackerndes Feuer, wogendes Gas): mehrere Bilder je Tile, Takt aus der Effektschicht ([Animationen.md](Animationen.md)), auch wenn keine Spielzeit vergeht; hebt "Keine laufende Animation" auf

## Vorschau und Abstimmung

+ Die Vorschauseite `grafik/vorschau.html` zeigt Palette, alle Tiles in allen Sätzen (auch dem Detailsatz) in Originalgröße und vergrößert, den Satz 64 als 3x3-Kachelung (Nahtstellen) und eine Testszene mit Zoomwahl, gelesen aus denselben Datendateien wie das Spiel; lokal unter `http://localhost:8000/grafik/vorschau.html`, nur über den Webserver (beim Öffnen als Datei blockiert der Browser die Module, Palette und Tiles bleiben leer)
+ Signalfarben sind in der Palette rot umrandet; jedes Tile nennt unter der Quellenangabe die Signalfarben seines Satzes 64 mit Anteil an der Fläche, rot ab zusammen 5 %, damit großflächige Signalfarben (gegen die Fibel, beim Ableiten färben sie die kleinen Sätze) vor dem Ableiten auffallen
+ Zum Abstimmen veröffentlicht Claude die Vorschauseite als Artifact auf claude.ai (Tilewerkstatt: https://claude.ai/artifact/97GFDzcvppAWoM23EPijm5, privat); die Datendateien gehen mit denselben relativen Pfaden mit, deshalb liegt die Seite in `grafik/`
+ Dort lassen sich Kommentare an einzelne Stellen hängen, Claude liest sie und überarbeitet die Pixeldaten im Repo
+ Maßgeblich sind immer die Dateien im Repo, das Artifact ist nur Ansicht

## Ablauf

+ Keine Zeichen als Platzhalter: jede neue Entität des echten Inhalts kommt direkt als Tile ins Spiel; der Probeinhalt (siehe [Entwicklung.md](Entwicklung.md), Probeinhalt) darf Zeichen tragen; sonst ist das Zeichen nur Absicherung, falls ein Tile fehlt
+ Als Nächstes das Grundgerüst in 64 px: Tür offen und zu, Treppe hinauf und hinab, Feuer, Braukessel; kleine Sätze per Werkzeug; bis dahin stehen sie in `TILES_AUSSTEHEND` (siehe [Entwicklung.md](Entwicklung.md), Kompendium)
+ Danach Tile für Tile mit dem echten Inhalt

## Offene Fragen

+ Laden bei vielen Tiles: Ein Tile in 64 px ist als Datei etwa 4,7 KB groß; bei einigen hundert Tiles in vier Sätzen wären es Megabytes in tausenden Dateien, je eine Anfrage beim Laden. Lokal und in Electron/Tauri unkritisch, über das Netz bremsend. Möglich: Tiles je Satz und Kategorie in einer Datei bündeln oder Pixelzeilen kompakter speichern (ohne Build-Schritt). Entscheiden, sobald es etwa hundert Tiles sind
+ Bauen und Zeichnen sind dagegen unkritisch: einige Millionen Pixel beim Start, Gelände nur bei Änderungen neu zeichnen; falls nötig Atlas je Satz oder zwischengespeichertes Gelände

## Ablage und Lizenz

+ Tiles und Palette liegen in `grafik/`, getrennt von `daten/`, weil für sie die Grafiklizenz gilt (CC BY-NC-SA 4.0) und nicht die Codelizenz; siehe [LIZENZEN.md](../LIZENZEN.md)
+ `grafik/palette.js`: Palette
+ `grafik/tileset.js`: Palette, Quellenangabe und Tiles je Satz (`saetze: { 64: { bier, boden, ... }, 48: { ... }, 32: { ... }, 16: { ... } }`), Einstieg für Renderer und Vorschau; erzeugt vom Werkzeug, nicht von Hand ändern
+ `grafik/tiles/<Satz>/<name>.js`: ein Tile je Datei, Dateinamen klein mit Bindestrichen (z. B. `ninkasi.js`); der Schlüssel in `grafik/tileset.js` ist der Dateiname mit Unterstrichen statt Bindestrichen, wie in `daten/zeichen.js` (`fernkaempfer-test.js` ist das Tile von `fernkaempfer_test`)
+ Quellenangabe der Tiles (Format in [Texte.md](Texte.md), Quellenangabe): `grafik/quellenangabe.js` hält von Hand `{ vorgabe, saetze }`, die Vorgabe gilt für alle Tiles, ein Eintrag unter `saetze` statt ihrer für einen ganzen Satz; ein Tile mit eigenem Feld `quellenangabe` geht beidem vor; `tileQuellenangabe` in `src/anzeige/tilebilder.js` sucht die geltende, `tilesetPruefen` verlangt für jedes Tile eine gültige; das Werkzeug zum Ableiten wird nie genannt; die Tilewerkstatt zeigt die Angabe unter dem Namen; heute gilt die Vorgabe `generiert` mit Claude, außer für die von Hand gemalten Tiles (`chd`, auch Ninkasi mit ihren Posen und die Wiese), Erde, Schaummonster und Schwanzmonster (`von` dpd), Schleimmonster und Fernkämpfer-Test (`von` mad)
+ `grafik/vorschau.html`: Vorschauseite; sie ist Code und steht unter der Codelizenz
