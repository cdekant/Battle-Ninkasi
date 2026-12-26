// Inventarfenster mit Reitern (src/eingabe/inventar.js, src/anzeige/fenster.js): Reiter Alles, Getränke und Kulturen,
// Sortierung der Getränke, Kulturen zum Lesen, Schema der Ausrüstung mit Klick, feste Größe mit der Last im Titel, Belegung der Plätze
// (src/systeme/ausruestung.js belegungDerPlaetze) und die Zeile der Ausrüstung in der Seitenleiste.
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/kern/spiel.js"; // meldet Bausteine, Systeme und Verhaltensmodule an
import { rohdaten, texteDe } from "../src/inhalt.js";
import grammatikDe from "../sprache/de/grammatik.js";
import belegung from "../src/eingabe/belegung.js";
import { datenLaden, neuesSpiel } from "../src/kern/spiel.js";
import { spielerin, ausDatenErzeugen } from "../src/kern/zustand.js";
import { insInventar } from "../src/systeme/inventar.js";
import { anlegenOhneZeit, belegungDerPlaetze } from "../src/systeme/ausruestung.js";
import { fensterOeffnen } from "../src/eingabe/fenster.js";
import { inventarTaste, inventarKlick, gegenstaendeImReiter } from "../src/eingabe/inventar.js";
import { fensterHtml } from "../src/anzeige/fenster.js";
import { Oberflaeche } from "../src/anzeige/oberflaeche.js";
import { symbolHtml } from "../src/anzeige/symbole.js";
import { erstelleTexte } from "../src/anzeige/texte.js";
import { erstelleGrammatik } from "../src/anzeige/grammatik.js";
import { getraenkFuer } from "../src/systeme/absud.js";

const texte = erstelleTexte(texteDe, erstelleGrammatik(grammatikDe));
const daten = datenLaden(rohdaten, { texte: texteDe, nomenPruefen: erstelleGrammatik(grammatikDe).pruefen });

// Ninkasi mit dem Dolch der Grundausstattung in der Hand, dazu Gepäck aus dem Spielinhalt
function aufstellen() {
  const spiel = neuesSpiel(daten, 7);
  const ninkasi = spielerin(spiel.zustand);
  const tragen = (typ, zusatz = {}) => insInventar(spiel, ninkasi, Object.assign(ausDatenErzeugen(spiel, "gegenstaende", typ, null), zusatz));
  return { spiel, ninkasi, tragen };
}

test("Belegung der Plätze: Stellen in der Reihenfolge des Anlegens, ein Zweihänder auf beiden, leere sind null", () => {
  const { spiel, ninkasi, tragen } = aufstellen();
  const dolch = gegenstaendeImReiter(spiel, {}).find((gegenstand) => gegenstand.typ === "dolch");
  const ring = tragen("kupferring");
  assert.equal(anlegenOhneZeit(spiel, ninkasi, ring), null);
  let belegung = belegungDerPlaetze(spiel, ninkasi);
  assert.deepEqual(Object.keys(belegung), ["hand", "kopf", "brust", "beine", "hals", "finger"]);
  assert.deepEqual(belegung.hand.map((gegenstand) => gegenstand?.id ?? null), [dolch.id, null]);
  assert.deepEqual(belegung.finger.map((gegenstand) => gegenstand?.id ?? null), [ring.id, null]);
  ninkasi.ausgeruestet = ninkasi.ausgeruestet.filter((id) => id !== dolch.id);
  const zweihaender = tragen("pruefzweihaender");
  assert.equal(anlegenOhneZeit(spiel, ninkasi, zweihaender), null);
  belegung = belegungDerPlaetze(spiel, ninkasi);
  assert.deepEqual(belegung.hand.map((gegenstand) => gegenstand.id), [zweihaender.id, zweihaender.id], "der Zweihänder belegt beide Hände");
});

