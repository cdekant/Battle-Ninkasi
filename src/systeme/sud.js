// Rechnung des Suds (siehe docs/Sude.md, Profil, Zielgebiete und Wirkung): reine Logik ohne Zustand, liest nur die
// Daten; Vorschau und Befehl (systeme/brauen.js) rechnen hiermit dasselbe. Nur ganze Zahlen, abgerundet.
// Eingabe: { zutaten: [{ typ, menge }], verfahren: { gewuerz }, kultur: name | null, portionen, vergaerung?, vertraegt?, extrakte?, schule? }
//   typ:       Gegenstand mit zutat: { art: "grundstoff" | "gewuerz", extrakt?, farbe?, bitter?, aromen? }; extrakt,
//              farbe und bitter gelten für ein Stück auf eine Portion
//   portionen: das Volumen des Suds; dieselben Zutaten auf weniger Portionen geben einen stärkeren Sud
//   vergaerung, vertraegt: Vergärungsgrad und höchster Alkohol der Kultur nach Modifikatoren (Vorgabe die der Kultur)
//   extrakte:  { <typ>: extrakt } eines Stücks, wo die Skills der Brauerin ihn ändern (systeme/rohstoffe.js)
//   flora:     die wilde Flora der Ebene für die Kultur "spontan" (systeme/flora.js), wie eine Kultur aufgebaut
//   schule:    eine Brauschule (daten.brauschulen), ihre aromen kommen wie die der Kultur dazu
// Bedingungen der Zielgebiete: bedingungen: { schule?, kultur?, gaerungsart?, nurZutaten?, rezept? }, je eine Liste; ein
//   Gebiet zählt nur, wenn das Umfeld des Suds { schule, kultur, flora, zutaten: [typ], rezept } alle erfüllt
//   (bedingungenVerfehlt); rezept ist das gefundene Rezept, nach dem gebraut wird (eingabe.rezept, systeme/brauen.js),
//   so hat ein Rezept ein eigenes kleines Zielgebiet, das nur nach ihm erreichbar ist
// Profil: { <achse>: wert } in der Reihenfolge von regeln.brauen.achsen, je Achse zwischen 0 und ihrem hoechstens

import { holen } from "../kern/register.js";

const begrenzt = (wert, unten, oben) => Math.max(unten, Math.min(oben, wert));

export const brauregeln = (daten) => daten.regeln.brauen;
export const achsenVon = (daten) => Object.keys(brauregeln(daten).achsen);
export const KENNZAHLEN = ["stammwuerze", "alkohol", "bittere", "farbe"];
export const aromaachsenVon = (daten) => achsenVon(daten).filter((achse) => !KENNZAHLEN.includes(achse));

// Die Kultur "spontan" gärt mit der wilden Flora der Ebene (systeme/flora.js)
export const SPONTAN = "spontan";
// Formen der Kulturen (siehe docs/Sude.md, Kulturen): eine Kultur der Daten mit Merkmalen, die Änderungsarten im
// Register "kulturaenderungen" (systeme/kulturen.js)
export const FORMTRENNER = "~";

// Schlüssel einer Form aus Kultur und Merkmalen (doppelte zählen einmal)
export const formSchluessel = (kultur, merkmale = []) => [kultur, ...[...new Set(merkmale)].sort()].join(FORMTRENNER);

export function formTeile(schluessel) {
  const [kultur, ...merkmale] = String(schluessel).split(FORMTRENNER);
  return { kultur, merkmale };
}

// Daten einer Form: die Kultur mit den Änderungen ihrer Merkmale in der Reihenfolge des Schlüssels; null, wenn es die
// Kultur nicht gibt; ohne Merkmale die Kultur selbst
export function kulturdatenAufloesen(daten, schluessel) {
  const { kultur, merkmale } = formTeile(schluessel);
  const grund = daten.kulturen?.[kultur];
  if (!grund) return null;
  if (!merkmale.length) return grund;
  const form = structuredClone(grund);
  for (const merkmal of merkmale) {
    for (const aenderung of daten.zustaende?.[merkmal]?.kulturmerkmal ?? []) holen("kulturaenderungen", aenderung.art).anwenden(form, aenderung);
  }
  return form;
}

