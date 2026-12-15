// Posen und Schichten: welches Bild ein Wesen gerade zeigt und welche Rüstung darüber liegt (siehe docs/Tileset.md,
// Posen und Schichten; Daten in grafik/posen.js und grafik/schichten.js).
// Reine Anzeige ohne eigenen Zustand: das Bild folgt aus dem Zugzähler zuege und der letzten Aktion letzteAktion, die die
// Logik ohnehin führt (src/kern/spiel.js); so zeigt ein geladener Stand dasselbe Bild. Ohne DOM, getestet.

// Nummer des Bilds in der Folge, die zur letzten Aktion passt (sonst "vorgabe"), weitergeschaltet je Zug; null ohne Folge
export function poseBildnummer(pose, entitaet) {
  const folge = pose?.folgen?.[entitaet.letzteAktion] ?? pose?.folgen?.vorgabe;
  if (!folge?.length) return null;
  return folge[(entitaet.zuege ?? 0) % folge.length];
}

// Tiles der Schichten über einem Wesen, von unten nach oben: stuecke sind die angelegten Stücke als [{ aussehen, platz }],
// bildnummer das Bild der Pose (null ohne Pose, dann Bild 1); Stücke ohne Schicht oder auf Plätzen außerhalb der
// Reihenfolge fallen weg
export function schichtTiles(schichten, traegerAussehen, bildnummer, stuecke) {
  const reihenfolge = schichten?.reihenfolge ?? [];
  return stuecke
    .filter(({ platz }) => reihenfolge.includes(platz))
    .sort((erstes, zweites) => reihenfolge.indexOf(erstes.platz) - reihenfolge.indexOf(zweites.platz))
    .map(({ aussehen }) => schichten.stuecke?.[aussehen]?.[traegerAussehen]?.[bildnummer ?? 1])
    .filter(Boolean);
}

// Wozu ein Tile gehört, für Namen etwa in den Mitwirkenden: das Aussehen, zu dessen Pose es als Bild gehört, das Stück,
// dessen Schicht es ist, das Gelände, dessen Variante es ist (grafik/varianten.js), sonst der Tile-Schlüssel selbst
export function aussehenDesTiles(tile, { posen = {}, schichten = {}, varianten = {} } = {}) {
  const pose = Object.entries(posen).find(([, eintrag]) => Object.values(eintrag.bilder ?? {}).includes(tile));
  if (pose) return pose[0];
  const stueck = Object.entries(schichten.stuecke ?? {}).find(([, jeTraeger]) =>
    Object.values(jeTraeger).some((bilder) => Object.values(bilder).includes(tile)));
  if (stueck) return stueck[0];
  const gelaende = Object.entries(varianten).find(([, liste]) => liste.some((eintrag) => eintrag.tile === tile));
  return gelaende ? gelaende[0] : tile;
}

// Werte, die letzteAktion annehmen kann: die Aktionsarten der Zeitkosten (daten/aktionen.js) und die eigenen Namen
// aus ausfuehren (waffenwechsel in systeme/ausruestung.js, lautlos in systeme/kampf.js)
const EIGENE_LETZTE_AKTIONEN = ["waffenwechsel", "lautlos"];
export function aktionsartenDerPosen(daten) {
  return [...Object.keys(daten.aktionen), ...EIGENE_LETZTE_AKTIONEN];
}

// Prüft die Posen gegen Tileset und Aktionsarten; gibt eine Liste von Fehlermeldungen zurück (leer, wenn alles stimmt)
export function posenPruefen(posen, tileset, aktionsarten) {
  const fehler = [];
  const tilesDesGroesstenSatzes = tileset.saetze[Math.max(...Object.keys(tileset.saetze).map(Number))];
  for (const [aussehen, pose] of Object.entries(posen)) {
    for (const [nummer, tile] of Object.entries(pose.bilder ?? {})) {
      if (!tilesDesGroesstenSatzes[tile]) fehler.push(`posen.${aussehen}: Bild ${nummer} "${tile}" ist kein Tile`);
    }
    if (!pose.folgen?.vorgabe) fehler.push(`posen.${aussehen}: ohne Folge "vorgabe"`);
    for (const [aktion, folge] of Object.entries(pose.folgen ?? {})) {
      if (aktion !== "vorgabe" && !aktionsarten.includes(aktion)) fehler.push(`posen.${aussehen}: Folge "${aktion}" ist keine Aktionsart`);
      if (!Array.isArray(folge) || !folge.length) fehler.push(`posen.${aussehen}: Folge "${aktion}" ist leer`);
      else for (const nummer of folge) if (!pose.bilder?.[nummer]) fehler.push(`posen.${aussehen}: Folge "${aktion}" nennt fehlendes Bild ${nummer}`);
    }
  }
  return fehler;
}

// Prüft die Schichten gegen Tileset, Posen und Daten: jedes Tile vorhanden, jedes Stück ein Gegenstand mit Platz in der
// Reihenfolge, jede Bildnummer ein Bild der Pose der Trägerin (ohne Pose nur Bild 1), jeder Platz der Reihenfolge ein
// Platz der Regeln
export function schichtenPruefen(schichten, tileset, posen, daten) {
  const fehler = [];
  const tilesDesGroesstenSatzes = tileset.saetze[Math.max(...Object.keys(tileset.saetze).map(Number))];
  const reihenfolge = schichten.reihenfolge ?? [];
  for (const platz of reihenfolge) if (!daten.regeln.ausruestung.plaetze.includes(platz)) fehler.push(`schichten.reihenfolge: "${platz}" ist kein Platz`);
  for (const [stueck, jeTraeger] of Object.entries(schichten.stuecke ?? {})) {
    const platz = daten.gegenstaende[stueck]?.ausruestung?.platz;
    if (!platz) fehler.push(`schichten.${stueck}: kein Gegenstand zum Anlegen`);
    else if (!reihenfolge.includes(platz)) fehler.push(`schichten.${stueck}: Platz "${platz}" fehlt in der Reihenfolge`);
    for (const [traeger, bilder] of Object.entries(jeTraeger)) {
      const nummern = Object.keys(posen[traeger]?.bilder ?? { 1: traeger });
      for (const nummer of nummern) if (!bilder[nummer]) fehler.push(`schichten.${stueck}.${traeger}: Bild ${nummer} fehlt`);
      for (const [nummer, tile] of Object.entries(bilder)) {
        if (!nummern.includes(nummer)) fehler.push(`schichten.${stueck}.${traeger}: Bild ${nummer} gibt es nicht`);
        if (!tilesDesGroesstenSatzes[tile]) fehler.push(`schichten.${stueck}.${traeger}: Bild ${nummer} "${tile}" ist kein Tile`);
      }
    }
  }
  return fehler;
}
