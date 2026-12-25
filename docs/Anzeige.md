# Battle Ninkasi - Anzeige

Stand: 2026-12-25

Zuständig für: `schrift/*`, `src/anzeige/renderer.js`, `src/anzeige/kamera.js`, `src/anzeige/oberflaeche.js`, `src/anzeige/log.js`, `src/anzeige/logzeilen.js`, `src/anzeige/ankuendigungen.js`, `src/anzeige/animation.js`, `src/anzeige/pegelanzeige.js`, `src/anzeige/minikarte.js`, `src/anzeige/bedienzeile.js`, `src/anzeige/beschreibung.js`, `src/anzeige/symbole.js`, `src/anzeige/stil.css`, `src/systeme/wahrnehmbar.js`, `src/anzeige/klangplan.js`, `src/anzeige/klangspieler.js`, `klang/*`

Mitprüfen bei Änderungen: [Bedienung.md](Bedienung.md), [Oberflaeche.md](Oberflaeche.md), [Tileset.md](Tileset.md), [Animationen.md](Animationen.md), [Klang.md](Klang.md), [Texte.md](Texte.md), [Welt.md](Welt.md), [Entwicklung.md](Entwicklung.md), [Grundlagen.md](Grundlagen.md)

## Zweck

Technik der Anzeige: Renderer und Tiles auf der Karte, Markierungen, Wahrnehmbarkeit der Meldungen, Layout und Seitenleiste, Minikarte, Bedienzeile, Kamera, Log und Klang. Das Schema der Oberfläche steht in [Oberflaeche.md](Oberflaeche.md), die Tiles selbst in [Tileset.md](Tileset.md), die Eingabe in [Bedienung.md](Bedienung.md). Die Anzeige liest den Zustand nur und hört auf Meldungen; alles hier lässt sich ändern, ohne die Logik zu berühren. Jeder Abschnitt nennt, soweit vorhanden, Daten, Schnittstellen und Regeln.

## Anzeige

Daten:

+ Tiles als Pixeldaten in `grafik/` (Sätze 64, 48, 32 und 16 px, einzelne Tiles auch in 128 px), Zeichen als Ersatz in `daten/zeichen.js` (dort auch die Farben von Gelände und Schichten); siehe [Tileset.md](Tileset.md)
+ Einstellungen `zoom` (Vorgabe 16) und `zoomstufen` (16, 32, 48, 64, 128; der Einstellungskatalog liest dieselbe Liste), siehe [Bedienung.md](Bedienung.md), Einstellungen
+ Die Levelgröße ist ein Datenwert, Levels dürfen unterschiedlich groß sein; Ziel: größer als Brogue (79x29)

Schnittstellen:

+ `Renderer` (`src/anzeige/renderer.js`): zeichnet die Karte auf ein Canvas und liest den Zustand nur; `ansicht(zoom)` passt das Canvas an seinen Container an und gibt den Ausschnitt in Feldern; Bilder aus `src/anzeige/tilebilder.js`, beim Start gebaut, Fehler im Tileset erscheinen wie Datenfehler; Zeichen und Tile einer Entität sucht er unter `aussehenVon` (Vorgabe der Typ, siehe [Architektur.md](Architektur.md), Entitäten und Komponenten), für Wesen mit Posen das Bild ihres Zugs und darüber die Schichten ihrer angelegten Rüstung (`{ posen, schichten, varianten }` aus `grafik/posen.js`, `grafik/schichten.js` und `grafik/varianten.js` im Konstruktor, siehe [Tileset.md](Tileset.md), Posen und Schichten), für Gelände die Variante des Felds (siehe [Tileset.md](Tileset.md), Varianten); was die Erinnerung festhält, steht schon als Typ darin
+ Markierungen über der Karte: Wegvorschau, Feld unter dem Zeiger, die Zielfelder angekündigter Angriffe sichtbarer Gegner (rötlich, `angekuendigteFelder` in `src/anzeige/ankuendigungen.js`, beim Zeichnen aus `laufendeAktion` berechnet, nicht gespeichert), die Vorschau des Zielmodus und das fliegende Geschoss (`src/anzeige/animation.js`, siehe [Bedienung.md](Bedienung.md), Zielmodus)
+ Bilder von Gegenständen im HTML (`src/anzeige/symbole.js`): `symbolquelle(tilebilder)` macht aus den Tiles des Satzes 32 je Name einmal eine data-URL (in `src/main.js` gebaut, für Fenster als `symbole` der Umgebung, für die Seitenleiste im Konstruktor von `Oberflaeche`); `symbolHtml(daten, bilder, gegenstand, titel?)` gibt das Bild unter `aussehenVon` oder, ohne Tile oder ohne Bilder (Node), das Zeichen aus `daten/zeichen.js` in seiner Farbe
+ Wahrnehmbarkeit (`src/systeme/wahrnehmbar.js`, reine Lesefunktionen mit Tests): `meldungWahrnehmbar`, `geraeuschGehoert`, `richtungZu` (acht Himmelsrichtungen)

