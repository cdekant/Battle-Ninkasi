# Battle Ninkasi - Gegenstände

Stand: 2026-12-17

Zuständig für: `src/systeme/inventar.js`, `src/systeme/ausruestung.js`, `src/systeme/bestreichen.js`, `src/systeme/verschleiss.js`, `src/systeme/kennen.js`

Mitprüfen bei Änderungen: [Wirkungen.md](Wirkungen.md), [Bedienung.md](Bedienung.md), [Grundlagen.md](Grundlagen.md), [Wesen.md](Wesen.md), [Skills.md](Skills.md), [Brauen.md](Brauen.md), [Sude.md](Sude.md)

## Zweck

Gegenstände: Inventar mit Stapeln, Ladungen, Behältern und Last, Ausrüstung mit Plätzen, Waffen und Flüchen, Bestreichen von Waffen und Munition, Verschleiß durch Verderben und Haltbarkeit, Unbekanntes mit Etiketten. Die Bedienung des Inventarfensters steht in [Bedienung.md](Bedienung.md), Fenster. Jeder Abschnitt nennt, soweit vorhanden, Daten, Schnittstellen und Regeln.

## Inventar

Vorbilder: NetHack (Last in Stufen, jede bremst mehr), Brogue und DCSS (Stapel gleicher Gegenstände).

Daten:

+ Am Gegenstand: `stapelbar: true`, `ladungen: { hoechstens, gewichtJe? }` (Stand in `ladungen.aktuell`, Vorgabe `hoechstens`), `wirdZu: Typ` (Behälter nach dem letzten Gebrauch), `gewicht` in Gramm, `lesbar: { effekt, bleibt? }` (Schriftrolle, Braubuch), `ersatz` (passive Ersatzwirkung aus dem Gepäck, siehe [Wirkungen.md](Wirkungen.md), Ersatzwirkungen), `gefaess: true` (leeres Gefäß zum Abfüllen), `zutat` (siehe [Sude.md](Sude.md), Profil) und `kessel` (braut, wenn er am Boden steht, siehe [Sude.md](Sude.md), Befehl); an der Entität `anzahl` (Vorgabe 1) und `getragenVon`, an einem gebrauten Getränk `sud` (siehe [Sude.md](Sude.md), Befehl)
+ Am Wesen: `inventar: [IDs]`, `tragkraft` (sonst `regeln.tragen.tragkraft`, 20000 g)
+ Ausstattung in den Daten eines Wesens: `ausstattung: [{ typ, anzahl?, angelegt?, geladen? }]` (Vorgabe `anzahl` 1), keine Komponente; beim Erzeugen aus Daten liegt sie im Gepäck, mit `angelegt: true` ist das Stück schon angelegt (ohne Zeit, Meldung und Haken, `anlegenOhneZeit` in `src/systeme/ausruestung.js`); die Datenprüfung verlangt dafür Ausrüstung, `anzahl` 1 und genug freie Stellen am Platz des Wesens, ohne etwas zu verdrängen; mit `geladen: munitionstyp` hat eine angelegte Fernwaffe mit Magazin ein volles Magazin dieser Munition, ohne sie aus dem Gepäck zu nehmen (Handler `ausstattung_geladen` in `src/systeme/fernkampf.js`, siehe [Wesen.md](Wesen.md), Fernkampf)
+ Munition: `geschoss: { sorte, bruchchance?, effekt?, genauigkeit?, kritchance?, durchschuss? }` an einem stapelbaren Gegenstand; an einer Fernwaffe mit Magazin der Inhalt `geladen: { typ, anzahl, gewichtJe }` (siehe [Wesen.md](Wesen.md), Fernkampf)
+ Zweck für die KI: `zweck: [name]` an `trinkbar` (und an `wurf`, siehe [Wesen.md](Wesen.md), KI)
+ Regelwert `regeln.tragen.stufen`: ab 100 % der Tragkraft kostet Bewegen 25 % mehr, ab 150 % 100 % mehr; der Zuschlag mit Modifikatoren auf `ueberladung` (`lastZuschlag`, nie unter 0)
+ Getränke in `datenproben/getraenke.js`, Wurfgegenstände in `datenproben/wurfgegenstaende.js`, Fernwaffen und Munition in `datenproben/fernwaffen.js`

Schnittstellen (`src/systeme/inventar.js`):

