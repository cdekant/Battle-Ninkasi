---
name: skillset
description: Ein Skillset aus docs/Skills.md als Grundgerüst in daten/skills.js umsetzen (Punkt 20 in docs/Systemausbau.md), vom Plan über Daten, Texte, Test und Messung in der Arena bis zur nachgeführten Doku und Version. Aufruf mit dem Namen des Sets, z.B. /skillset laufen; ohne Namen zuerst das nächste Set vorschlagen.
---

# Ein Skillset umsetzen

Zuständiges Dokument: docs/Entwicklung.md, Ablauf einer Version. Ein Set ist eine Fix-Version der Reihe 0.100 und ein Commit.

## 1. Lesen

+ Den Eintrag des Sets in `docs/Skills.md` (Eigenschaften, Wirkung, Anzahl der Tiers) und die Probewerte in `docs/Systemausbau.md`, Punkt 20
+ `daten/skills.js` (vorhandene Sets als Vorbild) und die Regelwerte `regeln.lernen` in `daten/regeln.js`
+ Ohne Namen: das nächste Kernset nach der Reihenfolge in Punkt 20 vorschlagen; nennt sie keins mehr, die offenen Sets (ohne **Im Spiel** in den ersten Zeilen unter der Überschrift) auflisten und eins vorschlagen, dessen Mechanik steht oder nur einen kleinen Baustein braucht:
  `awk '/^## /{kat=$0} /^#### |^### /{if(h!="")print (im?"[x] ":"[ ] ") h; h=kat" | "$0; im=0; n=0; next} {n++; if(n<4 && index($0,"Im Spiel"))im=1} END{print (im?"[x] ":"[ ] ") h}' docs/Skills.md | grep "\[ \]"`
  Die Liste nennt auch Überschriften, die keine Sets sind (Unterkategorien wie Verteidigung, Gattungen, Spezialisierungen, Disziplinen, Brauschulen): sie zählen nicht als Kandidat, ihre Sets stehen als Punkte darunter

## 2. Plan vorlegen und Freigabe abwarten

