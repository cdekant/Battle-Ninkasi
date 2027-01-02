// Mehrere Ebenen: Start auf der Treppe, Wechsel, verlassene Ebenen ruhen, Hub, Population nach Tiefe;
// Plan des Laufs und Erzeugung in Schritten
import { test } from "node:test";
import assert from "node:assert/strict";
import { anmelden, abmelden } from "../src/kern/register.js";
import { unerreichbareFelder } from "../src/welt/ebenenschritte.js";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { rohdaten, texteDe as texte } from "../src/inhalt.js";
import { meldungenMitschneiden } from "./hilfen.js";
import { datenLaden, neuesSpiel, befehlGeben, spielstand, nachspielen } from "../src/kern/spiel.js";
import { spielerin, alleEntitaeten, istWesen } from "../src/kern/zustand.js";
import { indexPruefen } from "../src/kern/raumindex.js";
import { warteschlangeGueltig } from "../src/kern/zeit.js";
import { gelaendeAuf } from "../src/welt/karte.js";
import { eintraegeFuerTiefe } from "../src/welt/population.js";
import { ebeneWechseln } from "../src/systeme/ebenen.js";
import { zustandSetzen } from "../src/systeme/zustaende.js";
import { vorbereiten } from "../src/kern/daten.js";
import { rohdatenMitTesteintraegen } from "./hilfen.js";
import { fingerabdruecke, ohneFeld } from "../werkzeuge/fingerabdruck.js";

const DATEN = datenLaden(rohdaten, { texte });
const treppeUnter = (spiel) => { const { x, y } = spielerin(spiel.zustand).position; return gelaendeAuf(spiel, x, y)?.treppe ?? null; };
const gegnerIds = (spiel) => alleEntitaeten(spiel.zustand).filter((entitaet) => istWesen(entitaet) && entitaet.id !== spiel.zustand.spielerinId).map((entitaet) => entitaet.id);

test("Das Spiel beginnt in der Starttiefe auf der Treppe hinauf", () => {
  const spiel = neuesSpiel(DATEN, 3);
  assert.equal(spiel.zustand.tiefe, 1);
  assert.equal(spiel.zustand.ebene.name, "keller");
  assert.equal(treppeUnter(spiel), "auf");
  assert.ok(gegnerIds(spiel).length >= rohdaten.ebenen.keller.population.anzahl[0], "mindestens so viele, wie die Ebene bestellt");
});

test("Hinauf in den Hub und zurück: die verlassene Ebene ruht und kommt unverändert wieder", () => {
  const spiel = neuesSpiel(DATEN, 3);
  spiel.daten = { ...DATEN, zustaende: { ...DATEN.zustaende, phantomtest_dauer: { text: "z.test", dauer: 100000 } } };
  const meldungen = meldungenMitschneiden(spiel);
  const gegner = gegnerIds(spiel);
  const einer = spiel.zustand.entitaeten[gegner[0]];
  zustandSetzen(spiel, einer, "phantomtest_dauer", {});
  const positionVorher = { ...einer.position };

  assert.equal(befehlGeben(spiel, { art: "treppe" }).ok, true);
  assert.equal(spiel.zustand.tiefe, 0);
  assert.equal(spiel.zustand.ebene.name, "hub");
  assert.equal(treppeUnter(spiel), "ab", "angekommen an der Treppe hinab");
  assert.deepEqual(gegnerIds(spiel), [], "der Hub ist leer");
  assert.ok(spiel.zustand.abgelegteEbenen[1]);
  assert.ok(!spiel.zustand.warteschlange.some((eintrag) => eintrag.art === "akteur" && gegner.includes(eintrag.akteurId)));
  assert.deepEqual(meldungen.find((meldung) => meldung.art === "ebene_gewechselt").tiefe, 0);

  for (let i = 0; i < 5; i++) befehlGeben(spiel, { art: "warten" });
  const endeVorher = spiel.zustand.abgelegteEbenen[1].entitaeten[einer.id].zustaende[0].ende;
  // geprüft vor der Rückkehr: danach darf das Wesen gleich seinen nächsten Zug machen
  assert.deepEqual(spiel.zustand.abgelegteEbenen[1].entitaeten[einer.id].position, positionVorher, "die Ebene hat geruht");
  const zeitVorher = spiel.zustand.zeit;
  assert.equal(befehlGeben(spiel, { art: "treppe" }).ok, true);
  assert.equal(spiel.zustand.tiefe, 1);
  assert.equal(treppeUnter(spiel), "auf");
  assert.deepEqual(gegnerIds(spiel), gegner, "dieselben Wesen");
  assert.ok(spiel.zustand.entitaeten[einer.id].zustaende[0].ende > endeVorher, "das Ende des Zustands ist nachgerückt");
  assert.ok(spiel.zustand.warteschlange.every((eintrag) => eintrag.zeit >= zeitVorher), "nichts liegt in der Vergangenheit");
  assert.ok(warteschlangeGueltig(spiel.zustand));
  assert.deepEqual(indexPruefen(spiel.zustand), []);
  assert.deepEqual(spiel.zustand.abgelegteEbenen, { 0: spiel.zustand.abgelegteEbenen[0] });
});

