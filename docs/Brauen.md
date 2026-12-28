# Battle Ninkasi - Brauen

Stand: 2026-12-28

Mitprüfen bei Änderungen: [Grundlagen.md](Grundlagen.md), [Skills.md](Skills.md), [Spielverlauf.md](Spielverlauf.md), [Ausblick.md](Ausblick.md), [Texte.md](Texte.md), [Gegenstaende.md](Gegenstaende.md), [Sude.md](Sude.md), [Bedienung.md](Bedienung.md), [Stoffwechsel.md](Stoffwechsel.md)

Das Brausystem ist der Kern des Spiels: Es bestimmt Zutaten, Gegenstände, Beute, Orte und Rezepte und ist neben den Skills die zweite Achse eines Builds (siehe [Spielverlauf.md](Spielverlauf.md), Was zwei Läufe unterscheidet). Dieses Dokument sagt, wie Brauen sich anfühlt und wie seine Teile zusammenhängen; die Skills dazu stehen in [Skills.md](Skills.md), Brauen, die Bierstile mit ihren Kennzahlen in [Texte.md](Texte.md), Bierstile.

## Vorbilder

+ Potion Craft: jede Zutat verschiebt den Trank in eine feste Richtung, die Wirkungen sind Orte auf der Karte, wie genau er dort landet, bestimmt seine Stärke; gelungene Wege kommen ins Rezeptbuch; unbekannte Ziele zeigen sich erst beim Erreichen
+ Atelier (Rorona, Ryza): die Güte des Ergebnisses folgt aus der Güte der Zutaten und dem Können der Alchemistin, Eigenschaften der Zutaten gehen ins Ergebnis über
+ Caves of Qud: gekocht wird nur an festen Orten; eine Zutat allein gibt ihre Grundwirkung, mehrere ergeben Verbindungen aus Auslöser und Wirkung; manche Zutaten wirken zufällig
+ Brewmaster: Kennzahlen (Alkohol, Bittere, Farbe) aus den Zutaten; übernommen sind nur die Kennzahlen, nicht die Simulation jedes einzelnen Schritts
+ Die Brauwirklichkeit: Stammwürze aus der Schüttung, Alkohol aus Stammwürze und Vergärungsgrad, Bittere nach Menge und Kochzeit des Gewürzes, Farbe nach den Malzen; vereinfacht übernommen

## Grundsätze

+ Brauen ist ein Rätsel, keine Pflichtarbeit: das Erkunden eines neuen Suds darf Mühe machen, das Wiederholen eines bekannten nicht
+ Ein Sud kostet so viel Zeit wie eine gewöhnliche Aktion; Ninkasi steht nicht wartend am Kessel, eine Gärung über viele Züge gibt es nicht, und so auch keinen Sud, der durch Weggehen oder einen Treffer verdirbt
+ Gebraut wird nur außerhalb des Kampfes; im Kampf wird nicht gebraut
+ Gebraut wird nur am Kessel (siehe Kessel); einzige Ausnahme ist der göttliche Tier von Brauen allgemein, mit dem Ninkasi kleine Sude ohne Kessel braut (siehe [Skills.md](Skills.md), Brauen allgemein)
+ Skills dürfen das Brauen über das physikalisch Mögliche heben: eine Ausbeute oder Stärke über 100 % ist kein Fehler, sondern das Können einer Göttin, voll ausgeskillt 150 % und mehr
+ Gemischt wird nur beim Brauen: Lachen auf dem Boden mischen sich nicht, auf einem Feld liegt höchstens eine Flüssigkeit (siehe [Ausblick.md](Ausblick.md), Flüssigkeiten und Gase)
+ Durchschaubar: die Vorschau zeigt, wohin ein Sud geht, nicht wie gerechnet wird
+ Geschichte und Brauwirklichkeit sind Vorbild, nicht Vorschrift: das Spiel ist trashig, und längst nicht jedes alte Rezept und jede alte Praktik ist überliefert; Zutaten und Verfahren dürfen frei erfunden oder versetzt werden, wenn es dem Spiel dient

Umsetzung: teilweise, siehe [Sude.md](Sude.md), Befehl; offen: Flüssigkeiten, Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 23

## Ablauf

1. Zutaten wählen: am Kessel zuerst, wie viele Flaschen der Sud füllen soll, dann die Rohstoffe aus dem Gepäck, per Klick; was auf wenige Flaschen kommt, gibt einen starken Sud; dazu wenige Hebel: die Menge je Zutat, Gewürz früh (bitter) oder spät (Aroma), die Kultur
2. Vorschau: das Profil des Suds wandert mit jeder Wahl mit, als ungefährer Bereich statt als genauer Punkt
3. Brauen: der Wurf setzt den genauen Punkt im Bereich und entscheidet über Gelingen und Verderben
4. Ergebnis: der Sud wird in leere Gefäße aus dem Gepäck abgefüllt, so viele Portionen, wie Gefäße und Kessel erlauben

+ Freies Brauen: ohne Rezept, die Vorschau ist ungefähr, dafür kann der Sud in Unbekanntes führen und dort ein Zielgebiet entdecken
+ Brauen nach Rezept: ein Klick auf ein bekanntes Rezept verteilt die vorhandenen Rohstoffe von selbst, die Vorschau ist eng
+ Ohne Kultur wird der Sud ein Absud mit eigener Vorschau (siehe Absud)
+ Gemälzt wird nicht: Malz und anderes Zuckerhaltiges kommt als Beute (siehe Zutaten)

Umsetzung: teilweise, siehe [Sude.md](Sude.md), Befehl, Nebel und Rezepte und Absud, und [Bedienung.md](Bedienung.md), Fenster; offen: Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 23

## Profil des Suds

Ein Sud hat ein Profil wie ein Aromaprofil der Verkostung, als Spinnennetz dargestellt: auf jeder Achse ein Wert, das Ziel als Spanne je Achse. Das gilt für Bier und alles, was eine Kultur oder die wilde Flora vergärt; der Absud zeigt sich anders (siehe Absud).