+ Kein Code ohne Freigabe (CLAUDE.md)
+ Wird der Entwurf im Gespräch neu gedacht (wie bei der Meditation), zuerst `docs/Skills.md` und die übrigen Design-Dokumente angleichen, dann den Plan vorlegen: der Plan baut auf dem angeglichenen Entwurf auf, nicht auf dem alten
+ Der Plan nennt: Tiers, Kennungen, Eigenschaften, Modifikatoren mit Zahlen und was sie über alle Stufen und Tiers ergeben, Kosten in EP je Tier; Prozente nach `regeln.lernen.verrechnung` rechnen: die Stufen eines Skills addieren sich (5 × +20 % ist mal 2), erst die Tiers untereinander multiplizieren (vier Tiers je -25 % sind mal 0,32)
+ Prüfen, ob es die Zustände, Schadensarten und Tags gibt, die der Entwurf nennt (z.B. fehlte für Abwehr die Infektion); fehlt eins, gehört die Lösung in den Plan
+ Prüfen, ob das Set nur Daten braucht oder ein fehlendes System (Baustein, Haken, Zustand; die offenen stehen in Punkt 20); dann gehört das System mit in den Plan, samt der Frage, ob System und Set eine Version oder zwei werden
+ Wird ein Datenfeld erstmals über Modifikatoren veränderbar (wie `ziel.reichweite` bei Zerstörung), vorher alle Leser suchen (`grep -rn "definition\.<feld>" src werkzeuge`), auch KI, Zielmodus, Vorschau und Anzeige: sie fragen danach eine gemeinsame Funktion (wie `zielartVon`), sonst zeigt die Oberfläche anderes, als die Logik prüft
+ Vor einem neuen Modifikatorziel im zuständigen System nachsehen, ob es das Ziel schon gibt (`grep -rn "modifiziert(spiel" src/systeme/<system>.js`): beim Gesellen von Brauen allgemein ersparte `brauen.wirkung` neuen Code
+ Schon im Plan `datenproben/arenamuster.js` nach der Kennung des Sets durchsuchen, statt "kein Muster lernt es" anzusagen: ein Muster kann ein Set nennen, bevor es existiert (die Brau-Magierin nannte `brauen_allgemein`), die Arena warnt dann nur; der Plan sagt, welches Muster es lernt und was es dafür abgibt
+ Hängt ein Tier an einem Haken, im Code prüfen, wann er läuft (`faehigkeit_gewirkt` etwa vor der Wirkung, ein Krit steht da noch nicht fest) und was der Effekt eines Auslösers davon bekommt: nur Trägerin, Quelle und Ziel, dazu die `ablage` des Hakens als `werte`, weder `mittel` noch die Ablage des Ereignisses; auch die Tags des Ereignisses oder der Fähigkeit nicht: sollen Dauer, Kraft oder andere Tiers eines Sets auf den Zustand aus dem Auslöser wirken (Schreckensglanz der Furcht), trägt der Effekt selbst `tags`
+ Was Entwurf oder Punkt 20 technisch vorgeben ("Auslöser am Skill", "Blocken mit Tag `nahkampf`"), im Code nachprüfen statt übernehmen: trägt das Ereignis den Tag wirklich (Gegnerprofile hatten `nahkampf` nicht), würfelt ein Auslöser je Tier doppelt; Ausweichen, Blocken und Parieren fragt die Verteidigerin mit den Tags des Angriffs ab, hängt ein Tier an ihrer eigenen Ausrüstung, braucht er eine Bedingung (`handhabung`, `waffenlos`) statt eines Tags; passt es nicht, gehört die bessere Lösung in den Plan und der Entwurf wird angeglichen
+ Skills, die eine angeborene Fähigkeit verbessern (Sprint, Meditieren, Zeitblinzeln), brauchen zuerst die Fähigkeit selbst
+ Zu jedem neuen Set gehört Probeinhalt, soweit machbar: Gegenstände, Fähigkeiten, Zustände oder Gegner in `datenproben/`, an denen sich seine Tiers im Spiel ausprobieren lassen (Entscheidung des Nutzers); der Plan nennt sie und wo Ninkasi sie findet; ihre Zahlen und ihr Feinschliff zählen dabei wenig, das ist Sache der Inhaltsentwicklung
+ Kostet ein neuer Probezauber oder eine neue Fähigkeit eine Aktion, schon vor dem Plan auf einer Wegwerfkopie im Scratchpad messen, ob sie die Aktion wert ist (beim Bann der Trägheit fielen die Siege mit +50 % Verlangsamung gegen drei Gegner von 13 auf 3 %, erst +100 % und ein Mindestabstand trugen); der Plan nennt die Zahlen
+ Skills, die den angeborenen Angriff um einen zweiten Schlag ausbauen, wählen den Weg danach, wozu der Schlag gehört: gehört er zur Aktion selbst (unabhängig vom Ergebnis des ersten, wie der Tritt der Trunkenen Faust), wird er ein ruhendes Profil mit `chance: 0` am Wesen, das der Skill über `profilchance` mit dem Tag des Profils weckt; dann ist er ein gewöhnlicher Angriff mit eigenem Wurf, Tags und Kosten, ohne Kette und Dämpfung, und bei Chance 0 bleibt alles bitgleich (Fingerabdrücke mit `werkzeuge/fingerabdruck.js --ohne` prüfen); ist er eine Reaktion auf ein Ergebnis (nach einem Treffer, nach einem Krit, wie Kombination und Nachsetzen), wird er ein Auslöser am Haken mit einem Effekt aus `angreifen`
+ Die Grenzen der Kategorien aus den Einleitungen in `docs/Skills.md` einhalten: Sets der Wahrnehmung orten nie durch Wände, das gehört zu Magie und Psi; die Wahrnehmung sagt, wo etwas ist, die Kennerschaft, was es ist; überschreitet ein Wunsch oder Entwurf eine Grenze, gehört der Widerspruch in den Plan; ebenso die Muster der Unterkategorien (die Handhabung gibt keine Genauigkeit und keinen Schaden doppelt zu den Gattungen, der Entwurf von Fechten tat es im Lehrling)
+ Jeder Tier wirkt schon heute (Entscheidung des Nutzers bei Schärfe): gibt es seine Mechanik, aber nichts im Spiel, woran sie greift (Zustände bei Krit verlängern, als keine Psi-Fähigkeit Zustände setzte), schlägt der Plan einen anderen Tier vor, statt ihn vorerst wirkungslos zu lassen; der alte Tier kommt als findbarer Skill unter Offen
+ Dasselbe gilt für jeden Probezauber: schon der Plan prüft in `datenproben/gegner.js`, ob er an den Gegnern im Spiel etwas findet, woran er wirkt (beim Fluch der Blöße trug keiner Rüstung), und nennt sonst die Lösung
+ Braucht ein Tier ein System, das erst mit dem Inhalt kommt (etwa Affixe für Kennerschaft, göttlich), zuerst eine Variante suchen, die heute geht, denn der Tier ist erwünscht; geht keine, wird das Set ohne ihn umgesetzt, und der Tier steht in Punkt 20 und im passenden Abschnitt von `docs/Ausblick.md`
+ Hat das Set im Entwurf weniger als vier Tiers, schlägt der Plan einen göttlichen Tier vor (anders als die Tiers darunter, nicht nur mehr Zahl) oder begründet, warum keiner nötig ist
+ Ein Tier, den der Plan vorschlägt und der Nutzer verwirft, verschwindet nicht: er kommt als findbarer Skill oder Fähigkeit in `docs/Skills.md`, Offen (wie Siegestrunk)
+ Für jeden Tier prüfen, ob schon Stufe 1 die Mechanik praktisch ganz erledigt (etwa Fallen auf Nachbarfeldern sicher ertasten: wer Feld für Feld geht, tritt nie mehr hinein) und so die übrigen Stufen, Tiers darunter oder Sets quer dazu entwertet; dann staffelt jede Stufe etwas, das im Spiel einen Unterschied macht (eine Schwelle wie die Tarnung, eine Chance, eine Abklingzeit), und der Plan nennt, was Stufe 1 und Stufe 5 ergeben
+ Ein Prozent je Stufe wirkt schon ab Stufe 1 (Stufe 1 ist nie der Grundwert): nennt der Nutzer Zielwerte für Stufe 1 und Stufe 5, rechnet der Plan Grundwert und Prozent daraus zurück (Letzter Stand: 534000 und 270000 aus 600000 mit -11 %, nicht 530000 mit -10 %)
+ Eine Chance mit Grundwert 0 (`zweiterStapel`, `profilchance`, Auslöserchancen über Modifikatoren) steigt mit `art: "plus"`, nie mit Prozent, denn Prozent auf 0 bleibt 0; der Plan nennt sie in Punkten, nicht in Prozent
+ Soll ein Skill einen Abzug in Prozent aus Regeln oder Daten ganz aufheben, mindert er die Größe des Abzugs über ein eigenes Ziel (wie `ausweichabzug.<tag>` oder `zweiteHand.<abzug>`); ein Prozent auf den Wert selbst wird bei der Verrechnung `multiplizieren` zum Faktor und hebt den Abzug nie auf (−40 % und +40 % ergeben 0,84)
+ Neue Tags und Modifikatorziele vorher auf ihren Namen prüfen (`grep -rn` über `daten/`, `datenproben/`, `src/`, `tests/`): ein Name, der schon als Wesen, Zustand oder in Testdaten vorkommt, gilt dem Kompendium als Verweis; ebenso neue Namen von Tiers und Mechaniken gegen die Bezeichnungen in `docs/` (`grep -rn "<Name>" docs/`): heißen zwei Tiers gleich (Durchschlag bei Zweihand und Präzision), gehört die Umbenennung in den Plan
+ Rechnet der Plan mit Eigenschaften (Anforderungen, Schwellen), die Werte der Ninkasi aus `daten/ninkasi.js` nachsehen, nicht `regeln.lernen.eigenschaftStart`: sie startet höher (Körperlichkeit 14 statt 10), und die Zahlen des Plans nennen, für welche Ninkasi sie gelten
+ Überschneidungen mit noch nicht umgesetzten Sets derselben Kategorie benennen (etwa Willenskraft und Selbstbeherrschung beim Rückschlag) und sagen, wo der Hinweis in `docs/Skills.md` hinkommt; auch Sets anderer Kategorien, die dieselbe Information liefern statt dieselbe Zahl (Gespür für Magie und Kennerschaft verrieten beide den Fluch); jede Überschneidung am Eintrag des anderen Sets in `docs/Skills.md` nachlesen, nicht aus dem Namen schließen (Zurückwerfen beim Schildkampf klingt nach Rückstoß, wirft aber Geschosse zurück)