// Bezug einer Form für Meldungen und Anzeige: Hauptwort der Kultur, die Adjektive der Merkmale davor
export function kulturBezug(daten, schluessel) {
  const { kultur, merkmale } = formTeile(schluessel);
  const adjektive = merkmale.map((merkmal) => daten.zustaende?.[merkmal]?.adjektiv).filter(Boolean);
  return { name: schluessel, text: daten.kulturen[kultur].text, ...(adjektive.length && { adjektive }) };
}

// Daten der Kultur eines Suds: eine Form aus den Kulturen der Daten (siehe oben), bei "spontan" die Flora,
// ohne Kultur null
export const kulturdatenVon = (daten, kultur, flora = null) => (kultur === SPONTAN ? flora : kultur ? kulturdatenAufloesen(daten, kultur) : null);

// Gärung nach Balling, vereinfacht: die Kultur vergärt ihren Anteil der Stammwürze, höchstens bis sie vertraegt; was
// sie vergären könnte, aber nicht mehr verträgt, bleibt als Restzucker (Zehntel °Plato). Ohne Kultur gärt nichts.
// Gibt { vergaerung, vergoren, restzucker, alkohol }
export function gaerungBerechnen(daten, { stammwuerze, kultur, vergaerung: vergaerungNachSkills, vertraegt, flora }) {
  const regeln = brauregeln(daten);
  const kulturdaten = kulturdatenVon(daten, kultur, flora);
  if (!kulturdaten) return { vergaerung: 0, vergoren: 0, restzucker: 0, alkohol: 0 };
  const vergaerung = begrenzt(vergaerungNachSkills ?? kulturdaten.vergaerung, 0, 100);
  const vergaerbar = Math.floor((stammwuerze * vergaerung) / 100);
  const hoechstensVergoren = regeln.alkoholJeStammwuerze > 0 ? Math.floor(((vertraegt ?? kulturdaten.vertraegt) * 100) / regeln.alkoholJeStammwuerze) : Infinity;
  const vergoren = Math.min(vergaerbar, hoechstensVergoren);
  return { vergaerung, vergoren, restzucker: vergaerbar - vergoren, alkohol: Math.floor((vergoren * regeln.alkoholJeStammwuerze) / 100) };
}

// Mitte des Profils aus Zutaten, Verfahren und Kultur, ohne Wurf
export const profilBerechnen = (daten, eingabe) => sudRechnen(daten, eingabe).profil;

// Profil und Gärung { profil, gaerung } (die Gärung für die Anzeige des Restzuckers)
export function sudRechnen(daten, eingabe) {
  const { zutaten, verfahren, kultur, portionen } = eingabe;
  const regeln = brauregeln(daten);
  const gewuerz = regeln.gewuerz[verfahren.gewuerz];
  const kulturdaten = kulturdatenVon(daten, kultur, eingabe.flora);
  const schuldaten = eingabe.schule ? daten.brauschulen?.[eingabe.schule] : null;
  const summen = { stammwuerze: 0, bittere: 0, farbe: 0 };
  const aromasummen = Object.fromEntries(aromaachsenVon(daten).map((achse) => [achse, 0]));
  let einheiten = 0;
  for (const { typ, menge } of zutaten) {
    const zutat = daten.gegenstaende[typ].zutat;
    const istGewuerz = zutat.art === "gewuerz";
    summen.stammwuerze += (eingabe.extrakte?.[typ] ?? zutat.extrakt ?? 0) * menge;
    summen.farbe += (zutat.farbe ?? 0) * menge;
    summen.bittere += Math.floor(((zutat.bitter ?? 0) * menge * (istGewuerz ? gewuerz.bitter : 100)) / 100);
    for (const [achse, anteil] of Object.entries(zutat.aromen ?? {})) {
      aromasummen[achse] += Math.floor((anteil * menge * (istGewuerz ? gewuerz.aroma : 100)) / 100);
    }
    einheiten += menge;
  }
  const profil = {};
  const stammwuerze = Math.floor(summen.stammwuerze / portionen);
  const gaerung = gaerungBerechnen(daten, { stammwuerze, kultur, vergaerung: eingabe.vergaerung, vertraegt: eingabe.vertraegt, flora: eingabe.flora });
  const kennzahlen = { stammwuerze, alkohol: gaerung.alkohol, bittere: Math.floor(summen.bittere / portionen), farbe: Math.floor(summen.farbe / portionen) };
  // der Restzucker macht den Sud süß (regeln.brauen.suesseJeRestzucker Prozent: Punkte der Süße je Zehntel °Plato)
  const ausRestzucker = { suesse: Math.floor((gaerung.restzucker * regeln.suesseJeRestzucker) / 100) };
  for (const [achse, beschreibung] of Object.entries(regeln.achsen)) {
    if (KENNZAHLEN.includes(achse)) profil[achse] = begrenzt(kennzahlen[achse], 0, beschreibung.hoechstens);
    else {
      const mittel = einheiten ? Math.floor(aromasummen[achse] / einheiten) : 0;
      const zusatz = (kulturdaten?.aromen?.[achse] ?? 0) + (schuldaten?.aromen?.[achse] ?? 0) + (ausRestzucker[achse] ?? 0);
      profil[achse] = begrenzt(mittel + zusatz, 0, beschreibung.hoechstens);
    }
  }
  return { profil, gaerung };
}

