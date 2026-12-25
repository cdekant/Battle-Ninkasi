// Renderer: zeichnet die Karte auf ein Canvas. Liest den Zustand nur.
// Gezeichnet wird ein Tile aus grafik/ (über tilebilder.js), wenn ein Satz scharf zur Zoomstufe passt;
// sonst das Zeichen aus daten/zeichen.js; fehlt auch das, erscheint "?".
// Bildschirmfelder (bildX, bildY) zählen ab der linken oberen Ecke des Ausschnitts.

const SCHRIFT = '"DejaVu Sans Mono", "Cascadia Mono", Consolas, monospace';
const DECKKRAFT_ERINNERT = 0.35; // bekannte, aber gerade nicht sichtbare Felder (aus der Erinnerung, systeme/erinnerung.js)

import { istBekannt } from "../systeme/fallen.js";
import { erinnerteDingeAuf } from "../systeme/erinnerung.js";
import { schichtenVon, feldVonIndex } from "../welt/schichten.js";
import { aussehenVon, gesteuerteEntitaet } from "../kern/zustand.js";
import { lichtWirkt, lichtAufFeld, stufeVonHelligkeit } from "../systeme/licht.js";
import { wesenMitWahrnehmungsart } from "../systeme/sinne.js";
import { kontrolleUeber } from "../systeme/untersuchen.js";
import { poseBildnummer, schichtTiles } from "./posen.js";
import { ausgeruestete } from "../systeme/ausruestung.js";
import { variantenTile } from "./varianten.js";

// Zeichen für ein Wesen, das Ninkasi nur spürt; ein eigenes Tile kommt mit der Darstellung (docs/Systemausbau.md, Punkt 13)
const GESPUERT = { zeichen: "?", farbe: "#c9a0dc" };
// Zeichen für einen Gegenstand, den Ninkasi nur spürt (systeme/schatzgespuer.js), ohne seine Art
const GESPUERTER_GEGENSTAND = { zeichen: "*", farbe: "#e0c068" };
// Zeichen für Magie, die Ninkasi spürt (systeme/magiegespuer.js), an einem Wesen oder einem Gegenstand
const GESPUERTE_MAGIE = { zeichen: "¤", farbe: "#4fd1c5" };
// Zeichen für den Geist eines Wesens, den Ninkasi telepathisch spürt (systeme/telepathie.js)
const GESPUERTER_GEIST = { zeichen: "?", farbe: "#ff7ad9" };

// Zeichen an Wesen unter Ninkasis Kontrolle, oben rechts im Feld: die Restdauer in Runden, die Farbe nach der Beziehung
// (Beherrschte kämpfen für sie, Verliebte greifen sie nicht an, Zerstrittene bleiben Feinde)
const KONTROLLFARBEN = { verbuendet: "#5aa9e6", neutral: "#e68ab8", feind: "#e0903c" };

// Deckkraft der Feldschichten: Oberfläche und Feuer fest, Gas mit der Menge zunehmend bis höchstens GAS_DECKKRAFT
const OBERFLAECHE_DECKKRAFT = 0.4, FEUER_DECKKRAFT = 0.6, GAS_DECKKRAFT = 0.6, GAS_VOLL = 100;
// Lichtkarte (systeme/licht.js): Helligkeit der untersten Stufe, die oberste lässt das Bild unverändert; dazwischen
// gleichmäßig nach der Nummer der Stufe, so sieht man genau die Stufen, die auch für die Regeln gelten.
// FARBANTEIL: wie stark die Farbe der Quellen tönt (0 gar nicht, 1 voll)
const LICHT_UNTERSTE = 0.3, FARBANTEIL = 0.5;

const farbeAlsZahlen = (farbe) => [1, 3, 5].map((stelle) => parseInt(farbe.slice(stelle, stelle + 2), 16));

