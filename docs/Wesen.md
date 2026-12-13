# Battle Ninkasi - Wesen

Stand: 2026-12-13

Zuständig für: `src/systeme/kampf.js`, `src/systeme/zuvorkommen.js`, `src/systeme/kampfzustand.js`, `src/systeme/fraktionen.js`, `src/systeme/wahrnehmung.js`, `src/systeme/sinne.js`, `src/systeme/bewegung.js`, `src/systeme/verschieben.js`, `src/systeme/werfen.js`, `src/systeme/fernkampf.js`, `src/systeme/flug.js`, `src/systeme/skills.js`, `src/systeme/lernen.js`, `src/systeme/eigenheiten.js`, `src/systeme/wissen.js`, `src/systeme/stoffwechsel.js`, `src/systeme/durst.js`, `src/systeme/bierbauch.js`, `src/systeme/abwehr.js`, `src/systeme/glimmer.js`, `src/ki/*`, `daten/ninkasi.js`, `daten/fraktionen.js`, `daten/schadensarten.js`, `daten/eigenschaften.js`, `daten/skills.js`, `daten/skillgruppen.js`, `daten/taktiken.js`, `daten/gattungen.js`

Mitprüfen bei Änderungen: [Wirkungen.md](Wirkungen.md), [Welt.md](Welt.md), [Charakter.md](Charakter.md), [Grundlagen.md](Grundlagen.md), [Ausblick.md](Ausblick.md), [Gegenstaende.md](Gegenstaende.md), [Skills.md](Skills.md), [Sude.md](Sude.md), [Stoffwechsel.md](Stoffwechsel.md), [Spielverlauf.md](Spielverlauf.md)

## Zweck

Was Wesen können und wie sie entscheiden: Kampfwerte und Schadensrechnung, Kampfzustand, Normierung, Fraktionen mit Ruf und Beistand, Wahrnehmung, KI, Bewegung samt Verschieben und Werfen, Fernkampf, Stoffwechsel, Skills und Lernen. Jeder Abschnitt nennt, soweit vorhanden, Daten, Schnittstellen und Regeln.

## Kampfwerte

Vorbilder: Caves of Qud (erst Ausweichen gegen den Treffer, dann Rüstung gegen den Schaden; schwere Rüstung kostet Ausweichen), Brogue (Trefferchance aus Genauigkeit und Verteidigung ohne harte Grenzen), DCSS (Willenskraft gegen geistige Angriffe, Waffen mit eigener Geschwindigkeit), Path of Exile (Widerstände brauchen eine Grenze, weil sich Prozente addieren).

Daten:

+ Schadensarten (`daten/schadensarten.js`): `stumpf`, `schnitt` (beide mit `ruestung: true`), `saeure`, `lauge`, `feuer`, `elektrisch`, `kaelte`, `alkohol`, `gift`, `psi`, `magie` (reine Magie, z.B. Energieball)
+ Angriffsprofile am Wesen: `angriffe: [{ name, genauigkeit, effekt, kosten?, chance?, tags?, kritchance?, muster?, trifft?, reichweite? }]`; `name` ist je Wesen eindeutig und steht als `mittel.name` in Todesursache und Haken; `kosten` Vorgabe `kosten.nahkampf` des Wesens, sonst `aktionen.nahkampf` (z.B. Faust 50, Schöpfkelle 70, Fasshammer 100); `angriffskosten` gibt die Kosten mit allen Profilen ohne Wurf für die Anzeige; `reichweite` Vorgabe 1 (Maß der Reichweiten wie beim Kreis, siehe [Wirkungen.md](Wirkungen.md), Zielauswahl), z.B. 2 für Speer und Maischegabel
+ Kampfwerte am Wesen (`KAMPFWERTE`): `kampfwerte: { ausweichen, willenskraft, blocken, ruestung, kritchance, heimlichkeit, entdecken, kennerschaft, kraeuterkunde }`, Vorgabe je 0 (Heimlichkeit siehe Wahrnehmung, Entdecken siehe [Welt.md](Welt.md), Gelände, Kennerschaft siehe [Gegenstaende.md](Gegenstaende.md), Unbekanntes, Kräuterkunde siehe [Sude.md](Sude.md), Absud)
  + `ausweichen`: Verteidigung gegen körperliche Angriffe und Geschosse; `willenskraft`: Verteidigung gegen Psi (und Magie, wo die Daten es sagen) (`VERTEIDIGUNGEN`)
  + `blocken`: fängt einen schon gelungenen Treffer ganz ab (Schild, Schleimhülle); `ruestung`: fester Abzug je Treffer; `kritchance`: Chance der Angreiferin auf einen Krit
+ Dazu `widerstaende: { saeure: 100, feuer: -50 }`, `immun: ["psi"]` und `immunGegenZustaende: ["blutung"]` (Tags von Zuständen, die nicht haften, siehe [Wirkungen.md](Wirkungen.md), Zustände) am Wesen; die Datenprüfung verlangt, dass ein Zustand den Tag trägt
+ Gattungen (`daten/gattungen.js`): Tags an den Profilen, über die Skills wirken (siehe [Skills.md](Skills.md), Kampf); Nahkampf `waffenlos`, `kurze_klinge`, `lange_klinge`, `wucht`, `stange`, Fernkampf `wurf`, `spann`, `feuer`, `druck`, `energie`; die Datenprüfung verlangt an jedem Profil mit `nahkampf` genau eine Gattung des Nahkampfs und an jedem Schuss genau eine des Fernkampfs, den Tag `wurf` setzt das Werfen selbst; Gattungen späterer Epochen kommen in die Listen dazu
+ Handhabung (`TAGS_DER_HANDHABUNG` in `src/systeme/ausruestung.js`): Profile angelegter Waffen mit `nahkampf` bekommen in `waffenprofile` einen Tag nach dem, was die Hände halten: `zweihand` für eine Waffe mit `belegt: 2`, `zwei_waffen` für zwei Waffen, `einhand_frei` für eine einhändige Waffe neben einer leeren Hand; eine Waffe ist, was Angriffe hat (die Fackel ja, die Laterne nicht), ein Gegenstand ohne Angriffe macht die Hand nicht frei; die Faust und Schüsse bekommen keinen Tag der Handhabung; in den Daten sind die drei Tags verboten (`handhabungVon` gibt den Tag oder `null`)
+ Marker als Tags an Angriff oder Effekt (`MARKER`): `verfehlt_nie` (kein Trefferwurf), `unblockbar` (kein Blocken und keine Ersatzwirkung, die den Treffer abfängt, siehe [Wirkungen.md](Wirkungen.md), Ersatzwirkungen), `ignoriert_ruestung`
+ Regelwerte `regeln.kampf`: `reichweiteHoechstens` 3 (siehe Reichweite und Zuvorkommen), `grundverteidigung` 20, `halbwertWiderstand` 100, `halbwertBlocken` 50, `halbwertKritchance` 50, `kritfaktor` 150 (x1,5), `mindestschadenNachRuestung` 1; alle Zahlen vorläufig

Schnittstellen (`src/systeme/kampf.js`):

+ `angriffeVon(spiel, wesen)`: einziger Zugriff auf die Profile; angelegte Waffen ersetzen die eigenen (siehe [Gegenstaende.md](Gegenstaende.md), Ausrüstung), die eigenen kommen aus `eigeneAngriffeVon` (siehe [Architektur.md](Architektur.md), Entitäten und Komponenten)
+ `kampfwert(spiel, wesen, name)`: über Modifikatoren mit gleichnamigem Ziel, nie unter 0
+ `trefferanteil(spiel, { quelle, ziel, genauigkeit, gegen, tags })` liefert die Trefferchance als Bruch ohne zu würfeln, Grundlage für Vorschau, Tooltip und KI; `anteilInProzent` nur für die Anzeige
+ Baustein `trefferwurf { genauigkeit, effekt, gegen?, sonst?, kritchance? }` für Fernkampf, Magie, Psi und Flächen; `gegen` Vorgabe `ausweichen`, Psi z.B. `willenskraft`; `sonst` wirkt bei einem Fehlschlag, z.B. halber Schaden einer Explosion, der man ausweicht (Vorbild Rettungswurf); wo kein Wurf passt, lassen die Daten ihn weg
+ Baustein `angreifen { profil?, tag? }` siehe [Wirkungen.md](Wirkungen.md), Effektsystem
+ Reichweite: `reichweiteDesProfils`, `groessteReichweite(spiel, wesen)`, `profileInReichweite(spiel, angreifer, ziel)`, `angriffsbahnFrei`, `angriffsgrund(spiel, angreifer, ziel)` (Grund der Ablehnung `kein_ziel`, `ungueltig`, `zu_weit`, `keine_sichtlinie` oder null), `angriffAufAbstand(spiel, wesen, beute)` (für KI und Taktik der Befehl `angreifen` gegen eine Beute ab Abstand 2 in Reichweite, sonst null)
+ Befehl `{ art: "angreifen", zielId }`: Angriffsaktion gegen ein Wesen in Reichweite, Feind oder nicht, wie Hineinlaufen mit `angreifen: true`
+ Haken: `vor_angriff` vor jedem einzelnen Angriff mit dem Namen des Profils (`angriff`), ein Abbruch lässt diesen Angriff aus (Furcht, Ladehemmung); `verfehlt` (mit `grund` `ausgewichen` oder `geblockt`), `nach_treffer` (mit `kritisch`), `vor_schaden` mit den Rängen der Schadensrechnung (`RANG_ANGREIFER` 50, `RANG_RUESTUNG` 200, `RANG_WIDERSTAND` 300, `RANG_ABWEHR` 350, `RANG_ERSATZ` 400, `RANG_BIERBAUCH` 450 in `src/kern/hakenkatalog.js`)
+ Meldungen: `verfehlt` (mit `grund` und `trefferchance`), `hinterhalt`, `schaden` mit `schadensart`, `kritisch`, `kritfaktor` (Prozent, ohne Krit `null`), `ruestungAbzug`, `widerstanden`, `aufPegel` (vom Bierbauch abgefangen, siehe Stoffwechsel), `immun` und `trefferchance` (aus dem Trefferwurf davor, im Effektkontext weitergereicht, ohne Trefferwurf `null`); das Log zeigt die Art, eigene Zeilen für Krit, Immunität und Blocken und die Zahlen in der Kampfspalte (siehe [Anzeige.md](Anzeige.md), Log)

Regeln:

+ Grundsatz: Kampfwerte sind Punkte, die sich addieren (wie alle Modifikatoren); erst am Ende werden sie über einen Halbwert zu einem Anteil `punkte / (punkte + halbwert)`, der sich 100 % nur annähert; jede weitere Quelle hilft, aber immer weniger
+ Gerechnet wird nur mit ganzen Zahlen und Brüchen, nicht mit `Math.exp` oder `Math.pow`, die nicht in jedem Browser bit-genau gleich sind; gewürfelt wird der Bruch exakt (`wurfAnteil` in `src/kern/wurf.js` mit den Würfen `treffer`, `blocken`, `kritisch`, siehe [Architektur.md](Architektur.md), Zufall und Wiederholbarkeit), sichere Fälle würfeln nicht
+ Jeder Schritt `schaden` nennt Pflicht seine `art`; das Mittel ist davon getrennt ein Tag am Effekt: ein magischer Feuerball macht `feuer` mit dem Tag `magie`
+ Eine Angriffsaktion führt alle Profile nacheinander in der Reihenfolge der Daten aus, jedes mit eigenem Trefferwurf und, mit `muster`, eigener Zielauswahl; ein Profil mit `chance` (Prozent) wird nur so oft mitgenommen, kommt keines zum Zug, greift das erste; wessen Lebenswert schon bei 0 liegt, wird von weiteren Profilen derselben Aktion nicht mehr angegriffen (Vorbild sind Monster mit mehreren Angriffen in DCSS)
+ Die Aktion kostet so viel wie ihr langsamstes Profil, Modifikatoren auf `kosten.nahkampf` und `kosten.alle` wirken darauf, mit den Tags dieses Profils als Umständen (bei gleich langsamen Profilen die Tags aller; `nahkampfAusfuehren` und `angriffsdauer` geben `{ grundkosten, umstaende }`), so wirkt das Tempo einer Gattung nur, wenn ihre Waffe die Dauer bestimmt; ein schnelles Wesen greift so gegen ein langsames öfter an (Vorbild Waffenverzögerung in DCSS)
+ Ablauf eines Angriffs: Trefferwurf, Blocken, Krit-Wurf; das Ergebnis nennt `trefferchance` (Prozent vor dem Blocken, gegen Ahnungslose 100, nur für das Log); Treffer wirken den Effekt mit `kritisch` im Kontext
+ Trefferchance: `genauigkeit / (genauigkeit + verteidigung + grundverteidigung)`; die Genauigkeit über Modifikatoren der Quelle (ohne Quelle, z.B. bei einer Falle, unverändert), die Verteidigung nach `gegen`; die Grundverteidigung sorgt dafür, dass auch ein Ziel ohne eigene Verteidigung nicht sicher getroffen wird; Genauigkeit 80 gegen Ausweichen 0 trifft so zu 80 %, gegen 80 zu 44 %
+ Blocken: `blocken / (blocken + halbwertBlocken)`; Kritchance ebenso mit `halbwertKritchance`, die `kritchance` des Angriffs kommt zu der des Wesens
+ Schadensrechnung am Haken `vor_schaden`, feste Ränge: Angreiferin (50: Modifikator `schaden` mit den Tags und der Schadensart, danach Krit mit `kritfaktor`), Handler ohne Rang (100, z.B. Abfangen), Rüstung (200), Widerstand und Immunität (300), Ersatzwirkungen (400, eine Barriere fängt nur, was danach noch Schaden ist)
+ Krit: Modifikatoren auf `kritfaktor` heben ihn nach oben offen; er wirkt vor der Rüstung, Krits schlagen sich also besser durch Panzer
+ Abwehr des Ziels umgehen: Modifikatoren der Angreiferin mit den Tags des Angriffs und dem Ziel als Gegenüber; `ausweichen_des_ziels` auf das Ausweichen des Ziels in der Trefferchance (nur gegen `ausweichen`, nicht auf die Grundverteidigung, nie unter 0), `ruestung_des_ziels` auf seine Rüstung bei jedem Treffer, danach `ruestung_bei_krit` nur bei einem Krit (beide am Rang der Rüstung, vor dem Mindestschaden, nicht gegen `ignoriert_ruestung`); z.B. Präzision und Faustkampf (siehe [Skills.md](Skills.md), Präzision, Faustkampf)
+ Lautloser Tod: greift eine Angriffsaktion (`profileAusfuehren` in `src/systeme/kampf.js`, auch freie Angriffe und der Baustein `angreifen`) nur Wesen an, die vorher ahnungslos waren, und sind danach alle tot, bleibt sie mit der Chance aus Modifikatoren auf `lautloserTod` (Prozent, Basis 0, mit den Tags der Profile und dem ersten Ziel als Gegenüber; Wurf `lautloser_tod`, bei 100 keiner) ohne Lärm, und die Angriffsaktion gibt `letzteAktion: "lautlos"` zurück, die Heimlichkeitsweite verdoppelt sich also nicht (siehe Wahrnehmung); wer den Mord sieht, würfelt weiter sein Bemerken; z.B. der göttliche Tier von Schleichen
+ Rüstung: fester Abzug, ein Treffer mit Schaden behält mindestens `mindestschadenNachRuestung`; `ruestung` wirkt nur gegen Arten mit `ruestung: true`, `ruestung.<art>` aus Modifikatoren gegen genau diese Art, z.B. eine säurefeste Schürze mit `ruestung.saeure`; den Abzug auf das Ausweichen nennt jedes Stück der Ausrüstung selbst als `ausweichabzug`, `kampfwert` zieht ihn beim Ausweichen von der Basis ab (siehe [Gegenstaende.md](Gegenstaende.md), Ausrüstung)
+ Widerstand R in Punkten aus `widerstaende` und Modifikatoren auf `widerstand` mit der Art als Tag (ohne Tag gegen alles): Schaden × H / (H + R); mit dem Halbwert H 100 halbieren 100 Punkte, 300 Punkte lassen ein Viertel; negative Punkte machen verwundbar, Schaden × (H − 2R) / (H − R), das nähert sich dem Doppelten (−100 Punkte: x1,5); einmal gerundet
+ Immunität als Sonderfall: `immun` am Wesen oder ein Modifikator auf `immunitaet` mit der Art als Tag (Betrag über 0), Schaden genau 0
+ Hinterhalt: Ein Angriff mit Quelle auf ein ahnungsloses Ziel (siehe Wahrnehmung) trifft sicher, wird nicht geblockt und ist kritisch; mehr Schaden im Hinterhalt geben Modifikatoren mit der Bedingung `gegenueber_ahnungslos`, z.B. auf `kritfaktor` für einen Dolch-Skill
+ Wehrlos: ein Ziel mit einem Zustand mit dem Tag `wehrlos` (betäubt) wird sicher getroffen und nicht geblockt, aber nicht von selbst kritisch, auch von einer Falle (Krit nur über `kritchance_wehrlos`, siehe [Wirkungen.md](Wirkungen.md), Kontrolle); ahnungslos geht vor (siehe [Wirkungen.md](Wirkungen.md), Kontrolle); dafür die Bedingung `gegenueber_wehrlos`
+ Reichweite: ein Profil erreicht ein Ziel, das im Kreis mit seiner `reichweite` liegt (Reichweite 2: zwei Felder gerade und der Springerzug, zwei diagonal nicht); auf Abstand braucht der Angriff eine Bahn, auf der das Ziel das erste Wesen ist (Wände und Wandecken halten auf wie bei Geschossen), daneben geht er immer; eine Aktion führt nur die Profile aus, die das Ziel erreichen, gegen ein Ziel daneben also alle; `muster` bestimmt dann, wen der Angriff trifft (der Speer mit Reichweite 2 und Linie 2 trifft auf Abstand 2 nur das Ziel, daneben auch das Wesen dahinter)
+ Zuvorkommen (`src/systeme/zuvorkommen.js`, am Haken `betritt_feld` mit `herkunft`): tritt ein Feind in die Reichweite eines Profils, in der er vorher nicht stand, sticht die Trägerin mit der Chance aus Modifikatoren auf `zuvorkommen` (Prozent, Basis 0, mit den Tags des Profils und dem Feind als Gegenüber) sofort zu, ohne Zeitkosten und eine Kettenstufe tiefer; es gilt die höchste Chance unter diesen Profilen, ein Wurf (`zuvorkommen`), bei 100 keiner, dann greifen alle diese Profile mit Chance über 0 an (`freierAngriff`); nur wer den Feind wahrnimmt, nicht wehrlos ist und eine freie Bahn hat; gefragt werden die Wesen im Kreis mit `regeln.kampf.reichweiteHoechstens` (3, zugleich die größte `reichweite`, die die Datenprüfung erlaubt), Meldung `zuvorgekommen`; z.B. der göttliche Tier der Stangenwaffen
+ Keine Gelegenheitsangriffe: wer sich von einem Gegner wegbewegt, wird dafür nicht angegriffen

## Kampfzustand

Ein Wesen ist im Kampf, solange sein letzter Angriff, eigener oder erlittener, kurz zurückliegt. Bisher fragen der Beistand, der Stoffwechsel (Raten im Kampf, siehe Stoffwechsel) und die Bedingungen `im_kampf` und `ausser_kampf` danach (z.B. Rituale nur außerhalb des Kampfes als `voraussetzungen` einer Fähigkeit); Abläufe können es später tun.

+ Am Wesen `kampfZuletzt`: Zeitpunkt des letzten Treffers, Fehlschlags oder Schadens zwischen zwei Wesen, gesetzt an beiden (Haken `nach_treffer`, `verfehlt`, `nach_schaden`); Fallen und Fässer bringen niemanden in den Kampf
+ `imKampf(spiel, wesen)` (`src/systeme/kampfzustand.js`): wahr, solange seit `kampfZuletzt` weniger als `regeln.kampf.nachwirkung` vergangen ist (500); ein Zeitstempel statt eines Zeitereignisses, nichts muss ablaufen

## Normierung

Maßstab für Gegner und später für die Machtkurve (Spieldesign in [Grundlagen.md](Grundlagen.md), Gegner): Normwesen in fünf Stärken, gemessen am Standardangriff gegen Ninkasi zu Beginn und umgekehrt. Vorbilder: Brogue (die Ratte, 6 LP, Genauigkeit 80, 1 bis 3 Schaden, fällt nach etwa 2 Treffern und braucht selbst rund 20), RuggRogue und Luddite (LP der Gegner aus einer Zielzahl an Treffern).

Daten:

+ Regelwerte `regeln.normierung` (vorläufig): `toleranz` 10 % der Treffer; `trefferchance` Ninkasi 80 %, Wesen 70 %, für alle Stärken gleich, Stärke wächst nur über LP und Schaden; `sicht` Ninkasi 3, Wesen 7, also je Lichtstufe (siehe [Welt.md](Welt.md), Sichtweite) Ninkasi dämmrig, dunkel und finster je 2 (ihre Sicht im Finstern), ein Wesen 5, 3 und 1; `staerken` je Stufe Treffer bis zum Tod in beide Richtungen und EP:

| Stärke | Rolle | Ninkasi braucht | Wesen braucht | EP |
|---|---|---|---|---|
| 1 | Futter | 2 | 25 | 35 |
| 2 | gewöhnlich | 3 | 18 | 70 |
| 3 | zäh | 4 | 12 | 140 |
| 4 | gefährlich | 6 | 9 | 280 |
| 5 | Elite, ein Duell | 8 | 6 | 560 |

+ `regeneration`: Weltticks von leer bis voll außerhalb des Kampfes für Ninkasi zu Beginn, LP sehr langsam, nüchtern 770, im Optimum der Kurve 295 und bei `pegelRausch` (12 ‰, Ninkasis Stufe `im_rausch`) 770, MP nüchtern 200 und im Optimum der Kurve 150, das bei leichterem Pegel liegt als das der LP (bei Ninkasi 3 ‰, angeheitert); `tests/stoffwechsel.test.js` prüft Ninkasis Kurven dagegen
+ Die EP der Stärken sind so bemessen, dass die erste Ebene das Ziel in [Charakter.md](Charakter.md), Anfangsbalance erreicht: auf der Probeebene bringen rund 25 Wesen der Stärken 1 und 2 geräumt rund 800 EP, mit Startguthaben, Wissen und den Tiefen-EP beim Abstieg knapp zwei Lehrlingsskills auf Stufe 5 (1,8, siehe [Entwicklung.md](Entwicklung.md), Messwerte); nachgeregelt wird mit dem Inhalt
+ Weitere Normen, nach denen sich Inhalt richtet: `kontrolle` kurz 100, mittel 200, lang 400 Zeiteinheiten; `abklingzeit` kurz 300, mittel 1000, lang 3000; `verbrauch` Standardzauber 10 MP, Psi-Fähigkeit 10 PP; Bezug fürs Tragen ist `regeln.tragen.tragkraft` (20 kg)
+ Normwesen (`datenproben/gegner.js`, Vorlage `normwesen`, in keiner Population, Sichtweite 7): `normwesen_1` bis `normwesen_5` mit 15, 22, 30, 45 und 60 LP (die Treffer des Dolchs der Grundausstattung, Mittel 7,5), Genauigkeit 47, stumpfer Schlag mit 2W3, 1W6+2, 2W6+1, 2W8+2 und 3W8+3 (Mittel 4, 5,5, 8, 11, 16,5), Tempo 100; Arenen `normwesen` und `normwesen_drei` mit den Varianten `s1` bis `s5`

Schnittstellen (`werkzeuge/normierung.js`, siehe [Entwicklung.md](Entwicklung.md), Bot und Werkzeuge):

+ `normwerte(daten, typen?)`: je Wesen mit Angriff `{ typ, lp, ep, ninkasi, wesen, staerke }`, `ninkasi` und `wesen` je `{ trefferchance, treffer, zeit }`; `abweichungenVon(daten, zeile, staerke?)`; `mittlererSchaden(daten, effekt)`
+ `waffenwerte(daten)`: je Gegenstand mit Angriffsprofil, Schuss oder Wurfwaffe `{ typ, art, schaden, zeit, schadenJe100 }` mit dem mittleren Schaden je Treffer (ohne die Wirkung der Munition) und der Zeit je Treffer über einen ganzen Zyklus (Magazin: Aktionen je Magazin mal Kosten plus Nachladen durch `fasst`; Auffüllen nie schneller als ein Schuss je `je`)

Regeln:

+ Ninkasi zu Beginn ist die der Arena `normwesen`: mit der Grundausstattung (Dolch, siehe [Charakter.md](Charakter.md), Startwerte), ohne Skills, 100 LP; wechselt die Grundausstattung, ändern sich die LP aller Gegner im selben Verhältnis
+ Waffen richten sich nach dem Dolch: eine gute frühe Fundwaffe kostet Ninkasi gegen ihre Paradegegner etwa ein Viertel weniger eigene LP als der Dolch (Messwerte der Prüfwaffen in [Entwicklung.md](Entwicklung.md), Messwerte)
+ Fernwaffen: eine Wurfwaffe macht je Treffer etwa 75 % des Dolchs; ein Bogenschuss etwa das 1,3-Fache eines Hiebs des Prüfschwerts bei etwa doppelter Zeit; Waffen mit Magazin werden über den ganzen Zyklus gemessen, damit automatische Waffen nicht alles schlagen (`tests/normierung.test.js`); die Werte werden nachgeregelt
+ Standardangriff ist das erste Angriffsprofil; sein mittlerer Schaden kommt aus dem ersten Baustein `schaden`, auch hinter einem `trefferwurf`; Fernangriffe aus Fähigkeiten zählen nicht mit
+ Treffer bis zum Tod sind LP durch mittleren Schaden, ohne Rüstung und Widerstand; Zeit bis zum Tod sind Treffer durch Trefferchance mal Kosten des Profils
+ Die Stärke eines Wesens ist die nächste nach der Summe der Abweichungen beider Trefferzahlen; ein Normwesen muss seine Ziele innerhalb der Toleranz treffen, seine EP genau, die Trefferchancen auf 2 Punkte (`tests/normierung.test.js`)
+ Eingeordnet: das Essigbakterium ist Stärke 1, der Fernkämpfer-Test im Nahkampf Stärke 2 (seine Fernangriffe kommen dazu); Befund der Arena siehe [Entwicklung.md](Entwicklung.md), Messwerte

## Fraktionen

Vorbild Caves of Qud: Feindliche greifen an, Neutrale tun nichts, werden aber feindlich, wenn man sie absichtlich trifft; der Ruf je Fraktion ist eine Zahl, Schwellen machen eine Fraktion freundlich oder feindlich, Mitglieder kommen einander zu Hilfe.

Daten:

+ Fraktion (`daten/fraktionen.js`): `{ text, beziehungen?: { andereFraktion: "feind" | "neutral" | "verbuendet" }, rufFest? }` (`BEZIEHUNGEN`); die Tabelle nennt nur Abweichungen von `regeln.fraktionen.beziehungVorgabe` (Vorgabe `feind`); `rufFest: true` lässt sich durch keinen Ruf umstimmen
+ Am Wesen `fraktion`, überlagerbar durch Zustände (siehe [Wirkungen.md](Wirkungen.md), Zustände); `zornAuf: [IDs]` für einzelnen Zorn; `beistandFuer: { angreiferinId: [Gegner-IDs] }` für Beistand
+ Im Zustand `ruf: { fraktion: Zahl }`, ein fehlender Eintrag heißt 0
+ Regeln in `regeln.fraktionen`: `rufTraeger` (`ninkasi`), `rufGrundwert` (feind -100, neutral 0, verbündet 100), `rufSchwellen` (feind -50, verbündet 50), `rufToetungFeind` (10), `rufToetungEigene` (-25), `rufNurMitZeugen` (true); die Datenprüfung verlangt, dass jeder Grundwert in der Zone seiner Beziehung liegt

Schnittstellen (`src/systeme/fraktionen.js`):

