// Rohstoffarten (src/systeme/rohstoffe.js): Zuordnung über die Tags, Extrakt in Sud, Absud und Hausrezept, Wirkung und
// Güte nach dem Anteil an den Grundstoffen, das Zusammenspiel mit der Kultur, das Braufenster und die Datenprüfung.
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { miniSpiel, gegenstandTragen, lernendeSpielerin } from "./hilfen.js";
import { befehlGeben } from "../src/kern/spiel.js";
import { vorbereiten } from "../src/kern/daten.js";
import { rohdaten } from "../src/inhalt.js";
import { akteurEinreihen } from "../src/kern/zeit.js";
import { entitaetMitId } from "../src/kern/zustand.js";
import sude from "../daten/sude.js";
import effekte from "../daten/effekte.js";
import zustaende from "../daten/zustaende.js";
import { sudVorbereiten } from "../src/systeme/brauen.js";
import { absudRechnen, wahreBeitraege } from "../src/systeme/absud.js";
import { rohstoffartVon, extrakteDerBrauerin, rohstoffModifikatoren, rohstoffGuete } from "../src/systeme/rohstoffe.js";

const RAUM = ["######", "#..u.#", "#....#", "######"];
const zutat = (tags, daten) => ({ text: "g.zutat", aufhebbar: true, stapelbar: true, gewicht: 500, tags, zutat: daten });
const GEGENSTAENDE = {
  ...sude,
  malz: zutat(["malz"], { art: "grundstoff", extrakt: 80, aromen: { malz: 100 } }),
  korn: zutat(["getreide"], { art: "grundstoff", extrakt: 20, vermaelzt: 80, aromen: { malz: 100 } }),
  obst: zutat(["frucht"], { art: "grundstoff", extrakt: 80, aromen: { frucht: 100 } }),
  kraut: zutat(["kraut"], { art: "gewuerz", aromen: { kraeuter: 100 } }),
  flasche: { text: "g.flasche", aufhebbar: true, stapelbar: true, gewicht: 400, gefaess: true },
};
const KESSEL = { kessel: { text: "g.kessel", kennung: "u", passierbar: false, durchsichtig: true, kessel: { portionen: 4, unschaerfe: 0 } } };

function spielBauen(modifikatoren = {}) {
  const spiel = miniSpiel(RAUM, {
    gelaende: KESSEL, effekte, zustaende, gegenstaende: GEGENSTAENDE,
    zielgebiete: { weit: { text: "z.weit", familie: "test", spannen: { stammwuerze: [100, 220] } } },
    kulturen: { hefe: { text: "k.hefe", vergaerung: 75, vertraegt: 60 } },
    regeln: { brauen: { verderben: 0, schwach: { chance: 0, plus: 20 }, rohstoffarten: { getreide: ["malz", "getreide", "brot"], frucht: ["frucht"], kraeuter: ["kraut"] } } },
  });
  const ninkasi = lernendeSpielerin(spiel, 2, 1);
  ninkasi.kulturen = ["hefe"];
  ninkasi.modifikatoren = Object.entries(modifikatoren).map(([ziel, betrag]) => {
    const [name, tag] = ziel.split("@");
    return { ziel: name, ...(tag && { tag }), art: ["rohstoff.guete", "rohstoff.staerke"].includes(name) ? "plus" : "prozent", betrag };
  });
  akteurEinreihen(spiel.zustand, ninkasi.id, 0);
  const tragen = (typ, anzahl = 1) => gegenstandTragen(spiel, ninkasi, { typ, ...structuredClone(GEGENSTAENDE[typ]), anzahl });
  const befehl = (mengen) => ({ art: "brauen", kultur: "hefe", portionen: 1, zutaten: Object.entries(mengen).map(([typ, menge]) => ({ gegenstandId: tragen(typ, menge).id, menge })) });
  return { spiel, ninkasi, tragen, befehl };
}

test("Rohstoffarten folgen den Tags; ohne Skills ändert sich nichts", () => {
  const { spiel, ninkasi, befehl } = spielBauen();
  assert.deepEqual(["malz", "korn", "obst", "kraut", "flasche"].map((typ) => rohstoffartVon(spiel.daten, typ)), ["getreide", "getreide", "frucht", "kraeuter", null]);
  const zutaten = [{ typ: "malz", menge: 1 }, { typ: "korn", menge: 1 }];
  assert.equal(extrakteDerBrauerin(spiel, ninkasi, zutaten), null);
  assert.deepEqual(rohstoffModifikatoren(spiel, ninkasi, zutaten), []);
  const vorbereitet = sudVorbereiten(spiel, ninkasi, befehl({ malz: 2 }));
  assert.equal("extrakte" in vorbereitet.eingabe, false);
  assert.equal(vorbereitet.mitte.stammwuerze, 160);
});

test("Ausbeute hebt die Stammwürze; was die Kultur nicht verträgt, bleibt süß, eine stärkere vergärt es", () => {
  const rechnen = (modifikatoren) => { const { spiel, ninkasi, befehl } = spielBauen(modifikatoren); const { mitte, gaerung } = sudVorbereiten(spiel, ninkasi, befehl({ malz: 2 })); return [mitte.stammwuerze, mitte.alkohol, gaerung.restzucker]; };
  assert.deepEqual(rechnen({}), [160, 60, 0]);
  assert.deepEqual(rechnen({ "rohstoff.ausbeute@getreide": 25 }), [200, 60, 30]);
  assert.deepEqual(rechnen({ "rohstoff.ausbeute@getreide": 25, "brauen.vertraegt": 50 }), [200, 75, 0]);
  assert.deepEqual(rechnen({ "rohstoff.ausbeute@frucht": 25 }), [160, 60, 0], "nur die eigene Art");
});

