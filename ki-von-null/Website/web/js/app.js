// KI von Null – Kurs-Website. Liest die Obsidian-Notizen des Kurses und macht sie interaktiv.
import { renderMarkdown, parseFrontmatter, kontrollenAus, esc, slug } from './md.js';
import { Fortschritt, bilanz, XP } from './fortschritt.js';
import { pruefe, leseAusgabe } from './pruefung.js';
import { zeichneKarte, modulListe } from './karte.js';
import { starteLive, scrollWiederherstellen } from './live.js';

const haupt = document.getElementById('inhalt');
const fortschritt = new Fortschritt();
const kurs = { notizen: [], lektionen: [], module: [], nachId: new Map(), nachName: new Map() };
let aufraeumen = [];
let ansicht = { art: '', id: '' };

// ------------------------------------------------------------------ Hilfen
export function toast(text, art = '', dauer = 3800) {
  const box = document.getElementById('toasts');
  const t = document.createElement('div');
  t.className = 'toast ' + art;
  t.textContent = text;
  box.appendChild(t);
  setTimeout(() => { t.classList.add('weg'); setTimeout(() => t.remove(), 300); }, dauer);
}

function strahl() {
  const s = document.getElementById('strahl');
  s.classList.remove('los');
  void s.offsetWidth;
  s.classList.add('los');
}

function nummer(id) { return parseInt(String(id).replace(/\D/g, ''), 10) || 0; }

function status(id) {
  const s = fortschritt.status(id);
  if (!s) return '';
  return s.fertig ? 'fertig' : s.kurz ? 'kurz' : '';
}

function kursPfad(pfad) { return '/kurs/' + pfad.split('/').map(encodeURIComponent).join('/'); }

async function ladeNotiz(pfad) {
  const r = await fetch(kursPfad(pfad), { cache: 'no-store' });
  if (!r.ok) throw new Error('Notiz nicht gefunden: ' + pfad);
  return r.text();
}

function linkCtx() {
  return {
    link(ziel, anker) {
      const n = kurs.nachName.get(ziel);
      if (!n) return null;
      const a = anker ? '/' + encodeURIComponent(slug(anker)) : '';
      if (n.art === 'lektion' || n.art === 'boss') return '#/l/' + n.id + a;
      return '#/n/' + encodeURIComponent(n.name) + a;
    },
    bildpfad(name) { return '/kurs/Bilder/' + encodeURIComponent(name); }
  };
}

function aufraeumenJetzt() {
  for (const f of aufraeumen) { try { f(); } catch (e) { console.warn(e); } }
  aufraeumen = [];
}