+ Kennzahlen: Stammwürze, Alkohol, Bittere, Farbe; berechnet nach vereinfachten Formeln der Brauwirklichkeit aus Schüttung je Volumen, Maischtemperatur, Gewürzgabe und Kultur; sie beschreiben den Sud und stehen als eigene Zeile unter dem Netz, verteilen aber kein Budget; die Stammwürze ist die Grundlage des Budgets der Wirkung
+ Jede Kultur verträgt nur so viel Alkohol; was sie darüber hinaus vergären könnte, bleibt als Zucker im Sud und macht ihn süß; so entstehen konzentrierte, süße Starkbiere, und Skills heben die Grenze der Kulturen später darüber hinaus
+ Aromen: Malz, Röst, Frucht, Kräuter, Säure, Süße; jede Zutat trägt feste Anteile bei; sie sind die Richtungen des Netzes und die einzigen, die das Budget der Wirkung anteilig verteilen; welche es gibt, legen die Daten fest
+ Die Achsen sind für alle Getränke dieselben; ein Stil, eine Schule oder eine Kultur unterscheidet sich durch Modifikationen, nicht durch eigene Achsen
+ Eine neue Achse kommt erst, wenn etwas grundlegend Neues auftaucht, das sich in keine bestehende einordnen lässt; die Aromenräder der Getränke (siehe Achsen und Aromenräder) zeigen, dass die zehn Achsen die gewollten Familien tragen
+ Die Unschärfe der Vorschau ist der Spielraum des Wurfs; Rezeptur verkleinert sie, ein Rezept noch mehr
+ Unbekannte Zutaten zeigen eine Vermutung, bis Ninkasi mit ihnen braut (siehe Absud, unbekannte Kräuter)
+ Die Werte werden für die Wirkung auf wenige Stufen gerundet; so ergeben gleiche Rezepte meist gleiche Sude

Umsetzung: teilweise, siehe [Sude.md](Sude.md), Profil, und [Bedienung.md](Bedienung.md), Fenster (Spinnennetz); offen: unbekannte Zutaten im Bier (im Absud umgesetzt, siehe [Sude.md](Sude.md), Absud), Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 23

## Achsen und Aromenräder

Die Familien der Aromenräder (Bier nach Meilgaard, Cider nach Long Ashton, Wein nach Noble, Whisky, dazu Studien zu Sake, Kombucha, Kefir, Pulque, Kvas, Essig, Tee und Honig) und wo sie auf den Achsen liegen:

| Familie | Achse |
|---|---|
| fruchtig, Ester | Frucht |
| blumig, harzig, grün, grasig, hopfig, würzig, nussig, holzig, erdig, mineralisch | Kräuter (Hopfen dazu Bittere) |
| Getreide, malzig, Würze, Reis und Koji, brotig | Malz |
| Karamell, geröstet, verbrannt, rauchig, torfig | Röst (Karamell als Röst mit Süße) |
| phenolisch | Röst (Rauch) oder Kräuter (Nelke) |
| sauer (Essig-, Milch-, Apfelsäure) | Säure |
| süß, bitter, alkoholisch und wärmend | Süße, Bittere, Alkohol |
| oxidiert, schal, muffig, schweflig, ranzig, Diacetyl | keine Achse: Güte, Reifen und Verderben |

+ Mundgefühl (Körper, Kohlensäure, Adstringenz) ist keine Achse, es folgt aus Restzucker, Malz und Verfahren und kann als abgeleitete Angabe erscheinen
+ Umami (Sake, Essig) geht vorerst in Malz auf; aufgeschoben: es ist der erste Kandidat für eine neue Achse, wenn die Getränke aus Koji kommen
+ Essig- und Milchsäure liegen beide auf Säure; den Unterschied (Essig gegen Sauerbier) macht die Kultur, nicht die Achse
+ Salzig (Gose) kommt über einen Zusatz mit eigener Wirkung

Umsetzung: siehe [Sude.md](Sude.md), Profil (die zehn Achsen); Quellen unter Recherche

## Zielgebiete

+ Ein Zielgebiet ist ein Stil oder ein Rezept: eine Spanne je Achse, ein Name und eine eigene Wirkung
+ Die modernen Bierstile bringen ihre Spannen aus den Kennzahlen mit (siehe [Texte.md](Texte.md), Bierstile); sie liegen fast alle zwischen Malz, Röst und Bitter
+ Darüber hinaus gibt es historische und erfundene Zielgebiete, vor allem auf den Achsen der Aromen: sumerische Biere, Kräuterbiere, Fruchtbiere, Sauerbiere
+ Die Epoche begrenzt sich über die Zutaten, nicht über Regeln: ohne Hopfen bleiben viele moderne Stile außer Reichweite
+ Freie Sude bleiben etwas hinter gefundenen Rezepten zurück, die einen Kniff mitbringen (eine besondere Zutat, ein Verfahren)
+ Nebel: zu Beginn sind die Zielgebiete verborgen, ein Sud deckt eines auf, wenn er es trifft oder ein Rezept es zeigt; über Läufe hinweg bleibt nur, wo ein aufgedecktes Zielgebiet liegt und wie es heißt, als Umriss im Spinnennetz (Wissen, nicht Stärke, siehe [Grundlagen.md](Grundlagen.md), Spiel); den Weg dorthin findet Ninkasi in jedem Lauf mit dessen Zutaten neu
+ Die erste Familie sind die antiken Biere: ein Grundstoff (Malz, Bierbrot, Emmer, Datteln) mit spontaner Gärung oder einer Kultur, die Stellschraube ist vor allem die Säure; süß und malzig heilt schwach LP, sauer füllt schwach MP, dazwischen etwas von beidem; Gewürze geben hier keine Bierwirkung, sondern führen in den Absud
+ Zielgebiete verschiedener Familien dürfen dasselbe Gebiet im Spinnennetz belegen (ein antiker Stil und ein Bier nach dem Reinheitsgebot bis auf Details); welches der Sud trifft, entscheidet die Schule, die Ninkasi am Kessel wählt, und die Bedingungen der Zielgebiete (Kultur, Gärungsart, Schule, Zutaten); ein Gebiet ohne Bedingung ist der Rückfall
+ Liegt ein Sud in mehreren gleichrangigen Zielgebieten, zählt das, in dem er am stärksten wirkt; so schadet ein stärkerer Sud nicht, weil er am Rand eines weiteren Stils landet
+ Bedingungen sind Wissen wie die Zielgebiete: zu Beginn verborgen, aufgedeckt durch einen Treffer oder ein Rezept, danach im Braufenster und im Rezeptbuch zu sehen und über Läufe hinweg Vorwissen in jeder Spielart; ein knapp verfehlter Treffer sagt, woran es lag (etwa an der Hefe), damit das Wissen im Spiel entsteht und nicht im Wiki
+ Die Familien in der Folge der Epochen: antike Biere, mittelalterliche mit Grut, Reinheitsgebot, Craft, die Biere der späten Epochen; daneben Biere außerhalb Europas (Kwass, Chicha, Sake, Hirsebier) und Essig (oft aus einem Fehlschlag, Grundstoff der Säure-Alchemie); sie alle sind Inhalt auf denselben Achsen
+ Die Namen der antiken Zielgebiete kommen von den sumerischen Biersorten: dunkles Bier, süßes dunkles Bier, rötliches Bier, gefiltertes Bier, starkes Bier (nach Powell 1994 bei `sallaberger2012bierbrauen`); ihre Profile sind Erfindung des Spiels