Regeln:

+ Karte auf Canvas, Oberfläche und Effekte als HTML/CSS darüber; Texte der Oberfläche mit eigenen Schriftgrößen, unabhängig vom Tile-Raster
+ Bezugsgröße 1920x1080, bevorzugt im Vollbild; Vollbild erst nach einer Nutzeraktion (Browser-Regel)
+ Das Canvas hat die Auflösung des Geräts (`devicePixelRatio`), gezeichnet wird in CSS-Pixeln; bei 200 % (4K) wird so jedes Tile-Pixel doppelt; Ziel ist ganzzahlige Skalierung (1080p 1:1, 4K doppelt, dazwischen 1:1 mit Rand), offen ist ein Verhältnis wie 125 % unter Windows, bei dem ein Tile-Pixel kein ganzzahliges Vielfaches eines Bildschirmpixels ist
+ Zoom ist eine Einstellung mit frei festlegbaren Stufen; scharf bleibt Pixelart nur in ganzzahligen Vielfachen ihrer Auflösung (16 als 16, 32, 48, 64 px; 32 als 32, 64, 96 px); 128 ist eine Nahansicht: sie zeigt den Detailsatz 128, wo ein Tile dort fehlt, das der Vorlage verdoppelt (siehe [Tileset.md](Tileset.md), Detailsatz)
+ Der Renderer zeichnet ein Tile, wenn ein Satz scharf zur Zoomstufe passt (Zoom ist ganzzahliges Vielfaches, größter Satz zuerst; fehlt dort das Tile, der nächste), sonst das Zeichen
+ Das Zeichen ist die Absicherung, falls ein Tile fehlt; wann ein Tile Pflicht ist, steht in [Tileset.md](Tileset.md), Ablauf
+ Licht (nur, wo es wirkt, siehe [Welt.md](Welt.md), Licht): nach Gas und vor den Markierungen legt der Renderer eine Lichtkarte über die Karte, ein Pixel je sichtbarem Feld (mit einem Rand von einem Feld), geglättet auf Kartengröße skaliert und mit "multiply" verrechnet; Grau nach der Stufe des Felds, gleichmäßig von 0,3 (finster) bis 1 (taghell, unverändert), zur Hälfte getönt nach den Farben der Quellen, gewichtet nach ihrem Beitrag; erinnerte Felder bleiben wie sie sind (schon gedämpft); leuchtende Pixel und Flackern folgen mit der Darstellung (siehe [Systemausbau.md](Systemausbau.md), Punkt 13)
+ Gespürtes (siehe [Wesen.md](Wesen.md), Wahrnehmung): Wesen, die Ninkasi nur spürt, zeichnet der Renderer nach der Lichtkarte als neutrales Zeichen (`GESPUERT`, "?" in Flieder), ohne ihre Art, auch auf unbekannten Feldern; ebenso gespürte Gegenstände aus der Erinnerung (`GESPUERTER_GEGENSTAND`, "*" in Gold, siehe [Welt.md](Welt.md), Sicht und Erinnerung), ein Wesen deckt sie; gespürte Magie an Wesen und Gegenständen (`GESPUERTE_MAGIE`, "¤" in Türkis, `src/systeme/magiegespuer.js`, ebenso mit der Hellsicht geortete, `src/systeme/hellsicht.js`) deckt beide; telepathisch gespürte Geister (`GESPUERTER_GEIST`, "?" in Rosa, `src/systeme/telepathie.js`); eigene Tiles folgen mit der Darstellung
+ Kontrolle: an sichtbaren Wesen unter Ninkasis Kontrolle (`kontrolleUeber` in `src/systeme/untersuchen.js`) steht oben rechts im Feld die Restdauer in angefangenen Runden, über dem Licht; die Farbe folgt der Beziehung (`KONTROLLFARBEN`: verbündet blau, neutral rosa, Feind orange)
+ Das Log zeigt nur, was Ninkasi wahrnimmt: Meldungen mit ihr als Beteiligter (`wer`, `ziel`, `quelle`, `opfer`, `was`, `mit`, `auf`, `traegerin`, `vorher`), Meldungen, bei denen ein beteiligter Bezug mit `ort` oder ein Feld (`ursprung`, `aufschlag`, `bahn`, `felder`) gerade sichtbar ist, und Meldungen ganz ohne Ort (Pegel, Hinweise); `bemerkt` nur, wenn sie das bemerkende Wesen sieht
+ Hören: Lärm, der Ninkasis Feld erreicht (`gesteuerteHoert` an der Meldung `laerm`) und dessen Ursprung sie nicht sieht, schreibt das Log als vage Zeile mit grober Richtung, je nach `geraeusch` Kampflärm, Klirren oder ein Geräusch, höchstens eine Zeile je 100 Zeiteinheiten; wer dort was tut, sagt es nicht
+ Texte zu Zuständen: `log.zustand_beginnt` und `log.zustand_endet` allgemein, ein Zustand kann eigene mitbringen (`log.zustand.<name>.beginnt` bzw. `.endet`); dazu `abgewichen`, `beschworen` (ohne Urheberin `log.erschienen`) und `verschwindet`
+ Ersatzwirkungen (`ersatz_gewirkt`): eigener Text der Ersatzwirkung, sonst `log.ersatz.<haken>.<herkunft>` mit der Herkunft `gegenstand`, `zustand` oder `selbst`; an `vor_schaden` als Abwehr in der Kampfspalte, an `vor_tod` als Heilung im Geschehen

