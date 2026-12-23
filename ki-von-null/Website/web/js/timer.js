// Fokus-Timer: einer für die ganze Website. Er merkt sich die Endzeit und übersteht so
// Seitenwechsel, Live-Reload und Neuladen. Restzeit steht im Tab-Titel, am Ende kommt ein Ton.

const SCHLUESSEL = 'kivn.timer';
let zustand = lade();          // { ende: ms oder 0, rest: Sekunden, dauer: Sekunden, wo: 'L13', vorbei: bool }
let uhr = null;
let titelBasis = 'KI von Null';
let audio = null;
const knoepfe = new Set();     // Timer-Knöpfe der offenen Lektion
let beiEnde = () => {};

function lade() {
  try {
    const z = JSON.parse(localStorage.getItem(SCHLUESSEL) || 'null');
    if (z && typeof z.dauer === 'number') return z;
  } catch (e) { /* egal */ }
  return { ende: 0, rest: 0, dauer: 0, wo: '', vorbei: false };
}

function speichere() {
  try { localStorage.setItem(SCHLUESSEL, JSON.stringify(zustand)); } catch (e) { /* privates Fenster */ }
}

function uhrzeit(s) {
  const m = Math.floor(s / 60);
  return m + ':' + String(s % 60).padStart(2, '0');
}

export function rest() {
  if (zustand.ende) return Math.max(0, Math.ceil((zustand.ende - Date.now()) / 1000));
  return zustand.rest;
}

export function laeuft() { return !!zustand.ende; }

function tonVorbereiten() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audio = audio || new AC();
    if (audio.state === 'suspended') audio.resume();
  } catch (e) { audio = null; }
}

function ton() {
  if (localStorage.getItem('kivn.ton') === '0') return;
  tonVorbereiten();
  if (!audio) return;
  const t0 = audio.currentTime + 0.05;
  [[0, 660], [0.28, 660], [0.56, 880]].forEach(([d, f]) => {
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = 'sine';
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t0 + d);
    g.gain.exponentialRampToValueAtTime(0.22, t0 + d + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.24);
    o.connect(g).connect(audio.destination);
    o.start(t0 + d);
    o.stop(t0 + d + 0.26);
  });
}

function meldung() {
  if (localStorage.getItem('kivn.meldung') !== '1' || !('Notification' in window) || Notification.permission !== 'granted') return;
  try { new Notification('KI von Null: Zeit um', { body: 'Steh kurz auf. Danach weiter oder Schluss für heute.', tag: 'kivn-timer' }); } catch (e) { /* egal */ }
}

function zeichne() {
  const s = rest();
  // Anzeige im Kopf und in der Leiste schmaler Fenster (dort scrollt der Kopf weg)
  for (const kid of ['kopf-timer', 'leiste-timer']) {
    const kopf = document.getElementById(kid);
    if (!kopf) continue;
    const sichtbar = zustand.ende || (zustand.rest > 0 && zustand.rest < zustand.dauer) || zustand.vorbei;
    kopf.hidden = !sichtbar;
    kopf.classList.toggle('laeuft', !!zustand.ende);
    kopf.classList.toggle('vorbei', !!zustand.vorbei);
    kopf.textContent = zustand.vorbei ? 'Zeit um' : (zustand.ende ? '⏱ ' : '⏸ ') + uhrzeit(s);
    kopf.title = zustand.vorbei ? 'Klick: Meldung schließen' : zustand.ende ? 'Fokus-Timer läuft (' + zustand.wo + '). Klick: anhalten' : 'Fokus-Timer angehalten. Klick: weiter';
  }
  for (const k of knoepfe) k.zeige();
  const vorn = zustand.vorbei ? '⏰ Zeit um · ' : zustand.ende ? '⏱ ' + uhrzeit(s) + ' · ' : '';
  document.title = vorn + titelBasis;
}

function tick() {
  if (zustand.ende && Date.now() >= zustand.ende) {
    zustand = { ende: 0, rest: 0, dauer: zustand.dauer, wo: zustand.wo, vorbei: true };
    speichere();
    halt();
    ton();
    meldung();
    beiEnde();
  }
  zeichne();
}

function los() {
  if (uhr) return;
  uhr = setInterval(tick, 1000);
}

function halt() {
  clearInterval(uhr);
  uhr = null;
}

export function starte(minuten, wo) {
  zustand = { ende: Date.now() + minuten * 60000, rest: minuten * 60, dauer: minuten * 60, wo: wo || '', vorbei: false };
  speichere();
  tonVorbereiten();
  los();
  zeichne();
}

export function pause() {
  if (!zustand.ende) return;
  zustand.rest = rest();
  zustand.ende = 0;
  speichere();
  halt();
  zeichne();
}

export function weiter() {
  if (zustand.ende || !zustand.rest) return;
  zustand.ende = Date.now() + zustand.rest * 1000;
  zustand.vorbei = false;
  speichere();
  tonVorbereiten();
  los();
  zeichne();
}

export function stopp() {
  zustand = { ende: 0, rest: 0, dauer: 0, wo: '', vorbei: false };
  speichere();
  halt();
  zeichne();
}

// Titel der aktuellen Ansicht (ohne Timer-Vorsatz)
export function setzeTitel(text) {
  titelBasis = text ? text + ' · KI von Null' : 'KI von Null';
  zeichne();
}

// Timer-Knopf einer Lektion. minuten() liefert die Dauer für einen neuen Lauf (25 oder 5).
export function knopf(el, minuten, wo) {
  const k = {
    zeige() {
      const s = rest();
      el.classList.toggle('laeuft', !!zustand.ende);
      el.classList.toggle('vorbei', !!zustand.vorbei);
      if (zustand.ende) el.textContent = 'Fokus läuft ' + uhrzeit(s);
      else if (zustand.rest > 0 && zustand.rest < zustand.dauer) el.textContent = 'Fokus angehalten ' + uhrzeit(s);
      else el.textContent = 'Fokus ' + minuten() + ':00';
      el.setAttribute('aria-pressed', String(!!zustand.ende));
    }
  };
  el.addEventListener('click', () => {
    if (zustand.ende) pause();
    else if (zustand.rest > 0 && zustand.rest < zustand.dauer && !zustand.vorbei) weiter();
    else starte(minuten(), wo);
    el.dispatchEvent(new CustomEvent('timer', { bubbles: true }));
  });
  knoepfe.add(k);
  k.zeige();
  return () => knoepfe.delete(k);
}

export function zeigeNeu() { zeichne(); }

// Klick auf eine Timer-Anzeige: Meldung schließen, anhalten oder weiterlaufen lassen
export function klick() {
  if (zustand.vorbei) stopp();
  else if (zustand.ende) pause();
  else weiter();
}

export function einrichten({ ende, tonHinweis }) {
  beiEnde = ende || (() => {});
  const kopf = document.getElementById('kopf-timer');
  if (kopf) kopf.addEventListener('click', klick);
  // anderer Tab hat den Timer geändert
  window.addEventListener('storage', e => {
    if (e.key !== SCHLUESSEL) return;
    zustand = lade();
    if (zustand.ende) los(); else halt();
    zeichne();
  });
  // Nach Neuladen: Ton erst nach einer Berührung möglich (Regel der Browser)
  document.addEventListener('pointerdown', tonVorbereiten, { once: true });
  document.addEventListener('keydown', tonVorbereiten, { once: true });
  if (zustand.ende) {
    los(); tick();
    if (tonHinweis && localStorage.getItem('kivn.ton') !== '0') tonHinweis();
  } else zeichne();
}