Umsetzung: teilweise, siehe [Sude.md](Sude.md), Zielgebiete und Nebel und Rezepte; Schule am Kessel und Bedingungen siehe [Sude.md](Sude.md), Brauschulen; die weiteren Familien und modernen Stile in Punkt 14

## Wirkung

+ Bier füllt vor allem die Vorräte (LP, MP, PP), mit wenigen Schutzwirkungen seiner Aromen; Zustände, also Stärkungen und Schwächungen, kommen aus dem Absud (siehe Absud)
+ Die Achsen tragen Bedeutung, damit Wirkungen vorhersehbar bleiben: Stärke und Malz heilen LP, Frucht füllt MP, Kräuter stärken Psi und Rausch, Säure füllt MP, reinigt und schützt vor Gift und Krankheit, Röst schützt die Trinkerin über die Zeit vor Feuer (ein Zustand, dessen Name und Stärke mit dem Inhalt kommen), Süße heilt über die Zeit; die Zuordnung ist ein erster Entwurf
+ Säure ist zweischneidig: als gewollte Richtung füllt sie MP bei wenig Alkohol und ist so das Steuer der Magierin (siehe Brauen und Pegel), als Fehler eines schwachen Wurfs führt sie zu Schal und Essig (siehe Gelingen und Verderben); ein Gift der Säure ätzt als Wurf oder Bestreichen Rüstung und Panzer
+ Budget statt Summe: die Stammwürze des Suds ist die Grundlage des Budgets seiner Wirkung, es verteilt sich anteilig auf die Achsen; ein Sud aus wenigen Zutaten wirkt gebündelt und stark, ein vielschichtiger breit und je Achse schwächer
+ Die Wirkung des Zielgebiets gibt es nur, wenn das ganze Profil getroffen ist; das lohnt die Vielschichtigkeit
+ Der Alkohol hebt den Pegel, wie jedes Getränk (siehe [Stoffwechsel.md](Stoffwechsel.md), Pegel)
+ Weitere Wirkungen kommen von Zusätzen (Kräuter und andere Zutaten mit eigenem Effekt), Kulturen, gefundenen Rezepten und Fähigkeiten, die einem Sud Wirkungen geben oder Zielgebiete verstärken; Skills verstärken das Ganze (siehe [Skills.md](Skills.md), Brauen)
+ Spezialbiere wie das Phönixbier sind Sude mit einem besonderen Zusatz

Umsetzung: teilweise, siehe [Sude.md](Sude.md), Wirkung (Süße über die Zeit; Schule, Kultur, Zutaten, Skills, Zustände und Ausrüstung der Brauerin verstärken die Wirkung je Wert, beim Brauen festgeschrieben, dazu die Trinkerin beim Trinken); offen: feste Effekte der Zusätze in Punkt 23, Fähigkeiten, die einen fertigen Sud veredeln, mit den Verzauberungen in Punkt 8, die Zustände für Röst und Säure als Inhalt in Punkt 14, siehe [Systemausbau.md](Systemausbau.md)

## Zutaten

+ Grundstoffe liefern die Stärke: Malz, Brot (Bappir, Kwass), Reis, Mais und Hirse; Zuckerhaltiges (Honig, Datteln, Frucht) ergänzt das Getreide; jeder bringt seine Aromen mit
+ Mälzen kommt nicht als eigenes System: Stärke liefern vermälzte Rohstoffe (Malzsorten, Bierbrot) und Zuckerhaltiges (Honig, Datteln, Frucht), die Ninkasi findet, erbeutet oder kauft; den Röstgrad bringt die Malzsorte mit; unvermälztes Getreide gibt wenig Stärke und bleibt Beigabe, Koji verzuckert es als Kultur
+ Gewürze geben Bittere und Aroma, Hopfen ist eines unter vielen
+ Kräuter bringen neben ihren Beiträgen zu den Achsen oft eine feste Wirkung mit, einen Zustand für die Trinkerin; ein Sud trägt höchstens eine solche Wirkung (Vorbild Breath of the Wild), eine zweite erst mit Kräuter und Würze (göttlich, siehe [Skills.md](Skills.md), Kräuter und Würze) oder der Schule Gruit: Kräuter mit derselben Wirkung verstärken sich, verschiedene: nur die stärkste bleibt (bei Gleichstand die in den Daten zuerst steht), und der Sud wirkt nur über sein Profil; das hält die Regel durchschaubar und passt zu Budget statt Summe
+ Die Gehaltsstufe der festen Wirkung wächst mit dem Anteil der Kräuter je Portion, unter einer Schwelle wirkt sie nicht; die Güte zählt nicht, damit die Vorschau vor dem Wurf stimmt, nur Schalwerden und Säure schwächen sie; die Dauer steht je Wirkung fest, verlängern kann sie erst die Spezialisierung (siehe [Skills.md](Skills.md), Magie, Alchemie)
+ Die Vorschau zeigt die feste Wirkung, warnt, wenn ein Kraut gegen ein stärkeres verliert, und verbirgt sie bei einem unbekannten Kraut
+ Im Absud geben Kräuter und andere Zutaten die Richtung und die Neigung zu Elixier oder Gift (siehe Absud)
+ Kräuter dienen auch dem Kampf, etwa Schafgarbe gegen Blutung, Gagel für die Wut im Nahkampf, Augentrost für Sicht und Fernkampf, Baldrian für die Selbstbeherrschung bei Psi
+ Umfang: eine Handvoll Kräuter im ersten Kapitel, über alle Epochen zwei bis drei Dutzend
+ Rohstoffe werden in der Welt geerntet (Felder, Haine, Pflanzen, siehe [Spielverlauf.md](Spielverlauf.md), Erstes Kapitel); das Sammeln braucht keinen Skill, die Sets der Rohstoffe wirken beim Brauen (siehe [Skills.md](Skills.md), Brauen)

