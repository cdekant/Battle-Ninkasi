# Battle Ninkasi - Sude

Stand: 2026-11-28

Zuständig für: `src/systeme/sud.js`, `src/systeme/brauen.js`, `src/systeme/trockenbier.js`, `src/systeme/kulturen.js`, `src/systeme/absud.js`, `src/systeme/rezepte.js`, `src/systeme/reifen.js`, `src/systeme/flora.js`, `src/systeme/brauschulen.js`, `daten/sude.js`

Mitprüfen bei Änderungen: [Brauen.md](Brauen.md), [Gegenstaende.md](Gegenstaende.md), [Bedienung.md](Bedienung.md), [Wesen.md](Wesen.md), [Architektur.md](Architektur.md), [Welt.md](Welt.md)

## Zweck

Das Brausystem in der Logik: wie aus Zutaten, Verfahren und Kultur das Profil eines Suds wird, wann er ein Zielgebiet trifft, was eine Brauschule ändert, wie der Befehl am Kessel abläuft, wie ein Sud als Trockenbier abgefüllt und angerührt wird, was das Getränk beim Trinken wirkt, wie es im Gepäck reift und verdirbt, wie die wilde Flora spontan gärt, wie Ninkasi Kulturen und ihre Formen gewinnt, wie Nebel und Rezeptbuch das Wissen Ninkasis halten und wie ein Sud ohne Kultur zum Absud wird. Das Spieldesign steht in [Brauen.md](Brauen.md), das Fenster zum Brauen in [Bedienung.md](Bedienung.md), Fenster. Jeder Abschnitt nennt Daten, Schnittstellen und Regeln.

## Profil

Daten:

+ Achsen in `regeln.brauen.achsen`, ihre Reihenfolge ist fest: die Kennzahlen `stammwuerze` und `alkohol` in Zehnteln (°Plato bzw. Vol.-%), `bittere` in IBU und `farbe` in EBC wie in `daten/bierstile.js`, dazu die Aromen (`malz`, `roest`, `frucht`, `kraeuter`, `saeure`, `suesse`) als Anteile bis 100; je Achse `{ hoechstens, stufe, unschaerfe }`: `hoechstens` begrenzt die Achse und ist der Maßstab der Anzeige, `stufe` rundet das fertige Profil, `unschaerfe` ist die halbe Breite der Vorschau
+ Zutat am Gegenstand: `zutat: { art: "grundstoff" | "gewuerz", extrakt?, farbe?, bitter?, aromen?, modifikatoren?, zusatz? }`; `extrakt`, `farbe` und `bitter` gelten für ein Stück auf eine Portion, `aromen` sind Anteile bis 100, `modifikatoren` wirken auf die Wirkung, `zusatz` ist eine feste Wirkung (beide siehe Wirkung)
+ Verfahren: `regeln.brauen.maische` (je Art `{ vergaerung, aromen? }`, Punkte der Vergärung und Zuschläge auf Aromen), `regeln.brauen.gewuerz` (je Gabe `{ bitter, aroma }` in Prozent der Beiträge eines Gewürzes), Vorgabe `regeln.brauen.verfahren`
+ Gärung: `regeln.brauen.alkoholJeStammwuerze` (Prozent der vergorenen Stammwürze, die Alkohol werden), `suesseJeRestzucker` (Punkte der Süße je Zehntel °Plato Restzucker, in Prozent)
+ Kultur in `kulturen`: `{ text, vergaerung, vertraegt, aromen?, verderben?, schnellsud?, modifikatoren? }` (`schnellsud` siehe Trockenbier, `modifikatoren` siehe Wirkung); `vergaerung` in Prozent, `vertraegt` ist der höchste Alkohol in Zehnteln Vol.-%, `aromen` kommen zum Profil dazu, `verderben` sind Punkte auf die Chance des Verderbens; die Kulturen eines Wesens stehen in `kulturen: [Schlüssel]` (Proben ohne Gewicht, Schlüssel einer Form, siehe Kulturen)
+ Probe einer Kultur am Gegenstand: `kultur: name`; wer ihn aufhebt, gewinnt die Kultur (siehe Befehl)
+ Die Kultur `spontan` (`SPONTAN` in `src/systeme/sud.js`) ist keine Kultur der Daten, sondern die wilde Flora der Ebene (siehe Spontane Gärung); `kulturdatenVon(daten, kultur, flora)` gibt die Daten der einen (einer Form, siehe Kulturen) oder der anderen; eine Kultur der Daten darf nicht so heißen

Schnittstellen (`src/systeme/sud.js`, reine Rechnung ohne Zustand):

+ `profilBerechnen(daten, { zutaten: [{ typ, menge }], verfahren, kultur, portionen, vertraegt?, flora? })` gibt die Mitte des Profils, `sudRechnen` mit denselben Angaben `{ profil, gaerung }`; `vertraegt` ist der höchste Alkohol der Kultur nach Modifikatoren (Vorgabe der Wert der Kultur)
+ `gaerungBerechnen(daten, { stammwuerze, verfahren, kultur, vertraegt?, flora? })` gibt `{ vergaerung, vergoren, restzucker, alkohol }`
+ `unschaerfeBerechnen(daten, prozent)`, `bereichBerechnen(daten, mitte, unschaerfe)` (je Achse `[unten, oben]`), `profilRunden`, `gueteRunden`, `achsenVon`, `aromaachsenVon`, `KENNZAHLEN`

Regeln:

+ Stammwürze, Farbe und Bittere sind die Summe der Beiträge mal Menge, geteilt durch die Portionen: dieselben Zutaten auf halb so viele Portionen geben einen doppelt so starken Sud
+ Ein Gewürz trägt seine Bittere mit `gewuerz.<gabe>.bitter` Prozent bei und seine Aromen mit `aroma` Prozent: früh gekocht bitter, spät gegeben aromatisch
+ Gärung nach Balling, vereinfacht: die Vergärung ist die der Kultur plus die der Maische (kühl mehr, warm weniger), zwischen 0 und 100; vergärbar ist Stammwürze x Vergärung; vergoren wird davon höchstens so viel, wie für `vertraegt` der Kultur nötig ist (`vertraegt` x 100 / `alkoholJeStammwuerze`); Alkohol = vergoren x `alkoholJeStammwuerze` Prozent
+ Restzucker ist, was vergärbar wäre, aber die Kultur nicht mehr verträgt; er hebt die Süße um Restzucker x `suesseJeRestzucker` Prozent; so werden starke Sude mit einer schwachen Kultur süß; ohne Kultur gärt nichts, Alkohol und Restzucker bleiben 0 (der Befehl macht daraus einen Absud, siehe Absud)
+ Aromen sind das nach Menge gewichtete Mittel der Zutaten, dazu die Aromen der Kultur und der Maische und die Süße aus dem Restzucker; jede Achse bleibt zwischen 0 und `hoechstens`
+ Alles in ganzen Zahlen, abgerundet; gerundet wird kaufmännisch auf `stufe`

## Zielgebiete

Daten:

+ `zielgebiete`: `{ text, familie, spannen: { <achse>: [unten, oben] }, bonus?, effekt?, bedingungen? }`; `text` ist das Hauptwort des Getränks, nicht genannte Achsen sind frei, `bonus` sind Prozent auf das Budget der Wirkung (Vorgabe 100), `effekt` wirkt beim Trinken zusätzlich
+ `bedingungen: { schule?, kultur?, gaerungsart?, nurZutaten?, rezept? }`, je eine nicht leere Liste: Brauschulen, Kulturen (auch "spontan"), Gärungsarten, Tags von Zutaten, gefundene Rezepte
+ Kultur mit `gaerungsart` aus `regeln.brauen.gaerungsarten` (Grundgerüst obergärig, untergärig, gemischt, spontan); Zutaten mit `tags` am Gegenstand (im Probeinhalt `malz`, `getreide`, `brot`, `frucht`, `honig`, `gewuerz`, `kraut`, `essig`)
+ `regeln.brauen.gueteAmRand`, `gueteStufe`, `gueteFrei`

