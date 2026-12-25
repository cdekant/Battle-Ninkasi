// Sinne (siehe docs/Wesen.md, Wahrnehmung): Arten der Wahrnehmung, Spüren ohne Licht und gedämpft durch Festes,
// Bemerken und Jagen nach Gespürtem, Gefahr und Untersuchen für Ninkasi.
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { miniSpiel, wesen, spielerinSetzen, rohdatenMitTesteintraegen } from "./hilfen.js";
import { vorbereiten } from "../src/kern/daten.js";
import { alle, holen } from "../src/kern/register.js";
import { feldIndex } from "../src/welt/karte.js";
import { wahrnehmungsart, nimmtWahr, spuert, spuerweg, spuerfelder, spuerkarte, spuerwegUeberKarte, reichweiteSpueren, wesenMitWahrnehmungsart, WAHRNEHMUNGSARTEN } from "../src/systeme/sinne.js";
import { wahrnehmen } from "../src/systeme/wahrnehmung.js";
import { wahrgenommeneFeinde } from "../src/systeme/gefahr.js";
import { feldBeschreiben } from "../src/systeme/untersuchen.js";
import { gelaendeSetzen } from "../src/systeme/gelaende.js";

const RAUM = [
  "###########",
  "#.........#",
  "#.........#",
  "###########",
];

// Zwei Kammern, getrennt durch eine Wand mit einem Feld in der Mitte (Kennung frei wählbar)
const kammern = (mitte) => [
  "#######",
  `#..${mitte}..#`,
  "#######",
];

const GELAENDE = {
  wasser: { text: "gelaende.wasser", kennung: "~", passierbar: false, passierbarFuer: ["fliegend"], durchsichtig: true },
};

// Ein jagendes Bakterium mit Sicht und Spüren
const spuerer = (spiel, x, y, zusatz = {}) =>
  wesen(spiel, x, y, "verderber", 20, { ki: { modul: "jagen", letzteBekanntePosition: null }, sicht: { reichweite: 8 }, spueren: { reichweite: 3 }, ...zusatz });

function finster(karte = RAUM) {
  const spiel = miniSpiel(karte, { gelaende: GELAENDE });
  spiel.zustand.ebene.licht = { grundhelligkeit: 0 };
  return spiel;
}

test("Sinne: sehen vor Magie vor spüren vor Telepathie vor Hellsicht, in der Reihenfolge der Anmeldung", () => {
  assert.deepEqual(alle("sinne").map(([name, sinn]) => [name, sinn.art]), [["sehen", "gesehen"], ["magie", "magisch"], ["spueren", "gespuert"], ["telepathie", "telepathisch"], ["hellsicht", "geortet"]]);
  assert.deepEqual(WAHRNEHMUNGSARTEN, ["gesehen", "magisch", "gespuert", "telepathisch", "geortet"]);
});

test("Spüren ohne Licht: im Finstern gespürt bis zur Reichweite, im Hellen gesehen", () => {
  const spiel = finster();
  const ninkasi = spielerinSetzen(spiel, 4, 1);
  const bakterium = spuerer(spiel, 1, 1);
  assert.equal(wahrnehmungsart(spiel, bakterium, ninkasi), "gespuert", "drei Felder im Finstern: nicht gesehen, aber gespürt");
  ninkasi.position.x = 5;
  assert.equal(wahrnehmungsart(spiel, bakterium, ninkasi), null, "jenseits der Reichweite");
  spiel.zustand.ebene.licht = { grundhelligkeit: 100 };
  assert.equal(wahrnehmungsart(spiel, bakterium, ninkasi), "gesehen");
  const ohneSpueren = spuerer(spiel, 1, 2, { spueren: undefined });
  assert.equal(reichweiteSpueren(spiel, ohneSpueren), 0);
  assert.equal(spuert(spiel, ohneSpueren, ninkasi), false);
});

test("Spüren entlang offener Felder: Wand und geschlossene Tür halten es unter ihren Kosten auf, offene Tür und Wasser nicht", () => {
  const ergebnis = (mitte) => {
    const spiel = finster(kammern(mitte));
    const ninkasi = spielerinSetzen(spiel, 5, 1);
    const bakterium = spuerer(spiel, 1, 1, { spueren: { reichweite: 4 } });
    return spuert(spiel, bakterium, ninkasi);
  };
  assert.equal(ergebnis("#"), false, "Wand");
  assert.equal(ergebnis("+"), false, "geschlossene Tür");
  assert.equal(ergebnis("'"), true, "offene Tür");
  assert.equal(ergebnis("~"), true, "Wasser ist offen, auch wenn man es nicht betreten kann");
  // durch die Wand nur auf dem Umweg, der hier zu lang ist
  const spiel = finster(["#######", "#..#..#", "#.....#", "#######"]);
  const ninkasi = spielerinSetzen(spiel, 4, 1);
  const bakterium = spuerer(spiel, 2, 1, { spueren: { reichweite: 2 } });
  assert.equal(spuert(spiel, bakterium, ninkasi), true, "zwei Schritte über das Feld unter der Wand");
  bakterium.spueren.reichweite = 1;
  assert.equal(spuert(spiel, bakterium, ninkasi), false);
});

