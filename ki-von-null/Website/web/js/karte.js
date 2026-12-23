// Level-Karte: der Kurs als neuronales Netz. Module = Schichten, Lektionen = Neuronen,
// Bosse = Sechsecke. Der helle Pfad ist deine Reihenfolge, das Signal fließt bis zu dir.
import { esc } from './md.js';

const NS = 'http://www.w3.org/2000/svg';
const STATUS_TEXT = { fertig: ', geschafft', kurz: ', nur Kurzversion', geliehen: ', geliehen' };

function el(tag, attrs = {}, eltern) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (eltern) eltern.appendChild(e);
  return e;
}

function sechseck(cx, cy, r) {
  const p = [];
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 6 + i * Math.PI / 3;
    p.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1));
  }
  return p.join(' ');
}

// schmal = halbes Fenster: Module untereinander statt nebeneinander, größere Schrift
export function zeichneKarte(rahmen, module, status, aktuelleId, schmal = false) {
  rahmen.innerHTML = '';
  const maxN = Math.max(...module.map(m => m.lektionen.length));
  const pos = new Map();
  const titel = [];
  let breite, hoehe;
  if (!schmal) {
    breite = 1360;
    const dy = 46, oben = 54, rand = 64;
    hoehe = oben + maxN * dy + 24;
    const schritt = (breite - 2 * rand) / Math.max(1, module.length - 1);
    module.forEach((m, i) => {
      const x = rand + i * schritt;
      const y0 = oben + (maxN - m.lektionen.length) * dy / 2 + dy / 2;
      m.lektionen.forEach((l, j) => pos.set(l.id, { x, y: y0 + j * dy, spalte: i }));
      titel.push({ x, y: 22, anker: 'middle', zeilen: ['M' + m.nr, m.name] });
    });
  } else {
    breite = 720;
    const zeile = 92, oben = 8, rand = 44;
    const dx = (breite - 2 * rand) / Math.max(1, maxN - 1);
    hoehe = oben + module.length * zeile + 8;
    module.forEach((m, i) => {
      const y = oben + i * zeile + 62;
      const x0 = rand + (maxN - m.lektionen.length) * dx / 2;
      m.lektionen.forEach((l, j) => pos.set(l.id, { x: x0 + j * dx, y, spalte: i }));
      // Schmale Karte zeigt nur Kürzel in den Knoten: Titel der aktuellen Lektion in die Modulzeile
      const akt = m.lektionen.find(l => l.id === aktuelleId);
      titel.push({ x: 16, y: y - 32, anker: 'start', zeilen: ['M' + m.nr + ' ' + m.name + (akt ? ' · du bist hier: ' + akt.id + ' ' + (akt.titel || '') : '')] });
    });
  }
  const svg = el('svg', { viewBox: `0 0 ${breite} ${hoehe}`, class: 'karte' + (schmal ? ' schmal' : ''), role: 'img', 'aria-label': 'Level-Karte aller Lektionen' }, rahmen);

  // 1) feines Netz zwischen benachbarten Schichten
  const netz = el('g', { 'aria-hidden': 'true' }, svg);
  for (let i = 0; i + 1 < module.length; i++) {
    for (const a of module[i].lektionen) for (const b of module[i + 1].lektionen) {
      const p = pos.get(a.id), q = pos.get(b.id);
      el('line', { x1: p.x, y1: p.y, x2: q.x, y2: q.y, class: 'netz' }, netz);
    }
  }

  // 2) Lernpfad
  const reihe = module.flatMap(m => m.lektionen);
  const pfade = el('g', { 'aria-hidden': 'true' }, svg);
  const aktIndex = reihe.findIndex(l => l.id === aktuelleId);
  for (let k = 0; k + 1 < reihe.length; k++) {
    const p = pos.get(reihe[k].id), q = pos.get(reihe[k + 1].id);
    let d;
    if (p.spalte === q.spalte) d = `M${p.x},${p.y} L${q.x},${q.y}`;
    else if (schmal) {
      const my = (p.y + q.y) / 2;
      d = `M${p.x},${p.y} C${p.x},${my} ${q.x},${my} ${q.x},${q.y}`;
    } else {
      const mx = (p.x + q.x) / 2;
      d = `M${p.x},${p.y} C${mx},${p.y} ${mx},${q.y} ${q.x},${q.y}`;
    }
    const fertig = status(reihe[k].id) === 'fertig';
    el('path', { d, class: 'pfad' + (fertig ? ' fertig' : '') }, pfade);
    if (k + 1 === aktIndex && fertig) el('path', { d, class: 'pfad fluss' }, pfade);
  }

  // 3) Modul-Titel
  module.forEach((m, i) => {
    const aktiv = m.lektionen.some(l => l.id === aktuelleId);
    const tp = titel[i];
    tp.zeilen.forEach((z, k) => {
      const t = el('text', { x: tp.x, y: tp.y + k * 14, 'text-anchor': tp.anker, class: 'modul-titel' + (aktiv ? ' aktiv' : '') }, svg);
      t.textContent = z;
    });
  });

  // 4) Knoten
  const tipp = document.createElement('div');
  tipp.className = 'karte-tipp';
  rahmen.appendChild(tipp);
  for (const l of reihe) {
    const p = pos.get(l.id);
    const st = status(l.id);
    const klassen = ['knoten', l.art === 'boss' ? 'boss' : '', st, l.id === aktuelleId ? 'jetzt' : ''].filter(Boolean).join(' ');
    const a = el('a', { href: '#/l/' + l.id, class: klassen, style: `animation-delay:${p.spalte * 70}ms`, 'aria-label': `${l.id} ${l.titel}${STATUS_TEXT[st] || ''}` }, svg);
    if (l.id === aktuelleId) {
      if (l.art === 'boss') el('polygon', { points: sechseck(p.x, p.y, 21), class: 'halo' }, a);
      else el('circle', { cx: p.x, cy: p.y, r: 19, class: 'halo' }, a);
    }
    const strich = st === 'kurz' ? { 'stroke-dasharray': '4 3' } : st === 'geliehen' ? { 'stroke-dasharray': '2 3' } : {};
    if (l.art === 'boss') el('polygon', { points: sechseck(p.x, p.y, 19), ...strich }, a);
    else el('circle', { cx: p.x, cy: p.y, r: 16, ...strich }, a);
    const t = el('text', { x: p.x, y: p.y + 0.5 }, a);
    t.textContent = l.id;
    const zeige = () => {
      tipp.innerHTML = `<b>${esc(l.id)} · ${esc(l.titel)}</b><span>${esc(l.minuten || '?')} Min · ${esc(l.aufgabe || '')}${esc(STATUS_TEXT[st] || '').replace(/^,/, ' ·')}</span>`;
      const r = rahmen.getBoundingClientRect();
      const skala = r.width / breite;
      let x = p.x * skala + 14, y = p.y * skala + 14;
      if (x > r.width - 270) x = p.x * skala - 270;
      tipp.style.left = x + 'px';
      tipp.style.top = y + 'px';
      tipp.classList.add('sichtbar');
    };
    a.addEventListener('mouseenter', zeige);
    a.addEventListener('focus', zeige);
    a.addEventListener('mouseleave', () => tipp.classList.remove('sichtbar'));
    a.addEventListener('blur', () => tipp.classList.remove('sichtbar'));
  }
  return svg;
}

// Ersatz für kleine Bildschirme: Module als Listen
export function modulListe(module, status, aktuelleId) {
  return '<div class="modul-liste">' + module.map(m => `<section><h3>M${m.nr} ${esc(m.name)}</h3><div class="chips">` +
    m.lektionen.map(l => {
      const st = status(l.id);
      const kl = ['chip', l.art === 'boss' ? 'boss' : '', st, l.id === aktuelleId ? 'id jetzt' : ''].filter(Boolean).join(' ');
      return `<a class="${kl}" href="#/l/${l.id}" aria-label="${esc(l.id + ' ' + l.titel + (STATUS_TEXT[st] || '') + (l.id === aktuelleId ? ', du bist hier' : ''))}">${esc(l.id)} <span class="chip-titel">${esc(l.titel || '')}</span></a>`;
    }).join('') + '</div></section>').join('') + '</div>';
}
