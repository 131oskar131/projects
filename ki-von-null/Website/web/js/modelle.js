// Modelle laden: Demo (vom Kurs trainiert), Kopie auf dem Mac oder Kopie auf der Time Capsule.
import { ladeNpz } from './npz.js';
import { baueGPT, baueMLP } from './nn.js';
import { esc } from './md.js';

const cache = new Map();

export async function modellListe() {
  try {
    const r = await fetch('/api/modelle', { cache: 'no-store' });
    if (!r.ok) throw new Error();
    return await r.json();
  } catch (e) {
    return { mac: [], timecapsule: [], timecapsule_ordner: '', timecapsule_erreichbar: false, offline: true };
  }
}

export function url(quelle) {
  if (quelle.startsWith('demo:')) return '/demo/' + encodeURIComponent(quelle.slice(5));
  if (quelle.startsWith('mac:')) return '/modelle/' + encodeURIComponent(quelle.slice(4));
  if (quelle.startsWith('tc:')) return '/timecapsule/' + encodeURIComponent(quelle.slice(3));
  throw new Error('Unbekannte Quelle ' + quelle);
}

// Quellen für eine Modellart ('gpt' oder 'ziffern') als Liste für ein <select>
export async function quellen(art) {
  const liste = await modellListe();
  const passt = n => (art === 'gpt' ? /gpt/i.test(n) : /ziffer|mlp|mnist/i.test(n));
  const q = [{ wert: art === 'gpt' ? 'demo:mini_gpt.npz' : 'demo:ziffern.npz', text: 'Demo-Modell (vom Kurs trainiert)' }];
  for (const m of liste.mac || []) if (passt(m.name)) q.push({ wert: 'mac:' + m.name, text: 'Mein Modell auf dem Mac: ' + m.name, info: m });
  for (const m of liste.timecapsule || []) if (passt(m.name)) q.push({ wert: 'tc:' + m.name, text: 'Archiv-Kopie (Time Capsule/Plan B): ' + m.name, info: m });
  return q;
}

export async function lade(quelle, art, neu = false) {
  const schluessel = art + '|' + quelle;
  if (!neu && cache.has(schluessel)) return cache.get(schluessel);
  let r;
  try {
    r = await fetch(url(quelle), { cache: 'no-store', signal: AbortSignal.timeout(20000) });
  } catch (e) {
    throw new Error(e.name === 'TimeoutError' ? 'Die Datei kam in 20 Sekunden nicht an. Antwortet die Time Capsule? Siehe KI Pannenhilfe.' : 'Server nicht erreichbar.');
  }
  if (!r.ok) throw new Error((await r.text()) || ('HTTP ' + r.status));
  const puffer = await r.arrayBuffer();
  const { arrays, bytes } = await ladeNpz(puffer);
  const modell = art === 'gpt' ? baueGPT(arrays) : baueMLP(arrays);
  const ergebnis = { modell, bytes, quelle };
  cache.set(schluessel, ergebnis);
  return ergebnis;
}

export function vergiss() { cache.clear(); }

window.addEventListener('modell-geaendert', () => vergiss());

// <select> mit Modellquellen füllen, Auswahl merken
export async function fuelleAuswahl(select, art) {
  const alt = select.value || localStorage.getItem('kivn.modell.' + art) || '';
  const q = await quellen(art);
  // Dateinamen kommen von der Festplatte: immer maskieren
  select.innerHTML = q.map(x => `<option value="${esc(x.wert)}">${esc(x.text)}</option>`).join('');
  if (q.some(x => x.wert === alt)) select.value = alt;
  select.addEventListener('change', () => localStorage.setItem('kivn.modell.' + art, select.value), { once: false });
  return q;
}
