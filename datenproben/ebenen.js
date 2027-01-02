// Ebenen des Probeinhalts (Aufbau wie in daten/ebenen.js beschrieben). Zahlen vorläufig.
const keller = {
  breite: 90,
  hoehe: 38,
  gelaende: { wand: "wand", boden: "boden" },
  digger: { dugPercentage: 0.35, roomWidth: [4, 12], roomHeight: [3, 7], corridorLength: [3, 10] },
  population: { tabelle: "keller", anzahl: [23, 28] }, // Wesen je Ebene, nach Tiefe gezogen (datenproben/populationen.js)
  // zum Ausprobieren viel schärfer als die Vorgabe in daten/regeln.js, mit Hinweis im Log (src/systeme/nachruecken.js)
  nachruecken: { abstand: [80, 160], hoechstens: 12, hinweis: true },
  gegenstaende: [
    { typ: "bier", anzahl: 7 }, { typ: "bierfass", anzahl: 1 }, { typ: "brandflasche", anzahl: 2 },
    { typ: "schoepfkelle", anzahl: 1 }, { typ: "fasshammer", anzahl: 1 }, { typ: "braupaddel", anzahl: 1 }, { typ: "lederschuerze", anzahl: 1 },
    { typ: "kupferhelm", anzahl: 1 }, { typ: "lederhose", anzahl: 1 }, { typ: "hopfenkette", anzahl: 1 }, { typ: "kupferring", anzahl: 2 },
    { typ: "schleuder", anzahl: 1 }, { typ: "kurzbogen", anzahl: 1 }, { typ: "schleuderstein", anzahl: 3, stapel: 5 }, { typ: "pfeil", anzahl: 2, stapel: 10 },
    { typ: "laterne", anzahl: 1 }, { typ: "fackel", anzahl: 1 }, { typ: "holzkessel", anzahl: 1 }, { typ: "kupferkessel", anzahl: 1 },
    { typ: "gerstenmalz", anzahl: 3, stapel: 4 }, { typ: "emmer", anzahl: 2, stapel: 3 }, { typ: "bierbrot", anzahl: 2, stapel: 2 },
    { typ: "datteln", anzahl: 2, stapel: 3 }, { typ: "feigen", anzahl: 1, stapel: 3 }, { typ: "granataepfel", anzahl: 1, stapel: 3 }, { typ: "honig", anzahl: 1, stapel: 2 }, { typ: "dattelsirup", anzahl: 1, stapel: 2 }, { typ: "wacholder", anzahl: 2, stapel: 2 },
    { typ: "roestmalz", anzahl: 1, stapel: 2 }, { typ: "gerste", anzahl: 1, stapel: 3 },
    { typ: "senfsaat", anzahl: 2, stapel: 2 }, { typ: "bilsenkraut", anzahl: 1, stapel: 2 }, { typ: "kamille", anzahl: 1, stapel: 2 }, { typ: "kuemmel", anzahl: 1, stapel: 2 },
    { typ: "feuerelixier", anzahl: 1 }, { typ: "sichtgift", anzahl: 1 },
    { typ: "hefekrug", anzahl: 1 }, { typ: "sauerkrug", anzahl: 1 }, { typ: "kveikring", anzahl: 1 }, { typ: "tontafel_dunkles_bier", anzahl: 1 },
    { typ: "tontafel_sumerische_tradition", anzahl: 1 }, { typ: "tontafel_spontane_gaerung", anzahl: 1 }, { typ: "tontafel_reinheitsgebot", anzahl: 1 }, { typ: "tontafel_saeureschutz", anzahl: 1 },
    { typ: "tontafel_bann_traegheit", anzahl: 1 }, { typ: "tontafel_bann_volltrunkenheit", anzahl: 1 }, { typ: "tontafel_bann_jaehzorn", anzahl: 1 },
    { typ: "tontafel_bann_schlaf", anzahl: 1 }, { typ: "tontafel_bann_loesung", anzahl: 1 },
    { typ: "tontafel_furcht_schrecken", anzahl: 1 }, { typ: "tontafel_furcht_grauen", anzahl: 1 }, { typ: "tontafel_furcht_schreckensglanz", anzahl: 1 },
    { typ: "tontafel_kontrolle_beherrschung", anzahl: 1 }, { typ: "tontafel_kontrolle_zwietracht", anzahl: 1 }, { typ: "tontafel_kontrolle_liebe", anzahl: 1 },
    { typ: "tontafel_qual_pein", anzahl: 1 }, { typ: "tontafel_ortswechsel_blinzeln", anzahl: 1 }, { typ: "tontafel_psychokinese_fortstossen", anzahl: 1 },
    { typ: "tontafel_segen_kraft", anzahl: 1 }, { typ: "tontafel_segen_schild", anzahl: 1 }, { typ: "tontafel_segen_erneuerung", anzahl: 1 },
    { typ: "tontafel_fluch_schwaeche", anzahl: 1 }, { typ: "tontafel_fluch_bloesse", anzahl: 1 },
    { typ: "tontafel_beschwoerung_lehmdiener", anzahl: 1 }, { typ: "tontafel_beschwoerung_hefeschwarm", anzahl: 1 },
    { typ: "tontafel_hellsicht_karte", anzahl: 1 }, { typ: "tontafel_hellsicht_schaetze", anzahl: 1 }, { typ: "tontafel_hellsicht_magie", anzahl: 1 },
    { typ: "segensamulett", anzahl: 1 }, // der magische Gegenstand, den die Hellsicht und das Gespür für Magie finden
  ],
  fallen: [{ typ: "saeureduese", anzahl: 4 }, { typ: "klappergeschirr", anzahl: 4 }],
  tuerChance: 50, // Prozent der Raumzugänge mit Tür
  gelaendeObjekte: [{ gelaende: "gaerbottich", anzahl: 3 }, { gelaende: "tonkessel", anzahl: 2 }], // im Inneren von Räumen, sperren keinen Durchgang
};