## Oberfläche

Daten:

+ Zonen als CSS-Grid (`src/anzeige/stil.css`), Maße als Variablen in `rem` (`--breite-seite`, `--hoehe-log`, `--hoehe-bedienzeile`), Farben als Variablen, getrennt vom Layout; Layout als `data-layout` an `#spiel` (Einstellung `layout`: "a", "b", "kompakt")
+ Elemente: Karte, Seitenleiste (`#seitenkopf`, `#minikarte`, `#seiteninhalt`), Log, Bedienzeile; über der Karte eine noch leere Effektschicht (`#effektschicht`, für die Metaeffekte, siehe [Oberflaeche.md](Oberflaeche.md), Klassen der Elemente), der Tooltip (`#tooltip`) und die Fenster; der Titel in `#titel`
+ Punktfarben der Minikarte (`PUNKTFARBEN`): Feind rot, Gefährte blau, neutral grau, Ninkasi weiß
+ Schriften in `schrift/` als woff2, nur der Zeichensatz latin (aus Fontsource 5.3.0), mit ihren Lizenzen (`OFL-IBM-Plex.txt`, `OFL-UnifrakturMaguntia.txt`); eingebunden über `@font-face` in `stil.css` und vier Variablen: `--schrift-oberflaeche` (IBM Plex Sans 400, kursiv 400, 600), `--schrift-zahlen` (IBM Plex Mono 400, 600; Log mit enger Laufweite, Eingabezeile, Tasten, Buchstaben, Symbole), `--schrift-lesen` (IBM Plex Serif 400, kursiv 400, 600; Titel und Quellenangabe unter dem Spruch im Titel), `--schrift-zier` (UnifrakturMaguntia; der Spielname und die Verse des Spruchs im Titel; nur der Zeichensatz latin, Zeichen der Umschrift wie š und ḫ kommen aus der Rückfallschrift), je mit Rückfallschriften für fehlende Zeichen; die Karte auf dem Canvas zeichnet Zeichen weiter in einer Monoschrift des Systems (`SCHRIFT` in `src/anzeige/renderer.js`)