export class Renderer {
  // zeichensatz: daten/zeichen.js; tilebilder: aus tilebilderErstellen oder null (nur Zeichen);
  // posen, schichten und varianten: grafik/posen.js, grafik/schichten.js und grafik/varianten.js
  constructor(canvas, zeichensatz, tilebilder = null, { posen = {}, schichten = {}, varianten = {} } = {}) {
    this.canvas = canvas;
    this.pinsel = canvas.getContext("2d");
    this.zeichensatz = zeichensatz;
    this.tilebilder = tilebilder;
    this.posen = posen;
    this.schichten = schichten;
    this.varianten = varianten;
  }

  tilebild(name, zoom) {
    return this.tilebilder ? this.tilebilder.bild(name, zoom) : null;
  }

  // Passt das Canvas an seinen Container an und gibt die Ansicht in Feldern zurück
  ansicht(zoom) {
    const rahmen = this.canvas.parentElement.getBoundingClientRect();
    const pixelVerhaeltnis = window.devicePixelRatio || 1;
    const breite = Math.floor(rahmen.width), hoehe = Math.floor(rahmen.height);
    if (this.canvas.width !== breite * pixelVerhaeltnis || this.canvas.height !== hoehe * pixelVerhaeltnis) {
      this.canvas.width = breite * pixelVerhaeltnis;
      this.canvas.height = hoehe * pixelVerhaeltnis;
      this.canvas.style.width = `${breite}px`;
      this.canvas.style.height = `${hoehe}px`;
    }
    this.pinsel.setTransform(pixelVerhaeltnis, 0, 0, pixelVerhaeltnis, 0, 0);
    this.groesseInPixeln = { breite, hoehe };
    return { breite: Math.floor(breite / zoom), hoehe: Math.floor(hoehe / zoom) };
  }

  // Zeichnet ein Feld als Tile, wenn eines passt, sonst als Zeichen mit Hintergrund
  feldZeichnen(bildX, bildY, zoom, name, zeichenEintrag, deckkraft) {
    const pinsel = this.pinsel;
    const pixelX = bildX * zoom, pixelY = bildY * zoom;
    pinsel.globalAlpha = deckkraft;
    const bild = this.tilebild(name, zoom);
    if (bild) {
      pinsel.drawImage(bild, pixelX, pixelY, zoom, zoom);
    } else {
      if (zeichenEintrag && zeichenEintrag.hintergrund) {
        pinsel.fillStyle = zeichenEintrag.hintergrund;
        pinsel.fillRect(pixelX, pixelY, zoom, zoom);
      }
      pinsel.fillStyle = zeichenEintrag?.farbe ?? "#ff00ff";
      pinsel.fillText(zeichenEintrag?.zeichen ?? "?", pixelX + zoom / 2, pixelY + zoom / 2 + 1);
    }
    pinsel.globalAlpha = 1;
  }