export default {
  keller,
  // der dunkle Keller: finster bis auf Wandfackeln, die Laterne aus dem Keller hilft (src/systeme/licht.js)
  keller_dunkel: {
    ...keller,
    licht: { grundhelligkeit: 0 },
    wandObjekte: [{ gelaende: "wandfackel", anzahl: 10 }], // auf Wänden am Rand der Räume
  },
  // Tiefe 4 bis 6: kleine Kammern an langen, engen Gängen, finster bis auf wenige Fackeln, stärkere Gegner je Tiefe
  katakomben: {
    breite: 80,
    hoehe: 36,
    gelaende: { wand: "katakombenwand", boden: "katakombenboden" },
    digger: { dugPercentage: 0.25, roomWidth: [3, 6], roomHeight: [3, 4], corridorLength: [4, 10] },
    licht: { grundhelligkeit: 0 },
    wandObjekte: [{ gelaende: "wandfackel", anzahl: 5 }],
    population: { tabelle: "katakomben", anzahl: [18, 22] },
    nachruecken: keller.nachruecken,
    gegenstaendeNurInRaeumen: true, // in den engen Gängen liegt nichts
    gegenstaende: [
      { typ: "bier", anzahl: 8 }, { typ: "bierfass", anzahl: 1 }, { typ: "brandflasche", anzahl: 3 },
      { typ: "fackel", anzahl: 2 }, { typ: "laterne", anzahl: 1 }, { typ: "fasshammer", anzahl: 1 }, { typ: "braupaddel", anzahl: 1 },
      { typ: "schuppenhemd", anzahl: 1 }, { typ: "armbrust", anzahl: 1 }, { typ: "bolzen", anzahl: 2, stapel: 10 },
      { typ: "schleuderstein", anzahl: 2, stapel: 5 }, { typ: "pfeil", anzahl: 2, stapel: 10 },
      { typ: "gerstenmalz", anzahl: 3, stapel: 4 }, { typ: "bierbrot", anzahl: 1, stapel: 2 }, { typ: "datteln", anzahl: 1, stapel: 3 },
      { typ: "honig", anzahl: 1, stapel: 2 }, { typ: "wacholder", anzahl: 1, stapel: 2 }, { typ: "roestmalz", anzahl: 1, stapel: 2 },
      { typ: "bilsenkraut", anzahl: 1, stapel: 2 }, { typ: "kamille", anzahl: 1, stapel: 2 },
    ],
    fallen: [{ typ: "saeureduese", anzahl: 5 }, { typ: "klappergeschirr", anzahl: 5 }],
    tuerChance: 20, // meist offene Durchgänge, Türen selten
    gelaendeObjekte: [{ gelaende: "tonkessel", anzahl: 1 }],
  },
};