## 3. Umsetzen

+ Grundsets ("... allgemein", Voraussetzung für Gattungen, Schulen oder Arten) haben immer vier Tiers (Regel in `docs/Skills.md`, Form): Lehrling und Geselle billiger Einstieg, Meister und göttlich unabhängig von Waffe, Schule oder Art und anders als deren Muster; steht im Entwurf noch kein Meister oder göttlich (oder "offen"), gehören ein Vorschlag mit Empfehlung und eine Alternative je Tier als Wahl in den Plan, und mit Sets quer zur Kategorie (etwa Präzision für Krits) abgleichen, damit nichts doppelt wirkt
+ Jedes Set, das ein Grundset voraussetzt (Gattungen, Handhabung, Schulen, Wege, Disziplinen, Arten), hängt gestaffelt daran (Regel in `docs/Skills.md`, Form): sein Lehrling verlangt `<grundset>_lehrling` 3, sein Meister `<grundset>_geselle` 3, als `voraussetzungen`; Geselle und göttlich nur die Leiter im eigenen Set
+ Tiers nur so viele, wie das Set in `docs/Skills.md` hat, ohne Lücke von unten; Ausnahme ist ein Set, das ein anderes fortsetzt (Kampf-LP-Regeneration nach LP-Regeneration): es beginnt höher und trägt die Stufen der fehlenden Tiers nach `regeln.lernen.tierVoraussetzungen` als `voraussetzungen` auf das andere Set
+ Kennungen: `<set>_lehrling`, `<set>_geselle`, `<set>_meister`, `<set>_goettlich`; ein Set mit nur einem Tier heißt schlicht `<set>`
+ Gemeinsame Felder eines Sets als Konstante, die Tiers mit `...`; Zahlen mit Kommentar, was sie über die Tiers ergeben
+ Das Set in `daten/skillgruppen.js` unter seiner Kategorie aus `docs/Skills.md` eintragen (Reihenfolge wie dort), sonst meldet die Datenprüfung es
+ Texte in `sprache/de/texte.js` und `sprache/en/texte.js` bei den Skills: `skillset.<set>` und je Skill `skill.<name>` ("Zähigkeit (Lehrling)", "Toughness (apprentice)")
+ Neue Effekte in `ausloeserJeStufe`, Modifikatorziele und Tags brauchen `ui.ausloeser.<effekt>`, `ui.wert.<ziel>` bzw. `tag.<tag>` in beiden Sprachen; fehlende meldet `tests/sprachen.test.js`; wird eine Schadensart zum ersten Mal Tag eines Modifikators (etwa `widerstand` mit Tag `magie`), fehlt oft `tag.<schadensart>`
+ `node werkzeuge/namensbuch.js`
+ Neue Felder an Ninkasi (`daten/ninkasi.js`) ändern die Fingerabdrücke in `tests/ebenen.test.js`: prüfen, dass ohne das Feld alles gleich bleibt (`node werkzeuge/fingerabdruck.js --ohne wesen.ninkasi.<pfad>`, die Werte ohne das Feld müssen die alten im Test sein), dann die neuen Werte eintragen und im Kommentar darüber vermerken
+ Ändern neue Gegenstände oder Gegner die Ebenen oder Populationen, die Fingerabdrücke auf einer Kopie mit den alten Dateien `datenproben/ebenen.js` und `datenproben/populationen.js` (`git show HEAD:<datei>`) gegenprüfen: kommen die alten Werte heraus, die neuen eintragen; `--ohne` ist dafür umständlich, weil es Listeneinträge einzeln nennt
+ Ein Test in `tests/skills.test.js` mit den echten Daten, der die Absicht des Sets prüft (z.B. "vier Tiers vervielfachen die LP"), Erwartungen aus den Daten abgeleitet
+ Ninkasi startet mit Ausrüstung (der Dolch in der Hand): berühren deren Modifikatoren den geprüften Wert, legt der Absichtstest sie zuerst ab (`ninkasi.ausgeruestet = []`), sonst verfälschen sie die Erwartung
+ Mit neuem System: Tests der Mechanik in der Testdatei des Systems, nicht nur die Absicht des Sets
+ EP nur in einem gewöhnlichen Lauf testen (`echtesSpiel()` ohne `spielart`): Arena und Testkammer vergeben keine, der Test sähe dort immer 0
+ `weltLaufenLassen(spiel, zeit)` in `tests/hilfen.js` läuft bis zu einer absoluten Zeit, nicht für eine Dauer: in Schleifen und beim zweiten Aufruf `spiel.zustand.zeit + dauer` übergeben

