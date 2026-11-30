# Battle Ninkasi - Klang

Stand: 2026-11-30, Prototyp umgesetzt (siehe die Zeilen "Umsetzung")

Mitprüfen bei Änderungen: [Animationen.md](Animationen.md), [Anzeige.md](Anzeige.md), [Oberflaeche.md](Oberflaeche.md)

Konzept für Klänge im Spiel: einzelne Klänge zu den Aktionen, ihr Takt in der Kaskade, Übergänge, Umgebung und Kanäle. Klang ist wie die Animation reine Anzeige: er reagiert auf Meldungen, liest den Zustand und berührt weder Spielzustand noch Spiel-Zufall (siehe [Architektur.md](Architektur.md), Datenfluss). Er entsteht zusammen mit dem Gerüst für Effekte aus [Animationen.md](Animationen.md), weil beide dieselbe Zeitleiste brauchen; ein Prototyp ohne dieses Gerüst läuft schon, die übrige Arbeit steht in Punkt 24 von [Systemausbau.md](Systemausbau.md).

## Takt in der Kaskade

+ Die Kaskade läuft nacheinander ab wie die Animationen (siehe [Animationen.md](Animationen.md), Entschieden): jede Aktion seit Ninkasis letzter Aktion ist ein Schritt, der nächste beginnt erst, wenn der vorige fertig ist
+ Den Takt gibt das Bild vor: ein Schritt dauert so lange wie seine Animation; der Klang einer Aktion startet mit ihrem Schritt
+ Der Klang hat seine eigene Länge und darf über seinen Schritt hinaus nachklingen: eine Figur ist schon weitergezogen, ihr Klang läuft noch; gleichzeitig hörbar ist also nur der Nachhall früherer Schritte unter dem Anschlag des neuen, nie zwei Aktionen, die zugleich beginnen
+ Einsatzpunkt: jeder Klang nennt, wie lange er den Takt mindestens aufhält (beim schweren Hieb bis zum Aufprall); hat eine Aktion keine Animation, bestimmt der Einsatzpunkt allein die Dauer ihres Schritts, der Rest klingt neben dem nächsten Schritt aus
+ Klang hält die Eingabe nie über die Kaskade hinaus auf: ist der letzte Schritt fertig, darf Ninkasi handeln, auch wenn noch etwas nachklingt
+ Reise, Rasten und Erkunden folgen den Schaltern der Animationen (verkürzen oder überspringen); was übersprungen wird, erklingt nicht

Umsetzung: teilweise, siehe [Anzeige.md](Anzeige.md), Klang; offen: Schritte nach dem Takt der Animation statt des Einsatzes allein, Schalter in Reise, Rasten und Erkunden

## Übergänge und Dichte

+ Macht dieselbe Figur etwas Neues oder erklingt dieselbe Klangart erneut, wird ihr alter Nachhall kurz ausgeblendet statt hart abgeschnitten
+ Andere Nachhalle laufen frei weiter, solange die Zahl gleichzeitiger Stimmen reicht; ist sie erreicht, blendet der leiseste oder älteste Klang aus
+ Gleiche Klänge kurz hintereinander (ein Schwarm, mehrere Treffer einer Fläche) werden zusammengefasst oder in der Lautstärke gestaffelt, damit eine dichte Kaskade nicht lauter wird als eine einzelne Aktion
+ Ein Vorrang je Klang entscheidet, was bei Gedränge bleibt: Ninkasis eigene Aktionen, Treffer an ihr und Tod vor Schritten und Umgebung

Umsetzung: teilweise, siehe [Anzeige.md](Anzeige.md), Klang; offen: gleiche Klänge in der Lautstärke staffeln statt nur zusammenfassen

## Was zu hören ist

+ Es erklingt nur, was Ninkasi wahrnimmt, nach derselben Regel wie Log und Animationen
+ Gehörter Lärm, dessen Ursprung sie nicht sieht, erklingt gedämpft und aus seiner groben Richtung, links oder rechts im Stereobild; genauer wird es mit den Skills des Hörens (siehe [Skills.md](Skills.md))
+ Entfernte Quellen klingen leiser als nahe
+ Umgebungsklänge (knisterndes Kesselfeuer, blubbernder Bottich, tropfendes Wasser) laufen wie die bewegten Tiles auch dann, wenn keine Spielzeit vergeht, halten die Eingabe nie auf und hängen an dem, was in Ninkasis Nähe liegt
+ Abwechslung über Varianten je Klang und kleine Schwankungen in Tonhöhe und Lautstärke aus dem kosmetischen Zufall

Umsetzung: teilweise, siehe [Anzeige.md](Anzeige.md), Klang; offen: gehörter Lärm aus seiner Richtung, Lautstärke nach Entfernung, Umgebungsklänge, schwankende Tonhöhe

## Katalog, Kanäle und Dateien

+ Inhalte sind Daten: ein Katalog ordnet Meldungen und Arten von Aktionen ihren Klängen zu, je Klang Dateien als Varianten, Lautstärke, Kanal, Vorrang und Einsatzpunkt; neue Gegner und Fähigkeiten verweisen per Name auf einen Klang
+ Kanäle mit eigenem Regler in den Einstellungen: Effekte, Umgebung, Oberfläche, später Musik; dazu ein Schalter für alles
+ Klangdateien kurz, in Mono, ohne Stille am Anfang, mit dem Anschlag früh und dem Nachhall dahinter; Rohaufnahmen bleiben privat, ins Spiel kommt nur der fertige Klang
+ Neue Klangdateien werden wie Bilder in `LIZENZEN.md` eingeordnet; wer einen Klang eingespielt hat, nennen die Mitwirkenden mit Instrument; bis zum Inhalt gibt es nur Probeklänge

Umsetzung: teilweise, siehe [Anzeige.md](Anzeige.md), Klang; offen: Kanäle für Umgebung und Oberfläche, Musik

## Offen

+ Musik: ob, wann und wie sie mit den Klängen zusammengeht (Stimmung im Titel, siehe [Titelbildschirm.md](Titelbildschirm.md))
+ Hall je Ebenenbild (Höhle, Tempel, Brauerei)
+ Recherche: Vorbilder für Klang im Rundenspiel (Brogue, DCSS, Caves of Qud, Cogmind, Into the Breach)