Umsetzung: teilweise, siehe [Sude.md](Sude.md), Profil, Wirkung (Zutaten verstärken die Wirkung, verdünnt nach Stück je Portion; feste Wirkungen der Kräuter als Zusätze) und Absud; offen: Kräuter für den Kampf als Inhalt in Punkt 14, Ernten, Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 23

## Kulturen

+ Mikroorganismen bestimmen die Gärung: wie viel der Stärke zu Alkohol wird, wie viel Alkohol sie verträgt, welche Aromen und Säure sie beitragen und welche Achse sie verstärken
+ Ninkasi beginnt ohne Kultur und braut zuerst spontan; die wilde Hefe trifft sie schon in der ersten Ebene: sie vergärt schwach, verträgt wenig Alkohol und bringt etwas Frucht und Säure
+ Ninkasi gewinnt eine Kultur, wenn sie neben einem Wesen dieser Art steht; Sehen allein bringt nur das Wissen über die Wesenart; töten muss sie es nicht, so bleibt Freundschaft mit Mikroorganismen möglich, und die frühen Mikroorganismen sind langsam genug, dass Ninkasi ihnen davongehen kann; ein getötetes hinterlässt einen Rest, der die Kultur ebenso gibt
+ Alle paar Ebenen treten neue Arten auf, tiefer auch mutierte Formen mit einem oder mehreren Merkmalen (etwa alkoholtolerant, übervergärend, fruchtig, phenolisch, sauer), die die Werte der Kultur verschieben und ihr den Namen geben; jede Form ist eine eigene Kultur, so lohnt die Suche nach seltenen Formen
+ Fundorte sind der zweite Weg, vor allem zu seltenen Kulturen: ein alter Kessel mit Gärrest in der ersten Ebene, alte Flaschen in Schatzkammern
+ Ninkasi trägt von jeder gewonnenen Kultur eine Probe ohne Gewicht; sie verbraucht sich nicht
+ Spontane Gärung braucht keine Probe: sie nimmt die wilde Flora der Ebene, die an jedem Ort anders ist
+ Kulturen verbessern sich durch Gebrauch und mutieren unter kundiger Hand zu neuen Formen (siehe [Skills.md](Skills.md), Hefen und Kulturen)
+ Ideen für die Rollen: übervergärende Hefe (trocken, viel Alkohol, für den Pegel), Brettanomyces (weniger Alkohol, verstärkt die MP), untergärige Hefe (sauber, enge Vorschau), Kveik (gärt heiß und schnell), Milchsäurebakterien (Säure ohne Alkohol), Essigbakterien (Essig), Koji (verzuckert Reis ohne Mälzen), wilde Hefe

Umsetzung: teilweise, siehe [Sude.md](Sude.md), Kulturen (Gewinn neben dem Wesen und am Rest, Formen mit Merkmalen, Proben zum Aufheben), Wirkung (eine Kultur verstärkt Werte ihrer Sude) und Spontane Gärung; offen: Fundorte (Punkt 16), Arbeit in [Systemausbau.md](Systemausbau.md)

## Absud

