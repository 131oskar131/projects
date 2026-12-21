// Fortschritt: liegt im Browser (localStorage) und zusätzlich in Website/fortschritt.json.
// Beim Laden gewinnt der neuere Stand. So übersteht er Browser- und Server-Neustarts.

const SCHLUESSEL = 'kivn.fortschritt.v1';

export const XP = { lektion: 100, boss: 300, kurz: 40, schritt: 5 };

export const RAENGE = [
  'Ruhendes Neuron', 'Erster Funke', 'Matrix-Lehrling', 'Ableitungs-Detektiv', 'Datenschürfer',
  'Neuronen-Schmied', 'Backprop-Bändiger', 'Ziffernleser', 'Tokenschmied', 'Attention-Architekt',
  'GPT-Baumeister', 'Archivar', 'KI von Null'
];

function leer() {
  return { version: 1, geaendert: 0, letzte: null, lektionen: {}, einstellungen: {} };
}

function gueltig(d) {
  return d && typeof d === 'object' && d.version === 1 && typeof d.lektionen === 'object';
}

export class Fortschritt extends EventTarget {
  constructor() {
    super();
    this.daten = leer();
    this.serverOk = false;
    this._timer = null;
    window.addEventListener('pagehide', () => this.sendeServer(true));
  }

  async laden() {
    let lokal = null, server = null;
    try { lokal = JSON.parse(localStorage.getItem(SCHLUESSEL) || 'null'); } catch (e) { lokal = null; }
    try {
      const r = await fetch('/api/fortschritt', { cache: 'no-store' });
      if (r.ok) { server = await r.json(); this.serverOk = true; }
    } catch (e) { this.serverOk = false; }
    const a = gueltig(lokal) ? lokal : null;
    const b = gueltig(server) ? server : null;
    if (a && b) this.daten = a.geaendert >= b.geaendert ? a : b;
    else this.daten = a || b || leer();
    this.daten.einstellungen = this.daten.einstellungen || {};
    this._lokal();
    if (this.serverOk && (!b || (a && a.geaendert > b.geaendert))) this._plane();
  }

  lektion(id) {
    const l = this.daten.lektionen;
    if (!l[id]) l[id] = { eingaben: {}, schritte: [], hinweis: 0 };
    l[id].eingaben = l[id].eingaben || {};
    l[id].schritte = l[id].schritte || [];
    return l[id];
  }

  status(id) { return this.daten.lektionen[id] || null; }

  aendere(fn, still = false) {
    fn(this.daten);
    this.daten.geaendert = Date.now();
    this._lokal();
    this._plane();
    if (!still) this.dispatchEvent(new Event('aenderung'));
  }

  ersetze(daten) {
    if (!gueltig(daten)) throw new Error('Das ist keine Fortschritts-Datei dieses Kurses.');
    this.daten = daten;
    this.aendere(() => {});
  }

  zuruecksetzen() {
    this.daten = leer();
    this.aendere(() => {});
  }

  _lokal() {
    try { localStorage.setItem(SCHLUESSEL, JSON.stringify(this.daten)); } catch (e) { /* privat-Modus */ }
  }

  _plane() {
    clearTimeout(this._timer);
    this._timer = setTimeout(() => this.sendeServer(), 400);
  }

  async sendeServer(beimVerlassen = false) {
    clearTimeout(this._timer);
    try {
      await fetch('/api/fortschritt', {
        method: 'PUT', keepalive: beimVerlassen,
        headers: { 'Content-Type': 'application/json', 'X-KI-Kurs': '1' },
        body: JSON.stringify(this.daten)
      });
      this.serverOk = true;
    } catch (e) { this.serverOk = false; }
  }
}

// XP und Rang aus dem Stand berechnen (nichts wird doppelt gezählt)
export function bilanz(daten, lektionen) {
  let xp = 0, fertig = 0, bosse = 0;
  for (const l of lektionen) {
    const s = daten.lektionen[l.id];
    if (!s) continue;
    xp += (s.schritte ? s.schritte.length : 0) * XP.schritt;
    if (s.fertig) { xp += l.art === 'boss' ? XP.boss : XP.lektion; fertig++; if (l.art === 'boss') bosse++; }
    else if (s.kurz) xp += XP.kurz;
  }
  return { xp, fertig, bosse, rang: RAENGE[Math.min(bosse, RAENGE.length - 1)] };
}