## 4. Messen

+ `node werkzeuge/arena.js archetypen 300` und dasselbe mit `--ep 0` (rund 205 und 110 s), Zeilen ohne `Stufen` und Warnungen vergleichen
+ Ob die Messung gegen die Vorversion bitgleich bleibt, mit einer Arbeitskopie messen (`git worktree add <scratchpad>/basis HEAD`, danach `git worktree remove`), statt aus den Zahlen der Doku zu schließen; Zeilen mit Dauer und Version ausgenommen; die Arbeitskopie erst fertig anlegen, dann die Messungen parallel starten (nicht in derselben Hintergrundkette, sonst misst die Vorversion ins Leere); auf das Ende warten, indem jede Messung in ihre Ausgabedatei schreibt und die Warteschleife auf die fertigen Dateien prüft, nicht mit `pgrep -f` auf den Namen des Skripts, das findet die Shell der Warteschleife selbst und wartet ewig; fertig ist eine Datei mit der Zeile `Dauer:`, denn die Arena schreibt erst am Ende, eine leere Datei während des Laufs ist kein Fehler
+ Auch die neue Version auf einer eingefrorenen Kopie messen (die Ordner, die das Werkzeug lädt, ins Scratchpad kopieren, sobald der Code steht; der Bot braucht auch `grafik/`): Doku, Tests und Versionsnummer laufen dann weiter, während die Arena rechnet; ändert sich danach noch Code oder Inhalt, den die Messung berührt, neu kopieren und neu messen
+ Die Messungen nach Mustern zerlegen (`--ninkasi <muster> --faeden 1`, je eine Ausgabedatei) und so viele nebeneinander laufen lassen, wie es echte Kerne gibt (`xargs -P`), im Hintergrund; das Ergebnis bleibt dasselbe, und der Vergleich mit der Vorversion geht Muster für Muster
+ Ob ein Muster bitgleich bleibt, zeigen schon 20 Kämpfe je Zeile mit denselben Startwerten; 300 braucht nur das Muster, dessen Skills, Fähigkeiten, Ausrüstung oder Taktik sich ändern
+ Vor dem Vergleich prüfen, dass jede Ausgabedatei die Tabelle enthält (eine Messung kann ohne Fehlermeldung leer bleiben, `diff` meldet dann nur fehlende Zeilen); eine leere wiederholen
+ Was sich ändert (Siege, LP-Verlust, Zeit, Getränke) kurz festhalten; trennt die Arena nicht, das sagen
+ Nennt kein Muster der Arena das Set (`datenproben/arenamuster.js`), das sagen und im Bericht vorschlagen, ob ein passender Archetyp es bekommen soll
+ Wirkt das Set nur am Kessel (Brauen) oder sonst außerhalb des Kampfes, kann die Arena es nicht trennen: schon der Plan sagt, dass die Messung nur prüft, ob alles bitgleich bleibt (auch über die Vorzüge nach Eigenschaften), und die Tests die eigentliche Prüfung sind
+ Wirkt das Set erst in Lebensgefahr (vor dem Tod, bei wenig LP, beim Trinken im Kampf), zählt in `archetypen` nur die Variante `drei_s4`, die einzige, in der auch Muster mit 2500 EP sterben; lernt kein Muster das Set, gleich eine Prüfarena mit Todesfällen anlegen, ohne und mit dem Set auf Stufe 1 (Vorbild `letzter_stand` in `datenproben/arenen.js`)
+ Trennt die Arena `archetypen` das Set nicht, die neue Mechanik in einer Prüfarena messen (etwa eine Variante mit dem neuen Gegenstand in `datenproben/arenen.js`) und prüfen, dass sie gegen die Gegner dort überhaupt wirkt; beim Schildkampf zeigte erst die Prüfarena, dass Gegnerprofile den Tag `nahkampf` nicht tragen
+ Eine neue Prüfarena zuerst klein laufen lassen (etwa 20 Kämpfe) und nachsehen, ob sie misst, was sie soll: Würfe bzw. Fähigkeiten über 0, die Stufen zu Beginn wie gedacht (`skills` braucht auch die Voraussetzungen, in dieser Reihenfolge), Sicht und Abstand weit genug; bei der Alchemie warf Ninkasi zuerst nie und lernte das Set nicht, alle Zeilen waren gleich
+ Erreicht ein Muster mit dem Budget der Arena (2500 EP) die oberen Tiers nicht (Rang 4 und 8), sagt das schon der Plan und macht die Tests zur einzigen Prüfung von Meister und göttlich
+ Lernt ein Muster das Set, prüfen, ob die Lage der Arena seine Tiers auch erreicht (Pegel, Abklingzeit, Vorräte, Taktik; die Brau-Magierin zaubert nüchtern, das spätere Verpatzen von Magie allgemein greift nie); wenn nicht, das im Bericht sagen statt aus gleichen Zahlen auf ein schwaches Set zu schließen
+ Gleicht ein Muster trotz neuem Set und neuer Fähigkeit exakt der Vorversion, prüfen, ob seine Taktik die Fähigkeit überhaupt einsetzt (die Rausch-Seherin sah ihre Gegner erst unter 4 Feldern, die Taktik `fernkampf` nutzt Kontrolle erst ab 4); wenn nicht, auf einer Kopie mit angepasster Taktik gegenmessen und beides berichten
+ Verdrängt das Set in der Verteilung eines Musters ein anderes (Rauschkraft nahm der Brauserkerin die Wuchtwaffen), dieselbe Verteilung zusätzlich ohne das Set messen, etwa mit einer Kopie des Musters, die es nicht nennt und vor den übrigen Vorzügen `{ ohne: [set] }` trägt (sonst lernt sie es über die Vorzüge nach Eigenschaften doch); sonst misst die Arena den Tausch statt des Sets
+ Nannte ein Muster das Set schon vor der Umsetzung, misst die Vorversion bereits seine Verteilung ohne das Set; eine Kopie des Musters mit `{ ohne }` ist dann nicht nöti, außer die Version ändert auch Probeinhalt, den das Muster nutzt (bei Schärfe den Gedankenstich): dann drei Messungen, Vorversion, neue Version mit einer Kopie der Arbeitskopie, in der das Muster das Set nicht nennt und `{ ohne }` trägt, und neue Version; die mittlere trennt den Probeinhalt vom Set

