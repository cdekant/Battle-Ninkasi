// Muster der Arena (siehe docs/Architektur.md, Spielarten, Arena; die Archetypen in docs/Skills.md, Archetypen): eine
// Arena-Ninkasi mit Eigenschaften aus einer gültigen Charaktererstellung, einer Verteilung der EP nach Vorzügen
// (src/systeme/lernen.js, epVerteilen) und ihrer Ausrüstung. Die Aufstellung nennt { muster, ep }, so vergleicht die
// Arena Builds mit gleichem Budget. Probeinhalt, weil Ausrüstung und Fähigkeiten Prüfstücke sind; die Namen der Sets
// sind die, unter denen sie in daten/skills.js entstehen. Ein Set, das es noch nicht gibt, ist eine Warnung
// (arenamusterWarnungen in src/kern/daten.js), sein Budget fließt in die folgenden Vorzüge oder bleibt liegen.
//   name: { text, eigenschaften, verteilung: [{ sets: [set] } | { vorzug: "eigenschaften" | "guenstigste" } | { ohne: [set] }],
//           ausruestung?, gepaeck?, faehigkeiten?, ohneFaehigkeiten?, werte?, taktik? }; taktik ersetzt die der Arena
//           (daten/taktiken.js), ohneFaehigkeiten nimmt Ninkasi Fähigkeiten der Grundausstattung

// Nach den Kernsets erst die Skills der beiden höchsten Eigenschaften, dann die günstigsten
const DANACH = [{ vorzug: "eigenschaften" }, { vorzug: "guenstigste" }];

// Builds, die von Psi leben, lernen nichts, was Psi schadet: Leber senkt den Pegel schneller
const OHNE_GEGEN_PSI = { ohne: ["leber"] };

// Primäre Eigenschaft 18, sekundäre 16, die übrigen 12, 12, 12 und 10 (Summe wie in der Charaktererstellung)
function eigenschaften(primaer, sekundaer, schwaechste) {
  const werte = { koerperlichkeit: 12, trinkfestigkeit: 12, gewandtheit: 12, sinnlichkeit: 12, klugheit: 12, braukunde: 12 };
  return { ...werte, [primaer]: 18, [sekundaer]: 16, [schwaechste]: 10 };
}

export default {
  brauserkerin: {
    text: "arenamuster.brauserkerin",
    eigenschaften: eigenschaften("koerperlichkeit", "trinkfestigkeit", "klugheit"),
    verteilung: [{ sets: ["nahkampf_allgemein", "wuchtwaffen", "zweihand", "braupaddel", "schwere_ruestung", "zaehigkeit", "rauschkraft", "kampftrinken", "standfestigkeit", "bierbauch"] }, ...DANACH],
    ausruestung: ["fasshammer", "plattenharnisch"],
    gepaeck: [{ typ: "bier", anzahl: 3 }],
    werte: { pegel: 600 }, // kämpft angetrunken wie die Rausch-Seherin, sonst wirken Bierbauch und Rauschkraft nicht
  },
  meuchelmoerderin: {
    text: "arenamuster.meuchelmoerderin",
    eigenschaften: eigenschaften("gewandtheit", "sinnlichkeit", "braukunde"),
    verteilung: [{ sets: ["nahkampf_allgemein", "kurze_klingen", "dolch", "schleichen", "praezision", "bestreichen", "leichte_ruestung", "ausweichen", "werfen"] }, ...DANACH],
    ausruestung: ["dolch", "lederwams"],
    gepaeck: [{ typ: "wurfmesser", anzahl: 5 }, { typ: "bier", anzahl: 2 }],
  },
  jaegerin: {
    text: "arenamuster.jaegerin",
    eigenschaften: eigenschaften("gewandtheit", "sinnlichkeit", "klugheit"),
    verteilung: [{ sets: ["fernkampf_allgemein", "spannwaffen", "bogen", "fernsicht", "dauerlauf", "leichte_ruestung"] }, ...DANACH],
    ausruestung: ["kurzbogen", "lederwams"],
    taktik: "fernkampf",
    gepaeck: [{ typ: "pfeil", anzahl: 20 }, { typ: "bier", anzahl: 2 }],
  },
  brau_magierin: {
    text: "arenamuster.brau_magierin",
    eigenschaften: eigenschaften("klugheit", "braukunde", "koerperlichkeit"),
    verteilung: [{ sets: ["magie_allgemein", "bann", "zerstoerung", "fokus", "alchemie", "werfen", "mp_regeneration", "fernsicht", "meditation", "brauen_allgemein"] }, ...DANACH],
    faehigkeiten: ["testfaehigkeit", "bann_traegheit"],
    taktik: "fernkampf",
    gepaeck: [{ typ: "brandflasche", anzahl: 2 }, { typ: "feuergift", anzahl: 2, grad: 3 }, { typ: "bier", anzahl: 2 }],
    werte: { pegel: 200 },
  },
  rausch_seherin: {
    text: "arenamuster.rausch_seherin",
    eigenschaften: eigenschaften("sinnlichkeit", "trinkfestigkeit", "koerperlichkeit"),
    verteilung: [{ sets: ["psi_allgemein", "telepathie", "qual", "kontrolle", "furcht", "selbstbeherrschung", "schaerfe", "rauschgeist", "pp_regeneration", "kampfrausch", "abschirmen"] }, OHNE_GEGEN_PSI, ...DANACH],
    // ohne den Probezauber, den die Taktik fernkampf sonst dem Gedankenstich vorzieht
    faehigkeiten: ["gedankenstich", "qual_pein", "kontrolle_beherrschung", "furcht_schrecken"],
    ohneFaehigkeiten: ["testfaehigkeit"],
    taktik: "fernkampf",
    gepaeck: [{ typ: "bier", anzahl: 3 }],
    werte: { pegel: 600, pp: 30 },
  },
  // Ringt ohne Waffe nach der Taktik ringen: hält fest und würgt (Ringen und Griffe), schlägt daneben mit der Faust
  ringerin: {
    text: "arenamuster.ringerin",
    eigenschaften: eigenschaften("koerperlichkeit", "gewandtheit", "braukunde"),
    verteilung: [{ sets: ["ringen", "griffe", "faustkampf", "nahkampf_allgemein"] }, ...DANACH],
    ausruestung: ["lederwams"],
    taktik: "ringen",
    gepaeck: [{ typ: "bier", anzahl: 2 }],
  },
};
