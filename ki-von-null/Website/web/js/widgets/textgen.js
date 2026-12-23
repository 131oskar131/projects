// Textgenerator mit Temperatur und Top-k. Zeichen für Zeichen, mit den Wahrscheinlichkeiten des nächsten Zeichens.
import { regler, verbindeRegler, balken, zeichen, eindeutig, naechstesBild } from './gemeinsam.js';
import { gptVorwaerts, kodiere, stichprobe, argmax, mulberry32, softmax } from '../nn.js';
import { fuelleAuswahl, lade } from '../modelle.js';
import { esc } from '../md.js';

export function generator(el, { quelleFest = null, titel = 'Textgenerator', start = 'FAUST:\n' } = {}) {
  const u = eindeutig('gen');
  el.innerHTML = `<div class="widget">
    <div class="widget-kopf"><h3>${esc(titel)}</h3><p>Das Modell sagt Zeichen für Zeichen voraus. Temperatur und Top-k entscheiden, wie mutig es zieht.</p></div>
    ${quelleFest ? '' : `<div class="eingabe-zeile"><select class="feld" id="${u}-modell" aria-label="Modell"></select></div>`}
    <label class="hinweis-zeile" for="${u}-start">Anfangstext</label>
    <textarea class="feld" id="${u}-start" rows="2" spellcheck="false" style="width:100%;resize:vertical">${esc(start)}</textarea>
    <div class="regler">
      ${regler({ id: u + '-temp', label: 'Temperatur', min: 0.05, max: 2, schritt: 0.05, wert: 0.8, format: v => v.toFixed(2) })}
      ${regler({ id: u + '-topk', label: 'Top-k', min: 0, max: 72, schritt: 1, wert: 0, format: v => (v ? String(v) : 'aus') })}
      ${regler({ id: u + '-laenge', label: 'Länge', min: 20, max: 600, schritt: 10, wert: 240, format: v => v + ' Z.' })}
    </div>
    <div class="eingabe-zeile">
      <button class="knopf primaer" id="${u}-los" type="button">Generieren</button>
      <label class="knopf"><input type="checkbox" id="${u}-gierig"> Gierig (immer das wahrscheinlichste Zeichen)</label>
      <span class="feld-paar"><label class="hinweis-zeile" for="${u}-seed">Seed</label><input class="feld" id="${u}-seed" type="number" value="42" style="flex:0 0 90px;min-width:0;width:90px"></span>
    </div>
    <div class="zweispaltig">
      <div class="ausgabe-text" id="${u}-aus" aria-live="off"></div>
      <div><span class="hinweis-zeile">Nächstes Zeichen, nach Temperatur und Top-k:</span><div class="balken-liste" id="${u}-balken"></div></div>
    </div>
    <p class="status-zeile" id="${u}-status"></p>
  </div>`;
  const q = s => el.querySelector('#' + u + '-' + s);
  const T = verbindeRegler(el, u + '-temp', v => v.toFixed(2), () => {});
  const K = verbindeRegler(el, u + '-topk', v => (v ? String(v) : 'aus'), () => {});
  const N = verbindeRegler(el, u + '-laenge', v => v + ' Z.', () => {});
  const auswahl = q('modell'), status = q('status'), aus = q('aus'), los = q('los');
  let modell = null, laeuft = false, abbruch = false;

  async function ladeModell() {
    const quelle = quelleFest || auswahl.value;
    try {
      status.className = 'status-zeile'; status.textContent = 'Lade Modell …';
      modell = (await lade(quelle, 'gpt')).modell;
      status.className = 'status-zeile ok';
      status.textContent = `Bereit: ${modell.parameter.toLocaleString('de-DE')} Parameter, ${modell.V} Zeichen im Vokabular, Kontext ${modell.T}.`;
      K.wert = Math.min(K.wert, modell.V);
    } catch (e) { modell = null; status.className = 'status-zeile fehler'; status.textContent = 'Modell nicht ladbar: ' + e.message; }
  }

  async function generiere() {
    if (!modell) return;
    laeuft = true; abbruch = false; los.textContent = 'Stopp';
    const startText = q('start').value;
    const ids = kodiere(modell, startText);
    if (!ids.length) ids.push(0);
    const rng = mulberry32(Number(q('seed').value) || 0);
    const gierig = q('gierig').checked;
    aus.innerHTML = `<span class="prompt">${esc(startText)}</span><span class="neu"></span><span class="cursor"></span>`;
    const neu = aus.querySelector('.neu');
    let text = '', letzteZeit = performance.now();
    for (let i = 0; i < N.wert && !abbruch; i++) {
      const { logits } = gptVorwaerts(modell, ids);
      let id, p;
      if (gierig) { id = argmax(logits); p = softmax(logits); }
      else ({ id, p } = stichprobe(logits, T.wert, K.wert, rng));
      ids.push(id);
      text += modell.vocab[id];
      const rang = Array.from(p, (v, j) => [v, j]).sort((a, b) => b[0] - a[0]).slice(0, 8);
      const gezogenIndex = rang.findIndex(r => r[1] === id);
      if (performance.now() - letzteZeit > 14 || i === N.wert - 1) {
        neu.textContent = text;
        balken(q('balken'), rang.map(([v, j]) => ({ label: esc(zeichen(modell.vocab[j])), p: v })), { gezogen: gezogenIndex });
        await naechstesBild();
        letzteZeit = performance.now();
      }
    }
    neu.textContent = text;
    const c = aus.querySelector('.cursor'); if (c) c.remove();
    laeuft = false; los.textContent = 'Generieren';
    return text;
  }

  los.addEventListener('click', () => { if (laeuft) abbruch = true; else generiere(); });
  let neuLaden = null;
  if (!quelleFest) {
    auswahl.addEventListener('change', ladeModell);
    neuLaden = async () => { await fuelleAuswahl(auswahl, 'gpt'); ladeModell(); };
    window.addEventListener('modell-geaendert', neuLaden);
    neuLaden();
  } else ladeModell();
  return {
    stopp: () => { abbruch = true; if (neuLaden) window.removeEventListener('modell-geaendert', neuLaden); },
    neuLaden: ladeModell
  };
}

export function mount(el) {
  const g = generator(el);
  return g.stopp;
}