+ Befehle `aufheben`, `trinken { gegenstandId }`, `lesen { gegenstandId }` (Ablehnungen `nicht_im_gepaeck`, `nicht_lesbar`, Meldung `gelesen`, Zeitkosten `aktionen.lesen`), `fallenlassen { gegenstandId }` (der ganze Stapel aufs eigene Feld, Angelegtes wird dabei abgelegt, Meldung `fallengelassen`, Zeitkosten `aktionen.fallenlassen`)
+ `insInventar` (fließt in einen gleichen Stapel), `einenAbnehmen` (spaltet einen ab), `einStueckVerbrauchen` (ein Stück oder eine Ladung, danach `wirdZu`; Trinken und Ersatzwirkungen), `anzahlVon`, `ladungenVon`, `einzelgewicht`, `lastVon`, `tragkraftVon`, `laststufeVon` (erreichte Stufen der Überladung), `lastZuschlag` (wirkt in `zeitkosten`, siehe [Architektur.md](Architektur.md), Befehle), `erstesGetraenk`, `verderbenEinplanen`
+ `ausDemInventarNehmen` in `src/kern/zustand.js` nimmt einen Gegenstand aus Inventar und Ausrüstung
+ Handler `ausstattung` im Register `ausDaten` (siehe [Architektur.md](Architektur.md), Entitäten und Komponenten); Nutzung `trinken` im Register `nutzungen` (siehe [Wesen.md](Wesen.md), KI)

Regeln:

+ Beim Aufheben fließt ein Gegenstand in einen Stapel, der in allen übrigen Komponenten gleich ist, so stapeln sich z.B. Sauerbier und Bier nicht; nur der Zeitpunkt des Verderbens zählt nicht, er wird gemittelt (siehe Verschleiß), und auch nicht die Reihenfolge, in der die Felder gesetzt wurden; auf dem Boden fließt nichts zusammen
+ Lesen wendet `lesbar.effekt` auf die Leserin an (Ursache `lesen`) und erkennt den Gegenstand vorher wie das Trinken; ohne `bleibt` ist ein Stück verbraucht, mit `bleibt: true` bleibt er; was er tut, sagt allein der Effekt: lehren mit `faehigkeit_lehren` (siehe [Wirkungen.md](Wirkungen.md), Fähigkeiten) oder einmal wirken wie ein Verbrauchsgegenstand
+ Trinken wendet `trinkbar.effekt` auf die Trinkerin an (Ursache `trinken`); ein gebrautes Getränk gibt dabei sein Profil in die Ablage des Effekts (`werte.sud`, siehe [Sude.md](Sude.md), Wirkung), ein Absud Richtung, Pol und Grad (`werte.absud`, siehe [Sude.md](Sude.md), Absud); `ablageDesGetraenks(gegenstand)` baut die Ablage, auch für den Wurf
+ Kampftrinken (siehe [Skills.md](Skills.md), Kampftrinken): Modifikatoren der Trinkerin auf `zweiterSchluck` (Basis 0, Chance in Prozent, Wurf `zweiter_schluck`) trinken in derselben Aktion ein zweites Stück oder eine zweite Ladung desselben Gegenstands, solange eins da ist (Meldung `zweiter_schluck` mit `wer` und `was`); auf `trinkenOhneZeit` (Wurf `trinken_ohne_zeit`) kostet das Trinken keine Zeit, höchstens eine Aktion ohne Zeit zwischen zweien mit Zeit (Merker `ohneZeitGenutzt`, siehe [Architektur.md](Architektur.md), Befehle); ohne Chance kein Wurf
+ Trinken, Lesen, Werfen, Schießen ohne Magazin und Material für Fähigkeiten nehmen ein Stück, Nachladen so viele, wie ins Magazin passen, Fallenlassen den ganzen Stapel; Trinken nimmt bei Ladungen eine Ladung; ein Gegenstand mit Ladungen stapelt sich nicht
+ Ausstattung geht über `insInventar`, stapelbare fließen also zu einem Stapel zusammen; ein Wesen lässt sie beim Tod fallen wie alles im Gepäck (siehe [Wirkungen.md](Wirkungen.md), Tod und Zustandsprüfung)
+ Nach dem letzten Gebrauch kommt `wirdZu` ins Gepäck (Bier zu leerer Flasche, Bierfass zu Fass), Grundlage für das Brauen; der Ballast ist gewollt
+ Gewicht mit Ladungen zuzüglich `gewichtJe` je Ladung, eine Fernwaffe zuzüglich `geladen.gewichtJe` je Schuss im Magazin; die Last ist die Summe über das Gepäck, Angelegtes eingeschlossen, außer angelegter Rüstung (siehe Ausrüstung)
+ Tragkraft mit Modifikatoren auf `tragkraft`, der Zuschlag der Überladung auf `ueberladung` (beides das Set Tragen, siehe [Entwicklung.md](Entwicklung.md), Grundgerüst); verboten ist nichts, Überladung verteuert nur das Bewegen, nach allen Modifikatoren; die Stufe der Überladung für die Anzeige hängt nur an Last und Tragkraft
+ Anzeige: das Inventarfenster zeigt Stapel (x 3), Ladungen (19/20), Angelegtes und die Last in der Titelzeile (3,2 / 20,0 kg, leise, ab der ersten Stufe der Überladung gelb, ab der letzten rot, `laststufeVon`), die Seitenleiste nur die Last (Last 3,2 / 20,0 kg, rot "überladen"); an einem Kessel seine Portionen, Stück je Portion, Punkte aufs Verderben, Streuung und den Hinweis, ihn zum Brauen abzustellen