Schnittstellen: `imZielgebiet(profil, zielgebiet)`, `zielgebietFinden(daten, profil, umfeld?)` (gibt `{ name, guete }` oder null), `gueteImZielgebiet(daten, profil, zielgebiet)`, `erreichbareZielgebiete(daten, bereich, namen?)` (für die Vorschau, mit `namen` nur unter diesen); `umfeldDesSuds(eingabe)` gibt `{ schule, kultur, flora, zutaten: [typ], rezept }`, `bedingungenVerfehlt(daten, zielgebiet, umfeld)` gibt `[{ art, verlangt, fremde? }]`, `verfehlteZielgebiete(daten, profil, umfeld)` gibt `[{ name, fehlt }]`, `gaerungsartVon(daten, kultur, flora?)`

Regeln:

+ Ein Profil trifft ein Zielgebiet, wenn jede genannte Achse in ihrer Spanne liegt, Grenzen eingeschlossen, und das Umfeld des Suds alle seine Bedingungen erfüllt; treffen mehrere, geht eines mit Bedingungen einem ohne vor (das ohne ist der Rückfall), dann gewinnt das engste (die kleinste Summe der Breiten in Promille ihrer Achse), bei gleicher Enge das erste der Daten
+ Bedingungen: `schule` die gewählte Brauschule, `kultur` die Kultur ohne die Merkmale ihrer Form, `gaerungsart` die der Kultur (die wilde Flora gärt spontan, eine Kultur ohne Angabe erfüllt keine), `nurZutaten` jede Zutatenart trägt einen der Tags, `rezept` der Sud ist nach einem dieser gefundenen Rezepte gebraut (`eingabe.rezept`, gesetzt von `sudVorbereiten`; beim Anrühren nur mit der Kultur des Rezepts); so hat ein Rezept ein eigenes kleines Zielgebiet, das nur nach ihm erreichbar ist und als bedingtes Gebiet dem Stil darum herum vorgeht
+ Güte eines Treffers: in der Mitte jeder Spanne 100, am Rand `gueteAmRand`, dazwischen linear; es zählt die schlechteste Achse; gespeichert abgerundet auf `gueteStufe`; ein Sud ohne Zielgebiet hat `gueteFrei`
+ Erreichbar ist ein aufgedecktes Zielgebiet, wenn sich der Bereich der Vorschau auf jeder genannten Achse mit seiner Spanne überschneidet (siehe Nebel und Rezepte); die Vorschau nennt dazu, welche Arten von Bedingungen es verfehlt
+ Hinweis: liegt der Punkt eines Suds (die Mitte in der Vorschau) in einem Zielgebiet, dessen Bedingungen er verfehlt, folgt nach dem Sud die Meldung `bedingung_verfehlt { wer, zielgebiet, fehlt: { art, verlangt, fremde? } }` zum ersten solchen Gebiet und seiner ersten fehlenden Bedingung; ist es aufgedeckt, trägt sie das Gebiet und der Text nennt, was es verlangt, sonst ist `zielgebiet` null und der Text sagt nur, woran es liegt, bei den Zutaten mit der ersten, die nicht passt (`bedingungHinweisText` in `src/anzeige/logzeilen.js`); ein verborgenes Gebiet mit der Bedingung `rezept` gibt keinen Hinweis, damit sich ein unbekanntes Rezept nicht verrät (`bedingungHinweis` in `src/systeme/brauschulen.js`, auch für die Vorschau); sonst weist nichts auf Unbekanntes hin

## Brauschulen

Daten:

+ `brauschulen: { <name>: { text, aromen?, modifikatoren? } }` (Grundgerüst leer); `aromen` kommen wie die der Kultur zum Profil, `modifikatoren` wirken auf `brauen.unschaerfe`, `brauen.vertraegt`, `brauen.verderben`, die Wirkung (`brauen.wirkung`, siehe Wirkung) und jeden anderen Wert
+ Am Wesen `brauschulen: [name]`, die Schulen, die es kennt; Ninkasi beginnt ohne

Schnittstellen (`src/systeme/brauschulen.js`):

+ `brauschuleLernen(spiel, wesen, name)` und der Baustein `brauschule_lernen { brauschule }` (Parameterart `brauschule`); Meldungen `brauschule_gelernt` und `brauschule_bekannt` (mit `brauschule`)
+ Modifikatorquelle `brauschulen`: die Modifikatoren der bekannten Schulen, jeder mit dem Namen seiner Schule als Tag; `schulumstaende(schule)` gibt die Umstände der Abfragen beim Brauen (`{ tags: [schule] }`, siehe [Wirkungen.md](Wirkungen.md), Modifikatoren)
+ `bedingungHinweisMelden(spiel, wesen, verfehlt)` (siehe Zielgebiete)

Regeln:

+ Ohne Schule wird frei gebraut wie bisher; eine Schule gilt für den einen Sud, für den sie gewählt ist, und zählt für die Bedingungen der Zielgebiete
+ Die Modifikatoren einer Schule wirken nur beim Brauen und Anrühren mit ihr, weil die Abfragen ihren Tag mitbringen; Skills können Modifikatoren mit demselben Tag beisteuern (siehe [Systemausbau.md](Systemausbau.md), Punkt 20)
+ Der Absud kennt keine Schule

## Befehl

Daten:

+ Kessel am Gelände oder am Gegenstand: `kessel: { portionen, verderben?, unschaerfe?, stueckeJePortion? }`; `portionen` gibt der Kessel höchstens her, `verderben` sind Punkte auf die Chance, `unschaerfe` Prozent der Unschärfe (Vorgabe 100), `stueckeJePortion` so viele Stück Zutaten nimmt er je Portion höchstens (Vorgabe `regeln.brauen.stueckeJePortion`)
+ `regeln.brauen.stueckeJePortion`: so viele Stück Zutaten nimmt ein Kessel ohne eigene Angabe je Portion höchstens
+ Gefäß am Gegenstand: `gefaess: true` (die leere Flasche)
+ `regeln.brauen.verderben` (Chance vor Kessel und Kultur), `schwach: { chance, plus }`, `verderber: { chance, wesen }` (`wesen` null: keiner; das Grundgerüst hat keine Wesen, der Probeinhalt setzt das Essigbakterium über `ergaenzen`), `regeln.brauen.getraenk` und `regeln.brauen.verdorben: { getraenk, achse, plus, guete, stufe }`, `gewichtJePortion`; Zeitkosten `aktionen.brauen`
+ Kultur mit `verderber: name`: dieses Wesen entsteht statt `regeln.brauen.verderber.wesen`

Schnittstellen (`src/systeme/brauen.js`):

