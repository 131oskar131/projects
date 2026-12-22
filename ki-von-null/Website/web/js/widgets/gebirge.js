// Ball im Fehlergebirge: Gradientenabstieg, Momentum und Adam auf echten Verlustflächen.
// Ziehen dreht das Gebirge, Klick auf die Draufsicht setzt den Startpunkt.
import { FARBE, leinwand, eindeutig, fmt } from './gemeinsam.js';

const sig = z => 1 / (1 + Math.exp(-z));
const XN = [0, 0, 1, 1, 0, 1, 3, 4, 2, 3, 3, 2]; // Drängelwörter der 12 Mails aus L16
const YN = [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 0];

const LANDSCHAFTEN = {
  schuessel: {
    name: 'Schüssel aus L15', bereich: [-1, 7, -4, 2], start: [0, 0], eta: 0.04,
    f: (a, b) => (a - 3) ** 2 + 10 * (b + 1) ** 2,
    g: (a, b) => [2 * (a - 3), 20 * (b + 1)]
  },
  neuron: {
    name: 'Verlust eines Neurons (w, b)', bereich: [-3, 5, -8, 4], start: [-2, 3], eta: 0.5,
    f: (w, b) => {
      let s = 0;
      for (let i = 0; i < 12; i++) { const p = Math.min(Math.max(sig(w * XN[i] + b), 1e-12), 1 - 1e-12); s -= YN[i] * Math.log(p) + (1 - YN[i]) * Math.log(1 - p); }
      return s / 12;
    },
    g: (w, b) => {
      let gw = 0, gb = 0;
      for (let i = 0; i < 12; i++) { const e = sig(w * XN[i] + b) - YN[i]; gw += e * XN[i] / 12; gb += e / 12; }
      return [gw, gb];
    }
  },
  banane: {
    name: 'Bananental (Rosenbrock)', bereich: [-2, 2, -1, 3], start: [-1.5, 2.2], eta: 0.0015,
    f: (a, b) => (1 - a) ** 2 + 100 * (b - a * a) ** 2,
    g: (a, b) => [-2 * (1 - a) - 400 * a * (b - a * a), 200 * (b - a * a)]
  },
  zerklueftet: {
    name: 'Zerklüftet (viele Mulden)', bereich: [-6, 6, -6, 6], start: [4.6, 4.1], eta: 0.1,
    f: (a, b) => (a * a + b * b) / 20 - Math.cos(1.5 * a) * Math.cos(1.5 * b) + 1,
    g: (a, b) => [a / 10 + 1.5 * Math.sin(1.5 * a) * Math.cos(1.5 * b), b / 10 + 1.5 * Math.cos(1.5 * a) * Math.sin(1.5 * b)]
  }
};

const VERFAHREN = [
  { key: 'gd', name: 'Gradientenabstieg', farbe: FARBE.signal },
  { key: 'mom', name: 'Momentum', farbe: FARBE.bernstein },
  { key: 'adam', name: 'Adam', farbe: FARBE.mint }
];