## Ausrüstung

Vorbilder: Brogue (wenige Plätze), DCSS (Tauschen in einem Befehl), NetHack (Flüche, unbekannt bis zum Anlegen), Caves of Qud (Ereignisse laufen auch durch die Ausrüstung der Trägerin).

Daten:

+ Plätze am Wesen: `plaetze: { hand: 2, kopf: 1, brust: 1, beine: 1, hals: 1, finger: 2 }` (Ninkasi); die Namen stehen in `regeln.ausruestung.plaetze`
+ Gegenstand (`datenproben/ausruestung.js`): `ausruestung: { platz, belegt?, zeit?, ausweichabzug?, angriffe?, schild?, modifikatoren?, ausloeser?, faehigkeiten?, anforderung?, abzugJePunkt? }` und `tags` (Sets, Art der Rüstung für die Rüstungsskills, siehe [Wesen.md](Wesen.md), Skills und Lernen); `faehigkeiten: [name]` gewährt diese Fähigkeiten, solange der Gegenstand angelegt ist (z.B. ein Zauberstab in der Hand); `belegt` (Vorgabe 1) zählt die Stellen, ein Zweihänder belegt beide Hände; Anforderungen siehe [Wesen.md](Wesen.md), Skills und Lernen
+ `zeit`: Zeiteinheiten, um dieses Stück an- oder abzulegen, Vorgabe die Kosten `anlegen` bzw. `ablegen` der Trägerin; Probewerte Ring, Kette, Laterne und Kelle 50, Helm 100, Fasshammer 150, Schürze und Hose 200
+ `ausweichabzug`: so viele Punkte weniger Ausweichen, solange das Stück angelegt ist (abgezogen in `kampfwert`, siehe [Wesen.md](Wesen.md), Kampfwerte); Probewerte leichte Rüstung 3 bis 5, schwere 8 und 12, schwere Waffen 5
+ Eignung zum Parieren: ein Modifikator der Waffe auf `parieren` (siehe [Wesen.md](Wesen.md), Kampfwerte), meist in Prozent, so wirkt er auf die Punkte aus den Skills und ohne Skill gar nicht; Probewerte Fasshammer, Prüfzweihänder und Fackel -50 %, Dolch -25 %, Schwert, Speer und Kelle neutral; das Tempo der Waffe bestimmt die Abklingzeit der Parade
+ Art der Rüstung: der erste Tag des Stücks mit einem Faktor in `regeln.ausruestung.verlangsamungJeKg` (Zehntelprozent je kg), heute `ruestung_leicht` 10, `ruestung_schwer` 13 und `schild` 10; ein Stück mit Art ist Rüstung, ein Schild bremst also wie sie und zählt angelegt nicht zur Last
+ `schild: { blocken, gegen }`: ein Schild, nur an einem Stück mit dem Tag `schild` (Datenprüfung); `blocken` Punkte (ganze Zahl ab 0) gegen Angriffe mit einem Tag aus `gegen` (nicht leer); Probewerte Prüfschild 20 gegen `nahkampf`, `fernkampf`, `wurf` und `geschoss`, 4 kg, `ausweichabzug` 3, Deckung als Modifikator `widerstand` mit Tag `flaeche` 20, gewährt den Schildschlag (Fähigkeit, Trefferwurf 80, 1W4+2 stumpf, stößt ein Feld, Abklingzeit 500, Tag `schildschlag`)
+ Magisch: ein Stück mit dem Tag `magie` oder einer gewährten Fähigkeit mit dem Tag `magie` spürt das Gespür für Magie, am Boden und angelegt an seiner Trägerin (siehe [Welt.md](Welt.md), Sicht und Erinnerung); ein Fluch allein ist keine Magie; Probestück Segensamulett (Hals, Widerstand gegen `magie` +10, nur als Typ, in keiner Ebene)
+ `verflucht: true` am Gegenstand, `fluchBekannt` nach dem Anlegen oder dem Fluchgespür beim Aufheben (siehe Unbekanntes)
+ Angelegt ist, was in `ausgeruestet: [IDs]` am Wesen steht; der Gegenstand bleibt im Inventar
+ `licht` am Gegenstand (etwa eine Laterne): leuchtet angelegt vom Feld der Trägerin aus und am Boden, im Gepäck nicht (siehe [Welt.md](Welt.md), Licht)

Schnittstellen (`src/systeme/ausruestung.js`):