Schnittstellen:

+ `Oberflaeche` (`src/anzeige/oberflaeche.js`): Seitenleiste (`kopfHtml` für Tiefe und Zug) und `tooltipHtml` (siehe [Bedienung.md](Bedienung.md), Untersuchen)
+ Pegel (`src/anzeige/pegelanzeige.js`): `promilleText`, `leistenanteil`, `TEILSTRICHE` (0, 2, 4, 8, 16, 32, 64 ‰, Ninkasis Skala)
+ `Bedienzeile` (`src/anzeige/bedienzeile.js`): links die Nummer der aktiven Leiste und die Schnellleiste (siehe [Bedienung.md](Bedienung.md), Schnellleiste), rechts die Knöpfe aus dem Aktionskatalog (`KNOEPFE`, Text `knopf`)
+ Minikarte und Übersichtskarte (`src/anzeige/minikarte.js`): `minikartenBild` (ohne DOM), `feldgroesseFuer`, `feldAmPunkt`, `zeichnen`
+ `layoutAnwenden` und `einstellungenAnwenden` in `src/main.js` setzen Layout, Größe und Farben (siehe [Bedienung.md](Bedienung.md), Einstellungen)

Regeln:

+ Das Layout folgt [Oberflaeche.md](Oberflaeche.md); die Größe der Oberfläche skaliert über die Schriftgröße, getrennt vom Zoom der Tiles
+ Variante A (Vorgabe): Karte, darunter das Log in zwei Spalten, rechts die Seitenleiste, unten die Bedienzeile; Variante B: links oben die Minikarte so breit wie die Spalte, darunter das Log (Geschehen über Kampf), Karte in der Mitte; `layoutAnwenden` setzt das Canvas der Minikarte dafür um; kompakt siehe [Bedienung.md](Bedienung.md), Einstellungen
+ Seitenleiste: Kopf mit Tiefe und Zug (eine andere Spielart als "normal" dahinter, z.B. "Testkammer", siehe [Architektur.md](Architektur.md), Spielarten), darunter die Minikarte, dann Ninkasi (LP, MP und PP als Balken, Pegel, Glimmer als Zahl, sobald er über 0 liegt (siehe [Wesen.md](Wesen.md), Glimmer), die Stufe des Dursts, sobald eine erreicht ist (siehe [Wesen.md](Wesen.md), Durst), EP immer, auch 0, ihre Kosten in Zeiteinheiten "Bewegen 120 · Angriff 50", Heimlichkeitsweite, wo Licht wirkt die Lichtstufe ihres Felds ("Licht: dämmrig"), die angelegten Stücke als Zeile von Bildern (die Hände zuerst, ohne leere Plätze, der Name beim Darüberfahren, `belegungDerPlaetze` in `src/systeme/ausruestung.js`), mit angelegter Fernwaffe ihr Vorrat ("Pistole: geladen 4/6, 12 im Gepäck", ohne Magazin nur das Gepäck, `munitionsvorrat` in `src/systeme/fernkampf.js`), laufende Aktion "Schritt 2 von 5", Zustände mit Stärke und Restdauer in Zeiteinheiten, Last), Zielen bzw. Untersuchen nur im Zielmodus, Gefährten mit LP, dann "In Sicht": die übrigen Wesen nach Abstand (Schachbrett, dann ID) mit Wachzustand (außer `jagt`), Zuständen (Restdauer nur bei denen, die Ninkasi zugefügt hat) und "wirkt etwas" bei einer laufenden Aktion (Vorbild Brogue); Startwert und Version zeigt das Spielmenü
+ Der Pegel ist nach oben offen und wird logarithmisch angezeigt, in Verdopplungsschritten gleicher Breite; eingezeichnet sind die Schwellen der Stufen des Rauschs und der Beginn des Optimums der LP-Regeneration, daneben stehen die Stufe und der genaue Wert (z.B. "angeheitert · 2,35 ‰")
+ Bedienzeile: acht Knöpfe in zwei Reihen, je mit Taste und Wort: Gepäck, Fähigkeiten, Charakter, Karte; Rasten, Erkunden, Hilfe, Menü; den Verlauf öffnet Tab oder ein Klick auf das Log; ein Klick wirkt wie die Taste, bei offenem Fenster oder im Zielmodus geht nur Menü (wie Esc); Knöpfe nehmen keinen Fokus
+ Minikarte: je Feld die Farbe des bekannten Geländes (Unbekanntes leer, gerade nicht Sichtbares gedämpft aus der Erinnerung, siehe [Welt.md](Welt.md), Sicht und Erinnerung) und Punkte für Treppen, Gegenstände in Sicht, erinnert oder gespürt (gespürte auch auf unbekannten Feldern), gespürte magische Gegenstände als eigener Punkt (`magie`, Türkis, über dem Gegenstand, auch auf unbekannten Feldern) und Wesen in Sicht (Ninkasi zuletzt); gezeichnet mit höchstens 3 px je Feld in der Seitenleiste, die Übersichtskarte (Taste m, Fenster `karte`) mit höchstens 10 px und Legende; ein Klick auf eine von beiden reist dorthin (nur über Bekanntes)
+ Hervorheben (Vorbild Brogue): Steht der Zeiger über einem Wesen der Seitenleiste (`data-wesen`), bekommt sein Feld auf der Karte und auf der Minikarte einen Rahmen; das Wesen unter dem Zeiger auf der Karte oder unter dem Cursor beim Untersuchen ist in der Seitenleiste hervorgehoben
+ Fenster über der Karte (Inventar, Fähigkeiten, Charakter und Skills, Verlauf, Spielmenü, Hilfe, später Handel und Brauen) siehe [Bedienung.md](Bedienung.md), Fenster