test("Neue Tiefen werden erzeugt, je Startwert wiederholbar; die tiefste hat keine Treppe hinab", () => {
  const erste = neuesSpiel(DATEN, 8), zweite = neuesSpiel(DATEN, 8);
  ebeneWechseln(erste, 2);
  ebeneWechseln(zweite, 2);
  assert.equal(erste.zustand.ebene.felder.join("\n"), zweite.zustand.ebene.felder.join("\n"));
  assert.notEqual(erste.zustand.ebene.felder.join("\n"), erste.zustand.abgelegteEbenen[1].ebene.felder.join("\n"), "jede Tiefe eigen");
  assert.equal(treppeUnter(erste), "auf");
  assert.ok(erste.zustand.ebene.felder.join("").includes(">"));
  assert.ok(gegnerIds(erste).every((id) => erste.zustand.warteschlange.some((eintrag) => eintrag.akteurId === id)), "alle eingereiht");
  ebeneWechseln(erste, DATEN.abfolge.length - 1);
  assert.ok(!erste.zustand.ebene.felder.join("").includes(">"), "unter der tiefsten Tiefe gibt es nichts");
});

test("Treppe: nur auf einer Treppe, nur für Ninkasi, nicht über die Abfolge hinaus; Nachspielen über Ebenen hinweg", () => {
  const spiel = neuesSpiel(DATEN, 5);
  befehlGeben(spiel, { art: "treppe" });
  befehlGeben(spiel, { art: "bewegen", dx: 1, dy: 0 });
  assert.equal(befehlGeben(spiel, { art: "treppe" }).grund, "keine_treppe");
  befehlGeben(spiel, { art: "bewegen", dx: -1, dy: 0 });
  befehlGeben(spiel, { art: "treppe" });
  for (let i = 0; i < 3; i++) befehlGeben(spiel, { art: "warten" });
  const nachgespielt = nachspielen(DATEN, JSON.parse(JSON.stringify(spielstand(spiel))));
  assert.equal(JSON.stringify(nachgespielt.zustand), JSON.stringify(spiel.zustand));

  const hub = neuesSpiel(DATEN, 5);
  ebeneWechseln(hub, 0);
  hub.zustand.plan.tiefen = hub.zustand.plan.tiefen.slice(0, 1);
  assert.equal(befehlGeben(hub, { art: "treppe" }).grund, "keine_treppe", "ohne Tiefe darunter");
});

