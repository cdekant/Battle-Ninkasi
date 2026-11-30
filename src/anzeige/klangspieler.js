// Abspieler der Klänge (siehe docs/Anzeige.md, Klang): dünne Schicht über der Web Audio API im Browser, ohne eigene
// Entscheidungen; was wann erklingt, plant anzeige/klangplan.js. Je Kanal ein Regler, darüber der Gesamtregler.
// Der AudioContext entsteht erst mit wecken() aus einer Handlung der Spielerin (Taste, Klick), wie der Browser es
// verlangt. Dateien werden je einmal geladen und dekodiert. Zeiten in Millisekunden auf der Uhr des AudioContext.

import { KANAELE } from "./klangplan.js";

const AUSBLENDEN_MS = 80;   // so lange dauert das Ausblenden eines Nachhalls
const ZU_SPAET_MS = 250;    // war die Datei bis so lange nach dem geplanten Start nicht geladen, entfällt der Klang

export class Klangspieler {
  // basis: Ordner der Dateien relativ zu index.html; beendet(stimmeId) meldet jede verklungene oder entfallene Stimme
  constructor(basis, beendet = () => {}) {
    this.basis = basis;
    this.beendet = beendet;
    this.kontext = null;
    this.gesamtregler = null;
    this.kanalregler = {};
    this.puffer = new Map();     // datei -> Promise auf AudioBuffer oder null
    this.stimmen = new Map();    // stimmeId -> { quelle, regler }
    this.abgesagt = new Set();   // Stimmen, die vor dem Laden ihrer Datei ausgeblendet wurden
    this.lautstaerken = { gesamt: 100, kanaele: {} };
  }

  wecken() {
    if (!this.kontext) {
      const AudioKontext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioKontext) return;
      this.kontext = new AudioKontext();
      this.gesamtregler = this.kontext.createGain();
      this.gesamtregler.connect(this.kontext.destination);
      for (const kanal of KANAELE) {
        this.kanalregler[kanal] = this.kontext.createGain();
        this.kanalregler[kanal].connect(this.gesamtregler);
      }
      this.lautstaerkenAnwenden();
    }
    if (this.kontext.state === "suspended") this.kontext.resume();
  }

  bereit() {
    return this.kontext?.state === "running";
  }

  jetzt() {
    return this.kontext ? this.kontext.currentTime * 1000 : 0;
  }

  // { gesamt, kanaele: { kanal: Prozent } }
  lautstaerkenSetzen(lautstaerken) {
    this.lautstaerken = lautstaerken;
    this.lautstaerkenAnwenden();
  }

  lautstaerkenAnwenden() {
    if (!this.kontext) return;
    this.gesamtregler.gain.value = this.lautstaerken.gesamt / 100;
    for (const kanal of KANAELE) this.kanalregler[kanal].gain.value = (this.lautstaerken.kanaele[kanal] ?? 100) / 100;
  }

  laden(datei) {
    if (!this.puffer.has(datei)) {
      const geladen = fetch(this.basis + datei)
        .then((antwort) => (antwort.ok ? antwort.arrayBuffer() : Promise.reject(new Error(`${datei}: ${antwort.status}`))))
        .then((daten) => this.kontext.decodeAudioData(daten))
        .catch((fehler) => {
          console.warn("Klang nicht geladen:", fehler);
          return null;
        });
      this.puffer.set(datei, geladen);
    }
    return this.puffer.get(datei);
  }

  vorladen(dateien) {
    if (this.kontext) for (const datei of dateien) this.laden(datei);
  }

  // Auftrag aus klangEinplanen
  abspielen(auftrag) {
    if (!this.kontext) return;
    for (const stimmeId of auftrag.ausblenden) this.ausblenden(stimmeId, auftrag.start);
    this.laden(auftrag.datei).then((puffer) => {
      const startSekunden = auftrag.start / 1000;
      if (!puffer || this.abgesagt.delete(auftrag.stimmeId) || this.kontext.currentTime > startSekunden + ZU_SPAET_MS / 1000) {
        this.beendet(auftrag.stimmeId);
        return;
      }
      const quelle = this.kontext.createBufferSource();
      quelle.buffer = puffer;
      const regler = this.kontext.createGain();
      regler.gain.value = auftrag.lautstaerke / 100;
      quelle.connect(regler);
      regler.connect(this.kanalregler[auftrag.kanal]);
      quelle.onended = () => {
        this.stimmen.delete(auftrag.stimmeId);
        regler.disconnect();
        this.beendet(auftrag.stimmeId);
      };
      this.stimmen.set(auftrag.stimmeId, { quelle, regler });
      quelle.start(Math.max(startSekunden, this.kontext.currentTime));
    });
  }

  // Blendet eine Stimme ab dem Zeitpunkt ab (Millisekunden) kurz aus, statt sie hart abzuschneiden
  ausblenden(stimmeId, ab) {
    const stimme = this.stimmen.get(stimmeId);
    if (!stimme) {
      this.abgesagt.add(stimmeId);
      return;
    }
    const beginn = Math.max(ab / 1000, this.kontext.currentTime);
    const ende = beginn + AUSBLENDEN_MS / 1000;
    stimme.regler.gain.setValueAtTime(stimme.regler.gain.value, beginn);
    stimme.regler.gain.linearRampToValueAtTime(0, ende);
    stimme.quelle.stop(ende);
  }

  alleStoppen() {
    for (const stimmeId of [...this.stimmen.keys()]) this.ausblenden(stimmeId, this.jetzt());
  }
}
