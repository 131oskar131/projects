// Echte Rechnungen im Browser: MLP (Ziffern) und Mini-GPT (Vorwärtslauf), Sampling.
// Gleiche Architektur wie im Kurs (KI Bauplan): Pre-LayerNorm, ReLU-MLP, gelernte Positionen.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function softmax(z) {
  let m = -Infinity;
  for (const v of z) if (v > m) m = v;
  const out = new Float64Array(z.length);
  let s = 0;
  for (let i = 0; i < z.length; i++) { const e = z[i] === -Infinity ? 0 : Math.exp(z[i] - m); out[i] = e; s += e; }
  for (let i = 0; i < z.length; i++) out[i] /= s;
  return out;
}

export function sigmoid(z) { return 1 / (1 + Math.exp(-z)); }

function alsF64(a) { return a instanceof Float64Array ? a : Float64Array.from(a); }

function linear(x, L, din, W, b, dout) {
  const y = new Float64Array(L * dout);
  for (let t = 0; t < L; t++) {
    const yo = t * dout, xo = t * din;
    if (b) for (let j = 0; j < dout; j++) y[yo + j] = b[j];
    for (let i = 0; i < din; i++) {
      const xv = x[xo + i];
      if (xv === 0) continue;
      const wo = i * dout;
      for (let j = 0; j < dout; j++) y[yo + j] += xv * W[wo + j];
    }
  }
  return y;
}

function layernorm(x, L, d, g, b) {
  const y = new Float64Array(L * d);
  for (let t = 0; t < L; t++) {
    const o = t * d;
    let mu = 0;
    for (let i = 0; i < d; i++) mu += x[o + i];
    mu /= d;
    let v = 0;
    for (let i = 0; i < d; i++) { const q = x[o + i] - mu; v += q * q; }
    v /= d;
    const s = Math.sqrt(v + 1e-5);
    for (let i = 0; i < d; i++) y[o + i] = ((x[o + i] - mu) / s) * g[i] + b[i];
  }
  return y;
}

// ---------------------------------------------------------------- MLP (Ziffern)
export function baueMLP(arrays) {
  const schichten = [];
  for (let i = 1; arrays['W' + i]; i++) {
    const W = arrays['W' + i], b = arrays['b' + i];
    if (!b) throw new Error('Im Modell fehlt b' + i + '.');
    schichten.push({ W: alsF64(W.daten), b: alsF64(b.daten), din: W.form[0], dout: W.form[1] });
  }
  if (!schichten.length) throw new Error('Keine Gewichte W1, b1, … gefunden. Namen laut KI Bauplan prüfen.');
  if (schichten[0].din !== 784) throw new Error('W1 muss 784 Zeilen haben (28×28 Pixel), hat aber ' + schichten[0].din + '.');
  return schichten;
}

export function mlpVorwaerts(schichten, x) {
  let h = alsF64(x);
  const aktivierungen = [];
  schichten.forEach((s, i) => {
    h = linear(h, 1, s.din, s.W, s.b, s.dout);
    if (i < schichten.length - 1) {
      for (let j = 0; j < h.length; j++) if (h[j] < 0) h[j] = 0;
      aktivierungen.push(h);
    }
  });
  return { wahrscheinlichkeiten: softmax(h), logits: h, aktivierungen };
}

// ---------------------------------------------------------------- Mini-GPT
const PFLICHT = ['ln1_g', 'ln1_b', 'Wq', 'Wk', 'Wv', 'Wo', 'bo', 'ln2_g', 'ln2_b', 'W1', 'b1', 'W2', 'b2'];

function skalar(a) { return a ? Number(a.daten[0]) : undefined; }

export function baueGPT(arrays) {
  for (const k of ['tok_emb', 'pos_emb', 'lnf_g', 'lnf_b', 'W_out', 'b_out', 'vocab']) {
    if (!arrays[k]) throw new Error('Im Modell fehlt „' + k + '“. Namen laut KI Bauplan prüfen.');
  }
  const V = arrays.tok_emb.form[0], d = arrays.tok_emb.form[1], T = arrays.pos_emb.form[0];
  let nLayer = skalar(arrays.n_layer);
  if (nLayer === undefined) { nLayer = 0; while (arrays['b' + nLayer + '_Wq']) nLayer++; }
  const nHead = skalar(arrays.n_head) || 1;
  if (d % nHead) throw new Error('d = ' + d + ' ist nicht durch n_head = ' + nHead + ' teilbar.');
  const bloecke = [];
  for (let i = 0; i < nLayer; i++) {
    const b = {};
    for (const k of PFLICHT) {
      const a = arrays['b' + i + '_' + k];
      if (!a) throw new Error('Im Modell fehlt „b' + i + '_' + k + '“.');
      b[k] = alsF64(a.daten);
    }
    bloecke.push(b);
  }
  const vocab = arrays.vocab.daten.map(String);
  if (vocab.length !== V) throw new Error('vocab hat ' + vocab.length + ' Zeichen, tok_emb aber ' + V + ' Zeilen.');
  const stoi = new Map(vocab.map((c, i) => [c, i]));
  let anzahl = 0;
  for (const [k, a] of Object.entries(arrays)) if (!['vocab', 'n_layer', 'n_head', 'block_size'].includes(k)) anzahl += a.daten.length;
  return {
    V, d, T, nLayer, nHead, vocab, stoi, parameter: anzahl,
    tok: alsF64(arrays.tok_emb.daten), pos: alsF64(arrays.pos_emb.daten),
    lnf_g: alsF64(arrays.lnf_g.daten), lnf_b: alsF64(arrays.lnf_b.daten),
    Wout: alsF64(arrays.W_out.daten), bout: alsF64(arrays.b_out.daten), bloecke
  };
}