// Halbe Breite des Bereichs je Achse: regeln.brauen.achsen.<achse>.unschaerfe mal prozent (Skills, Rezept, Kessel)
export function unschaerfeBerechnen(daten, prozent) {
  const unschaerfe = {};
  for (const [achse, beschreibung] of Object.entries(brauregeln(daten).achsen)) unschaerfe[achse] = Math.max(0, Math.floor((beschreibung.unschaerfe * prozent) / 100));
  return unschaerfe;
}

// Bereich der Vorschau je Achse: [unten, oben], begrenzt auf die Achse
export function bereichBerechnen(daten, mitte, unschaerfe) {
  const bereich = {};
  for (const [achse, beschreibung] of Object.entries(brauregeln(daten).achsen)) {
    bereich[achse] = [begrenzt(mitte[achse] - unschaerfe[achse], 0, beschreibung.hoechstens), begrenzt(mitte[achse] + unschaerfe[achse], 0, beschreibung.hoechstens)];
  }
  return bereich;
}

// Liegt ein Profil in einem Zielgebiet: jede Achse, die es nennt, in ihrer Spanne (Grenzen eingeschlossen)
export const imZielgebiet = (profil, zielgebiet) => Object.entries(zielgebiet.spannen).every(([achse, [unten, oben]]) => profil[achse] >= unten && profil[achse] <= oben);

// Enge eines Zielgebiets: Summe der Breiten seiner Spannen in Promille ihrer Achse; bei gleicher Wirkung gewinnt das engere
function engeVon(daten, zielgebiet) {
  const achsen = brauregeln(daten).achsen;
  return Object.entries(zielgebiet.spannen).reduce((summe, [achse, [unten, oben]]) => summe + Math.floor(((oben - unten) * 1000) / achsen[achse].hoechstens), 0);
}

// Güte eines Treffers: in der Mitte jeder Spanne 100, am Rand regeln.brauen.gueteAmRand; die schlechteste Achse zählt
export function gueteImZielgebiet(daten, profil, zielgebiet) {
  const amRand = brauregeln(daten).gueteAmRand;
  let guete = 100;
  for (const [achse, [unten, oben]] of Object.entries(zielgebiet.spannen)) {
    const halbeBreite = Math.max(1, Math.floor((oben - unten) / 2));
    const abstandZurMitte = Math.min(halbeBreite, Math.floor(Math.abs(profil[achse] * 2 - (unten + oben)) / 2));
    guete = Math.min(guete, 100 - Math.floor((abstandZurMitte * (100 - amRand)) / halbeBreite));
  }
  return guete;
}

// Umfeld eines Suds für die Bedingungen der Zielgebiete, aus der Eingabe (siehe Kopf)
export const umfeldDesSuds = (eingabe) => ({
  schule: eingabe.schule ?? null, kultur: eingabe.kultur ?? null, flora: eingabe.flora ?? null, zutaten: [...new Set(eingabe.zutaten.map(({ typ }) => typ))], rezept: eingabe.rezept ?? null,
});