+ Befehl `brauen { kessel?: { x, y }, portionen?, zutaten: [{ gegenstandId, menge }], verfahren?: { maische, gewuerz }, kultur?, absicht?, abfuellen?, schule? }`; `schule` eine Brauschule der Brauerin (siehe Brauschulen); ohne Kultur ein Absud (siehe Absud), mit `abfuellen: "trocken"` ein Trockenbier (siehe Trockenbier); ohne `kessel` der erste Kessel neben oder unter der Brauerin (eigenes Feld, dann die Nachbarn zeilenweise; auf einem Feld zuerst das Gelände, dann ein Kessel am Boden, einer im Gepäck zählt nicht); ohne `portionen` so viele, wie Kessel und leere Gefäße erlauben, mindestens 1
+ Ablehnungen: `im_kampf`, `kein_kessel`, `keine_zutaten`, `keine_zutat`, `zu_viel` (mehr, als der Stapel hat), `kessel_voll` (mehr Stück als Portionen x `stueckeJePortion` des Kessels), `zu_viele_portionen` (mehr, als der Kessel hergibt), `kultur_unbekannt`, `schule_unbekannt` (eine Schule, die die Brauerin nicht kennt), `keine_flora` (spontan auf einer Ebene ohne Flora), `keine_gefaesse` (weniger leere Gefäße als Portionen), `ungueltig` (Menge oder Portionen unter 1, dieselbe Zutat zweimal, unbekanntes Verfahren)
+ Meldungen: `gebraut`, `gebraut_getroffen` (mit `zielgebiet`), `gebraut_verdorben`, je mit `wer`, `was` und `anzahl`; `verderber_entsteht` mit `was` und `kessel` (dazu `beschworen` ohne `wer`); danach vielleicht `bedingung_verfehlt` (siehe Zielgebiete)
+ `kesselBei(spiel, wesen, feld?)` gibt `{ x, y, kessel, gelaende }` oder `{ x, y, kessel, gegenstandId }` oder null, `stueckeJePortionIm(daten, kessel)`
+ `sudVorbereiten(spiel, wesen, befehl)` prüft und rechnet die Vorschau (`{ grund }` oder `{ kessel, eingabe, mitte, gaerung, unschaerfe, bereich, erreichbar, fuellung, fassen, portionen, gefaesse }`), ohne Kampf und Gefäße zu prüfen; `fassen` ist die höchste Füllung für diese Portionen, `erreichbar` nennt nur aufgedeckte Zielgebiete, `rezept` den Schlüssel des Rezepts, nach dem gebraut wird, oder null; `verderbenChance`, `sauerChance`, `kesselBei`, `zutatenIm`, `gefaesseIm`
+ Haken `aufgehoben` (siehe [Gegenstaende.md](Gegenstaende.md), Inventar): beim ersten Aufheben einer Zutatenart Wissens-EP über `src/systeme/wissen.js` (siehe [Wesen.md](Wesen.md), Skills und Lernen); Proben von Kulturen siehe Kulturen

Regeln:

+ Vorschau und Befehl rechnen dasselbe; die Unschärfe ist die der Achsen mal `unschaerfe` des Kessels, nach Rezept mal `regeln.brauen.rezeptUnschaerfe` Prozent, mit Modifikatoren auf `brauen.unschaerfe`; `vertraegt` der Kultur mit Modifikatoren auf `brauen.vertraegt`
+ Der Wurf `brauen` setzt je Achse in fester Reihenfolge den Punkt gleichverteilt im Bereich (ohne Wurf, wenn der Bereich ein Punkt ist); danach würfelt `verderben` 1 bis 100: bis zur Chance des Verderbens (`regeln.brauen.verderben` plus Kessel plus Kultur oder Flora, mit Modifikatoren auf `brauen.verderben`, zwischen 0 und 100) verdirbt der Sud, bis zu ihr plus `schwach.chance` (`sauerChance`, höchstens bis 100) steigt seine Achse `verdorben.achse` um `schwach.plus`, bevor das Zielgebiet gesucht wird, darüber gelingt er
+ Spontan gegoren ist die Unschärfe zusätzlich mal `regeln.brauen.spontan.unschaerfe` Prozent
+ Ein verdorbener Sud wird `verdorben.getraenk`, seine Achse `verdorben.achse` steigt um `plus`, er hat die Güte `verdorben.guete`, kein Zielgebiet und beginnt seine Stufen bei `verdorben.stufe`; mit `verderber.chance` entsteht über den Baustein `beschwoeren` ein Verderber auf einem freien Feld neben dem Kessel (`verderberWuerfeln` in `src/systeme/reifen.js`)
+ Zutaten und je Portion ein Gefäß sind verbraucht, in der Reihenfolge des Gepäcks
+ Jede Portion ist ein Gegenstand aus `regeln.brauen.getraenk` mit dem gerundeten Profil in `sud: { profil, zielgebiet, guete, rezept?, charge? }` (`rezept`, wenn ein gefundenes Rezept oder ein Hausrezept sein Zielgebiet traf, sonst `charge`, siehe Nebel und Rezepte), dem Text des getroffenen Zielgebiets, `wirdZu` ihres Gefäßes und dem Gewicht des Gefäßes plus `gewichtJePortion`; gleiche Portionen stapeln, weil sie in allen Komponenten gleich sind (siehe [Gegenstaende.md](Gegenstaende.md), Inventar)
+ Ein Sud kostet `aktionen.brauen`, gebraut wird nur außerhalb des Kampfes (`imKampf`, siehe [Wesen.md](Wesen.md), Kampfzustand)

## Wirkung

Daten:

+ `daten/sude.js` mit `sud` und `sud_verdorben` (trinkbar mit dem Effekt `sud_trinken` aus `daten/effekte.js`) und `essig` (eine Zutat mit Säure 100), `regeln.brauen.budgetProzent`, `wirkungen` (Aromaachse zu einem Wertnamen, sofort, oder zu `{ zustand, prozent }`, über die Zeit), `wirkungOhneAroma`, `pegelProzent`; der Zustand `gestaerkt` (`daten/zustaende.js`, je Welttick 1 LP über den Effekt `gestaerkt_heilen`, jeder Schluck eine eigene Instanz, höchstens 10)
+ Namen der Wirkung: die Werte und Zustände aus `wirkungen`, dann `wirkungOhneAroma` (Grundgerüst `lp`, `gestaerkt`, `mp`, `pp`); Ziele der Modifikatoren beim Brauen `brauen.wirkung` (alle Namen) und `brauen.wirkung.<name>`, beim Trinken `trinken.wirkung` und `trinken.wirkung.<name>`
+ `modifikatoren` an Kultur und Zutat: nur auf `brauen.wirkung` und `brauen.wirkung.<name>`, ohne `tag` und `wenn`; an der Zutat nur `plus` und `prozent`, weil sie verdünnt werden
+ Am Sud `sud.wirkung: { <name>: prozent }`, nur Namen, die nicht 100 sind
+ Zusatz an der Zutat: `zusatz: { zustand, gehalt }`, ein Zustand der Daten mit fester `dauer` und der Gehalt je Stück auf eine Portion; `regeln.brauen.zusatz: { stufen, hoechstens }`, `stufen` sind aufsteigende Schwellen des Gehalts für Stärke 1, 2, 3 usw., `hoechstens` die Zahl der Zustände, die ein Sud trägt, ohne dass sie sich aufheben; Ziele der Modifikatoren beim Brauen `brauen.zusaetze` (auf `hoechstens`, die Schule Gruit +1) und `brauen.zusatzdauer` (Prozent der Dauer, für einen Skill der Spezialisierung, siehe [Systemausbau.md](Systemausbau.md), Punkt 20)
+ Am Sud `sud.zusaetze: { <zustand>: { gehalt, dauer } }`, `dauer` in Zeiteinheiten

Schnittstellen:

+ In `src/systeme/sud.js`: `wirkungBerechnen(daten, sud, trinken?)` gibt `{ mengen: { <wert>: menge }, zustaende: [{ zustand, menge }], pegel, effekte, zusaetze: [{ zustand, staerke, dauer }] }`, `trinken` sind die Prozente der Trinkerin; `wirkungsnamenVon(daten)`, `WIRKUNG_BRAUEN`, `WIRKUNG_TRINKEN`, `wirkungsziele(praefix, name)`, `zutatenModifikatoren(daten, zutaten, portionen)`, `zusatzGehalte(daten, zutaten, portionen)` (`{ <zustand>: gehalt }`), `zusatzStaerke(daten, gehalt)`, `wirkungsTagsBeimBrauen(daten, { schule, kultur, zutaten, zielgebiet })`, `zielgebietTags(daten, zielgebiet)`
+ In `src/systeme/brauen.js`: `wirkungDerBrauerin(spiel, wesen, { schule, kultur, zutaten, zielgebiet?, zusatz })`, `zusaetzeDerBrauerin(spiel, wesen, { schule, kultur, zutaten, zielgebiet?, gehalte })`, `wirkungDerTrinkerin(spiel, wesen, sud)`, `wirkungFestschreiben(spiel, wesen, sud, umfeld)` (mit `zusatz` und `gehalte` im Umfeld), `kulturModifikatoren(kulturdaten)`; `sudVorbereiten` gibt dazu `wirkung` (die Prozente ohne Zielgebiet), `zusatz` (die Modifikatoren von Kultur und Zutaten), `gehalte` und `zusaetze` (was die Brauerin festschreiben würde)
+ Baustein `sud_wirken` (ohne Parameter) liest den Sud aus der Ablage des Effekts, `kontext.werte.sud`, die das Trinken setzt (siehe [Gegenstaende.md](Gegenstaende.md), Inventar)

Regeln:

+ Budget = Stammwürze x `budgetProzent` x Güte x (`bonus` des Zielgebiets plus `kniff.bonus` des Rezepts in `sud.rezept`) x `wirkung` der Stufe in `sud.stufe`, abgerundet
+ Das Budget verteilt sich anteilig nach den Aromen auf die Wirkungen aus `wirkungen` (Malz heilt LP sofort, Frucht und Säure füllen MP, Kräuter PP); Aromen ohne Eintrag (Röst) wirken noch nichts; ein Sud ohne Aroma gibt alles an `wirkungOhneAroma`
+ Eine Wirkung über die Zeit: der Anteil mal `prozent` ist die Menge (Süße: 150 %); beim Trinken setzt `sud_wirken` den Zustand für genau so viele Weltticks (Dauer Menge x 100 + 1, damit auch der letzte Takt wirkt, wann immer getrunken wird)
+ Verstärkt: je Name die Menge mal `sud.wirkung` mal die Prozente der Trinkerin, einmal abgerundet, nicht unter 0; was 0 wird, fällt weg; Pegel und Effekte bleiben unberührt
+ Festgeschrieben beim Brauen und Anrühren, nach dem Wurf mit dem getroffenen Zielgebiet: je Name die Modifikatoren der Brauerin auf `brauen.wirkung` und `brauen.wirkung.<name>` (Schule, Skills, Zustände, Ausrüstung, eigene) zusammen mit denen der Kultur oder Form und der Zutaten, verrechnet auf 100 wie jeder Modifikator (siehe [Wirkungen.md](Wirkungen.md), Modifikatoren); so wirkt ein Sud gleich, wer ihn auch trinkt, und behält seine Wirkung, wenn die Brauerin eine Schule vergisst
+ Tags der Abfrage beim Brauen: die Schule, die Kultur ohne die Merkmale ihrer Form (oder `spontan`), die Tags der Zutaten, Name und Familie des getroffenen Zielgebiets; die Vorschau kennt das Zielgebiet noch nicht und rechnet ohne
+ Verdünnt: der Betrag eines Modifikators an einer Zutat zählt mal Stück durch Portionen, zur Null hin gerundet; ein Betrag 0 fällt weg
+ Die Trinkerin: beim Trinken wirken ihre Modifikatoren auf `trinken.wirkung` und `trinken.wirkung.<name>` mit Name und Familie des Zielgebiets als Tags (für Kampftrinken über `wenn: im_kampf`, siehe [Skills.md](Skills.md), Kampftrinken)
+ Portionen mit verschiedener `sud.wirkung` stapeln nicht, weil sie sich in einer Komponente unterscheiden
+ Geheilt wird über den Baustein `heilen`, Zustände über `zustand_setzen`, der Pegel steigt über `wert_aendern` um Alkohol x `pegelProzent`; danach wirken der Effekt des Zielgebiets und der des Kniffs mit demselben Kontext, zuletzt setzt `zustand_setzen` die Zusätze mit Stärke und Dauer
+ Zusätze (Spieldesign in [Brauen.md](Brauen.md), Zutaten): Gehalt je Zustand = Summe aus `gehalt` x Stück, durch die Portionen abgerundet; derselbe Zustand aus mehreren Kräutern zählt zusammen; trägt der Sud mehr Zustände als `brauen.zusaetze` (Vorgabe `hoechstens`), heben sich alle auf und er trägt keinen
+ Festgeschrieben beim Brauen und Anrühren mit den Tags der Abfrage wie bei der Wirkung: je Zustand der Gehalt und die Dauer des Zustands mal `brauen.zusatzdauer` Prozent; die Güte zählt nicht, damit die Vorschau vor dem Wurf stimmt
+ Beim Trinken: Gehalt mal `wirkung` der Stufe in `sud.stufe` (abgerundet) gibt die Stärke, so viele Schwellen aus `stufen`, wie er erreicht; ohne Stärke fällt der Zusatz weg; ein schaler oder saurer Sud wirkt so schwächer
+ Portionen mit verschiedenen `sud.zusaetze` stapeln nicht

## Reifen und Verderben

Daten:

+ `regeln.brauen.stufen`: `[{ name, wirkung, abStammwuerze?, saeure?, adjektiv? }]` in ihrer Reihenfolge (Probe: frisch 100, reif 110 ab 16 °P, schal 80, sauer 60 mit +20 Säure); `wirkung` in Prozent des Budgets, `adjektiv` steht am Getränk
+ `regeln.brauen.essig`: der Gegenstand nach der letzten Stufe
+ `regeln.brauen.reifen: { grund, gewichte: { <achse>: gewicht }, guete, hoechstens }`
+ Am Getränk: `sud.stufe`, `verdirbt: { nach }` (Dauer jeder Stufe), `verdirbtUm` und die Komponente `adjektive` (siehe [Gegenstaende.md](Gegenstaende.md), Verschleiß)

Schnittstellen (`src/systeme/reifen.js`): `dauerDerStufen(spiel, wesen, sud)`, `stufenBeginnen(spiel, wesen, getraenk, verdorben)`, `stufeVon(daten, name)`, `verderberWuerfeln(spiel, kessel, kultur)`; Eintrag `sud` im Register `verderben`; Meldung `verdorben` mit `was` (vorher) und `wird` (nachher)

Regeln:

+ Dauer jeder Stufe = `grund` x (100 + Zuschlag) Prozent, höchstens `hoechstens` Prozent; Zuschlag = Summe über `gewichte` von Wert der Achse x Gewicht / 100, dazu Güte x `guete` / 100; Modifikatoren auf `brauen.haltbarkeit` an der Brauerin; einmal beim Brauen gerechnet
+ Ein gelungener Sud beginnt bei der ersten Stufe, ein verdorbener bei `verdorben.stufe`; zur Zeit `verdirbtUm` rückt er zur nächsten Stufe, die er erreicht (eine Stufe mit `abStammwuerze` überspringt ein schwächerer Sud), bekommt deren Säure und Adjektiv und eine neue Dauer; im Gepäck wird er neu einsortiert und fließt in einen gleichen Stapel
+ Nach der letzten Stufe wird er zu `essig`, mit derselben Anzahl
+ Stapeln, Abspalten und das Ruhen auf verlassenen Ebenen folgen dem Verderben der Gegenstände; Portionen stapeln nur in derselben Stufe