test("Population: gewichtet nach Tiefe, Rudel beieinander, Gegner aus der Tiefe, Affixe", () => {
  const tabelle = [{ typ: "a", gewicht: 10, tiefe: [1, 3] }, { typ: "b", gewicht: 2, tiefe: [1, 1] }, { typ: "c", gewicht: 5, tiefe: [2, 3] }];
  assert.deepEqual(eintraegeFuerTiefe(tabelle, 1).map((eintrag) => eintrag.typ), ["a", "b"]);
  assert.deepEqual(eintraegeFuerTiefe(tabelle, 3).map((eintrag) => eintrag.typ), ["a", "c"]);

  const roh = rohdatenMitTesteintraegen();
  roh.zustaende = { ...roh.zustaende, zaeh: { text: "zustand.zaeh" } };
  roh.populationen = { ...roh.populationen, test: [{ typ: "testwesen", gewicht: 1, tiefe: [3, 3], rudel: [3, 3], affixe: [{ zustand: "zaeh", chance: 100 }] }] };
  roh.ebenen.keller.population = { tabelle: "test", anzahl: [6, 6] };
  roh.regeln.population.tieferChance = 100;
  roh.regeln.population.tieferBis = 2;
  const spiel = neuesSpiel(datenLaden(roh, {}), 2);
  const gegner = gegnerIds(spiel).map((id) => spiel.zustand.entitaeten[id]);
  assert.equal(gegner.length, 6, "aus Tiefe 3 gezogen, obwohl die Ebene Tiefe 1 ist");
  assert.ok(gegner.every((wesen) => wesen.zustaende?.[0]?.name === "zaeh"));
  const [erste, zweite, dritte] = gegner;
  const abstand = (eins, zwei) => Math.max(Math.abs(eins.position.x - zwei.position.x), Math.abs(eins.position.y - zwei.position.y));
  assert.ok(abstand(erste, zweite) <= 2 && abstand(erste, dritte) <= 2, "ein Rudel steht beieinander");
});

test("Datenprüfung: Abfolge, Starttiefe, feste Karte, Population und Tabellen", () => {
  const pruefen = (aendern) => {
    const daten = rohdatenMitTesteintraegen();
    aendern(daten);
    return vorbereiten(daten).fehler;
  };
  const erwartet = [
    [(daten) => { daten.abfolge = ["hub", "atlantis"]; }, 'Ebene "atlantis"'],
    [(daten) => { daten.starttiefe = 9; }, "starttiefe"],
    [(daten) => { daten.ebenen.testkarte.karte = ["###", "#?#", "###"]; }, "unbekannte Kennungen ?"],
    [(daten) => { daten.ebenen.testkarte.karte = ["###", "#.", "###"]; }, "gleich langer Zeilen"],
    [(daten) => { daten.ebenen.testebene.population.tabelle = "zoo"; }, 'Tabelle "zoo"'],
    [(daten) => { daten.ebenen.testebene.population.anzahl = [9, 3]; }, "anzahl muss [min, max]"],
    [(daten) => { daten.populationen.testtabelle[0].tiefe = [3]; }, "tiefe muss [von, bis]"],
    [(daten) => { daten.populationen.testtabelle[0].gewicht = 0; }, "gewicht"],
    [(daten) => { daten.populationen.testtabelle[0].affixe = [{ zustand: "gibt_es_nicht", chance: 10 }]; }, 'Zustand "gibt_es_nicht"'],
    [(daten) => { daten.gelaende.testgelaende.treppe = "seitwaerts"; }, "treppe muss"],
    [(daten) => { daten.regeln.population.tieferChance = 120; }, "tieferChance"],
    [(daten) => { daten.regeln.ebenen.versuche = 0; }, "regeln.ebenen.versuche"],
    [(daten) => { daten.ebenen.testkarte.schritte = ["karte_fest", "zauberei", "ebene_anlegen"]; }, 'Ebenenschritt "zauberei" ist nicht angemeldet'],
    [(daten) => { daten.ebenen.testebene.schritte = ["karte_digger", "ebene_anlegen", "population"]; }, '"population" braucht freie_felder'],
    [(daten) => { daten.ebenen.testkarte.schritte = ["karte_fest", "ebene_anlegen", "erreichbarkeit"]; }, "muss vor dem Anlegen der Ebene stehen"],
    [(daten) => { daten.ebenen.testkarte.schritte = ["karte_fest", "erreichbarkeit"]; }, "kein Schritt legt die Ebene an"],
    [(daten) => { daten.regeln.ebenen.schritteFest = []; }, "regeln.ebenen.schritteFest (für ebenen.hub)"],
  ];
  for (const [aendern, teilDerMeldung] of erwartet) assert.ok(pruefen(aendern).some((meldung) => meldung.includes(teilDerMeldung)), teilDerMeldung);
});