test("Reiter: links und rechts wechseln rundum, Getränke zeigt nur Trinkbares, Buchstaben zählen im Reiter", () => {
  const { spiel, tragen } = aufstellen();
  const elixier = tragen("dolch", { trinkbar: { effekt: "absud_trinken" }, absud: { richtung: "lp", pol: "elixier", grad: 1 } });
    const rechts = inventarTaste({ gewaehlt: null }, "ArrowRight", spiel).fenster;
  assert.deepEqual(rechts, { gewaehlt: null, reiter: "getraenke" });
  assert.deepEqual(gegenstaendeImReiter(spiel, rechts).map(({ id }) => id), [elixier.id]);
  assert.deepEqual(inventarTaste(rechts, "KeyA", spiel, "a").fenster, { gewaehlt: elixier.id, reiter: "getraenke" }, "a ist das erste Getränk");
  assert.equal(inventarTaste(rechts, "ArrowRight", spiel).fenster.reiter, "kulturen");
  assert.equal(inventarTaste({ gewaehlt: null }, "ArrowLeft", spiel).fenster.reiter, "kulturen", "rundum");
  const mitAbsicht = inventarTaste({ gewaehlt: null, absicht: "werfen", reiter: "getraenke" }, "ArrowRight", spiel).fenster;
  assert.equal(mitAbsicht.reiter, "alles", "mit Absicht ohne Kulturen");
  assert.deepEqual(inventarKlick({ gewaehlt: elixier.id }, { reiter: "getraenke" }, spiel).fenster, { gewaehlt: null, reiter: "getraenke" }, "ein Klick auf den Reiter");
});

test("Ziffern: nach a bis z wählen 0 bis 9 die Stellen 27 bis 36, nach dem Zeichen oder dem Tastencode; dahinter Pfeile und Klicks", () => {
  const { spiel, tragen } = aufstellen();
  for (let nummer = 0; nummer < 40; nummer++) tragen("dolch");
  const liste = gegenstaendeImReiter(spiel, {});
  assert.ok(liste.length > 37, "mehr als 36 Stapel");
  assert.equal(inventarTaste({ gewaehlt: null }, "Digit0", spiel, "0").fenster.gewaehlt, liste[26].id, "0 ist die 27.");
  assert.equal(inventarTaste({ gewaehlt: null }, "Digit9", spiel).fenster.gewaehlt, liste[35].id, "ohne Zeichen: Digit9 ist die 36.");
  assert.equal(inventarTaste({ gewaehlt: liste[3].id }, "Digit1", spiel, "1").fenster.gewaehlt, liste[27].id, "auch mit Wahl wählt die Ziffer");
  assert.equal(inventarTaste({ gewaehlt: null }, "KeyA", spiel, "A").fenster.gewaehlt, null, "groß ist keine Stelle");
  assert.equal(inventarTaste({ gewaehlt: null }, "KeyB", spiel, undefined, belegung, true).fenster.gewaehlt, null, "Umschalt+B ohne Zeichen auch nicht");
  assert.deepEqual(inventarTaste({ gewaehlt: null, absicht: "fallenlassen" }, "Digit2", spiel, "2").befehl, { art: "fallenlassen", gegenstandId: liste[28].id });
  assert.deepEqual(inventarKlick({ gewaehlt: null, absicht: "werfen" }, { stelle: 37 }, spiel).auswahl, { zweck: "werfen", gegenstandId: liste[37].id }, "Klick mit Absicht wirkt auch hinter 9");
  assert.equal(inventarTaste({ gewaehlt: liste[0].id }, "KeyT", spiel, "T").befehl?.art, "trinken", "mit Wahl ist Umschalt+Buchstabe eine Handlung");
  const html = fensterHtml({ spiel, daten, texte, belegung }, fensterOeffnen([], "inventar", { gewaehlt: null }));
  assert.match(html, /<span class="buchstabe">0\)<\/span>/);
  assert.doesNotMatch(html, /<span class="buchstabe">A\)<\/span>/);
});