## Trockenbier

Daten:

+ `regeln.brauen.trockenbier: { gegenstand, haltbarkeit, muffig, anruehren: { imKampfAb, imKampf: { <schnellsud>: prozent }, hitzeProzent } }`; `gegenstand` ist stapelbar, nicht trinkbar und ohne `verdirbt` (Grundgerüst `trockenbier` in `daten/sude.js`), `muffig` ein Adjektiv; Zeitkosten `aktionen.anruehren`
+ Am Stück: `trockenbier: { wuerze, maische, zutaten, kessel?, rezept?, schule?, modifikatoren?, gehalte?, muffig? }`; `wuerze` ist das gerundete Profil ohne Gärung (Alkohol 0), `maische` die Maische des Suds, `zutaten` seine Zutatenarten und `schule` die Brauschule am Kessel (beide für die Bedingungen beim Anrühren, die Schule auch für ihre Modifikatoren), `kessel` die Punkte des Kessels auf das Verderben, `rezept` ein gefundenes Rezept, dem nur die Kultur fehlt, `modifikatoren` die der Zutaten auf die Wirkung, verdünnt wie am Kessel, `gehalte` die der Zusätze (beide siehe Wirkung)
+ Kultur mit `schnellsud` (ganze Zahl ab 0, Kveik 1); Kampfwert `schnellsud` (siehe [Wesen.md](Wesen.md), Kampfwerte); Gelände mit `hitze: true` (im Probeinhalt die Wandfackel)

Schnittstellen (`src/systeme/trockenbier.js`):

+ Befehl `brauen` mit `abfuellen: "trocken"` und ohne Kultur (`ABFUELLEN` in `src/systeme/brauen.js`, Vorgabe `gefaesse`; mit Kultur `ungueltig`); `sudVorbereiten` gibt dann `{ art: "trockenbier", kessel, eingabe, mitte, unschaerfe, bereich, fuellung, fassen, portionen, gefaesse, rezept }`, `rezept` aus `rezeptFuerTrockenbier` (`src/systeme/rezepte.js`); Meldung `abgefuellt_trocken` mit `wer`, `was` und `anzahl`
+ Befehl `anruehren { gegenstandId, kultur }`; Ablehnungen `kein_trockenbier`, `kultur_unbekannt`, `keine_flora`, `keine_gefaesse`, `im_kampf_anruehren`, `ungueltig`; Meldungen `angeruehrt`, `angeruehrt_getroffen` (mit `zielgebiet`), `angeruehrt_verdorben`, je mit `wer` und `was`
+ `anruehrenVorbereiten(spiel, wesen, befehl)` (`{ grund }` oder `{ trockenbier, kultur, kulturdaten, flora, zeit }`), `anruehrenZeit`, `schnellsudVon(spiel, wesen, kulturdaten?)`, `hitzeNahe`, `verderbenBeimAnruehren`, `trockenbierIm`, `trockenbierAbfuellen`; Eintrag `trockenbier` im Register `verderben`
+ In `src/systeme/sud.js`: `wuerzeVergaeren(daten, wuerze, { maische, kultur, vertraegt, flora })` gibt `{ profil, gaerung }`; in `src/systeme/brauen.js`: `ergebnisAusPunkt(spiel, punkt, { verderben, sauer, rezept?, verdorben? })`, gemeinsam für Kessel und Anrühren

Regeln:

+ Abfüllen: gebraut wird am Kessel wie ein Sud, nur außerhalb des Kampfes, mit derselben Unschärfe (nach Rezept eng); der Wurf `brauen` setzt den Punkt, Alkohol bleibt 0; Zutaten sind verbraucht, Gefäße nicht; je Portion ein Stück, gleiche stapeln; kein Wurf auf Verderben, kein Verderber, kein Hausrezept, keine EP
+ Haltbarkeit: nach `haltbarkeit` Zeiteinheiten wird ein Stück einmal muffig (`trockenbier.muffig`, Adjektiv `muffig`, Meldung `verdorben`) und verdirbt danach nicht weiter; Stapel und das Ruhen auf verlassenen Ebenen folgen dem Verderben der Gegenstände
+ Anrühren: verbraucht ein Stück und ein leeres Gefäß, ohne Kessel; die Kultur vergärt die Würze ohne Wurf (`gaerungBerechnen` mit der gespeicherten Maische, dazu die Aromen der Kultur und die Süße aus dem Restzucker), `vertraegt` mit Modifikatoren auf `brauen.vertraegt`; dann der Wurf `verderben` wie am Kessel mit der Chance `regeln.brauen.verderben` plus `kessel` plus Kultur (Modifikatoren auf `brauen.verderben`), ohne Verderber; muffiges Trockenbier gibt ohne Wurf einen verdorbenen Sud
+ Ein Treffer deckt sein Zielgebiet auf; der Kniff des Rezepts wirkt, wenn mit dessen Kultur angerührt wird und das Zielgebiet trifft; die Anrührerin schreibt die Wirkung und die Zusätze fest wie eine Brauerin, mit den Modifikatoren der Kultur und den gespeicherten der Zutaten und Gehalten (siehe Wirkung); das Getränk reift und verdirbt wie jeder Sud (siehe Reifen und Verderben)
+ Zeit: außerhalb des Kampfes `aktionen.anruehren`; im Kampf erst, wenn der Schnellsud `imKampfAb` erreicht, dann `imKampf` des höchsten Eintrags bis zum Schnellsud Prozent davon (Probe: ab 2 doppelte Zeit, ab 3 die gewöhnliche); Hitze (ein brennendes Feld oder Gelände mit `hitze` auf dem eigenen Feld oder daneben) mal `hitzeProzent`
+ Schnellsud = Kampfwert `schnellsud` mit Modifikatoren (die Brauskills setzen ihn später, Punkt 20) plus `schnellsud` der Kultur

## Kulturen

Daten:

+ Quelle: ein Wesen mit `kultur: name` (eine Kultur der Daten); seine Form folgt aus seinen Merkmalen
+ Merkmal: ein Zustand mit `kulturmerkmal: [{ art, ... }]` (siehe [Wirkungen.md](Wirkungen.md), Zustände), meist als Affix der Population (siehe [Welt.md](Welt.md), Ebenen); er verändert das Wesen mit seinen Modifikatoren wie jeder Zustand und die Kultur mit seinen Änderungen, sein Adjektiv steht vor ihrem Namen
+ Änderungsarten im Register `kulturaenderungen` als `{ anwenden(kultur, aenderung), pruefen(aenderung, { aromaachsen, wirkungsmodifikatorPruefen }) }`: `plus` (`{ feld: "vergaerung" | "vertraegt" | "verderben" | "schnellsud", wert }`, `vergaerung` bleibt 0 bis 100, `vertraegt` und `schnellsud` ab 0), `aroma` (`{ achse, wert }` auf eine Aromaachse, ab 0) und `modifikator` (`{ modifikator: { ziel, art, betrag } }` kommt zu den `modifikatoren` der Kultur, siehe Wirkung)
+ `regeln.brauen.rest`: der Gegenstand, den eine gestorbene Quelle hinterlässt, oder null (Grundgerüst); er bekommt beim Tod `kultur` mit ihrer Form
+ Sammlerin: ein Wesen mit `kulturen: [Schlüssel]`; Ninkasi beginnt mit `kulturen: []` (`daten/ninkasi.js`)
+ Texte der Kulturen sind Hauptwörter, damit die Adjektive der Merkmale davor stehen (siehe [Texte.md](Texte.md), Grammatik)