+ Ein Sud ohne Kultur ist ein Absud: die Magie Ninkasis lenkt seine spontane Gärung, statt Alkohol entsteht Wirkung; kein Alkohol, kein Pegel
+ Bier füllt die Vorräte, der Absud gibt Zustände: Elixiere stärken, Gifte schwächen und schaden über die Zeit, oft geworfen als Fläche; beide lassen sich auch auftragen (siehe Bestreichen)
+ Feuertränke, die ein Gebiet brennen lassen, sind Absude der Richtung Feuer mit dem Pol Gift, geworfen; Feuer wirkt so nur über den Absud, nicht über die Aromen eines Suds
+ Richtung: jede Zutat des Absuds trägt zu Richtungen bei; eine Richtung ist eine Schadensart (Feuer, Säure, Gift) oder ein anderes Feld der Wirkung (Sicht, Geist), alle gleich behandelt und gleich angezeigt; die am stärksten vertretene gibt die eine Wirkung des Absuds, bei Gleichstand die in den Daten zuerst stehende; mehr als eine Wirkung hat ein Absud nicht
+ Jede Richtung hat zwei Pole, Elixier und Gift: Feuer schützt als Elixier vor Brand und stärkt den eigenen Feuerschaden und brennt als Gift über die Zeit; Sicht gibt als Elixier Hellsicht und Fernsicht und als Gift Halluzination und Blindheit; ein Elixier einer Schadensart stärkt auch Zauber dieser Art
+ Mächtigkeit: Nahrung je Fläschchen (Zucker und Stärke gären stark), Güte der Zutaten und Magie; wenige Fläschchen geben einen mächtigen Absud, wie beim Bier
+ Anspruchsvolle Wirkungen: ein mächtiger Absud erreicht einen höheren Grad seines Pols (Immunität statt eines Viertels Widerstand), misslingt aber leichter
+ Absicht: am Kessel wählt Ninkasi Elixier oder Gift; Zutaten neigen zu einem Pol (ein berauschendes Kraut zum Gift), gegen die Neigung ist die Chance schlechter, aber nicht null; Skills verschieben sie
+ Der Wurf hat drei Ausgänge: die Absicht gelingt; sie schlägt um ins Gegenteil mit derselben Richtung und Mächtigkeit; oder der Absud misslingt ganz zu einer trüben Brühe, die eine milde Krankheit setzt, getrunken auf Ninkasi, geworfen auf den Gegner; die Chance des Misslingens ist klein, manche Kräuter heben sie, und jeder Grad über dem ersten hebt sie
+ Absude verderben nicht, weder am Kessel noch im Gepäck; ihr Wagnis ist allein der Wurf
+ Anzeige: kein Spinnennetz, weil keine Mischung zählt, sondern Balken je Richtung mit der führenden hervorgehoben, die Mächtigkeit als Balken mit Zahl und die Chancen der drei Ausgänge
+ Unbekannte Kräuter: Grundstoffe kennt Ninkasi als Göttin des Biers, viele Kräuter nicht; ein unbekanntes Kraut zeigt eine Vermutung, Balken in Richtungen, die auf seine wahre Wirkung hindeuten können oder nicht; mit der Kräuterkunde wird die Vermutung genauer, je nach Schwierigkeit des Krauts; braut Ninkasi mit dem Kraut, kennt sie es; was sie selbst braut, kennt sie immer, das Erkennen des eigenen Gebräus soll keine Pflichtarbeit sein
+ Gefundene Elixiere und Gifte sind unbekannt (siehe [Gegenstaende.md](Gegenstaende.md), Unbekanntes), bis Ninkasi die Sorte selbst gebraut oder benutzt hat
+ Was Ninkasi über Kräuter weiß, bleibt über Läufe hinweg (Wissen, nicht Stärke, siehe [Grundlagen.md](Grundlagen.md), Spiel); die Richtungen der Kräuter stehen fest und werden nicht je Lauf gewürfelt; vorläufig, das Wissen lässt sich noch auf den Lauf beschränken
+ Elixiere und Gifte heben den Pegel nicht; so stützt der Absud die Magierin, die bei leichtem Pegel am besten wirkt
+ Rezepte braucht der Absud nicht: frei gebraut ist jede Richtung erreichbar; gefundene Rezepte bringen wie beim Bier einen Kniff (bessere Chance, mehr Grad, besondere Wirkungen wie den Säureschutz zum Auftragen), nur wenn der Absud gelingt, nicht wenn er umschlägt
+ Ein gelungener freier Absud wird Hausrezept seiner Richtung und seines Pols; ein stärkerer ersetzt es

Umsetzung: teilweise, siehe [Sude.md](Sude.md), Absud und Nebel und Rezepte; offen: Säureschutz zum Auftragen mit dem Bestreichen ([Systemausbau.md](Systemausbau.md), Punkt 8), Güte der Zutaten und Magie als Quellen der Mächtigkeit (Punkt 23)

## Bestreichen

+ Ein Elixier oder Gift lässt sich auf eine Waffe streichen: es wirkt bei jedem Treffer und reicht für einige Treffer (Vorbilder die Öle in The Witcher 3 und die Gifte in Skyrim)
+ Auf Munition reicht ein Fläschchen für einen Teil eines Stapels; die bestrichenen Stücke bilden einen eigenen Stapel
+ Anstriche für Rüstung (der Säureschutz) wirken wie eine Verzauberung; ein Stück trägt mehrere zugleich (siehe [Grundlagen.md](Grundlagen.md), Spielkern)
+ Gezählt wird nach Treffern, nicht nach Zeit; eine Buchhaltung über einzelne Stücke soll es nicht geben
+ Ein Elixier auf der Waffe hilft dem Getroffenen; ein versehentlicher Anstrich lässt sich darum abwischen
+ Das Set Bestreichen macht Anstriche haltbarer und schneller aufgetragen, die Alchemie ihre Wirkung stärker (siehe [Skills.md](Skills.md), Kampf und Magie)

Umsetzung: teilweise, siehe [Gegenstaende.md](Gegenstaende.md), Bestreichen; offen: Anstriche für Rüstung und mehrere zugleich, Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 8


## Gelingen und Verderben

+ Misslingt das Rätsel, trifft der Sud kein Zielgebiet und wird ein schwaches freies Bier
+ Ein Wurf entscheidet, ob der Sud verdirbt; Brauen allgemein, Hygiene, Kessel und Kultur verschieben ihn, spontane Gärung ist riskanter; ein schwacher Wurf schiebt den Sud Richtung Säure, ein verdorbener wird Essig
+ Aus einem verdorbenen Sud kann mit einer Chance ein Gegner hervorgehen, ein Verderber aus dem eigenen Kessel
+ Im Gepäck verdirbt Gebrautes in Stufen: frisch, bei starken Suden vorher reif (die Güte steigt), dann schal, sauer und Essig; jede Stufe wirkt schwächer als die vorige
+ Alkohol, Gewürze, Säure, Güte und Skills verlängern jede Stufe; ein Stapel kippt als Ganzes in die nächste
+ Essig ist kein Abfall, sondern Zutat (Posca, Oxymel)
+ Für den Absud gilt das nicht, er verdirbt nicht (siehe Absud)

Umsetzung: teilweise, siehe [Gegenstaende.md](Gegenstaende.md), Verschleiß, und [Sude.md](Sude.md), Befehl und Reifen und Verderben; offen: Skills verlängern die Stufen, Essig als Zutat für Posca und Oxymel

## Rezepte