## Kamera

Daten:

+ Kamera (`src/anzeige/kamera.js`): `{ x, y, gesetzt }`, die linke obere Ecke des Ausschnitts in Feldern; reiner Anzeige-Zustand

Schnittstellen:

+ `neueKamera`, `folgen(kamera, ziel, ansicht, ebene)`

Regeln:

+ Eine Kamera ist immer eingebaut: ist der Ausschnitt größer als das Level, ist das ganze Level sichtbar und steht mittig, sonst scrollt die Karte; Zoomstufen sind nur Kameraeinstellungen
+ Folgen mit Randabstand: die Kamera bewegt sich erst, wenn Ninkasi näher als ein Viertel des Ausschnitts an den Rand kommt; am Levelrand bleibt sie stehen, jenseits des Levels ist nichts zu sehen
+ Feldweises Springen; weiches Scrollen später als reine Anzeige (siehe [Animationen.md](Animationen.md))
+ Vorgesehen, noch nicht umgesetzt: Umschauen (Karte frei verschieben per Maus oder Taste, ein Anzeige-Zustand), weitere austauschbare, einstellbare Verhaltensweisen (Zentrieren, Springen) und Markierungen am Kartenrand für Gegner außerhalb des Ausschnitts

## Log

Daten:

+ Spalten (`SPALTEN` in `src/anzeige/log.js`): `geschehen` (Erzählung, Bemerktes, Gehörtes, Hinweise) und `kampf` (Treffer, Abwehr, Tod anderer, gewirkte Fähigkeiten, angekündigte Angriffe)
+ Zeile (`zeilenAusMeldung` in `src/anzeige/logzeilen.js`, ohne DOM, mit Tests): `{ spalte, art, text, seite?, ton?, magisch?, zahlen? }`; die Art (`ARTEN`) gibt Symbol und Filter (Gefahr ⚠, Angriff ⚔, Krit ✦, abgewehrt ○, Widerstand ◆, Tod ☠, Heilung, Pegel, Fund, Lernen, Geschehen, Hinweis)
+ `bedingungHinweisText(spiel, texte, { zielgebiet, fehlt })` (`src/anzeige/logzeilen.js`): der Text zur Meldung `bedingung_verfehlt`, auch in der Vorschau des Braufensters (siehe [Sude.md](Sude.md), Zielgebiete)
+ Zahlenspalten im Kampf (`ZAHLENSPALTEN`): `chance`, `menge`, `krit`, `abzug`, Kopfzeile kurz "%", "DMG", "×", "–"
+ Im Speicherstand die letzten 200 Zeilen (siehe [Architektur.md](Architektur.md), Speichern); im Log höchstens 500 Zeilen