Schnittstellen:

+ In `src/systeme/sud.js` (reine Rechnung): `FORMTRENNER` (`~`), `formSchluessel(kultur, merkmale)`, `formTeile(schluessel)`, `kulturdatenAufloesen(daten, schluessel)`, `kulturBezug(daten, schluessel)` (`{ name, text, adjektive? }` für Meldungen und Anzeige)
+ In `src/systeme/kulturen.js`: `kulturformVon(spiel, wesen)` (Form einer Quelle oder null), `kulturGewinnen(spiel, wesen, schluessel, { still })` (true, wenn neu); Haken `zug_ende`, `nach_tod` und `aufgehoben`
+ Meldungen `kultur_gewonnen` und `kultur_bekannt` mit `wer` und `kultur` (Bezug); Wissens-EP über `kulturGebucht` in `src/systeme/wissen.js`

Regeln:

+ Schlüssel einer Form: die Kultur, dann ihre Merkmale sortiert und ohne doppelte, mit `~` verbunden (`wilde_hefe~sauer~uebervergaerend`); ohne Merkmale nur der Name der Kultur; Namen von Kulturen und Merkmalen dürfen `~` nicht enthalten
+ Die Daten einer Form sind die der Kultur mit den Änderungen aller Merkmale in der Reihenfolge des Schlüssels; jede Form ist eine eigene Kultur, im Befehl, in Rezepten und im Wissen
+ Neben dem Wesen: am Ende jedes Zugs der Sammlerin gewinnt sie die Formen aller Quellen auf den acht Nachbarfeldern, am Ende jedes Zugs einer Quelle gewinnt jede Sammlerin daneben ihre Form; ohne Wahrnehmung; eine schon bekannte Form bleibt still
+ Rest: stirbt eine Quelle und gibt es `regeln.brauen.rest`, entsteht auf ihrem letzten Feld der Rest mit ihrer Form
+ Probe aufheben: ein Gegenstand mit `kultur` gibt sie jedem Wesen, das ihn aufhebt, und vergeht; eine bekannte gibt `kultur_bekannt`
+ Wissens-EP: je Form einmal im Lauf (siehe [Wesen.md](Wesen.md), Skills und Lernen)

## Spontane Gärung

Daten: `regeln.brauen.spontan: { vergaerung, vertraegt, verderben, aromen: { <achse>: spanne }, unschaerfe }`, je Wert eine Spanne `[unten, oben]`; an der Ebene `ebene.flora: { vergaerung, vertraegt, verderben, aromen }`, aufgebaut wie eine Kultur

Schnittstellen (`src/systeme/flora.js`): Ebenenschritt `flora` (in `regeln.ebenen.schritteErzeugt`, siehe [Welt.md](Welt.md), Ebenen), `floraWuerfeln(spontan, zufall)`

Regeln:

+ Jede erzeugte Ebene würfelt ihre Flora aus den Spannen, mit dem Zufall `flora` des Baus, wiederholbar je Startwert und Tiefe; Ebenen mit fester Karte (Hub, Testkammer, Arenen) haben keine
+ Mit der Kultur `spontan` gärt der Sud mit der Flora wie mit einer Kultur (Vergärung, Verträglichkeit, Aromen, Punkte auf das Verderben); die Vorschau ist um `unschaerfe` Prozent breiter

## Nebel und Rezepte

Daten:

+ `rezepte` (gefundene Rezepte): `{ text, zielgebiet, portionen, zutaten: [{ typ, menge }], verfahren: { maische, gewuerz }, kultur, schule?, kniff?: { bonus?, effekt? }, ep }`; die Mengen gelten für `portionen` Portionen, `bonus` sind Prozentpunkte auf das Budget, `ep` freie EP beim ersten Gelingen
+ Rezepte des Absuds in derselben Tabelle: `{ text, richtung, pol, portionen, zutaten, kniff?: { absicht?, misslingen?, staerke?, effekt? }, ep }` ohne `zielgebiet`, `verfahren`, `kultur` und `schule`; `absicht` und `misslingen` sind Punkte auf deren Grund, `staerke` Stufen auf die Stärke (siehe Absud)
+ `regeln.brauen.rezeptUnschaerfe` (Prozent der Unschärfe nach Rezept)
+ Im Zustand: `zustand.wissen.zielgebiete: [name]` (aufgedeckt, in der Reihenfolge des Findens) und das Rezeptbuch `zustand.rezepte: { <schluessel>: { art: "gefunden" | "haus", zielgebiet, portionen, zutaten, verfahren, kultur, schule?, punkt, guete, gelungen } }`, Schlüssel der Name des gefundenen Rezepts oder `haus:<zielgebiet>`; `punkt` ist die gerundete Mitte des Profils, `guete` ihre Güte im Zielgebiet (0 außerhalb); ein Rezept des Absuds steht dort als `{ art, richtung, pol, portionen, zutaten, gelungen }`, ein Hausrezept des Absuds dazu mit `staerke` und `gelingt` (Chance in Prozent) unter `haus:absud:<richtung>:<pol>`
+ Startoption `optionen.vorwissen.zielgebiete` (siehe [Architektur.md](Architektur.md), Speichern)

Schnittstellen (`src/systeme/rezepte.js`):

+ `aufgedeckteZielgebiete(spiel)`, `zielgebietAufdecken(spiel, wesen, name, wie)` (`wie` "getroffen" oder "rezept"; Meldung `zielgebiet_entdeckt` mit `wer`, `zielgebiet`, `wie`, nur beim ersten Mal)
+ `nachRezept(rezept, eingabe)`, `nachAbsudRezept(rezept, eingabe)`, `istAbsudRezept(rezept)`, `rezeptFinden(spiel, eingabe, passt?)` (Schlüssel oder null; `passt` ist `nachRezept`, Vorgabe, oder `nachAbsudRezept`), `kniffVon(spiel, schluessel)` (nur gefundene haben einen), `absudRezeptRechnen(spiel, wesen, schluessel)` (die Rechnung des Absuds für das Wesen heute, für Rezeptbuch und Rezeptliste), `zutatenNachArt(zutaten)`
+ `rezeptEintragen(spiel, name)` trägt ein gefundenes Rezept still ins Buch (ohne Meldung, ohne Aufdecken; false, wenn es dort steht), `rezeptLernen(spiel, wesen, name)` und der Baustein `rezept_lernen { rezept }` (Parameterart `rezept`); Meldungen `rezept_gelernt` (mit `rezept` und `zielgebiet`) und `rezept_bekannt`
+ `nachDemSud(spiel, wesen, vorbereitet, zielgebiet)`, aufgerufen vom Befehl `brauen` nach jedem Treffer, gibt den Schlüssel des Hausrezepts, wenn der Sud eines wurde, sonst null; Meldungen `hausrezept` und `hausrezept_besser` (mit `zielgebiet`); freie EP mit der Quelle `rezept`
+ `nachDemAbsud(spiel, wesen, vorbereitet)`, aufgerufen nach jedem gelungenen Absud; Meldungen `hausrezept_absud` und `hausrezept_absud_besser` (mit `was`, dem Getränk)
+ Register `laufbeginn`: das Vorwissen

Regeln:

+ Zu Beginn sind die Zielgebiete aus dem Vorwissen aufgedeckt, nur solche, die es gibt, jedes einmal; in der Spielart "allmaechtig" alle
+ Ein Treffer beim Brauen deckt sein Zielgebiet auf, ein gelerntes Rezept das seine; nur für Ninkasi
+ Die Bedingungen eines Zielgebiets teilen seinen Nebel: wer es aufgedeckt hat, durch einen Treffer (der sie erfüllt) oder ein Rezept (das sie nennt), kennt sie, auch als Vorwissen in späteren Läufen; ein eigenes Wissen über Bedingungen gibt es nicht
+ Nach Rezept ist ein Sud, wenn Kultur, Schule (ohne Angabe keine), Maische und Gewürzgabe gleich sind, dieselben Zutatenarten drin sind (Stapel derselben Art zählen zusammen) und für jede Zutat Menge x Rezeptportionen = Rezeptmenge x Portionen gilt; das gefundene Rezept geht dem Hausrezept vor
+ Trifft ein Sud nach Rezept dessen Zielgebiet, trägt jede Portion `sud.rezept` und stapelt nur mit Portionen desselben Rezepts; der Kniff wirkt nur bei einem gefundenen
+ Ein freier Sud (ohne Rezept, nach einem Rezept daneben, verdorben, angerührtes Trockenbier ebenso) trägt statt dessen `sud.charge`, die Nummer seines Brauvorgangs aus dem Zähler `zustand.letzteCharge` (ab 1), und stapelt nur mit seinen eigenen Portionen; wird er Hausrezept, trägt sein Stapel danach dessen Schlüssel statt der Charge
+ Ein Rezept, dessen Zielgebiet die Bedingung `rezept` ohne es selbst trägt, ist ein Fehler der Datenprüfung
+ Das erste Gelingen eines gefundenen Rezepts (Treffer seines Zielgebiets nach Rezept) gibt einmal `ep` als freie EP; gebunden erst mit den Brauskills (siehe [Systemausbau.md](Systemausbau.md), Punkt 23)
+ Hausrezept: ein Treffer ohne Rezept, nicht verdorben, dessen Mitte im Zielgebiet liegt, wird Hausrezept seines Zielgebiets, wenn es dort keines gibt oder die Güte seiner Mitte höher ist; verglichen wird die Mitte, nicht der Wurf; Hausrezepte haben keinen Kniff und bringen keine EP
+ Ein Rezept des Absuds deckt kein Zielgebiet auf; nach ihm ist ein Absud (ohne Kultur), dessen Absicht sein Pol ist und dessen Zutaten im Verhältnis wie beim Bier stimmen; das gefundene geht dem Hausrezept vor
+ Hausrezept des Absuds: ein gelungener Absud ohne Rezept wird Hausrezept seiner Richtung und seines Pols, wenn es dort keines gibt, er stärker ist oder bei gleicher Stärke eine höhere Chance zu gelingen hat; umgeschlagen oder misslungen gibt keines
+ Die Datenprüfung verlangt von einem Rezept des Absuds eine Richtung der Daten, einen Pol, keine Felder des Biers und Zutaten, deren führende Richtung (wie in der Rechnung, bei Gleichstand die erste der Daten) seine ist; ein Zielgebiet kann es nicht als Bedingung nennen
+ Das Rezeptbuch gilt nur im Lauf; über Läufe hinweg bleiben nur die aufgedeckten Zielgebiete (Zähler `entdeckt.<name>` der Chronik, siehe [Architektur.md](Architektur.md), Speichern)

## Absud

Daten:

+ `absudrichtungen`: `{ text, elixier: { stufen }, gift: { stufen } }`, `stufen: [{ ab, zustand, misslingen? }]` mit steigendem `ab`, die erste ab 1; die Reihenfolge der Daten entscheidet bei Gleichstand; alle Richtungen gleich, ob Schadensart oder anderes Feld der Wirkung (Spieldesign in [Brauen.md](Brauen.md), Absud)
+ Zutat: `zutat.richtungen: { <richtung>: punkte }` je Stück, `neigung` (Punkte je Stück, plus zum Elixier, minus zum Gift), `misslingen` (Punkte, je Zutatenart einmal), `schwierigkeit` (das Kraut ist zu Beginn unbekannt)
+ Getränk: `absud: { richtung, pol, staerke, rezept? }` am Gegenstand (`rezept` ein gefundenes Rezept, nach dem er gelang; so stapelt er nur mit Portionen desselben Rezepts), je Richtung und Pol genau ein Typ (gefundene mit Stärke 1), trinkbar mit dem Effekt `absud_trinken`, geworfen `absud_zerspringt` (Kreis mit Radius 1, `daten/effekte.js`); die trübe Brühe `bruehe` (`regeln.brauen.absud.misslungen`, `daten/sude.js`) setzt getrunken oder geworfen den Zustand `unwohl`
+ `regeln.brauen.absud: { maechtigkeitProzent, staerkeJe, hoechstStaerke, dauer, absicht: { grund, mindestens, hoechstens }, misslingen, misslungen, adjektive: { <stärke>: adjektiv }, vermutung: { grund } }`
+ Kampfwert `kraeuterkunde` (siehe [Wesen.md](Wesen.md), Kampfwerte); im Zustand `zustand.wissen.kraeuter: [typ]`; Startoption `optionen.vorwissen.kraeuter` (siehe [Architektur.md](Architektur.md), Speichern)

Schnittstellen (`src/systeme/absud.js`):

+ `absudVorbereiten(spiel, wesen, { zutaten, portionen, absicht }, { kniff?, nachRezept? })` gibt `{ wahr, vermutet, unbekannt }`, je Rechnung (`absudRechnen(spiel, wesen, eingabe, beitragVon, kniff?)`, `wahreBeitraege(spiel, typ)`) `{ punkte, fuehrend, maechtigkeit, staerke, absicht, stufe, chancen: { gelungen, umgeschlagen, misslungen } }`; `sudVorbereiten` gibt ohne Kultur `{ art: "absud", kessel, eingabe, wahr, vermutet, unbekannt, fuellung, fassen, portionen, gefaesse, rezept }` mit dem Schlüssel eines Rezepts des Absuds im Buch oder null (siehe Befehl)
+ `zutatImAbsud(spiel, wesen, typ)` (die Beiträge, wie Ninkasi sie sieht, mit `vermutet`), `krautUnbekannt`, `krautKennenlernen` (Meldung `kraut_erkannt` mit `wer` und `was`), `stufeDesPols`, `getraenkFuer`, `ausgangWuerfeln`, `POLE`, `gegenpol`, `kraeuterkundeVon`
+ Befehl `brauen` mit `kultur: null` und `absicht` (`"elixier"`, Vorgabe, oder `"gift"`, sonst `ungueltig`); Meldungen `absud_gelungen`, `absud_umgeschlagen`, `absud_misslungen` mit `wer`, `was` und `anzahl`
+ Baustein `absud_wirken` (ohne Parameter) liest `kontext.werte.absud` und wirkt nach einem gefundenen Rezept auch den Effekt seines Kniffs, die Trinken und Werfen setzen (siehe [Gegenstaende.md](Gegenstaende.md), Inventar); Haken `gegenstand_benutzt`: wer einen Absud wirft, erkennt die Sorte; Register `laufbeginn`: das Vorwissen der Kräuter

Regeln:

