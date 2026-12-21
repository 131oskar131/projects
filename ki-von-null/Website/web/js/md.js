// Eigener Markdown-Renderer für die Obsidian-Notizen des Kurses (keine fremden Bibliotheken).
// Unterstützt: Frontmatter, Überschriften, Absätze, Listen, Aufgabenlisten, Tabellen,
// Codeblöcke, Callouts (auch einklappbar), Wiki-Links, Einbettungen, Hervorhebungen.

export function parseFrontmatter(text) {
  const daten = {};
  if (!text.startsWith('---')) return { daten, rumpf: text };
  const ende = text.indexOf('\n---', 3);
  if (ende < 0) return { daten, rumpf: text };
  for (const zeile of text.slice(3, ende).split('\n')) {
    const m = zeile.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (m) daten[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
  }
  const rest = text.slice(ende + 4).replace(/^\r?\n/, '');
  return { daten, rumpf: rest };
}

export function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function slug(text) {
  return String(text).toLowerCase()
    .replace(/[äÄ]/g, 'ae').replace(/[öÖ]/g, 'oe').replace(/[üÜ]/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

// ---------------------------------------------------------------- Inline
function inline(text, ctx) {
  // Code-Spans zuerst schützen
  const codes = [];
  text = text.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
  text = esc(text);
  // Einbettungen ![[datei]]
  text = text.replace(/!\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g, (_, ziel, alt) => {
    const src = ctx.bildpfad ? ctx.bildpfad(ziel.trim()) : ziel;
    return `<img class="md-bild" src="${src}" alt="${alt ? alt : esc(ziel)}" loading="lazy">`;
  });
  // Wiki-Links [[Ziel#Abschnitt|Text]]
  text = text.replace(/\[\[([^\]|#]+)(#[^\]|]*)?(?:\|([^\]]*))?\]\]/g, (_, ziel, anker, txt) => {
    const t = (txt || ziel).trim();
    const href = ctx.link ? ctx.link(ziel.trim(), anker ? anker.slice(1) : '') : '#';
    const klasse = href === null ? 'wikilink tot' : 'wikilink';
    return `<a class="${klasse}" href="${href || '#'}">${t}</a>`;
  });
  // Markdown-Links [Text](url)
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, url) => {
    const extern = /^https?:/.test(url);
    return `<a href="${url}"${extern ? ' target="_blank" rel="noopener noreferrer"' : ''}>${t}</a>`;
  });
  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, '$1<em>$2</em>');
  text = text.replace(/==([^=]+)==/g, '<mark>$1</mark>');
  text = text.replace(/~~([^~]+)~~/g, '<del>$1</del>');
  text = text.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[+i])}</code>`);
  return text;
}

// ---------------------------------------------------------------- Blöcke
const CALLOUT_ALIAS = {
  summary: 'abstract', tldr: 'abstract', hint: 'tip', important: 'tip', check: 'success', done: 'success',
  help: 'question', faq: 'question', caution: 'warning', attention: 'warning', fail: 'failure',
  missing: 'failure', error: 'danger', cite: 'quote'
};

export function renderMarkdown(text, ctx = {}) {
  text = text.replace(/\r\n?/g, '\n').replace(/<!--[\s\S]*?-->/g, '');
  return bloecke(text.split('\n'), ctx);
}

function bloecke(zeilen, ctx) {
  let html = '';
  let i = 0;
  const n = zeilen.length;
  while (i < n) {
    const z = zeilen[i];
    if (/^\s*$/.test(z)) { i++; continue; }
    // Codeblock
    let m = z.match(/^(\s*)```\s*([\w-]*)\s*$/);
    if (m) {
      const sprache = m[2] || 'text';
      const inhalt = [];
      i++;
      while (i < n && !/^\s*```\s*$/.test(zeilen[i])) { inhalt.push(zeilen[i]); i++; }
      i++;
      html += codeblock(sprache, inhalt.join('\n'));
      continue;
    }
    // Überschrift
    m = z.match(/^(#{1,6})\s+(.*)$/);
    if (m) {
      const ebene = m[1].length;
      const t = m[2].trim();
      html += `<h${ebene} id="${slug(t)}">${inline(t, ctx)}</h${ebene}>`;
      i++;
      continue;
    }
    // Trennlinie
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(z)) { html += '<hr>'; i++; continue; }
    // Zitat / Callout
    if (/^\s*>/.test(z)) {
      const inhalt = [];
      while (i < n && /^\s*>/.test(zeilen[i])) { inhalt.push(zeilen[i].replace(/^\s*> ?/, '')); i++; }
      html += zitat(inhalt, ctx);
      continue;
    }
    // Tabelle
    if (/^\s*\|.*\|\s*$/.test(z) && i + 1 < n && /^\s*\|[\s:|-]+\|\s*$/.test(zeilen[i + 1])) {
      const tab = [];
      while (i < n && /^\s*\|.*\|\s*$/.test(zeilen[i])) { tab.push(zeilen[i]); i++; }
      html += tabelle(tab, ctx);
      continue;
    }
    // Liste
    if (/^\s*([-*+]|\d+[.)])\s+/.test(z)) {
      const liste = [];
      while (i < n && (/^\s*([-*+]|\d+[.)])\s+/.test(zeilen[i]) || (/^\s{2,}\S/.test(zeilen[i]) && liste.length))) {
        liste.push(zeilen[i]); i++;
      }
      html += listen(liste, ctx);
      continue;
    }
    // Absatz
    const absatz = [];
    while (i < n && !/^\s*$/.test(zeilen[i]) && !/^\s*(```|#{1,6}\s|>|\|)/.test(zeilen[i]) &&
           !/^\s*([-*+]|\d+[.)])\s+/.test(zeilen[i])) {
      absatz.push(zeilen[i]); i++;
    }
    if (absatz.length) html += `<p>${absatz.map(a => inline(a.trim(), ctx)).join('<br>')}</p>`;
    else i++;
  }
  return html;
}