+ `beziehungZwischen(spiel, urheber, entitaet)` mit `urheber = { id, fraktion }` (`urheberVon`) ist die eine Quelle für `feindlich`, `trifft` (Zielauswahl, Auren, KI) und die Anzeige "In Sicht"; `beziehung` zwischen zwei Fraktionen, mit Ruf
+ `rufBei(spiel, fraktion)`, `rufAendern(spiel, fraktion, menge)`; Baustein `ruf_aendern { fraktion, wuerfel | menge }` (auch negativ) für Gespräche, Quests und Opfer
+ Meldungen `zorn`, `beistand` (`wer`, `fuer`), `ruf` (`fraktion`, `menge`, `ruf`)

Regeln:

+ Die Datenprüfung verlangt, dass jedes Wesen eine bekannte Fraktion trägt
+ Eine Beziehung gilt in beide Richtungen; sagen beide Seiten etwas anderes, gewinnt die strengere (feind vor neutral vor verbuendet); gleiche Fraktion ist verbündet, `eigene:<nummer>` (Zwietracht) mit allen verfeindet
+ Neutrale greift man nicht durch Hineinlaufen an, nur ausdrücklich (`angreifen: true`, im Browser die Vorsatztaste v, siehe [Bedienung.md](Bedienung.md), Eingabe); die gesteuerte Entität tauscht stattdessen den Platz (siehe Bewegung)
+ Zorn: Trifft oder verfehlt eine Urheberin ein neutrales Wesen oder schadet ihm, werden es und alle Wesen seiner Fraktion, die die Urheberin gerade sehen, ihr gegenüber feindlich; jedes merkt sich das einzeln (`zornAuf`, gilt in beide Richtungen und vor Tabelle, Ruf und Beistand); wer nichts mitbekommt, bleibt neutral; das gilt auch für ein Wesen, das ihr beisteht, sein Beistand endet damit
+ Ruf: gehört der Fraktion `rufTraeger` und gilt für jedes Wesen, dessen wirksame Fraktion sie gerade ist (Ninkasi, später Begleiter); Ansehen = Grundwert der Beziehung aus der Tabelle + Ruf bei der anderen Fraktion, bis zur Schwelle feind feind, ab der Schwelle verbündet verbündet, dazwischen neutral; bei Ruf 0 gilt die Tabelle; zwischen zwei anderen Fraktionen zählt kein Ruf; trägt Ninkasi eine fremde Fraktion (Verkleidung, Besessenheit), gelten deren Beziehungen
+ Ruf durch Tötung: tötet ein Wesen der Fraktion `rufTraeger` (bei Beschworenen zählt die Beschwörerin) ein Wesen einer anderen Fraktion, ändert sich der Ruf bei jeder Fraktion, die das Opfer ausdrücklich in der Tabelle als Feind führt, um `rufToetungFeind` (die Vorgabe feind zählt nicht, sonst stiege er bei allen), und bei der Fraktion des Opfers um `rufToetungEigene`; mit `rufNurMitZeugen` nur, wenn ein Wesen der jeweiligen Fraktion Täterin oder Opfer sieht (ein Zeuge reicht); unter fremder Fraktion ändert sich nichts
+ Beistand: greift eine Urheberin ein Wesen an, stehen ihr Zuschauerinnen bei, die ihr neutral gegenüberstehen, deren Fraktion mit der des Opfers verfeindet ist und die sie sehen; sie merken sich das Opfer in `beistandFuer`, sind ihr gegenüber verbündet (in beide Richtungen, nur statt neutral), wachen auf und jagen das Opfer (`wachzustand: "jagt"`, `letzteBekanntePosition`); weitere Gegner kommen dazu; der Beistand gilt, solange einer dieser Gegner noch da ist (nicht tot, auf derselben Ebene) und Helferin oder Urheberin im Kampf sind (siehe Kampfzustand); Feindliche leisten keinen Beistand

## Wahrnehmung