## 5. Doku nachführen

+ Steht das Set in `docs/Skills.md` nur als Punkt unter einer Unterkategorie (Schulen, Wege, Disziplinen), bekommt es eine eigene Überschrift darunter, der Punkt verweist mit "siehe unten" (wie die Gattungen im Kampf)
+ `docs/Skills.md`: unter der Überschrift des Sets als erste Zeile **Im Spiel** (Überschrift selbst unverändert, sonst brechen die Verweise "Skills.md, <Set>"); weicht die Umsetzung vom Entwurf ab (Tiers, Verhältnisse), den Eintrag angleichen; die Zeile "Umsetzung" der Kategorie nennt keine Sets, nur fehlende Systeme, also nachführen, wenn ein System dazukommt
+ `docs/Systemausbau.md`, Punkt 20: das Set in die Zeile "Umgesetzte Sets" eintragen und aus der Reihenfolge der Umsetzung streichen, seine Probewerte streichen, erledigte Bausteine streichen
+ `docs/Entwicklung.md`: Grundgerüst (das Set mit seinen Zahlen) und Messwerte (die Messung ersetzt die vorige der Arena `archetypen`)
+ Mit neuem System: das zuständige technische Dokument (`docs/Wesen.md`, `docs/Wirkungen.md`, `docs/Welt.md`) und sein "Mitprüfen"
+ Die Dokumente nach dem Set und seinen Mechaniken durchsuchen (`grep -rn "<Set>" docs/`), auch Design-Dokumente wie `docs/Stoffwechsel.md`: dort können Aussagen stehen, denen die Umsetzung widerspricht (etwa "ohne die Schwellen zu verschieben"); Widersprüche melden und mit Vorschlag zur Wahl stellen
+ Kopfzeile "Stand:" der geänderten Dokumente; keine Versionsnummern in den Dokumenten