  // markierungen (reine Anzeige): { zeiger: {x, y} | null, weg: [{x, y}], gefahr: [{x, y}] angekündigte Zielfelder,
  //   ziel: null | { cursor: {x, y}, ok, bahn: [{x, y}], felder: [{x, y}], betroffene: [{x, y}], streuung?: [{x, y}],
  //     weiterflug?: [{x, y}] } Zielmodus,
  //   geschoss: {x, y} | null Feld der laufenden Geschossanimation }
  zeichnen(spiel, kamera, ansicht, zoom, markierungen = {}) {
    const pinsel = this.pinsel;
    const zustand = spiel.zustand;
    const ebene = zustand.ebene;
    const zeichensatz = this.zeichensatz;
    const gelaendeNameNachKennung = {};
    for (const [name, gelaende] of Object.entries(spiel.daten.gelaende)) gelaendeNameNachKennung[gelaende.kennung] = name;

    pinsel.imageSmoothingEnabled = false; // Pixelart scharf; nach jeder Größenänderung des Canvas neu setzen
    pinsel.fillStyle = "#000";
    pinsel.fillRect(0, 0, this.groesseInPixeln.breite, this.groesseInPixeln.hoehe);
    pinsel.font = `${Math.max(8, Math.floor(zoom * 0.9))}px ${SCHRIFT}`;
    pinsel.textAlign = "center";
    pinsel.textBaseline = "middle";

    const sichtbareFelder = new Set(zustand.sichtbareFelder);
    for (let bildY = 0; bildY < ansicht.hoehe; bildY++) {
      const y = kamera.y + bildY;
      if (y < 0 || y >= ebene.hoehe) continue;
      for (let bildX = 0; bildX < ansicht.breite; bildX++) {
        const x = kamera.x + bildX;
        if (x < 0 || x >= ebene.breite) continue;
        const feldIndex = y * ebene.breite + x;
        const erinnert = ebene.erinnerung?.[feldIndex] ?? null;
        if (erinnert === null) continue;
        // in Sicht das echte Gelände, sonst das erinnerte
        const sichtbar = sichtbareFelder.has(feldIndex);
        const gelaendeName = gelaendeNameNachKennung[sichtbar ? ebene.felder[y][x] : erinnert];
        // die Variante des Felds, fest nach Tiefe und Lage; fehlt sie im passenden Satz, das Tile des Geländes
        const variante = variantenTile(this.varianten, gelaendeName, zustand.tiefe, x, y);
        const tileName = this.tilebild(variante, zoom) ? variante : gelaendeName;
        this.feldZeichnen(bildX, bildY, zoom, tileName, zeichensatz.gelaende[gelaendeName], sichtbar ? 1 : DECKKRAFT_ERINNERT);
        if (!sichtbar) this.erinnerteDingeZeichnen(ebene, feldIndex, bildX, bildY, zoom);
      }
    }

    // Oberfläche und Feuer liegen unter allem, was auf dem Feld steht
    this.schichtZeichnen(spiel, kamera, ansicht, zoom, sichtbareFelder, "oberflaeche");
    this.schichtZeichnen(spiel, kamera, ansicht, zoom, sichtbareFelder, "feuer");

    // Fallen unter Gegenständen unter Wesen; nur, was gerade sichtbar ist, verborgene Fallen erst, wenn entdeckt
    const sichtbareEntitaeten = Object.values(zustand.entitaeten).filter((entitaet) =>
      entitaet.position && sichtbareFelder.has(entitaet.position.y * ebene.breite + entitaet.position.x)
      && (!entitaet.falle || istBekannt(entitaet))
    );
    const istWesen = (entitaet) => entitaet.fraktion !== undefined;
    const ebeneVon = (entitaet) => (entitaet.falle ? 0 : istWesen(entitaet) ? 2 : 1);
    const zeichenreihenfolge = [0, 1, 2].flatMap((stufe) => sichtbareEntitaeten.filter((entitaet) => ebeneVon(entitaet) === stufe));
    for (const entitaet of zeichenreihenfolge) {
      const bildX = entitaet.position.x - kamera.x, bildY = entitaet.position.y - kamera.y;
      if (bildX < 0 || bildY < 0 || bildX >= ansicht.breite || bildY >= ansicht.hoehe) continue;
      const aussehen = aussehenVon(entitaet);
      const zeichenEintrag = entitaet.falle ? zeichensatz.fallen?.[aussehen] : istWesen(entitaet) ? zeichensatz.wesen[aussehen] : zeichensatz.gegenstaende[aussehen];
      // Tiles sind durchsichtig und liegen auf dem schon gezeichneten Boden; ein Zeichen braucht den Hintergrund
      // des Bodens nur, wenn der Boden selbst als Zeichen gezeichnet wurde
      const bodenName = gelaendeNameNachKennung[ebene.felder[entitaet.position.y][entitaet.position.x]];
      const bodenAlsZeichen = !this.tilebild(bodenName, zoom);
      const hintergrund = bodenAlsZeichen ? zeichensatz.gelaende[bodenName]?.hintergrund : undefined;
      if (istWesen(entitaet)) this.wesenZeichnen(spiel, entitaet, aussehen, bildX, bildY, zoom, { ...zeichenEintrag, hintergrund });
      else this.feldZeichnen(bildX, bildY, zoom, aussehen, { ...zeichenEintrag, hintergrund }, 1);
    }

    // Gas schwebt über allem, das Licht liegt über dem Bild
    this.schichtZeichnen(spiel, kamera, ansicht, zoom, sichtbareFelder, "gas");
    if (lichtWirkt(spiel)) this.lichtZeichnen(spiel, kamera, ansicht, zoom, sichtbareFelder);
    this.gespuertesZeichnen(spiel, kamera, ansicht, zoom);
    this.kontrolleZeichnen(spiel, kamera, ansicht, zoom, sichtbareEntitaeten.filter(istWesen));
    this.markierungenZeichnen(kamera, ansicht, zoom, markierungen);
  }