function setzeNav(name) {
  document.querySelectorAll('.nav a').forEach(a => {
    if (a.dataset.nav === name) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

// ------------------------------------------------------------------ Kurs laden
async function ladeKurs() {
  const r = await fetch('/api/kurs', { cache: 'no-store' });
  if (!r.ok) throw new Error('Kursliste nicht lesbar (HTTP ' + r.status + ').');
  const notizen = await r.json();
  kurs.notizen = notizen;
  kurs.nachName = new Map(notizen.map(n => [n.name, n]));
  const lek = notizen.filter(n => n.art === 'lektion' || n.art === 'boss');
  lek.sort((a, b) => (+a.modul - +b.modul) || ((a.art === 'boss') - (b.art === 'boss')) || (nummer(a.id) - nummer(b.id)));
  kurs.lektionen = lek;
  kurs.nachId = new Map(lek.map(l => [l.id, l]));
  const mod = new Map();
  for (const l of lek) {
    if (!mod.has(l.modul)) mod.set(l.modul, { nr: +l.modul, name: l.modulname || '', lektionen: [] });
    mod.get(l.modul).lektionen.push(l);
  }
  kurs.module = [...mod.values()].sort((a, b) => a.nr - b.nr);
}

function naechste(id) {
  const l = kurs.nachId.get(id);
  if (l && l.weiter && kurs.nachId.has(l.weiter)) return kurs.nachId.get(l.weiter);
  const i = kurs.lektionen.findIndex(x => x.id === id);
  return i >= 0 ? kurs.lektionen[i + 1] || null : null;
}

function ersteOffene() { return kurs.lektionen.find(l => status(l.id) !== 'fertig') || kurs.lektionen[0]; }

// Wohin führt „Weiter, wo ich war“?
function weiterZiel() {
  const letzte = fortschritt.daten.letzte;
  if (letzte && kurs.nachId.has(letzte.id)) {
    if (status(letzte.id) === 'fertig') {
      const n = naechste(letzte.id);
      if (n) return { lektion: n, text: 'Nächste Lektion', abschnitt: '' };
    }
    return { lektion: kurs.nachId.get(letzte.id), text: 'Weiter, wo du warst', abschnitt: letzte.abschnitt || '' };
  }
  const l = ersteOffene();
  return l ? { lektion: l, text: 'Los geht’s', abschnitt: '' } : null;
}

function aktualisiereRang() {
  const b = bilanz(fortschritt.daten, kurs.lektionen);
  document.getElementById('rang-name').textContent = b.rang;
  document.getElementById('rang-xp').textContent = b.xp + ' XP';
  const ziel = weiterZiel();
  let anteil = 0;
  if (ziel) {
    const m = kurs.module.find(m => m.lektionen.includes(ziel.lektion));
    if (m) anteil = m.lektionen.filter(l => status(l.id) === 'fertig').length / m.lektionen.length;
  }
  document.getElementById('rang-balken').style.width = Math.round(anteil * 100) + '%';
}

// ------------------------------------------------------------------ Router
async function route(erzwingen = false) {
  const roh = location.hash.slice(1) || '/';
  const teile = roh.split('/').filter(Boolean).map(t => { try { return decodeURIComponent(t); } catch (e) { return t; } });
  const [art, id, abschnitt] = teile;
  if (!erzwingen && art === 'l' && ansicht.art === 'l' && ansicht.id === id) { scrolleZu(abschnitt); return; }
  if (!erzwingen && art === 'n' && ansicht.art === 'n' && ansicht.id === id) { scrolleZu(abschnitt); return; }
  aufraeumenJetzt();
  ansicht = { art: art || 'karte', id: id || '' };
  try {
    if (!art) await zeigeKarte();
    else if (art === 'l') await zeigeLektion(id, abschnitt);
    else if (art === 'n') await zeigeNotiz(id, abschnitt);
    else if (art === 'labor') await zeigeLabor();
    else if (art === 'finale') await zeigeFinale();
    else if (art === 'fortschritt') zeigeFortschritt();
    else if (art === 'einstellungen') await zeigeEinstellungen();
    else nichtGefunden('Diese Seite gibt es nicht.');
  } catch (e) {
    console.error(e);
    nichtGefunden(e.message);
  }
  aktualisiereRang();
}

function scrolleZu(abschnitt) {
  if (!abschnitt) { window.scrollTo({ top: 0 }); return; }
  const ziel = document.getElementById(abschnitt);
  if (ziel) ziel.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function nichtGefunden(text) {
  setzeNav('');
  haupt.innerHTML = `<div class="ansicht notiz"><h1>Hier ist nichts.</h1><p>${esc(text)}</p><p><a class="knopf primaer" href="#/">Zur Level-Karte</a></p></div>`;
}

// ------------------------------------------------------------------ Karte
async function zeigeKarte() {
  setzeNav('karte');
  const ziel = weiterZiel();
  const b = bilanz(fortschritt.daten, kurs.lektionen);
  const rest = kurs.lektionen.filter(l => status(l.id) !== 'fertig').reduce((s, l) => s + (+l.minuten || 0), 0);
  const akt = ziel ? ziel.lektion.id : '';
  const abschnittText = ziel && ziel.abschnitt ? `Abschnitt: ${esc(ziel.abschnitt.replace(/-/g, ' '))}` : `${esc(ziel ? ziel.lektion.minuten : '')} Minuten`;
  haupt.innerHTML = `
  <div class="ansicht">
    <div class="start-kopf">
      <div>
        <h1>Deine eigene KI,<br>Neuron für Neuron.</h1>
        <p>Vom ersten Neuron bis zum Mini-GPT, das deinen Text fortsetzt. Jede Lektion: eine Idee, eine Aufgabe, ein sichtbares Ergebnis.</p>
      </div>
      ${ziel ? `<a class="weiter-knopf" id="weiter" href="#/l/${ziel.lektion.id}${ziel.abschnitt ? '/' + encodeURIComponent(ziel.abschnitt) : ''}">
        <small>${esc(ziel.text)}</small><b>${esc(ziel.lektion.id)} · ${esc(ziel.lektion.titel)}</b><small>${abschnittText}</small></a>` : ''}
    </div>
    <div class="karte-rahmen" id="karte"></div>
    <div class="legende"><span><i></i>offen</span><span><i class="f"></i>geschafft</span><span><i class="j"></i>du bist hier</span><span><i class="b"></i>Bosskampf</span></div>
    ${modulListe(kurs.module, status, akt)}
    <div class="statistik">
      <span><b>${b.fertig}</b>von ${kurs.lektionen.length} geschafft</span>
      <span><b>${b.bosse}</b>von ${kurs.module.length} Bossen besiegt</span>
      <span><b>${Math.floor(rest / 60)} h ${rest % 60} min</b>Restzeit, geschätzt</span>
    </div>
    <div class="start-raster">
      <a class="kachel" href="#/n/KI Masterplan"><h3>Masterplan</h3><p>Alle Module, Zeitbedarf und Wochenplan.</p></a>
      <a class="kachel" href="#/labor"><h3>Labor</h3><p>Neuron, Fehlergebirge, Ziffern, Attention, Textgenerator.</p></a>
      <a class="kachel" href="#/finale"><h3>Finale</h3><p>Deine selbst trainierte KI läuft hier live.</p></a>
      <a class="kachel" href="#/n/KI Pannenhilfe"><h3>Pannenhilfe</h3><p>Etwas klemmt? Hier stehen die häufigsten Fehler mit Lösung.</p></a>
    </div>
  </div>`;
  if (kurs.module.length) zeichneKarte(document.getElementById('karte'), kurs.module, status, akt);
}

// ------------------------------------------------------------------ Lektion
async function zeigeLektion(id, abschnitt) {
  const l = kurs.nachId.get(id);
  if (!l) return nichtGefunden('Lektion ' + id + ' gibt es nicht.');
  setzeNav('karte');
  const text = await ladeNotiz(l.pfad);
  const { daten, rumpf } = parseFrontmatter(text);
  const kontrollen = kontrollenAus(rumpf);
  const kurzIds = String(daten.kurzversion || '').split(/[,\s]+/).filter(x => /^K\d+$/i.test(x)).map(x => x.toUpperCase());
  const naechsteL = naechste(id);
  const st = fortschritt.lektion(id);
  const modul = kurs.module.find(m => m.lektionen.includes(l));
  const boss = l.art === 'boss';

  haupt.innerHTML = `
  <div class="ansicht lektion">
    <nav class="schiene" aria-label="Abschnitte"><ol id="schiene"></ol></nav>
    <article>
      <header class="lektion-kopf">
        <div class="zeile">
          <span class="chip ${boss ? 'boss' : 'id'}">${esc(l.id)}</span>
          <span class="chip">M${esc(l.modul)} ${esc(l.modulname || '')}</span>
          <span>${esc(l.minuten || '?')} Minuten</span>
          ${l.aufgabe ? `<span>Aufgabe: ${esc(l.aufgabe)}</span>` : ''}
          ${st.fertig ? '<span class="chip fertig">geschafft</span>' : ''}
        </div>
        <h1>${esc(l.titel || daten.titel || id)}</h1>
        <div class="werkzeuge">
          <button class="knopf timer" id="timer" type="button" title="Fokus-Timer starten oder anhalten">Fokus ${esc(l.minuten || 25)}:00</button>
          ${rumpf.includes('[!kurz]') ? '<button class="knopf" id="kurz" type="button" aria-pressed="false">5-Minuten-Version</button>' : ''}
          ${naechsteL ? `<a class="knopf" href="#/l/${naechsteL.id}">Überspringen</a>` : ''}
        </div>
      </header>
      <div class="inhalt" id="lektion-inhalt"></div>
    </article>
    <aside class="pruefstand" id="pruefstand"></aside>
  </div>`;

  const inhalt = document.getElementById('lektion-inhalt');
  inhalt.innerHTML = renderMarkdown(rumpf, linkCtx());
  const abschnitte = gliedere(inhalt);
  baueSchiene(abschnitte, id);
  baueSchritte(inhalt, id);
  merkeHinweise(inhalt, id);
  baueWeiter(inhalt, naechsteL);
  await montiereWidgets(inhalt, id);
  const pruef = bauePruefstand(document.getElementById('pruefstand'), l, kontrollen, kurzIds, naechsteL);
  baueTimer(document.getElementById('timer'), +l.minuten || 25);
  const kurzKnopf = document.getElementById('kurz');
  if (kurzKnopf) {
    const setze = an => {
      kurzKnopf.setAttribute('aria-pressed', String(an));
      inhalt.classList.toggle('nur-kurz', an);
      const box = inhalt.querySelector('[data-typ="kurz"]');
      if (box && box.tagName === 'DETAILS') box.open = an || box.open;
      pruef.kurzModus(an);
      sessionStorage.setItem('kivn.kurz', an ? '1' : '0');
    };
    kurzKnopf.addEventListener('click', () => setze(kurzKnopf.getAttribute('aria-pressed') !== 'true'));
    if (sessionStorage.getItem('kivn.kurz') === '1') setze(true);
  }
  fortschritt.aendere(d => { d.letzte = { id, abschnitt: abschnitt || (d.letzte && d.letzte.id === id ? d.letzte.abschnitt : '') || '', zeit: Date.now() }; }, true);
  if (abschnitt) setTimeout(() => scrolleZu(abschnitt), 60); else window.scrollTo(0, 0);
  scrollWiederherstellen();
}

// h2-Abschnitte in <section> packen
function gliedere(inhalt) {
  const kinder = [...inhalt.childNodes];
  inhalt.innerHTML = '';
  let sek = document.createElement('section');
  sek.dataset.abschnitt = 'start';
  inhalt.appendChild(sek);
  const liste = [];
  for (const k of kinder) {
    if (k.nodeType === 1 && k.tagName === 'H2') {
      sek = document.createElement('section');
      sek.dataset.abschnitt = k.id;
      inhalt.appendChild(sek);
      liste.push({ id: k.id, titel: k.textContent, sektion: sek });
    }
    sek.appendChild(k);
  }
  return liste;
}

function baueSchiene(abschnitte, id) {
  const ol = document.getElementById('schiene');
  ol.innerHTML = abschnitte.map(a => `<li data-id="${esc(a.id)}"><a href="#/l/${id}/${encodeURIComponent(a.id)}">${esc(a.titel)}</a></li>`).join('');
  if (!('IntersectionObserver' in window)) return;
  let merkTimer = null;
  const beob = new IntersectionObserver(eintraege => {
    for (const e of eintraege) {
      if (!e.isIntersecting) continue;
      const aid = e.target.dataset.abschnitt;
      ol.querySelectorAll('li').forEach(li => li.classList.toggle('hier', li.dataset.id === aid));
      const li = ol.querySelector(`li[data-id="${CSS.escape(aid)}"]`);
      if (li) li.classList.add('gesehen');
      clearTimeout(merkTimer);
      merkTimer = setTimeout(() => fortschritt.aendere(d => { d.letzte = { id, abschnitt: aid, zeit: Date.now() }; }, true), 500);
    }
  }, { rootMargin: '-30% 0px -60% 0px' });
  abschnitte.forEach(a => beob.observe(a.sektion));
  aufraeumen.push(() => { beob.disconnect(); clearTimeout(merkTimer); });
}

// „Tu das“-Schritte abhaken
function baueSchritte(inhalt, id) {
  const boxen = [...inhalt.querySelectorAll('.callout-todo')];
  boxen.forEach((box, i) => {
    const knopf = document.createElement('button');
    knopf.type = 'button';
    knopf.className = 'knopf klein erledigt-knopf';
    const setze = () => {
      const fertig = fortschritt.lektion(id).schritte.includes(i);
      box.classList.toggle('erledigt', fertig);
      knopf.textContent = fertig ? 'Erledigt ✓' : 'Erledigt?';
      knopf.setAttribute('aria-pressed', String(fertig));
    };
    knopf.addEventListener('click', () => {
      const s = fortschritt.lektion(id);
      const war = s.schritte.includes(i);
      fortschritt.aendere(() => {
        if (war) s.schritte = s.schritte.filter(x => x !== i);
        else s.schritte.push(i);
      });
      setze();
      if (!war) toast('+' + XP.schritt + ' XP · Schritt ' + (i + 1) + ' von ' + boxen.length, 'gut', 1800);
      aktualisiereRang();
    });
    box.appendChild(knopf);
    setze();
  });
}

function merkeHinweise(inhalt, id) {
  const stufe = { tip: 1, example: 2, abstract: 3 };
  inhalt.querySelectorAll('section[data-abschnitt="hinweise"] details.callout').forEach(d => {
    d.addEventListener('toggle', () => {
      if (!d.open) return;
      const s = stufe[d.dataset.typ] || 0;
      if (s > (fortschritt.lektion(id).hinweis || 0)) fortschritt.aendere(() => { fortschritt.lektion(id).hinweis = s; }, true);
    });
  });
}

function baueWeiter(inhalt, naechsteL) {
  const sek = inhalt.querySelector('section[data-abschnitt="hier-geht-es-weiter"]');
  if (!sek) return;
  sek.classList.add('weiter-ende');
  if (naechsteL) {
    const p = document.createElement('p');
    p.innerHTML = `<a class="knopf primaer" id="weiter-knopf" href="#/l/${naechsteL.id}">Weiter: ${esc(naechsteL.id)} · ${esc(naechsteL.titel)}</a> <a class="knopf" href="#/">Zur Karte</a>`;
    sek.appendChild(p);
  }
}

async function montiereWidgets(wurzel, lektionId) {
  const plaetze = [...wurzel.querySelectorAll('[data-widget]')];
  for (const platz of plaetze) {
    const name = platz.dataset.widget;
    if (!/^[a-z]+$/.test(name)) continue;
    try {
      const mod = await import('./widgets/' + name + '.js');
      platz.innerHTML = '';
      const weg = await mod.mount(platz, { toast, fortschritt, lektion: lektionId });
      if (typeof weg === 'function') aufraeumen.push(weg);
    } catch (e) {
      console.error(e);
      platz.innerHTML = `<p class="status-zeile fehler">Widget „${esc(name)}“ konnte nicht starten: ${esc(e.message)}</p>`;
    }
  }
}

function baueTimer(knopf, minuten) {
  let rest = minuten * 60, laeuft = false, uhr = null;
  const zeige = () => {
    const m = Math.floor(rest / 60), s = rest % 60;
    knopf.textContent = (laeuft ? 'Fokus läuft ' : 'Fokus ') + m + ':' + String(s).padStart(2, '0');
  };
  knopf.addEventListener('click', () => {
    if (rest <= 0) { rest = minuten * 60; knopf.classList.remove('vorbei'); }
    laeuft = !laeuft;
    knopf.classList.toggle('laeuft', laeuft);
    if (laeuft) {
      uhr = setInterval(() => {
        rest--;
        if (rest <= 0) {
          clearInterval(uhr); laeuft = false; rest = 0;
          knopf.classList.remove('laeuft'); knopf.classList.add('vorbei');
          toast('Zeit um. Steh kurz auf, trink etwas. Danach: weiter oder Schluss für heute – beides ist okay.', 'gut', 9000);
        }
        zeige();
      }, 1000);
    } else clearInterval(uhr);
    zeige();
  });
  knopf.setzeMinuten = m => { if (!laeuft) { minuten = m; rest = m * 60; zeige(); } };
  aufraeumen.push(() => clearInterval(uhr));
  zeige();
}

// ------------------------------------------------------------------ Prüfstand
function bauePruefstand(box, l, kontrollen, kurzIds, naechsteL) {
  const id = l.id;
  const st = fortschritt.lektion(id);
  let kurz = false;
  box.innerHTML = `
  <section class="panel" aria-labelledby="pt">
    <h2 id="pt">Prüfstand</h2>
    <p class="klein">Trag deine Ergebnisse ein oder füg die Ausgabe deines Programms ein. Geprüft wird sofort.</p>
    <div id="kontrollen"></div>
    ${kontrollen.length ? `<label class="sr-only" for="einfuegen">Programmausgabe einfügen</label>
    <textarea class="einfuegen" id="einfuegen" spellcheck="false" placeholder="Ausgabe hier einfügen, zum Beispiel:&#10;K1 0.5&#10;K2 12"></textarea>` : ''}
    <div class="urteil" id="urteil"></div>
  </section>
  <section class="panel">
    <h2>Diese Lektion</h2>
    <p class="klein" id="lektion-info"></p>
    <button class="knopf klein" id="manuell" type="button"></button>
  </section>`;
  const liste = box.querySelector('#kontrollen');
  liste.innerHTML = kontrollen.length ? kontrollen.map(k => `
    <div class="kontrolle" data-k="${k.id}">
      <label class="kid" for="in-${k.id}">${k.id}</label>
      <input id="in-${k.id}" type="text" inputmode="text" autocomplete="off" spellcheck="false" value="${esc(st.eingaben[k.id] || '')}">
      <span class="status" aria-live="polite"></span>
      <span class="was">${esc(k.was)}</span>
      <span class="soll" hidden></span>
    </div>`).join('') : '<p class="klein">Diese Lektion hat keine Kontrollwerte. Hak sie unten ab, wenn du fertig bist.</p>';

  const urteil = box.querySelector('#urteil');
  const aktiv = () => kontrollen.filter(k => !kurz || !kurzIds.length || kurzIds.includes(k.id));

  function pruefeAlle(feiern = true) {
    const eingaben = fortschritt.lektion(id).eingaben;
    let ok = 0;
    for (const k of kontrollen) {
      const zeile = liste.querySelector(`[data-k="${k.id}"]`);
      const sichtbar = aktiv().includes(k);
      zeile.hidden = !sichtbar;
      const r = pruefe(k, eingaben[k.id], eingaben);
      zeile.classList.toggle('ok', r.ok === true);
      zeile.classList.toggle('falsch', r.ok === false);
      zeile.querySelector('.status').textContent = r.ok === true ? '✓' : r.ok === false ? '✗' : '';
      const soll = zeile.querySelector('.soll');
      soll.hidden = r.ok !== false;
      soll.textContent = 'Soll: ' + k.soll + (k.toleranz && !/^(exakt|–|-)$/i.test(k.toleranz) ? ' (' + k.toleranz + ')' : '') + (r.hinweis && r.ok === false && /Erwarte|Trag/.test(r.hinweis) ? ' · ' + r.hinweis : '');
      if (r.ok === true && sichtbar) ok++;
    }
    const n = aktiv().length;
    urteil.className = 'urteil' + (n && ok === n ? ' ok' : ok ? ' teil' : '');
    urteil.textContent = !n ? '' : ok === n ? (kurz ? 'Kurzversion geschafft!' : 'Alles grün. Lektion geschafft!') : `${ok} von ${n} passen`;
    if (n && ok === n && feiern) geschafft();
    info();
  }

  function geschafft() {
    const s = fortschritt.lektion(id);
    if (kurz && kurzIds.length) {
      if (s.kurz || s.fertig) return;
      fortschritt.aendere(() => { s.kurz = true; });
      toast('+' + XP.kurz + ' XP · Kurzversion von ' + id + ' geschafft. Die ganze Lektion bringt mehr.', 'gut');
      strahl();
      return;
    }
    if (s.fertig) return;
    const vorher = bilanz(fortschritt.daten, kurs.lektionen);
    fortschritt.aendere(() => { s.fertig = true; s.fertigAm = Date.now(); });
    const nachher = bilanz(fortschritt.daten, kurs.lektionen);
    strahl();
    toast('+' + (l.art === 'boss' ? XP.boss : XP.lektion) + ' XP · ' + id + ' geschafft!', 'gut', 5000);
    if (nachher.rang !== vorher.rang) setTimeout(() => toast('Neuer Rang: ' + nachher.rang, 'gut', 6000), 700);
    const w = document.getElementById('weiter-knopf');
    if (w) w.classList.add('primaer');
    aktualisiereRang();
  }

  function info() {
    const s = fortschritt.lektion(id);
    const schritte = document.querySelectorAll('#lektion-inhalt .callout-todo').length;
    const teile = [];
    if (schritte) teile.push(`Schritte: ${s.schritte.length} von ${schritte}`);
    teile.push(s.hinweis ? `Hinweise genutzt bis Stufe ${s.hinweis}` : 'Noch keinen Hinweis gebraucht');
    if (s.fertig) teile.push('Status: geschafft');
    else if (s.kurz) teile.push('Status: Kurzversion geschafft');
    box.querySelector('#lektion-info').textContent = teile.join(' · ');
    const m = box.querySelector('#manuell');
    m.textContent = s.fertig ? 'Wieder als offen markieren' : 'Ohne Prüfung abhaken';
  }

  liste.addEventListener('input', e => {
    const zeile = e.target.closest('.kontrolle');
    if (!zeile) return;
    const k = zeile.dataset.k;
    fortschritt.aendere(() => { fortschritt.lektion(id).eingaben[k] = e.target.value; }, true);
    pruefeAlle();
  });
  const einf = box.querySelector('#einfuegen');
  if (einf) einf.addEventListener('input', () => {
    const werte = leseAusgabe(einf.value);
    const s = fortschritt.lektion(id);
    let n = 0;
    for (const [k, v] of Object.entries(werte)) {
      const input = box.querySelector('#in-' + k);
      if (input) { input.value = v; s.eingaben[k] = v; n++; }
    }
    if (n) { fortschritt.aendere(() => {}, true); pruefeAlle(); }
  });
  box.querySelector('#manuell').addEventListener('click', () => {
    const s = fortschritt.lektion(id);
    if (s.fertig) fortschritt.aendere(() => { s.fertig = false; s.kurz = false; });
    else { geschafftManuell(); return; }
    pruefeAlle(false);
    aktualisiereRang();
  });
  function geschafftManuell() {
    const s = fortschritt.lektion(id);
    fortschritt.aendere(() => { s.fertig = true; s.fertigAm = Date.now(); s.ohnePruefung = true; });
    strahl();
    toast(id + ' abgehakt.', 'gut');
    pruefeAlle(false);
    aktualisiereRang();
  }
  pruefeAlle(false);
  return { kurzModus(an) { kurz = an; pruefeAlle(false); } };
}

// ------------------------------------------------------------------ Notizen
async function zeigeNotiz(name, abschnitt) {
  if (name === 'KI Fortschritt') { location.hash = '#/fortschritt'; return; }
  const n = kurs.nachName.get(name);
  if (!n) return nichtGefunden('Notiz „' + name + '“ nicht gefunden.');
  setzeNav(name);
  const text = await ladeNotiz(n.pfad);
  const { rumpf } = parseFrontmatter(text);
  haupt.innerHTML = `<div class="ansicht notiz inhalt" id="notiz">${renderMarkdown(rumpf, linkCtx())}</div>`;
  await montiereWidgets(document.getElementById('notiz'), null);
  if (abschnitt) setTimeout(() => scrolleZu(abschnitt), 60); else window.scrollTo(0, 0);
  scrollWiederherstellen();
}

// ------------------------------------------------------------------ Labor
async function zeigeLabor() {
  setzeNav('labor');
  const teile = [
    ['neuron', 'Ein Neuron mit Reglern', 'L13'],
    ['softmax', 'Softmax und Temperatur', 'L17'],
    ['gebirge', 'Ball im Fehlergebirge', 'L15'],
    ['ziffern', 'Ziffern malen und erkennen', 'L22'],
    ['attention', 'Attention-Heatmap', 'L30'],
    ['textgen', 'Textgenerator mit Temperatur', 'L40']
  ];
  haupt.innerHTML = `<div class="ansicht notiz inhalt" id="labor">
    <h1>Labor</h1>
    <p>Alles hier rechnet echt im Browser, mit denselben Formeln wie dein Code. Die Modelle sind die Demo-Modelle des Kurses, bis du eigene in <code>KI von Null/modelle/</code> speicherst.</p>
    ${teile.map(([w, t, lek]) => `<h2 id="${w}">${t}</h2><p class="hinweis-zeile">Gehört zu <a href="#/l/${lek}">${lek}</a>.</p><div class="callout callout-interaktiv" data-widget="${w}"></div>`).join('')}
  </div>`;
  await montiereWidgets(document.getElementById('labor'), null);
  scrollWiederherstellen();
}

async function zeigeFinale() {
  setzeNav('finale');
  haupt.innerHTML = `<div class="ansicht notiz inhalt" id="finale">
    <h1>Finale: deine KI, live</h1>
    <p>Hier läuft das Mini-GPT, das du selbst trainiert und gespeichert hast. Die Website liest die Modelldatei von der Time Capsule und vergleicht sie mit der Kopie auf deinem Mac.</p>
    <div class="callout callout-interaktiv" data-widget="finale"></div>
  </div>`;
  await montiereWidgets(document.getElementById('finale'), 'B10');
}

// ------------------------------------------------------------------ Fortschritt
function zeigeFortschritt() {
  setzeNav('fortschritt');
  const b = bilanz(fortschritt.daten, kurs.lektionen);
  const datum = t => t ? new Date(t).toLocaleDateString('de-DE') : '';
  haupt.innerHTML = `<div class="ansicht notiz inhalt">
    <h1>Fortschritt</h1>
    <div class="statistik"><span><b>${b.xp}</b>XP</span><span><b>${esc(b.rang)}</b>Rang</span><span><b>${b.fertig}</b>von ${kurs.lektionen.length} geschafft</span><span><b>${b.bosse}</b>Bosse</span></div>
    <p class="hinweis-zeile">Gespeichert im Browser und in <code>Website/fortschritt.json</code>${fortschritt.serverOk ? '' : ' (Server gerade nicht erreichbar, nur im Browser)'}.</p>
    ${kurs.module.map(m => `<h2>M${m.nr} ${esc(m.name)}</h2><div class="tabelle-wrap"><table><thead><tr><th>Lektion</th><th>Titel</th><th>Minuten</th><th>Status</th><th>Am</th></tr></thead><tbody>
      ${m.lektionen.map(l => { const s = fortschritt.status(l.id) || {}; return `<tr><td><a href="#/l/${l.id}">${esc(l.id)}</a></td><td>${esc(l.titel)}</td><td>${esc(l.minuten || '')}</td><td>${s.fertig ? '✓ geschafft' + (s.ohnePruefung ? ' (ohne Prüfung)' : '') : s.kurz ? 'Kurzversion' : '–'}</td><td>${datum(s.fertigAm)}</td></tr>`; }).join('')}
    </tbody></table></div>`).join('')}
    <h2>Sichern und zurücksetzen</h2>
    <p><button class="knopf" id="export" type="button">Fortschritt als Datei sichern</button>
    <label class="knopf" for="import">Fortschritt aus Datei laden</label><input class="sr-only" type="file" id="import" accept="application/json,.json">
    <button class="knopf" id="reset" type="button">Alles zurücksetzen</button></p>
  </div>`;
  document.getElementById('export').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(fortschritt.daten, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ki-von-null-fortschritt.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
  document.getElementById('import').addEventListener('change', async e => {
    const datei = e.target.files[0];
    if (!datei) return;
    try { fortschritt.ersetze(JSON.parse(await datei.text())); toast('Fortschritt geladen.', 'gut'); route(true); }
    catch (err) { toast(err.message, 'fehler'); }
  });
  document.getElementById('reset').addEventListener('click', () => {
    if (confirm('Wirklich den ganzen Fortschritt löschen? Das lässt sich nicht rückgängig machen. Sichere ihn vorher als Datei.')) {
      fortschritt.zuruecksetzen(); toast('Fortschritt gelöscht.'); route(true);
    }
  });
}

// ------------------------------------------------------------------ Einstellungen
async function zeigeEinstellungen() {
  setzeNav('einstellungen');
  let e = { timecapsule: '' };
  try { e = await (await fetch('/api/einstellungen', { cache: 'no-store' })).json(); } catch (err) { /* offline */ }
  haupt.innerHTML = `<div class="ansicht notiz inhalt">
    <h1>Einstellungen</h1>
    <h2>Ordner auf der Time Capsule</h2>
    <p>Dort liegt deine Modelldatei. Wenn die Time Capsule verbunden ist, steht sie im Finder unter „Orte“. Den Pfad bekommst du so: Ordner im Finder auswählen, <kbd>⌥</kbd> gedrückt halten, Rechtsklick, „… als Pfadname kopieren“.</p>
    <div class="eingabe-zeile"><input type="text" id="tc" class="feld" placeholder="/Volumes/Data/KI-Modelle" value="${esc(e.timecapsule || '')}"><button class="knopf primaer" id="tc-speichern" type="button">Speichern und prüfen</button></div>
    <p class="status-zeile" id="tc-status"></p>
    <h2>Gefundene Modelle</h2>
    <div id="modelle"><p class="status-zeile">Suche …</p></div>
    <h2>Bewegung</h2>
    <p><label><input type="checkbox" id="ruhig" ${document.documentElement.dataset.ruhig === '1' ? 'checked' : ''}> Animationen reduzieren</label></p>
  </div>`;
  const zeigeModelle = async () => {
    const { modellListe } = await import('./modelle.js');
    const m = await modellListe();
    const zeile = x => `<tr><td>${esc(x.name)}</td><td>${(x.bytes / 1000).toFixed(1)} KB</td><td><code>${esc(x.sha256.slice(0, 12))}…</code></td><td>${new Date(x.geaendert * 1000).toLocaleString('de-DE')}</td></tr>`;
    document.getElementById('modelle').innerHTML = `
      <h3>Mac: ${esc(m.mac_ordner || 'KI von Null/modelle')}</h3>
      ${m.mac.length ? `<div class="tabelle-wrap"><table><thead><tr><th>Datei</th><th>Größe</th><th>SHA-256</th><th>Geändert</th></tr></thead><tbody>${m.mac.map(zeile).join('')}</tbody></table></div>` : '<p class="hinweis-zeile">Noch kein Modell gespeichert. Das passiert in L39.</p>'}
      <h3>Time Capsule: ${esc(m.timecapsule_ordner || 'nicht eingestellt')}</h3>
      ${m.timecapsule_erreichbar ? (m.timecapsule.length ? `<div class="tabelle-wrap"><table><thead><tr><th>Datei</th><th>Größe</th><th>SHA-256</th><th>Geändert</th></tr></thead><tbody>${m.timecapsule.map(zeile).join('')}</tbody></table></div>` : '<p class="hinweis-zeile">Ordner erreichbar, aber noch keine .npz-Datei darin.</p>') : '<p class="hinweis-zeile">Nicht erreichbar. Ist die Time Capsule verbunden? Siehe L45 und KI Pannenhilfe.</p>'}`;
  };
  document.getElementById('tc-speichern').addEventListener('click', async () => {
    const st = document.getElementById('tc-status');
    try {
      const r = await fetch('/api/einstellungen', { method: 'PUT', headers: { 'Content-Type': 'application/json', 'X-KI-Kurs': '1' }, body: JSON.stringify({ timecapsule: document.getElementById('tc').value }) });
      const d = await r.json();
      st.className = 'status-zeile ' + (d.erreichbar ? 'ok' : 'fehler');
      st.textContent = d.erreichbar ? 'Gespeichert. Ordner ist erreichbar.' : (d.timecapsule ? 'Gespeichert, aber der Ordner ist gerade nicht erreichbar.' : 'Gespeichert: kein Ordner eingestellt.');
      zeigeModelle();
    } catch (err) { st.className = 'status-zeile fehler'; st.textContent = 'Server nicht erreichbar.'; }
  });
  document.getElementById('ruhig').addEventListener('change', ev => {
    document.documentElement.dataset.ruhig = ev.target.checked ? '1' : '0';
    localStorage.setItem('kivn.ruhig', ev.target.checked ? '1' : '0');
  });
  zeigeModelle();
}

// ------------------------------------------------------------------ Start
async function start() {
  document.documentElement.dataset.ruhig = localStorage.getItem('kivn.ruhig') || '0';
  try {
    await Promise.all([ladeKurs(), fortschritt.laden()]);
  } catch (e) {
    haupt.innerHTML = `<div class="ansicht notiz"><h1>Der Kurs lässt sich nicht laden.</h1><p>${esc(e.message)}</p><p>Läuft der Server? Starte ihn mit Doppelklick auf <code>Website/Start.command</code> und öffne dann <a href="http://127.0.0.1:1337/">http://127.0.0.1:1337/</a>.</p></div>`;
    return;
  }
  fortschritt.addEventListener('aenderung', aktualisiereRang);
  window.addEventListener('hashchange', () => route());
  starteLive({
    beiKurs: async () => {
      const y = window.scrollY;
      try { await ladeKurs(); } catch (e) { return; }
      await route(true);
      window.scrollTo(0, y);
    },
    beiModell: datei => toast('Modell geändert: ' + datei, 'gut'),
    meldung: (t, art) => toast(t, art)
  });
  await route(true);
}

start();
