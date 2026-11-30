// Abspielplan der Klänge (siehe docs/Anzeige.md, Klang): reine Anzeige ohne DOM und ohne Audio, damit er testbar ist.
// Aus einer Meldung und dem Katalog (klang/klaenge.js) wird ein Auftrag für den Abspieler (anzeige/klangspieler.js):
// welche Datei wann wie laut auf welchem Kanal startet und welche laufenden Stimmen dabei ausgeblendet werden.
// Der Plan liest den Spielzustand nie; ob Ninkasi die Meldung wahrnimmt, prüft src/main.js vorher.
//   Takt: jeder Klang startet frühestens, wenn der Einsatz des vorigen vorbei ist (taktBis), und klingt danach
//     über den nächsten Schritt hinaus aus; was weiter als HOECHSTER_VERZUG hinter jetzt einsetzen würde, entfällt
//     (dünnt Reise, Rasten und dichte Kaskaden aus)
//   Zusammenfassen: derselbe Klang zur selben Spielzeit erklingt nur einmal (etwa mehrere Treffer einer Fläche)
//   Übergänge: eine neue Stimme blendet ab ihrem Start den Nachhall desselben Urhebers und desselben Klangs aus
//   Stimmen: höchstens HOECHSTE_STIMMEN; sonst weicht die mit dem kleinsten Vorrang, bei Gleichstand die älteste,
//     und die neue entfällt, wenn sie selbst den kleinsten Vorrang hat
// Zeiten in Millisekunden auf der Uhr des Abspielers.

export const KANAELE = ["effekte"];
export const HOECHSTE_STIMMEN = 8;
export const HOECHSTER_VERZUG = 1500;

// Felder einer Meldung, deren Bezug als Urheber eines Klangs gilt, in dieser Reihenfolge
const URHEBERFELDER = ["wer", "quelle", "was"];

export function neuerKlangplan() {
  return { taktBis: 0, stimmen: [], naechsteId: 1 };
}

// Wert eines Felds der Meldung; Punkte führen in Bezüge ("was.typ")
export function feldWert(meldung, pfad) {
  return pfad.split(".").reduce((wert, teil) => (wert === null || wert === undefined ? undefined : wert[teil]), meldung);
}

// Name des Klangs zu einer Meldung oder null: das passende Muster mit den meisten Feldern, bei Gleichstand das erste
export function klangFinden(katalog, meldung) {
  let bester = null;
  for (const eintrag of katalog.zuordnung) {
    const felder = Object.entries(eintrag.bei);
    if (!felder.every(([pfad, wert]) => feldWert(meldung, pfad) === wert)) continue;
    if (!bester || felder.length > Object.keys(bester.bei).length) bester = eintrag;
  }
  return bester ? bester.klang : null;
}

function urheberVon(meldung) {
  for (const feldName of URHEBERFELDER) {
    const bezug = meldung[feldName];
    if (bezug && typeof bezug === "object" && "id" in bezug) return bezug.id;
  }
  return null;
}