  // Ein Wesen im Bild seiner Pose (fehlt es im passenden Satz, unter dem Aussehen, dann als Bild 1), darüber die
  // Schichten seiner angelegten Rüstung; als Zeichen gezeichnet bleibt es ohne Schichten
  wesenZeichnen(spiel, wesen, aussehen, bildX, bildY, zoom, zeichenEintrag) {
    const nummer = poseBildnummer(this.posen[aussehen], wesen);
    const poseTile = nummer !== null ? this.posen[aussehen].bilder[nummer] : null;
    const mitPose = Boolean(poseTile && this.tilebild(poseTile, zoom));
    this.feldZeichnen(bildX, bildY, zoom, mitPose ? poseTile : aussehen, zeichenEintrag, 1);
    if (!mitPose && !this.tilebild(aussehen, zoom)) return;
    const stuecke = ausgeruestete(spiel, wesen).map((stueck) => ({ aussehen: aussehenVon(stueck), platz: stueck.ausruestung.platz }));
    for (const schicht of schichtTiles(this.schichten, aussehen, mitPose ? nummer : 1, stuecke)) {
      const bild = this.tilebild(schicht, zoom);
      if (bild) this.pinsel.drawImage(bild, bildX * zoom, bildY * zoom, zoom, zoom);
    }
  }

  // Restdauer der Kontrolle an sichtbaren Wesen, über dem Licht, damit sie auch im Finstern zu lesen ist
  kontrolleZeichnen(spiel, kamera, ansicht, zoom, wesenInSicht) {
    const pinsel = this.pinsel;
    const hoehe = Math.max(8, Math.floor(zoom * 0.4));
    for (const wesen of wesenInSicht) {
      const kontrolle = kontrolleUeber(spiel, wesen);
      const bildX = wesen.position.x - kamera.x, bildY = wesen.position.y - kamera.y;
      if (!kontrolle || bildX < 0 || bildY < 0 || bildX >= ansicht.breite || bildY >= ansicht.hoehe) continue;
      const text = String(kontrolle.runden);
      const breite = Math.ceil(hoehe * 0.6 * text.length) + 2;
      const rechts = (bildX + 1) * zoom, oben = bildY * zoom;
      pinsel.save();
      pinsel.fillStyle = KONTROLLFARBEN[kontrolle.beziehung];
      pinsel.fillRect(rechts - breite, oben, breite, hoehe);
      pinsel.font = `bold ${hoehe}px ${SCHRIFT}`;
      pinsel.fillStyle = "#101014";
      pinsel.fillText(text, rechts - breite / 2, oben + hoehe / 2 + 1);
      pinsel.restore();
    }
  }