export function mount(el) {
  const u = eindeutig('geb');
  el.innerHTML = `<div class="widget">
    <div class="widget-kopf"><h3>Ball im Fehlergebirge</h3><p>Der Ball rollt bergab, Schritt für Schritt entgegen dem Gradienten. Ziehen dreht, ein Klick in die Draufsicht setzt den Start.</p></div>
    <div class="eingabe-zeile">
      <select class="feld" id="${u}-land" aria-label="Landschaft">${Object.entries(LANDSCHAFTEN).map(([k, l]) => `<option value="${k}">${l.name}</option>`).join('')}</select>
      ${VERFAHREN.map((v, i) => `<label class="knopf klein" style="border-color:${v.farbe}"><input type="checkbox" data-v="${v.key}" ${i === 0 ? 'checked' : ''}> ${v.name}</label>`).join('')}
    </div>
    <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:flex-start">
      <canvas id="${u}-3d" tabindex="0" style="cursor:grab;touch-action:none;flex:1 1 420px;max-width:560px" aria-label="Fehlergebirge in 3D. Ziehen oder Pfeiltasten drehen."></canvas>
      <div style="display:grid;gap:8px">
        <canvas id="${u}-karte" tabindex="0" style="cursor:crosshair" aria-label="Draufsicht. Klick oder Pfeiltasten setzen den Startpunkt."></canvas>
        <span class="hinweis-zeile">Draufsicht: Klick oder Pfeiltasten = Startpunkt</span>
      </div>
    </div>
    <div class="regler">
      <label for="${u}-eta">Lernrate η</label><input type="range" id="${u}-eta" min="-4" max="0" step="0.01" value="${Math.log10(0.04)}"><output id="${u}-eta-wert"></output>
    </div>
    <div class="eingabe-zeile">
      <button class="knopf primaer" id="${u}-los" type="button">Rollen lassen</button>
      <button class="knopf" id="${u}-schritt" type="button">Ein Schritt</button>
      <button class="knopf" id="${u}-reset" type="button">Zurück zum Start</button>
    </div>
    <div class="werte" id="${u}-werte" aria-live="polite"></div>
  </div>`;
  const c3 = el.querySelector('#' + u + '-3d'), ck = el.querySelector('#' + u + '-karte');
  const breiteFuer = () => Math.min(560, Math.max(300, (el.clientWidth || 600) - (el.clientWidth > 760 ? 220 : 24)));
  let B = breiteFuer(), H = Math.round(B * 0.66);
  let ctx = leinwand(c3, B, H);
  const K = 180;
  const kctx = leinwand(ck, K, K);
  const etaR = el.querySelector('#' + u + '-eta'), etaO = el.querySelector('#' + u + '-eta-wert');
  let land = LANDSCHAFTEN.schuessel, gitter = null, phi = 0.75, elev = 0.85;
  let start = land.start.slice(), baelle = [], laeuft = false, anim = 0, letzte = 0;
  let flaeche = null, karteBild = null;
  const N = 44;

  const eta = () => Number(Math.pow(10, Number(etaR.value)).toPrecision(2)); // Regler rastet auf 2 gültige Stellen: 0.04 statt 0.0398
  const zeigeEta = () => { etaO.textContent = fmt(eta(), 4); };

  function berechneGitter() {
    const [a0, a1, b0, b1] = land.bereich;
    const f = new Float64Array((N + 1) * (N + 1));
    let min = Infinity, max = -Infinity;
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
      const v = land.f(a0 + (a1 - a0) * i / N, b0 + (b1 - b0) * j / N);
      f[i * (N + 1) + j] = v; if (v < min) min = v; if (v > max) max = v;
    }
    gitter = { f, min, max, norm: Math.log(1 + max - min) };
  }
  const hoeheVon = v => Math.max(0, Math.min(1.15, Math.log(1 + Math.max(0, v - gitter.min)) / gitter.norm));
  function proj(u2, v2, h) {
    const x = u2 * Math.cos(phi) - v2 * Math.sin(phi);
    const y = u2 * Math.sin(phi) + v2 * Math.cos(phi);
    const S = B * 0.36;
    return [B / 2 + S * x, H * 0.56 + S * y * Math.sin(elev) - S * 0.95 * h * Math.cos(elev), y];
  }
  const normiert = (a, b) => { const [a0, a1, b0, b1] = land.bereich; return [(a - a0) / (a1 - a0) * 2 - 1, (b - b0) / (b1 - b0) * 2 - 1]; };
  function farbe(h, licht = 1) {
    const t = Math.min(1, h);
    const r = 10 + 80 * t, g = 64 - 34 * t, bl = 82 - 30 * t;
    return `rgb(${Math.round(r * licht)},${Math.round(g * licht)},${Math.round(bl * licht)})`;
  }

  // Fläche als Bild vorbereiten. grob = beim Drehen nur jeder zweite Gitterpunkt (4× weniger Vierecke), danach wieder fein.
  const off = document.createElement('canvas');
  function zeichneFlaeche(grob = false) {
    if (off.width !== c3.width || off.height !== c3.height) { off.width = c3.width; off.height = c3.height; }
    const o = off.getContext('2d');
    o.setTransform(1, 0, 0, 1, 0, 0);
    o.clearRect(0, 0, off.width, off.height);
    o.setTransform(c3.width / B, 0, 0, c3.height / H, 0, 0);
    const st = grob ? 2 : 1, M = N / st;
    const P = [];
    for (let i = 0; i <= M; i++) for (let j = 0; j <= M; j++) {
      const h = hoeheVon(gitter.f[i * st * (N + 1) + j * st]);
      P.push(proj(i / M * 2 - 1, j / M * 2 - 1, h).concat([h]));
    }
    const quads = [];
    for (let i = 0; i < M; i++) for (let j = 0; j < M; j++) {
      const a = P[i * (M + 1) + j], b = P[(i + 1) * (M + 1) + j], c = P[(i + 1) * (M + 1) + j + 1], d = P[i * (M + 1) + j + 1];
      quads.push([a, b, c, d, (a[2] + b[2] + c[2] + d[2]) / 4, (a[3] + b[3] + c[3] + d[3]) / 4, (b[3] - a[3]) - (d[3] - a[3])]);
    }
    quads.sort((p, q) => p[4] - q[4]);
    for (const q of quads) {
      o.beginPath(); o.moveTo(q[0][0], q[0][1]); o.lineTo(q[1][0], q[1][1]); o.lineTo(q[2][0], q[2][1]); o.lineTo(q[3][0], q[3][1]); o.closePath();
      o.fillStyle = farbe(q[5], 0.85 + Math.max(-0.25, Math.min(0.25, q[6] * 3 / st)));
      o.fill();
      o.strokeStyle = 'rgba(218,228,242,0.09)'; o.lineWidth = 0.6; o.stroke();
    }
    flaeche = off;
  }

  // Draufsicht: nur beim Wechsel der Landschaft neu rechnen (sie dreht sich nicht mit)
  function zeichneDraufsicht() {
    const img = kctx.createImageData(K, K);
    const [a0, a1, b0, b1] = land.bereich;
    for (let py = 0; py < K; py++) for (let px = 0; px < K; px++) {
      const h = hoeheVon(land.f(a0 + (a1 - a0) * px / (K - 1), b1 - (b1 - b0) * py / (K - 1)));
      const t = Math.min(1, h), k = (py * K + px) * 4;
      const band = (Math.floor(h * 14) % 2) ? 1 : 0.86;
      img.data[k] = (10 + 80 * t) * band; img.data[k + 1] = (64 - 34 * t) * band; img.data[k + 2] = (82 - 30 * t) * band; img.data[k + 3] = 255;
    }
    const tmp = document.createElement('canvas'); tmp.width = K; tmp.height = K; tmp.getContext('2d').putImageData(img, 0, 0);
    karteBild = tmp;
  }

  function neueBaelle() {
    baelle = VERFAHREN.filter(v => el.querySelector(`[data-v="${v.key}"]`).checked).map(v => ({
      ...v, p: start.slice(), m: [0, 0], s: [0, 0], t: 0, pfad: [start.slice()], tot: false
    }));
  }

  function schritt() {
    const lr = eta();
    for (const b of baelle) {
      if (b.tot) continue;
      const g = land.g(b.p[0], b.p[1]);
      b.t++;
      if (b.key === 'gd') { b.p[0] -= lr * g[0]; b.p[1] -= lr * g[1]; }
      else if (b.key === 'mom') { for (let i = 0; i < 2; i++) { b.m[i] = 0.9 * b.m[i] + g[i]; b.p[i] -= lr * b.m[i]; } }
      else {
        for (let i = 0; i < 2; i++) {
          b.m[i] = 0.9 * b.m[i] + 0.1 * g[i]; b.s[i] = 0.999 * b.s[i] + 0.001 * g[i] * g[i];
          const mh = b.m[i] / (1 - 0.9 ** b.t), sh = b.s[i] / (1 - 0.999 ** b.t);
          b.p[i] -= lr * mh / (Math.sqrt(sh) + 1e-8);
        }
      }
      if (!Number.isFinite(b.p[0]) || !Number.isFinite(b.p[1]) || Math.abs(b.p[0]) > 1e6 || Math.abs(b.p[1]) > 1e6) b.tot = true;
      b.pfad.push(b.p.slice());
      if (b.pfad.length > 600) b.pfad.shift();
    }
  }

  function zeichne() {
    ctx.clearRect(0, 0, B, H);
    if (flaeche) ctx.drawImage(flaeche, 0, 0, B, H);
    kctx.clearRect(0, 0, K, K);
    if (karteBild) kctx.drawImage(karteBild, 0, 0);
    const [a0, a1, b0, b1] = land.bereich;
    const zuKarte = p => [(p[0] - a0) / (a1 - a0) * (K - 1), (b1 - p[1]) / (b1 - b0) * (K - 1)];
    for (const b of baelle) {
      // Pfad 3D
      ctx.beginPath();
      b.pfad.forEach((p, i) => {
        const [nu, nv] = normiert(p[0], p[1]);
        if (Math.abs(nu) > 1.6 || Math.abs(nv) > 1.6) return;
        const q = proj(nu, nv, hoeheVon(land.f(p[0], p[1])) + 0.02);
        if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]);
      });
      ctx.strokeStyle = b.farbe; ctx.lineWidth = 1.6; ctx.globalAlpha = 0.85; ctx.stroke(); ctx.globalAlpha = 1;
      const [nu, nv] = normiert(b.p[0], b.p[1]);
      if (!b.tot && Math.abs(nu) <= 1.6 && Math.abs(nv) <= 1.6) {
        const q = proj(nu, nv, hoeheVon(land.f(b.p[0], b.p[1])) + 0.03);
        ctx.beginPath(); ctx.arc(q[0], q[1], 6.5, 0, Math.PI * 2);
        ctx.fillStyle = b.farbe; ctx.shadowColor = b.farbe; ctx.shadowBlur = 14; ctx.fill(); ctx.shadowBlur = 0;
      }
      // Pfad Karte
      kctx.beginPath();
      b.pfad.forEach((p, i) => { const q = zuKarte(p); if (i) kctx.lineTo(q[0], q[1]); else kctx.moveTo(q[0], q[1]); });
      kctx.strokeStyle = b.farbe; kctx.lineWidth = 1.4; kctx.stroke();
      const q = zuKarte(b.p);
      if (!b.tot) { kctx.beginPath(); kctx.arc(q[0], q[1], 3.5, 0, Math.PI * 2); kctx.fillStyle = b.farbe; kctx.fill(); }
    }
    const s = zuKarte(start);
    kctx.strokeStyle = FARBE.papier; kctx.lineWidth = 1; kctx.strokeRect(s[0] - 4, s[1] - 4, 8, 8);
    el.querySelector('#' + u + '-werte').innerHTML = baelle.map(b => {
      const v = land.f(b.p[0], b.p[1]);
      return `<span style="color:${b.farbe}">${b.name}: ${b.tot ? '<b>explodiert!</b> η zu groß' : `Schritt <b>${b.t}</b>, Verlust <b>${fmt(v, 5)}</b>, Ort (<b>${fmt(b.p[0], 3)}</b>, <b>${fmt(b.p[1], 3)}</b>)`}</span>`;
    }).join('') || '<span>Wähle oben mindestens ein Verfahren.</span>';
  }

  function schleife(t) {
    if (!laeuft) return;
    if (t - letzte > 45) { schritt(); letzte = t; zeichne(); }
    if (baelle.every(b => b.tot || b.t > 3000)) { stopp(); return; }
    anim = requestAnimationFrame(schleife);
  }
  const losK = el.querySelector('#' + u + '-los');
  function stopp() { laeuft = false; cancelAnimationFrame(anim); losK.textContent = 'Rollen lassen'; }
  losK.addEventListener('click', () => {
    if (laeuft) { stopp(); return; }
    if (!baelle.length) neueBaelle();
    laeuft = true; losK.textContent = 'Anhalten'; anim = requestAnimationFrame(schleife);
  });
  el.querySelector('#' + u + '-schritt').addEventListener('click', () => { if (!baelle.length) neueBaelle(); schritt(); zeichne(); });
  el.querySelector('#' + u + '-reset').addEventListener('click', () => { stopp(); neueBaelle(); zeichne(); });
  el.querySelectorAll('[data-v]').forEach(c => c.addEventListener('change', () => { stopp(); neueBaelle(); zeichne(); }));
  etaR.addEventListener('input', zeigeEta);
  el.querySelector('#' + u + '-land').addEventListener('change', e => {
    stopp(); land = LANDSCHAFTEN[e.target.value]; start = land.start.slice();
    etaR.value = Math.log10(land.eta); zeigeEta();
    berechneGitter(); zeichneFlaeche(); zeichneDraufsicht(); neueBaelle(); zeichne();
  });
  ck.addEventListener('click', e => {
    const r = ck.getBoundingClientRect();
    const [a0, a1, b0, b1] = land.bereich;
    start = [a0 + (a1 - a0) * (e.clientX - r.left) / r.width, b1 - (b1 - b0) * (e.clientY - r.top) / r.height];
    stopp(); neueBaelle(); zeichne();
  });
  // Drehen per Ziehen
  let zieht = null;
  c3.addEventListener('pointerdown', e => { zieht = { x: e.clientX, y: e.clientY, phi, elev }; c3.setPointerCapture(e.pointerId); c3.style.cursor = 'grabbing'; });
  // Höchstens ein Neuzeichnen pro Bild, egal wie viele Mausereignisse kommen
  let geplant = 0;
  const plane = () => {
    if (geplant) return;
    geplant = requestAnimationFrame(() => { geplant = 0; zeichneFlaeche(!!zieht); zeichne(); });
  };
  c3.addEventListener('pointermove', e => {
    if (!zieht) return;
    phi = zieht.phi + (e.clientX - zieht.x) * 0.01;
    elev = Math.max(0.3, Math.min(1.35, zieht.elev + (e.clientY - zieht.y) * 0.006));
    plane();
  });
  c3.addEventListener('pointerup', () => { zieht = null; c3.style.cursor = 'grab'; plane(); });
  // Tastatur: Pfeiltasten drehen das Gebirge
  c3.addEventListener('keydown', e => {
    const d = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, -0.08], ArrowDown: [0, 0.08] }[e.key];
    if (!d) return;
    e.preventDefault();
    phi += d[0];
    elev = Math.max(0.3, Math.min(1.35, elev + d[1]));
    plane();
  });
  // Tastatur: Pfeiltasten verschieben den Startpunkt in der Draufsicht
  ck.addEventListener('keydown', e => {
    const [a0, a1, b0, b1] = land.bereich;
    const sx = (a1 - a0) / 30, sy = (b1 - b0) / 30;
    const d = { ArrowLeft: [-sx, 0], ArrowRight: [sx, 0], ArrowUp: [0, sy], ArrowDown: [0, -sy] }[e.key];
    if (!d) return;
    e.preventDefault();
    start = [Math.max(a0, Math.min(a1, start[0] + d[0])), Math.max(b0, Math.min(b1, start[1] + d[1]))];
    stopp(); neueBaelle(); zeichne();
  });
  zeigeEta();
  berechneGitter(); zeichneFlaeche(); zeichneDraufsicht(); neueBaelle(); zeichne();
  // Fenster schmaler oder breiter: Leinwand neu anlegen statt verzerrt skalieren
  const beobachter = new ResizeObserver(() => {
    const nb = breiteFuer();
    if (Math.abs(nb - B) < 4) return;
    B = nb; H = Math.round(B * 0.66); ctx = leinwand(c3, B, H);
    zeichneFlaeche();
    zeichne();
  });
  beobachter.observe(el);
  return () => { cancelAnimationFrame(anim); cancelAnimationFrame(geplant); beobachter.disconnect(); };
}