// Auftrag { stimmeId, datei, start, kanal, lautstaerke, ausblenden: [stimmeId] } oder null, wenn nichts erklingt;
// zufallszahl liefert eine Zahl in [0, 1) für die Wahl der Variante (kosmetischer Zufall)
export function klangEinplanen(plan, katalog, meldung, jetzt, zufallszahl = Math.random) {
  const name = klangFinden(katalog, meldung);
  if (!name) return null;
  const klang = katalog.klaenge[name];
  const start = Math.max(jetzt, plan.taktBis);
  if (start - jetzt > HOECHSTER_VERZUG) return null;
  if (plan.stimmen.some((stimme) => stimme.klang === name && stimme.zeit === meldung.zeit)) return null;

  const urheber = urheberVon(meldung);
  const ausblenden = plan.stimmen
    .filter((stimme) => stimme.klang === name || (urheber !== null && stimme.urheber === urheber))
    .map((stimme) => stimme.id);
  const uebrige = plan.stimmen.filter((stimme) => !ausblenden.includes(stimme.id));
  if (uebrige.length >= HOECHSTE_STIMMEN) {
    const schwaechste = uebrige.reduce((bisher, stimme) => (stimme.vorrang < bisher.vorrang ? stimme : bisher));
    if (schwaechste.vorrang > klang.vorrang) return null;
    ausblenden.push(schwaechste.id);
  }

  const stimme = { id: plan.naechsteId++, klang: name, urheber, start, vorrang: klang.vorrang, zeit: meldung.zeit };
  plan.stimmen = [...plan.stimmen.filter((vorhanden) => !ausblenden.includes(vorhanden.id)), stimme];
  plan.taktBis = start + klang.einsatz;
  const variante = Math.min(klang.dateien.length - 1, Math.floor(zufallszahl() * klang.dateien.length));
  return { stimmeId: stimme.id, datei: klang.dateien[variante], start, kanal: klang.kanal, lautstaerke: klang.lautstaerke, ausblenden };
}

// Eine Stimme ist verklungen oder ausgeblendet (meldet der Abspieler)
export function stimmeBeendet(plan, stimmeId) {
  plan.stimmen = plan.stimmen.filter((stimme) => stimme.id !== stimmeId);
}

// Alle Dateien des Katalogs, zum Vorladen
export function klangdateien(katalog) {
  return [...new Set(Object.values(katalog.klaenge).flatMap((klang) => klang.dateien))];
}

// Fehler des Katalogs als Texte; meldungsarten (wahlweise) prüft, dass jedes Muster eine bekannte Meldung nennt,
// quellenangabeFehler (wahlweise) die Quellenangaben
export function klangkatalogFehler(katalog, { meldungsarten = null, quellenangabeFehler = null } = {}) {
  const fehler = [];
  const ganzzahlIn = (wert, min, max) => Number.isInteger(wert) && wert >= min && wert <= max;
  for (const [name, klang] of Object.entries(katalog.klaenge)) {
    if (!Array.isArray(klang.dateien) || !klang.dateien.length) fehler.push(`${name}: dateien fehlen`);
    for (const datei of klang.dateien ?? []) if (!/^[a-z0-9-]+\.ogg$/.test(datei)) fehler.push(`${name}: Datei "${datei}" ist kein Name wie klang-01.ogg`);
    if (!KANAELE.includes(klang.kanal)) fehler.push(`${name}: kanal "${klang.kanal}" ist keiner von ${KANAELE.join(", ")}`);
    if (!ganzzahlIn(klang.lautstaerke, 0, 200)) fehler.push(`${name}: lautstaerke muss eine ganze Zahl von 0 bis 200 sein`);
    if (!ganzzahlIn(klang.vorrang, 0, 100)) fehler.push(`${name}: vorrang muss eine ganze Zahl von 0 bis 100 sein`);
    if (!ganzzahlIn(klang.einsatz, 0, HOECHSTER_VERZUG)) fehler.push(`${name}: einsatz muss eine ganze Zahl von 0 bis ${HOECHSTER_VERZUG} sein`);
    if (!klang.quellenangabe) fehler.push(`${name}: quellenangabe fehlt`);
    else if (quellenangabeFehler) for (const text of quellenangabeFehler(klang.quellenangabe)) fehler.push(`${name}: ${text}`);
  }
  for (const [stelle, { bei, klang }] of katalog.zuordnung.entries()) {
    if (!katalog.klaenge[klang]) fehler.push(`zuordnung ${stelle}: Klang "${klang}" fehlt in klaenge`);
    if (typeof bei?.art !== "string") fehler.push(`zuordnung ${stelle}: bei braucht art`);
    else if (meldungsarten && !meldungsarten.includes(bei.art)) fehler.push(`zuordnung ${stelle}: Meldung "${bei.art}" gibt es nicht`);
  }
  return fehler;
}