// Gärungsart einer Kultur (Eigenschaft gaerungsart, Werte aus regeln.brauen.gaerungsarten); die Flora gärt spontan
export function gaerungsartVon(daten, kultur, flora = null) {
  if (kultur === SPONTAN) return flora?.gaerungsart ?? SPONTAN;
  return kulturdatenVon(daten, kultur, flora)?.gaerungsart ?? null;
}

// Zutatenarten, die keinen der verlangten Tags tragen (nurZutaten an Zielgebiet und Brauschule)
export const fremdeZutaten = (daten, zutatentypen, tags) =>
  zutatentypen.filter((typ) => !(daten.gegenstaende[typ]?.tags ?? []).some((tag) => tags.includes(tag)));

// Was einem Umfeld für die Bedingungen eines Zielgebiets fehlt: [{ art, verlangt, fremde? }] in der Reihenfolge schule,
// kultur, gaerungsart, nurZutaten, rezept; leer, wenn alle erfüllt sind. Die Kultur zählt ohne Merkmale ihrer Form; nurZutaten
// verlangt, dass jede Zutat einen der Tags trägt, fremde nennt die übrigen Zutatenarten
export function bedingungenVerfehlt(daten, zielgebiet, umfeld = {}) {
  const bedingungen = zielgebiet.bedingungen ?? {};
  const fehlt = [];
  if (bedingungen.schule && !bedingungen.schule.includes(umfeld.schule ?? null)) fehlt.push({ art: "schule", verlangt: bedingungen.schule });
  const kultur = umfeld.kultur ? formTeile(umfeld.kultur).kultur : null;
  if (bedingungen.kultur && !bedingungen.kultur.includes(kultur)) fehlt.push({ art: "kultur", verlangt: bedingungen.kultur });
  if (bedingungen.gaerungsart && !bedingungen.gaerungsart.includes(gaerungsartVon(daten, umfeld.kultur ?? null, umfeld.flora))) fehlt.push({ art: "gaerungsart", verlangt: bedingungen.gaerungsart });
  if (bedingungen.nurZutaten) {
    const fremde = fremdeZutaten(daten, umfeld.zutaten ?? [], bedingungen.nurZutaten);
    if (fremde.length) fehlt.push({ art: "nurZutaten", verlangt: bedingungen.nurZutaten, fremde });
  }
  if (bedingungen.rezept && !bedingungen.rezept.includes(umfeld.rezept ?? null)) fehlt.push({ art: "rezept", verlangt: bedingungen.rezept });
  return fehlt;
}

// Zielgebiete, in denen ein Profil liegt, deren Bedingungen das Umfeld aber verfehlt: [{ name, fehlt }] in der
// Reihenfolge der Daten (für den Hinweis nach dem Sud und in der Vorschau)
export function verfehlteZielgebiete(daten, profil, umfeld = {}) {
  return Object.entries(daten.zielgebiete ?? {})
    .filter(([, zielgebiet]) => imZielgebiet(profil, zielgebiet))
    .map(([name, zielgebiet]) => ({ name, fehlt: bedingungenVerfehlt(daten, zielgebiet, umfeld) }))
    .filter(({ fehlt }) => fehlt.length);
}

// Das getroffene Zielgebiet { name, guete } oder null: unter den Gebieten, in denen das Profil liegt und deren Bedingungen
// das Umfeld erfüllt, eines mit Bedingungen vor einem ohne (das ohne ist der Rückfall), dann das mit der stärksten Wirkung
// (gerundete Güte mal Bonus), bei gleicher das engste, bei gleicher Enge das erste der Daten
export function zielgebietFinden(daten, profil, umfeld = {}) {
  let bestes = null;
  for (const [name, zielgebiet] of Object.entries(daten.zielgebiete ?? {})) {
    if (!imZielgebiet(profil, zielgebiet) || bedingungenVerfehlt(daten, zielgebiet, umfeld).length) continue;
    const guete = gueteImZielgebiet(daten, profil, zielgebiet);
    const rang = [Object.keys(zielgebiet.bedingungen ?? {}).length > 0 ? 1 : 0, gueteRunden(daten, guete) * (zielgebiet.bonus ?? 100), -engeVon(daten, zielgebiet)];
    const unterschied = bestes ? rang.map((wert, stelle) => wert - bestes.rang[stelle]).find((abstand) => abstand !== 0) ?? 0 : 1;
    if (unterschied > 0) bestes = { name, guete, rang };
  }
  return bestes && { name: bestes.name, guete: bestes.guete };
}

