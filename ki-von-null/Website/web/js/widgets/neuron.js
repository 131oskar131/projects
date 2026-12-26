// Ein Neuron mit Reglern: Phishing-Erkennung mit drei Merkmalen.
// z = w1·x1 + w2·x2 + w3·x3 + b,  p = σ(z)
import { FARBE, leinwand, regler, verbindeRegler, fmt, eindeutig } from './gemeinsam.js';
import { sigmoid } from '../nn.js';

// 12 Mails aus L16: [Links, Drängelwörter, Absender fremd], 1 = Phishing
const X = [[0, 0, 0], [1, 0, 0], [2, 1, 0], [0, 1, 1], [3, 0, 0], [1, 1, 1], [4, 3, 1], [2, 4, 1], [5, 2, 1], [3, 3, 1], [1, 3, 1], [3, 2, 1]];
const Y = [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 0];
const MAILS = { A: [4, 3, 1], B: [0, 1, 0], C: [2, 2, 1] };

export function mount(el, { toast } = {}) {
  const u = eindeutig('neu');
  el.innerHTML = `<div class="widget">
    <div class="widget-kopf"><h3>Neuron: Ist das Phishing?</h3><p>Dreh an Eingaben, Gewichten und Bias. Alles wird sofort neu gerechnet.</p></div>
    <canvas id="${u}-bild" aria-label="Neuron mit drei Eingängen und Sigmoid-Kurve"></canvas>
    <div class="zweispaltig">
      <div class="regler">
        ${regler({ id: u + '-x1', label: 'x₁ Links', min: 0, max: 6, schritt: 1, wert: 4 })}
        ${regler({ id: u + '-x2', label: 'x₂ Drängeln', min: 0, max: 5, schritt: 1, wert: 3 })}
        ${regler({ id: u + '-x3', label: 'x₃ fremd', min: 0, max: 1, schritt: 1, wert: 1 })}
      </div>
      <div class="regler">
        ${regler({ id: u + '-w1', label: 'w₁', min: -3, max: 3, schritt: 0.05, wert: 0.8, format: v => v.toFixed(2) })}
        ${regler({ id: u + '-w2', label: 'w₂', min: -3, max: 3, schritt: 0.05, wert: 1.2, format: v => v.toFixed(2) })}
        ${regler({ id: u + '-w3', label: 'w₃', min: -3, max: 3, schritt: 0.05, wert: 2.0, format: v => v.toFixed(2) })}
        ${regler({ id: u + '-b', label: 'b', min: -10, max: 4, schritt: 0.1, wert: -6, format: v => v.toFixed(1) })}
      </div>
    </div>
    <div class="eingabe-zeile">
      <button class="knopf klein" data-mail="A" type="button">Mail A</button>
      <button class="knopf klein" data-mail="B" type="button">Mail B</button>
      <button class="knopf klein" data-mail="C" type="button">Mail C</button>
      <button class="knopf klein" id="${u}-start" type="button">Startgewichte (L13)</button>
      <button class="knopf klein" id="${u}-null" type="button">Alles auf 0</button>
      <button class="knopf klein primaer" id="${u}-lern" type="button" aria-pressed="false">Lernen lassen</button>
    </div>
    <div class="werte" id="${u}-werte"></div>
    <details class="callout callout-info"><summary class="callout-titel">Die 12 Mails aus L16 mit deinen Gewichten</summary>
      <div class="callout-inhalt"><div class="tabelle-wrap"><table><thead><tr><th>Mail</th><th>Links</th><th>Drängeln</th><th>fremd</th><th>echt</th><th>p</th><th>Urteil</th></tr></thead><tbody id="${u}-tabelle"></tbody></table></div></div>
    </details>
  </div>`;
  const canvas = el.querySelector('#' + u + '-bild');
  const hoehe = 292; // unten 40 px für die Verlustkurve beim Lernen
  let breite = 0, ctx = null;
  // Breite folgt dem Fenster (auch schmal neben dem Terminal oder am Handy)
  function passe() {
    const neu = Math.max(280, Math.min(640, (el.clientWidth || 632) - 32));
    if (Math.abs(neu - breite) < 4) return false;
    breite = neu; ctx = leinwand(canvas, breite, hoehe);
    return true;
  }
  passe();
  const f2 = v => v.toFixed(2), f1 = v => v.toFixed(1), f0 = v => String(v);
  // Die wahren Gewichte sind Kommazahlen. Die Regler zeigen sie nur an: Ihr Raster (0.05 und 0.1)
  // würde die kleinen Lernschritte sonst wegrunden, und das Lernen bliebe stehen.
  const g = { w: [0.8, 1.2, 2.0], b: -6 };
  const R = {};
  for (const [k, f] of [['x1', f0], ['x2', f0], ['x3', f0]]) R[k] = verbindeRegler(el, u + '-' + k, f, zeichne);
  for (const [k, f, j] of [['w1', f2, 0], ['w2', f2, 1], ['w3', f2, 2], ['b', f1, -1]]) {
    R[k] = verbindeRegler(el, u + '-' + k, f, v => { if (j < 0) g.b = v; else g.w[j] = v; vonNull = false; zeichne(); });
  }
  function setzeGewichte(w, b) {
    g.w = w.slice(); g.b = b;
    [['w1', w[0], f2], ['w2', w[1], f2], ['w3', w[2], f2], ['b', b, f1]].forEach(([k, v, f]) => {
      R[k].wert = v;
      el.querySelector('#' + u + '-' + k + '-wert').textContent = f(v);
    });
  }
  // vonNull: Lauf begann bei „Alles auf 0“ wie in L16. Nur dann passt der Verlust nach 1000 Schritten zu K2.
  let lernt = false, schritte = 0, verlauf = [], anim = 0, vonNull = false;

  function zustand() {
    const w = g.w.slice(), b = g.b, x = [R.x1.wert, R.x2.wert, R.x3.wert];
    const z = w[0] * x[0] + w[1] * x[1] + w[2] * x[2] + b;
    return { w, b, x, z, p: sigmoid(z) };
  }

  function datensatz(w, b) {
    let verlust = 0, richtig = 0;
    const p = X.map((x, i) => {
      const q = sigmoid(w[0] * x[0] + w[1] * x[1] + w[2] * x[2] + b);
      const qc = Math.min(Math.max(q, 1e-12), 1 - 1e-12);
      verlust += -(Y[i] * Math.log(qc) + (1 - Y[i]) * Math.log(1 - qc));
      if ((q > 0.5) === (Y[i] === 1)) richtig++;
      return q;
    });
    return { p, verlust: verlust / X.length, richtig };
  }

  function zeichne() {
    const s = zustand();
    ctx.clearRect(0, 0, breite, hoehe);
    const eng = breite < 420; // schmal: Eingänge weiter links, Summe weiter rechts, kleinere Schrift
    const ex = eng ? 40 : 70, sx = breite * (eng ? 0.5 : 0.42), sy = 125;
    const ys = [55, 125, 195];
    const klein = eng ? '10px ui-monospace, Menlo, monospace' : '11px ui-monospace, Menlo, monospace';
    const namen = ['Links', 'Drängeln', 'fremd'];
    for (let i = 0; i < 3; i++) {
      const w = s.w[i];
      ctx.strokeStyle = w >= 0 ? FARBE.signal : FARBE.gradient;
      ctx.globalAlpha = 0.35 + Math.min(Math.abs(w) / 3, 1) * 0.65;
      ctx.lineWidth = 1 + Math.abs(w) * 2.2;
      ctx.beginPath(); ctx.moveTo(ex + 16, ys[i]); ctx.lineTo(sx - 24, sy); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = FARBE.nebel; ctx.font = klein;
      const mx = ex + (eng ? 24 : 30), my = ys[i] + (i === 0 ? -10 : i === 1 ? -8 : 20);
      ctx.fillText('w' + (i + 1) + ' = ' + w.toFixed(2), mx, my);
      ctx.beginPath(); ctx.arc(ex, ys[i], 16, 0, Math.PI * 2);
      ctx.fillStyle = FARBE.platine; ctx.fill(); ctx.strokeStyle = FARBE.bahnHell; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = FARBE.papier; ctx.textAlign = 'center'; ctx.font = '600 12px ui-monospace, Menlo, monospace';
      ctx.fillText(String(s.x[i]), ex, ys[i] + 4);
      ctx.fillStyle = FARBE.nebel; ctx.font = '11px ui-monospace, Menlo, monospace';
      ctx.fillText(namen[i], ex - 2, ys[i] + 32);
      ctx.textAlign = 'left';
    }
    // Summenknoten
    ctx.beginPath(); ctx.arc(sx, sy, 24, 0, Math.PI * 2);
    ctx.fillStyle = FARBE.platine; ctx.fill(); ctx.strokeStyle = FARBE.signal; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = FARBE.papier; ctx.textAlign = 'center'; ctx.font = '600 12px ui-monospace, Menlo, monospace';
    ctx.fillText('Σ+b', sx, sy - 2); ctx.font = '11px ui-monospace, Menlo, monospace'; ctx.fillStyle = FARBE.nebel;
    // schmal: z unter den Knoten, sonst ragt die Zahl über den Kreis
    ctx.fillText('z=' + s.z.toFixed(2), sx, eng ? sy + 40 : sy + 13); ctx.textAlign = 'left';
    // Sigmoid-Kurve
    const gx = sx + (eng ? 36 : 50), gw = breite - gx - 16, gy = 30, gh = 180;
    ctx.strokeStyle = FARBE.bahn; ctx.lineWidth = 1;
    ctx.strokeRect(gx, gy, gw, gh);
    ctx.beginPath(); ctx.moveTo(gx, gy + gh / 2); ctx.lineTo(gx + gw, gy + gh / 2); ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i <= 100; i++) {
      const z = -8 + 16 * i / 100, px = gx + gw * i / 100, py = gy + gh * (1 - sigmoid(z));
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.strokeStyle = FARBE.nebel; ctx.lineWidth = 1.5; ctx.stroke();
    const zc = Math.max(-8, Math.min(8, s.z));
    const px = gx + gw * (zc + 8) / 16, py = gy + gh * (1 - s.p);
    ctx.setLineDash([3, 4]); ctx.strokeStyle = FARBE.bahnHell;
    ctx.beginPath(); ctx.moveTo(px, gy + gh); ctx.lineTo(px, py); ctx.lineTo(gx, py); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fillStyle = s.p > 0.5 ? FARBE.gradient : FARBE.mint; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 12; ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = FARBE.nebel; ctx.font = '11px ui-monospace, Menlo, monospace';
    ctx.fillText('σ(z)', gx + 4, gy + 12);
    ctx.fillText('z: −8 … 8', gx + 2, gy + gh + 14);
    ctx.fillStyle = FARBE.papier; ctx.font = `600 ${breite < 400 ? 12 : 15}px ui-monospace, Menlo, monospace`;
    ctx.textAlign = 'right';
    ctx.fillText((s.p * 100).toFixed(1) + ' % Phishing', breite - 8, 240);
    ctx.textAlign = 'left';
    ctx.beginPath(); ctx.moveTo(sx + 24, sy); ctx.lineTo(gx, sy); ctx.strokeStyle = FARBE.signal; ctx.lineWidth = 1.5; ctx.stroke();

    const d = datensatz(s.w, s.b);
    el.querySelector('#' + u + '-werte').innerHTML =
      `<span>z = <b>${s.z.toFixed(3)}</b></span><span>p = σ(z) = <b>${s.p.toFixed(6)}</b></span>` +
      `<span>12 Mails: <b>${d.richtig}/12</b> richtig</span><span>Verlust = <b>${fmt(d.verlust, 4)}</b></span>` +
      (schritte ? `<span>Lernschritte: <b>${schritte}</b></span>` : '');
    el.querySelector('#' + u + '-tabelle').innerHTML = X.map((x, i) => `<tr><td>${i + 1}</td><td>${x[0]}</td><td>${x[1]}</td><td>${x[2]}</td><td>${Y[i] ? 'Phishing' : 'echt'}</td><td>${d.p[i].toFixed(3)}</td><td>${(d.p[i] > 0.5) === (Y[i] === 1) ? '✓' : '✗'}</td></tr>`).join('');
    zeichneVerlauf();
  }

  // Verlustkurve in einem eigenen Streifen unten, über die ganze Breite
  function zeichneVerlauf() {
    const gx = 16, gy = 252, gw = breite - 32, gh = 24;
    ctx.fillStyle = FARBE.nebel; ctx.font = '10px ui-monospace, Menlo, monospace';
    if (!verlauf.length) { ctx.fillText('Verlust beim Lernen: erscheint mit „Lernen lassen“', gx, gy + gh + 12); return; }
    const max = Math.max(...verlauf), min = Math.min(...verlauf);
    ctx.beginPath();
    verlauf.forEach((v, i) => {
      const px = gx + gw * i / Math.max(1, verlauf.length - 1), py = gy + gh * (1 - (v - min) / Math.max(1e-9, max - min));
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    });
    ctx.strokeStyle = FARBE.bernstein; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = FARBE.nebel; ctx.font = '10px ui-monospace, Menlo, monospace';
    ctx.fillText('Verlust beim Lernen: ' + fmt(verlauf[0], 3) + ' → ' + fmt(verlauf[verlauf.length - 1], 3), gx, gy + gh + 12);
  }

  function lernSchritt() {
    // Gradientenabstieg auf den 12 Mails (Lernrate 0.1), 10 Schritte pro Bild, mit den echten Kommazahlen
    let w = g.w.slice(), b = g.b;
    for (let k = 0; k < 10; k++) {
      const gw = [0, 0, 0]; let gb = 0;
      X.forEach((x, i) => {
        const fehler = sigmoid(w[0] * x[0] + w[1] * x[1] + w[2] * x[2] + b) - Y[i];
        for (let j = 0; j < 3; j++) gw[j] += fehler * x[j] / X.length;
        gb += fehler / X.length;
      });
      w = w.map((v, j) => v - 0.1 * gw[j]); b -= 0.1 * gb; schritte++;
    }
    setzeGewichte(w.map(v => Math.max(-3, Math.min(3, v))), Math.max(-10, Math.min(4, b)));
    verlauf.push(datensatz(g.w, g.b).verlust);
    if (verlauf.length > 300) verlauf.shift();
    zeichne();
    // Bei 1000 Schritten kurz anhalten: Der Verlust lässt sich dann mit L16 vergleichen
    if (schritte === 1000) {
      setzeLernen(false);
      const v = fmt(datensatz(g.w, g.b).verlust, 6);
      if (toast) toast(vonNull
        ? '1000 Lernschritte von 0 aus: Verlust ' + v + ', wie in L16. „Lernen lassen“ macht weiter.'
        : '1000 Lernschritte: Verlust ' + v + '. L16 startet bei 0: Für den Vergleich erst „Alles auf 0“ drücken.', 'gut', 6000);
      return;
    }
    if (lernt) anim = requestAnimationFrame(lernSchritt);
  }

  const lernKnopf = el.querySelector('#' + u + '-lern');
  function setzeLernen(an) {
    lernt = an;
    lernKnopf.setAttribute('aria-pressed', String(lernt));
    lernKnopf.textContent = lernt ? 'Lernen anhalten' : 'Lernen lassen';
    cancelAnimationFrame(anim);
    if (lernt) anim = requestAnimationFrame(lernSchritt);
  }
  lernKnopf.addEventListener('click', () => setzeLernen(!lernt));
  el.querySelectorAll('[data-mail]').forEach(k => k.addEventListener('click', () => {
    const m = MAILS[k.dataset.mail];
    R.x1.wert = m[0]; R.x2.wert = m[1]; R.x3.wert = m[2]; zeichne();
  }));
  el.querySelector('#' + u + '-start').addEventListener('click', () => {
    setzeGewichte([0.8, 1.2, 2.0], -6); schritte = 0; verlauf = []; vonNull = false; zeichne();
  });
  el.querySelector('#' + u + '-null').addEventListener('click', () => {
    setzeGewichte([0, 0, 0], 0); schritte = 0; verlauf = []; vonNull = true; zeichne();
  });
  zeichne();
  const beobachter = new ResizeObserver(() => { if (passe()) zeichne(); });
  beobachter.observe(el);
  return () => { cancelAnimationFrame(anim); beobachter.disconnect(); };
}