+ Befehle `anlegen { gegenstandId }` und `ablegen { gegenstandId }`; Ablehnungen `nicht_im_gepaeck`, `nicht_anlegbar`, `schon_angelegt`, `kein_platz`, `nicht_angelegt`, `verflucht`; Meldungen `angelegt`, `abgelegt`, `fluch_entdeckt`, `fluch_aufgehoben`
+ `wechselTags(stuecke)`: die Tags eines Wechsels dieser an- und abgelegten Stücke, `[]` ohne Waffe, sonst `waffenwechsel`, dazu `fern_nah` mit einer Fern- und einer Nahkampfwaffe; Merker `wechselBereitAb` (Zeitpunkt) am Wesen für den freien Wechsel
+ `belegungDerPlaetze(spiel, wesen)`: `{ <platz>: [gegenstand | null] }` mit so vielen Stellen, wie das Wesen hat, in der Reihenfolge des Anlegens, ein Stück mit `belegt` 2 auf beiden (für die Anzeige, siehe [Bedienung.md](Bedienung.md), Fenster)
+ `ausgeruestete` (nur Gegenstände mit der Komponente `ausruestung`, ein anderer in `ausgeruestet` zählt nicht), `istAngelegt`, `zuTauschen` (Plätze aus `plaetzeVon`, siehe [Architektur.md](Architektur.md), Entitäten und Komponenten), `fluchHindert`, `waffenprofile` (für `angriffeVon` in `src/systeme/kampf.js`), `nahkampfwaffenInDerHand` (für das Parieren), `blocktSchild(gegenstand, tags)` und `schildBlocken(spiel, wesen, umstaende)` (für das Blocken, siehe Schilde unten), `haltbarkeitProzent`, `wechselzeit(spiel, wesen, gegenstand, art)`, `ruestungsartVon`, `zaehltZurLast` (für `lastVon`), `gefuehltesGewicht`, `verlangsamungDes` (ein Stück) und `verlangsamungVon` (Summe, wirkt in `zeitkosten`, siehe [Architektur.md](Architektur.md), Befehle), `ausweichabzugDes` und `ausweichabzugVon` (Summe, wirkt in `kampfwert`)
+ Modifikatorquelle `ausruestung` (Quelle `ausruestung:<id>`); Fähigkeitsquelle `ausruestung` (siehe [Wirkungen.md](Wirkungen.md), Fähigkeiten); Auslöser der Ausrüstung in der Kaskade (siehe [Wirkungen.md](Wirkungen.md), Auslöser); Baustein `fluch_aufheben`
+ Haken `gegenstand_benutzt` mit `gegenstandId` und `art` (`trinken`, `lesen`, `werfen`, `anlegen`, `ablegen`); Haken `aufgehoben` nach dem Aufheben mit `gegenstandId` des Stapels, in den der Gegenstand kam (z.B. Kulturen gewinnen, siehe [Sude.md](Sude.md), Befehl)

Regeln:

+ Waffen in den Händen, Rüstung und Schmuck an Kopf, Brust, Beinen, Hals und zwei Fingern
+ Nur Angelegtes wirkt: Modifikatoren, Auslöser, Ersatzwirkungen (`ausruestung.ersatz`) und gewährte Fähigkeiten gelten erst nach dem Anlegen, ein Wechsel kostet also Zeit; aus dem Gepäck gehen nur Trinken, Lesen, Werfen, Material und passive Ersatzwirkungen (`ersatz` am Gegenstand, z.B. Phönixbier)
+ Ist der Platz voll, legt derselbe Befehl `anlegen` die ältesten Gegenstände dort ab, bis genug frei ist, und kostet beides: die `zeit` des neuen Stücks plus die jedes abgelegten; ein Waffenwechsel kostet so vom Tausch zweier Dolche bis zum Wechsel vom Zweihänder auf Schwert und Schild verschieden viel
+ Waffenwechsel: ist unter den Stücken, die `anlegen` oder `ablegen` an- und ablegt, eine Waffe (`angriffe` oder `schuss`), bekommen die Zeitkosten den Tag `waffenwechsel`, mit einer Fern- und einer Nahkampfwaffe dazu `fern_nah`, und der Befehl gilt als letzte Aktion `waffenwechsel` (Bedingung `letzte_aktion`); ohne Zeit ist er, wenn Modifikatoren auf `wechselOhneZeit` (Basis 0) über 0 ergeben, die Abklingzeit `regeln.kampf.wechselAbklingzeit` (mit Modifikatoren auf `abklingzeit` mit Tag `waffenwechsel`) vorbei ist und seit der letzten Aktion mit Zeit keine ohne Zeit geschah; alles für das Set Waffenwechsel (siehe [Skills.md](Skills.md), Waffenwechsel)
+ Angelegte Gegenstände stapeln sich nicht und sind kein Material; beim Tod fällt alles mit dem Inventar zu Boden
+ Modifikatoren wirken z.B. als Rüstung; Sets über die Bedingung `traegt_tag { tag, anzahl }` an einem gewöhnlichen Modifikator
+ Rüstung bremst nach ihrem Gewicht (entschieden in [Grundlagen.md](Grundlagen.md), Zeit und Tempo): angelegt zählt sie nicht zur Last, sondern verteuert jede Aktion um ihr gefühltes Gewicht in kg mal den Faktor ihrer Art, gerundet (14 kg schwere Rüstung 18 %); das gefühlte Gewicht folgt aus Modifikatoren auf `gewicht.<tag>` für jeden Tag des Stücks (die Rüstungsskills mit `ruestung_leicht` und `ruestung_schwer`), nie unter 0; im Gepäck zählt das volle Gewicht zur Last und nichts bremst
+ Der Abzug aufs Ausweichen ist ein Nachteil des angelegten Stücks: Modifikatoren auf `ausweichabzug.<tag>` mindern ihn für jedes Stück mit diesem Tag, nie unter 0; eine Waffe, die beide Hände belegt, trägt dafür `zweihand` (siehe [Wesen.md](Wesen.md), Kampfwerte, Handhabung); angefressen bleibt er voll
+ Anzeige: das Inventarfenster nennt bei Ausrüstung die Zeit zum An- und Ablegen mit allen Modifikatoren, bei Waffen mit dem Tag `waffenwechsel`, die wirksame Verlangsamung und den wirksamen Abzug aufs Ausweichen
+ Waffen: angelegte Gegenstände mit `angriffe` ersetzen die eigenen Profile des Wesens (die Faust), zwei Waffen sind zwei Profile, die Aktion kostet so viel wie das langsamste, mit dem Abzug der zweiten Hand (siehe [Wesen.md](Wesen.md), Kampfwerte, Zwei Waffen); jedes Profil trägt eine Gattung, die Hände geben ihm einen Tag der Handhabung (siehe [Wesen.md](Wesen.md), Kampfwerte)
+ Schilde: ein angelegtes Stück mit `schild` blockt Angriffe mit einem Tag aus `gegen`; Strahlen (Tag `strahl`, der Laser) nur, wenn `gegen` auch `strahl` nennt, so halten besondere Schilde über ihre Daten Magie, Psi und Strahlen ab; die Punkte kommen zum Kampfwert `blocken` (siehe [Wesen.md](Wesen.md), Kampfwerte), Modifikatoren auf `blocken.schild` heben sie, Verschleiß senkt sie wie jeden Vorteil; Gewicht und Ausweichabzug über `gewicht.schild` und `ausweichabzug.schild`, nicht über die Rüstungsskills; Deckung gegen Flächen ist ein Widerstand mit dem Tag `flaeche` (siehe [Wirkungen.md](Wirkungen.md), Zielauswahl); ein Schild ist keine Waffe: mit Waffe und Schild bleibt das Parieren, die Handhabung ist aber keine (wie mit einer Laterne); alles für das Set Schildkampf (siehe [Skills.md](Skills.md), Schildkampf)
+ Auslöser an der Ausrüstung gelten für die Trägerin, nach ihren eigenen und denen ihrer Zustände
+ Fluch: angelegt lässt sich ein verfluchter Gegenstand weder ablegen noch fallen lassen, werfen oder beim Anlegen eines anderen wegtauschen; bekannt wird der Fluch beim Anlegen oder schon beim Aufheben mit Fluchgespür (im Gepäck dann "verflucht"); beim Tod fällt er mit allem anderen; `fluch_aufheben` nimmt die Flüche aller angelegten Gegenstände des Ziels, einen Gegenstand dafür gibt es noch nicht
+ Angefressene Ausrüstung wirkt schwächer: die Vorteile ihrer Modifikatoren (`plus` und `prozent` über 0, `mal` über 100) sinken im Verhältnis der Haltbarkeit (`haltbarkeitProzent`, skaliert wie bei den Zuständen), Nachteile bleiben voll; eine zerfressene Platte schützt kaum noch und bleibt doch schwer

## Bestreichen

Vorbilder: The Witcher 3 (Öle auf der Klinge), Skyrim (Gift für einige Treffer). Spieldesign in [Brauen.md](Brauen.md), Bestreichen.

Daten:

+ Am Stück `bestrichen: { richtung, pol, grad, rezept?, treffer }`: die Angaben des Absuds (siehe [Sude.md](Sude.md), Absud) und die übrigen Treffer
+ Regelwerte `regeln.bestreichen.treffer` (3, Treffer je Anstrich auf einer Waffe, Stück Munition je Fläschchen), Zeitkosten `aktionen.bestreichen` 150 und `aktionen.abwischen` 50
+ Am Magazin `geladen.bestrichen`: der Anstrich jedes geladenen Stücks (siehe [Wesen.md](Wesen.md), Fernkampf)

