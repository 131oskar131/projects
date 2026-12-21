// Gemeinsame Bausteine der Widgets.
export const FARBE = {
  tinte: '#070b13', platine: '#0d1522', platine2: '#121d2e', bahn: '#1c2a40', bahnHell: '#2b3e5d',
  papier: '#dae4f2', nebel: '#8798b6', signal: '#49e6ff', gradient: '#ff5c7c', bernstein: '#ffc34d', mint: '#5bf5a9'
};

export function html(el, inhalt) { el.innerHTML = inhalt; return el; }

// Canvas scharf auf Retina: interne Auflösung = CSS-Größe × devicePixelRatio
export function leinwand(canvas, breite, hoehe, optionen) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(breite * dpr);
  canvas.height = Math.round(hoehe * dpr);
  canvas.style.width = breite + 'px';
  canvas.style.aspectRatio = breite + ' / ' + hoehe;
  const ctx = canvas.getContext('2d', optionen);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

export function zeichen(c) {
  if (c === ' ') return '␣';
  if (c === '\n') return '↵';
  return c;
}

export function fmt(x, stellen = 3) {
  if (!Number.isFinite(x)) return String(x);
  if (x !== 0 && (Math.abs(x) < 1e-3 || Math.abs(x) >= 1e5)) return x.toExponential(2);
  return x.toFixed(stellen);
}

// Regler-Zeile: <label> <input range> <output>
export function regler({ id, label, min, max, schritt, wert, format = v => v }) {
  return `<label for="${id}">${label}</label><input type="range" id="${id}" min="${min}" max="${max}" step="${schritt}" value="${wert}"><output for="${id}" id="${id}-wert">${format(Number(wert))}</output>`;
}

export function verbindeRegler(wurzel, id, format, beiAenderung) {
  const r = wurzel.querySelector('#' + id), o = wurzel.querySelector('#' + id + '-wert');
  const neu = () => { o.textContent = format(Number(r.value)); beiAenderung(Number(r.value)); };
  r.addEventListener('input', neu);
  return {
    get wert() { return Number(r.value); },
    set wert(v) { r.value = v; o.textContent = format(Number(r.value)); }
  };
}

let zaehler = 0;
export function eindeutig(praefix) { zaehler++; return praefix + '-' + zaehler; }

export function balken(wurzel, eintraege, { oben = -1, gezogen = -1 } = {}) {
  wurzel.innerHTML = eintraege.map((e, i) => `<div class="balken-zeile${i === oben ? ' top' : ''}${i === gezogen ? ' gezogen' : ''}">
    <span>${e.label}</span><span class="spur"><span class="fuell" style="width:${(Math.max(0, Math.min(1, e.p)) * 100).toFixed(1)}%"></span></span><span>${(e.p * 100).toFixed(1)} %</span></div>`).join('');
}

// Wartet auf das nächste Bild (für flüssige Animationen ohne Blockieren)
export function naechstesBild() { return new Promise(r => requestAnimationFrame(r)); }
