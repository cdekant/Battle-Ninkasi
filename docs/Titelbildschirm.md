# Battle Ninkasi - Titelbildschirm

Stand: 2026-12-16

Zuständig für: `src/eingabe/titel.js`, `src/eingabe/arenawahl.js`, `src/eingabe/chronik.js`, `src/eingabe/mitwirkende.js`, `src/anzeige/titel.js`, `src/anzeige/titelbilder.js`, `src/anzeige/titeleffekte.js`, `src/anzeige/mitwirkende.js`, `grafik/titel/*`

Mitprüfen bei Änderungen: [Oberflaeche.md](Oberflaeche.md), [Bedienung.md](Bedienung.md), [Architektur.md](Architektur.md)

Titelbildschirm, Fenster nach dem Lauf und die Ideen, die daran hängen. Der Rahmen (Bildschirme, Fenster, Tasten) steht in [Oberflaeche.md](Oberflaeche.md), das Speichern unter Speichern in [Architektur.md](Architektur.md).

## Vorbilder

Was ein Titel in anderen Spielen leistet (aus Kenntnis der Spiele, nicht im Einzelnen nachgeprüft):

+ Weiche: Fortsetzen, Neues Spiel, Einstellungen, Extras, Beenden; gute Titel wählen Fortsetzen vor, wenn ein Spielstand da ist (Elden Ring, Skyrim, Baldur's Gate 3)
+ Stimmung: Bild, Logo, Musik (Brogue mit Flammenschrift, Hollow Knight, Darkest Dungeon mit Erzähler)
+ Technik: Ladezeit überbrücken, Controller und Konto bestimmen (Konsolen), Sprache und Helligkeit beim ersten Start; im Browser die erste Geste für Ton und Vollbild
+ Fortschritt: Spielstände mit Vorschau (Hollow Knight, Darkest Dungeon); Titel, die sich mit dem Spiel ändern (Undertale, Menüstile in Hollow Knight, der Berg in Celeste)
+ Meta: Bestenliste und Ruhmeshalle (DCSS, Brogue, Caves of Qud), Statistik und Kompendium (Slay the Spire, Spelunky)
+ Spielarten: Tagesherausforderung (Slay the Spire, Spelunky, Caves of Qud), fester Startwert (DCSS, Brogue), Tutorial und Sprint (DCSS), Stufen nach dem Sieg (Ascension), eigene Regeln (Custom Mode), Classic, Roleplay und Wander (Caves of Qud)
+ Aufzeichnungen ansehen (Brogue, möglich durch Determinismus)
+ Vorführmodus nach Leerlauf (Spielhalle, Intro-Filme)
+ Kleine Abwechslung: wechselnder Spruch (Minecraft, Terraria)
+ Roguelites zeigen den Titel selten: der Tod führt direkt in den nächsten Lauf oder den Hub
+ Fehler, die man vermeidet: Vorspann ohne Überspringen, "Drücke eine Taste" ohne Grund, verstecktes Fortsetzen, Einstellungen erst im Spiel, Neues Spiel überschreibt ohne Rückfrage

## Entscheidungen

+ Kein "Drücke eine Taste": die Seite öffnet direkt das Hauptmenü mit Titelbild; der erste Klick oder Tastendruck im Menü ist die Geste, die der Browser später für Ton verlangt
+ Weiche mit Vorwahl: Fortsetzen ist vorgewählt, wenn ein Lauf gespeichert ist, sonst Neues Spiel; Pfeile, Enter und Klick genügen, die Seite kommt ohne Bedienhinweis und ohne sichtbare Buchstaben aus
+ Drei Spalten: links das Menü, in der Mitte das Bild, rechts Vorschau des Laufs, später Ruhmeshalle und Statistik
+ Titelbild quadratisch `grafik/titel/cover-ninkasi-bierschlaechterin-03.jpg` (2000x2000, ohne eingemalte Schrift, CC0), gemalt ohne Dampf und Blitze, die als Animation darüberliegen; einziges Titelbild, bis freischaltbare hinzukommen
+ Der Ausschnitt folgt der Fenstergröße: so viel vom Bild wie möglich, beschnitten nur, was über die Höhe des Fensters und die freie Mitte zwischen den Spalten hinausgeht; ein Schutzbereich je Bild hält Ninkasi vom Weizen bis zu den Stiefeln im Blick und in der freien Mitte
+ "Battle Ninkasi – Die Rückkehr der Bierschlächterin" steht in der linken Spalte
+ Drei Speicherplätze für nebeneinander laufende Läufe
+ Freischaltbare Titelbilder als Fortschritt über die Läufe (siehe [Grundlagen.md](Grundlagen.md), Spiel): Ninkasi im Kampf mit einem Wesen, sichtbar erst, wenn es einmal besiegt oder, bei freundlichen Wesen, getroffen wurde; ebenso ein Bild für einen besiegten Boss, ein erlebtes Ereignis und einen erreichten Erfolg
+ Freischalten können nur Läufe mit Permadeath und der weichen Spielart, nicht Testkammer, Arena oder andere Spielarten zum Prüfen oder Erleichtern; ein Erfolg aus einer der beiden zählt, die Chronik hält aber fest, in welcher Spielart er erreicht wurde
+ Ein neu freigeschaltetes Bild erscheint beim nächsten Start einmal fest, danach nimmt es an der Wahl teil; das Fenster nach dem Lauf meldet es
+ Bewegte Effekte bekommt ein Titelbild nur, wenn es sich lohnt; ein Bild ohne Effekte ist vollständig
+ Keine alten Versionen vorhalten, um Aufzeichnungen abzuspielen
+ Fortsetzen zeigt eine Vorschau aus dem gespeicherten Lauf
+ Ein wechselnder Spruch aus allen Korpustexten, ohne gepflegte Liste der Sprüche; darunter der Titel des Korpustexts und seine Quellenangabe: wonach er gedichtet ist, wo man nachlesen kann und dass KI beteiligt war
+ Das Titelbild nennt seine Entstehung offen als Bildunterschrift: "Titelbild mit KI erstellt" und welche KI was beigetragen hat
+ Einstellungen und Hilfe sind schon im Titel erreichbar (vorhandene Fenster)
+ Mitwirkende im Titel: wer das Spiel macht, welche Rollen dabei auf wen fallen, welche Spiele Vorbild waren und wer an welchem Inhalt beteiligt war, gesammelt aus denselben Quellenangaben, die Spruch und Bildunterschrift zeigen; dazu das Literaturverzeichnis und die Bibliotheken; so ist offen, was von wem stammt und wo KI beteiligt war
+ Das Impressum im Spiel nennt Namen und Repo, keine Anschrift: Abspänne nennen keine, und im öffentlichen Repo bliebe sie in der Historie; wird das Spiel verkauft, gehört die Anschrift auf die Verkaufsseite
+ Neues Spiel fragt nach, wenn noch ein Lauf gespeichert ist
+ Nach dem Lauf (Tod oder Sieg) ein eigener Bildschirm: neuer Lauf, zum Titel, Aufzeichnung sichern, gleich abspielen, Laufbericht, Ruhmeshalle
+ Bestenliste der eigenen Läufe ja, als Ruhmeshalle
+ Vorspann heißt Intro-Film mit Lore und Vorgeschichte, überspringbar und ganz abschaltbar (Idee in [Oberflaeche.md](Oberflaeche.md), Bildschirme)

## Aufbau

+ Das Bild füllt die Höhe des Fensters und die freie Mitte; ist es schmaler als das Fenster, läuft es unter den Spalten weich ins Dunkle aus; die Spalten links und rechts sind keine Kästen, sondern ein weicher Verlauf ins Dunkle über dem Bildrand, so dass man sie nur an der Anordnung der Elemente erkennt; die Mitte bleibt frei
+ Links: Spielname mit Untertitel, darunter das Menü senkrecht
+ Rechts: Vorschau des gewählten Laufs, der Spruch aus dem Korpus; später Ruhmeshalle und Statistik
+ Bei schmalen Fenstern rückt alles über das Bild, der Verlauf wird dichter
+ Das Bild trägt keine eigene Schrift, der Spielname steht nur links
+ Stil: das gemalte Bild bleibt Titelbild; Herunterskalieren macht keine Pixelart (bei 320x180 wird der Untertitel unlesbar, mit 32 Farben verlieren die Schleime ihr Grün); echte Pixelart müsste eigens gezeichnet werden und passt eher zum Intro-Film oder als freischaltbares Titelbild
+ Lebendigkeit durch Animation über dem Bild: gemalte Dampfschwaden steigen von den Kesseln auf und liegen hinter den Figuren, vorn steigen sie aus den Pfützen, ab und zu zischt ein Dampfstoß aus einem Ventil, Nebelbänder treiben am Boden; Ninkasi steht im Mittelpunkt der Blitze, die von den Anlagen auf Kolben, Krug und Diadem überspringen und manchmal weiter auf einen Gegner, umgeben von einer pulsierenden Aura entlang ihrer Silhouette; nach jedem Einschlag zerplatzen kleine Feuerwerke auf ihrem Umriss; die Augen der Schleime leuchten gelb, die des Lebensmittelkontrolleurs rot, jedes Wesen schwillt im eigenen Takt an und ab
+ Rücksicht auf Lichtempfindliche: nur die dünnen Blitze flackern, Aura und Lichthöfe schwellen weich, kein Aufblitzen des ganzen Bildes, höchstens etwa ein Einschlag alle zwei Sekunden; Bewegung reduzieren (Einstellung oder System) lässt nur die ruhende Aura
+ Mehrere Titelbilder: je Start eines aus den freigeschalteten (ein neues zuerst, siehe Entscheidungen), keine Bildfolge während des Menüs

Menü der ersten Version: Fortsetzen, Neues Spiel, Läufe (ab zwei belegten Plätzen), Einstellungen, Hilfe, Mitwirkende, Beenden; keine ausgegrauten Platzhalter für Kommendes.

## Speicherplätze

+ Drei Plätze, ein Schlüssel je Platz (`battle-ninkasi.lauf.1` bis `.3`); Fortsetzen nimmt den zuletzt gespielten, Läufe zeigt alle, Neues Spiel wählt einen freien Platz oder fragt, welcher Lauf weichen soll
+ Größe: der Browserspeicher reicht für mehrere lange Läufe (Messwerte in [Entwicklung.md](Entwicklung.md), Messwerte)
+ Plätze sind nebeneinander laufende Läufe, keine Sicherungen desselben Laufs (Permadeath bleibt)
+ Gespeichert wird laufend; Speichern heißt Unterbrechen, also später an derselben Stelle weiterspielen, nie zu einem früheren Stand zurückkehren; der Stand eines Platzes verschwindet mit dem Ende des Laufs; in der weichen Spielart kommt der Stand aus dem Hub hinzu, der den Tod übersteht (siehe [Spielverlauf.md](Spielverlauf.md), Hub)

## Ideen für später

Festgehalten, nicht eingeplant:

+ Ruhmeshalle mit Laufbericht (Morgue, als Todesbericht in [Ausblick.md](Ausblick.md)), Statistik des letzten Laufs und Gesamtstatistik, alles aus der Chronik
+ Weitere Zähler der Chronik, z.B. jemals entdeckte Bierrezepte oder besiegte Abstinenzler; ein neuer Zähler ist eine Zeile in `ZAEHLREGELN`
+ Abspieler für Aufzeichnungen, aus dem Titel und direkt nach dem Lauf; braucht nur die vollständigen Befehle im Spielstand und den aufbewahrten letzten Lauf, beides gibt es
+ Lauf mit festem Startwert (gibt es schon als `?seed=`, fehlt nur das Eingabefeld) und Bier des Tages (Startwert aus dem Datum)
+ Bestiarium, Glossar, Rezeptbuch und Bücher (siehe [Ausblick.md](Ausblick.md), Bestiarium, Glossar, Rezeptbuch)
+ Menüstile durch Erfolge
+ Galerie der Titelbilder im Titel: die freigeschalteten zum Ansehen und Festlegen, die übrigen als Umriss mit dem Hinweis, wofür es sie gibt
+ Vorführmodus: nach einiger Zeit ohne Eingabe spielt eine eigene, sinnvolle Spielweise (erkunden, kämpfen, trinken, zur Treppe reisen, aus den Abläufen) hinter dem Titel einen echten Lauf; jede Taste kehrt zurück; der Bot ist ein Zufallsprüfer und taugt dafür nicht, die Spielweise kann auf den Taktiken aufbauen, die Browser und Werkzeuge schon teilen (`src/ki/taktik.js`, siehe [Wesen.md](Wesen.md), KI); der Hintergrund des Titels ist schon ein eigenes Element
+ Sprachknopf, die aktive Sprache ist markiert
+ Spielarten: Tutorial, Sprint, Stufen nach dem Sieg, eigene Regeln (z.B. Häufigkeit der Monster)
+ Friedlicher Modus (keine Feinde oder keine Angriffe); der allmächtige Modus (zum Erkunden und Prüfen) ist als Testkammer umgesetzt
+ Intro-Film mit Menüeintrag "Vorgeschichte" und Einstellung (nur beim ersten Start oder nie), jederzeit nachrüstbar

## Was schon jetzt zu beachten ist

Damit die Ideen später ohne Umbau dazukommen:

+ Spielarten und eigene Regeln laufen über die Startoptionen des Spielstands (`optionen`), die die Logik bei `neuesSpiel` bekommt; so bleiben sie Teil der Aufzeichnung und wiederholbar
+ Ruhmeshalle und Statistik lesen die Chronik: getrennt vom Lauf, Ergebnisse statt Aufzeichnungen, so übersteht sie neue Versionen
+ Aufzeichnungen lassen sich nur mit derselben Version und derselben Prüfsumme der Daten abspielen, weil Code und Daten den Lauf bestimmen (siehe [Architektur.md](Architektur.md), Zufall und Wiederholbarkeit); die Ruhmeshalle merkt sich die Version; alte Versionen werden nicht vorgehalten, wer eine alte Aufzeichnung sehen will, holt den Git-Tag der Version
+ Freischaltbare Titelbilder, Erfolge und das Bestiarium lesen dieselben Zähler der Chronik (`gesehen.<typ>`, `besiegt.<typ>`, für Bosse ebenso); eine Freischaltung ist eine Bedingung `{ zaehler, mindestens }`; ein Ereignis wird ein eigener Zähler (eine Zeile in `ZAEHLREGELN`), ein erreichter Erfolg schreibt einen Zähler `erfolg.<name>`, so bleibt es bei der einen Art der Bedingung
+ Das Datum für das Bier des Tages wird außerhalb der Logik in einen Startwert verwandelt
+ Läufe anderer Spielarten werden getrennt gewertet (siehe [Architektur.md](Architektur.md), Spielarten); auch die weiche Spielart ist eine Spielart (siehe [Spielverlauf.md](Spielverlauf.md), Hub), sie zählt aber wie das Spiel mit Permadeath

## Titel und Plätze

+ Titel als unterste Fensterart `titel` (`src/eingabe/titel.js`, Anzeige `src/anzeige/titel.js`) in der eigenen Ebene `#titel`; Esc und ein Klick daneben schließen ihn nicht; Fenster darüber stehen mittig im ganzen Fenster
+ Menü: Fortsetzen (zuletzt gespielter Lauf, nur mit spielbarem Platz), Neues Spiel, Testkammer, Arena, Läufe (ab zwei belegten Plätzen), Einstellungen, Hilfe, Mitwirkende, Beenden; Pfeile, j/k, Enter, Klick; die Buchstaben stehen nicht davor, wirken aber weiter, weil der Klick über sie läuft ("Klick ist Taste"); unten links nur die Version, ohne Bedienhinweis
+ Rechte Spalte: die drei Plätze ("Platz 1: Tiefe 2, Zug 340, 21.11.2026", frei, veraltet), ein Klick setzt fort oder beginnt auf einem freien Platz; darunter der Spruch
+ Neues Spiel nimmt den ersten leeren Platz, sonst einen veralteten; sind alle spielbar belegt, öffnet sich `laeufe` zum Ersetzen mit Nachfrage; `laeufe` setzt fort, beginnt auf freien Plätzen neu, fragt bei veralteten nach und löscht mit Entf nach Nachfrage
+ Spielmenü mit Zum Titel; nach dem Tod öffnet sich `ende` (Neuer Lauf auf demselben Platz, Zum Titel, Verlauf)
+ Titelbilder in `src/anzeige/titelbilder.js` (Datei, Schutzbereich, Freischaltung, Quellenangabe, wahlweise Effekte), geladen aus `grafik/titel/`; je Start eines aus den freigeschalteten; ein Test prüft die Dateien
+ Quellenangabe je Titelbild als Pflicht (siehe [Texte.md](Texte.md), Quellenangabe), sie gilt für das Bild samt Masken und Sprites; das jetzige Bild: `generiert` mit ChatGPT (Motiv), Grok (Dampf, Masken, Format) und Claude (Animation); die Bildunterschrift steht leise unten in der freien Mitte, in schmalen Fenstern unter den Spalten
+ Effekte gehören zu genau einem Titelbild: weitere Bilder bekommen eigene Effekte, Masken und Sprites (benannt nach ihrem Bild) oder keine; das Modul liefert nur die Arten (Dampf, Stoß, Nebel, Blitze, Aura, Feuerwerk, Augen)
+ Effekte eines Titelbilds (`src/anzeige/titeleffekte.js`) als Daten: Masken als Schwarzweiß-PNG in Bildgröße neben dem Bild (`-maske-frau`, `-maske-gegner`, `-maske-anlagen`; weiß ist die Figur), Sprites des Dampfs (`-dampf-schwade-*`, `-dampf-stoss-*`, `-dampf-nebel-*`: weiß auf Schwarz, die Helligkeit wird Deckkraft, eingefärbt im Code), Quellen des Dampfs (hinten oder vorn), Ventile der Dampfstöße mit Richtung, Band des Bodennebels, Quellen, Ziele und Überschläge der Blitze, Augen je Wesen (Farbe, Größe, Punkte), alle Punkte in Prozent des Bildes; ein Test prüft Masken und Punkte
+ Ausschnitt (`ausschnittWaehlen` in `src/anzeige/titeleffekte.js`): Maßstab so, dass das Bild die Höhe des Fensters und die freie Mitte zwischen den Spalten füllt; je Achse steht ein Bild, das hineinpasst, mittig in der freien Mitte, sonst rückt der Schutzbereich in die Mitte, nur so weit, dass keine Lücke entsteht, und ist er höher als das Fenster, bleibt sein oberer Rand sichtbar; Lage und Größe stehen als Stil am Bild, neu bei jeder Größenänderung und jedem Neuzeichnen des Titels (mit der einmal bekannten Bildgröße, damit ein frisch gebautes Bild nicht kurz verrutscht)
+ Ein eigenes Canvas über dem Bild, das nach jedem Neuzeichnen des Titels wieder eingehängt wird; gezeichnet in Bildpixeln mit derselben Abbildung wie das Bild; Ebenen von hinten nach vorn: Widerschein auf den Anlagen, Dampf hinten (von den Masken im Vordergrund ausgestanzt), Aura, Augen, Lichthöfe, Blitze, Feuerwerk, Dampf vorn, Bodennebel; eine Schwade steht mit dem Fuß an ihrer Quelle, steigt, wächst, dreht sich leicht und verblasst, ein Nebelband treibt seitwärts, ein Stoß wird von der Düse aus aufgedeckt; der Dampf läuft beim Laden acht Sekunden vor; das Canvas blendet an denselben Rändern aus wie das Bild
+ Blitze durch fortgesetztes Halbieren mit seitlichem Versatz, Äste an den Knicken (kürzer, schwächer, eine Stufe weniger, bis Tiefe 2); drei Lagen (weicher Schein, Strang, weißer Kern), additiv überblendet; ein Einschlag mit einem Nachschlag auf demselben Pfad, dann eine Pause von 1,8 bis 5,2 s; danach kriechen zwölf Feuerwerke vom Einschlag aus über den Umriss, jedes leuchtet kurz auf und zerplatzt in Funken, die geradeaus nach außen fliegen und in einer Drittelsekunde verglühen
+ Kosmetischer Zufall aus `Math.random()` von `src/main.js`, ohne Bezug zum Spielzustand; die Schleife hält an, wenn der Titel geschlossen oder der Tab verborgen ist; die Farben der Effekte sind eigene Werte im Modul, nicht aus der Pixel-Palette
+ Spruch aus dem Korpus der gewählten Sprache: `sprache/<sprache>/korpus/index.js` listet die Korpusdateien (ein Test vergleicht je Sprache mit dem Ordner), `src/anzeige/korpus.js` zerlegt sie (Kopf, Strophen, Verse ohne Sprecher und Anführungszeichen) in Sätze von höchstens drei Versen; längere gehen als Ausschnitt ihrer ersten zwei Verse ein, Sätze mit Lücken ("...") fallen weg; unter dem Spruch steht der Titel des Korpustexts, darunter leiser seine Quellenangabe aus dem Kopf (siehe [Texte.md](Texte.md), Quellenangabe); `src/main.js` lädt dafür `sprache/literatur.json`, fehlt es, entfällt nur das "vgl."
+ Chronik, letzter Lauf und Spielart wie unter "Was schon jetzt zu beachten ist", Einzelheiten unter Speichern in [Architektur.md](Architektur.md)
+ Vollbild ist ein Knopf, keine Einstellung; `?seed=` gilt nur mit einem leeren Platz
+ Die Gestaltung (Breite der Spalten, Verlauf, Schriftgrößen) steht in CSS-Variablen und wird nach der Prüfung im Browser nachgestellt

## Mitwirkende

+ Menü: nach Hilfe der Eintrag Mitwirkende; er öffnet die Fensterart `mitwirkende` (`src/eingabe/mitwirkende.js`), nur zum Lesen, Esc schließt; den Inhalt baut `src/anzeige/mitwirkende.js`, gesammelt von `mitwirkendeSammeln` ohne DOM
+ Abschnitte in fester Folge, je Zeile was und leise dahinter die Quellenangabe (siehe [Texte.md](Texte.md), Quellenangabe); ein Abschnitt ohne Daten fällt weg:
  + Impressum: Name mit Link zum Repo (`IMPRESSUM`)
  + Spiel: die Rollen am Spiel selbst (`ROLLEN`), je mit Quellenangabe: Idee und Spieldesign `chd`, Ausarbeitung von Design und Regeln `chd` mit Claude (Ausarbeitung), Code `generiert` mit Claude
  + Vorbilder: die Spiele, von denen Ideen kommen, nur die Titel (`VORBILDER`)
  + Titelbilder: alle, auch nicht freigeschaltete, nur als "Titelbild 1" usw., damit kein Motiv verraten wird
  + Tiles: nach gleicher Quellenangabe gruppiert, mit den Namen aus den Texten von Gelände, Wesen, Gegenständen und Fallen gleichen Schlüssels; die Bilder einer Pose stehen einmal unter ihrem Aussehen (siehe [Tileset.md](Tileset.md), Posen); weicht die Angabe eines Tiles zwischen den Sätzen ab, steht es je Satz mit Größe da (siehe [Tileset.md](Tileset.md), Ablage und Lizenz)
  + Klänge: je Klang aus `klang/klaenge.js` mit seiner Quellenangabe und dem Namen aus den Texten wie bei den Tiles, darin wer ihn mit welchem Instrument gespielt hat (siehe [Anzeige.md](Anzeige.md), Klang)
  + Texte: jeder Korpustext der gewählten Sprache mit Titel und Quellenangabe aus dem Kopf
  + Literatur: das ganze Verzeichnis `sprache/literatur.json` als volle Angabe (`literaturangabe`), alphabetisch
  + Bibliotheken und Lizenzen: die Bibliotheken in `lib/` mit Urheber und Lizenz (`BIBLIOTHEKEN`), dazu der Verweis auf `LIZENZEN.md`
+ `src/main.js` gibt dem Fenster Tileset, Korpustexte und Literatur mit; Korpus und Literatur kommen nach, fehlen sie, entfallen nur ihre Abschnitte

## Testkammer

+ Menü: nach Neues Spiel der Eintrag Testkammer, ein neuer Lauf der Spielart "allmaechtig" (siehe [Architektur.md](Architektur.md), Spielarten) ohne Charaktererstellung, mit den Eigenschaften aus den Daten; er nimmt einen Platz wie Neues Spiel, sind alle belegt, öffnet sich `laeufe` zum Ersetzen (Zustand mit `spielart`); die Aktion ist dann `{ art: "neuesSpiel", stelle, spielart }`
+ Ebenso `?spielart=allmaechtig` in der Adresse, auch zusammen mit `?seed=`
+ Neuer Lauf aus dem Spielmenü oder nach dem Lauf behält die Spielart
+ Der Platz zeigt die Spielart hinter der Vorschau ("Platz 1: Tiefe 0, Zug 12, 22.11.2026 (Testkammer)"), der Kopf der Seitenleiste ebenso hinter Ort und Zeit
+ Chronik: der Lauf steht mit Spielart in `laeufe`, die Zähler (auch `laeufe`, `tode`, `besiegt.<typ>`, `gesehen.<typ>`) zählen nicht mit, Testen schaltet also keine Titelbilder frei

## Arena

+ Menü: nach Testkammer der Eintrag Arena; er öffnet die Fensterart `arenawahl` (`src/eingabe/arenawahl.js`, Anzeige in `src/anzeige/titel.js`) mit den Arenen aus `datenproben/arenen.js` (Name, Zahl der Wellen oder die Population), darunter von Hand oder automatisch und bei automatisch die Taktik (Spielart und Aufstellung siehe [Architektur.md](Architektur.md), Spielarten)
+ Bedienung: Buchstabe oder Pfeile und Enter starten, Leertaste schaltet zwischen von Hand und automatisch, Tab wechselt die Taktik (Vorgabe die der Arena), Esc schließt; Klick wählt, der zweite startet; Knöpfe für Leertaste und Tab
+ Start wie Testkammer: ein Platz, sind alle belegt, `laeufe` zum Ersetzen (Zustand mit `spielart` und `zusatz`); die Aktion ist `{ art: "neuesSpiel", stelle, spielart: "arena", arena, automatisch, taktik }`; die gewählte Taktik geht in die Aufstellung (`taktik`), bleibt also im Spielstand
+ Adresse: `?spielart=arena`, dazu `?arena=<name>` (Vorgabe die erste) und `?auto=1`
+ Nach dem Kampf öffnet sich `ende` auch beim Sieg (Titel "Die Arena ist leer", Bilanz mit Wellen und Zügen); statt Neuer Lauf heißt der erste Eintrag Nochmal: dieselbe Aufstellung mit dem nächsten Startwert, wieder automatisch, wenn die Arena so begann; Neustart aus dem Spielmenü behält ebenso die Aufstellung
+ Chronik: Ergebnis "sieg" oder "tod", gezählt wird nicht (`SPIELARTEN_OHNE_ZAEHLER`)
+ Offen: eigene Aufstellungen im Browser (Kurzform in der Befehlszeile wie im Werkzeug, oder ein Fenster zum Zusammenstellen), Varianten der Arenen in der Wahl

## Geänderte Daten

+ Ein Platz mit anderer Prüfsumme der Daten heißt "Platz 2: Daten geändert, nicht mehr spielbar" und lässt sich wie ein veralteter nur ersetzen (eigene Nachfrage `laeufe.daten_frage`) oder löschen; Neues Spiel nimmt ihn wie einen veralteten
+ Die Chronik trägt je Lauf die Prüfsumme der Daten, für das spätere Abspielen; ihr Format lässt sich migrieren, Namen in ihren Zählern folgen den Umbenennungen (siehe [Architektur.md](Architektur.md), Speichern)

## Offen

+ Welche Ideen für später in die erste Version wandern