Schnittstellen:

+ `Log` (`src/anzeige/log.js`): `melden` als Hörer der Meldungen (`hoererAnmelden` in `src/main.js`), `zeile` für Hinweise der Oberfläche, `zeilenEinsetzen` beim Fortsetzen; `logzeileHtml`, `logkopfHtml`
+ `seiteVon` (`src/anzeige/logzeilen.js`)

Regeln:

+ In Variante B stehen die Spalten übereinander; je Spalte stehen die neuesten Zeilen unten, wie viele sichtbar sind, entscheidet das Layout
+ Farbe nie allein: jede Art hat ein Symbol
+ Jede Zeile in festen Spalten: Zugmarke (Zugzähler `zuege` Ninkasis, ein Strich trennt ihre Züge), Symbol, Text, im Kampf dazu je eine schmale Spalte für Chance, Schaden, Krit und Abzug (der Tooltip nennt die Bedeutung; leere Zellen bleiben stehen); Abzug fasst Rüstung, Widerstand und Bierbauch zusammen, der Tooltip nennt die Aufteilung; gleiche Zeilen hintereinander werden zu "x3" zusammengefasst, ältere werden in vier Stufen blasser
+ Kampf nach Seite und Ton: die Farbfamilie folgt, wer handelt (Ninkasi Grün, Verbündete Blau, Gegner Rot, Neutrale Grau), der Ton dem Ausgang (Treffer, Krit hell und fett, abgewehrt gedämpft); bei Gegnern Gelb für angekündigte Angriffe und Lila für Psi und Magie; ein Tod in der Farbe der Seite, die ihn verursacht hat (ohne Quelle der Seite, der er nützt); Farben als Variablen in `stil.css`, die Palette für Farbenblinde ersetzt Grün und Rot
+ Zahlen im Kampf: Trefferchance (die Logik meldet `trefferchance` an `schaden` und `verfehlt`, in Prozent vor dem Blocken; ohne Trefferwurf `null`), Schaden, Krit-Faktor (`kritfaktor` an `schaden`, sonst `null`), Abzug der Rüstung, Widerstand, vom Schild abgefangen (`aufPuffer`, siehe [Wirkungen.md](Wirkungen.md), Zustände; der Rest eines Schilds steht am Zustand in der Seitenleiste), vom Bierbauch abgefangen (`aufPegel`, siehe [Wesen.md](Wesen.md), Kampfwerte und Stoffwechsel)
+ Der Verlauf (Tab) zeigt das ganze Log als Fenster mit Filter nach Spalte oder Art (siehe [Bedienung.md](Bedienung.md), Fenster)

## Beschreibung

