// Softmax mit Temperatur und Kreuzentropie: p_i = e^(z_i/T) / Σ e^(z_j/T),  Verlust = −ln p_richtig
import { regler, verbindeRegler, balken, eindeutig } from './gemeinsam.js';
import { softmax } from '../nn.js';

const KLASSEN = ['Phishing', 'Spam', 'Harmlos'];

export function mount(el) {
  const u = eindeutig('sm');
  el.innerHTML = `<div class="widget">
    <div class="widget-kopf"><h3>Softmax: aus Punkten werden Wahrscheinlichkeiten</h3><p>Klick auf eine Klasse, um sie zur richtigen Antwort zu machen.</p></div>
    <div class="zweispaltig">
      <div class="regler">
        ${KLASSEN.map((k, i) => regler({ id: `${u}-z${i}`, label: 'z ' + k, min: -5, max: 5, schritt: 0.1, wert: [1.5, 0.5, -1][i], format: v => v.toFixed(1) })).join('')}
        ${regler({ id: u + '-t', label: 'Temperatur T', min: 0.1, max: 3, schritt: 0.05, wert: 1, format: v => v.toFixed(2) })}
      </div>
      <div>
        <div class="balken-liste" id="${u}-balken"></div>
        <div class="werte" id="${u}-werte" style="margin-top:12px"></div>
      </div>
    </div>
    <div class="eingabe-zeile" id="${u}-klassen">${KLASSEN.map((k, i) => `<button class="knopf klein" type="button" data-k="${i}" aria-pressed="${i === 0}">${k} ist richtig</button>`).join('')}</div>
  </div>`;
  let richtig = 0;
  const R = [0, 1, 2].map(i => verbindeRegler(el, `${u}-z${i}`, v => v.toFixed(1), zeige));
  const T = verbindeRegler(el, u + '-t', v => v.toFixed(2), zeige);
  function zeige() {
    const z = R.map(r => r.wert / T.wert);
    const p = softmax(z);
    balken(el.querySelector('#' + u + '-balken'), KLASSEN.map((k, i) => ({ label: k.slice(0, 2), p: p[i] })), { oben: richtig });
    el.querySelector('#' + u + '-werte').innerHTML = `<span>Summe = <b>${p.reduce((a, b) => a + b, 0).toFixed(6)}</b></span><span>p(${KLASSEN[richtig]}) = <b>${p[richtig].toFixed(6)}</b></span><span>Kreuzentropie = −ln p = <b>${(-Math.log(p[richtig])).toFixed(6)}</b></span>`;
  }
  el.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => {
    richtig = +b.dataset.k;
    el.querySelectorAll('[data-k]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    zeige();
  }));
  zeige();
}