export function kodiere(m, text) {
  const leer = m.stoi.has(' ') ? m.stoi.get(' ') : 0;
  return Array.from(text, c => (m.stoi.has(c) ? m.stoi.get(c) : leer));
}

export function dekodiere(m, ids) { return ids.map(i => m.vocab[i]).join(''); }

// Ein Attention-Kopf (kausal): für jede Position t ab t0 die Gewichte über s ≤ t und die gewichtete Summe der v.
// A bekommt die Gewichte, wenn es groß genug ist (für die Heatmap).
function kopf(q, k, v, o, A, zeile, t0, L, d, ho, dh, skala) {
  const mitA = A.length > 0;
  for (let t = t0; t < L; t++) {
    const qo = (t - t0) * d + ho;
    let mx = -Infinity;
    for (let s = 0; s <= t; s++) {
      const ko = s * d + ho;
      let sc = 0;
      for (let j = 0; j < dh; j++) sc += q[qo + j] * k[ko + j];
      sc *= skala; zeile[s] = sc; if (sc > mx) mx = sc;
    }
    let sum = 0;
    for (let s = 0; s <= t; s++) { const e = Math.exp(zeile[s] - mx); zeile[s] = e; sum += e; }
    for (let s = 0; s <= t; s++) {
      const w = zeile[s] / sum, vo = s * d + ho;
      if (mitA) A[t * L + s] = w;
      for (let j = 0; j < dh; j++) o[qo + j] += w * v[vo + j];
    }
  }
}

// Vorwärtslauf über die letzten ≤ T Zeichen. Liefert Logits der letzten Position und optional Attention.
// Ohne Heatmap rechnet der letzte Block nur die letzte Position fertig: gleiche Zahlen, etwa doppelt so schnell.
// aus schaltet zum Vergleich ein Bauteil ab: pos (Positionen), kopf (nur Kopf 0), ln (LayerNorm in den Blöcken), res (Residuals).
export function gptVorwaerts(m, ids, mitAttention = false, aus = {}) {
  const ctx = ids.slice(-m.T);
  const L = ctx.length, d = m.d, H = m.nHead, dh = d / H, skala = 1 / Math.sqrt(dh);
  let x = new Float64Array(L * d);
  for (let t = 0; t < L; t++) {
    const to = ctx[t] * d, po = t * d;
    for (let i = 0; i < d; i++) x[t * d + i] = m.tok[to + i] + (aus.pos ? 0 : m.pos[po + i]);
  }
  const attention = [];
  const nB = m.bloecke.length;
  for (let bi = 0; bi < nB; bi++) {
    const b = m.bloecke[bi];
    const t0 = !mitAttention && bi === nB - 1 ? L - 1 : 0; // erste Position, die eine Ausgabe braucht
    const R = L - t0;
    const a = aus.ln ? x.slice() : layernorm(x, L, d, b.ln1_g, b.ln1_b);
    const k = linear(a, L, d, b.Wk, null, d), v = linear(a, L, d, b.Wv, null, d);
    const q = linear(a.subarray(t0 * d), R, d, b.Wq, null, d);
    const o = new Float64Array(R * d);
    const schicht = [];
    const zeile = new Float64Array(L);
    for (let h = 0; h < (aus.kopf ? 1 : H); h++) {
      const A = new Float64Array(mitAttention ? L * L : 0);
      kopf(q, k, v, o, A, zeile, t0, L, d, h * dh, dh, skala);
      if (mitAttention) schicht.push(A);
    }
    if (mitAttention) attention.push(schicht);
    const proj = linear(o, R, d, b.Wo, b.bo, d);
    const xn = t0 ? x.slice(t0 * d) : x;
    for (let i = 0; i < xn.length; i++) xn[i] = (aus.res ? 0 : xn[i]) + proj[i];
    const n2 = aus.ln ? xn.slice() : layernorm(xn, R, d, b.ln2_g, b.ln2_b);
    const hid = linear(n2, R, d, b.W1, b.b1, 4 * d);
    for (let i = 0; i < hid.length; i++) if (hid[i] < 0) hid[i] = 0;
    const mlp = linear(hid, R, 4 * d, b.W2, b.b2, d);
    for (let i = 0; i < xn.length; i++) xn[i] = (aus.res ? 0 : xn[i]) + mlp[i];
    x = xn;
  }
  const Lx = x.length / d;
  const letzte = layernorm(x.subarray((Lx - 1) * d, Lx * d), 1, d, m.lnf_g, m.lnf_b);
  const logits = linear(letzte, 1, d, m.Wout, m.bout, m.V);
  return { logits, attention, kontext: ctx };
}

export function stichprobe(logits, temperatur, topK, rng) {
  const z = new Float64Array(logits.length);
  for (let i = 0; i < z.length; i++) z[i] = logits[i] / Math.max(temperatur, 1e-6);
  if (topK > 0 && topK < z.length) {
    const sortiert = Array.from(z).sort((a, b) => b - a);
    const grenze = sortiert[topK - 1];
    for (let i = 0; i < z.length; i++) if (z[i] < grenze) z[i] = -Infinity;
  }
  const p = softmax(z);
  let r = rng(), kum = 0;
  for (let i = 0; i < p.length; i++) { kum += p[i]; if (r < kum) return { id: i, p }; }
  return { id: p.length - 1, p };
}

export function argmax(a) {
  let bi = 0;
  for (let i = 1; i < a.length; i++) if (a[i] > a[bi]) bi = i;
  return bi;
}