test("Wirkung und Güte nach dem Anteil an den Grundstoffen: Gewürze zählen nicht, mehrere Arten geben ein Mittel", () => {
  const { spiel, ninkasi } = spielBauen({ "rohstoff.wirkung@getreide": 25, "rohstoff.wirkung@frucht": 25, "rohstoff.guete@getreide": 10 });
  const beides = (...zutaten) => { const liste = zutaten.map(([typ, menge]) => ({ typ, menge })); return [rohstoffModifikatoren(spiel, ninkasi, liste)[0]?.betrag ?? 0, rohstoffGuete(spiel, ninkasi, liste)]; };
  assert.deepEqual(beides(["malz", 2]), [25, 10]);
  assert.deepEqual(beides(["malz", 2], ["kraut", 2]), [25, 10], "Gewürze verdünnen nicht");
  assert.deepEqual(beides(["malz", 1], ["obst", 3]), [25, 2], "zwei Arten geben nie mehr als eine");
  assert.deepEqual(beides(["kraut", 1]), [0, 0]);
});

test("Güte der Gewürze: nach ihrem Anteil an allen Stücken, zusätzlich zu der der Grundstoffe", () => {
  const { spiel, ninkasi } = spielBauen({ "rohstoff.guete@getreide": 10, "rohstoff.guete@kraeuter": 20, "rohstoff.wirkung@kraeuter": 50 });
  const zutaten = (malz, kraut) => [{ typ: "malz", menge: malz }, { typ: "kraut", menge: kraut }];
  assert.deepEqual([[2, 1], [1, 1], [8, 1]].map(([malz, kraut]) => rohstoffGuete(spiel, ninkasi, zutaten(malz, kraut))), [16, 20, 12]);
  assert.deepEqual(rohstoffModifikatoren(spiel, ninkasi, zutaten(1, 1)), [], "auf die Wirkung haben Gewürze keinen Einfluss");
});

test("Wirkung auf einen Namen: nach Anteil, neben der auf alle, im Sud und in der Vorschau", () => {
  const { spiel, ninkasi, befehl } = spielBauen({ "rohstoff.wirkung@frucht": 20, "rohstoff.wirkung.mp@frucht": 50 });
  const { wirkung } = sudVorbereiten(spiel, ninkasi, befehl({ malz: 1, obst: 1 }));
  assert.deepEqual([wirkung.lp, wirkung.mp], [110, 135]);
  assert.deepEqual(rohstoffModifikatoren(spiel, ninkasi, [{ typ: "malz", menge: 2 }]), [], "ohne Früchte nichts");
});

test("Im Sud festgeschrieben: Wirkung und Güte steigen, die Vorschau rechnet dasselbe", () => {
  const { spiel, ninkasi, tragen, befehl } = spielBauen({ "rohstoff.wirkung@getreide": 25, "rohstoff.guete@getreide": 10 });
  const ohne = spielBauen();
  const brauen = (aufbau) => {
    aufbau.tragen("flasche", 1);
    const b = aufbau.befehl({ malz: 2 });
    const vorschau = sudVorbereiten(aufbau.spiel, aufbau.ninkasi, b);
    assert.equal(befehlGeben(aufbau.spiel, b).ok ?? true, true);
    return { vorschau, sud: aufbau.ninkasi.inventar.map((id) => entitaetMitId(aufbau.spiel.zustand, id)).find((g) => g.sud).sud };
  };
  const mit = brauen({ spiel, ninkasi, tragen, befehl }), grund = brauen(ohne);
  assert.equal(mit.sud.wirkung.lp, 125);
  assert.equal(mit.vorschau.wirkung.lp, 125);
  assert.equal(mit.sud.guete, Math.min(100, grund.sud.guete + 10));
});

test("Hausrezept und Absud rechnen mit der Ausbeute", () => {
  const { spiel, ninkasi, tragen, befehl } = spielBauen({ "rohstoff.ausbeute@getreide": 25, "rohstoff.staerke@getreide": 100 });
  tragen("flasche", 1);
  befehlGeben(spiel, befehl({ korn: 2 }));
  assert.equal(spiel.zustand.rezepte["haus:weit"].punkt.stammwuerze, 200, "rohes Korn stark wie Malz, dann die Ausbeute");
  const maechtigkeit = (aufbau) => absudRechnen(aufbau.spiel, aufbau.ninkasi, { zutaten: [{ typ: "malz", menge: 2 }], portionen: 1, absicht: "elixier" }, (typ) => wahreBeitraege(aufbau.spiel, typ)).maechtigkeit;
  assert.deepEqual([maechtigkeit(spielBauen()), maechtigkeit({ spiel, ninkasi })], [160, 200]);
});

test("Datenprüfung: rohstoffarten und vermaelzt", () => {
  const fehlerMit = (aendern) => { const daten = structuredClone(rohdaten); aendern(daten); try { return (vorbereiten(daten).fehler ?? []).join("\n"); } catch (fehler) { return fehler.message; } };
  assert.match(fehlerMit((daten) => { daten.regeln.brauen.rohstoffarten = { getreide: [] }; }), /rohstoffarten/);
  assert.match(fehlerMit((daten) => { daten.gegenstaende.gerste.zutat.vermaelzt = -1; }), /vermaelzt/);
});