Vorbilder: Brogue (Heimlichkeitsweite, Chance je Zug, Spur verlieren, Angriffe auf Ahnungslose), Pathfinder (der Sinn Scent: Ort ja, Art nicht, https://www.aonprd.com/Rules.aspx?ID=434).

Daten:

+ Wachzustand in der KI-Komponente (`WACHZUSTAENDE`): `ki.wachzustand` `schlaeft`, `wach` oder `jagt` (Vorgabe `jagt`); in den Daten z.B. `ki: { modul: "jagen", wachzustand: "schlaeft" }`; dazu `letzteBekanntePosition`
+ Am Akteur `letzteAktion` (gesetzt in `befehlAusfuehren`, siehe [Architektur.md](Architektur.md), Befehle)
+ Spüren: Komponente `spueren: { reichweite }` am Wesen (Lesefunktion `spuerenVon`), Modifikatorziel `reichweiteSpueren`, ohne Komponente 0 (auch Ninkasi, die nur über das Set Gespür für Wesen spürt)
+ Regelwerte `regeln.wahrnehmung`: `heimlichkeitVorgabe` 7, `heimlichkeitMindestens` 2, `heimlichkeitNachAktion` (Nahkampf, Fähigkeit und Schießen 200 %, Warten 50 %), `bemerkenChance` 25, `spurFaktor` 3, `laermNahkampf` 6, `laermWurf` 4, `laermSchuss` 2 (ohne `schuss.laerm` an der Waffe, siehe Fernkampf); Lärmdämpfung des Geländes `laermdaempfung` (Wand 8) in `daten/gelaende.js`

Schnittstellen:

+ `src/systeme/sicht.js`: `sieht` (Ninkasi sieht, was in ihrem Sichtfeld liegt; alle anderen sehen ein Ziel mit freier Sichtlinie innerhalb ihrer Sichtweite, auch Ninkasi, wenn genug Licht auf seinem Feld liegt, siehe [Welt.md](Welt.md), Licht), `reichweiteSicht`, `sichtImFinstern`, `sichtAufStufe`, `sichtJeStufe`, `hellGenug`, `sichtfeldAktualisieren` (PreciseShadowcasting aus rot.js), `istSichtbar`, `kandidatenInSicht`
+ `src/systeme/sinne.js`: Register `sinne` (`{ art, reichweite(spiel, betrachter), nimmtWahr(spiel, betrachter, ziel) }`, die Anmeldereihenfolge ist der Vorrang): `sehen` (Art `gesehen`, über `sieht`), `spueren` (Art `gespuert`, über `spuert`); `wahrnehmungsart(spiel, betrachter, ziel)` (die Art des ersten Sinns, der wahrnimmt, sonst `null`; Arten in `WAHRNEHMUNGSARTEN`), `nimmtWahr`, `kandidatenWahrnehmbar` (für die gesteuerte Entität alle mit Position, sonst der Umkreis der größten Reichweite ihrer Sinne), `wesenMitWahrnehmungsart`, `reichweiteSpueren`, `offenFuerSpueren`, `spuerweg` (der Weg des Spürens über offene Felder, auch für die Ahnung von Fallen, siehe [Welt.md](Welt.md), Gelände)
+ `src/systeme/wahrnehmung.js`: `wahrnehmen` (vor dem Zug eines Wesens mit KI, aus `warteschlangeAbarbeiten`), `wachzustandVon`, `istAhnungslos`, `heimlichkeitsweite`, `spurweite`, `laermMachen`, `laermFelder`; Baustein `laerm { lautstaerke }`
+ Meldungen `bemerkt`, `aufgewacht`, `laerm` (mit `geraeusch` aus `GERAEUSCHE`: `nahkampf`, `aufschlag`, `schuss`, `sonstiges`, und `gesteuerteHoert`, nicht bei eigenem Lärm; siehe [Anzeige.md](Anzeige.md), Anzeige)

Regeln:

+ `schlaeft`: tut nichts, bis es jemanden bemerkt (dann `jagt`) oder Lärm hört (dann `wach`); `wach`: hat noch niemanden bemerkt, geht Lärm nach, sonst zieht es umher (siehe KI); `jagt`: verfolgt das nächste wahrgenommene Ziel innerhalb der Spurweite (`spurFaktor` mal die Heimlichkeitsweite des Ziels), nimmt es keins wahr, folgt es dem Duft der gesteuerten Entität (siehe [Welt.md](Welt.md), Duft); findet es an der letzten bekannten Position niemanden mehr (oder führt kein Weg hin, siehe KI) und führt kein frischer Duft weiter, wird die eigene KI wieder `wach` (eine überlagerte KI wie Rausch bleibt, wie sie ist)
+ Heimlichkeitsweite eines Ziels: Kampfwert `heimlichkeit` (Vorgabe `heimlichkeitVorgabe`) mit Modifikatoren auf `heimlichkeit` (Skills), dann nach der letzten eigenen Aktion und nach der Lichtstufe des eigenen Felds skaliert (siehe [Welt.md](Welt.md), Licht), gerundet, nie unter `heimlichkeitMindestens`
+ Bemerken: Vor dem Zug eines Wesens mit eigener KI, das nicht jagt, würfelt es für jedes wahrgenommene (gesehene oder gespürte) feindliche Ziel innerhalb von dessen Heimlichkeitsweite mit `bemerkenChance`, nach Abstand und ID
+ Wer getroffen, verfehlt oder geschädigt wird, jagt sofort und kennt die Position der Urheberin
+ Ahnungslos ist ein Wesen mit KI, das nicht jagt; Angriffe darauf sind ein Hinterhalt (siehe Kampfwerte)
+ Lärm breitet sich aus wie eine Wegsuche mit Kosten: ein passierbares Feld kostet 1, anderes Gelände seine `laermdaempfung`, ohne Angabe dringt nichts durch; wer innerhalb der Lautstärke liegt, hört ihn: Schlafende werden wach, Wache gehen der Quelle nach, wer jagt, bleibt dabei; jeder Nahkampf macht Lärm, außer beim lautlosen Tod (siehe Kampfwerte)
+ Dichter Rauch versperrt Ninkasis Sichtfeld und die Sichtlinie aller anderen (siehe [Welt.md](Welt.md), Feldschichten)
+ Sehen braucht Licht: auf ein Feld sieht ein Wesen nur den Anteil seiner Sichtweite, den die Lichtstufe dort erlaubt, auf ein finsteres nur bis `sichtImFinstern`; Nachtsicht und Dämmersicht wirken als Modifikatoren auf `sichtAnteil.<stufe>`, Fernsicht auf `reichweiteSicht` (siehe [Welt.md](Welt.md), Licht und Sichtweite)
+ Arten der Wahrnehmung: ein Ziel ist gesehen, gespürt oder gar nicht wahrgenommen; die KI jagt, bemerkt und flieht nach allem, was sie auf irgendeine Art wahrnimmt; Ninkasis Sehen ist ihr Sichtfeld, ihr Spüren dasselbe wie bei allen anderen
+ Spüren: ein Ziel innerhalb von `reichweiteSpueren` Schritten, ohne Licht und ohne Rücksicht auf Rauch, entlang dessen, was offen ist: jeder Schritt auf ein Nachbarfeld (auch schräg) kostet 1, offen ist ein Feld, das Gas durchlässt oder für irgendeine Bewegungsart passierbar ist (Wasser, Abgrund); Wände und geschlossene Türen halten es auf; das Feld des Ziels selbst muss nicht offen sein
+ Durch Wände spüren nur künftige Sinne wie Telepathie (siehe [Ausblick.md](Ausblick.md), Hellsicht, Spüren, Unsichtbarkeit)

## KI

Vorbilder: Brogue (Monster mit Abstand, `MONST_MAINTAINS_DISTANCE`; kein Bolt durch Verbündete; Umherziehen über Wegpunkte und Rudel mit Anführerin, `Monsters.c`), DCSS (Häufigkeit je Monsterzauber), Hoplite und Into the Breach (angekündigte Angriffe mit sichtbarem Zielfeld), Utility-KI nach Dave Mark (Infinite Axis Utility System: Bewertung je Handlung über Eingaben und Kurven, Quellen in [Ausblick.md](Ausblick.md), Recherche).

Daten:

+ KI-Komponente: `ki: { modul, trifft?, wachzustand?, umherziehen? (Vorgabe true), duftFolgen? (Vorgabe true, siehe [Welt.md](Welt.md), Duft), handlungen?, wahl?, vorrang?, ...Parameter des Moduls }`; zur Laufzeit dazu `anfuehrerinId` (Mitglied eines Rudels, gesetzt von der Population, siehe [Welt.md](Welt.md), Ebenen) und `wanderung: { tiefe, ziel, besucht: [Nummer] }` (Wegpunkte der Ebene in Tiefe `tiefe`) (die alten Felder `faehigkeiten` und `abstandHalten` an der KI weist die Datenprüfung mit ihrem Ersatz ab)
+ Handlungen: `handlungen: [{ handlung, gewicht? (Vorgabe 100), chance? (Prozent), abstandAb?, abstandBis?, wenn?, bewertung?: [{ eingabe, kurve }], ...Parameter der Handlung }]`; Grundhandlungen `faehigkeit { name }` (die Datenprüfung verlangt sie in der eigenen Liste `faehigkeiten` am Wesen), `nutzen { zweck }` (eine eigene oder gewährte Fähigkeit oder einen Gegenstand im Gepäck, der dem Zweck dient), `abstand_halten { abstand }`, `fliehen` (nur vor Langsameren: ist das eigene Bewegen nicht billiger als das der Beute, gibt sie keinen Befehl und die nächste Handlung kommt zum Zug), `warten`, `verfolgen`
+ Wahl: `wahl: "erste"` (Vorgabe) | `"beste"` | `"gewichtet"` | `{ gewichtetUnterBesten: n }`
+ Eingaben der Bewertung: `abstand` (Schachbrett zur Beute), `eigeneLpProzent`, `beuteLpProzent`, `zielLpProzent` (LP des Ziels der Handlung), `feindeInSicht`, `verbuendeteInSicht`; Kurven wie überall (`src/kern/kurven.js`), Werte in Promille von 0 bis 1000; statt der Stützpunkte kann `kurve` den Namen einer Kurve aus `regeln.ki.kurven` tragen, die alle Wesen teilen (vorläufig `heilenNachLp`: dringend bis 20 % LP, ab 80 % gar nicht); Regelwerte `regeln.ki.wegpunktSicht` (7, siehe [Welt.md](Welt.md), Ebenen) und `regeln.ki.rudelAbstand` (5)
+ Zwecke: `regeln.ki.zwecke` (vorläufig `heilen`, `angriff`); `zweck: [name]` an einer Fähigkeit und an den Nutzungen eines Gegenstands (`trinkbar.zweck`, `wurf.zweck`) sagt, wozu die KI sie mit `nutzen` wählt; die Datenprüfung kennt nur Zwecke aus der Liste
+ Ausstattung: `ausstattung: [{ typ, anzahl?, angelegt? }]` am Wesen legt beim Erzeugen Gegenstände ins Gepäck, mit `angelegt` gleich angelegt (siehe [Gegenstaende.md](Gegenstaende.md), Inventar)
+ Beispiel: `{ handlung: "fliehen", bewertung: [{ eingabe: "eigeneLpProzent", kurve: [[0, 1000], [30, 1000], [31, 0]] }] }` vor den Angriffen: unter 31 % LP flieht das Wesen
+ Beispiel: `{ handlung: "nutzen", zweck: "heilen", chance: 50, bewertung: [{ eingabe: "eigeneLpProzent", kurve: "heilenNachLp" }] }` (mit einem Bier in der Ausstattung): unter 80 % LP trinkt es in der Hälfte der Fälle
+ Beispiel Heiler: `{ handlung: "nutzen", zweck: "heilen", bewertung: [{ eingabe: "zielLpProzent", kurve: "heilenNachLp" }] }` mit einer Fähigkeit mit Zielart `{ art: "wesen", trifft: "verbuendete" }`: heilt den bedürftigsten Verbündeten in Sicht, auch sich selbst, keinen über 80 % LP
+ Vorrangbefehl (Laufzeit, für Begleiter): `vorrang: { anweisung: "angreifen" | "warten" | "folgen", zielId?, bis? }`; gesetzt wird er später über einen Befehl Ninkasis, die KI liest ihn schon
+ Regelwert `regeln.bewegung.umwegHoechstens` (4)

Schnittstellen:

+ Verhaltensmodule im Register `ki` (`(spiel, akteur, ki) => befehl`, `src/ki/`, geladen über `src/ki/index.js`): `abwarten`, `jagen` (siehe Wahrnehmung), `fliehen` (weg von der Bedrohung, ist kein Feld weiter weg, wartet es; die Furcht flieht auch vor Schnelleren)
+ Zielwahl `naechstesWahrgenommenesZiel`, `istZielFuer` (`src/ki/ziele.js`); Schrittwahl `schrittWeg` (`src/ki/schritte.js`) für Flucht und Abstand
+ `src/ki/handlungen.js`: `handlungWaehlen(spiel, wesen, ki, beute)` (Befehl, `VERFOLGEN` oder `null`), `wertung(spiel, wesen, beute, eintrag, ziel?)`; Register `kihandlungen` (`{ parameter, zielwahl?, befehl(spiel, wesen, beute, eintrag, ziel) }`, ohne Nebenwirkungen, weil die Wahl alle Einträge und Ziele fragt; `zielwahl` tragen `faehigkeit` und `nutzen`) und `kieingaben` (`(spiel, wesen, beute, ziel) => ganze Zahl`)
+ `faehigkeitsbefehl(spiel, wesen, name, ziel, beute?)` (`src/ki/faehigkeitenwahl.js`): der Befehl einer Fähigkeit gegen das Ziel oder `null`
+ `umherziehbefehl(spiel, wesen, ki)` (`src/ki/umherziehen.js`): der Befehl eines wachen Wesens ohne Spur; verändert `ki`, darum nur für den gewählten Befehl
+ `taktikbefehl(spiel, taktik)` (`src/ki/taktik.js`): der Befehl, mit dem die gesteuerte Entität nach einer Taktik aus `daten/taktiken.js` kämpft (`{ text, handlungen, wahl? }` im Format der Handlungen, geprüft wie die KI eines jagenden Wesens); Beute ist der nächste wahrgenommene Feind, die Wahl läuft über `handlungWaehlen`, kommt keine Handlung in Frage oder heißt sie `verfolgen`, setzt sie nach und greift an (`verfolgungsbefehl` mit einer Wegwerf-KI, der Zustand bleibt unberührt); nimmt sie keinen Feind wahr, geht sie zum nächsten, den es gibt, sonst wartet sie; genutzt vom automatischen Kampf in der Arena, vom Werkzeug `werkzeuge/arena.js` und vom Bot (siehe [Architektur.md](Architektur.md), Spielarten); Taktiken vorläufig `nahkampf` (trinkt unter 40 % LP, sonst Nahkampf) und `fernkampf` (dazu ab Abstand 2 `schiessen`, `nachladen` und `nutzen` mit Zweck `angriff`: Fähigkeiten, dann Würfe; dafür trägt die `testfaehigkeit` den Zweck `angriff`; steht der Feind daneben, Nahkampf statt nachzuladen; Abstand hält die Taktik nicht)
+ `nutzbefehl(spiel, wesen, zweck, ziel, beute?)` (`src/ki/nutzen.js`): der Befehl für `nutzen` gegen das Ziel oder `null`; Register `nutzungen` (`{ feld, ziel: "selbst" | "beute", befehl(spiel, wesen, ziel, gegenstand) }`, ohne Nebenwirkungen): ein Gegenstand dient einem Zweck über eine Nutzung, wenn `gegenstand[feld].zweck` ihn enthält, und nur für das Ziel nach `ziel`; angemeldet von den Systemen, die den Befehl kennen: `trinken` (Feld `trinkbar`, Ziel `selbst`, `src/systeme/inventar.js`), `werfen` (Feld `wurf`, Ziel `beute`, `src/systeme/werfen.js`)
+ `verfolgungsbefehl`, `angriffDaneben`, `duftfolgebefehl` (siehe [Welt.md](Welt.md), Duft) (`src/ki/verfolgen.js`); `geltenderVorrang`, `vorrangBefehl` (`src/ki/vorrang.js`)
+ `kiVon` (`src/kern/zustand.js`) liefert die wirksame KI, auch eine überlagerte

Regeln:

+ Nimmt das jagende Wesen seine Beute wahr (gesehen oder gespürt, siehe Wahrnehmung), wählt es eine Handlung, vor Nahkampf und Bewegung; ein Eintrag kommt in Frage, wenn `gewicht` und `chance` nicht 0 sind, der Abstand (Schachbrett) zur Beute im Bereich liegt und es ein Ziel gibt, für das `wenn` am Wesen gilt (Gegenüber ist das Ziel), die Wertung über 0 liegt und die Handlung einen Befehl liefert (bei `faehigkeit`: `faehigkeitPruefen` wendet nichts ein, auch nicht die Vorabprüfung der Wirkung, an der Obergrenze teilt sich also keine Zelle, und kein Verbündeter wäre betroffen); erst dann wird `chance` gewürfelt (sichere Fälle würfeln nicht)
+ Ziele: `faehigkeit` und `nutzen` prüfen die Beute, das Wesen selbst und die lebenden sichtbaren Verbündeten nach Abstand (Schachbrett) und ID; der Eintrag zählt mit seinem besten Ziel, bei Gleichstand dem früheren; alle anderen Handlungen haben die Beute als Ziel; das Ziel passt zu einer Fähigkeit nach ihrer Zielart: `selbst` nur das Wesen selbst, mit `trifft: "verbuendete"` jedes verbündete Wesen (auch es selbst), sonst nur die Beute; zu einem Gegenstand nach dem `ziel` der Nutzung; ob sich das Ziel lohnt, sagt die Bewertung (`zielLpProzent`), ohne sie wäre das Wesen selbst als nächstes Ziel vorn
+ Wertung: `gewicht` mal je Bewertung den Wert der Kurve an der Stelle der Eingabe in Promille (abgeschnitten auf 0 bis 1000), nach jedem Faktor abgerundet; ohne Ausgleichsfaktor für viele Bewertungen (er bräuchte eine Potenz), das Gewicht gleicht aus
+ Wahl: `erste` nimmt den ersten Eintrag, der in Frage kommt (die Reihenfolge ist der Vorrang); `beste` den mit der höchsten Wertung, bei Gleichstand den früheren; `gewichtet` würfelt nach Wertung (`wurfGanzzahl`, Wurf `ki_wahl`), `gewichtetUnterBesten` nur unter den n besten; ein einziger Kandidat würfelt nicht
+ Kommt keine Handlung in Frage oder fällt die Wahl auf `verfolgen`, setzt das Wesen der Beute nach (Weg zur letzten bekannten Position, Angriff auf ein Ziel im Weg); steht die Beute auf Abstand in Reichweite seiner Waffe (siehe Kampfwerte, Reichweite), greift es sie dort an (Befehl `angreifen`), statt heranzugehen, auch unbeweglich; das gilt ebenso für die Taktik der gesteuerten Entität
+ Nimmt ein jagendes Wesen ohne Vorrang keine Beute wahr, folgt es zuerst dem Duft der gesteuerten Entität (siehe [Welt.md](Welt.md), Duft), sonst geht es zur letzten bekannten Position
+ Führt kein Weg zur letzten bekannten Position (etwa nur durch Gas, das es meidet, siehe [Welt.md](Welt.md), Feldschichten): nimmt es die Beute wahr oder ist sie befohlen, wartet es am Rand und jagt weiter (Handlungen wie Schießen gehen vor), sonst gibt es die Spur auf wie an der letzten bekannten Position
+ Vorrang: gilt vor der eigenen Wahl, außer im Schlaf; `angreifen` macht `zielId` zur Beute (die Position ist bekannt, gesehen wird es nur in Sicht), auch wenn es nach `trifft` keins wäre, und endet, wenn das Ziel fort oder tot ist; `warten` bleibt stehen und wehrt sich nur gegen ein Ziel daneben; `folgen` geht zu `zielId` (Vorgabe Ninkasi), bis es daneben steht, dort wie `warten`; ab `bis` gilt der Vorrang nicht mehr und wird gelöscht
+ Verbündete schonen: zählt unter den Betroffenen aus `zielAufloesen` ein anderes Wesen als verbündet, unterbleibt die Fähigkeit, außer die Zielart trifft ausdrücklich `verbuendete`; mit `ueberVerbuendete` an der Zielart fliegen Geschosse darüber
+ Zielangabe nach Zielart: `wesen` und `geschoss` das Ziel, `feld` sein Feld (angekündigte Angriffe zielen so auf das Feld beim Beginn), `selbst` keine, `richtung` zum Ziel, nur wenn es daneben steht
+ Umweg: steht auf dem nächsten Feld des Weges ein Wesen, das kein Ziel ist (ein Verbündeter im Gang), sucht der Jäger einen Weg um alle Wesen herum (`wesenMeiden`) und nimmt ihn, wenn er höchstens `umwegHoechstens` Felder länger ist; sonst wartet er (Vorbild Brogue); so gehen Rudel um den Vordermann herum, ohne sich in langen Gängen zu verlaufen
+ `nutzen { zweck }`: erst die Fähigkeiten mit dem Zweck in der Reihenfolge von `faehigkeitenVon` (eigene, dann gewährte, siehe [Wirkungen.md](Wirkungen.md), Fähigkeiten) (wie die Handlung `faehigkeit`, also mit derselben Zielwahl und Zielangabe), dann die Gegenstände im Gepäck in dessen Reihenfolge; das erste, das einen Befehl liefert, gilt; trinken geht immer, geworfen wird auf die Beute nur, wenn die Bahn sie als erstes Wesen trifft (kein Verbündeter davor, kein Fluch); ob sich das Nutzen lohnt, sagt die Bewertung, nicht die Handlung
+ Unterstützung gibt es nur im Kampf: ohne Wahrnehmung der Beute wählt die KI keine Handlung, auch kein Heilen (Heilen nach dem Kampf kommt mit den Befehlen an Begleiter)
+ Umherziehen (Vorbild Brogue): ein waches Wesen ohne Vorrang, das keinem Lärm nachgeht, zieht von Wegpunkt zu Wegpunkt (`ebene.wegpunkte`); der erste wird gewürfelt (Wurf `umherziehen`), außer bei nachrückenden Gegnern (siehe [Welt.md](Welt.md), Nachrückende Gegner), erreicht ist einer auf höchstens einem Feld Abstand oder wenn er von hier nicht erreichbar ist, dann kommt er zu `besucht` und es geht zum nächsten unbesuchten (Schachbrett, bei Gleichstand der frühere); sind alle besucht, beginnt die Liste neu ohne den gerade erreichten; auf einer anderen Ebene beginnt die Wanderung neu; mit `umherziehen: false` oder unbeweglich wartet es wie ein Wächter
+ Schritt beim Umherziehen: über die Abstandskarte des Wegpunkts (siehe [Welt.md](Welt.md), Wegfindung) auf das freie Nachbarfeld, das ihm am nächsten ist, in fester Richtungsfolge, ohne gefährliche Felder und Fallen; ist keins frei, wartet es
+ Rudel: ein Mitglied mit `anfuehrerinId` zieht nicht selbst, sondern geht zur Anführerin (Weg um Wesen herum), wenn sie mehr als `rudelAbstand` Felder entfernt ist, sonst wartet es; ist sie fort oder tot, vergisst es sie und zieht allein weiter
+ `schiessen` und `nachladen` (siehe Fernkampf): mit der ersten angelegten Fernwaffe; geschossen wird nur, wenn die Bahn die Beute als erstes Wesen trifft, nachgeladen nur, wenn das Magazin leer ist und Munition da; wann nicht, etwa mit einem Feind daneben, sagt `abstandAb` im Eintrag
+ `abstand_halten { abstand: n }`: steht die Beute näher als n, weicht das Wesen zurück (in die Ecke gedrängt kein Befehl, dann greift es normal an), auf genau n Feldern wartet es, bei mehr kommt die Handlung nicht in Frage
+ Ungültige Befehle der KI werden zu `warten`; handlungsunfähige Wesen warten (siehe [Architektur.md](Architektur.md), Zeitmodell)

## Bewegung

Vorbilder: Brogue (fliegende Wesen über Abgrund und Wasser, unbewegliche Totems, zerplatzende Würfe, Lärm des Aufschlags als Ablenkung), DCSS (Aufprall beim Stoß für beide, Teleport auf das nächste freie Feld), Into the Breach (vorhersagbarer Aufprall).

Daten:

+ Befehle (`src/systeme/bewegung.js`): `{ art: "bewegen", dx: -1..1, dy: -1..1, angreifen? }`, `{ art: "warten" }`; Angriff auf Abstand `{ art: "angreifen", zielId }` siehe Kampfwerte; Werfen: `{ art: "werfen", gegenstandId, ziel: { x, y } | { id } }`
+ Bewegungsarten am Wesen: `bewegung`, Vorgabe `laufend`, sonst `fliegend`, `schwebend`, `phasend`, `unbeweglich`; ein Zustand überlagert sie mit `bewegung` (Levitation, Phasen)
+ Gelände: `passierbar: true` gilt für alle, `passierbarFuer: [Arten]` für einzelne (Abgrund für `fliegend`, Wasser für `fliegend` und `schwebend`), `undurchdringlich: true` hält auch `phasend` auf, `beimFestsitzen` (Effekt)
+ Arten des Versetzens (`VERSETZARTEN`): `schritt`, `stoss`, `zug`, `tausch`, `teleport`, `herausgedrueckt`
+ Werfen: am Gegenstand `wurf: { reichweite?, effekt?, genauigkeit?, kritchance?, kosten?, bruchchance?, entfernung? }`; mit `genauigkeit` (nur mit `effekt`) ist er eine Wurfwaffe (Vorbild Brogue): Trefferwurf gegen das erste Wesen der Bahn mit dem Tag `wurf` (`trefferwurfMitFolgen` in `src/systeme/kampf.js`, wie der Baustein `trefferwurf`) mit dem Abzug nach Entfernung und dem Weiterflug nach einem Fehlwurf wie beim Schuss (siehe Fernkampf; Grundreichweite ist `reichweite` oder die nach dem Gewicht, `entfernung` nur mit `genauigkeit`), ein Treffer wirkt den Effekt; danach landet sie, nach einem Treffer unter dem Ziel (Meldung `gelandet`), oder zerbricht nach `bruchchance` in Prozent (Vorgabe `regeln.fernkampf.bruchchance`, Meldung `zerbrochen`, mit 100 ohne Meldung verbraucht) und lässt sich sonst wieder aufheben; vom Stapel fliegt nur ein Stück; `kosten` sind die Zeitkosten des Wurfs (Vorgabe `aktionen.werfen`), Modifikatoren auf `kosten.werfen` mit dem Tag `wurf` und den Tags des Gegenstands; nur `bruchchance` und `kritchance` verlangen `genauigkeit`
+ Regelwerte `regeln.werfen`: `reichweiteNachGewicht` als Kurve über dem Gewicht in Gramm (8 Felder bis 0 g, 6 bei 500, 4 bei 1500, 2 ab 5000), `streuung: { chance: 40, weite: 2 }`; dazu `regeln.bewegung.beimFestsitzen` (`eingeklemmt`, 2W6 stumpf, vorläufig); alle Zahlen vorläufig

Schnittstellen:

+ `versetzen(spiel, wesen, feld, art, { urheberId, kettentiefe })` (`src/systeme/bewegung.js`) für alles, was Wesen bewegt, mit den Haken `verlaesst_feld` und `betritt_feld` (Ziel das bewegte Wesen, Quelle wer es bewegt, `position` das Feld, `art`, bei `betritt_feld` dazu `herkunft`, das Feld davor); `istUnbeweglich`
+ `betretbar(spiel, wesen, feld)` (`src/welt/karte.js`) gilt für Schritte, Wege (Option `bewegung` in `src/welt/wege.js`), Schrittwahl der KI, Beschwören, Reise und Erkunden; `bewegungVon` (`src/kern/zustand.js`) liefert die wirksame Bewegungsart wie bei Fraktion und KI, `oeffnetTueren` (`src/welt/karte.js`) fragt `tuerenVon`
+ Bausteine (`src/systeme/verschieben.js`):
  + `stossen { weite, wuerfel|menge, art? }`: weg vom Ursprung entlang der verlängerten Linie durch das Ziel (Schlag: die Angreiferin, Explosion: die Mitte; liegt der Ursprung auf dem Ziel, zählt die Quelle); Meldung `gestossen`
  + `ziehen { weite }`: zum Ursprung hin, höchstens bis daneben, Hindernisse halten ohne Schaden auf; Meldung `gezogen`
  + `tauschen`: Quelle und Ziel tauschen die Plätze, wenn jedes das Feld des anderen betreten kann; Meldung `getauscht`; wie der Platztausch beim Schritt über `plaetzeTauschen` (erst beide Positionen, dann die Haken, so wird keines der Felder dazwischen leer und eine offene Tür bleibt offen)
  + `teleportieren { wer?, muster?, zufaellig? }`: das Ziel (mit `wer: "quelle"` die Quelle, z.B. Blinzeln) aufs Zielfeld, mit `muster` auf ein zufälliges freies Feld des Musters, mit `zufaellig` auf ein zufälliges freies Feld der Ebene; Meldung `teleportiert`
+ Zustandsprüfung `lage` (Register `zustandspruefungen`, nach dem Tod), Meldungen `festgesessen` und `herausgedrueckt`
+ Werfen (`src/systeme/werfen.js`): Meldungen `geworfen`, `streut`, `geschoss`, `zerbrochen` bzw. `gelandet`, `doppelwurf`; Gründe der Ablehnung `nichts_zu_werfen` und die der Zielauswahl; `wurfReichweite`, `wurfbahn`, `wurfflug` (Angaben für den Abzug nach Entfernung), `streufelder` (für die Vorschau), `anvisiertesFeld`, `landenOderBrechen` (beide auch für Schüsse, siehe Fernkampf)

Regeln:

+ `bewegen` greift durch Hineinlaufen Feinde an, mit `angreifen: true` jedes Wesen (gezielter Angriff, Rausch, Verwirrung); mit `insLeere: true` ist es ein Schlag auf ein Feld ohne Wesen (Danebenschlagen im Rausch, siehe Stoffwechsel): er kostet einen Angriff (`angriffskosten`), bewegt nicht und trifft nichts, Meldung `ins_leere`; steht doch ein Wesen dort, wird es angegriffen; gültig nur mit Angriffsprofilen; `warten` wartet eine Aktion
+ Platztausch (`platztauschMoeglich(spiel, akteur, anderesWesen)`): die gesteuerte Entität tauscht beim Schritt ohne `angreifen` den Platz mit einem Wesen, das ihr nicht feind ist, wenn beide beweglich sind und jedes das Feld des anderen betreten kann (`plaetzeTauschen`, Versetzart `tausch`, Meldung `getauscht`, Zeitkosten eines Schritts); sonst ist das Feld `besetzt`; Reise und Erkunden halten an einem solchen Wesen nicht (siehe [Bedienung.md](Bedienung.md), Maus, Reise, Laufen, Rasten und Erkunden)
+ Jedes Wesen belegt genau ein Feld, auch ein Boss; Bossphasen laufen über Auslöser mit Bedingungen (siehe [Wirkungen.md](Wirkungen.md), Auslöser)
+ Was eine Bewegungsart kann, sagen die Daten des Geländes; `phasend` betritt jedes Gelände außer `undurchdringlich`; `unbeweglich` steht, wo `laufend` steht; Sicht und Lärm hängen weiter am Gelände selbst
+ Unbeweglich: der Schritt auf ein freies Feld wird mit `unbeweglich` abgelehnt, Angreifen durch Hineinlaufen geht; `jagen` setzt Fähigkeiten ein, greift an, was daneben oder in Reichweite steht, und wartet sonst; Stoßen, Ziehen, Tauschen und Teleportieren wirken nicht
+ Stoßen geht Feld für Feld, bis ein Hindernis aufhält: festes Gelände, das das Ziel nicht betreten kann, ein Wesen, der Kartenrand; dann Aufprall mit der Menge je verbliebenem Feld als Schaden (`art` Vorgabe `stumpf`, Tag `aufprall`), ein Wesen als Hindernis bekommt denselben Schaden; die Menge läuft durch die gewöhnliche Schadensrechnung, so skaliert sie über die Daten, Modifikatoren der Urheberin und Rüstung des Ziels
+ Gelände, das das Ziel nicht betreten kann, aber nicht fest ist (Abgrund, Wasser), hält beim Stoßen nicht auf: das Ziel landet darin, die Lageprüfung folgt
+ Teleportieren: ist das Zielfeld besetzt oder nicht betretbar, aufs nächste freie (Breitensuche); gezogen wird aus einer festen Reihenfolge
+ Lage: steht ein lebendes Wesen auf einem Feld, das es mit seiner wirksamen Bewegungsart nicht betreten kann (Phasen endet in der Wand, Levitation über dem Abgrund, hineingestoßen), wirkt `beimFestsitzen` des Geländes, sonst `regeln.bewegung.beimFestsitzen`; lebt es danach, wird es aufs nächste freie Feld gedrückt; ein Sturz in einen Abgrund auf die Ebene darunter ist noch nicht umgesetzt
+ Werfen entlang der Bahn eines Geschosses (bis zum ersten Wesen oder vor die Wand); Reichweite `wurf.reichweite` am Gegenstand, sonst nach seinem Gewicht (mit der Ladung, `einzelgewicht`) auf der Kurve `reichweiteNachGewicht`, danach Modifikatoren auf `reichweite` mit dem Tag `wurf` und den Tags des Gegenstands (ein Skill wirft so etwa nur Tränke weiter), mindestens 1; mit `wurf.effekt` und ohne `genauigkeit` zerbricht der Gegenstand am Aufschlag und der Effekt wirkt dort (Ziel das getroffene Wesen, Ursache `wurf`, mit der Ablage eines Getränks wie beim Trinken, siehe [Gegenstaende.md](Gegenstaende.md), Inventar), sonst landet er auf dem Feld, ist es nicht passierbar (ein Gärbottich ist durchsichtig und lässt Geschosse durch), auf dem letzten passierbaren Feld der Bahn davor; am Aufschlag entsteht Lärm (`laermWurf`), dem Wache nachgehen; im Browser über das Inventarfenster (w), den Fernangriff (s) und den Zielmodus (siehe [Bedienung.md](Bedienung.md), Zielmodus)
+ Doppelwurf nur für Wurfwaffen (mit `genauigkeit`): nach dem Wurf fliegt mit der Chance aus Modifikatoren auf `doppelwurf` (Prozent, Basis 0, Tag `wurf` und die Tags des Gegenstands, höchstens 100; Wurf `doppelwurf`, bei 100 keiner) ein zweites Stück desselben Stapels ohne Zeit auf dasselbe Ziel, eine Kettenstufe tiefer (Meldung `doppelwurf`); nur, wenn noch ein Stück im Gepäck ist, die Bahn steht und ein anvisiertes Wesen noch lebt; nie ein drittes; z.B. der göttliche Tier von Werfen
+ Streuung nur für Zerspringendes (mit `effekt`, ohne `genauigkeit`): mit `streuung.chance` Prozent (Modifikator `streuung.chance` mit denselben Tags, Wurf `streuung`) landet der Wurf 1 bis `streuung.weite` Felder (Modifikator `streuung.weite`, Wurf `streuung_weite`) neben dem anvisierten Aufschlag in einer der acht Richtungen (Wurf `streuung_richtung`, im Uhrzeigersinn ab Norden), am Kartenrand abgeschnitten; die neue Bahn fliegt bis zur Reichweite plus `weite` und trifft, was auf ihr liegt (Meldung `streut`); landet sie auf der Werferin selbst, gilt die anvisierte; Chance oder Weite 0 würfeln nicht; die Vorschau zeigt alle Felder bis zur Weite um den Aufschlag

## Fernkampf

Ein Modell für alle Fernwaffen von der Schleuder bis zum Laser, nur die Werte unterscheiden sich (Spieldesign in [Skills.md](Skills.md), Kampf, Fernkampf). Vorbilder: Angband (Werte von Werfer und Geschoss zusammen), DCSS und NetHack (Munition bricht nach dem Schuss mit einer Chance), Brogue (Wurfwaffen landen und lassen sich aufheben).

Daten:

+ Schuss an der Waffe: `ausruestung.schuss: { name, genauigkeit, effekt, reichweite, sorte?, kosten?, kritchance?, schuesse?, laerm?, tags?, magazin?, entfernung?, durchschuss? }`; `durchschuss` wie viele Wesen der Schuss nach einem Treffer noch durchschlägt (Vorgabe 0, siehe Durchschuss unten); `entfernung: { frei?, amRand? }` überschreibt die Vorgabe des Abzugs nach Entfernung (eine Schrotflinte etwa kurz und steil); `sorte` die Munition, die sie verschießt; `kosten` die Zeit eines Schusses (Vorgabe `aktionen.schiessen`), ohne Magazin steckt das Laden darin; `schuesse` eine Salve (Vorgabe 1); `laerm` die Lautstärke am Abschuss (Vorgabe `regeln.wahrnehmung.laermSchuss`); `tags` mit `fernkampf` und der Gattung (`spann`, `feuer`, `druck`, `energie`); Flächen und Rückstoß kommen aus dem Effekt (Kreis am Aufschlag, Baustein `stossen`)
+ `magazin: { fasst, nachladen?, auffuellen?: { je } }`: ohne Magazin nimmt jeder Schuss ein Stück aus dem Gepäck (Munitionsart `gepaeck`: Schleuder, Bogen), mit Magazin schießt die Waffe aus ihrem Inhalt (Munitionsart `magazin`: Armbrust, Feuer-, Druck-, Energiewaffen); `nachladen` die Zeit des Nachladens (Vorgabe `aktionen.nachladen`); `auffuellen` füllt das Magazin ohne Munition mit einem Schuss je `je` Zeiteinheiten (Druck), dann ohne `sorte`
+ Munition: `geschoss: { sorte, bruchchance?, effekt?, genauigkeit?, kritchance? }` an einem stapelbaren Gegenstand mit Gewicht; Wurfwaffen tragen zusätzlich `wurf` (der Schleuderstein taugt von Hand)
+ Inhalt des Magazins am Gegenstand: `geladen: { typ, anzahl, gewichtJe, bestrichen? }` (der Anstrich der geladenen Munition, siehe [Gegenstaende.md](Gegenstaende.md), Bestreichen), mit `auffuellen` `{ anzahl, seit }`; zählt zum Gewicht der Waffe (`einzelgewicht`, siehe [Gegenstaende.md](Gegenstaende.md), Inventar)
+ Ausstattung eines Wesens mit vollem Magazin: `{ typ, angelegt: true, geladen: munitionstyp }` (Ausstattung siehe [Gegenstaende.md](Gegenstaende.md), Inventar)
+ Befehle: `{ art: "schiessen", waffeId?, munitionId?, ziel: { x, y } | { id } }`, `{ art: "nachladen", waffeId?, munitionId? }`; ohne `waffeId` die erste angelegte Fernwaffe, ohne `munitionId` der erste passende Stapel im Gepäck
+ Regelwerte: `regeln.fernkampf.bruchchance` 15 (Prozent, ohne eigene `bruchchance`), `regeln.fernkampf.entfernung` `{ frei: 2, amRand: 20 }` (Abzug nach Entfernung), `regeln.wahrnehmung.laermSchuss` 2, Zeitkosten `aktionen.schiessen` und `aktionen.nachladen` je 100, Modifikatoren auf `kosten.schiessen` und `kosten.nachladen` wirken mit den Tags des Schusses (Tempo der Gattung); alle Zahlen vorläufig

Schnittstellen (`src/systeme/fernkampf.js`):

+ `fernwaffen`, `fernwaffeVon(spiel, wesen, waffeId?)`, `munitionImGepaeck`, `magazinStand` (Schuss im Magazin, ohne Magazin `null`), `munitionsvorrat` (`{ geladen, fasst, imGepaeck, typ? }` für die Anzeige), `schussZielart`, `schussbahn`, `schussflug`, `schusswerte`, `naechsteMunition`, `durchschussVon(spiel, wesen, waffe, munitionsdaten?)`; für die KI `schussbefehl` und `nachladebefehl`
+ Register `munitionsarten` (`{ bereit, entnehmen, vorrat }`): `gepaeck` und `magazin`; eine weitere Art kommt ohne Umbau dazu
+ Meldungen `geschossen`, `geschoss`, `gelandet` bzw. `zerbrochen`, `nachgeladen`; Lärm `schuss` am Abschuss, `aufschlag`, wo ein Stück landet oder zerbricht; Haken `gegenstand_benutzt` mit `art` `schiessen` bzw. `nachladen`
+ Gründe der Ablehnung: `keine_fernwaffe`, `keine_munition`, `leer`, `nicht_nachladbar`, `schon_geladen` und die der Zielauswahl
+ Baustein-Parameter `dazu` an `trefferwurfMitFolgen` (`src/systeme/kampf.js`): ein zweiter Effekt bei einem Treffer, die Wirkung der Munition; `anstrich`: der Träger eines Anstrichs, das fliegende Stück (siehe [Gegenstaende.md](Gegenstaende.md), Bestreichen)
+ Flug (`src/systeme/flug.js`, für Schuss und Wurfwaffe): `entfernungsabzug(spiel, quelle, ziel, flug)` und `genauigkeitAufEntfernung` mit `flug: { grundreichweite, entfernung?, tags }` (`schussflug`, `wurfflug`), `geschossFliegen(spiel, akteur, { start, zielfeld, reichweite, bahn, durchschuss? }, trefferwurfAuf)` mit Weiterflug und Durchschuss, gibt `{ bahn, getroffeneIds }`; für die Vorschau `weiterflugFelder` (Felder hinter den gezeigten Wesen) und `erreichbareWesen` (die ersten 1 + Durchschuss der Linie); `entfernung(von, nach)` in `src/welt/geometrie.js`

Regeln:

+ Eine leere Waffe schießt nicht; nachgeladen wird nie von selbst, damit die Spielerin den Zug lieber für den Nahkampf nutzen kann, wenn der Feind schon daneben steht
+ Schuss: Bahn wie beim Werfen, Reichweite `schuss.reichweite` nach Modifikatoren auf `reichweite` mit den Tags des Schusses; Trefferwurf über `trefferwurfMitFolgen` mit der Genauigkeit und dem Krit von Waffe und Munition zusammen, abzüglich der Entfernung (Ursache `schuss`, Mittel die Waffe), bei einem Treffer wirkt der Effekt der Waffe, danach der der Munition
+ Abzug nach Entfernung (Schuss und Wurfwaffe): bis `frei` Felder keiner, danach gleichmäßig bis `amRand` am Rand der Grundreichweite (Reichweite aus den Daten, ohne Modifikatoren) und darüber im selben Takt weiter, abgerundet: `amRand × (Entfernung − frei) / max(1, Grundreichweite − frei)`; so bleibt eine Waffe mit großer Reichweite länger genau (Kurzbogen 8: etwa 3 je Feld, eine Waffe mit 20: 1); eine Reichweite aus Skills macht sie nicht genauer; danach Modifikatoren auf `entfernungsabzug` mit den Tags des Angriffs (Skills, Zielfernrohr), nie unter 0; Entfernung im Maß der Reichweiten (die kleinste Reichweite, in der das Ziel liegt)
+ Weiterflug: ein Geschoss oder eine Wurfwaffe, die ihr Ziel verfehlt, fliegt auf der verlängerten Linie zum anvisierten Feld weiter bis zur Reichweite oder vor die Wand; das nächste Wesen darauf, auch ein Verbündetes, bekommt einen eigenen Trefferwurf mit dem Abzug seiner Entfernung, verfehlte Wesen fliegt es über; jedes Stück der Bahn ist eine Meldung `geschoss`; danach landet das Stück am Ende des Flugs, nach einem Treffer unter dem Getroffenen; ohne Durchschuss trifft jeder Schuss so nur ein Wesen, auch ein Strahl (Laser); die KI schießt und wirft weiter nur, wenn die Bahn die Beute als erstes Wesen trifft, und achtet nicht auf Verbündete dahinter
+ Durchschuss (nur Schüsse; `wurf.durchschuss` für Würfe wie den Speer kommt später): `schuss.durchschuss` an der Waffe plus `geschoss.durchschuss` der Munition, danach Modifikatoren auf `durchschuss` mit den Tags des Schusses (göttliche Tiers von Spann- und Energiewaffen, siehe [Skills.md](Skills.md); Zustände, findbare Skills), nie unter 0; nach einem Treffer fliegt der Schuss über das Getroffene weiter wie nach einem Fehlschuss, solange Durchschuss übrig ist, jeder Treffer verbraucht einen, ein Fehlschuss keinen; ein großer Wert trifft alles auf der Linie; die Vorschau zeigt die Chance für jedes erreichbare Wesen
+ Nach dem Schuss landet ein Stück Munition, nach dem letzten Treffer unter dem Getroffenen, oder zerbricht nach seiner `bruchchance`; mit 100 entsteht es gar nicht erst als Stück (Kugel, Zelle)
+ Salve: jeder Schuss nimmt eigene Munition und würfelt selbst; sie endet mit dem leeren Magazin; fällt das Ziel, fliegen die übrigen Schüsse auf sein Feld
+ Nachladen füllt das ganze Magazin aus dem Gepäck, auch aus mehreren Stapeln derselben Art, und kostet einmal `nachladen`; im Magazin liegt nur eine Art, eine andere Art gibt den Rest ins Gepäck zurück; volle Waffe derselben Art: `schon_geladen`
+ Auffüllen: der Stand folgt aus der Zeit seit `seit`, nachgerechnet nur bei Bedarf; nach einem Schuss rückt `seit` um die vollen Abschnitte vor, ein volles Magazin füllt ab dem Schuss nach; eine solche Waffe beginnt beim Erzeugen leer (Register `beimErzeugen`)
+ Fundstücke liegen leer, Beute behält den Rest im Magazin
+ Lärm am Abschuss nach `schuss.laerm` und Modifikatoren auf `laerm` mit den Tags des Schusses (ein Schalldämpfer); Wände dämpfen ihn wie jeden Lärm
+ Fernwaffen verschleißen nicht durch Gebrauch (siehe [Grundlagen.md](Grundlagen.md), Spielkern)

## Stoffwechsel

Daten:

+ Der Pegel ist ein Wert in Hundertsteln Promille (100 entsprechen 1 ‰), ohne Grundwert und damit nach oben offen
+ Komponente `stoffwechsel` (`src/systeme/stoffwechsel.js`, `src/systeme/glimmer.js`, Werte für Ninkasi in `daten/ninkasi.js`): Abbau des Pegels, Stufen und Strafen des Rauschs und je Wert eine Kurve der Regeneration über dem Pegel (Hundertstel je Welttick, Kurven siehe [Architektur.md](Architektur.md), Entitäten und Komponenten); `imKampf: { <wert>: prozent }` Anteil der Rate im Kampf (0 bis 100, fehlt ein Wert: 100, nur für Werte mit Kurve); `kampfgewinn: { <wert>: { jeTreffer, kurve } }` Gewinn je Treffer nach der Norm in Hundertsteln mal Prozent der Kurve über dem Pegel, mal Dauer des Schlags durch die Norm `WELTTICK` (Kampfespegel)
+ `stufen: [{ name, ab }]` aufsteigend, darunter gilt `nuechtern`; Texte `rausch.<name>` in den Sprachdateien
+ `rausch: { befehle?, modifikatoren? }`: `befehle: [{ veraenderer, chance: kurve, ...parameter }]` Befehlsveränderer (siehe [Wirkungen.md](Wirkungen.md), Zustände) mit der Chance in Prozent nach der Kurve über dem Pegel; `modifikatoren` gelten immer, mit der Quelle `rausch`, Schwellen über `pegel_ab`
+ Ninkasis Skala liegt viermal so hoch wie die der Sterblichen (Entscheidung in [Stoffwechsel.md](Stoffwechsel.md), Pegel); die Getränke heben den Pegel mit Werten für Sterbliche
+ Ninkasi (vorläufig): Abbau 0,02 ‰ je Welttick; Stufen angeheitert ab 2 ‰, beschwipst ab 4, berauscht ab 8, `im_rausch` ab 12, sturzbetrunken ab 20, Vollrausch ab 32 ‰; LP `[[0, 13], [600, 34], [1200, 13], [3200, 0]]`, MP `[[0, 50], [300, 67], [800, 25], [1200, 0]]` nach der Norm `regeln.normierung.regeneration` (siehe Normierung); PP außerhalb des Kampfes nur Schwund `[[0, -30], [600, -10], [1600, 0]]`; im Kampf ruhen alle drei (`imKampf` je 0); `kampfgewinn.pp` 200 je Treffer nach der Norm mal `[[200, 0], [600, 100], [1600, 200]]`, also nichts unter 2 ‰, 2 PP bei 6 ‰ und 4 PP ab 16 ‰ je Schlag von 100, ein Dolchstich (50) die Hälfte; ein gewöhnlicher Kampf (rund 3 Normschläge ausgeteilt, 1 bis 2 erlitten) reicht bei 6 ‰ für eine Psi-Fähigkeit nach der Norm `verbrauch.psi`
+ Strafen des Rauschs für Ninkasi (vorläufig): ab 8 ‰ Genauigkeit -5 je Schwelle bei 8, 12, 20 und 32 ‰; ab 12 ‰ `abweichen` (Torkeln, mit `nurSchritte`: ein Angriff durch Hineinlaufen weicht nicht ab, ihn trifft nur das Danebenschlagen) und `daneben_schlagen` (Nahkampf, Schießen, Werfen) mit je 5 %, 15 % bei 20 ‰ und 30 % ab 32 ‰
+ `filmriss: { alleTicks, chance: kurve, effekt }`: alle `alleTicks` Weltticks außerhalb des Kampfes ein Wurf (`filmriss`) mit der Chance in Prozent nach der Kurve über dem Pegel, der Effekt wirkt auf die Trägerin
+ Filmriss für Ninkasi (vorläufig): alle 100 Weltticks 3 % ab 32 ‰, 10 % bei 48 ‰, 25 % ab 64 ‰; Effekt `filmriss` (`daten/effekte.js`): Baustein `vergessen` mit Brocken von bis zu 25 Feldern (siehe [Welt.md](Welt.md), Sicht und Erinnerung), dann der Zustand `filmriss` (`daten/zustaende.js`, 5000 Zeiteinheiten, `ki: { modul: "abwarten" }`), in dem die KI für sie wartet; miterleben lässt ihn die Anzeige (siehe [Bedienung.md](Bedienung.md), Geführte Züge)

Schnittstellen:

+ Handler der Weltuhr (Register `welttick`): je Welttick Regeneration oder Schwund nach den Kurven, im Kampf (`imKampf`, siehe Kampfzustand) mal dem Anteil aus `imKampf`, danach Abbau des Pegels und der Wurf auf den Filmriss
+ Haken `nach_treffer`: jeder Treffer zwischen zwei verschiedenen Wesen bringt beiden ihren `kampfgewinn`, der Angreiferin (`quelleId`) wie dem Ziel, nach der Dauer des Schlags `dauer` im Kontext: die Grundkosten des Profils (Nahkampf und Konter), des Schusses geteilt durch `schuesse` (`aktionen.schiessen`, wenn die Waffe keine Kosten nennt) oder des Wurfs (sonst `aktionen.werfen`); ohne `dauer` (Baustein `trefferwurf` in Fähigkeiten und Flächen) gilt die Norm; Rüstung und Modifikatoren auf die Kosten zählen nicht
+ `rateBeimPegel`, `anteilImKampf`, `wirksameRate` und `gewinnJeTreffer(spiel, entitaet, wertName, dauer = WELTTICK)` für Anzeige und Tests; `rauschstufe(entitaet)` (Name der Stufe, sonst `nuechtern`) und `rauschchance(spiel, entitaet, eintrag)` (Chance eines Veränderers aus dem Rausch, 0 bis 100), `filmrisschance(spiel, entitaet)`
+ Haken `nach_wertaenderung`: Meldungen `pegel_steigt` und `pegel_sinkt` mit `schwelle` und `stufe` (beim Steigen die beginnende Stufe, beim Sinken die danach geltende), je überschrittene Schwelle eine; `nuechtern`, wenn der Pegel ganz abgebaut ist
+ Haken `vor_befehl`: die Veränderer aus `rausch.befehle` in ihrer Reihenfolge, nur mit einer Chance über 0 (nüchtern bleibt die Zahlenfolge des Zufalls ungestört); Modifikatorquelle `rausch`
+ Modifikatoren: `regeneration.<wert>` auf positive Raten, `schwund.<wert>` auf den Betrag negativer Raten, `kurvenverschiebung.<wert>` verschiebt die Kurve nach rechts (z.B. Optimum der LP nach oben), `abbau.pegel` auf den Abbau, `imKampf.<wert>` in Prozentpunkten auf den Anteil im Kampf (bis 100, z.B. Regeneration der LP im Kampf), `kampfgewinn.<wert>` auf den Gewinn je Treffer, `kurvenverschiebung.kampfgewinn.<wert>` verschiebt die Kurve des Gewinns, negativ zu niedrigerem Pegel (Rauschgeist, nüchtern Gewinn), `kampfgewinnKrit.<wert>` in Prozent des Gewinns bei einem Krit (Grundwert 100, ausgeteilt wie erlitten, `kritisch` im Kontext von `nach_treffer`), `rausch.<veraenderer>` auf die Chance eines Veränderers aus dem Rausch und `rausch.filmriss` auf die des Filmrisses (Standfestigkeit, ohne die Schwellen zu verschieben), `filmriss.erinnerung` in Prozent der erinnerten Karte, die ein Filmriss stehen lässt (siehe [Welt.md](Welt.md), Sicht und Erinnerung); Quellen sind Skills, Schriftrollen, Items und Zustände

Regeln:

+ Negative Kurvenwerte sind Schwund, für jeden Wert möglich; Schwund der LP kann töten (Ursache `schwund.<wert>`); der Anteil im Kampf gilt für Regeneration wie Schwund
+ Gewinn nur aus Treffern mit Trefferwurf (Angriffe und der Baustein `trefferwurf`), nicht aus Schaden ohne Wurf, Fallen oder Treffern an sich selbst; je Treffer statt nach dem Schaden, gewichtet nach der Dauer des Schlags, so gewinnen schnelle und schwere Waffen je Zeit gleich viel (Vorbild: die Wut in World of Warcraft, die automatische Angriffe nach dem Tempo der Waffe bemisst, siehe [Stoffwechsel.md](Stoffwechsel.md), Regeneration)
+ Bruchteile laufen über Speicher in Hundertsteln (siehe [Architektur.md](Architektur.md), Zeitmodell)

Bierbauch (`src/systeme/bierbauch.js`, Spieldesign in [Skills.md](Skills.md), Bierbauch):

+ Am Haken `vor_schaden` nach Widerstand und Ersatzwirkungen (`RANG_BIERBAUCH` 450, ein ganz abgefangener Treffer kostet keinen Pegel), nur für Wesen mit dem Wert `pegel` über 0: abgefangen werden abgerundet Menge mal Anteil, höchstens so viele LP, wie der Pegel bezahlen kann; der Rest geht auf die LP, ein Rest unter einem LP immer
+ Modifikatoren mit den Tags des Treffers samt Schadensart und der Quelle als Gegenüber: `schadenAufPegel` (Prozent, Basis 0, höchstens 100), `schadenAufPegelKrit` (bei einem Krit gilt so viel Prozent des Anteils, Basis 0: ohne ihn fängt der Bierbauch Krits gar nicht ab), `pegelJeSchaden` (Pegel je abgefangenem LP, Basis `regeln.kampf.pegelJeSchaden` 10, also 0,1 ‰)
+ Den Pegel senkt `wertAendern` (Meldungen `pegel_sinkt`), die Menge steht als `aufPegel` an der Meldung `schaden`; `bierbauchAnteil(spiel, wesen, umstaende, kritisch)` und `pegelJeSchaden(spiel, wesen, umstaende)` für Anzeige und Tests

Vorrat aus Widerstand (`src/systeme/abwehr.js`, Spieldesign in [Skills.md](Skills.md), Abwehr, Willenskraft und Magieabwehr):

+ Am Haken `vor_schaden` gleich nach dem Widerstand (`RANG_ABWEHR` 350): was Widerstand und Immunität als `widerstanden` hinterlassen, füllt je Vorrat aus `VORRAETE_AUS_WIDERSTAND` einen Teil, abgerundet Menge mal Anteil, je LP zu einem Regelwert aus `regeln.kampf`; nur für Wesen, die den Vorrat haben
+ Vorräte: der Pegel über `pegelAusWiderstand` zu `regeln.kampf.pegelJeSchaden` (10, ohne die Modifikatoren des Bierbauchs), die PP über `ppAusWiderstand` zu `regeln.kampf.ppJeSchaden` (1), die MP über `mpAusWiderstand` zu `regeln.kampf.mpJeSchaden` (1)
+ Modifikatoren mit den Tags des Treffers samt Schadensart und der Quelle als Gegenüber: `pegelAusWiderstand`, `ppAusWiderstand`, `mpAusWiderstand` (Prozent des abgewehrten Schadens, Basis 0, höchstens 100)
+ Den Vorrat hebt `wertAendern` (beim Pegel Meldungen `pegel_steigt`), die Menge steht im Kontext unter dem Namen des Modifikatorziels; `anteilAusWiderstand(spiel, wesen, wertName, umstaende)` für Anzeige und Tests

## Durst

Spieldesign in [Stoffwechsel.md](Stoffwechsel.md), Durst; Vorbild die Nahrung in Brogue. Alle Zahlen vorläufig.

Daten:

+ Wert `durst` ohne Grundwert an Ninkasi (`daten/ninkasi.js`): die Weltticks, die sie nüchtern ist
+ `stoffwechsel.durst: { stufen: [{ name, ab, modifikatoren? }] }` aufsteigend nach `ab` (Weltticks nüchtern), Texte `durst.<name>`; die Modifikatoren der erreichten Stufe gelten mit der Quelle `durst`
+ Ninkasi: `durstig` ab 1500, `trocken` ab 2500, `ausgetrocknet` ab 3500, `verdorrt` ab 5000, `ausgedorrt` ab 7000 Weltticks; je Stufe `kosten.alle` +10, +25, +50, +100 und +200 % und `regeneration.lp`, `regeneration.mp` und `kampfgewinn.pp` -75, -78, -81, -84 und -88 % (ein Viertel bis ein Achtel)
+ Zweck `durst` (`regeln.ki.zwecke`) an Bier, Sauerbier, Bierfass und gebrautem Sud (`trinkbar.zweck`, siehe KI)

Schnittstellen (`src/systeme/durst.js`):

+ Handler der Weltuhr (Register `welttick`): je Welttick +1, solange die Rauschstufe `nuechtern` ist (siehe Stoffwechsel), in Hundertsteln mit Modifikatoren auf `wachstum.durst` (Basis 100, mindestens 0); beim Erreichen einer Stufe die Meldung `durst_steigt { wer, stufe }`, überspringt der Wert mehrere, nur für die höchste
+ `durststrafeProzent(spiel, entitaet)`: die Stärke der Strafen, Modifikatoren auf `strafen.durst` (Basis 100, mindestens 0) aus allen Quellen außer `durst` (Umstand `ohneQuelle`, siehe [Wirkungen.md](Wirkungen.md), Modifikatoren); die Quelle `durst` skaliert die Modifikatoren der Stufe damit (`modifikatorSkaliert`)
+ Haken `nach_wertaenderung`: steigt der Pegel, fällt der Durst samt Rest in Hundertsteln auf 0; war eine Stufe erreicht, die Meldung `durst_geloescht { wer }`
+ Modifikatorquelle `durst`; `durststufe(entitaet)` gibt die erreichte Stufe oder `null`, für Seitenleiste, Rasten (Grund `durst`, siehe [Bedienung.md](Bedienung.md), Maus, Reise, Laufen, Rasten und Erkunden) und den räumenden Bot

Regeln:

+ Heute heben nur Getränke den Pegel, so löscht jedes alkoholhaltige Getränk den Durst, Wasser und Riechwasser nicht; was künftig den Pegel hebt (Kampfrausch), löscht ihn ebenso
+ Der Durst tötet nie, er macht langsam und nimmt die Regeneration
+ Wessen Pegel nie fällt (Aldehyd-Dehydrogenase-Mangel, siehe Skills und Lernen), dürstet nach dem ersten Trunk nicht mehr

## Glimmer

Spieldesign in [Stoffwechsel.md](Stoffwechsel.md), Psi und Pegel; Vorbild Caves of Qud. Alle Zahlen vorläufig.

Daten:

+ Wert `glimmer` ohne Grundwert an Ninkasi (`daten/ninkasi.js`), sinkt nie von selbst
+ `regeln.glimmer` (`daten/regeln.js`, umgesetzt in `src/systeme/glimmer.js`): `zuwachs` Kurve [Pegel, Prozent] (nüchtern 100, ab 32 ‰ 200), `betreten` und `psi` Kurven [Glimmer, Prozent] (ab 30: 25 % bzw. 2 %, bei 200: 75 % bzw. 10 %), `eintreffen` [von, bis] in Zeiteinheiten (10000 bis 100000, also 100 bis 1000 Weltticks), `abstand` (20 Schritte), `senkenBeimAuftreten` (33 %)
+ Psi-Jägerin: ein Wesen mit `psiJaegerin: { glimmerAb }`; im Probeinhalt `psi_jaegerin` ab 30 (siehe [Entwicklung.md](Entwicklung.md), Probeinhalt)

Schnittstellen:

+ Haken `faehigkeit_gewirkt` (siehe [Wirkungen.md](Wirkungen.md), Fähigkeiten): eine Fähigkeit mit dem Tag `psi` hebt den Glimmer der Wirkenden um ihre PP-Kosten (`kosten`, nach Modifikatoren, auch was der Pegel nach `ppAusPegel` deckt) mal `zuwachs` beim Pegel (`glimmerZuwachs`), Modifikator `glimmer` auf den Zuwachs (Abschirmen); bei der Spielerin danach der Wurf `jaegerin` nach `psi`, bei Erfolg erscheint die Jägerin sofort
+ Haken `ebene_betreten` (`src/systeme/ebenen.js`): merkt den Besuch in `zustand.ebeneBetretenUm` und würfelt nach `betreten`; bei Erfolg kommt das Zeitereignis `jaegerin_eintreffen` nach `eintreffen` (Wurf `jaegerin_eintreffen`), es verfällt, wenn der Besuch inzwischen ein anderer ist
+ `jaegerinErscheinen(spiel)`, `jaegerinFuer(spiel, glimmer)` (die höchste erreichte Schwelle, bei Gleichstand die erste in den Daten), `istJaegerin`; Meldung `jaegerin_naht`

Regeln:

+ Eine Jägerin kommt nur, wenn die Spielerin einen Glimmer hat, nicht im Hub (Tiefe 0), nicht in der Arena und solange keine lebende Jägerin auf der Ebene ist
+ Sie erscheint auf einem zufälligen freien Feld außer Sicht, auf dem sie stehen kann (keine geschlossene Tür) und von dem aus sie Ninkasi erreicht, mindestens `abstand` Schritte entlang des Wegs entfernt (`abstandskarte`, Wurf `jaegerin_feld`); gibt es keins, kommt sie nicht und der Glimmer bleibt
+ Sie kennt den Ort der Spielerin (Vorrangbefehl `angreifen`, siehe KI) und jagt sofort; ihr Auftreten senkt den Glimmer um `senkenBeimAuftreten` Prozent (abgerundet)
+ Sie gibt EP wie jedes Wesen ihrer Stärke

## Skills und Lernen

Spieldesign in [Charakter.md](Charakter.md); hier die Umsetzung. Alle Zahlen vorläufig.

Daten:

+ Eigenschaften (`daten/eigenschaften.js`): Körperlichkeit, Trinkfestigkeit, Gewandtheit, Sinnlichkeit, Klugheit, Braukunde; Grundwerte an Ninkasi als `eigenschaften: { koerperlichkeit: 14, ... }`, vorläufig 14, 14, 13, 13, 13, 13 als ausgewogene Vorgabe der Charaktererstellung
+ Skills (`daten/skills.js`, Grundgerüst, Inhalt siehe [Entwicklung.md](Entwicklung.md), Grundgerüst; die Tests nutzen eigene Testskills): `{ text, set, tier, rang?, primaer, sekundaer, voraussetzungen?, freischaltung?, jeStufe?, ausloeserJeStufe?, abStufe? }`, andere Felder lehnt die Datenprüfung ab; Tier 1 bis 4 (Lehrling, Geselle, Meister, göttlich), je Set jeder Tier einmal; `rang` ohne Angabe aus `raengeNachTier`; `voraussetzungen: [{ skill, stufe }]`; `jeStufe` (nur `plus` und `prozent`); `ausloeserJeStufe`: Auslöser, deren `chance` (Pflicht, > 0) je Stufe gilt; `abStufe: { 3: { modifikatoren?, ausloeser? } }`
+ Skillgruppen (`daten/skillgruppen.js`, Grundgerüst): die Kategorien aus [Skills.md](Skills.md) als `{ text, sets: [set] }` in der Reihenfolge des Skillfensters, auch ohne Sets; die Datenprüfung verlangt jedes Set der Skills in genau einer Gruppe und jedes Set einer Gruppe mit Skills (ohne Gruppen in den Daten, wie in Tests mit eigenen Skills, entfällt die erste Regel)
+ Lernstand an Ninkasi: `skills: { name: { lernpunkte, rest } }`, `epGuthaben`, `freigeschaltet: [name]`, `erkundet`; EP an Wesen: `ep` in den Daten, `topfId`; Töpfe in `zustand.toepfe`
+ Anforderungen an Ausrüstung: `ausruestung.anforderung: { koerperlichkeit: 15 }`, wahlweise `abzugJePunkt`
+ Regelwerte `regeln.lernen`: `eigenschaftStart` 10, `eigenschaftPunkte` 20, `eigenschaftHoechstens` 20, `bezugswert` 40, `stufen` (50, 100, 200, 350, 550), `raengeNachTier` (1, 2, 4, 8), `tierVoraussetzungen` (Geselle: Lehrling 3; Meister: 4, 3; göttlich: 5, 4, 3), `startEp` 300, `tiefenEp` (Kurve über der Tiefe: Tiefe 1 0, 2 1000, 5 2500, darüber gleich; vorläufig hoch, weil der Probeinhalt nur zwei Wesenarten hat), `wissenWesenart` 100 (Prozent der EP der Art), `wissenGegenstand` 50, `wissenZutat` 20, `wissenKultur` 50, `verrechnung` ("multiplizieren" oder "addieren"), `topfFaktor` 3, `ort` ("jederzeit"), `anforderungAbzug` (Genauigkeit und Schaden je -5 %)

Schnittstellen:

+ `src/systeme/skills.js`: Eigenschaften (`eigenschaftWirksam`), Stufen, Modifikatorquellen `skills` und `anforderungen`, Auslöserquelle `skills`, Bedingungen `skill_ab`, `eigenschaft_ab`, `eigenschaft_unter`, Befehl `lernen`, Bausteine `eigenschaft_aendern { eigenschaft, wuerfel|menge }` und `skill_freischalten { skill }`; Lesefunktionen für das Charakterfenster siehe [Bedienung.md](Bedienung.md), Fenster
+ `src/systeme/lernen.js`: `lernenEinrichten` (beim Spielbeginn, prüft die Eigenschaften der Startoption, setzt `tiefsteTiefe`), `epGeben(spiel, quelle, ep, was?)` (Meldung `ep_gewonnen { wer, quelle, ep, was }`, nur in der Spielart normal), `epVerteilen`, `topfVon`
+ Startoption: `neuesSpiel(daten, startwert, { eigenschaften, eigenheiten })` ersetzt die Vorgabe der Eigenschaften und wählt Eigenheiten; die Optionen gehören zum Spielstand
+ `src/systeme/eigenheiten.js`: Eigenheiten (Makel und Vorzüge) als Sammlung `eigenheiten` (`datenproben/eigenheiten.js`) `{ text, beschreibung, punkte, zustand }`, ein Makel mit `punkte` > 0 gibt Punkte für die Eigenschaften, ein Vorzug mit `punkte` < 0 kostet welche; `eigenheitenPruefen(daten, eigenheiten)` (Liste bekannter Namen, jeder einmal), `eigenheitenPunkte(daten, eigenheiten)` (Summe mit Vorzeichen); Handler `laufbeginn` `eigenheiten`: je gewählter Eigenheit ihr Zustand an Ninkasi, ohne Dauer; was eine Eigenheit tut, steht allein in ihrem Zustand, eine neue braucht keinen Code; die Datenprüfung verlangt Texte, ganze `punkte` ungleich 0 und einen vorhandenen Zustand
+ Befehl `lernen { skill, stufe }` ohne Zeitkosten (`ohneZeit`), lernt bis zu dieser Stufe und bucht genau `epBisStufe` ab; Ablehnungen `ungueltig` (auch eine Stufe nicht über der jetzigen oder über 5), `unbekannter_skill`, `nicht_freigeschaltet`, `skill_voraussetzung`, `hoechststufe`, `zu_wenig_ep`
+ Meldungen `gelernt`, `skillstufe`, `skill_freigeschaltet`, `eigenschaft_geaendert`, `ep_gewonnen`; das Log zeigt nur, was Ninkasi lernt

Regeln:

+ Vorübergehende Änderungen der Eigenschaften sind Modifikatoren auf `eigenschaft.<name>`; das Lerntempo rechnet mit dem Grundwert, Anforderungen und Bedingungen mit dem wirksamen Wert; `eigenschaft_aendern` ändert den Grundwert dauerhaft (mindestens 1, nach oben offen)
+ Die Startoption wird gegen `eigenschaftStart`, `eigenschaftPunkte` plus die Punkte der gewählten Eigenheiten (Vorzüge negativ) und `eigenschaftHoechstens` geprüft (`eigenschaftenPruefen(daten, eigenschaften, zusatzpunkte)`), die Eigenheiten vorher mit `eigenheitenPruefen`
+ Ohne Lernkomponenten (Unittests mit eigener Ninkasi) bleibt das Lernen still
+ Umrechnung beim Eingang: Lernpunkte = EP x (2 x primär + sekundär) / `bezugswert`, ganzzahlig mit `rest`; Stufen 1 bis 5 bei den aufsummierten Schwellen aus `stufen` x Rang; Stufen gehen nie verloren
+ Voraussetzungen: die der Tiers aus `tierVoraussetzungen` im selben Set und die eigenen; fehlt einem Set ein Tier darunter, entfällt dessen Stufe; ein Set, das ein anderes fortsetzt, beginnt bei einem höheren Tier und verlangt die Stufen der fehlenden Tiers aus dem anderen Set über `voraussetzungen` (Kampf-LP-Regeneration setzt LP-Regeneration fort); die Datenprüfung verbietet Kreise; ein gesperrter, nicht freigeschalteter oder vollendeter Skill nimmt keine EP auf
+ `freischaltung: true`: lernbar erst nach dem Baustein `skill_freischalten` (Braubücher, Rezepturen)
+ Wirkung: `jeStufe` wächst mit der Stufe, ein Prozent wird bei `verrechnung: "multiplizieren"` zu einem `mal` (100 + Prozent x Stufe), bei `"addieren"` bleibt es `prozent`; `ausloeserJeStufe` wirkt mit der Chance mal Stufe, höchstens 100 (Nachsetzen der langen Klinge 5 % je Stufe, voll 25 %; das Charakterfenster zeigt die Chance einmal je Effekt mit dem Text `ui.ausloeser.<effekt>`); `abStufe` gilt ab der Stufe unverändert; Auslöser der Skills über das Register `ausloeserquellen` (siehe [Wirkungen.md](Wirkungen.md), Auslöser)
+ `lernen` verteilt EP nur für volle Stufen; Skills mit Lernpunkten zwischen zwei Schwellen gibt es nur noch aus `epVerteilen` und aus Lernständen der Daten (Arena), `epBisStufe` rechnet sie mit; `regeln.lernen.ort` hält eine spätere Ortsbindung offen (nur `jederzeit` umgesetzt)
+ Alle EP verteilt die Spielerin selbst: Startguthaben `startEp`, dazu über `epGeben` die Quellen `tiefe`, `wissen`, `rezept` (erstes Gelingen eines gefundenen Rezepts, siehe [Sude.md](Sude.md), Nebel und Rezepte) und `sieg`; Skills wachsen nur durch den Befehl `lernen`; Erkunden bringt keine EP (Spieldesign in [Charakter.md](Charakter.md), EP sammeln und verteilen)
+ Tiefen-EP (Haken `ebene_betreten`): ist die betretene Tiefe tiefer als `tiefsteTiefe` an Ninkasi, gibt es für jede neu erreichte Tiefe den Wert der Kurve `tiefenEp`, auch für übersprungene, danach gilt die neue als tiefste; zurück nach oben und wieder hinab bringt nichts
+ Wissens-EP (`src/systeme/wissen.js`, Register `nachSicht` nach jeder Aktualisierung des Sichtfelds): sieht Ninkasi zum ersten Mal im Lauf ein Wesen einer Art (Wahrnehmungsart `gesehen`, nicht gespürt), gibt es `wissenWesenart` Prozent der EP der Art, abgerundet, nur für Arten mit `ep`; gemerkt in `zustand.wissen.gesehen`; beim Erkennen eines unbekannten Typs (`erkennen` in `src/systeme/kennen.js`) `wissenGegenstand`; was Ninkasi beim Start schon sieht, zählt mit; beim ersten Aufheben einer Zutatenart im Lauf `wissenZutat` (gemerkt in `zustand.wissen.zutaten`) und beim Gewinn einer Kultur, die sie noch nicht hatte, `wissenKultur` (`zustand.wissen.kulturen`; die Kulturen vom Start zählen nicht), beides aus dem Haken `aufgehoben` in `src/systeme/brauen.js` über `zutatGebucht` und `kulturGebucht`
+ Sieg (Haken `nach_tod`): stirbt ein Wesen mit `ep` und ist Ninkasi die Urheberin seines letzten Verlusts (`letzterVerlust`, auch über ihre Beschworenen, Schichten und Fallen, siehe [Wirkungen.md](Wirkungen.md), Effektsystem), kommen seine EP frei (Quelle `sieg`, `was` ist das Opfer); stirbt es durch andere, gibt es nichts
+ Verteilen ohne Wahl (`epVerteilen(spiel, wesen, ep, vorzuege)` in `src/systeme/lernen.js`): ein Budget fließt nach einer Folge von Vorzügen in Skills, heute für die Muster der Arena (siehe [Architektur.md](Architektur.md), Spielarten), später für die Geister früherer Läufe (siehe [Ausblick.md](Ausblick.md)); Vorzüge `{ sets: [set] }`, `{ vorzug: "eigenschaften" }` (Skills, deren primäre Eigenschaft eine der beiden höchsten ist, bei Gleichstand die frühere in `daten/eigenschaften.js`) und `{ vorzug: "guenstigste" }` (alle), dazu `{ ohne: [set] }`, der nichts wählt, sondern diese Sets für alle folgenden Vorzüge ausschließt (z.B. Leber für Builds, die von Psi leben); jeder Vorzug wird ausgeschöpft, bevor der nächste dran ist; darin bekommt der lernbare Skill mit den wenigsten EP bis zu seiner nächsten Stufe genau diese (bei Gleichstand der frühere in den Daten), reicht das Budget nicht, nimmt er den Rest als Teil der Stufe; ohne Zufall; zurück kommen die EP, die kein Skill aufnimmt
+ Topf je Abstammungslinie: `beschwoeren` mit `abstammung: true` (Zellteilung) gibt dem neuen Wesen die `topfId` der Quelle; hat sie keine, eröffnet sie einen Topf mit ep x `topfFaktor`; wer zu einem Topf gehört, bringt höchstens den Rest darin
+ Anforderungen an Ausrüstung: je fehlendem Punkt (wirksamer Wert) gilt der Abzug einmal, für die Trägerin insgesamt (Quelle `anforderungen`), ein Prozentabzug sinkt nicht unter -100; feiner über Tags der Angriffsprofile später
+ Der Bot gibt zufällige Lernbefehle (Stufe 0 bis 6 auf beliebige Skills, dazu über das Skillfenster mit offenen Sets), verteilt jede zweite Partie die Eigenschaften neu, prüft den Lernstand (ganzzahlig, höchstens Stufe 5, keine EP verloren) und gibt das EP-Budget je Tiefe aus (Tiefen-EP, Wissen, Rezept, Sieg); EP ohne Meldung sind ein Fehler

## Tests

+ `tests/kampf.test.js` (Trefferwurf, Blocken, Krit, Schadensrechnung, Profile), `tests/reichweite.test.js` (Angriff auf Abstand, freie Bahn, Profile in Reichweite, KI, Vorsatz, Maus, Datenprüfung), `tests/zuvorkommen.test.js` (Zuvorkommen, `herkunft` am Haken `betritt_feld`), `tests/gattungen.test.js` (Handhabung nach den Händen, Skills über die Tags von Gattung und Handhabung, Datenprüfung der Gattungen), `tests/fernkampf.test.js` (Schuss aus Gepäck und Magazin, Nachladen, Auffüllen, Salve, Strahl wie ein Geschoss, Munition, KI, Reichweite nach Gewicht, Streuung, Tempo und Doppelwurf des Werfens, Abzug nach Entfernung, Weiterflug, Datenprüfung), `tests/zeitskala.test.js` (wehrlos, Krit gegen Wehrlose, Kampfzustand als Bedingung), `tests/normierung.test.js` (Normwesen, Einordnung, Datenprüfung), `tests/fraktionen.test.js` (Beziehungen, Zorn, Ruf, Kampfzustand, Beistand), `tests/wahrnehmung.test.js` (Wachzustand, Bemerken, Lärm, Hinterhalt, lautloser Tod), `tests/sinne.test.js` (Arten der Wahrnehmung, Spüren entlang offener Felder, Bemerken und Jagen nach Gespürtem), `tests/faehigkeitenwahl.test.js`, `tests/verhalten.test.js`, `tests/handlungen.test.js` (auch Ziele unter Verbündeten), `tests/nutzen.test.js` und `tests/arena.test.js` (KI, Taktik), `tests/umherziehen.test.js` (Wegpunkte, Wachzustand der Population, Umherziehen, Rudel, Abstandskarte), `tests/verschieben.test.js` (Bewegungsarten, Stoßen, Ziehen, Tauschen, Teleportieren, Lage, Werfen), `tests/wege.test.js`, `tests/stoffwechsel.test.js`, `tests/rausch.test.js` (Strafen des Rauschs, Danebenschlagen, Schlag ins Leere, `risiko.<ausgang>`, Ninkasis Skala), `tests/glimmer.test.js` (Glimmer, Psi-Jägerin, Filmriss, geführte Züge), `tests/durst.test.js` (Wachsen nur nüchtern, Stufen, Löschen, Aldehyd-Dehydrogenase-Mangel, Rasten, Zweck, Datenprüfung), `tests/skills.test.js`, `tests/lernen.test.js` und `tests/eigenheiten.test.js` (Eigenheiten beim Laufbeginn, Punkte von Makel und Vorzug, Prüfung, Zeilen der Erstellung)

## Verweise

+ Spieldesign: Gegner und Pegel in [Grundlagen.md](Grundlagen.md), Eigenschaften, Skills und EP in [Charakter.md](Charakter.md)
+ Offene Reste in [Systemausbau.md](Systemausbau.md): Punkt 10 (Normierung, Machtkurve, Anfangsbalance), Punkt 14 (Makel und Vorzüge, Kampfwerte aus Skills), Punkt 20 (Umsetzung der Skills), Punkt 21 (Skills für Anhänger)

Pflege: Dieses Dokument folgt [Dokumentation.md](Dokumentation.md), Pflichten bei jeder Änderung.
