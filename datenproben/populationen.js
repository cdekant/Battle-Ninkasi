// Populationstabellen (Aufbau siehe src/welt/population.js): { typ, gewicht, tiefe: [von, bis], rudel?, affixe? }.
// Je Wurf gewichtet unter den Einträgen der Tiefe, gelegentlich aus einer tieferen (regeln.population). Vorläufig, bis
// es mehr Gegner gibt: Essigbakterien in Rudeln, Fernkämpfer werden nach unten häufiger (Gewicht 2, 6, 8).
export default {
  keller: [
    { typ: "essigbakterium", gewicht: 11, tiefe: [1, 3], rudel: [2, 5] },
    // wilde Hefe (src/systeme/kulturen.js), tiefer auch mutierte Formen mit Merkmalen
    { typ: "wilde_hefe", gewicht: 4, tiefe: [1, 3], rudel: [1, 2] },
    { typ: "wilde_hefe", gewicht: 3, tiefe: [2, 3], affixe: [{ zustand: "uebervergaerend", chance: 50 }, { zustand: "sauer", chance: 50 }] },
    // Schaummonster immer allein, so häufig wie ein Rudel Essigbakterien
    { typ: "schaummonster", gewicht: 11, tiefe: [1, 3] },
    { typ: "fernkaempfer_test", gewicht: 2, tiefe: [1, 1] },
    { typ: "fernkaempfer_test", gewicht: 6, tiefe: [2, 2] },
    { typ: "fernkaempfer_test", gewicht: 8, tiefe: [3, 3] },
    // Schwanz- und Schleimmonster (Stärke 3) immer allein, nach unten häufiger
    { typ: "schwanzmonster", gewicht: 2, tiefe: [1, 1] },
    { typ: "schwanzmonster", gewicht: 4, tiefe: [2, 2] },
    { typ: "schwanzmonster", gewicht: 6, tiefe: [3, 3] },
    { typ: "schleimmonster", gewicht: 2, tiefe: [1, 1] },
    { typ: "schleimmonster", gewicht: 4, tiefe: [2, 2] },
    { typ: "schleimmonster", gewicht: 6, tiefe: [3, 3] },
    // Bannweberin (Set Bann): macht Ninkasi jähzornig, selten und erst in Tiefe 3
    { typ: "bannweberin", gewicht: 3, tiefe: [3, 3] },
  ],
};