Schnittstellen (`src/systeme/bestreichen.js`):

+ Befehle `bestreichen { gegenstandId, zielId }` (der Absud und das Stück) und `abwischen { gegenstandId }`; Ablehnungen `nicht_im_gepaeck`, `kein_absud`, `nicht_bestreichbar`, `nicht_bestrichen`; Meldungen `bestrichen` (mit `womit` und `anzahl`), `abgewischt`, `anstrich_verbraucht`; Haken `gegenstand_benutzt` mit `art` `bestreichen` am Absud
+ `bestreichbarAls(gegenstand)`: `"waffe"`, `"stueck"` oder null; `anstrichTreffer(spiel, wesen, gegenstand)`, `anstrichStaerke(spiel, quelle, anstrich, kontext)`, `anstrichNachTreffer(spiel, kontext, traeger)`, `anstrichTags(traeger)`, `gleicherAnstrich(a, b)`
+ Am Treffer: das Profil einer Waffe trägt seine `gegenstandId` (`waffenprofile`), `trefferwurfMitFolgen` in `src/systeme/kampf.js` nimmt den Träger als `anstrich` (das geworfene oder geschossene Stück, aus dem Magazin `{ bestrichen }`)
+ Modifikatorziele `anstrichTreffer` (mit Tag `nahkampf` für eine Waffe, `munition` für Munition und Wurfwaffen), `kosten.bestreichen` und `anstrichKritfaktor` (Basis 100, mit den Tags des Angriffs); alle für das Set Bestreichen (siehe [Skills.md](Skills.md), Bestreichen)

Regeln:

+ Bestreichen lassen sich Nahkampfwaffen (`ausruestung.angriffe`, nicht stapelbar), auch angelegt, und als Stück Munition (`geschoss`) und Wurfwaffen (`wurf.genauigkeit`); mit jedem Absud, Elixier wie Gift; das Fläschchen ist verbraucht, die leere Flasche bleibt (`wirdZu`), und Ninkasi erkennt die Sorte
+ Eine Waffe bekommt so viele Treffer, wie `anstrichTreffer` sagt (`regeln.bestreichen.treffer` mit Modifikatoren, mindestens 1); bei Munition und Wurfwaffen trägt jedes Stück einen Treffer, ein Fläschchen bestreicht so viele Stück, die sich als eigener Stapel abspalten; der Rest bleibt, wie er war
+ Ein Stück trägt einen Anstrich, ein neuer ersetzt den alten; Abwischen nimmt ihn ab, der Absud ist verloren; ein Stapel fließt danach in einen gleichen im Gepäck, ein angelegtes Stück bleibt angelegt
+ Ein Angriff mit einem bestrichenen Stück trägt den Tag `anstrich`, schon für den Trefferwurf; nach dem Effekt des Treffers (und dem der Munition) wirkt der Absud auf das Ziel wie getrunken (Baustein `absud_wirken`, der Zustand der Abstufung mit dem Grad als Stärke) und verbraucht einen Treffer; nach dem letzten ist der Anstrich weg, bei einer Waffe mit Meldung
+ Ein Fehlschuss oder Fehlwurf verbraucht nichts, das Stück landet bestrichen und fließt beim Aufheben in einen gleichen Stapel; ein Durchschuss trägt den Anstrich nur zum ersten Getroffenen
+ Bei einem Krit wirkt der Anstrich mit der Stärke mal `anstrichKritfaktor` durch 100, kaufmännisch gerundet und mindestens eine Stärke mehr, sobald der Faktor über 100 liegt; die Abstufung des Zustands bleibt die des Grads
+ Magazin: Nachladen nimmt nur Munition mit demselben Anstrich wie das gewählte Stück, eine andere Munition oder ein anderer Anstrich kommt zurück ins Gepäck; ein Schuss aus dem Magazin trägt den Anstrich, auch wenn kein Stück entsteht (Kugel)
+ Gegner bestreichen nicht; mehrere Anstriche an einem Stück (der Säureschutz für Rüstung) stehen aus, siehe [Systemausbau.md](Systemausbau.md), Punkt 8
+ Anzeige: das Inventarfenster zeigt "(bestrichen)" an der Zeile, bei einer Waffe mit den übrigen Treffern, in den Einzelheiten den Absud mit Grad; b auf einem Absud wählt das Stück, x wischt ab (siehe [Bedienung.md](Bedienung.md), Fenster)

## Verschleiß

Vorbilder: NetHack (Säure frisst in Stufen, angefressen schützt weniger), Brogue (Säure greift Rüstung an).

Daten:

+ Verderben: `verdirbt: { nach, wird }` am Gegenstand, `wird` ein Gegenstand oder null (vergeht); an der Entität `verdirbtUm`; eine eigene Art des Verderbens (Register `verderben`) braucht kein `wird`, etwa die Stufen eines Suds (siehe [Sude.md](Sude.md), Reifen und Verderben)
+ Komponente `adjektive: [Textschlüssel]` am Gegenstand: Adjektive vor dem Namen (die Stufe eines Suds), mit denen der Zustände (`adjektiveVon` in `src/kern/ereignisse.js`)
+ Haltbarkeit: `haltbarkeit: { hoechstens, wirdZu, unempfindlich? }` an Ausrüstung (`hoechstens` und `wirdZu` Pflicht, nicht stapelbar), der Stand in `haltbarkeit.aktuell` (Vorgabe `hoechstens`); `unempfindlich: { <schadensart>: prozent }` (1 bis 100) ist die Chance, dass ein Abnutzen dieser Art dem Stück nichts tut

Schnittstellen (`src/systeme/verschleiss.js`):

+ Zeitereignis `verderben`, gebunden an den Gegenstand, eingeplant über das Register `beimErzeugen` (`verderbenEinplanen` in `src/systeme/inventar.js`); `gegenstandErsetzen` macht den Gegenstand zum neuen Typ; Meldung `verdorben`; Register `verderben` (`(spiel, gegenstand) => true`, wenn ein Eintrag das Verderben selbst übernimmt; die Einträge haben Vorrang vor dem Wechsel des Typs)
+ Baustein `abnutzen { platz?, art?, wuerfel | menge }`: trifft einen angelegten Gegenstand des Ziels mit Haltbarkeit, mit `platz` nur dort, sonst zufällig einen davon (Wurf `abnutzen_wohin`); mit `art` (Schadensart) schützt `haltbarkeit.unempfindlich` des getroffenen Stücks mit seiner Chance (Wurf `abnutzen_unempfindlich`), ohne `art` nie; danach die Pflege der Trägerin (Wurf `abnutzen_pflege`); Meldung `abgenutzt`; `haltbarkeitVon`, `pflegeVon`
+ Zustandsprüfung `kaputt` (Register `zustandspruefungen`, nach Tod und Lage, siehe [Wirkungen.md](Wirkungen.md), Tod und Zustandsprüfung); Meldung `kaputt`

Regeln:

+ Zur Zeit `verdirbtUm` wird der Gegenstand zum Typ `wird`, am selben Ort oder im selben Gepäck, mit derselben Anzahl (Meldung `verdorben`); mit `wird: null` vergeht er (Meldung `vergangen` mit `was`, `anzahl` und `traegerin`, null auf dem Boden), etwa der Rest einer Kultur
+ Stapel: fließen zwei zusammen, gilt der nach Anzahl gewichtete Durchschnitt beider Zeitpunkte, abgerundet; die Restzeit aller Stücke bleibt so in Summe gleich, dafür verdirbt der Stapel auf einmal; ein abgespaltenes Stück behält den Zeitpunkt und bekommt sein eigenes Zeitereignis; die Datenprüfung verlangt, dass ein stapelbarer Gegenstand zu einem stapelbaren verdirbt
+ Auf verlassenen Ebenen ruht das Verderben mit (`verdirbtUm` rückt wie die Zeitereignisse nach), was Ninkasi trägt, verdirbt weiter
+ Pflege: `gegenstandspflege` (Modifikatorziel an der Trägerin, Vorgabe 0, höchstens 100) ist die Chance, dass ein Abnutzen ihrer Ausrüstung nichts tut, und der Anteil, um den Ninkasis Gepäck langsamer verdirbt: je Welttick (Register `welttick`, `pflege`) rückt `verdirbtUm` getragener Stücke um `WELTTICK` mal Anteil durch 100 nach, bei 50 hält es doppelt so lang; ein zu früh fälliges Zeitereignis `verderben` plant sich neu ein; nur Stücke mit `verdirbt.wird`, das Reifen der Sude (Register `verderben`) gehört dem Brauen; nur Ninkasi, Gegner tragen keine Pflege
+ Abgenutzt wird nur über den Baustein `abnutzen`, nicht durch Gebrauch (Zuschlagen, Getroffenwerden)
+ Säure trifft Ausrüstung nur mäßig (Spieldesign in [Grundlagen.md](Grundlagen.md), Spielkern): Leder ist gegen sie unempfindlich, Metall wird angefressen und hält dafür länger; was Säure abnutzt, nennt `art: "saeure"`
+ Eine Waffe mit Haltbarkeit geht kaputt wie jede Ausrüstung, angefressen wird sie aber noch nicht schwächer, weil das Ausdünnen nur Modifikatoren trifft, nicht die Angriffsprofile (offen, siehe [Systemausbau.md](Systemausbau.md), Punkt 8)
+ Bei 0 ist der Gegenstand kaputt: er wird zu `wirdZu`, abgelegt und ins Gepäck der Trägerin; er verschwindet also nie ganz
+ Anzeige im Gepäck: unter 75 % "angefressen", unter 50 % "stark angefressen", unter 25 % "zerfressen", jeweils mit dem Prozentwert

