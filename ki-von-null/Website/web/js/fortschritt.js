// Fortschritt: liegt im Browser (localStorage) und zusätzlich in Website/fortschritt.json.
// Jede Lektion trägt einen eigenen Zeitstempel t. Beim Zusammenführen gewinnt pro Lektion
// der neuere Stand. So gehen auch mit zwei offenen Tabs oder zwei Browsern keine Eingaben verloren.
// „basis“ ist der Zeitpunkt des letzten Zurücksetzens oder Imports: Älteres fällt dann weg.

const SCHLUESSEL = 'kivn.fortschritt.v1';

export const XP = { lektion: 100, boss: 300, kurz: 40, geliehen: 40, schritt: 5 };

export const RAENGE = [
  'Ruhendes Neuron', 'Erster Funke', 'Matrix-Lehrling', 'Ableitungs-Detektiv', 'Datenschürfer',
  'Neuronen-Schmied', 'Backprop-Bändiger', 'Ziffernleser', 'Tokenschmied', 'Attention-Architekt',
  'GPT-Baumeister', 'KI von Null', 'KI-Wächter'
];

function leer() {
  return { version: 1, geaendert: 0, basis: 0, letzte: null, lektionen: {}, einstellungen: {} };
}

function gueltig(d) {
  return !!d && typeof d === 'object' && d.version === 1 && !!d.lektionen && typeof d.lektionen === 'object';
}

// Einzelne Felder (Eingaben, Vorhersagen) tragen eigene Zeitstempel in eingabenT/vorhersagenT.
// Hat der unterlegene Stand ein Feld neuer geändert, übernimmt der Gewinner genau dieses Feld.
// So gehen Eingaben aus zwei Tabs, die fast gleichzeitig tippen, nicht verloren.
export function mischeFelder(w, v) {
  if (!w || !v || w === v) return;
  for (const feld of ['eingaben', 'vorhersagen']) {
    const tv = v[feld + 'T'] || {};
    for (const [k, zeit] of Object.entries(tv)) {
      const tw = w[feld + 'T'] || {};
      if ((+zeit || 0) > (+tw[k] || 0)) {
        w[feld] = w[feld] || {};
        const wert = (v[feld] || {})[k];
        if (wert === undefined) delete w[feld][k]; else w[feld][k] = wert;
        w[feld + 'T'] = w[feld + 'T'] || {};
        w[feld + 'T'][k] = zeit;
      }
    }
  }
}

// Zwei Stände zusammenführen. Gewinner-Objekte werden nicht kopiert, damit Verweise gültig bleiben.
export function zusammenfuehren(a, b) {
  if (!gueltig(a)) return gueltig(b) ? b : leer();
  if (!gueltig(b)) return a;
  const basis = Math.max(a.basis || 0, b.basis || 0);
  const erg = {
    version: 1,
    geaendert: Math.max(a.geaendert || 0, b.geaendert || 0),
    basis,
    letzte: null,
    lektionen: {},
    einstellungen: (b.geaendert || 0) > (a.geaendert || 0) ? (b.einstellungen || {}) : (a.einstellungen || {})
  };
  const ids = new Set([...Object.keys(a.lektionen), ...Object.keys(b.lektionen)]);
  for (const id of ids) {
    const x = a.lektionen[id], y = b.lektionen[id];
    const tx = x ? (x.t || 0) : -1, ty = y ? (y.t || 0) : -1;
    const w = tx >= ty ? x : y;
    if (w && (w.t || 0) >= basis) {
      const v = w === x ? y : x;
      if (v && (v.t || 0) >= basis) mischeFelder(w, v);
      erg.lektionen[id] = w;
    }
  }
  const la = a.letzte, lb = b.letzte;
  const l = !la ? lb : !lb ? la : ((lb.zeit || 0) > (la.zeit || 0) ? lb : la);
  erg.letzte = l && (l.zeit || 0) >= basis ? l : null;
  return erg;
}

export class Fortschritt extends EventTarget {
  constructor() {
    super();
    this.daten = leer();
    this.serverOk = false;
    this._timer = null;
    this._stand = {};      // letzter bekannter Inhalt jeder Lektion als JSON
    this._version = 0;     // zählt Änderungen
    this._gesendet = 0;    // letzte Version, die der Server bestätigt hat
    window.addEventListener('pagehide', () => { if (this._version > this._gesendet) this.sendeServer(true); });
    window.addEventListener('storage', e => {
      if (e.key !== SCHLUESSEL || !e.newValue) return;
      let fremd = null;
      try { fremd = JSON.parse(e.newValue); } catch (err) { return; }
      this._uebernimm(fremd);
    });
  }

  async laden() {
    let lokal = null, server = null;
    try { lokal = JSON.parse(localStorage.getItem(SCHLUESSEL) || 'null'); } catch (e) { lokal = null; }
    try {
      const r = await fetch('/api/fortschritt', { cache: 'no-store' });
      if (r.ok) { server = await r.json(); this.serverOk = true; }
    } catch (e) { this.serverOk = false; }
    this.daten = zusammenfuehren(gueltig(lokal) ? lokal : null, gueltig(server) ? server : null);
    this.daten.einstellungen = this.daten.einstellungen || {};
    this._merke();
    this._schreibeLokal();
    if (this.serverOk && JSON.stringify(this.daten) !== JSON.stringify(server)) { this._version++; this._plane(); }
  }