## 6. Abschließen

+ Nummer in `src/version.js` erhöhen, erst nach den Messungen (Schritt 4) oder wenn sie auf eingefrorenen Kopien laufen, sonst steht in der Kopfzeile der Messung je nach Zeitpunkt die alte oder die neue Nummer
+ Während der Arbeit nur die Tests der berührten Systeme (`node --test tests/skills.test.js …`), vor dem Commit `node --test tests/` und `node werkzeuge/bot.js 5 1500` fehlerfrei, vor dem Push `LANGSAM=1 node --test tests/` und `node werkzeuge/bot.js` (Stufen in `docs/Entwicklung.md`, Tests und Balancing)
+ Scheitert der Bot, nicht vorschnell das Set verdächtigen: neue Daten verschieben die Entscheidungen des Bots und können alte Fehler sichtbar machen; meldet er "Text fehlt", den Ort wie in `docs/Entwicklung.md`, Stolpersteine, suchen
+ Bericht mit Zahlen und Messung; Commit (`Version X.Y.Z: Set <Name>`), annotierter Tag und Push erst auf Zuruf
+ Die Gedächtnisnotiz zum Skillsystem nachführen

## 7. Rückkopplung

+ Nach jedem Set prüfen, was dieser Skill daraus lernt: fehlte ein Schritt, war einer überflüssig oder in falscher Reihenfolge, wird eine Entscheidung des Nutzers zur Regel für künftige Sets, wiederholte sich eine Prüfung von Hand
+ Funde im Bericht als Vorschlag nennen und erst mit Freigabe in den Skill übernehmen
+ Rückwirkend: sähen frühere Sets nach einer neuen Regel anders aus, kommt das als Fund in `docs/Systemausbau.md`, Punkt 20, statt still nachgebessert zu werden