  // Wesen, die Ninkasi nur spürt (systeme/sinne.js), und Gegenstände, die sie gespürt erinnert (systeme/schatzgespuer.js),
  // auch auf unbekannten Feldern: je ein neutrales Zeichen ohne Art, über dem Licht, damit es auch im Finstern zu sehen
  // ist; ein Wesen deckt den Gegenstand darunter, Magie (systeme/magiegespuer.js) an einem Wesen oder Gegenstand deckt beide
  gespuertesZeichnen(spiel, kamera, ansicht, zoom) {
    const gesteuerte = gesteuerteEntitaet(spiel.zustand);
    if (!gesteuerte?.position) return;
    const ebene = spiel.zustand.ebene;
    const zeichnenAuf = (x, y, name, eintrag) => {
      const bildX = x - kamera.x, bildY = y - kamera.y;
      if (bildX < 0 || bildY < 0 || bildX >= ansicht.breite || bildY >= ansicht.hoehe) return;
      this.feldZeichnen(bildX, bildY, zoom, name, eintrag, 1);
    };
    const dingeMit = (feld) => Object.entries(ebene.erinnerteDinge ?? {})
      .filter(([, dinge]) => dinge[feld])
      .map(([indexText]) => feldVonIndex(ebene, Number(indexText)));
    for (const { x, y } of dingeMit("gespuerteGegenstaende")) zeichnenAuf(x, y, "gespuerter_gegenstand", GESPUERTER_GEGENSTAND);
    for (const wesen of wesenMitWahrnehmungsart(spiel, gesteuerte, "gespuert")) zeichnenAuf(wesen.position.x, wesen.position.y, "gespuert", GESPUERT);
    for (const { x, y } of dingeMit("gespuerteMagie")) zeichnenAuf(x, y, "gespuerte_magie", GESPUERTE_MAGIE);
    // mit dem Gespür für Magie gespürt oder mit der Hellsicht geortet (systeme/hellsicht.js)
    for (const art of ["magisch", "geortet"]) {
      for (const wesen of wesenMitWahrnehmungsart(spiel, gesteuerte, art)) zeichnenAuf(wesen.position.x, wesen.position.y, "gespuerte_magie", GESPUERTE_MAGIE);
    }
    for (const wesen of wesenMitWahrnehmungsart(spiel, gesteuerte, "telepathisch")) zeichnenAuf(wesen.position.x, wesen.position.y, "gespuerter_geist", GESPUERTER_GEIST);
  }

  // Farbe eines Felds in der Lichtkarte: Grau nach der Stufe, getönt nach den Farben der Quellen (gewichtet nach Beitrag)
  lichtfarbe(spiel, x, y) {
    const { helligkeit, grund, beitraege } = lichtAufFeld(spiel, x, y);
    const stufen = spiel.daten.regeln.licht.stufen;
    const nummer = stufen.indexOf(stufeVonHelligkeit(spiel, helligkeit));
    const hell = LICHT_UNTERSTE + ((1 - LICHT_UNTERSTE) * nummer) / Math.max(1, stufen.length - 1);
    let gewicht = grund;
    const summe = [255 * grund, 255 * grund, 255 * grund];
    for (const { licht, beitrag } of beitraege) {
      const farbe = licht.farbe ? farbeAlsZahlen(licht.farbe) : [255, 255, 255];
      for (let kanal = 0; kanal < 3; kanal++) summe[kanal] += farbe[kanal] * beitrag;
      gewicht += beitrag;
    }
    return summe.map((kanalSumme) => {
      const getoent = gewicht > 0 ? kanalSumme / gewicht : 255;
      return Math.round((255 * (1 - FARBANTEIL) + getoent * FARBANTEIL) * hell);
    });
  }

