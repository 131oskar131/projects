// Ziffern malen und erkennen. Vorverarbeitung wie bei MNIST:
// Tinte zuschneiden, auf 20×20 skalieren (Seitenverhältnis bleibt), per Schwerpunkt in 28×28 zentrieren.
import { FARBE, leinwand, balken, eindeutig } from './gemeinsam.js';
import { mlpVorwaerts, argmax } from '../nn.js';
import { fuelleAuswahl, lade } from '../modelle.js';

export function vorverarbeite(grau, breite, hoehe) {
  let x0 = breite, y0 = hoehe, x1 = -1, y1 = -1;
  for (let y = 0; y < hoehe; y++) for (let x = 0; x < breite; x++) {
    if (grau[y * breite + x] > 0.1) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (x1 < 0) return null;
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, s = Math.max(bw, bh), skala = 20 / s;
  const tw = Math.max(1, Math.round(bw * skala)), th = Math.max(1, Math.round(bh * skala));
  const klein = new Float64Array(tw * th);
  for (let ty = 0; ty < th; ty++) for (let tx = 0; tx < tw; tx++) {
    const sx0 = x0 + tx / skala, sx1 = x0 + (tx + 1) / skala, sy0 = y0 + ty / skala, sy1 = y0 + (ty + 1) / skala;
    let summe = 0, n = 0;
    for (let y = Math.floor(sy0); y < Math.min(Math.ceil(sy1), y1 + 1); y++) for (let x = Math.floor(sx0); x < Math.min(Math.ceil(sx1), x1 + 1); x++) {
      summe += grau[y * breite + x]; n++;
    }
    klein[ty * tw + tx] = n ? summe / n : 0;
  }
  // in 28×28 legen und per Schwerpunkt zentrieren
  let mx = 0, my = 0, masse = 0;
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) { const v = klein[y * tw + x]; mx += v * x; my += v * y; masse += v; }
  mx /= masse; my /= masse;
  const ox = Math.round(14 - mx), oy = Math.round(14 - my); // MNIST: Schwerpunkt im Mittel bei (14, 14), selbst gemessen
  const bild = new Float64Array(784);
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
    const zx = x + ox, zy = y + oy;
    if (zx >= 0 && zx < 28 && zy >= 0 && zy < 28) bild[zy * 28 + zx] = Math.min(1, klein[y * tw + x]);
  }
  return bild;
}