// Zielgebiete, die ein Bereich der Vorschau erreichen kann (jede genannte Achse überlappt), in der Reihenfolge der Daten;
// mit namen nur unter diesen (die aufgedeckten, systeme/rezepte.js)
export function erreichbareZielgebiete(daten, bereich, namen = null) {
  return Object.entries(daten.zielgebiete ?? {})
    .filter(([name]) => !namen || namen.includes(name))
    .filter(([, zielgebiet]) => Object.entries(zielgebiet.spannen).every(([achse, [unten, oben]]) => bereich[achse][1] >= unten && bereich[achse][0] <= oben))
    .map(([name]) => name);
}

// Nachsteuern (Rezeptur, Meister): verfehlt eine Mitte jedes Zielgebiet, zieht das nächste unter namen sie an seinen Rand,
// wenn seine Bedingungen erfüllt sind und auf jeder Achse höchstens prozent Prozent der Achse fehlen; das nächste hat den
// kleinsten Weg (Summe in Promille der Achsen), bei Gleichstand das erste der Daten. Gibt { profil, zielgebiet } oder null
export function mitteNachsteuern(daten, mitte, umfeld, prozent, namen) {
  if (prozent <= 0 || zielgebietFinden(daten, mitte, umfeld)) return null;
  const achsen = brauregeln(daten).achsen;
  let bestes = null;
  for (const [name, zielgebiet] of Object.entries(daten.zielgebiete ?? {})) {
    if (!namen.includes(name) || bedingungenVerfehlt(daten, zielgebiet, umfeld).length) continue;
    const profil = { ...mitte };
    let weg = 0, erreicht = true;
    for (const [achse, [unten, oben]] of Object.entries(zielgebiet.spannen)) {
      profil[achse] = begrenzt(mitte[achse], unten, oben);
      const abstand = Math.abs(profil[achse] - mitte[achse]);
      if (abstand > Math.floor((achsen[achse].hoechstens * prozent) / 100)) erreicht = false;
      weg += Math.floor((abstand * 1000) / achsen[achse].hoechstens);
    }
    if (erreicht && (!bestes || weg < bestes.weg)) bestes = { profil, zielgebiet: name, weg };
  }
  return bestes && { profil: bestes.profil, zielgebiet: bestes.zielgebiet };
}

// Rundet ein Profil auf die Stufen der Achsen (regeln.brauen.achsen.<achse>.stufe), kaufmännisch; so stapeln gleiche Sude
export function profilRunden(daten, profil) {
  const gerundet = {};
  for (const [achse, { stufe }] of Object.entries(brauregeln(daten).achsen)) gerundet[achse] = Math.floor((profil[achse] + Math.floor(stufe / 2)) / stufe) * stufe;
  return gerundet;
}

export const gueteRunden = (daten, guete) => Math.floor(guete / brauregeln(daten).gueteStufe) * brauregeln(daten).gueteStufe;

// Namen der Wirkungen: die Werte und Zustände aus regeln.brauen.wirkungen, dann wirkungOhneAroma, ohne doppelte; je
// Name gibt es die Ziele der Modifikatoren <präfix> (das Ganze) und <präfix>.<name> (siehe wirkungsziele)
export function wirkungsnamenVon(daten) {
  const regeln = brauregeln(daten);
  const namen = Object.values(regeln.wirkungen ?? {}).map((wirkung) => (typeof wirkung === "string" ? wirkung : wirkung?.zustand));
  return [...new Set([...namen, regeln.wirkungOhneAroma])].filter((name) => typeof name === "string");
}

// Präfixe der Ziele: brauen.wirkung fragt die Brauerin beim Brauen, trinken.wirkung die Trinkerin beim Trinken
export const WIRKUNG_BRAUEN = "brauen.wirkung";
export const WIRKUNG_TRINKEN = "trinken.wirkung";
export const wirkungsziele = (praefix, name) => [praefix, `${praefix}.${name}`];