  // Lichtkarte: ein Pixel je sichtbarem Feld (mit einem Rand von einem Feld), geglättet auf Kartengröße skaliert und
  // multipliziert; Weiß lässt das Bild, wie es ist (auch die erinnerten Felder, die schon gedämpft sind)
  lichtZeichnen(spiel, kamera, ansicht, zoom, sichtbareFelder) {
    const ebene = spiel.zustand.ebene;
    const breite = ansicht.breite + 2, hoehe = ansicht.hoehe + 2;
    this.lichtCanvas ??= document.createElement("canvas");
    const karte = this.lichtCanvas;
    if (karte.width !== breite || karte.height !== hoehe) { karte.width = breite; karte.height = hoehe; }
    const lichtPinsel = karte.getContext("2d");
    const bild = lichtPinsel.createImageData(breite, hoehe);
    bild.data.fill(255);
    for (let bildY = -1; bildY <= ansicht.hoehe; bildY++) {
      const y = kamera.y + bildY;
      if (y < 0 || y >= ebene.hoehe) continue;
      for (let bildX = -1; bildX <= ansicht.breite; bildX++) {
        const x = kamera.x + bildX;
        if (x < 0 || x >= ebene.breite || !sichtbareFelder.has(y * ebene.breite + x)) continue;
        const [rot, gruen, blau] = this.lichtfarbe(spiel, x, y);
        const stelle = ((bildY + 1) * breite + (bildX + 1)) * 4;
        bild.data[stelle] = rot; bild.data[stelle + 1] = gruen; bild.data[stelle + 2] = blau;
      }
    }
    lichtPinsel.putImageData(bild, 0, 0);
    const pinsel = this.pinsel;
    pinsel.save();
    pinsel.globalCompositeOperation = "multiply";
    pinsel.imageSmoothingEnabled = true;
    pinsel.drawImage(karte, -zoom, -zoom, breite * zoom, hoehe * zoom);
    pinsel.restore();
  }

  // Was Ninkasi auf einem Feld außer Sicht erinnert, gedämpft: Oberfläche, bekannte Fallen, Gegenstände
  erinnerteDingeZeichnen(ebene, feldIndex, bildX, bildY, zoom) {
    const { oberflaeche, fallen, gegenstaende } = erinnerteDingeAuf(ebene, feldIndex);
    const darstellung = oberflaeche && this.zeichensatz.schichten?.[oberflaeche];
    if (darstellung) {
      this.pinsel.globalAlpha = OBERFLAECHE_DECKKRAFT * DECKKRAFT_ERINNERT;
      this.pinsel.fillStyle = darstellung.farbe;
      this.pinsel.fillRect(bildX * zoom, bildY * zoom, zoom, zoom);
      this.pinsel.globalAlpha = 1;
    }
    for (const falle of fallen) this.feldZeichnen(bildX, bildY, zoom, falle.typ, this.zeichensatz.fallen?.[falle.typ], DECKKRAFT_ERINNERT);
    for (const gegenstand of gegenstaende) this.feldZeichnen(bildX, bildY, zoom, gegenstand.typ, this.zeichensatz.gegenstaende[gegenstand.typ], DECKKRAFT_ERINNERT);
  }

  // Eine Feldschicht als farbige Überlagerung auf sichtbaren Feldern (Farben in zeichen.schichten, Feuer mit Zeichen)
  schichtZeichnen(spiel, kamera, ansicht, zoom, sichtbareFelder, schicht) {
    const pinsel = this.pinsel;
    const ebene = spiel.zustand.ebene;
    const farben = this.zeichensatz.schichten || {};
    for (const [indexText, eintrag] of Object.entries(schichtenVon(ebene)[schicht])) {
      const index = Number(indexText);
      if (!sichtbareFelder.has(index)) continue;
      const { x, y } = feldVonIndex(ebene, index);
      const bildX = x - kamera.x, bildY = y - kamera.y;
      if (bildX < 0 || bildY < 0 || bildX >= ansicht.breite || bildY >= ansicht.hoehe) continue;
      const darstellung = farben[schicht === "feuer" ? "feuer" : eintrag.art];
      if (!darstellung) continue;
      const deckkraft = schicht === "gas" ? Math.min(GAS_DECKKRAFT, (GAS_DECKKRAFT * eintrag.menge) / GAS_VOLL)
        : schicht === "feuer" ? FEUER_DECKKRAFT : OBERFLAECHE_DECKKRAFT;
      pinsel.globalAlpha = deckkraft;
      pinsel.fillStyle = darstellung.farbe;
      pinsel.fillRect(bildX * zoom, bildY * zoom, zoom, zoom);
      if (darstellung.zeichen) {
        pinsel.globalAlpha = 1;
        pinsel.fillText(darstellung.zeichen, bildX * zoom + zoom / 2, bildY * zoom + zoom / 2 + 1);
      }
    }
    pinsel.globalAlpha = 1;
  }