test("Sortierung der Getränke: Umschalt+S wechselt, nach Wirkung gruppiert, nach Menge absteigend, ohne Wirkung zuletzt", () => {
  const { spiel, tragen } = aufstellen();
  const ohne = tragen("dolch", { trinkbar: { effekt: "absud_trinken" } });
  const lpSchwach = tragen("dolch", { trinkbar: { effekt: "absud_trinken" }, absud: { richtung: "lp", pol: "elixier", grad: 1 } });
  const giftStark = tragen("dolch", { trinkbar: { effekt: "absud_trinken" }, absud: { richtung: "gift", pol: "elixier", grad: 3 } });
  const lpStark = tragen("dolch", { trinkbar: { effekt: "absud_trinken" }, absud: { richtung: "lp", pol: "elixier", grad: 4 } });
  const reihe = (fenster) => gegenstaendeImReiter(spiel, fenster).map(({ id }) => id);
  let fenster = { gewaehlt: null, reiter: "getraenke" };
  assert.deepEqual(reihe(fenster), [ohne.id, lpSchwach.id, giftStark.id, lpStark.id], "wie im Gepäck");
  fenster = inventarTaste(fenster, "KeyS", spiel, "S").fenster;
  assert.equal(fenster.sortierung, "wirkung");
  assert.deepEqual(reihe(fenster), [giftStark.id, lpStark.id, lpSchwach.id, ohne.id], "Gruppen nach Name, in der Gruppe die stärkste zuerst");
  fenster = inventarTaste(fenster, "KeyS", spiel, "S").fenster;
  assert.deepEqual(reihe(fenster), [lpStark.id, giftStark.id, lpSchwach.id, ohne.id]);
  assert.equal(fenster.sortierung, "menge");
  assert.equal(inventarTaste(fenster, "KeyS", spiel, "S").fenster.sortierung, "gepaeck", "rundum");
  assert.equal(inventarTaste({ gewaehlt: null }, "KeyS", spiel, "S").fenster.sortierung, undefined, "nur im Reiter Getränke");
  const html = fensterHtml({ spiel, daten, texte, belegung }, fensterOeffnen([], "inventar", fenster));
  assert.match(html, /Sortiert: nach Menge/, "der Knopf nennt die Sortierung");
});

test("Kulturen: nur zum Lesen, Buchstaben und Pfeile wählen, Esc nimmt die Wahl zurück, die Einzelheiten nennen die Werte", () => {
  const { spiel, ninkasi } = aufstellen();
  const umgebung = { spiel, daten, texte, belegung };
  const zeigen = (zustand) => fensterHtml(umgebung, fensterOeffnen([], "inventar", zustand));
  assert.match(zeigen({ gewaehlt: null, reiter: "kulturen" }), /Noch keine Kultur/);
  ninkasi.kulturen = ["wilde_hefe", "milchsaeure"];
  let fenster = inventarTaste({ gewaehlt: null, reiter: "kulturen" }, "KeyB", spiel, "b").fenster;
  assert.equal(fenster.kultur, "milchsaeure");
  assert.equal(inventarTaste(fenster, "ArrowDown", spiel).fenster.kultur, "wilde_hefe", "rundum");
  assert.equal(inventarTaste(fenster, "KeyT", spiel, "t").befehl, undefined, "keine Handlungen");
  const html = zeigen(fenster);
  assert.match(html, /vergärt 20 % der Stammwürze/);
  assert.match(html, /verträgt bis 2,0 % Alkohol/);
  assert.match(html, /Säure \+50/);
  assert.doesNotMatch(html, /veredelt/, "ohne Hefen und Kulturen kein Grad");
  ninkasi.modifikatoren = [{ ziel: "kultur.veredeln", art: "plus", betrag: 3 }, { ziel: "brauen.vergaerung", art: "prozent", betrag: 25 }];
  ninkasi.kulturgebrauch = { milchsaeure: 6 };
  const veredelt = zeigen(fenster);
  assert.match(veredelt, /vergärt 25 % der Stammwürze/, "die Werte mit den Skills der Brauerin");
  assert.match(veredelt, /veredelt: Grad 1 von 3, Wirkung \+5 %/);
  assert.match(veredelt, /bis zum nächsten Grad noch Portionen: 2/);
  fenster = inventarTaste(fenster, "Escape", spiel).fenster;
  assert.deepEqual(fenster, { gewaehlt: null, reiter: "kulturen" });
  assert.equal(inventarTaste(fenster, "Escape", spiel).fenster, null);
  assert.equal(inventarKlick({ gewaehlt: null, reiter: "kulturen" }, { stelle: 0 }, spiel).fenster.kultur, "wilde_hefe");
});