export function mount(el) {
  const u = eindeutig('zif');
  el.innerHTML = `<div class="widget">
    <div class="widget-kopf"><h3>Ziffern malen und erkennen</h3><p>Mal eine Ziffer von 0 bis 9 in das Feld. Das Netz rechnet nach jedem Strich neu.</p></div>
    <div class="eingabe-zeile"><select class="feld" id="${u}-modell" aria-label="Modell"></select></div>
    <div style="display:flex;gap:18px;flex-wrap:wrap;align-items:flex-start">
      <div style="display:grid;gap:8px">
        <canvas id="${u}-mal" style="touch-action:none;cursor:crosshair;border:1px solid ${FARBE.bahnHell}" aria-label="Malfeld für eine Ziffer"></canvas>
        <div class="eingabe-zeile"><button class="knopf" id="${u}-weg" type="button">Löschen</button></div>
      </div>
      <div style="display:grid;gap:8px;justify-items:start">
        <span class="hinweis-zeile">Das sieht das Netz (28×28):</span>
        <canvas id="${u}-mini" style="image-rendering:pixelated;border:1px solid ${FARBE.bahn};width:112px;height:112px" width="28" height="28" aria-label="Eingabe des Netzes"></canvas>
        <div id="${u}-urteil" class="werte"></div>
      </div>
      <div style="flex:1 1 220px;min-width:200px">
        <div class="balken-liste" id="${u}-balken"></div>
      </div>
    </div>
    <p class="status-zeile" id="${u}-status"></p>
  </div>`;
  const mal = el.querySelector('#' + u + '-mal'), mini = el.querySelector('#' + u + '-mini');
  const G = 280;
  const ctx = leinwand(mal, G, G, { willReadFrequently: true });
  const mctx = mini.getContext('2d', { willReadFrequently: true });
  const auswahl = el.querySelector('#' + u + '-modell');
  const status = el.querySelector('#' + u + '-status');
  let modell = null, zuletzt = null, malt = false, timer = 0;

  function leeren() {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, G, G);
    mctx.fillStyle = '#000'; mctx.fillRect(0, 0, 28, 28);
    balken(el.querySelector('#' + u + '-balken'), Array.from({ length: 10 }, (_, i) => ({ label: String(i), p: 0 })));
    el.querySelector('#' + u + '-urteil').innerHTML = '';
  }

  async function ladeModell() {
    try {
      status.className = 'status-zeile'; status.textContent = 'Lade Modell …';
      const r = await lade(auswahl.value, 'ziffern');
      modell = r.modell;
      status.className = 'status-zeile ok';
      status.textContent = `Modell geladen: ${modell.map(s => s.din).join(' → ')} → ${modell[modell.length - 1].dout}, ${(r.bytes / 1000).toFixed(1)} KB.`;
      erkenne();
    } catch (e) {
      modell = null; status.className = 'status-zeile fehler'; status.textContent = 'Modell nicht ladbar: ' + e.message;
    }
  }

  function erkenne() {
    if (!modell) return;
    const d = ctx.getImageData(0, 0, mal.width, mal.height).data;
    // auf 280×280 herunterrechnen (Retina-Canvas hat mehr Pixel)
    const f = mal.width / G, grau = new Float64Array(G * G);
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) grau[y * G + x] = d[(Math.floor(y * f) * mal.width + Math.floor(x * f)) * 4] / 255;
    const bild = vorverarbeite(grau, G, G);
    if (!bild) { leeren(); return; }
    const img = mctx.createImageData(28, 28);
    for (let i = 0; i < 784; i++) { const v = Math.round(bild[i] * 255); img.data[i * 4] = v; img.data[i * 4 + 1] = v; img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255; }
    mctx.putImageData(img, 0, 0);
    const { wahrscheinlichkeiten: p } = mlpVorwaerts(modell, bild);
    const top = argmax(p);
    balken(el.querySelector('#' + u + '-balken'), Array.from(p, (v, i) => ({ label: String(i), p: v })), { oben: top });
    el.querySelector('#' + u + '-urteil').innerHTML = `<span>Erkannt: <b style="font-size:1.6rem;color:${FARBE.mint}">${top}</b></span><span>sicher zu <b>${(p[top] * 100).toFixed(1)} %</b></span>`;
  }

  function punkt(e) { const r = mal.getBoundingClientRect(); return [(e.clientX - r.left) * G / r.width, (e.clientY - r.top) * G / r.height]; }
  mal.addEventListener('pointerdown', e => {
    malt = true; zuletzt = punkt(e); mal.setPointerCapture(e.pointerId);
    ctx.beginPath(); ctx.arc(zuletzt[0], zuletzt[1], 10, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
  });
  mal.addEventListener('pointermove', e => {
    if (!malt) return;
    const p = punkt(e);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(zuletzt[0], zuletzt[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
    zuletzt = p;
    if (!timer) timer = setTimeout(() => { timer = 0; erkenne(); }, 90);
  });
  const ende = () => { if (malt) { malt = false; erkenne(); } };
  mal.addEventListener('pointerup', ende);
  mal.addEventListener('pointercancel', ende);
  el.querySelector('#' + u + '-weg').addEventListener('click', leeren);
  auswahl.addEventListener('change', ladeModell);
  const neuLaden = async () => { await fuelleAuswahl(auswahl, 'ziffern'); ladeModell(); };
  window.addEventListener('modell-geaendert', neuLaden);
  leeren();
  neuLaden();
  return () => { window.removeEventListener('modell-geaendert', neuLaden); clearTimeout(timer); };
}