// Fingerabdruck der Ebenen aus 0.32.0, vor der Erzeugung in Schritten: der Umbau ändert keine Ebene. Ändern neue
// Inhalte oder Regeln die Ebenen absichtlich, werden die Werte hier neu festgehalten. Neu festgehalten mit 0.39.0, weil
// die KI-Daten der Wesen das Format der Handlungen bekamen (ohne die KI gerechnet blieben die Werte gleich); neu mit
// 0.42.0 für zweck an Gegenständen, Ausstattung und die Handlung nutzen (ohne diese Felder blieben die Werte gleich);
// neu mit 0.50.0 für Wegpunkte, Wachzustand und Anführerin aus der Population und das Umherziehen (die Wesen ziehen
// schon beim Wechsel der Ebene; ohne diese Felder und ohne ihre Züge blieb die Erzeugung gleich); neu mit 0.52.0 für
// den dunklen Keller in Tiefe 2, die Laterne und sicht.imDunkeln an Ninkasi (mit der alten Abfolge, ohne Laterne und
// ohne imDunkeln blieben die Werte gleich); neu mit 0.58.0 für das Tempo Ninkasis (kosten am Wesen und an der Faust)
// und die Kosten der Waffen (mit den alten Kosten blieben die Werte gleich); neu mit 0.59.0 für den Sprint in Ninkasis
// Fähigkeiten und zeit und verlangsamung an der Ausrüstung (ohne diese Felder blieben die Werte gleich, auch mit dem
// Aufschlag der Türen); neu mit 0.60.0 für die Normierung von Essigbakterium und Fernkämpfer-Test (LP, EP, Biss; mit
// den alten Werten blieben die Werte gleich); neu mit 0.61.0 für die Sicht (Ninkasis Sichtweite 6, Sicht je Lichtstufe
// und sicht.imFinstern statt imDunkeln; mit Sichtweite 8, vollem Anteil und dem alten Namen blieben die Werte gleich);
// neu mit 0.62.0 für Ninkasis Stoffwechsel (Kurven nach der Norm, imKampf, kampfgewinn; mit den alten Daten des
// Stoffwechsels blieben die Werte gleich); neu mit 0.63.0 für Ninkasis Skala des Pegels (Kurven mal 4, Stufen,
// Strafen des Rauschs; mit dem alten Stoffwechsel blieben die Werte gleich); neu mit 0.64.0 für Glimmer, Filmriss und
// Gedankenstich an Ninkasi (ohne die drei blieben die Werte gleich); neu mit 0.67.0 für mehr Gegner in größeren
// Rudeln, EP mal 7 und die MP-Kurve mit Optimum bei leichtem Pegel (mit den alten Werten blieben die Werte gleich);
// dazu mit 0.67.0 für Leder gegen Säure (unempfindlich, ruestung.saeure) und die Haltbarkeit 40 des Kupferhelms (mit
// den alten Werten blieben die Werte gleich, die Prüfstücke der Arenen ändern nichts); neu mit 0.68.0 für Ninkasis
// Grundausstattung (Dolch angelegt, Wurfmesser) und die LP der Gegner mal 1,36 (ohne Ausstattung und mit den alten LP
// blieben die Werte gleich); neu mit 0.70.0 für die EP aus Tiefe und Wissen statt je Feld (freieEp, tiefsteTiefe an
// Ninkasi; ohne diese beiden Felder blieben die Werte gleich); neu mit 0.71.0 für die Fernwaffen im Keller (Schleuder,
// Kurzbogen, Steine und Pfeile) und Kosten und Bruchchance der Wurfwaffen (mit den alten Gegenständen des Kellers und
// den alten Wurfwaffen blieben die Werte gleich); neu mit 0.72.0 für das Brauen (Zutaten und Tonkessel im Keller, Kulturen
// an Ninkasi; ohne diese drei blieben die Werte gleich); neu mit 0.73.0 für das Volumen des Suds (Zutaten je Stück und
// Portion), die wilde Hefe als Startkultur und die Kulturproben im Keller (mit den alten Zahlen der Zutaten, den alten
// Kulturen und ohne die Krüge blieben die Werte gleich); neu mit 0.74.0 für die Tontafel mit dem Rezept im Keller (ohne
// sie blieben die Werte gleich); neu mit 0.75.0 für die wilde Flora jeder Ebene (ohne den Ebenenschritt flora blieben die
// Werte gleich); neu mit 0.76.0 für den Absud (Malzsorten, Kräuter und zwei Absude im Keller, Etiketten der Absude; ohne
// diese blieben die Werte gleich); neu mit 0.77.0 für die wilde Hefe im Keller und den Start ohne Kultur (ohne die
// Hefe in der Population und mit kulturen: ["wilde_hefe"] als letztem Feld an Ninkasi blieben die Werte gleich); neu mit
// 0.80.0 für den Kveikring im Keller (ohne ihn blieben die Werte gleich); neu mit 0.81.0 für den Braukessel im Hub und
// Holz- und Kupferkessel im Keller (ohne diese blieben die Werte gleich); neu mit 0.83.0 für die Tontafeln der Brauschulen
// im Keller und die Tags der Zutaten (ohne beide blieben die Werte gleich); neu mit 0.84.0 für die Modifikatoren der
// Kamille auf die Wirkung (ohne sie blieben die Werte gleich); neu mit 0.85.0 für die Zusätze von Kamille und Senfsaat
// und ihre Zustände (ohne sie blieben die Werte gleich); neu mit 0.87.0 für die Tontafel mit dem Rezept des Absuds im
// Keller (ohne sie blieben die Werte gleich).
// neu nach der Umbenennung von Stärke zu Grad im Absud (Feldnamen des Getränks, sonst dieselben Ebenen); neu für das
// Gewicht 11 statt 10 der Essigbakterien in der Population (mit 10 blieben die Werte gleich); neu mit 0.98.0 für den Durst
// (Wert und Stufen an Ninkasi, Zweck durst der Getränke) und die halbierte Regeneration der LP (ohne sie blieben die
// Werte gleich); neu für die kleinere Probeebene (90x38 statt 120x40, weniger Wesen, Biere, Fallen und Fackeln); neu
// mit 0.100.0 für die Gattungen an Faust, Kelle und Fasshammer und die Fackel im Keller (mit den alten Tags und ohne
// die Fackel blieben die Werte gleich); neu mit 0.100.9 für die Umbenennung von freieEp in epGuthaben an Ninkasi (mit
// dem alten Namen blieben die Werte gleich); neu mit 0.100.10 für Ausweichabzug statt Modifikator und Verlangsamung aus
// dem Gewicht an der Ausrüstung (mit den alten Feldern blieben die Werte gleich); neu mit 0.100.19 für nurSchritte am
// Torkeln Ninkasis (ohne das Feld blieben die Werte gleich); neu mit 0.100.20 für die Sichtweite 3 statt 6 Ninkasis
// (mit 6 blieben die Werte gleich; es ändern sich nur ihr Wert, die erkundeten Felder und die EP fürs erste Sehen);
// neu mit 0.100.25 für das Schaummonster in der Population des Kellers (ohne den Eintrag blieben die Werte gleich);
// neu mit 0.100.64 für kampfgewinn.pegel an Ninkasi (Kampfrausch; ohne den Eintrag blieben die Werte gleich); neu mit
// 0.100.67 für die Eignung zum Parieren an Dolch, Fackel, Fasshammer und Prüfzweihänder (ohne sie blieben die Werte gleich);
// neu mit 0.100.69 für Schwanz- und Schleimmonster in der Population des Kellers (ohne die Einträge blieben die Werte gleich);
// neu mit 0.100.70 für das Profil tritt an Ninkasi (Trunkene Faust; ohne das Profil blieben die Werte gleich); neu mit
// 0.100.77 für die Gewichte 6 und 8 der Fernkämpfer in Tiefe 2 und 3 (mit 5 blieben die Werte gleich); neu mit 0.100.83
// für den Schulterwurf in den Fähigkeiten der Probe-Ninkasi (ohne ihn blieben die Werte gleich); neu mit 0.100.98 für die
// Tontafeln des Banns und die Bannweberin im Keller (ohne sie blieben die Werte gleich); neu mit 0.100.100 für die
// Katakomben unter dem Keller, Tiefe 3 hat nun eine Treppe hinab (ohne sie in der Abfolge blieben die Werte gleich);
// neu mit 0.100.102 für die Tontafeln der Furcht und den Klagegeist (mit den alten Ebenen und Populationen blieben die
// Werte gleich); neu mit 0.100.106 für die Tontafeln der Kontrolle (mit den alten Ebenen blieben die Werte gleich);
// neu mit 0.100.107 für die Tontafeln von Segen und Fluch und die Fluchpriesterin (mit den alten Ebenen und Populationen
// blieben die Werte gleich); neu mit 0.100.108 für die MP-Kurve ohne Regeneration bei Pegel 0 (mit der alten Kurve blieben
// die Werte gleich); neu mit 0.100.109 für LP und MP, die im Kampf fließen (mit imKampf 0 für beide blieben die Werte
// gleich); neu mit 0.100.113 für Ninkasis Kurven der LP und PP und schwundImKampf (mit dem alten Stoffwechsel blieben die
// Werte gleich); neu mit 0.100.114 für den Lohn des Rauschs, stärkere Psi in rausch.modifikatoren (mit den alten blieben
// die Werte gleich); neu mit 0.100.116 für die Tontafel der Qual (mit den alten Ebenen blieben die Werte gleich);
// neu mit 0.100.117 für die Tontafel des Blinzelns (mit den alten Ebenen blieben die Werte gleich); neu mit
// 0.100.118 für die Tontafel des Fortstoßens (mit den alten Ebenen blieben die Werte gleich); neu mit 0.100.119 für die
// Traumdeuterin (mit den alten Populationen blieben die Werte gleich); neu mit 0.100.120 für die Tontafeln
// der Hellsicht und das Segensamulett im Keller (mit den alten Ebenen blieben die Werte gleich); neu mit
// 0.100.121 für die Tontafeln der Beschwörung (mit den alten Ebenen blieben die Werte gleich); neu mit 0.100.123 für die
// Tontafel der Spontanen Gärung (mit den alten Ebenen blieben die Werte gleich); neu mit 0.100.124 für die Feigen
// (mit den alten Ebenen blieben die Werte gleich); neu mit 0.100.127 für vermaelzt an der Gerste (ohne das Feld blieben
// die Werte gleich); neu mit 0.100.128 für die Granatäpfel (mit den alten Ebenen blieben die Werte gleich);
// neu mit 0.100.129 für den Dattelsirup (mit den alten Ebenen blieben die Werte gleich);
// neu mit 0.100.130 für den Kümmel (mit den alten Ebenen blieben die Werte gleich);
// neu mit 0.100.132 für den Tag dolch am Dolch (ohne den Tag blieben die Werte gleich);
// neu mit 0.100.133 für den Tag bogen am Kurzbogen (ohne den Tag blieben die Werte gleich);
// neu mit 0.100.134 für das Braupaddel im Keller und in den Katakomben (mit den alten Ebenen blieben die Werte gleich).
test("Erzeugung in Schritten: dieselben Ebenen wie vorher", () => {
  const erwartet = { 1: "641446db8cf27de7", 2: "256fc68cf4fac685", 3: "34dc31c2a5d47d1d", 42: "0181653ab11e0ec0", 4711: "8c25f42dfd82a300" };
  // gerechnet in werkzeuge/fingerabdruck.js (ohne Erinnerung der Karte und Duft); mit --ohne prüft das Werkzeug, dass ein
  // neues Feld die Ebenen nur durch sein Dasein ändert
  assert.deepEqual(fingerabdruecke(DATEN), erwartet);
});

