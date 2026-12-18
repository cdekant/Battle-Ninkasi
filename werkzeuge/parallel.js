// Verteilt unabhängige Aufgaben der Werkzeuge (Läufe des Bots, Kämpfe der Arena) auf Worker-Threads (siehe
// docs/Entwicklung.md, Bot und Werkzeuge). Dieselbe Datei läuft als Hauptprogramm und als Arbeiter: das Hauptprogramm
// ruft parallelAusfuehren, der Arbeiter (istArbeiter()) ruft alsArbeiterStarten. Jede Aufgabe folgt aus ihren Daten
// (Startwert), darum ist das Ergebnis dasselbe wie nacheinander; die Reihenfolge stellt der Index her.
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { availableParallelism } from "node:os";

// Vorgabe: halb so viele Arbeiter wie logische Kerne, denn mit Hyperthreading teilen sich je zwei einen echten Kern und
// mehr Arbeiter bremsen (gemessen auf dem Entwicklungsrechner, 2 Kerne mit je 2 Threads: 1 Faden 60 s, 2 Fäden 42 s,
// 4 Fäden 50 s); eigene Wahl mit --faeden n auf der Kommandozeile des Werkzeugs
export const VORGABE_FAEDEN = Math.max(1, Math.floor(availableParallelism() / 2));

export function istArbeiter() {
  return !isMainThread && workerData?.parallelArbeiter === true;
}

// Startet bis zu anzahlFaeden Arbeiter aus der Datei dateiUrl, gibt jedem die nächste freie Aufgabe, ruft
// beiErgebnis(index, ergebnis) je erledigter Aufgabe und liefert am Ende die Abschlüsse der Arbeiter (z.B. ihre Zähler)
export function parallelAusfuehren(dateiUrl, aufgaben, { anzahlFaeden = VORGABE_FAEDEN, beiErgebnis = () => {}, argumente = [] } = {}) {
  const anzahlArbeiter = Math.max(1, Math.min(anzahlFaeden, aufgaben.length));
  let naechsteAufgabe = 0;
  const abschluesse = [];
  return new Promise((erledigt, gescheitert) => {
    let laufendeArbeiter = anzahlArbeiter;
    for (let i = 0; i < anzahlArbeiter; i++) {
      const arbeiter = new Worker(new URL(dateiUrl), { workerData: { parallelArbeiter: true }, argv: argumente });
      const weitergeben = () => {
        if (naechsteAufgabe < aufgaben.length) {
          arbeiter.postMessage({ index: naechsteAufgabe, aufgabe: aufgaben[naechsteAufgabe] });
          naechsteAufgabe++;
        } else arbeiter.postMessage({ ende: true });
      };
      arbeiter.on("message", (nachricht) => {
        if (nachricht.bereit) return weitergeben();
        if ("abschluss" in nachricht) {
          abschluesse.push(nachricht.abschluss);
          return;
        }
        beiErgebnis(nachricht.index, nachricht.ergebnis);
        weitergeben();
      });
      arbeiter.on("error", gescheitert);
      arbeiter.on("exit", (code) => {
        if (code !== 0) gescheitert(new Error(`Arbeiter endet mit Code ${code}`));
        if (--laufendeArbeiter === 0) erledigt(abschluesse);
      });
    }
  });
}

// Im Arbeiter: bearbeiten(aufgabe) je Aufgabe, abschliessen() am Ende (Rückgabe muss strukturiert klonbar sein)
export function alsArbeiterStarten(bearbeiten, abschliessen = () => null) {
  parentPort.on("message", (nachricht) => {
    if (nachricht.ende) {
      parentPort.postMessage({ abschluss: abschliessen() });
      parentPort.close();
      return;
    }
    parentPort.postMessage({ index: nachricht.index, ergebnis: bearbeiten(nachricht.aufgabe) });
  });
  parentPort.postMessage({ bereit: true });
}

// Zähler mehrerer Arbeiter zusammenzählen: Zahlen addieren, Objekte je Schlüssel, Listen ohne Doppelte vereinigen
export function zaehlerSummieren(liste) {
  const summe = (links, rechts) => {
    if (typeof rechts === "number") return (links ?? 0) + rechts;
    if (Array.isArray(rechts)) return [...new Set([...(links ?? []), ...rechts])];
    const ergebnis = { ...(links ?? {}) };
    for (const [schluessel, wert] of Object.entries(rechts)) ergebnis[schluessel] = summe(ergebnis[schluessel], wert);
    return ergebnis;
  };
  return liste.reduce((gesamt, zaehler) => summe(gesamt, zaehler), {});
}