test("Schema der Ausrüstung: im Reiter Alles, Hände, Rüstung und Schmuck, leere Plätze mit Namen, ein Klick wählt das Stück", () => {
  const { spiel, ninkasi } = aufstellen();
  const dolch = gegenstaendeImReiter(spiel, {}).find((gegenstand) => gegenstand.typ === "dolch");
  const umgebung = { spiel, daten, texte, belegung };
  const html = fensterHtml(umgebung, fensterOeffnen([], "inventar", { gewaehlt: null }));
  const reihen = html.match(/<div class="schemareihe">.*?<\/div>/gs);
  assert.equal(reihen.length, 3);
  assert.match(reihen[0], new RegExp(`data-ziel="\\{&quot;gegenstandId&quot;:${dolch.id}\\}".*Hand`, "s"), "der Dolch in der ersten Hand, die zweite leer");
  assert.match(reihen[1], /Kopf.*Brust.*Beine/s);
  assert.match(reihen[2], /Hals.*Ring.*Ring/s);
  assert.doesNotMatch(fensterHtml(umgebung, fensterOeffnen([], "inventar", { gewaehlt: null, reiter: "getraenke" })), /schemareihe/, "nur im Reiter Alles");
  assert.deepEqual(inventarKlick({ gewaehlt: null }, { gegenstandId: dolch.id }, spiel).fenster, { gewaehlt: dolch.id });
  assert.deepEqual(inventarKlick({ gewaehlt: dolch.id }, { gegenstandId: dolch.id }, spiel).befehl, { art: "ablegen", gegenstandId: dolch.id }, "noch ein Klick wirkt wie Enter");
  assert.equal(ninkasi.ausgeruestet.includes(dolch.id), true);
});

test("Inventar in fester Größe: Schema rechts, Angelegtes mit Zeichen, die Last in der Titelzeile, gefärbt nach Stufe", () => {
  const { spiel, ninkasi } = aufstellen();
  const umgebung = { spiel, daten, texte, belegung };
  const zeigen = (zustand) => fensterHtml(umgebung, fensterOeffnen([], "inventar", zustand));
  const html = zeigen({ gewaehlt: null });
  assert.match(html, /fenster-rahmen fest/);
  assert.match(html, /<div class="fenster-details"><div class="ausruestungsschema">/, "das Schema steht rechts");
  assert.match(html, /<li[^>]*>.*?Dolch <span class="angelegt" title="angelegt">•<\/span><\/li>/, "Angelegtes mit Zeichen statt Wort");
  assert.match(html, /<h1>.*<span class="titel-rechts"><span class="last leise" title="Last">[\d,]+ \/ 20,0 kg<\/span><button class="schliessen"/s);
  for (const reiter of ["getraenke", "kulturen"]) {
    assert.match(zeigen({ gewaehlt: null, reiter }), /fenster-rahmen fest.*<div class="fenster-details"><\/div>/s, `${reiter}: rechts leer, gleich groß`);
  }
  ninkasi.tragkraft = 1;
  assert.match(zeigen({ gewaehlt: null }), /class="last schlimm"/, "ab der letzten Stufe rot");
});

test("Seitenleiste: die angelegten Stücke als Zeile von Bildern, ohne Tiles als Zeichen; ohne Ausrüstung keine Zeile", () => {
  const { spiel, ninkasi } = aufstellen();
  const seitenleiste = new Oberflaeche({ innerHTML: "" }, texte, "test");
  seitenleiste.anzeigen(spiel, { hervorgehobenId: null });
  assert.match(seitenleiste.element.innerHTML, /class="ausruestungszeile"><span class="symbol"[^>]*title="Dolch"/);
  ninkasi.ausgeruestet = [];
  seitenleiste.anzeigen(spiel, { hervorgehobenId: null });
  assert.doesNotMatch(seitenleiste.element.innerHTML, /ausruestungszeile/);
  const bilder = { url: (name) => (name === "dolch" ? "data:bild" : null) };
  assert.match(symbolHtml(daten, bilder, { typ: "dolch" }, "Dolch"), /<img class="symbol" src="data:bild" alt="" title="Dolch">/, "mit Tile das Bild");
});

test("Einzelheiten eines bestrichenen Stücks nennen den Absud beim Namen", (t) => {
  const { spiel } = aufstellen();
  const dolch = gegenstaendeImReiter(spiel, {}).find((gegenstand) => gegenstand.typ === "dolch");
  const getraenk = getraenkFuer(daten, "feuer", "gift");
  assert.ok(getraenk, "der Spielinhalt hat ein Feuergift");
  dolch.bestrichen = { richtung: "feuer", pol: "gift", grad: 2, treffer: 3 };
  const warnungen = [];
  t.mock.method(console, "warn", (meldung) => warnungen.push(meldung));
  const html = fensterHtml({ spiel, daten, texte, belegung }, fensterOeffnen([], "inventar", { gewaehlt: dolch.id }));
  const name = texte.nomenForm({ text: daten.gegenstaende[getraenk].text, anzahl: 1 }, "nom", "ohne");
  assert.ok(html.includes(`Anstrich: ${name}, Grad 2, noch 3 Treffer`), "Name, Grad und Treffer");
  assert.deepEqual(warnungen, [], "kein Text fehlt");
});