test("Werkzeug Fingerabdruck: ohneFeld nimmt Schlüssel und Listeneinträge nach Name oder Index heraus", () => {
  const roh = { wesen: { a: { angriffe: [{ name: "faust" }, { name: "tritt" }], sicht: { reichweite: 3, imFinstern: 2 } } } };
  assert.deepEqual(ohneFeld(roh, "wesen.a.angriffe.tritt").wesen.a.angriffe, [{ name: "faust" }]);
  assert.deepEqual(ohneFeld(roh, "wesen.a.angriffe.0").wesen.a.angriffe, [{ name: "tritt" }]);
  assert.deepEqual(ohneFeld(roh, "wesen.a.sicht.imFinstern").wesen.a.sicht, { reichweite: 3 });
  assert.equal(roh.wesen.a.angriffe.length, 2, "die Rohdaten bleiben unberührt");
  assert.throws(() => ohneFeld(roh, "wesen.a.angriffe.biss"), /"biss" gibt es nicht/);
});

test("Plan des Laufs: beim Start aus Startwert und Daten, eigene Planschritte erreichen die Ebenenschritte", () => {
  const spiel = neuesSpiel(DATEN, 7);
  assert.deepEqual(spiel.zustand.plan, { starttiefe: DATEN.starttiefe, tiefen: DATEN.abfolge.map((vorlage) => ({ vorlage, inhalte: [] })) });

  const planschritt = (planSpiel, plan, zufall) => { plan.tiefen[2].inhalte.push({ art: "testschatz", wurf: zufall[0] }); };
  const gesehen = [];
  const ebenenschritt = { braucht: ["ebene"], liefert: [], ausfuehren: (schrittSpiel, bau) => gesehen.push({ tiefe: bau.tiefe, inhalte: bau.planEintrag.inhalte }) };
  anmelden("planschritte", "testschatz", planschritt);
  anmelden("ebenenschritte", "testschatz", ebenenschritt);
  try {
    const roh = rohdatenMitTesteintraegen();
    for (const vorlage of new Set(roh.abfolge.slice(1))) roh.ebenen[vorlage].schritte = [...roh.regeln.ebenen.schritteErzeugt, "testschatz"];
    const daten = datenLaden(roh, {});
    const erste = neuesSpiel(daten, 7), zweite = neuesSpiel(daten, 7);
    assert.deepEqual(erste.zustand.plan, zweite.zustand.plan, "wiederholbar");
    assert.equal(erste.zustand.plan.tiefen[2].inhalte[0].art, "testschatz");
    ebeneWechseln(erste, 2);
    assert.deepEqual(gesehen.map((eintrag) => eintrag.tiefe), [1, 1, 2]);
    assert.equal(gesehen[2].inhalte[0].art, "testschatz", "die Ebene liest ihren Eintrag im Plan");
  } finally {
    abmelden("planschritte", "testschatz");
    abmelden("ebenenschritte", "testschatz");
  }
});

