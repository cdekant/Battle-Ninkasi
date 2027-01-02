// Skillgruppen (siehe docs/Wesen.md, Skills und Lernen): die Kategorien des Katalogs in docs/Skills.md, in der
// Reihenfolge des Skillfensters, je mit ihren Sets in dieser Reihenfolge. Grundgerüst: eine Gruppe steht auch ohne
// Sets im Fenster, ihre Sets kommen Set für Set dazu (docs/Systemausbau.md, Punkt 20).
//   name: { text, sets: [set] }; jedes Set aus daten/skills.js steht in genau einer Gruppe

export default {
  koerper_und_bewegung: { text: "skillgruppe.koerper_und_bewegung", sets: ["zaehigkeit", "letzter_stand", "dauerlauf", "sprint", "tragen", "leichte_ruestung", "schwere_ruestung"] },
  stoffwechsel_und_pegel: { text: "skillgruppe.stoffwechsel_und_pegel", sets: ["leber", "standfestigkeit", "lp_regeneration", "kampf_lp_regeneration", "mp_regeneration", "kampf_mp_regeneration", "pp_regeneration", "rauschgeist", "abwehr", "kampftrinken", "kampfrausch", "rauschkraft", "bierbauch", "durststrecke"] },
  wahrnehmung: { text: "skillgruppe.wahrnehmung", sets: ["fernsicht", "nachtsicht", "daemmersicht", "gespuer_wesen", "gespuer_schaetze", "gespuer_magie", "fallengespuer", "schleichen", "unauffaelligkeit", "kennerschaft"] },
  kampf: { text: "skillgruppe.kampf", sets: ["ausweichen", "entrinnen", "reaktion", "parieren", "abhaertung_hitze", "abhaertung_aetzendes", "abhaertung_strom", "abhaertung_kaelte", "faustkampf", "trunkene_faust", "ringen", "griffe", "nahkampf_allgemein", "kurze_klingen", "lange_klingen", "wuchtwaffen", "stangenwaffen", "dolch", "braupaddel", "zweihand", "zwei_waffen", "fechten", "waffenwechsel", "fernkampf_allgemein", "werfen", "spannwaffen", "bogen", "schildkampf", "praezision", "bestreichen"] },
  brauen: { text: "skillgruppe.brauen", sets: ["brauen_allgemein", "hygiene", "getreide", "fruechte", "honig_und_zucker", "kraeuter_und_wuerze", "hefen_und_kulturen", "sumerische_tradition", "spontane_gaerung", "reinheitsgebot", "rezeptur"] },
  anlagen_und_fallen: { text: "skillgruppe.anlagen_und_fallen", sets: [] },
  soziales: { text: "skillgruppe.soziales", sets: [] },
  magie: { text: "skillgruppe.magie", sets: ["magie_allgemein", "meditation", "fokus", "zerstoerung", "bann", "segen_und_fluch", "beschwoerung", "hellsicht", "alchemie", "magieabwehr"] },
  psi: { text: "skillgruppe.psi", sets: ["psi_allgemein", "telepathie", "furcht", "kontrolle", "qual", "ortswechsel", "psychokinese", "selbstbeherrschung", "schaerfe", "abschirmen", "willenskraft"] },
};