test("Spüren durch Festes: ein festes Feld kostet regeln.wahrnehmung.spuerkostenFest, das Zielfeld selbst immer 1", () => {
  const spiel = finster(kammern("#"));
  const fest = spiel.daten.regeln.wahrnehmung.spuerkostenFest;
  assert.ok(fest > 1, "festes Feld teurer als offenes");
  const links = { x: 2, y: 1 }, wand = { x: 3, y: 1 }, rechts = { x: 4, y: 1 };
  assert.equal(spuerweg(spiel, links, rechts, fest), false, "Wand plus ein Schritt");
  assert.equal(spuerweg(spiel, links, rechts, fest + 1), true);
  assert.equal(spuerweg(spiel, links, wand, 1), true, "das Feld des Ziels muss nicht offen sein");
  const tuer = finster(kammern("+"));
  assert.equal(spuerweg(tuer, links, rechts, fest + 1), true, "geschlossene Tür wie eine Wand");
  assert.equal(spuerweg(tuer, links, rechts, fest), false);
  const felder = spuerfelder(spiel, links, fest + 2);
  const ebene = spiel.zustand.ebene;
  assert.equal(felder.get(feldIndex(ebene, 2, 1)), 0, "Start mit 0");
  assert.equal(felder.get(feldIndex(ebene, 1, 1)), 1);
  assert.equal(felder.get(feldIndex(ebene, 3, 1)), fest, "die Wand selbst zu ihren Kosten");
  assert.equal(felder.get(feldIndex(ebene, 4, 1)), fest + 1);
  assert.equal(felder.get(feldIndex(ebene, 5, 1)), fest + 2);
  assert.equal(felder.has(feldIndex(ebene, 6, 1)), false, "die Außenwand dahinter kostet zu viel");
  // ein Wesen durch die Wand: das Bakterium spürt mit genug Reichweite in die Nachbarkammer
  const ninkasi = spielerinSetzen(spiel, 5, 1);
  const bakterium = spuerer(spiel, 1, 1, { spueren: { reichweite: fest + 2 } });
  assert.equal(spuert(spiel, bakterium, ninkasi), false, "zwei offene, die Wand, noch einer: fest + 3");
  bakterium.spueren.reichweite = fest + 3;
  assert.equal(spuert(spiel, bakterium, ninkasi), true);
});

test("Spürkarte: dieselbe Antwort wie spuerweg für jedes Feld und jede kleinere Reichweite, verworfen mit dem Gelände", () => {
  const karte = [
    "############",
    "#....#.....#",
    "#.##.+..#..#",
    "#..#.#..#..#",
    "#..#....##.#",
    "############",
  ];
  const spiel = finster(karte);
  const ebene = spiel.zustand.ebene;
  const von = { x: 1, y: 1 };
  const nameVon = (kennung) => Object.keys(spiel.daten.gelaende).find((name) => spiel.daten.gelaende[name].kennung === kennung);
  const vergleichen = (grund) => {
    for (const weite of [0, 1, 3, 7, 8, 12, 20]) {
      for (let y = 0; y < karte.length; y++) {
        for (let x = 0; x < karte[0].length; x++) {
          assert.equal(spuerwegUeberKarte(spiel, von, { x, y }, weite), spuerweg(spiel, von, { x, y }, weite), `${grund}: (${x}, ${y}) mit ${weite}`);
        }
      }
    }
  };
  spuerkarte(spiel, von, 20); // zuerst die große Karte, dann alle kleineren daraus
  vergleichen("große Karte zuerst");
  spiel.zwischenspeicher.spuerkarte = null;
  vergleichen("kleine Karte zuerst, dann wachsend");
  const vorher = spiel.zwischenspeicher.spuerkarte;
  assert.equal(spuerkarte(spiel, von, 5), vorher.felder, "kleinere Reichweite: dieselbe Karte, keine neue Suche");
  gelaendeSetzen(spiel, { x: 5, y: 2 }, nameVon("'"));
  assert.equal(spiel.zwischenspeicher.spuerkarte, null, "eine geöffnete Tür verwirft die Karte");
  vergleichen("nach dem Öffnen der Tür");
  assert.ok(spuerkarte(spiel, von, 20).get(feldIndex(ebene, 6, 2)) < vorher.felder.get(feldIndex(ebene, 6, 2)), "durch die offene Tür billiger");
  assert.notEqual(spuerkarte(spiel, { x: 2, y: 1 }, 20), spuerkarte(spiel, von, 20), "ein anderes Feld, eine neue Karte");
});