// Modifikatoren der Zutaten auf die Wirkung, verdünnt: Betrag x Stück / Portionen, zur Null hin gerundet; ohne Betrag
// fällt ein Modifikator weg. zutaten: [{ typ, menge }]
export function zutatenModifikatoren(daten, zutaten, portionen) {
  const ergebnis = [];
  for (const { typ, menge } of zutaten) {
    for (const modifikator of daten.gegenstaende[typ]?.zutat?.modifikatoren ?? []) {
      const betrag = Math.trunc((modifikator.betrag * menge) / portionen);
      if (betrag) ergebnis.push({ ...modifikator, betrag, quelle: `zutat:${typ}` });
    }
  }
  return ergebnis;
}

// Zusätze (siehe docs/Sude.md, Wirkung): Gehalt je Zustand aus zutat.zusatz { zustand, gehalt } der Zutaten, verdünnt:
// Summe aus Gehalt x Stück je Zustand, durch die Portionen abgerundet; { <zustand>: gehalt } in der Reihenfolge der
// Zutaten, ohne Gehalt 0; prozent sind die Skills der Brauerin (brauen.zusatzgehalt), gerechnet vor dem Abrunden.
// zutaten: [{ typ, menge }]
export function zusatzGehalte(daten, zutaten, portionen, prozent = 100) {
  const summen = {};
  for (const { typ, menge } of zutaten) {
    const zusatz = daten.gegenstaende[typ]?.zutat?.zusatz;
    if (zusatz) summen[zusatz.zustand] = (summen[zusatz.zustand] ?? 0) + zusatz.gehalt * menge;
  }
  const gehalte = {};
  for (const [zustand, summe] of Object.entries(summen)) {
    const gehalt = Math.floor((summe * prozent) / (portionen * 100));
    if (gehalt > 0) gehalte[zustand] = gehalt;
  }
  return gehalte;
}

// Gehaltsstufe eines Zusatzes aus seinem Gehalt: so viele Schwellen aus regeln.brauen.zusatz.stufen, wie er erreicht; 0 wirkt nicht
export const zusatzGehaltsstufe = (daten, gehalt) => brauregeln(daten).zusatz.stufen.filter((schwelle) => gehalt >= schwelle).length;

// Tags der Abfragen beim Brauen auf die Wirkung: die Schule, die Kultur ohne Merkmale ihrer Form (oder "spontan"), die
// Tags der Zutaten, dazu Name und Familie des getroffenen Zielgebiets
export function wirkungsTagsBeimBrauen(daten, { schule = null, kultur = null, zutaten = [], zielgebiet = null }) {
  const tags = [];
  if (schule) tags.push(schule);
  if (kultur) tags.push(formTeile(kultur).kultur);
  for (const typ of zutaten) tags.push(...(daten.gegenstaende[typ]?.tags ?? []));
  tags.push(...zielgebietTags(daten, zielgebiet));
  return [...new Set(tags)];
}

// Name und Familie eines Zielgebiets als Tags, ohne Zielgebiet keine
export const zielgebietTags = (daten, zielgebiet) => (zielgebiet && daten.zielgebiete?.[zielgebiet] ? [zielgebiet, daten.zielgebiete[zielgebiet].familie] : []);