+ Zu Beginn kennt Ninkasi kein Rezept; sie findet sie unterwegs
+ Ein gefundenes Rezept zeigt sein Zielgebiet und einen bewährten Weg dorthin und bringt einen Kniff mit; beim ersten Gelingen gibt es EP (siehe [Charakter.md](Charakter.md), EP aus Bewältigtem)
+ Ein Rezept ist ein Punkt im Zielgebiet mit einer Güte nach seinem Abstand zur Mitte, kein eigenes Gebiet; nach Rezept gebraut liegt der Sud eng um diesen Punkt
+ Ein Rezept hält seine Zutaten im Verhältnis zur Zahl der Flaschen; nach Rezept braut, wer für die gewählten Flaschen dasselbe Verhältnis trifft; mit Rezeptur darf eine Zutat einer verwandten weichen
+ Ein gelungener freier Sud wird zum Hausrezept: danach so verlässlich wie ein gefundenes Rezept, aber nicht stärker, außer es trägt Ninkasis eigene Handschrift (siehe [Skills.md](Skills.md), Rezeptur); je Zielgebiet gibt es ein Hausrezept, ein späterer Treffer mit höherer Güte ersetzt es, so werden die Rezepte im Lauf besser
+ Gefundene Rezepte bleiben wertvoll, auch wenn alle Zielgebiete aufgedeckt sind: sie bringen ihren Kniff, die EP beim ersten Gelingen und manche ein eigenes kleines Zielgebiet, das nur mit ihrem Kniff erreichbar ist
+ Das Rezeptbuch hält beide, nur für den Lauf; über Läufe hinweg bleiben allein die aufgedeckten Zielgebiete (siehe Zielgebiete, Nebel)

Umsetzung: teilweise, siehe [Sude.md](Sude.md), Nebel und Rezepte (eigene Zielgebiete über die Bedingung Rezept, Rezepte des Absuds) und [Bedienung.md](Bedienung.md), Fenster (Rezeptbuch); offen: Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 23

## Kessel

+ Kessel sind Orte und Gegenstände: im Hub steht immer einer, auf den Ebenen häufig feste Kessel (etwa in Brauräumen), aber nicht garantiert; ein mobiler Kessel ist früh verlässlich zu finden, aber schwer, das ist eine Abwägung zwischen Last und Freiheit; erst der göttliche Tier von Brauen allgemein löst sie für kleine Sude auf, größere brauchen weiter einen Kessel
+ Tiers nach Material: Holz mit heißen Steinen (Steinbier), Ton (sumerische Tradition, kalt gemaischt und im offenen Gefäß vergoren, ohne Feuer), Kupfer, Bronze, Eisen, Edelstahl; darüber offen
+ Ein mobiler Kessel braut nur, wenn er am Boden steht, nicht im Gepäck: Abstellen und Einpacken kosten je einen Zug, das Gewicht trägt Ninkasi dazwischen
+ Ein besserer Kessel fasst mehr Zutaten und gibt mehr Portionen, verdirbt seltener und erreicht so fernere Zielgebiete

Umsetzung: teilweise, siehe [Sude.md](Sude.md), Befehl (Kessel als Gelände und als Gegenstand, der am Boden steht, mit eigenem Fassungsvermögen; der Braukessel im Hub); offen: Eigenheiten der Materialien (Steinbier im Holzkessel), Arbeit in [Systemausbau.md](Systemausbau.md), Punkt 23

## Getränke

+ Gebraut wird nur Bier im engen Sinn: ein vergorener Sud aus Getreide oder Bierbrot, dessen Stärke Malz oder Koji verzuckert; Zuckerhaltiges, Kräuter und Gewürze dürfen hinein, die Grundlage bleibt Getreide; daneben entstehen am Kessel nur der Absud und, aus Verdorbenem, der Essig
+ Andere Getränke sprengten das Brausystem: Wein, Met, Brand und die Fermente aus Milch, Tee oder Pflanzensaft gibt es nur als Fundstücke, grob nach den Epochen (siehe [Spielverlauf.md](Spielverlauf.md), Epochen und Wertschöpfungskette); sie nützen vor allem Builds aus Psi, die einen hohen Pegel suchen (siehe [Stoffwechsel.md](Stoffwechsel.md), Getränke und Vorräte)

Gebraut, Stoff für Zielgebiete und Rezepte; die Wirkungen sind Ideen des Spiels, keine Aussagen über echte Heilkraft:

| Gebräu | Grundstoff und Kultur | Profil | Idee für die Wirkung |
|:---|:---|:---|:---|
| Kwass, Bappir-Bier | Brot, Hefe | wenig Alkohol, Malz, Säure | Sättigung, LP |
| Chicha, Makgeolli, Sake, Hirsebier | Mais, Reis oder Hirse, Hefe oder Koji | Stärke ohne Malz | LP, Widerstand |
| Gruit-Ale | Malz, Kräuter | Kräuter statt Bitter | Rausch und Psi |
| Sahti | Roggen, Wacholder | Kräuter, Rauch | Wärme, Schutz vor Feuer |
| Posca | Essig, Wasser | Säure | gegen Gift |
| Oxymel | Essig, Honig, Absud | Säure, Süße | Heilung, endet Zustände |
| Aufguss, Absud | Nahrung und Kräuter, ohne Kultur | eine Richtung | Elixiere und Gifte |

Gefunden, nicht gebraut:

| Getränk | Idee für die Wirkung |
|:---|:---|
| Wein, Cider | MP |
| Met, Tej | Heilung über die Zeit |
| Pulque, Palmwein | MP, unberechenbar |
| Kefir, Kumys | Regeneration, gegen Krankheit |
| Kombucha | senkt den Pegel |
| Brand | PP, hebt den Pegel am schnellsten (siehe [Stoffwechsel.md](Stoffwechsel.md), Getränke und Vorräte) |

Umsetzung: teilweise, siehe [Sude.md](Sude.md), Zielgebiete; offen: die Getränke als Inhalt in [Systemausbau.md](Systemausbau.md), Punkt 14

## Inventar