  // Rahmen um ein Feld, innen an der Feldgrenze
  feldRahmen(kamera, zoom, feld, farbe) {
    const pinsel = this.pinsel;
    pinsel.strokeStyle = farbe;
    pinsel.lineWidth = Math.max(1, Math.floor(zoom / 16));
    const halbeLinienbreite = pinsel.lineWidth / 2;
    pinsel.strokeRect(
      (feld.x - kamera.x) * zoom + halbeLinienbreite, (feld.y - kamera.y) * zoom + halbeLinienbreite,
      zoom - 2 * halbeLinienbreite, zoom - 2 * halbeLinienbreite
    );
  }

  // hervorgehoben: Feld eines Wesens, über dem in der Seitenleiste der Zeiger steht (Rahmen in Biergold)
  markierungenZeichnen(kamera, ansicht, zoom, { zeiger = null, weg = [], gefahr = [], ziel = null, geschoss = null, hervorgehoben = null }) {
    const pinsel = this.pinsel;
    const imAusschnitt = (feld) =>
      feld.x - kamera.x >= 0 && feld.y - kamera.y >= 0 && feld.x - kamera.x < ansicht.breite && feld.y - kamera.y < ansicht.hoehe;
    const flaeche = (felder, farbe) => {
      pinsel.fillStyle = farbe;
      for (const feld of felder) {
        if (imAusschnitt(feld)) pinsel.fillRect((feld.x - kamera.x) * zoom, (feld.y - kamera.y) * zoom, zoom, zoom);
      }
    };
    pinsel.fillStyle = "rgba(200, 60, 40, 0.35)";
    for (const feld of gefahr) {
      if (imAusschnitt(feld)) pinsel.fillRect((feld.x - kamera.x) * zoom, (feld.y - kamera.y) * zoom, zoom, zoom);
    }
    pinsel.fillStyle = "rgba(224, 168, 58, 0.25)";
    for (const feld of weg) {
      if (imAusschnitt(feld)) pinsel.fillRect((feld.x - kamera.x) * zoom, (feld.y - kamera.y) * zoom, zoom, zoom);
    }
    // Zielmodus: Bahn, Fläche, Betroffene, Cursor grün (ginge) oder rot (Grund dagegen); er ersetzt den Zeiger
    if (ziel) {
      // wohin ein zerspringender Wurf streuen kann, darunter die Bahn
      flaeche(ziel.streuung || [], "rgba(229, 83, 61, 0.14)");
      flaeche(ziel.bahn, "rgba(242, 230, 200, 0.18)");
      // wohin ein Fehlschuss hinter dem ersten Wesen weiterfliegt, blasser als die Bahn
      flaeche(ziel.weiterflug || [], "rgba(242, 230, 200, 0.08)");
      flaeche(ziel.felder, "rgba(120, 170, 255, 0.30)");
      for (const feld of ziel.betroffene) if (imAusschnitt(feld)) this.feldRahmen(kamera, zoom, feld, "#f2c14e");
      if (imAusschnitt(ziel.cursor)) this.feldRahmen(kamera, zoom, ziel.cursor, ziel.ok ? "#7fd36b" : "#d9553b");
    } else if (zeiger && imAusschnitt(zeiger)) {
      this.feldRahmen(kamera, zoom, zeiger, "#c87533");
    }
    if (hervorgehoben && imAusschnitt(hervorgehoben)) {
      this.feldRahmen(kamera, zoom, hervorgehoben, "#f2c14e");
    }
    // Geschoss als kleines helles Quadrat in der Feldmitte
    if (geschoss && imAusschnitt(geschoss)) {
      const kante = Math.max(2, Math.floor(zoom / 3));
      pinsel.fillStyle = "#f2e6c8";
      pinsel.fillRect((geschoss.x - kamera.x) * zoom + (zoom - kante) / 2, (geschoss.y - kamera.y) * zoom + (zoom - kante) / 2, kante, kante);
    }
  }
}
