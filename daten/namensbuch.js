// Namensbuch (siehe docs/Architektur.md, Inhalte als Daten): alle Namen je Art, fest oder vorläufig.
// Feste Namen ändern sich nur mit einem Eintrag in daten/umbenennungen.js, vorläufige (Testinhalte) frei.
// Nachgeführt von node werkzeuge/namensbuch.js; fest wird ein Name von Hand, indem er von vorlaeufig nach fest wandert.
// Kein Teil der Spieldaten (nicht in daten/index.js), ändert also die Prüfsumme der Daten nicht.

export default {
  wesen: {
    fest: ["ninkasi"],
    vorlaeufig: [],
  },
  gegenstaende: {
    fest: [],
    vorlaeufig: ["sud", "sud_verdorben", "bruehe", "essig"],
  },
  eigenschaften: {
    fest: ["koerperlichkeit", "trinkfestigkeit", "gewandtheit", "sinnlichkeit", "klugheit", "braukunde"],
    vorlaeufig: [],
  },
  skills: {
    fest: [],
    vorlaeufig: ["zaehigkeit_lehrling", "zaehigkeit_geselle", "zaehigkeit_meister", "zaehigkeit_goettlich", "letzter_stand", "dauerlauf_lehrling", "dauerlauf_geselle", "dauerlauf_meister", "dauerlauf_goettlich", "sprint_lehrling", "sprint_geselle", "sprint_meister", "sprint_goettlich", "tragen_lehrling", "tragen_geselle", "tragen_meister", "tragen_goettlich", "leichte_ruestung_lehrling", "leichte_ruestung_geselle", "leichte_ruestung_meister", "leichte_ruestung_goettlich", "schwere_ruestung_lehrling", "schwere_ruestung_geselle", "schwere_ruestung_meister", "schwere_ruestung_goettlich", "leber_lehrling", "leber_geselle", "standfestigkeit_lehrling", "standfestigkeit_geselle", "standfestigkeit_meister", "standfestigkeit_goettlich", "fernsicht_lehrling", "fernsicht_geselle", "fernsicht_meister", "fernsicht_goettlich", "daemmersicht_lehrling", "daemmersicht_geselle", "nachtsicht_lehrling", "nachtsicht_geselle", "nachtsicht_meister", "gespuer_wesen_lehrling", "gespuer_wesen_geselle", "gespuer_schaetze_lehrling", "gespuer_schaetze_geselle", "gespuer_magie_lehrling", "gespuer_magie_geselle", "fallengespuer_lehrling", "fallengespuer_geselle", "fallengespuer_meister", "fallengespuer_goettlich", "schleichen_lehrling", "schleichen_geselle", "schleichen_meister", "schleichen_goettlich", "ausweichen_lehrling", "ausweichen_geselle", "ausweichen_meister", "ausweichen_goettlich", "entrinnen_lehrling", "entrinnen_geselle", "reaktion_lehrling", "reaktion_geselle", "reaktion_meister", "reaktion_goettlich", "parieren_lehrling", "parieren_geselle", "parieren_meister", "parieren_goettlich", "abhaertung_hitze_lehrling", "abhaertung_hitze_geselle", "abhaertung_hitze_meister", "abhaertung_aetzendes_lehrling", "abhaertung_aetzendes_geselle", "abhaertung_aetzendes_meister", "abhaertung_strom_lehrling", "abhaertung_strom_geselle", "abhaertung_strom_meister", "abhaertung_kaelte_lehrling", "abhaertung_kaelte_geselle", "abhaertung_kaelte_meister", "nahkampf_allgemein_lehrling", "nahkampf_allgemein_geselle", "nahkampf_allgemein_meister", "nahkampf_allgemein_goettlich", "fernkampf_allgemein_lehrling", "fernkampf_allgemein_geselle", "fernkampf_allgemein_meister", "fernkampf_allgemein_goettlich", "spannwaffen_lehrling", "spannwaffen_geselle", "spannwaffen_meister", "spannwaffen_goettlich", "schildkampf_lehrling", "schildkampf_geselle", "schildkampf_meister", "schildkampf_goettlich", "werfen_lehrling", "werfen_geselle", "werfen_meister", "werfen_goettlich", "faustkampf_lehrling", "faustkampf_geselle", "faustkampf_meister", "faustkampf_goettlich", "trunkene_faust_lehrling", "trunkene_faust_geselle", "trunkene_faust_meister", "trunkene_faust_goettlich", "ringen_lehrling", "ringen_geselle", "ringen_meister", "ringen_goettlich", "griffe_lehrling", "griffe_geselle", "griffe_meister", "griffe_goettlich", "kurze_klingen_lehrling", "kurze_klingen_geselle", "kurze_klingen_meister", "kurze_klingen_goettlich", "lange_klingen_lehrling", "lange_klingen_geselle", "lange_klingen_meister", "lange_klingen_goettlich", "wuchtwaffen_lehrling", "wuchtwaffen_geselle", "wuchtwaffen_meister", "wuchtwaffen_goettlich", "stangenwaffen_lehrling", "stangenwaffen_geselle", "stangenwaffen_meister", "stangenwaffen_goettlich", "zweihand_lehrling", "zweihand_geselle", "zweihand_meister", "zweihand_goettlich", "zwei_waffen_lehrling", "zwei_waffen_geselle", "zwei_waffen_meister", "zwei_waffen_goettlich", "fechten_lehrling", "fechten_geselle", "fechten_meister", "fechten_goettlich", "waffenwechsel_lehrling", "waffenwechsel_geselle", "waffenwechsel_meister", "waffenwechsel_goettlich", "praezision_lehrling", "praezision_geselle", "praezision_meister", "praezision_goettlich", "bestreichen_lehrling", "bestreichen_geselle", "bestreichen_meister", "bestreichen_goettlich", "lp_regeneration_lehrling", "lp_regeneration_geselle", "lp_regeneration_meister", "lp_regeneration_goettlich", "kampf_lp_regeneration_meister", "kampf_lp_regeneration_goettlich", "mp_regeneration_lehrling", "mp_regeneration_geselle", "mp_regeneration_meister", "mp_regeneration_goettlich", "kampf_mp_regeneration_meister", "kampf_mp_regeneration_goettlich", "pp_regeneration_lehrling", "pp_regeneration_geselle", "pp_regeneration_meister", "pp_regeneration_goettlich", "rauschgeist_lehrling", "rauschgeist_geselle", "rauschgeist_meister", "rauschgeist_goettlich", "kampfrausch_lehrling", "kampfrausch_geselle", "kampfrausch_meister", "kampfrausch_goettlich", "abwehr_lehrling", "abwehr_geselle", "abwehr_meister", "abwehr_goettlich", "rauschkraft_lehrling", "rauschkraft_geselle", "rauschkraft_meister", "rauschkraft_goettlich", "bierbauch_lehrling", "bierbauch_geselle", "bierbauch_meister", "bierbauch_goettlich", "kampftrinken_lehrling", "kampftrinken_geselle", "kampftrinken_meister", "kampftrinken_goettlich", "durststrecke_lehrling", "durststrecke_geselle", "unauffaelligkeit_lehrling", "unauffaelligkeit_geselle", "unauffaelligkeit_meister", "kennerschaft_lehrling", "kennerschaft_geselle", "kennerschaft_meister", "willenskraft_lehrling", "willenskraft_geselle", "willenskraft_meister", "willenskraft_goettlich", "psi_allgemein_lehrling", "psi_allgemein_geselle", "psi_allgemein_meister", "psi_allgemein_goettlich", "selbstbeherrschung_lehrling", "selbstbeherrschung_geselle", "selbstbeherrschung_meister", "selbstbeherrschung_goettlich", "schaerfe_lehrling", "schaerfe_geselle", "schaerfe_meister", "schaerfe_goettlich", "abschirmen_lehrling", "abschirmen_geselle", "abschirmen_meister", "abschirmen_goettlich", "furcht_lehrling", "furcht_geselle", "furcht_meister", "furcht_goettlich", "kontrolle_lehrling", "kontrolle_geselle", "kontrolle_meister", "kontrolle_goettlich", "qual_lehrling", "qual_geselle", "qual_meister", "qual_goettlich", "ortswechsel_lehrling", "ortswechsel_geselle", "ortswechsel_meister", "ortswechsel_goettlich", "psychokinese_lehrling", "psychokinese_geselle", "psychokinese_meister", "psychokinese_goettlich", "telepathie_lehrling", "telepathie_geselle", "telepathie_meister", "telepathie_goettlich", "brauen_allgemein_lehrling", "brauen_allgemein_geselle", "brauen_allgemein_meister", "brauen_allgemein_goettlich", "hygiene_lehrling", "hygiene_geselle", "sumerische_tradition_lehrling", "sumerische_tradition_geselle", "sumerische_tradition_meister", "sumerische_tradition_goettlich", "spontane_gaerung_lehrling", "spontane_gaerung_geselle", "spontane_gaerung_meister", "spontane_gaerung_goettlich", "rezeptur_lehrling", "rezeptur_geselle", "rezeptur_meister", "rezeptur_goettlich", "getreide_lehrling", "getreide_geselle", "getreide_meister", "getreide_goettlich", "fruechte_lehrling", "fruechte_geselle", "fruechte_meister", "fruechte_goettlich", "honig_und_zucker_lehrling", "honig_und_zucker_geselle", "honig_und_zucker_meister", "honig_und_zucker_goettlich", "kraeuter_und_wuerze_lehrling", "kraeuter_und_wuerze_geselle", "kraeuter_und_wuerze_meister", "kraeuter_und_wuerze_goettlich", "hefen_und_kulturen_lehrling", "hefen_und_kulturen_geselle", "hefen_und_kulturen_meister", "hefen_und_kulturen_goettlich", "magie_allgemein_lehrling", "magie_allgemein_geselle", "magie_allgemein_meister", "magie_allgemein_goettlich", "meditation_lehrling", "meditation_geselle", "meditation_meister", "meditation_goettlich", "fokus_lehrling", "fokus_geselle", "fokus_meister", "fokus_goettlich", "zerstoerung_lehrling", "zerstoerung_geselle", "zerstoerung_meister", "zerstoerung_goettlich", "alchemie_lehrling", "alchemie_geselle", "alchemie_meister", "alchemie_goettlich", "bann_lehrling", "bann_geselle", "bann_meister", "bann_goettlich", "segen_und_fluch_lehrling", "segen_und_fluch_geselle", "segen_und_fluch_meister", "segen_und_fluch_goettlich", "beschwoerung_lehrling", "beschwoerung_geselle", "beschwoerung_meister", "beschwoerung_goettlich", "hellsicht_lehrling", "hellsicht_geselle", "hellsicht_meister", "hellsicht_goettlich", "magieabwehr_lehrling", "magieabwehr_geselle", "magieabwehr_meister", "magieabwehr_goettlich"],
  },
  faehigkeiten: {
    fest: [],
    vorlaeufig: ["sprint", "festhalten", "wuergen", "meditieren", "fremde_augen"],
  },
  zustaende: {
    fest: [],
    vorlaeufig: ["filmriss", "unwohl", "blutung", "verwundbar", "getaeuscht", "aus_dem_nichts", "kraftfeld", "gedankenband", "fremde_augen", "letzter_stand", "betaeubt", "umgeworfen", "ohnmaechtig", "festgehalten", "gewuergt", "sprint", "sammlung", "klarheit", "gestaerkt"],
  },
  fallen: {
    fest: [],
    vorlaeufig: [],
  },
  zielgebiete: {
    fest: [],
    vorlaeufig: [],
  },
  kulturen: {
    fest: [],
    vorlaeufig: [],
  },
  brauschulen: {
    fest: [],
    vorlaeufig: [],
  },
};