## Unbekanntes

Vorbild Brogue: je Lauf zufällig zugeordnete Etiketten, erkannt wird immer die ganze Art, das Wissen gilt für den Lauf.

Daten:

+ Am Typ: `unbekannt: { gruppe, schwierigkeit }`; Etiketten je Gruppe in `datenproben/etiketten.js` (Textschlüssel mit Hauptwort, je Gruppe mindestens so viele wie Typen)
+ Wissen im Zustand: `wissen: { etiketten: { typ: etikett }, erkannt: [typ], vertrautheit: { typ: Zahl } }`; am Gegenstand eines noch nicht erkannten Typs `etikett`
+ `kennerschaft` ist ein Kampfwert (Vorgabe 0, Modifikatoren mit gleichnamigem Ziel, siehe [Wesen.md](Wesen.md), Kampfwerte)

Schnittstellen (`src/systeme/kennen.js`):

+ `etikettenZuordnen` beim Spielstart, vor der ersten Ebene, mit dem abgeleiteten Zufall `"etiketten"`; `istUnbekannt`, `erkennen` (Meldung `erkannt`), `beimAufhebenErkennen`, `erkennenChance`, `kennerschaftVon`, `fluchGespuerVon`; das Fluchgespür am Haken `aufgehoben`
+ Etikett beim Erzeugen über das Register `beimErzeugen`; Bezüge in Meldungen tragen das Etikett mit (siehe [Architektur.md](Architektur.md), Ereignisse)

Regeln:

+ Nur Ninkasi erkennt; Gegner verraten nichts
+ Beim Erkennen verlieren alle Gegenstände dieses Typs ihr Etikett, auch auf verlassenen Ebenen
+ Trinken erkennt sofort, die Wirkung spürt man
+ Benutzen erhöht die Vertrautheit der Art: je Welttick, in dem Rüstung oder Schmuck angelegt ist, und je Angriff mit einem Profil einer Waffe (Haken `vor_angriff`); mit jeder Erhöhung ein Wurf `(vertrautheit + kennerschaft) / (vertrautheit + kennerschaft + schwierigkeit)`, dieselbe Form wie die Kampfwerte, die Chance nähert sich mit der Zeit 100 %; Schwierigkeit 0 erkennt beim ersten Mal
+ Aufheben: ein Wurf `kennerschaft / (kennerschaft + schwierigkeit)`, ohne Kennerschaft keiner
+ Das Set Kennerschaft hebt `kennerschaft` und `fluchGespuer` (Zahlen in [Entwicklung.md](Entwicklung.md), Grundgerüst)
+ Fluch und Art sind getrennt: der Fluch zeigt sich beim Anlegen, die Art erst durch Vertrautheit
+ Fluchgespür: hebt Ninkasi ein verfluchtes Stück auf, dessen Fluch sie nicht kennt, spürt sie ihn mit `fluchGespuer` Prozent (Modifikatorziel, Vorgabe 0, höchstens 100, Wurf `fluch_gespuert` nur über 0); der Fluch ist dann bekannt, Meldung `fluch_gespuert`

## Tests

+ `tests/inventar.test.js` (Stapel auch bei anderer Reihenfolge der Felder, Ladungen, Behälter, Last), `tests/nutzen.test.js` (Ausstattung, Zwecke), `tests/ausruestung.test.js` (Plätze, Tauschen, Waffen, Sets, Flüche, Waffenwechsel), `tests/zeitskala.test.js` (Wechselzeit, Verlangsamung aus dem Gewicht, angelegte Rüstung ohne Last, Ausweichabzug), `tests/bestreichen.test.js` (Befehle, Waffe, Munition, Wurfwaffe, Magazin, Fehlschuss, Krit, Inventarfenster), `tests/verschleiss.test.js` (Verderben, Pflege, Haltbarkeit, kaputt), `tests/kennen.test.js` (Etiketten, Vertrautheit, Erkennen, Fluchgespür)

## Verweise

+ Spieldesign der Getränke: [Grundlagen.md](Grundlagen.md), des Brauens, der Stufen des Verderbens und der Reiter im Inventar: [Brauen.md](Brauen.md); Umsetzung des Brauens: [Sude.md](Sude.md); Inventarfenster: [Bedienung.md](Bedienung.md), Fenster
+ Offene Reste in [Systemausbau.md](Systemausbau.md), Punkt 8 (angefressene Waffen), Punkt 12 (Teilmenge fallen lassen, Restzeit des Verderbens), Punkt 14 (Flüche und Unbekanntes im Inhalt, Reparieren, Verderben weiterer Dinge)

Pflege: Dieses Dokument folgt [Dokumentation.md](Dokumentation.md), Pflichten bei jeder Änderung.