test("Schritte aus den Daten: eine Ebene ohne Population, Gegenstände und Fallen", () => {
  const roh = rohdatenMitTesteintraegen();
  roh.ebenen.keller.schritte = ["karte_digger", "tueren", "treppen", "gelaende_objekte", "erreichbarkeit", "ebene_anlegen"];
  const spiel = neuesSpiel(datenLaden(roh, {}), 3);
  const ninkasi = spiel.zustand.entitaeten[spiel.zustand.spielerinId];
  assert.deepEqual(alleEntitaeten(spiel.zustand).filter((entitaet) => entitaet.getragenVon === undefined).map((entitaet) => entitaet.id), [ninkasi.id], "nur Ninkasi, dazu ihre Ausstattung");
  assert.ok(alleEntitaeten(spiel.zustand).every((entitaet) => entitaet.id === ninkasi.id || entitaet.getragenVon === ninkasi.id));
  assert.equal(treppeUnter(spiel), "auf");
});

test("Erreichbarkeit: Inseln verwerfen den Versuch, der nächste würfelt neu; ohne Erfolg ein Fehler", () => {
  const insel = ["#####", "#.#.#", "#####"];
  const mitInsel = (zeilen) => zeilen.map((zeile) => [...zeile]);
  assert.deepEqual(unerreichbareFelder({ daten: DATEN }, mitInsel(insel), { x: 1, y: 1 }), [{ x: 3, y: 1 }]);
  assert.deepEqual(unerreichbareFelder({ daten: DATEN }, mitInsel(["#####", "#.+.#", "#####"]), { x: 1, y: 1 }), [], "Türen zählen als offen");
  assert.deepEqual(unerreichbareFelder({ daten: DATEN }, mitInsel(["####", "#.##", "##.#", "####"]), { x: 1, y: 1 }), [], "diagonal verbunden");

  const versuche = [];
  anmelden("ebenenschritte", "testkarte_insel", {
    braucht: [], liefert: ["karte", "treppen"],
    ausfuehren(spiel, bau) {
      versuche.push(bau.schluessel);
      bau.zeilen = mitInsel(bau.versuch === 1 ? insel : ["#####", "#...#", "#####"]);
      bau.treppen = { treppeAuf: null, treppeAb: { x: 1, y: 1 } };
    },
  });
  try {
    const roh = rohdatenMitTesteintraegen();
    roh.ebenen.testinsel = { breite: 10, hoehe: 10, gelaende: { wand: "wand", boden: "boden" }, schritte: ["testkarte_insel", "erreichbarkeit", "ebene_anlegen"] };
    roh.abfolge = ["testinsel"];
    roh.starttiefe = 0;
    const spiel = neuesSpiel(datenLaden(roh, {}), 1);
    assert.deepEqual(versuche, ["ebene.0.testinsel", "ebene.0.testinsel.versuch2"]);
    assert.equal(spiel.zustand.ebene.felder[1], "#...#");

    const immerInsel = rohdatenMitTesteintraegen();
    immerInsel.ebenen.inselkarte = { karte: insel };
    immerInsel.abfolge = ["inselkarte"];
    immerInsel.starttiefe = 0;
    assert.throws(() => neuesSpiel(datenLaden(immerInsel, {}), 1), /nach 10 Versuchen keine gültige Karte/);
  } finally {
    abmelden("ebenenschritte", "testkarte_insel");
  }
});