// Wirkung eines Suds { sud: { profil, zielgebiet, guete, rezept?, kniffanteil?, kniffbonus?, stufe?, wirkung?, zusaetze?, ausreisser? } } beim Trinken: Mengen je Wert in der Reihenfolge der
// Achsen, Zustände über die Zeit, dazu der Pegel aus dem Alkohol, die Effekte von Zielgebiet und Kniff und die Zusätze
// [{ zustand, staerke, dauer }].
//   rezept: ein gefundenes Rezept (daten.rezepte), nach dem der Sud gelang; sein kniff { bonus?, effekt? } kommt dazu
//   kniffanteil: abgewandelt gebraut bleiben so viele Prozent des Bonus, der Effekt nur bei 100 (fehlt es, sind es 100)
//   kniffbonus: der Bonus aus der Handschrift eines Hausrezepts, beim Brauen festgeschrieben (systeme/rezepte.js)
//   stufe: Stufe des Reifens und Verderbens (regeln.brauen.stufen, systeme/reifen.js), ihre wirkung in Prozent
//   wirkung: { <name>: prozent } beim Brauen festgeschrieben (Modifikatoren auf brauen.wirkung, systeme/brauen.js),
//   trinken: { <name>: prozent } der Trinkerin (Modifikatoren auf trinken.wirkung); fehlt ein Name, sind es 100
//   zusaetze: { <zustand>: { gehalt, dauer } } beim Brauen festgeschrieben (systeme/brauen.js zusaetzeDerBrauerin); der
//   Gehalt mal wirkung der Stufe gibt die Gehaltsstufe (zusatzGehaltsstufe), ohne Gehaltsstufe fällt der Zusatz weg
//   Budget = Stammwürze x budgetProzent x Güte (x Bonus des Zielgebiets plus Bonus des Kniffs), verteilt anteilig auf die Aromaachsen mit einer
//   Wirkung in regeln.brauen.wirkungen; ohne Aroma geht es ganz an regeln.brauen.wirkungOhneAroma
//   Eine Wirkung ist ein Wertname (sofort) oder { zustand, prozent }: der Anteil mal prozent wird die Menge des Zustands
//   (zustaende: [{ zustand, menge }], je Zustand zusammengezählt, beim Trinken eine Welttick je Menge); zuletzt wirkt
//   je Name wirkung mal trinken, einmal abgerundet
export function wirkungBerechnen(daten, sud, trinken = {}) {
  const regeln = brauregeln(daten);
  const zielgebiet = sud.zielgebiet ? daten.zielgebiete[sud.zielgebiet] : null;
  const kniff = sud.rezept ? daten.rezepte?.[sud.rezept]?.kniff ?? {} : {};
  const kniffanteil = sud.kniffanteil ?? 100;
  const bonus = (zielgebiet?.bonus ?? 100) + Math.floor(((kniff.bonus ?? 0) * kniffanteil) / 100) + (sud.kniffbonus ?? 0);
  const stufe = sud.stufe ? regeln.stufen.find((eintrag) => eintrag.name === sud.stufe) : null;
  const budget = Math.floor((Math.floor((((sud.profil.stammwuerze * regeln.budgetProzent) / 100) * sud.guete * bonus) / 10000) * (stufe?.wirkung ?? 100)) / 100);
  const sofort = {}, ueberZeit = {};
  const hinzu = (wirkung, menge) => {
    if (typeof wirkung === "string") { if (menge > 0) sofort[wirkung] = (sofort[wirkung] ?? 0) + menge; return; }
    const anteil = Math.floor((menge * wirkung.prozent) / 100);
    if (anteil > 0) ueberZeit[wirkung.zustand] = (ueberZeit[wirkung.zustand] ?? 0) + anteil;
  };
  const aromen = aromaachsenVon(daten);
  const aromasumme = aromen.reduce((summe, achse) => summe + sud.profil[achse], 0);
  if (aromasumme === 0) hinzu(regeln.wirkungOhneAroma, budget);
  else for (const achse of aromen) {
    const wirkung = regeln.wirkungen[achse];
    if (wirkung) hinzu(wirkung, Math.floor((budget * sud.profil[achse]) / aromasumme));
  }
  // die Prozente von Brauerin und Trinkerin, nicht unter 0
  const verstaerkt = (name, menge) => Math.max(0, Math.floor((menge * (sud.wirkung?.[name] ?? 100) * (trinken[name] ?? 100)) / 10000));
  const mengen = {};
  for (const [name, menge] of Object.entries(sofort)) if (verstaerkt(name, menge) > 0) mengen[name] = verstaerkt(name, menge);
  const zustaende = Object.entries(ueberZeit).map(([zustand, menge]) => ({ zustand, menge: verstaerkt(zustand, menge) })).filter(({ menge }) => menge > 0);
  const effekte = [zielgebiet?.effekt, kniffanteil >= 100 ? kniff.effekt : null].filter(Boolean);
  const zusaetze = Object.entries(sud.zusaetze ?? {})
    .map(([zustand, { gehalt, dauer }]) => ({ zustand, staerke: zusatzGehaltsstufe(daten, Math.floor((gehalt * (stufe?.wirkung ?? 100)) / 100)), dauer }))
    .filter(({ staerke }) => staerke > 0);
  return { mengen, zustaende, pegel: Math.floor((sud.profil.alkohol * regeln.pegelProzent) / 100), effekte, zusaetze };
}
