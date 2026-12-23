// Bauteil abschalten: das Demo-GPT einmal komplett und einmal ohne ein Bauteil.
// Gleicher Seed, gleiche Temperatur. Gemessen wird der Verlust auf den ersten Faust-Zeilen.
import { gptVorwaerts, kodiere, stichprobe, mulberry32, softmax } from '../nn.js';
import { lade } from '../modelle.js';
import { esc } from '../md.js';
import { eindeutig, naechstesBild } from './gemeinsam.js';

const TEILE = {
  pos: { name: 'Positionen', lektion: 'L34' },
  kopf: { name: 'Multi-Head (nur Kopf 1 rechnet)', lektion: 'L32' },
  ln: { name: 'LayerNorm in den Blöcken', lektion: 'L35' },
  res: { name: 'Residuals', lektion: 'L36' }
};
const PROBE = 'Habe nun, ach! Philosophie,\nJuristerei und Medizin,\nUnd leider auch Theologie\nDurchaus studiert, mit heißem Bemühn.';

export async function mount(el, { lektion } = {}) {
  const u = eindeutig('sch');
  // Voreinstellung je Lektion: das Bauteil, um das es dort geht
  const VOR = { L32: 'kopf', L33: 'kopf', L34: 'pos', L35: 'ln', L36: 'res', L37: 'res', B8: 'ln' };
  const vor = VOR[lektion] || 'pos';
  el.innerHTML = `<div class="widget">
    <div class="widget-kopf"><h3>Bauteil abschalten</h3><p>Das fertig trainierte Demo-GPT, einmal komplett und einmal ohne ein Bauteil. Gleicher Seed, gleiche Temperatur 0.8.</p></div>
    <div class="eingabe-zeile">
      <label class="hinweis-zeile" for="${u}-teil">Abschalten:</label>
      <select class="feld" id="${u}-teil" style="flex:0 1 320px">${Object.entries(TEILE).map(([k, t]) => `<option value="${k}"${k === vor ? ' selected' : ''}>${esc(t.name)} (${t.lektion})</option>`).join('')}</select>
      <button class="knopf primaer" id="${u}-los" type="button">Vergleichen</button>
    </div>
    <div class="werte" id="${u}-werte" aria-live="polite"></div>
    <div class="zweispaltig">
      <div><span class="hinweis-zeile">Komplett</span><div class="ausgabe-text" id="${u}-a"></div></div>
      <div><span class="hinweis-zeile" id="${u}-ohne">Ohne Bauteil</span><div class="ausgabe-text" id="${u}-b"></div></div>
    </div>
  </div>`;
  const q = id => el.querySelector('#' + u + '-' + id);
  let modell = null, lauf = 0;
  try { modell = (await lade('demo:mini_gpt.npz', 'gpt')).modell; }
  catch (e) { q('werte').textContent = 'Demo-Modell nicht ladbar: ' + e.message; q('los').disabled = true; return; }

  // Nach spätestens 30 ms Rechnen kurz Luft holen, damit die Seite beim Scrollen und Tippen flüssig bleibt
  let seit = 0;
  async function luft(nr) {
    if (performance.now() - seit > 30) { await naechstesBild(); seit = performance.now(); }
    return nr === lauf;
  }
  async function verlust(aus, nr) {
    const ids = kodiere(modell, PROBE);
    let summe = 0;
    for (let t = 1; t < ids.length; t++) {
      const p = softmax(gptVorwaerts(modell, ids.slice(0, t), false, aus).logits);
      summe -= Math.log(Math.max(p[ids[t]], 1e-12));
      if (!(await luft(nr))) return null;
    }
    return summe / (ids.length - 1);
  }
  async function text(aus, nr) {
    const rng = mulberry32(7);
    const ids = kodiere(modell, 'FAUST:\n');
    let aus_text = 'FAUST:\n';
    for (let i = 0; i < 160; i++) {
      const { id } = stichprobe(gptVorwaerts(modell, ids, false, aus).logits, 0.8, 0, rng);
      ids.push(id); aus_text += modell.vocab[id];
      if (!(await luft(nr))) return null;
    }
    return aus_text;
  }
  // Ergebnisse merken: „komplett“ rechnet nur einmal, jedes Bauteil auch
  const verluste = new Map(), texte = new Map();
  async function gemerkt(karte, schluessel, rechne) {
    if (!karte.has(schluessel)) { const v = await rechne(); if (v === null) return null; karte.set(schluessel, v); }
    return karte.get(schluessel);
  }
  async function vergleiche() {
    const nr = ++lauf;
    seit = performance.now();
    const k = q('teil').value, aus = { [k]: true };
    q('ohne').textContent = 'Ohne ' + TEILE[k].name;
    q('werte').textContent = 'Rechne …';
    const la = await gemerkt(verluste, '', () => verlust({}, nr));
    const lb = la === null ? null : await gemerkt(verluste, k, () => verlust(aus, nr));
    if (la === null || lb === null || nr !== lauf) return;
    q('werte').textContent = `Verlust auf den ersten Faust-Zeilen: komplett ${la.toFixed(3)} · ohne ${TEILE[k].name} ${lb.toFixed(3)}. Kleiner ist besser.`;
    const ta = await gemerkt(texte, '', () => text({}, nr));
    const tb = ta === null ? null : await gemerkt(texte, k, () => text(aus, nr));
    if (ta === null || tb === null || nr !== lauf) return;
    q('a').textContent = ta;
    q('b').textContent = tb;
  }
  q('los').addEventListener('click', vergleiche);
  q('teil').addEventListener('change', vergleiche);
  // Erst rechnen, wenn das Widget ins Bild kommt: Die Lektion lädt so ohne Ruckeln
  q('werte').textContent = 'Startet, sobald du hierher scrollst, oder mit „Vergleichen“.';
  let beob = null;
  if ('IntersectionObserver' in window) {
    beob = new IntersectionObserver(e => {
      if (e.some(x => x.isIntersecting)) { beob.disconnect(); beob = null; if (!lauf) vergleiche(); }
    }, { rootMargin: '100px 0px' });
    beob.observe(el);
  } else vergleiche();
  return () => { lauf++; if (beob) beob.disconnect(); };
}