+ Getränke und Kulturen haben eigene Reiter im Inventar, sortier- und filterbar nach Wirkung; die Schnellleiste nimmt die wichtigsten Getränke auf
+ Getränke wiegen, Kulturen nicht
+ Gestapelt wird nur Gleiches: die Portionen eines Suds, Sude mit gleichem Rezept, gleichen gerundeten Stufen, gleicher Güte und gleicher Stufe des Verderbens; freie Sude ohne Rezept sind Einzelstücke, bis sie Hausrezept werden
+ Ein Fass hält viele Portionen eines Suds als Ladungen

Umsetzung: teilweise, siehe [Gegenstaende.md](Gegenstaende.md), Inventar, und [Sude.md](Sude.md), Befehl (gleiche Sude stapeln nach gerundetem Profil, Rezept und Stufe des Verderbens, freie Sude nur mit ihren eigenen Portionen), Reiter für Getränke und Kulturen in [Bedienung.md](Bedienung.md), Fenster (sortierbar nach Wirkung und Menge); offen: Filtern nach Wirkung (mit der Suche in langen Listen, [Systemausbau.md](Systemausbau.md), Punkt 12)

## Brauschulen

Eine Schule wählt Ninkasi am Kessel unter denen, die sie gelernt hat; sie bringt Modifikationen auf Profil und Wirkung (ein höherer Tier oft eine bessere oder andere Wirkung auf denselben Achsen) und entscheidet, welches Zielgebiet ein Sud trifft, wo sich Gebiete überlagern (siehe Zielgebiete).

Die Schulen in [Skills.md](Skills.md), Brauen, Brauschulen sind Sumerische Tradition, Spontane Gärung, Reinheitsgebot und Hopfenstopfen. Weitere Kandidaten, je mit Grundstoff, Kultur und einem Kniff; eine Schule lohnt nur, wo ein eigener Kniff entsteht, was die Sets der Rohstoffe und Kulturen nicht schon leisten:

+ Antike: Steinbier (Holzkessel mit heißen Steinen, Röst und Karamell ohne Darre), ägyptisch (Brot und Datteln), Essig und Arznei (Posca, Oxymel, Absude)
+ Mittelalter: Klosterbrauerei (starke Ales, Reifung besser und schneller), Gruit (Kräuterwirkungen stärker, zwei feste Wirkungen nebeneinander statt einer, mit Kräuter und Würze (göttlich) eine dritte, je nach Stufe kürzer)
+ Neuzeit: Lagerbier (Kälte, verdirbt langsamer), Reinzucht (Kulturen veredeln), Fassreifung (Holz als Aroma)
+ Außerhalb Europas: Koji (Sake, Makgeolli), Andenraum (Chicha), Hirsebier

Umsetzung: teilweise, siehe [Sude.md](Sude.md), Brauschulen (Wahl am Kessel, Profil, Modifikatoren mit dem Tag der Schule, auch auf die Wirkung, Bedingungen); als Skills die Sumerische Tradition mit ihrem Kniff Überfließender Kessel, die Spontane Gärung mit Ausreißern und Launen der Luft und das Reinheitsgebot, streng in den Zutaten, mit Güte über der Obergrenze (siehe [Skills.md](Skills.md), Brauschulen); offen: die übrigen Schulen als Skills und ihre Kniffe, Auswahl in [Skills.md](Skills.md), Brauen, Umsetzung in [Systemausbau.md](Systemausbau.md), Punkt 20

## Brauen und Pegel

+ Wer auf hohen Pegel baut, findet ihn im Brauen: starke Sude aus übervergärenden Hefen, Barley Wine, Eisbock (durch Ausfrieren); gefundener Brand ist der schnellste Weg
+ Kampftrinken macht das Trinken im Kampf schneller und wirksamer, Rauschkraft und Ekstase nutzen den Pegel, Kampfrausch hebt ihn im Kampf selbst (siehe [Skills.md](Skills.md), Stoffwechsel und Pegel); so schöpft eine Psi-Kämpferin ihren Pegel auch dann aus, wenn sie keinen Brand gefunden hat
+ Im ersten Kapitel gibt es noch keinen Brand: eine Psi-Berserkerin muss dort mit ihrem Pegel besser haushalten
+ Die Magierin fährt im Gegensatz dazu ein schmales Fenster bei leichtem Pegel (siehe [Stoffwechsel.md](Stoffwechsel.md), Folgen für Builds): saure Biere füllen MP mit wenig Alkohol und halten sie darin, Elixiere aus dem Absud stärken ohne Pegel, gefundenes Kombucha senkt den Pegel und ist der Schritt zurück

Umsetzung: offen, Arbeit in [Systemausbau.md](Systemausbau.md), Punkte 20 und 23

## Offen

+ Kessel: Bauen und Pflege (Anlagen und Fallen), Tiers über Edelstahl hinaus
+ Ob der Absud MP kostet und wie die Magie seine Mächtigkeit hebt
+ Welche Richtungen der Absud kennt und welche Zustände ihre Pole und Abstufungen ergeben
+ Ob Ninkasi eine Kultur von selbst neben dem Wesen gewinnt oder über einen Befehl "Probe nehmen" mit Zeitkosten, was spannender ist; im Spiel zu prüfen
+ Flüssigkeiten und Lachen in einer eigenen Sitzung (siehe [Systemausbau.md](Systemausbau.md), Punkt 10)
+ Weitere Familien von Zielgebieten nach den antiken: ägyptisch, mittelalterlich, und ihre Zuordnung zu den Epochen
+ Die Zuordnung der Achsen zu Wirkungen, mit dem Inhalt
+ Ob ein Feuertrank das Gelände entzündet oder nur die Wesen im Kreis trifft
+ Umami als eigene Achse, aufgeschoben bis Koji als Inhalt kommt
+ Ob ein Sud ohne Getreide (nur Honig, Datteln oder Frucht) gar nicht erst gebraut werden kann oder nur kein Zielgebiet trifft

## Recherche