+ Punkte je Richtung = Punkte der Zutat mal Menge, zusammengezählt; es führt die Richtung mit den meisten, bei Gleichstand die erste der Daten
+ Mächtigkeit = Extrakt aller Zutaten durch die Portionen mal `maechtigkeitProzent`, mit Modifikatoren auf `brauen.maechtigkeit`; Stärke = Mächtigkeit durch `staerkeJe`, zwischen 1 und `hoechstStaerke`
+ Chance der Absicht = `absicht.grund` plus die mittlere Neigung je Stück (beim Gift minus), mit Modifikatoren auf `brauen.absicht`, zwischen `mindestens` und `hoechstens`
+ Misslingen = `misslingen` plus `misslingen` jeder Zutatenart plus das der erreichten Stufe des gewählten Pols, mit Modifikatoren auf `brauen.misslingen`, zwischen 0 und 100; ohne Richtung 100
+ Nach einem gefundenen Rezept kommt sein Kniff dazu: `staerke` auf die Stärke (vor der Grenze `hoechstStaerke` und vor der Wahl der Stufe), `absicht` auf den Grund der Absicht, `misslingen` auf den des Misslingens; nach jedem Rezept, auch einem Hausrezept, rechnet die Vorschau mit den wahren Beiträgen der Kräuter, kennen lernt Ninkasi sie trotzdem erst beim Brauen
+ Der Wurf `absud` (1 bis 100): bis zum Misslingen misslungen, bis dazu plus (100 - Misslingen) x Absicht / 100 gelungen, sonst umgeschlagen ins Gegenteil derselben Richtung und Stärke
+ Kein Wurf auf Verderben, kein Reifen, kein Verderber; Zutaten und je Portion ein Gefäß sind verbraucht wie beim Sud; die Portionen tragen `absud` und das Adjektiv ihrer Stärke aus `adjektive`
+ Gelingt ein Absud nach einem gefundenen Rezept, tragen die Portionen `absud.rezept`, und das erste Gelingen gibt einmal `ep` als freie EP; schlägt er um oder misslingt er, wirkt kein Kniff am Getränk und das Rezept gilt nicht als gelungen
+ Wirkung: der Zustand der höchsten Stufe des Pols, deren `ab` die Stärke erreicht, mit der Stärke als Stärke des Zustands und `dauer` als Dauer; geworfen auf jedes Wesen im Kreis um den Aufschlag, auch auf die Werferin; kein Pegel
+ Wissen: eine Zutat mit `schwierigkeit` ist unbekannt, bis Ninkasi mit ihr braut, als Absud, Sud oder Trockenbier am Kessel; zu Beginn das Vorwissen, in der Spielart "allmaechtig" alle; die Chronik zählt `kraut.<typ>`
+ Vermutung: für ein unbekanntes Kraut ein fester Wurf von 1 bis 100 je Lauf und Kraut (Zufall `vermutung:<typ>` aus dem Startwert, nicht der Spielzufall); ist er höchstens 100 x (`vermutung.grund` + Kräuterkunde) / (`vermutung.grund` + Kräuterkunde + Schwierigkeit), zeigt die Vorschau die wahren Beiträge, sonst liegen die Punkte auf je einer anderen Richtung (ebenso fest gewürfelt), die Neigung ist umgekehrt und das Misslingen 0; die Vorschau rechnet mit der Vermutung, der Befehl mit der Wahrheit
+ Ninkasi erkennt die gebraute Sorte vor dem Abfüllen; gefundene Absude sind unbekannt mit einem Etikett der Gruppe `absude`, bis sie die Sorte braut, trinkt oder wirft (siehe [Gegenstaende.md](Gegenstaende.md), Unbekanntes)

## Tests

+ `tests/brauen.test.js` (Profil je Portion, Gärung und Restzucker, Zielgebiete, Güte, Runden, Wirkung sofort und über die Zeit, Befehl, Wurf und Verderben, Ablehnungen, Kulturen und Zutaten aufheben, Braufenster mit Portionen und Klickregel, Spinnennetz, Datenprüfung)
+ `tests/reifen.test.js` (Dauer der Stufen, Stufen bis zum Essig, Reife nur für starke Sude, Stapeln je Stufe, Wirkung je Stufe, die drei Ausgänge des Wurfs, Verderber neben dem Kessel, Flora je Ebene, spontane Gärung im Befehl und im Fenster, Datenprüfung)
+ `tests/absud.test.js` (Richtung, Mächtigkeit, Absicht und Misslingen, die drei Ausgänge, Trinken und Werfen, Stufen, Vermutung und Wissen über Kräuter samt Vorwissen, Braufenster mit Balken, Datenprüfung)
+ `tests/trockenbier.test.js` (Abfüllen mit Würze ohne Alkohol, Anrühren mit Kultur wie ein Sud, Ablehnungen, Muffigwerden, Kniff nur mit der Kultur des Rezepts, Zeit im Kampf mit Schnellsud, Kveik und Hitze, Fenster zum Anrühren und Taste im Braufenster, Datenprüfung)
+ `tests/kulturen.test.js` (Formen mit Merkmalen, Gewinnen neben dem Wesen in beide Richtungen, Rest nach dem Tod und sein Vergehen, Platztausch und Vorsatz angreifen, Datenprüfung, Start ohne Kultur)
+ `tests/brauschulen.test.js` (jede Art von Bedingung, Vorrang und Rückfall, Schule im Befehl mit Profil und Modifikatoren nur mit ihrem Tag, Hausrezept mit Schule, Trockenbier, Hinweis verborgen und aufgedeckt, Braufenster, Lernen, Hinweistext, Datenprüfung)
+ `tests/wirkung.test.js` (Rechnung mit Prozenten von Brauerin und Trinkerin, Schule nur mit ihrem Tag, eigene Modifikatoren, Kultur und Merkmal, Zutaten verdünnt, Tags des Umfelds und Vorschau ohne Zielgebiet, Trinken, Trockenbier, Anzeige in Vorschau und Inventar, Datenprüfung)
+ `tests/zusaetze.test.js` (Gehalt verdünnt und zusammengezählt, Stärke nach Schwellen, Aufheben verschiedener Zustände, die Schule erlaubt zwei, Dauer mit Modifikator, Trinken mit Stärke und Dauer, Schwächung durch die Stufe, Trockenbier, Vorschau mit unbekanntem Kraut und Warnung, Inventar, Datenprüfung)
+ `tests/rezeptbuch.test.js` (eigenes Zielgebiet nur nach Rezept, verborgen ohne Hinweis, aufgedeckt mit, Kniff und Gelingen, Trockenbier nur mit der Kultur des Rezepts, Kräuter im Sud kennenlernen, Fenster Rezeptbuch mit Tasten und Inhalt, Marke im Spinnennetz und im Braufenster, Datenprüfung)
+ `tests/absudrezepte.test.js` (Lernen ohne Zielgebiet, Erkennen nach Pol und Verhältnis, Kniff in der Rechnung, wahre Vorschau nach Rezept, Gelingen mit EP und Effekt beim Trinken, kein Kniff beim Umschlagen, Hausrezepte je Richtung und Pol, Rezeptbuch und Braufenster mit dem Probeinhalt, Datenprüfung)
+ `tests/rezepte.test.js` (Vorwissen und Nebel, Zählregel, Rezept lernen über die Tontafel, Erkennen nach dem Verhältnis, enge Vorschau, Kniff nur beim Treffer, EP beim ersten Gelingen, Hausrezepte, Stapeln nach Charge und Rezept, Rezeptliste im Braufenster, Datenprüfung)

## Verweise

+ Spieldesign: [Brauen.md](Brauen.md); Skills des Brauens: [Skills.md](Skills.md), Brauen
+ Probeinhalt (Zutaten, Kulturen, Zielgebiete, Brauschulen, Tonkessel, Holz- und Kupferkessel): [Entwicklung.md](Entwicklung.md), Probeinhalt
+ Offene Reste in [Systemausbau.md](Systemausbau.md), Punkt 23

Pflege: Dieses Dokument folgt [Dokumentation.md](Dokumentation.md), Pflichten bei jeder Änderung.