test("Gegenstände nur in Räumen: mit gegenstaendeNurInRaeumen liegt keiner in einem Gang, ohne die Angabe schon", () => {
  const raeume = [];
  anmelden("ebenenschritte", "testraeume", { braucht: ["karte", "raeume"], liefert: [], ausfuehren(spiel, bau) { raeume.splice(0, raeume.length, ...bau.raeume); } });
  try {
    const imGang = (nurInRaeumen) => {
      const roh = rohdatenMitTesteintraegen();
      roh.ebenen.keller.gegenstaendeNurInRaeumen = nurInRaeumen;
      roh.ebenen.keller.schritte = roh.regeln.ebenen.schritteErzeugt.flatMap((name) => (name === "karte_digger" ? [name, "testraeume"] : [name]));
      const daten = datenLaden(roh, {});
      let gaenge = 0, gesamt = 0;
      for (const startwert of [1, 2, 3]) {
        const spiel = neuesSpiel(daten, startwert);
        for (const { position } of alleEntitaeten(spiel.zustand).filter((entitaet) => daten.gegenstaende[entitaet.typ] && entitaet.position)) {
          gesamt++;
          if (!raeume.some((raum) => position.x >= raum.getLeft() && position.x <= raum.getRight() && position.y >= raum.getTop() && position.y <= raum.getBottom())) gaenge++;
        }
      }
      const bestellt = 3 * roh.ebenen.keller.gegenstaende.reduce((summe, { anzahl }) => summe + anzahl, 0);
      assert.equal(gesamt, bestellt, "nichts fällt weg");
      return gaenge;
    };
    assert.equal(imGang(true), 0);
    assert.ok(imGang(false) > 0);
  } finally {
    abmelden("ebenenschritte", "testraeume");
  }
  const falsch = rohdatenMitTesteintraegen();
  falsch.ebenen.keller.gegenstaendeNurInRaeumen = "ja";
  assert.throws(() => datenLaden(falsch, {}), /gegenstaendeNurInRaeumen/);
});