Steckbriefe der Inhalte als Daten (`src/anzeige/beschreibung.js`), ohne DOM und ohne Texte der Sprache; erster Nutzer ist das Kompendium (siehe [Entwicklung.md](Entwicklung.md), Kompendium), später Bestiarium, Lore, Bierrezepte und Bierwissen im Spiel (Ideen in [Ausblick.md](Ausblick.md), Bestiarium, Glossar, Rezeptbuch), damit Werkzeug und Spiel dasselbe zeigen. Der Unterschied zum Untersuchen: ein Steckbrief beschreibt den Eintrag in den Daten, das Untersuchen ein Wesen im laufenden Spiel (siehe [Bedienung.md](Bedienung.md), Untersuchen).

Schnittstellen:

+ `ARTEN`: Art der Inhalte zu `{ eintraege(daten), zeichen? }`, also wo die Einträge liegen und unter welchem Bereich von `daten/zeichen.js` ihr Bild steht; eine neue Datenart bekommt hier eine Zeile
+ `eintragsnamen(daten, art)`, `steckbrief(daten, art, name)`: `{ art, name, text, abstrakt, zeichen, merkmale }` aus vorbereiteten Daten (Vorlagen aufgelöst), `null` für einen unbekannten Namen; `text` ist der Textschlüssel des Namens, die Anzeige setzt ihn mit `nomenForm` ein
+ Merkmale: `{ feld: wert }` mit Zahl, Text, Wahrheitswert oder Liste von Texten; Wesen (Fraktion, Werte, EP, Angriffe, Fähigkeiten, Kampfwerte, Widerstände, Immunität, Sicht, Bewegung, Verhalten, Ausstattung, Tags, Vorkommen), Gegenstände (Gewicht, Platz, Angriffe, Modifikatoren, Trinken, Wurf, Zweck, Stapel, Ladungen, Haltbarkeit, wird zu, Verderben, Tags) und Effekte (Schritte) eigens, alle übrigen Arten mit allen Feldern, Verschachteltes als kurzes JSON; leere Merkmale fehlen
+ Kurzformen: `angriffKurz` ("biss 70 % → biss_klein", Kosten nur abweichend von 100), `modifikatorKurz` ("ruestung +2", "regeneration.lp +20 %", Bedingungen in Klammern), `schrittKurz` ("schaden art=saeure wuerfel=1W4"), `vorkommenVon(daten, typ)` (Populationen mit Tiefe wie "keller 1–3", Arenen als "arena name")

## Klang

Reine Anzeige wie das Log: Klänge hängen an Meldungen, die Ninkasi wahrnimmt (`meldungWahrnehmbar`), und berühren weder Zustand noch Spiel-Zufall; das Spieldesign steht in [Klang.md](Klang.md).

Daten:

+ Katalog `klang/klaenge.js`: `klaenge` je Name mit `dateien` (Ogg-Dateien in `klang/` als Varianten, Namen klein mit Bindestrichen), `kanal` (`KANAELE`, bisher nur `effekte`), `lautstaerke` (Prozent, 0 bis 200), `vorrang` (0 bis 100), `einsatz` (Millisekunden, die der Klang den Takt mindestens aufhält) und `quellenangabe` (siehe [Texte.md](Texte.md), Quellenangabe); `zuordnung` als Liste `{ bei, klang }`, `bei` ein Muster über die Felder der Meldung, Punkte führen in Bezüge (`"was.typ"`), es gewinnt das passende Muster mit den meisten Feldern
+ Dateien: Mono, 48 kHz, Ogg Vorbis, Lautheit angeglichen; aus einer Rohaufnahme in `privat/klang/` (siehe [Entwicklung.md](Entwicklung.md), Privates Material) mit `ffmpeg -i privat/klang/<name>.wav -ac 1 -ar 48000 -af "loudnorm=I=-16:TP=-1.5:LRA=11" -c:a libvorbis -q:a 4 klang/<name>.ogg`; vorher in der Rohaufnahme schneiden, der Anschlag gleich am Anfang
+ Einstellungen (Reiter Klang): `klang` (an oder aus), `lautstaerkeGesamt` und je Kanal `lautstaerkeEffekte` in Prozent