function codeblock(sprache, inhalt) {
  const klasse = { formel: 'formel', bild: 'bild', python: 'code python', bash: 'code bash', text: 'code text' }[sprache] || 'code';
  const titel = { formel: 'Formel', bild: 'Bild', python: 'Python', bash: 'Terminal', text: 'Text' }[sprache] || sprache;
  return `<figure class="block-${klasse.split(' ')[0]}"><figcaption>${esc(titel)}</figcaption><pre class="${klasse}"><code>${esc(inhalt)}</code></pre></figure>`;
}

function zitat(inhalt, ctx) {
  const kopf = inhalt[0] || '';
  const m = kopf.match(/^\[!([\w-]+)\]([+-]?)\s*(.*)$/);
  if (!m) return `<blockquote>${bloecke(inhalt, ctx)}</blockquote>`;
  let typ = m[1].toLowerCase();
  typ = CALLOUT_ALIAS[typ] || typ;
  const falt = m[2];
  const titel = m[3] || typ;
  const rumpf = bloecke(inhalt.slice(1), ctx);
  const attrs = `class="callout callout-${esc(typ)}" data-typ="${esc(typ)}"`;
  if (typ === 'interaktiv') {
    return `<div ${attrs} data-widget="${esc(m[3].split(/\s+/)[0] || '')}"><div class="widget-platz">${rumpf}</div></div>`;
  }
  if (falt) {
    return `<details ${attrs}${falt === '+' ? ' open' : ''}><summary class="callout-titel">${inline(titel, ctx)}</summary><div class="callout-inhalt">${rumpf}</div></details>`;
  }
  return `<div ${attrs}><div class="callout-titel">${inline(titel, ctx)}</div><div class="callout-inhalt">${rumpf}</div></div>`;
}

function tabelle(zeilen, ctx) {
  const zellen = zellenTeilen;
  const kopf = zellen(zeilen[0]);
  const ausr = zellen(zeilen[1]).map(c => c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : '');
  let h = '<div class="tabelle-wrap"><table><thead><tr>';
  kopf.forEach((c, j) => { h += `<th${ausr[j] ? ` style="text-align:${ausr[j]}"` : ''}>${inline(c, ctx)}</th>`; });
  h += '</tr></thead><tbody>';
  for (const z of zeilen.slice(2)) {
    h += '<tr>';
    zellen(z).forEach((c, j) => { h += `<td${ausr[j] ? ` style="text-align:${ausr[j]}"` : ''}>${inline(c, ctx)}</td>`; });
    h += '</tr>';
  }
  return h + '</tbody></table></div>';
}

function listen(zeilen, ctx) {
  // einfache verschachtelte Listen über Einrückung
  const items = [];
  for (const z of zeilen) {
    const m = z.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
    if (m) items.push({ tiefe: m[1].replace(/\t/g, '    ').length, geordnet: /\d/.test(m[2]), text: m[3] });
    else if (items.length) items[items.length - 1].text += ' ' + z.trim();
  }
  let html = '';
  const stapel = [];
  for (const it of items) {
    while (stapel.length && stapel[stapel.length - 1].tiefe > it.tiefe) {
      html += `</li></${stapel.pop().tag}>`;
    }
    const oben = stapel[stapel.length - 1];
    if (!oben || it.tiefe > oben.tiefe) {
      const tag = it.geordnet ? 'ol' : 'ul';
      stapel.push({ tiefe: it.tiefe, tag });
      html += `<${tag}>`;
    } else {
      html += '</li>';
    }
    const aufgabe = it.text.match(/^\[([ xX])\]\s+(.*)$/);
    if (aufgabe) {
      html += `<li class="aufgabe"><input type="checkbox" disabled${aufgabe[1] !== ' ' ? ' checked' : ''}> ${inline(aufgabe[2], ctx)}`;
    } else {
      html += `<li>${inline(it.text, ctx)}`;
    }
  }
  while (stapel.length) html += `</li></${stapel.pop().tag}>`;
  return html;
}

// Tabellenzeile in Zellen teilen. \| ist ein Strich im Text (wie in Obsidian), keine Spaltengrenze.
export function zellenTeilen(z) {
  let s = z.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  const out = [];
  let akt = '';
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '\\' && s[i + 1] === '|') { akt += '|'; i++; continue; }
    if (s[i] === '|') { out.push(akt.trim()); akt = ''; continue; }
    akt += s[i];
  }
  out.push(akt.trim());
  return out;
}

// Kontrollwert-Tabelle aus einer Notiz lesen (für die Sofort-Prüfung)
export function kontrollenAus(rumpf) {
  const zeilen = rumpf.replace(/\r\n?/g, '\n').split('\n');
  const start = zeilen.findIndex(z => /^\|\s*Kontrolle\s*\|/i.test(z));
  if (start < 0) return [];
  const liste = [];
  for (let i = start + 2; i < zeilen.length && /^\s*\|/.test(zeilen[i]); i++) {
    const c = zellenTeilen(zeilen[i]);
    if (c.length >= 4 && /^K\d+$/i.test(c[0])) {
      liste.push({ id: c[0].toUpperCase(), was: c[1], soll: c[2].replace(/`/g, ''), toleranz: c[3].replace(/`/g, '') });
    }
  }
  return liste;
}