+ Potion Craft: [Steam](https://store.steampowered.com/app/1210320/Potion_Craft/), [Gamezebo](https://www.gamezebo.com/walkthroughs/potion-craft-maps/)
+ Atelier: [moegamer zu Rorona](https://moegamer.net/2020/08/28/atelier-rorona-the-alchemist-of-arland-a-new-generation-of-alchemy/), [Prima zu Ryza 2](https://primagames.com/gaming/atelier-ryza-2-crafting-guide)
+ Caves of Qud: [Cooking](https://wiki.cavesofqud.com/wiki/Cooking), [Random cooking effects](https://wiki.cavesofqud.com/wiki/Random_cooking_effects)
+ Brewmaster: [Steam](https://store.steampowered.com/app/1569200/Brewmaster_Beer_Brewing_Simulator/)
+ Altern des Biers: [Review Beer Ageing](https://talcottlab.tamu.edu/wp-content/uploads/sites/108/2020/03/Review-Beer-Ageing.pdf) (vor allem Oxidation, schneller in der Wärme, die Bitterstoffe bauen ab), [All About Beer](https://allaboutbeer.com/article/beer-time/)
+ Sumerisches Bier: [Sallaberger 2012](https://www.assyriologie.uni-muenchen.de/personen/professoren/sallaberger/publ_sallaberger/wasa_2012_bierbrauen.pdf) (nur Gerste und Emmer in den Urkunden, Kaltmaischen ohne Kessel, Trockenbier dida, Sorten nach Powell 1994)
+ Gruit: [Wikipedia](https://en.wikipedia.org/wiki/Gruit), [Honest Food](https://honest-food.net/gruit-herbal-beer) (die Mischung ist umstritten, berauschende Wirkungen nur anekdotisch), [Zythophile](https://zythophile.co.uk/2014/02/28/was-it-ever-gruit-britain-the-herb-ale-tradition) (viel mittelalterliches Ale ohne Kräuter)
+ Absud, Unbekanntes und Bestreichen: [Skyrim Alchemy](https://en.uesp.net/wiki/Skyrim:Alchemy) (Essen und Brauen zeigen die Wirkungen einer Zutat), [Witcher-Substanzen](https://breezewiki.discard.no/witcher/wiki/Substances) (Formeln verlangen Substanzen statt Zutaten), [Zelda Elixir](https://zelda.fandom.com/wiki/Elixir) (Tiere geben die Wirkung, Monsterteile die Dauer, verschiedene Wirkungen heben sich auf, gleiche verstärken sich), [KCD Autobrew](https://kingdomcomedeliverance.wiki.gg/wiki/Autobrew) (Einmal Gelungenes braut sich von selbst, das Fehlen in KCD2 gilt als Pflichtarbeit), [Skyrim Poison](https://en.uesp.net/wiki/Skyrim:Poison) und [BG3 Coatings](https://bg3.wiki/wiki/Coatings) (Gift nach Treffern bzw. nach Runden), [DCSS zum Identifizieren](https://crawl.develz.org/tavern/viewtopic.php?p=343587), [Subnautica Scanner](https://wikily.gg/subnautica/items/scanner/) (Wissen aus der Nähe, im Spiel statt im Wiki)
+ Essig: [Oxymel](https://en.wikipedia.org/wiki/Oxymel) (Arznei schon im hippokratischen Korpus), [Posca](https://en.wikipedia.org/wiki/Posca) (Getränk der Soldaten)
+ Aromenräder: Bier nach Meilgaard ([Abschrift](https://eblong.com/zarf/flavorwheel.html), [Brauwelt](https://brauwelt.com/en/topics/raw-materials/622338-the-beer-aroma-wheel)), Cider nach Long Ashton ([cider.org.uk](https://cider.org.uk/flavour.htm), [Virginia Tech](https://news.vt.edu/articles/2023/03/cals-research-cider-lexicon.html)), Wein nach Noble ([Wine Aroma Wheel](https://www.winearomawheel.com/ann-noble-aroma-wheel.html)), Whisky ([SWRI](https://swri.co.uk/timeline/1979-2), [Whisky Magazine](https://www.whiskymag.com/articles/tasting-wheel/)), Sake ([NRIB 2006](https://www.nrib.go.jp/English/researches/pdf/2006_1.pdf), [NRIB-Begriffe](https://www.nrib.go.jp/English/sake_info/sake-essentials/sensory-evaluation-terms/)), Kombucha ([KBI](https://kombuchabrewers.org/find-your-kombuchas-sensory-profile-with-the-new-flavor-flower/), [Virginia Tech](https://vtechworks.lib.vt.edu/items/dd4cc27b-2217-4208-88bd-89e94a233c70)), Kefir ([Review](https://pmc.ncbi.nlm.nih.gov/articles/PMC7071183/)), Pulque ([QDA](https://idcyta.uanl.mx/index.php/i/article/download/49/44)), Kvas ([Agris](https://agris.fao.org/search/zh/records/64738d2a68b4c299a3f875d2)), Essig ([Getreideessig](https://www.sciencegate.app/document/10.4081/aab.2017.6370)), Honig ([UC Davis](https://honey.ucdavis.edu/news/honey-flavor-and-aroma-wheel-complete)), Tee ([Path of Cha](https://pathofcha.com/pages/tea-flavor-wheel)); gute Familien liegen alle auf den zehn Achsen, Fehlaromen bei Güte und Verderben, Lücken sind Mundgefühl, Umami und Salzig
+ Weitere Gebräue: [Pulque (PMC)](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4928461/), [Mead](https://en.wikipedia.org/wiki/Mead) (Tej), [Fermented Beverages other than Wine and Beer](https://encyclopedia.com/food/encyclopedias-almanacs-transcripts-and-maps/fermented-beverages-other-wine-and-beer) (Sahti, Kwass), [Wine Folly](https://winefolly.com/lifestyle/7-fermented-drinks-from-around-the-world/) und [Tasting Table](https://www.tastingtable.com/1410588/fermented-drinks-need-know/) (Überblick, populär)