Schnittstellen:

+ Abspielplan `src/anzeige/klangplan.js`, ohne DOM und Audio: `neuerKlangplan()` gibt `{ taktBis, stimmen, naechsteId }`; `klangEinplanen(plan, katalog, meldung, jetzt, zufallszahl)` gibt einen Auftrag `{ stimmeId, datei, start, kanal, lautstaerke, ausblenden }` oder `null`; `stimmeBeendet`, `klangFinden`, `klangdateien`, `klangkatalogFehler`
+ Abspieler `src/anzeige/klangspieler.js` (Klasse `Klangspieler`) über die Web Audio API: `wecken` (legt den AudioContext an bzw. setzt ihn fort), `bereit`, `jetzt` (Millisekunden auf seiner Uhr), `lautstaerkenSetzen`, `vorladen`, `abspielen(auftrag)`, `ausblenden`, `alleStoppen`; je Kanal ein Regler, darüber der Gesamtregler; meldet jede verklungene oder entfallene Stimme zurück an den Plan
+ `src/main.js` meldet den Hörer `klangGemeldet` an jedem Spiel an und weckt den Abspieler bei jeder Taste und jedem Klick, weil der Browser Ton erst nach einer Handlung erlaubt

Regeln:

+ Takt: ein Klang startet frühestens, wenn der Einsatz des vorigen vorbei ist, und klingt danach frei aus; was mehr als `HOECHSTER_VERZUG` (1500 ms) hinter jetzt einsetzen würde, entfällt, das dünnt Reise, Rasten und dichte Kaskaden aus, ohne sie zu bremsen; den Takt der Animationen übernimmt später das Gerüst für Effekte (siehe [Animationen.md](Animationen.md))
+ Zusammenfassen: derselbe Klang zur selben Spielzeit erklingt nur einmal
+ Übergänge: eine neue Stimme blendet ab ihrem Start den Nachhall desselben Urhebers (erster Bezug aus `wer`, `quelle`, `was`) und desselben Klangs in 80 ms aus
+ Stimmen: höchstens `HOECHSTE_STIMMEN` (8); sonst weicht die mit dem kleinsten Vorrang, und eine neue mit noch kleinerem Vorrang entfällt
+ Varianten wählt der kosmetische Zufall (`Math.random`); eine Datei, die bis 250 ms nach dem geplanten Start nicht geladen ist, entfällt

## Tests

+ `tests/oberflaeche.test.js` (Seite, Logzeilen, Log, Anzeige von Menü, Seitenleiste und Bedienzeile, Minikarte), `tests/pegelanzeige.test.js`, `tests/untersuchen.test.js` (Wahrnehmbarkeit der Meldungen), `tests/tilebilder.test.js`, `tests/tiles-ableiten.test.js` `tests/posen.test.js` und `tests/varianten.test.js` (siehe [Tileset.md](Tileset.md)), `tests/kompendium.test.js` (Steckbriefe und Lücken), `tests/klangplan.test.js` (Katalog gegen die Meldungen der Logik und die Dateien, Muster, Takt, Ausdünnen, Übergänge, Stimmen); den Abspieler prüft nur das Ohr im Browser

## Verweise

+ Schema der Oberfläche: [Oberflaeche.md](Oberflaeche.md); Effektschicht, Kampfanimation und weiches Scrollen: [Animationen.md](Animationen.md); Klang: [Klang.md](Klang.md)
+ Offene Reste in [Systemausbau.md](Systemausbau.md), Punkt 12 (Oberfläche), Punkt 13 (Darstellung) und Punkt 24 (Klang)

Pflege: Dieses Dokument folgt [Dokumentation.md](Dokumentation.md), Pflichten bei jeder Änderung.
