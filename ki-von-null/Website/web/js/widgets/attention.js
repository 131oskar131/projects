// Attention-Heatmap: Wohin schaut jedes Zeichen? Zeile = Query (liest), Spalte = Key (wird gelesen).
import { FARBE, leinwand, zeichen, eindeutig } from './gemeinsam.js';
import { gptVorwaerts, kodiere } from '../nn.js';
import { fuelleAuswahl, lade } from '../modelle.js';
import { esc } from '../md.js';

export function mount(el) {
  const u = eindeutig('att');
  el.innerHTML = `<div class="widget">
    <div class="widget-kopf"><h3>Attention-Heatmap</h3><p>Echte Gewichte aus dem Mini-GPT. Fahr mit der Maus über eine Zeile oder wähle sie mit ↑ und ↓.</p></div>
    <div class="eingabe-zeile">
      <select class="feld" id="${u}-modell" aria-label="Modell"></select>
    </div>
    <div class="eingabe-zeile">
      <input type="text" class="feld" id="${u}-text" maxlength="64" value="MEPHISTOPHELES:&#10;Ich bin der Geist, der stets verneint!" aria-label="Text für die Attention">
      <select class="feld" id="${u}-schicht" aria-label="Schicht" style="flex:0 0 auto;min-width:0"></select>
      <select class="feld" id="${u}-kopf" aria-label="Kopf" style="flex:0 0 auto;min-width:0"></select>
    </div>
    <div class="leinwand-scroll"><canvas id="${u}-karte" tabindex="0" aria-label="Attention-Matrix. Pfeiltasten hoch und runter wählen eine Zeile." aria-describedby="${u}-zeile"></canvas></div>
    <div class="ausgabe-text" id="${u}-zeile" style="min-height:0" aria-live="polite"></div>
    <p class="hinweis-zeile">Rechts oben bleibt alles dunkel: Ein Zeichen darf nicht in die Zukunft schauen (kausale Maske). Jede Zeile summiert sich zu 1.</p>
    <p class="status-zeile" id="${u}-status"></p>
  </div>`;
  const q = s => el.querySelector('#' + u + '-' + s);
  const canvas = q('karte'), auswahl = q('modell'), textEl = q('text'), schichtEl = q('schicht'), kopfEl = q('kopf'), status = q('status');
  textEl.value = 'MEPHISTOPHELES:\nIch bin der Geist, der stets verneint!'.replace('\n', ' ');
  let modell = null, erg = null, ids = [], fest = -1, groesse = 0;

  async function ladeModell() {
    try {
      status.className = 'status-zeile'; status.textContent = 'Lade Modell …';
      modell = (await lade(auswahl.value, 'gpt')).modell;
      schichtEl.innerHTML = Array.from({ length: modell.nLayer }, (_, i) => `<option value="${i}">Schicht ${i + 1}</option>`).join('');
      kopfEl.innerHTML = Array.from({ length: modell.nHead }, (_, i) => `<option value="${i}">Kopf ${i + 1}</option>`).join('') + '<option value="mittel">Mittel aller Köpfe</option>';
      status.className = 'status-zeile ok';
      status.textContent = `Mini-GPT: ${modell.nLayer} Schichten, ${modell.nHead} Köpfe, d = ${modell.d}, Kontext ${modell.T} Zeichen, ${modell.parameter.toLocaleString('de-DE')} Parameter.`;
      rechne();
    } catch (e) { modell = null; status.className = 'status-zeile fehler'; status.textContent = 'Modell nicht ladbar: ' + e.message; }
  }

  function matrix() {
    const L = ids.length, s = erg.attention[+schichtEl.value];
    if (kopfEl.value !== 'mittel') return s[+kopfEl.value];
    const m = new Float64Array(L * L);
    for (const A of s) for (let i = 0; i < m.length; i++) m[i] += A[i] / s.length;
    return m;
  }

  function rechne() {
    if (!modell) return;
    const text = textEl.value || ' ';
    ids = kodiere(modell, text).slice(-modell.T);
    erg = gptVorwaerts(modell, ids, true);
    fest = Math.min(fest, ids.length - 1);
    zeichne(fest);
  }

  function zeichne(aktiv) {
    const L = ids.length;
    const platz = Math.min(560, (el.clientWidth || 600) - 40);
    const rand = 18;
    const zelle = Math.max(9, Math.floor((platz - rand) / L)); // mindestens 9 px, sonst seitlich scrollen
    groesse = rand + zelle * L;
    const ctx = leinwand(canvas, groesse, groesse);
    const A = matrix();
    ctx.fillStyle = FARBE.tinte; ctx.fillRect(0, 0, groesse, groesse);
    for (let t = 0; t < L; t++) for (let s = 0; s < L; s++) {
      const x = rand + s * zelle, y = rand + t * zelle;
      if (s > t) { ctx.fillStyle = '#0a0f19'; ctx.fillRect(x, y, zelle, zelle); continue; }
      const w = A[t * L + s];
      ctx.fillStyle = `rgba(73,230,255,${Math.sqrt(w).toFixed(3)})`;
      ctx.fillRect(x, y, zelle - (zelle > 6 ? 1 : 0), zelle - (zelle > 6 ? 1 : 0));
    }
    const zeichenListe = ids.map(i => zeichen(modell.vocab[i]));
    if (zelle >= 7) {
      ctx.font = `${Math.min(11, zelle - 1)}px ui-monospace, Menlo, monospace`;
      ctx.fillStyle = FARBE.nebel; ctx.textAlign = 'center';
      zeichenListe.forEach((c, i) => { ctx.fillText(c, rand + i * zelle + zelle / 2, 12); ctx.fillText(c, 8, rand + i * zelle + zelle * 0.75); });
      ctx.textAlign = 'left';
    }
    if (aktiv >= 0) {
      ctx.strokeStyle = FARBE.bernstein; ctx.lineWidth = 1.5;
      ctx.strokeRect(rand + 0.5, rand + aktiv * zelle + 0.5, zelle * (aktiv + 1), zelle - 1);
      const zeile = Array.from({ length: aktiv + 1 }, (_, s) => A[aktiv * L + s]);
      const rang = zeile.map((w, s) => [w, s]).sort((a, b) => b[0] - a[0]).slice(0, 3);
      q('zeile').innerHTML = ids.map((id, s) => {
        const c = modell.vocab[id], w = s <= aktiv ? zeile[s] : 0;
        const anzeige = c === '\n' ? '↵' : c;
        const stil = s === aktiv ? `outline:1px solid ${FARBE.bernstein};` : '';
        return `<span style="background:rgba(73,230,255,${Math.sqrt(w).toFixed(3)});${stil}">${esc(anzeige)}</span>`;
      }).join('') + `<br><span class="prompt">Zeichen ${aktiv + 1} „${esc(zeichenListe[aktiv])}“ schaut am meisten auf: ${rang.map(([w, s]) => `„${esc(zeichenListe[s])}“ (Pos. ${s + 1}, ${w.toFixed(2)})`).join(', ')}</span>`;
    } else {
      q('zeile').innerHTML = '<span class="prompt">Fahr über eine Zeile der Heatmap, tippe darauf oder nimm ↑ und ↓, um zu sehen, wohin dieses Zeichen schaut.</span>';
    }
  }

  function zeileAus(e) {
    const r = canvas.getBoundingClientRect();
    const L = ids.length, zelle = (groesse - 18) / L;
    const y = (e.clientY - r.top) * groesse / r.height - 18;
    return Math.max(0, Math.min(L - 1, Math.floor(y / zelle)));
  }
  canvas.addEventListener('pointermove', e => { if (modell && erg) zeichne(zeileAus(e)); });
  canvas.addEventListener('pointerleave', () => { if (modell && erg) zeichne(fest); });
  canvas.addEventListener('click', e => { if (modell && erg) { fest = zeileAus(e); zeichne(fest); } });
  canvas.addEventListener('keydown', e => {
    if (!modell || !erg) return;
    const L = ids.length;
    const ziel = { ArrowDown: fest + 1, ArrowUp: fest < 0 ? L - 1 : fest - 1, Home: 0, End: L - 1 }[e.key];
    if (ziel === undefined) return;
    e.preventDefault();
    fest = Math.max(0, Math.min(L - 1, ziel));
    zeichne(fest);
  });
  let tippTimer = 0;
  textEl.addEventListener('input', () => { clearTimeout(tippTimer); tippTimer = setTimeout(rechne, 120); });
  schichtEl.addEventListener('change', () => zeichne(fest));
  kopfEl.addEventListener('change', () => zeichne(fest));
  auswahl.addEventListener('change', ladeModell);
  const neuLaden = async () => { await fuelleAuswahl(auswahl, 'gpt'); ladeModell(); };
  window.addEventListener('modell-geaendert', neuLaden);
  neuLaden();
  return () => { window.removeEventListener('modell-geaendert', neuLaden); clearTimeout(tippTimer); };
}