  lektion(id) {
    const l = this.daten.lektionen;
    if (!l[id]) l[id] = { eingaben: {}, schritte: [], hinweis: 0, t: 0 };
    l[id].eingaben = l[id].eingaben || {};
    l[id].schritte = l[id].schritte || [];
    return l[id];
  }

  status(id) { return this.daten.lektionen[id] || null; }

  // fn ändert this.daten. Geänderte Lektionen bekommen danach ihren Zeitstempel.
  aendere(fn, still = false) {
    fn(this.daten);
    const jetzt = Date.now();
    this._stemple(jetzt);
    this.daten.geaendert = jetzt;
    this._version++;
    this._lokal();
    this._plane();
    if (!still) this.dispatchEvent(new Event('aenderung'));
  }

  ersetze(daten) {
    if (!gueltig(daten)) throw new Error('Das ist keine Fortschritts-Datei dieses Kurses.');
    const jetzt = Date.now();
    for (const l of Object.values(daten.lektionen)) if (l && typeof l === 'object') l.t = jetzt;
    daten.basis = jetzt;
    if (daten.letzte) daten.letzte.zeit = jetzt;
    this.daten = daten;
    this._merke();
    this.aendere(() => {});
  }

  zuruecksetzen() {
    const d = leer();
    d.basis = Date.now();
    this.daten = d;
    this._merke();
    this.aendere(() => {});
  }

  _merke() {
    this._stand = {};
    for (const [id, l] of Object.entries(this.daten.lektionen)) this._stand[id] = JSON.stringify(l);
  }

  _stemple(jetzt) {
    for (const [id, l] of Object.entries(this.daten.lektionen)) {
      const neu = JSON.stringify(l);
      if (neu === this._stand[id]) continue;
      const leer = !l.t && !l.fertig && !l.kurz && !l.geliehen && !(l.schritte || []).length && !Object.keys(l.eingaben || {}).length && !l.hinweis && !Object.keys(l.vorhersagen || {}).length;
      if (!leer) l.t = jetzt;
      this._stand[id] = JSON.stringify(l);
    }
  }

  // Stand eines anderen Tabs oder des Servers übernehmen
  _uebernimm(fremd) {
    if (!gueltig(fremd)) return false;
    const vorher = JSON.stringify(this.daten);
    this.daten = zusammenfuehren(this.daten, fremd);
    this._merke();
    if (JSON.stringify(this.daten) === vorher) return false;
    this.dispatchEvent(new Event('extern'));
    return true;
  }

  _schreibeLokal() {
    try { localStorage.setItem(SCHLUESSEL, JSON.stringify(this.daten)); } catch (e) { /* privates Fenster */ }
  }

  _lokal() {
    // erst den Stand anderer Tabs einmischen, dann schreiben
    try {
      const fremd = JSON.parse(localStorage.getItem(SCHLUESSEL) || 'null');
      if (gueltig(fremd)) { this.daten = zusammenfuehren(this.daten, fremd); this._merke(); }
    } catch (e) { /* egal */ }
    this._schreibeLokal();
  }

  _plane() {
    clearTimeout(this._timer);
    this._timer = setTimeout(() => this.sendeServer(), 400);
  }

  async sendeServer(beimVerlassen = false) {
    clearTimeout(this._timer);
    const version = this._version;
    try {
      const r = await fetch('/api/fortschritt', {
        method: 'PUT', keepalive: beimVerlassen,
        headers: { 'Content-Type': 'application/json', 'X-KI-Kurs': '1' },
        body: JSON.stringify(this.daten)
      });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      this.serverOk = true;
      this._gesendet = Math.max(this._gesendet, version);
      if (!beimVerlassen) {
        const antwort = await r.json().catch(() => null);
        if (antwort && antwort.stand && this._uebernimm(antwort.stand)) this._schreibeLokal();
      }
    } catch (e) { this.serverOk = false; }
  }
}

// Status einer Lektion für Karte und Listen
export function lektionsStatus(s) {
  if (!s) return '';
  if (s.fertig) return 'fertig';
  if (s.geliehen) return 'geliehen';
  if (s.kurz) return 'kurz';
  return '';
}

// XP und Rang aus dem Stand berechnen (nichts wird doppelt gezählt)
export function bilanz(daten, lektionen) {
  let xp = 0, fertig = 0, bosse = 0;
  for (const l of lektionen) {
    const s = daten.lektionen[l.id];
    if (!s) continue;
    xp += (s.schritte ? s.schritte.length : 0) * XP.schritt;
    if (s.fertig) { xp += l.art === 'boss' ? XP.boss : XP.lektion; fertig++; if (l.art === 'boss') bosse++; }
    else if (s.geliehen) xp += s.uebersprungen ? 0 : XP.geliehen;   // nur übersprungen: keine XP
    else if (s.kurz) xp += XP.kurz;
  }
  return { xp, fertig, bosse, rang: RAENGE[Math.min(bosse, RAENGE.length - 1)] };
}