test("Spüren über Modifikatoren: reichweiteSpueren auch ohne eigene Komponente", () => {
  const spiel = finster();
  const ninkasi = spielerinSetzen(spiel, 1, 1);
  const bakterium = spuerer(spiel, 4, 1);
  assert.equal(nimmtWahr(spiel, ninkasi, bakterium), false, "Ninkasi sieht ohne Sichtfeld nichts und spürt nicht");
  ninkasi.modifikatoren = [{ ziel: "reichweiteSpueren", art: "plus", betrag: 3 }];
  assert.equal(reichweiteSpueren(spiel, ninkasi), 3);
  assert.equal(wahrnehmungsart(spiel, ninkasi, bakterium), "gespuert");
  assert.deepEqual(wesenMitWahrnehmungsart(spiel, ninkasi, "gespuert").map((entitaet) => entitaet.id), [bakterium.id]);
});

test("Bemerken durch Spüren: ein schlafendes Wesen bemerkt Ninkasi im Finstern", () => {
  const spiel = miniSpiel(RAUM, { regeln: { wahrnehmung: { bemerkenChance: 100 } } });
  spiel.zustand.ebene.licht = { grundhelligkeit: 0 };
  spielerinSetzen(spiel, 3, 1);
  const bakterium = spuerer(spiel, 1, 1, { ki: { modul: "jagen", wachzustand: "schlaeft", letzteBekanntePosition: null } });
  const blind = spuerer(spiel, 1, 2, { ki: { modul: "jagen", wachzustand: "schlaeft", letzteBekanntePosition: null }, spueren: undefined });
  wahrnehmen(spiel, bakterium);
  wahrnehmen(spiel, blind);
  assert.equal(bakterium.ki.wachzustand, "jagt");
  assert.equal(blind.ki.wachzustand, "schlaeft", "ohne Spüren sieht es im Finstern nur ein Feld weit");
});

test("Jagen nach Gespürtem: das Wesen setzt der Beute im Finstern nach", () => {
  const spiel = finster();
  spielerinSetzen(spiel, 4, 1);
  const bakterium = spuerer(spiel, 1, 1);
  const befehl = holen("ki", "jagen")(spiel, bakterium, bakterium.ki);
  assert.deepEqual(befehl, { art: "bewegen", dx: 1, dy: 0 });
  assert.deepEqual(bakterium.ki.letzteBekanntePosition, { x: 4, y: 1 });
});

test("Gefahr und Untersuchen: gespürte Feinde zählen, auf unbekanntem Feld ohne Gelände und ohne Art", () => {
  const spiel = finster();
  const ninkasi = spielerinSetzen(spiel, 1, 1);
  ninkasi.modifikatoren = [{ ziel: "reichweiteSpueren", art: "plus", betrag: 3 }];
  const bakterium = spuerer(spiel, 4, 1);
  assert.deepEqual(wahrgenommeneFeinde(spiel), [bakterium.id]);
  const ebene = spiel.zustand.ebene;
  ebene.erinnerung[feldIndex(ebene, 4, 1)] = null;
  const beschreibung = feldBeschreiben(spiel, { x: 4, y: 1 });
  assert.equal(beschreibung.gespuert, 1);
  assert.equal(beschreibung.gelaende, null);
  assert.deepEqual(beschreibung.wesen, [], "die Art bleibt verborgen");
  assert.equal(feldBeschreiben(spiel, { x: 5, y: 1 }).gespuert, 0);
  ebene.erinnerung[feldIndex(ebene, 6, 1)] = null;
  assert.equal(feldBeschreiben(spiel, { x: 6, y: 1 }), null, "unbekannt und nichts gespürt");
});

test("Datenprüfung: spueren, ki.duftFolgen und regeln.duft", () => {
  const pruefen = (aendern) => {
    const daten = rohdatenMitTesteintraegen();
    aendern(daten);
    return vorbereiten(daten).fehler;
  };
  assert.deepEqual(pruefen(() => {}), []);
  const erwartet = [
    [(daten) => { daten.wesen.testwesen.spueren = { reichweite: -1 }; }, "wesen.testwesen: spueren muss"],
    [(daten) => { daten.wesen.testwesen.ki = { modul: "jagen", duftFolgen: "ja" }; }, "duftFolgen"],
    [(daten) => { delete daten.regeln.duft; }, "regeln.duft fehlt"],
    [(daten) => { daten.regeln.duft = { ...daten.regeln.duft, jeZug: 0 }; }, "regeln.duft.jeZug muss"],
  ];
  for (const [aendern, anfang] of erwartet) {
    const fehler = pruefen(aendern);
    assert.ok(fehler.some((meldung) => meldung.includes(anfang)), `${anfang}: ${fehler.join("; ")}`);
  }
});
