// KI von Null – Kurs-Website. Liest die Obsidian-Notizen des Kurses und macht sie interaktiv.
import { renderMarkdown, parseFrontmatter, kontrollenAus, esc, slug } from './md.js';
import { Fortschritt, bilanz, XP, lektionsStatus } from './fortschritt.js';
import { pruefe, leseAusgabe } from './pruefung.js';
import { zeichneKarte, modulListe } from './karte.js';
import { starteLive, scrollWiederherstellen } from './live.js';
import * as timer from './timer.js';

const haupt = document.getElementById('inhalt');
const fortschritt = new Fortschritt();
const kurs = { notizen: [], lektionen: [], module: [], nachId: new Map(), nachName: new Map() };
let aufraeumen = [];
// Hashes der Modelldateien, die der Server selbst misst (für Kontrollen wie „= Hash(mac:mini_gpt.npz)“)
const pruefKontext = { hashes: {} };
// Sprungziele landen unter dem klebenden Kopf: seine Höhe als CSS-Variable (0, wenn er nicht klebt)
function beobachteKopf() {
  const kopf = document.querySelector('.kopf');
  if (!kopf) return;
  const setze = () => document.documentElement.style.setProperty('--kopf-h', (getComputedStyle(kopf).position === 'sticky' ? kopf.offsetHeight : 0) + 'px');
  setze();
  if ('ResizeObserver' in window) new ResizeObserver(setze).observe(kopf);
  addEventListener('resize', setze);
}
let ansicht = { art: '', id: '', text: '', pfad: '' };
let pruefstand = null;                    // Prüfstand der offenen Lektion
let aktLektion = null;                    // { id, kontrollen } der offenen Lektion
let rueckSprung = null;                   // { y, nr, hash } Stelle vor dem Sprung zum Prüfstand
let leisteJetzt = null;                   // Leiste der offenen Lektion (schmale Fenster)
let abschnittJetzt = { id: '', titel: '' }; // Abschnitt, den du gerade liest

const BANNER = " _  __ ___    __     __  ___   _   _     _   _  _   _  _      _\n| |/ /|_ _|   \\ \\   / / / _ \\ | \\ | |   | \\ | || | | || |    | |\n| ' /  | |     \\ \\ / / | | | ||  \\| |   |  \\| || | | || |    | |\n| . \\  | |      \\ V /  | |_| || |\\  |   | |\\  || |_| || |___ | |___\n|_|\\_\\|___|      \\_/    \\___/ |_| \\_|   |_| \\_| \\___/ |_____||_____|";

const ruhig = () => document.documentElement.dataset.ruhig === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches;
const sanft = () => (ruhig() ? 'auto' : 'smooth');

// ------------------------------------------------------------------ Hilfen
export function toast(text, art = '', dauer = 3800) {
  const box = document.getElementById('toasts');
  // Höchstens zwei Meldungen zugleich: Die älteste geht, bevor sie den Text verdecken
  const alte = [...box.querySelectorAll('.toast:not(.weg)')];
  alte.slice(0, Math.max(0, alte.length - 1)).forEach(a => a.weg());
  const t = document.createElement('div');
  t.className = 'toast ' + art;
  const satz = document.createElement('span');
  satz.textContent = text;
  const zu = document.createElement('button');
  zu.type = 'button';
  zu.className = 'toast-zu';
  zu.setAttribute('aria-label', 'Meldung schließen');
  zu.textContent = '×';
  t.append(satz, zu);
  let uhr = 0;
  t.weg = () => { clearTimeout(uhr); if (t.classList.contains('weg')) return; t.classList.add('weg'); setTimeout(() => t.remove(), 300); };
  zu.addEventListener('click', () => t.weg());
  box.appendChild(t);
  uhr = setTimeout(() => t.weg(), dauer);
}

function strahl(boss = false) {
  const s = document.getElementById('strahl');
  s.classList.remove('los');
  void s.offsetWidth;
  s.classList.add('los');
  if (boss && !ruhig()) {
    document.body.classList.remove('glitch');
    void document.body.offsetWidth;
    document.body.classList.add('glitch');
    setTimeout(() => document.body.classList.remove('glitch'), 1300);
  }
}

function nummer(id) { return parseInt(String(id).replace(/\D/g, ''), 10) || 0; }
function status(id) { return lektionsStatus(fortschritt.status(id)); }
function offen(id) { const s = status(id); return s !== 'fertig' && s !== 'geliehen'; }
function minuten(l) { return +l.minuten || 0; }
function zweistellig(n) { return String(n).padStart(2, '0'); }
function dauerText(min) { return min >= 60 ? Math.floor(min / 60) + ' h ' + (min % 60) + ' min' : min + ' min'; }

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
  pruefstand = null;
  aktLektion = null;
  rueckSprung = null;
  leisteJetzt = null;
}

function setzeNav(name) {
  document.querySelectorAll('.nav a').forEach(a => {
    if (a.dataset.nav === name) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

// Echte Arbeit merkt sich die Lektion für „Weiter, wo du warst“. Nur kurz reinschauen zählt nicht.
function merkeArbeit(d, id) {
  if (!d.letzte || d.letzte.id !== id) d.letzte = { id, abschnitt: abschnittJetzt.id, abschnittTitel: abschnittJetzt.titel, zeit: Date.now() };
  else d.letzte.zeit = Date.now();
  if (ansicht.art === 'l' && ansicht.id === id) {
    const sch = naechsterSchritt(id);
    if (sch) d.letzte.schritt = sch; else delete d.letzte.schritt;
  }
}

// K-Nummern, die ein Text nennt, auch als Bereich („K1 bis K5“, „K1–K5“)
function kIdsIn(text) {
  const ids = new Set();
  const re = /\bK(\d+)(?:\s*(?:bis|–|-|…)\s*K(\d+))?\b/g;
  let m;
  while ((m = re.exec(text))) {
    const a = +m[1], b = m[2] ? +m[2] : a;
    for (let i = Math.min(a, b); i <= Math.max(a, b) && i <= Math.min(a, b) + 20; i++) ids.add('K' + i);
  }
  return [...ids];
}

// Text eines Elements mit Leerzeichen zwischen den Textstücken. textContent klebt Absätze
// aneinander („verschobenK2“), dann fände kIdsIn das K2 nicht.
function textMitGrenzen(el) {
  const teile = [], gang = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (gang.nextNode()) teile.push(gang.currentNode.nodeValue);
  return teile.join(' ');
}

// Welche Kontrollwerte der offenen Lektion sind gerade grün? (null, wenn die Lektion nicht offen ist)
function gruenKs(id) {
  if (!aktLektion || aktLektion.id !== id) return null;
  const e = (fortschritt.status(id) || {}).eingaben || {};
  return new Set(aktLektion.kontrollen.filter(k => pruefe(k, e[k.id], e, pruefKontext).ok === true).map(k => k.id));
}

function schrittInfo(box) {
  const t = ((box.querySelector('.callout-titel') || {}).textContent || '').trim().replace(/^▶\s*/, '').replace(/^Tu das:\s*/, '');
  const m = t.match(/^(.+?)\s*\((\d+)\s*Min\)/);
  return { titel: m ? m[1] : t, min: m ? +m[2] : 0 };
}

// Welche ▶-Kästen sind erledigt? Abgehakt, oder alle Kontrollwerte grün, die der Kasten nennt.
// Ein Kasten ohne Kontrollwert gilt als erledigt, wenn der nächste Kasten mit neuen
// Kontrollwerten erledigt ist: Meist bereitet er ihn vor. Ein Prüfen-Kasten, der nur schon
// genannte Kontrollwerte wiederholt, zählt dafür nicht. Lieber einen Schritt zu viel zeigen
// als einen offenen überspringen: Erledigtes hakst du in der Leiste ab. Gleiche Regel für
// „Weiter, wo du warst“, die Leiste und den Plan nach der Kurzversion.
function erledigteKaesten(boxen, fertig, gruen) {
  const ks = boxen.map(b => (b.dataset.ks || '').split(',').filter(Boolean));
  const erl = ks.map((k, i) => fertig.includes(i) || (!!gruen && k.length > 0 && k.every(x => gruen.has(x))));
  const genannt = new Set(), neueKs = ks.map(k => {
    const neu = k.filter(x => !genannt.has(x));
    k.forEach(x => genannt.add(x));
    return neu;
  });
  // folgt: Ist der nächste Kasten mit neuen Kontrollwerten erledigt?
  let folgt = false;
  for (let i = boxen.length - 1; i >= 0; i--) {
    if (!ks[i].length) erl[i] = erl[i] || folgt;
    else if (neueKs[i].length) folgt = erl[i];
  }
  return erl;
}

// Nächster ▶-Schritt: der erste, der nicht erledigt ist. Ohne erledigten Schritt und ohne
// grünen Wert: null, dann führt „Weiter, wo du warst“ zum zuletzt gelesenen Abschnitt.
function naechsterSchritt(id) {
  const boxen = [...document.querySelectorAll('#lektion-inhalt .callout-todo')];
  if (!boxen.length) return null;
  const gruen = gruenKs(id);
  const erl = erledigteKaesten(boxen, (fortschritt.status(id) || {}).schritte || [], gruen);
  if (!erl.some(Boolean) && !(gruen && gruen.size)) return null;
  const i = erl.indexOf(false);
  if (i < 0) return { id: 'pruefstand', nr: boxen.length, von: boxen.length, titel: '', min: null, rest: 0, allesErledigt: true };
  const rest = boxen.reduce((s, b, k) => s + (erl[k] ? 0 : schrittInfo(b).min), 0);
  const x = schrittInfo(boxen[i]);
  return { id: 'schritt-' + (i + 1), nr: i + 1, von: boxen.length, titel: x.titel, min: x.min || null, rest };
}

function arbeit(id) { fortschritt.aendere(d => merkeArbeit(d, id), true); }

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

function naechsteOffene(id) {
  const i = kurs.lektionen.findIndex(x => x.id === id);
  for (let k = i + 1; k < kurs.lektionen.length; k++) if (offen(kurs.lektionen[k].id)) return kurs.lektionen[k];
  return null;
}

function ersteOffene() { return kurs.lektionen.find(l => offen(l.id)) || null; }

function fruehesteAngefangene() {
  return kurs.lektionen.find(l => { const s = fortschritt.status(l.id); return s && s.t > 0 && offen(l.id); }) || null;
}

function restOffen() { return kurs.lektionen.filter(l => status(l.id) === 'kurz' || status(l.id) === 'geliehen'); }

function allesGeschafft() { return kurs.lektionen.length > 0 && kurs.lektionen.every(l => status(l.id) === 'fertig'); }

// Wohin führt „Weiter, wo du warst“?
function weiterZiel() {
  const letzte = fortschritt.daten.letzte;
  if (letzte && kurs.nachId.has(letzte.id)) {
    if (offen(letzte.id)) {
      const sch = letzte.schritt;
      // Schon ein Schritt erledigt (abgehakt oder grün): zum nächsten ▶-Schritt
      if (sch) {
        return { lektion: kurs.nachId.get(letzte.id), text: 'Weiter, wo du warst', abschnitt: sch.id, schritt: sch };
      }
      return { lektion: kurs.nachId.get(letzte.id), text: 'Weiter, wo du warst', abschnitt: letzte.abschnitt || '', abschnittTitel: letzte.abschnittTitel || '' };
    }
    const n = naechsteOffene(letzte.id);
    if (n) return { lektion: n, text: 'Nächste Lektion', abschnitt: '' };
  }
  const a = fruehesteAngefangene();
  if (a) return { lektion: a, text: 'Weiter, wo du warst', abschnitt: '' };
  const l = ersteOffene();
  return l ? { lektion: l, text: letzte ? 'Nächste Lektion' : 'Los geht’s', abschnitt: '' } : null;
}

function aktualisiereRang() {
  const b = bilanz(fortschritt.daten, kurs.lektionen);
  document.getElementById('rang-name').textContent = b.rang;
  document.getElementById('rang-xp').textContent = b.xp + ' XP';
  const ziel = weiterZiel();
  let anteil = 0, text = '';
  const m = ziel ? kurs.module.find(mm => mm.lektionen.includes(ziel.lektion)) : null;
  if (m) {
    const fertig = m.lektionen.filter(l => status(l.id) === 'fertig').length;
    anteil = fertig / m.lektionen.length;
    text = `M${m.nr}: ${fertig} von ${m.lektionen.length} geschafft`;
  } else if (allesGeschafft()) { anteil = 1; text = 'Alles geschafft'; }
  document.getElementById('rang-balken').style.width = Math.round(anteil * 100) + '%';
  const mt = document.getElementById('rang-modul');
  if (mt) mt.textContent = text;
}

// ------------------------------------------------------------------ Router
async function route(erzwingen = false, grund = 'navigation') {
  const roh = location.hash.slice(1) || '/';
  const teile = roh.split('/').filter(Boolean).map(t => { try { return decodeURIComponent(t); } catch (e) { return t; } });
  const [art, id, abschnitt] = teile;
  if (!erzwingen && art === 'l' && ansicht.art === 'l' && ansicht.id === id) {
    if (rueckSprung && location.hash === rueckSprung.hash) {
      springZurueck();
      if (leisteJetzt) leisteJetzt.aktualisiere();
      return;
    }
    // Wieder zurück nach Vor und Zurück: Die Stelle steht im Verlauf
    const gemerkt = !abschnitt && history.state && history.state.rueck;
    if (gemerkt) {
      const boxen = [...document.querySelectorAll('#lektion-inhalt .callout-todo')];
      rueckSprung = { y: gemerkt.y, nr: gemerkt.nr, hash: location.hash, anker: (gemerkt.nr && boxen[gemerkt.nr - 1]) || null, versatz: gemerkt.versatz || 0 };
      springZurueck();
      if (leisteJetzt) leisteJetzt.aktualisiere();
      return;
    }
    scrolleZu(abschnitt);
    return;
  }
  if (!erzwingen && art === 'n' && ansicht.art === 'n' && ansicht.id === id) { scrolleZu(abschnitt); return; }
  aufraeumenJetzt();
  ansicht = { art: art || 'karte', id: id || '', text: '', pfad: '' };
  try {
    if (!art) await zeigeKarte();
    else if (art === 'l') await zeigeLektion(id, abschnitt);
    else if (art === 'n') await zeigeNotiz(id, abschnitt);
    else if (art === 'labor') await zeigeLabor();
    else if (art === 'finale') await zeigeFinale();
    else if (art === 'fortschritt') zeigeFortschritt();
    else if (art === 'einstellungen') await zeigeEinstellungen();
    else if (art === 'abschluss') zeigeAbschluss();
    else nichtGefunden('Diese Seite gibt es nicht.');
  } catch (e) {
    console.error(e);
    nichtGefunden(e.message);
  }
  aktualisiereRang();
  // Karte, Labor, Fortschritt, Finale und Einstellungen beginnen oben. Lektionen und Notizen
  // scrollen selbst (zum Abschnitt oder nach oben), Live-Reload setzt die alte Stelle danach wieder.
  if (grund === 'navigation' && art !== 'l' && art !== 'n') window.scrollTo({ top: 0, behavior: 'instant' });
  if (grund === 'navigation') haupt.focus({ preventScroll: true });
}

// Zurück an die Stelle vor dem Sprung zum Prüfstand: der gemerkte Kasten steht wieder genau dort
function springZurueck() {
  const r = rueckSprung;
  rueckSprung = null;
  if (!r) return;
  const top = r.anker && r.anker.isConnected ? window.scrollY + r.anker.getBoundingClientRect().top - r.versatz : r.y;
  window.scrollTo({ top: Math.max(0, top), behavior: sanft() });
  // Fokus aus dem Prüfstand holen, sonst tippt die Leertaste ins Ausgabefeld statt zu scrollen
  const aktiv = document.activeElement;
  if (aktiv && aktiv.closest && aktiv.closest('#pruefstand')) {
    if (r.anker && r.anker.isConnected) {
      if (!r.anker.hasAttribute('tabindex')) r.anker.setAttribute('tabindex', '-1');
      r.anker.focus({ preventScroll: true });
    } else aktiv.blur();
  }
}

function scrolleZu(abschnitt) {
  if (!abschnitt) { window.scrollTo({ top: 0 }); return; }
  const ziel = document.getElementById(abschnitt);
  if (ziel) ziel.scrollIntoView({ behavior: sanft(), block: 'start' });
  if (abschnitt === 'pruefstand') {
    const feld = document.getElementById('einfuegen') || document.querySelector('#pruefstand input');
    if (feld) setTimeout(() => feld.focus({ preventScroll: true }), ruhig() ? 0 : 450);
  }
}

function nichtGefunden(text) {
  setzeNav('');
  timer.setzeTitel('Nicht gefunden');
  haupt.innerHTML = `<div class="ansicht notiz"><h1>Hier ist nichts.</h1><p>${esc(text)}</p><p><a class="knopf primaer" href="#/">Zur Level-Karte</a></p></div>`;
}

// ------------------------------------------------------------------ Karte
async function zeigeKarte() {
  setzeNav('karte');
  timer.setzeTitel('');
  const ziel = weiterZiel();
  const b = bilanz(fortschritt.daten, kurs.lektionen);
  const akt = ziel ? ziel.lektion.id : '';
  const rest = restOffen();
  let bisBoss = 0, bossId = '';
  if (ziel) {
    const m = kurs.module.find(mm => mm.lektionen.includes(ziel.lektion));
    for (const x of m.lektionen.slice(m.lektionen.indexOf(ziel.lektion))) {
      if (offen(x.id)) bisBoss += minuten(x);
      if (x.art === 'boss') { bossId = x.id; break; }
    }
  }
  const abschnittText = ziel && ziel.schritt
    ? esc(ziel.schritt.allesErledigt ? 'Alle Schritte erledigt: weiter im Prüfstand'
      : `Schritt ${ziel.schritt.nr} von ${ziel.schritt.von}: ${ziel.schritt.titel}` + (ziel.schritt.min ? ` · ≈ ${ziel.schritt.min} Min` : '') + (ziel.schritt.rest > (ziel.schritt.min || 0) ? ` · Lektion noch ≈ ${ziel.schritt.rest} Min` : ''))
    : ziel && ziel.abschnitt
    ? 'Abschnitt: ' + esc(ziel.abschnittTitel || ziel.abschnitt.replace(/-/g, ' '))
    : `${esc(ziel ? ziel.lektion.minuten : '')} Minuten`;
  const tippt = sessionStorage.getItem('kivn.boot') ? '' : ' tippt';
  sessionStorage.setItem('kivn.boot', '1');
  const weiterHtml = ziel
    ? `<a class="weiter-knopf" id="weiter" href="#/l/${ziel.lektion.id}${ziel.abschnitt ? '/' + encodeURIComponent(ziel.abschnitt) : ''}">
        <small>${esc(ziel.text)}</small><b>${esc(ziel.lektion.id)} · ${esc(ziel.lektion.titel)}</b><small>${abschnittText}</small></a>`
    : `<a class="weiter-knopf" id="weiter" href="#/abschluss"><small>Alles geschafft</small><b>Abschluss ansehen</b><small>${kurs.lektionen.length} von ${kurs.lektionen.length}</small></a>`;
  haupt.innerHTML = `
  <div class="ansicht">
    <p class="boot${tippt}" aria-hidden="true"><span class="boot-befehl">$ ki-von-null --status</span><span class="boot-antwort">${kurs.lektionen.length} Lektionen · ${kurs.module.length} Bosse · ${b.fertig} geschafft · ${fortschritt.serverOk ? 'Fortschritt doppelt gesichert' : 'Fortschritt nur im Browser'}</span></p>
    <div class="start-kopf">
      <div>
        <h1>Deine eigene KI,<br>Neuron für Neuron.</h1>
        <p>Vom ersten Neuron bis zum Mini-GPT, das deinen Text fortsetzt. Jede Lektion: eine Idee, eine Aufgabe, ein sichtbares Ergebnis.</p>
      </div>
      ${weiterHtml}
    </div>
    ${rest.length ? `<div class="rest-offen"><b>Rest offen:</b> ${rest.map(l => `<a class="chip ${status(l.id)}" href="#/l/${l.id}">${esc(l.id)} · ${status(l.id) === 'kurz' ? 'nur Kurzversion' : 'geliehen, später selbst bauen'}</a>`).join(' ')}</div>` : ''}
    <div class="karte-rahmen" id="karte"></div>
    <div class="legende"><span><i></i>offen</span><span><i class="f"></i>geschafft</span><span><i class="k"></i>gestrichelt: nur Kurzversion</span><span><i class="g"></i>lila: geliehen</span><span><i class="j"></i>du bist hier</span><span><i class="b"></i>Bosskampf</span></div>
    ${modulListe(kurs.module, status, akt)}
    <div class="statistik">
      <span><b>${b.fertig}</b>von ${kurs.lektionen.length} geschafft</span>
      <span><b>${b.bosse}</b>von ${kurs.module.length} Bossen besiegt</span>
      ${bossId ? `<span><b>${dauerText(bisBoss)}</b>bis zum Bosskampf ${esc(bossId)}, geschätzt</span>` : ''}
    </div>
    <div class="start-raster">
      <a class="kachel" href="#/n/KI Masterplan"><h3>Masterplan</h3><p>Alle Module, Zeitbedarf und Wochenplan.</p></a>
      <a class="kachel" href="#/labor"><h3>Labor</h3><p>Neuron, Fehlergebirge, Ziffern, Attention, Bauteile abschalten, Textgenerator.</p></a>
      <a class="kachel" href="#/finale"><h3>Finale</h3><p>Deine selbst trainierte KI läuft hier live.</p></a>
      <a class="kachel" href="#/n/KI Pannenhilfe"><h3>Pannenhilfe</h3><p>Etwas klemmt? Hier stehen die häufigsten Fehler mit Lösung.</p></a>
    </div>
  </div>`;
  if (kurs.module.length) {
    const rahmen = document.getElementById('karte');
    // Bis 1300 px die schmale Karte: Die breite wäre dort nur noch 7 bis 8 px groß beschriftet
    const schmal = matchMedia('(max-width: 1300px)');
    const male = () => zeichneKarte(rahmen, kurs.module, status, akt, schmal.matches);
    male();
    schmal.addEventListener('change', male);
    aufraeumen.push(() => schmal.removeEventListener('change', male));
  }
}

// Kopierknopf an Code-Blöcken (Python, Terminal, Text), damit lange Datenzeilen nicht abgetippt werden müssen
function kopierKnoepfe(wurzel) {
  for (const fig of wurzel.querySelectorAll('figure.block-code')) {
    const cap = fig.querySelector('figcaption');
    const pre = fig.querySelector('pre');
    if (!cap || !pre || cap.querySelector('.kopier-knopf')) continue;
    const k = document.createElement('button');
    k.type = 'button';
    k.className = 'kopier-knopf';
    k.textContent = 'Kopieren';
    k.setAttribute('aria-label', 'Code kopieren');
    k.addEventListener('click', async () => {
      const text = pre.textContent;
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
        ta.remove();
      }
      k.textContent = ok ? 'Kopiert ✓' : 'Markier den Code selbst';
      setTimeout(() => { k.textContent = 'Kopieren'; }, 1800);
    });
    cap.appendChild(k);
  }
}

// Formeln und Bilder, die breiter als das Fenster sind: rechts ausblenden und Hinweis zeigen
function markiereUeberlauf(wurzel) {
  const pres = [...wurzel.querySelectorAll('figure > pre')];
  if (!pres.length) return;
  const pruefe = pre => {
    const mehr = pre.scrollWidth > pre.clientWidth + 2;
    const amEnde = pre.scrollLeft + pre.clientWidth >= pre.scrollWidth - 2;
    pre.classList.toggle('mehr-rechts', mehr && !amEnde);
    if (mehr) pre.tabIndex = 0; else pre.removeAttribute('tabindex');
    const cap = pre.parentElement.querySelector('figcaption');
    let h = cap && cap.querySelector('.mehr-hinweis');
    if (mehr && cap && !h) {
      h = document.createElement('span');
      h.className = 'mehr-hinweis';
      h.textContent = ' · breiter als das Fenster, seitlich scrollen →';
      cap.appendChild(h);
    } else if (!mehr && h) h.remove();
  };
  pres.forEach(pre => pre.addEventListener('scroll', () => pruefe(pre), { passive: true }));
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(e => e.forEach(x => pruefe(x.target)));
    pres.forEach(pre => ro.observe(pre));
    aufraeumen.push(() => ro.disconnect());
  } else pres.forEach(pruefe);
}

// ------------------------------------------------------------------ Lektion
async function zeigeLektion(id, abschnitt) {
  const l = kurs.nachId.get(id);
  if (!l) return nichtGefunden('Lektion ' + id + ' gibt es nicht.');
  setzeNav('karte');
  const text = await ladeNotiz(l.pfad);
  ansicht.text = text;
  ansicht.pfad = l.pfad;
  const { daten, rumpf } = parseFrontmatter(text);
  const kontrollen = kontrollenAus(rumpf);
  const kurzIds = String(daten.kurzversion || '').split(/[,\s]+/).filter(x => /^K\d+$/i.test(x)).map(x => x.toUpperCase());
  aktLektion = { id, kontrollen };
  const naechsteL = naechste(id);
  const modul = kurs.module.find(m => m.lektionen.includes(l));
  const boss = l.art === 'boss';
  const pos = modul.lektionen.indexOf(l);
  const bossIdx = modul.lektionen.findIndex(x => x.art === 'boss');
  const modulRest = modul.lektionen.filter(x => offen(x.id)).reduce((s, x) => s + minuten(x), 0);
  const ort = (boss ? `Bosskampf von M${modul.nr}` : `Lektion ${pos + 1} von ${modul.lektionen.length} in M${modul.nr}` + (bossIdx > pos ? ` · Bosskampf in ${bossIdx - pos}` : ''))
    + ` · Modul noch ${dauerText(modulRest)}`;
  timer.setzeTitel(l.id + ' ' + (l.titel || ''));
  abschnittJetzt = { id: '', titel: '' };

  haupt.innerHTML = `
  <div class="ansicht lektion">
    <nav class="schiene" aria-label="Abschnitte"><ol id="schiene"></ol></nav>
    <article>
      <header class="lektion-kopf">
        <p class="prompt-zeile" aria-hidden="true">~/ki-von-null/M${zweistellig(modul.nr)} $ ./start ${esc(l.id)}</p>
        <div class="zeile">
          <span class="chip ${boss ? 'boss' : 'id'}">${esc(l.id)}</span>
          <span class="chip">M${esc(l.modul)} ${esc(l.modulname || '')}</span>
          <span>${esc(l.minuten || '?')} Minuten</span>
          ${l.aufgabe ? `<span>Aufgabe: ${esc(l.aufgabe)}</span>` : ''}
          <span class="chip status-chip" id="status-chip" hidden></span>
        </div>
        <h1>${esc(l.titel || daten.titel || id)}</h1>
        <p class="ort">${esc(ort)}</p>
        <div class="werkzeuge">
          <button class="knopf timer" id="timer" type="button" aria-pressed="false" title="Fokus-Timer starten oder anhalten. Er läuft auch weiter, wenn du die Seite wechselst.">Fokus</button>
          ${rumpf.includes('[!kurz]') ? '<button class="knopf" id="kurz" type="button" aria-pressed="false">5-Minuten-Version</button>' : ''}
          ${naechsteL ? `<button class="knopf" id="ueberspringen" type="button" aria-expanded="false">Überspringen</button>` : ''}
        </div>
        ${naechsteL ? `<div class="ueberspringen-frage" id="ueberspringen-frage" hidden>
          <p>Spätere Lektionen nutzen, was du hier baust. Markier ${esc(id)} lieber als geliehen: Dann steht sie auf der Karte unter „Rest offen“ und du holst sie später nach.</p>
          <p class="knopf-reihe"><button class="knopf primaer klein" id="ueberspringen-geliehen" type="button">Als geliehen markieren, weiter zu ${esc(naechsteL.id)}</button>
          <a class="knopf klein" href="#/l/${naechsteL.id}">Nur ansehen, später zurück</a>
          <button class="knopf klein" id="ueberspringen-nein" type="button">Doch hierbleiben</button></p>
        </div>` : ''}
      </header>
      <div class="inhalt" id="lektion-inhalt"></div>
    </article>
    <aside class="pruefstand" id="pruefstand" aria-label="Prüfstand"></aside>
  </div>
  <div class="leiste" id="leiste" hidden>
    <button class="leiste-timer" id="leiste-timer" type="button" hidden></button>
    <span class="leiste-schritt" id="leiste-schritt" aria-live="off"></span>
    <a class="knopf klein pruef-sprung" id="pruef-sprung" href="#/l/${esc(id)}/pruefstand">Prüfstand</a>
    <button class="knopf klein rueck-sprung" id="rueck-sprung" type="button" hidden></button>
  </div>`;

  const inhalt = document.getElementById('lektion-inhalt');
  inhalt.innerHTML = renderMarkdown(rumpf, linkCtx());
  markiereUeberlauf(inhalt);
  kopierKnoepfe(inhalt);
  const abschnitte = gliedere(inhalt);
  baueSchiene(abschnitte, id);
  const schritte = baueSchritte(inhalt, id, new Set(kontrollen.map(k => k.id)));
  merkeHinweise(inhalt, id);
  baueVorhersagen(inhalt, id);
  const aufgabe = abschnitte.find(a => a.id === 'aufgabe') || abschnitte[0] || null;
  baueWeiter(inhalt, l, naechsteL, aufgabe, kurzIds);
  const verdeck = verdeckeSollwerte(inhalt);
  // Erst nach oben, dann Widgets einbauen: Sonst sehen sie noch die Scroll-Lage der vorigen Seite
  if (!abschnitt) window.scrollTo({ top: 0, behavior: 'instant' });
  await montiereWidgets(inhalt, id);
  let kurzAn = false;
  pruefstand = bauePruefstand(document.getElementById('pruefstand'), l, kontrollen, kurzIds, { schritte, verdeck });
  const timerKnopf = document.getElementById('timer');
  aufraeumen.push(timer.knopf(timerKnopf, () => (kurzAn ? 5 : (+l.minuten || 25)), id));
  timerKnopf.addEventListener('timer', () => arbeit(id));
  leisteJetzt = platzierePruefstand(inhalt, id);
  timer.zeigeNeu();

  const ueberKnopf = document.getElementById('ueberspringen');
  if (ueberKnopf) {
    const frage = document.getElementById('ueberspringen-frage');
    const zeige = an => { frage.hidden = !an; ueberKnopf.setAttribute('aria-expanded', String(an)); };
    ueberKnopf.addEventListener('click', () => zeige(frage.hidden));
    document.getElementById('ueberspringen-nein').addEventListener('click', () => zeige(false));
    document.getElementById('ueberspringen-geliehen').addEventListener('click', () => {
      const s = fortschritt.lektion(id);
      if (!s.geliehen && !s.fertig) {
        // Überspringen bringt keine XP. XP für „geliehen“ gibt es nur über den Notausgang im Prüfstand.
        fortschritt.aendere(d => { s.geliehen = true; s.uebersprungen = true; s.geliehenAm = Date.now(); merkeArbeit(d, id); });
        toast(id + ' steht jetzt unter „Rest offen“. Später baust du sie selbst.', 'gut', 5000);
      }
      location.hash = '#/l/' + naechsteL.id;
    });
  }
  const kurzKnopf = document.getElementById('kurz');
  if (kurzKnopf) {
    const setze = (an, vomKlick) => {
      kurzAn = an;
      kurzKnopf.setAttribute('aria-pressed', String(an));
      kurzKnopf.textContent = an ? '5-Minuten-Version: an' : '5-Minuten-Version';
      inhalt.classList.toggle('kurz-modus', an);
      const box = inhalt.querySelector('[data-typ="kurz"]');
      if (box && box.tagName === 'DETAILS' && an) box.open = true;
      pruefstand.kurzModus(an);
      timer.zeigeNeu();
      if (an) sessionStorage.setItem('kivn.kurz', id);
      else if (sessionStorage.getItem('kivn.kurz') === id) sessionStorage.removeItem('kivn.kurz');
      if (an && vomKlick) {
        if (box) box.scrollIntoView({ behavior: sanft(), block: 'start' });
        // Die 5 Minuten laufen sofort, außer ein Fokus-Timer läuft schon
        if (!timer.laeuft()) { timer.starte(5, id); toast('Fokus-Timer: 5 Minuten laufen.', 'gut', 2200); }
        arbeit(id);
      }
    };
    kurzKnopf.addEventListener('click', () => setze(!kurzAn, true));
    if (sessionStorage.getItem('kivn.kurz') === id) setze(true, false);
  }
  // Wer zwei Minuten in einer Lektion bleibt, arbeitet daran
  const zweiMinuten = setTimeout(() => arbeit(id), 120000);
  aufraeumen.push(() => clearTimeout(zweiMinuten));
  if (abschnitt) setTimeout(() => scrolleZu(abschnitt), 60); else window.scrollTo({ top: 0, behavior: 'instant' });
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
  const titel = new Map(abschnitte.map(a => [a.id, a.titel]));
  let merkTimer = null;
  const beob = new IntersectionObserver(eintraege => {
    for (const e of eintraege) {
      if (!e.isIntersecting) continue;
      const aid = e.target.dataset.abschnitt;
      ol.querySelectorAll('li').forEach(li => li.classList.toggle('hier', li.dataset.id === aid));
      const li = ol.querySelector(`li[data-id="${CSS.escape(aid)}"]`);
      if (li) li.classList.add('gesehen');
      abschnittJetzt = { id: aid, titel: titel.get(aid) || '' };
      clearTimeout(merkTimer);
      merkTimer = setTimeout(() => {
        const d = fortschritt.daten;
        if (d.letzte && d.letzte.id === id && d.letzte.abschnitt !== aid) {
          fortschritt.aendere(dd => { dd.letzte.abschnitt = aid; dd.letzte.abschnittTitel = titel.get(aid) || ''; }, true);
        }
      }, 500);
    }
  }, { rootMargin: '-30% 0px -60% 0px' });
  abschnitte.forEach(a => beob.observe(a.sektion));
  aufraeumen.push(() => { beob.disconnect(); clearTimeout(merkTimer); });
}

// „Tu das“-Schritte abhaken
function baueSchritte(inhalt, id, kontrollIds = new Set()) {
  const boxen = [...inhalt.querySelectorAll('.callout-todo')];
  const setzer = [];
  boxen.forEach((box, i) => {
    box.id = 'schritt-' + (i + 1);
    // Diese Kontrollwerte nennt der Schritt. Sind alle grün, gilt er als erledigt.
    box.dataset.ks = kIdsIn(textMitGrenzen(box)).filter(k => kontrollIds.has(k)).join(',');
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
      const war = fortschritt.lektion(id).schritte.includes(i);
      fortschritt.aendere(d => {
        const s = fortschritt.lektion(id);
        if (war) s.schritte = s.schritte.filter(x => x !== i);
        else s.schritte.push(i);
        merkeArbeit(d, id);
      });
      setze();
      if (!war) toast('+' + XP.schritt + ' XP · Schritt ' + (i + 1) + ' von ' + boxen.length, 'gut', 1800);
      aktualisiereRang();
      if (pruefstand) pruefstand.info();
    });
    box.appendChild(knopf);
    setze();
    setzer.push(setze);
  });
  return { anzahl: boxen.length, auffrischen() { setzer.forEach(f => f()); } };
}

function merkeHinweise(inhalt, id) {
  const stufe = { tip: 1, example: 2, abstract: 3 };
  inhalt.querySelectorAll('section[data-abschnitt="hinweise"] details.callout').forEach(d => {
    d.addEventListener('toggle', () => {
      if (!d.open) return;
      const s = stufe[d.dataset.typ] || 0;
      fortschritt.aendere(dd => {
        const st = fortschritt.lektion(id);
        if (s > (st.hinweis || 0)) st.hinweis = s;
        merkeArbeit(dd, id);
      }, true);
      if (pruefstand) pruefstand.info();
    });
  });
}

// Feld „Deine Vorhersage“ in jedem Vorhersage-Kasten
function baueVorhersagen(inhalt, id) {
  [...inhalt.querySelectorAll('.callout-vorhersage')].forEach((box, i) => {
    const wert = (fortschritt.lektion(id).vorhersagen || {})[i] || '';
    const feld = document.createElement('div');
    feld.className = 'vorhersage-feld';
    feld.innerHTML = `<label for="vh-${i}">Deine Vorhersage</label>
      <div class="eingabe-zeile"><input id="vh-${i}" class="feld" type="text" autocomplete="off" spellcheck="false" value="${esc(wert)}" placeholder="kurz notieren, dann ausprobieren">
      <button class="knopf klein" type="button">Festhalten</button></div>
      <span class="status-zeile" aria-live="polite"></span>`;
    box.appendChild(feld);
    const eingabe = feld.querySelector('input');
    const knopf = feld.querySelector('button');
    const zeile = feld.querySelector('.status-zeile');
    const zeige = () => {
      const s = fortschritt.lektion(id);
      const v = (s.vorhersagen || {})[i];
      zeile.textContent = !v ? '' : s.fertig ? 'Lektion grün. Stimmte deine Vorhersage?' : 'Festgehalten. Jetzt ausprobieren und vergleichen.';
      box.classList.toggle('erledigt', !!v);
    };
    const sichern = () => {
      const v = eingabe.value.trim();
      fortschritt.aendere(d => {
        const s = fortschritt.lektion(id);
        s.vorhersagen = s.vorhersagen || {};
        if (v) s.vorhersagen[i] = v; else delete s.vorhersagen[i];
        (s.vorhersagenT = s.vorhersagenT || {})[i] = Date.now();
        merkeArbeit(d, id);
      }, true);
      zeige();
      if (v) toast('Vorhersage festgehalten.', 'gut', 1600);
    };
    knopf.addEventListener('click', sichern);
    eingabe.addEventListener('keydown', e => { if (e.key === 'Enter') sichern(); });
    zeige();
  });
}

function baueWeiter(inhalt, l, naechsteL, aufgabe, kurzIds = []) {
  const sek = inhalt.querySelector('section[data-abschnitt="hier-geht-es-weiter"]');
  if (!sek) return;
  sek.classList.add('weiter-ende');
  const p = document.createElement('p');
  p.className = 'weiter-knoepfe';
  const letzte = kurs.lektionen[kurs.lektionen.length - 1];
  if (naechsteL) p.innerHTML = `<a class="knopf primaer" id="weiter-knopf" href="#/l/${naechsteL.id}">Weiter: ${esc(naechsteL.id)} · ${esc(naechsteL.titel)}</a> <a class="knopf" href="#/">Zur Karte</a>`;
  else if (letzte && letzte.id === l.id) p.innerHTML = '<a class="knopf primaer" id="weiter-knopf" href="#/abschluss">Abschluss ansehen</a> <a class="knopf" href="#/">Zur Karte</a>';
  else p.innerHTML = '<a class="knopf primaer" href="#/">Zur Karte</a>';
  sek.appendChild(p);
  // Im 5-Minuten-Modus steht hier kein Erfolgstext, sondern der Plan fürs nächste Mal
  const kurz = document.createElement('div');
  kurz.className = 'kurz-weiter';
  const ab = aufgabe ? `<a href="#/l/${l.id}/${encodeURIComponent(aufgabe.id)}">${esc(aufgabe.titel)}</a>` : 'Aufgabe';
  const boxen = [...inhalt.querySelectorAll('.callout-todo')];
  // Erster offene Schritt, wenn die Kontrollwerte der Kurzversion grün sind: dieselbe Regel wie
  // „Weiter, wo du warst“ auf der Karte, damit beide dasselbe sagen
  const erster = erledigteKaesten(boxen, (fortschritt.status(l.id) || {}).schritte || [], new Set(kurzIds)).indexOf(false);
  const start = erster >= 0 ? `<a href="#/l/${l.id}/schritt-${erster + 1}">Schritt ${erster + 1}: ${esc(schrittInfo(boxen[erster]).titel)}</a>` : ab;
  kurz.innerHTML = `<p><b>Kurzversion: Das reicht für heute.</b> Nächstes Mal machst du den Rest von ${esc(l.id)}, ab ${start}. „Weiter, wo du warst“ auf der Karte bringt dich dorthin, und der Rest steht unter „Rest offen“.</p>
    <p><a class="knopf primaer" href="#/">Zur Karte</a>${naechsteL ? ` <a class="knopf" href="#/l/${naechsteL.id}">Trotzdem weiter: ${esc(naechsteL.id)}</a>` : ''}</p>`;
  sek.appendChild(kurz);
}

// Sollwerte in der Kontrolltabelle verdecken, bis du etwas eingetragen hast
function verdeckeSollwerte(inhalt) {
  const zellen = new Map();
  const sek = inhalt.querySelector('section[data-abschnitt="kontrollwerte"]');
  if (sek) {
    for (const tab of sek.querySelectorAll('table')) {
      const kopf = [...tab.querySelectorAll('thead th')].map(th => th.textContent.trim().toLowerCase());
      const i = kopf.indexOf('sollwert');
      if (i < 0) continue;
      let neu = 0;
      for (const tr of tab.querySelectorAll('tbody tr')) {
        const k = (tr.children[0] ? tr.children[0].textContent : '').trim().toUpperCase();
        const z = tr.children[i];
        if (!z || !/^K\d+$/.test(k)) continue;
        z.classList.add('verdeckt');
        z.tabIndex = 0;
        z.setAttribute('role', 'button');
        z.setAttribute('aria-label', 'Sollwert ' + k + ' zeigen');
        z.title = 'Klick zeigt den Sollwert';
        const zeigen = () => {
          z.classList.remove('verdeckt');
          z.removeAttribute('role');
          z.removeAttribute('aria-label');
          z.removeAttribute('tabindex');
          z.removeAttribute('title');
        };
        z.addEventListener('click', zeigen);
        z.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zeigen(); } });
        zellen.set(k, zeigen);
        neu++;
      }
      if (neu) {
        const hinweis = document.createElement('p');
        hinweis.className = 'hinweis-zeile';
        hinweis.textContent = 'Sollwerte sind verdeckt, damit deine Vorhersage zählt. Ein Klick zeigt einen Wert. Von selbst erscheint er, sobald dein Wert grün ist oder nach dem zweiten Fehlversuch.';
        (tab.closest('.tabelle-wrap') || tab).before(hinweis);
      }
    }
  }
  return {
    // zeigen(k): true, wenn K grün ist oder der Sollwert nach dem 2. Fehlversuch ohnehin im Prüfstand steht
    pruefe(zeigen, fertig) {
      for (const [k, aufdecken] of zellen) if (fertig || zeigen(k)) aufdecken();
    }
  };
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

// Schmale Fenster (Terminal links, Browser rechts): Prüfstand direkt hinter die Kontrollwerte
// Dazu unten eine Leiste: Timer, Schritt im Blick, Restzeit, Sprung zum Prüfstand und zurück.
function platzierePruefstand(inhalt, id) {
  const ps = document.getElementById('pruefstand');
  const huelle = document.querySelector('.ansicht.lektion');
  const leiste = document.getElementById('leiste');
  const sprung = document.getElementById('pruef-sprung');
  const rueck = document.getElementById('rueck-sprung');
  const schrittEl = document.getElementById('leiste-schritt');
  const schmal = matchMedia('(max-width: 1100px)');
  let psSichtbar = false;
  const aktualisiere = () => {
    if (leiste.hidden) return;
    const boxen = [...inhalt.querySelectorAll('.callout-todo')];
    let nr = 0;
    // Schritt im Blick: letzter Kasten, der über der Leselinie (oberes Viertel) beginnt
    boxen.forEach((b, i) => { if (b.getBoundingClientRect().top < innerHeight * 0.25) nr = i + 1; });
    const erl = erledigteKaesten(boxen, (fortschritt.status(id) || {}).schritte || [], gruenKs(id));
    const rest = boxen.reduce((s, b, i) => s + (i >= Math.max(0, nr - 1) && !erl[i] ? schrittInfo(b).min : 0), 0);
    schrittEl.textContent = boxen.length
      ? (nr ? `Schritt ${nr}/${boxen.length}` : `${boxen.length} Schritte`) + (rest ? ` · noch ≈ ${rest} Min` : ' · alle erledigt')
      : '';
    sprung.classList.toggle('weg', psSichtbar);
    rueck.hidden = !(rueckSprung && psSichtbar);
    rueck.textContent = '↩ zurück' + (rueckSprung && rueckSprung.nr ? ' zu Schritt ' + rueckSprung.nr : '');
  };
  const platziere = () => {
    const kw = inhalt.querySelector('section[data-abschnitt="kontrollwerte"]');
    if (schmal.matches && kw) { if (kw.nextElementSibling !== ps) kw.after(ps); }
    else if (ps.parentElement !== huelle) huelle.appendChild(ps);
    leiste.hidden = !schmal.matches;
    document.documentElement.classList.toggle('mit-leiste', schmal.matches);
    aktualisiere();
    hoehe();
  };
  // Sprungziele und Fokus enden über der Leiste, auch wenn sie zweizeilig wird
  const hoehe = () => document.documentElement.style.setProperty('--leiste-h', (leiste.hidden ? 0 : leiste.offsetHeight) + 'px');
  const leisteBeob = 'ResizeObserver' in window ? new ResizeObserver(hoehe) : null;
  if (leisteBeob) leisteBeob.observe(leiste);
  // Sprung zum Prüfstand: Stelle merken, damit „↩ zurück“ und die Zurück-Taste dorthin führen
  sprung.addEventListener('click', e => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const nr = (schrittEl.textContent.match(/^Schritt (\d+)/) || [])[1];
    const boxen = [...inhalt.querySelectorAll('.callout-todo')];
    const anker = (nr && boxen[+nr - 1]) || [...inhalt.querySelectorAll(':scope > section')].find(sk => sk.getBoundingClientRect().bottom > 0) || null;
    rueckSprung = { y: window.scrollY, nr: nr ? +nr : 0, hash: location.hash, anker, versatz: anker ? anker.getBoundingClientRect().top : 0 };
    if (!location.hash.endsWith('/pruefstand')) {
      history.replaceState(Object.assign({}, history.state, { rueck: { y: rueckSprung.y, nr: rueckSprung.nr, versatz: rueckSprung.versatz } }), '');
      history.pushState(null, '', '#/l/' + id + '/pruefstand');
    }
    scrolleZu('pruefstand');
    aktualisiere();
  });
  rueck.addEventListener('click', () => {
    if (!rueckSprung) return;
    if (location.hash !== rueckSprung.hash && location.hash.endsWith('/pruefstand')) { history.back(); return; }
    springZurueck();
    aktualisiere();
  });
  const timerKnopf = document.getElementById('leiste-timer');
  timerKnopf.addEventListener('click', () => { timer.klick(); arbeit(id); });
  let rahmen = 0;
  const beimScrollen = () => { if (!rahmen) rahmen = requestAnimationFrame(() => { rahmen = 0; aktualisiere(); }); };
  addEventListener('scroll', beimScrollen, { passive: true });
  const beimAendern = () => aktualisiere();
  fortschritt.addEventListener('aenderung', beimAendern);
  fortschritt.addEventListener('extern', beimAendern);
  platziere();
  schmal.addEventListener('change', platziere);
  let beob = null;
  if ('IntersectionObserver' in window) {
    beob = new IntersectionObserver(e => { psSichtbar = e[0].isIntersecting; aktualisiere(); });
    beob.observe(ps);
  }
  aufraeumen.push(() => {
    schmal.removeEventListener('change', platziere);
    removeEventListener('scroll', beimScrollen);
    fortschritt.removeEventListener('aenderung', beimAendern);
    fortschritt.removeEventListener('extern', beimAendern);
    cancelAnimationFrame(rahmen);
    document.documentElement.classList.remove('mit-leiste');
    if (beob) beob.disconnect();
    if (leisteBeob) leisteBeob.disconnect();
  });
  return { aktualisiere };
}

// ------------------------------------------------------------------ Prüfstand
function bauePruefstand(box, l, kontrollen, kurzIds, { schritte, verdeck }) {
  const id = l.id;
  const st = fortschritt.lektion(id);
  let kurz = false;
  let geliehenGemeldet = false;
  box.innerHTML = `
  <section class="panel" aria-labelledby="pt">
    <h2 id="pt">Prüfstand</h2>
    <p class="klein">Trag deine Ergebnisse ein oder füg die Ausgabe deines Programms ein. Stimmt ein Wert, wird er sofort grün. Ob er falsch ist, sagt der Prüfstand erst nach Enter oder wenn du das Feld verlässt. Tipp: Druck K1, sobald du ihn hast, und prüf gleich.</p>
    <p class="kurz-banner" id="kurz-banner" hidden></p>
    <div id="kontrollen"></div>
    ${kontrollen.length ? `<label class="sr-only" for="einfuegen">Programmausgabe einfügen</label>
    <textarea class="einfuegen" id="einfuegen" spellcheck="false" placeholder="Ausgabe hier einfügen, zum Beispiel:&#10;K1 0.5&#10;K2 12&#10;&#10;Tipp: K1 drucken und sofort prüfen, nicht erst am Ende."></textarea>` : ''}
    <div class="urteil" id="urteil" aria-live="polite"></div>
  </section>
  <section class="panel">
    <h2>Diese Lektion</h2>
    <p class="klein" id="lektion-info"></p>
    <div class="knopf-reihe">
      <button class="knopf klein" id="manuell" type="button"></button>
      <button class="knopf klein" id="geliehen" type="button" aria-pressed="false" title="Notausgang: Referenz von Claude abgetippt. Die Lektion steht dann unter „Rest offen“."></button>
    </div>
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
  const banner = box.querySelector('#kurz-banner');
  // Grün kommt sofort. Rot und die Zählung der Fehlversuche erst, wenn der Wert „abgeschickt“ ist:
  // Enter, Tab, Feld verlassen, Ausgabe eingefügt oder schon gespeichert. Wer stückweise abtippt, sieht kein Rot.
  const bestaetigt = new Set();
  const fehl = new Map();
  for (const k of kontrollen) if (String(st.eingaben[k.id] ?? '').trim()) bestaetigt.add(k.id);
  function tippen(k) { bestaetigt.delete(k); }
  function fertigGetippt(k) {
    const feld = box.querySelector('#in-' + k);
    if (!feld || !String(feld.value).trim() || bestaetigt.has(k)) return;
    bestaetigt.add(k);
    if (box.isConnected) pruefeAlle();
  }
  if (kontrollen.some(k => /^=\s*Hash\(/i.test(String(k.soll || '')))) {
    import('./modelle.js').then(m => m.modellListe()).then(liste => {
      for (const m of liste.mac || []) if (m.sha256) pruefKontext.hashes['mac:' + m.name] = m.sha256;
      for (const m of liste.timecapsule || []) if (m.sha256) pruefKontext.hashes['tc:' + m.name] = m.sha256;
      if (box.isConnected) pruefeAlle(false);
    }).catch(() => {});
  }

  function zeigeStatus() {
    const chip = document.getElementById('status-chip');
    if (!chip) return;
    const s = status(id);
    chip.hidden = !s;
    chip.className = 'chip status-chip ' + s;
    chip.textContent = s === 'fertig' ? 'geschafft' : s === 'kurz' ? 'Kurzversion, Rest offen' : s === 'geliehen' ? 'geliehen' : '';
  }

  function pruefeAlle(feiern = true) {
    const s = fortschritt.lektion(id);
    const eingaben = s.eingaben;
    const ergebnis = {};
    for (const k of kontrollen) {
      const zeile = liste.querySelector(`[data-k="${k.id}"]`);
      zeile.hidden = kurz && kurzIds.length > 0 && !kurzIds.includes(k.id);
      const r = pruefe(k, eingaben[k.id], eingaben, pruefKontext);
      ergebnis[k.id] = r.ok;
      const zeigFalsch = r.ok === false && bestaetigt.has(k.id);
      if (zeigFalsch) {
        const wert = String(eingaben[k.id] ?? '');
        const f = fehl.get(k.id) || { n: 0, letzter: null };
        if (f.letzter !== wert) { f.n++; f.letzter = wert; fehl.set(k.id, f); }
      }
      zeile.classList.toggle('ok', r.ok === true);
      zeile.classList.toggle('falsch', zeigFalsch);
      zeile.querySelector('.status').textContent = r.ok === true ? '✓' : zeigFalsch ? '✗' : '';
      const soll = zeile.querySelector('.soll');
      soll.hidden = !zeigFalsch;
      const extra = r.hinweis && /Erwarte|Trag|Website/.test(r.hinweis) ? ' · ' + r.hinweis : '';
      soll.textContent = (fehl.get(k.id) || { n: 0 }).n >= 2
        ? 'Soll: ' + k.soll + (k.toleranz && !/^(exakt|–|-)$/i.test(k.toleranz) ? ' (' + k.toleranz + ')' : '') + extra
        : 'Noch nicht. Prüf Rundung, Vorzeichen und ob es die gemeinte Zahl ist. Beim nächsten Fehlversuch steht hier der Sollwert.' + extra;
    }
    const zaehle = ids => ids.filter(k => ergebnis[k] === true).length;
    const alle = kontrollen.map(k => k.id);
    const aktiv = kurz && kurzIds.length ? kurzIds : alle;
    const ok = zaehle(aktiv), n = aktiv.length;
    const eingetragen = aktiv.filter(k => String(eingaben[k] ?? '').trim()).length;
    const alleOk = alle.length > 0 && zaehle(alle) === alle.length;
    const kurzOk = kurzIds.length > 0 && zaehle(kurzIds) === kurzIds.length;
    let text = '', klasse = '';
    if (n) {
      if (ok === n) {
        klasse = ' ok';
        text = kurz && kurzIds.length ? 'Kurzversion geschafft!' : s.geliehen ? 'Alles grün, mit geliehener Lösung.' : 'Alles grün. Lektion geschafft!';
      } else if (!eingetragen) {
        text = 'Noch nichts eingetragen. Fang mit ' + aktiv[0] + ' an oder kopier die Ausgabe aus dem Terminal ins Feld darüber.';
      } else {
        klasse = ok ? ' teil' : '';
        text = `${ok} von ${n} passen`;
      }
    }
    urteil.className = 'urteil' + klasse;
    urteil.textContent = text;
    const sprung = document.getElementById('pruef-sprung');
    if (sprung) sprung.textContent = n ? `Prüfstand · ${ok} von ${n} ✓` : 'Prüfstand';
    verdeck.pruefe(k => ergebnis[k] === true || (fehl.get(k) || { n: 0 }).n >= 2, !!s.fertig);
    if (leisteJetzt) leisteJetzt.aktualisiere();
    if (feiern) {
      if (alleOk) geschafft();
      else if (kurzOk && kurz) kurzGeschafft();   // „Kurzversion“ nur im 5-Minuten-Modus
    }
    info();
  }

  function kurzGeschafft() {
    const s = fortschritt.lektion(id);
    if (s.kurz || s.fertig || s.geliehen) return;
    fortschritt.aendere(d => { s.kurz = true; merkeArbeit(d, id); });
    toast('+' + XP.kurz + ' XP · Kurzversion von ' + id + ' geschafft. Der Rest wartet hier.', 'gut', 5000);
    strahl();
  }

  function geschafft() {
    const s = fortschritt.lektion(id);
    if (s.fertig) return;
    if (s.geliehen) {
      if (!geliehenGemeldet) {
        geliehenGemeldet = true;
        toast('Alles grün mit der geliehenen Lösung. Die Lektion bleibt als „geliehen“ markiert. Hast du sie später selbst gebaut, nimm die Markierung weg.', '', 8000);
      }
      return;
    }
    const vorher = bilanz(fortschritt.daten, kurs.lektionen);
    fortschritt.aendere(d => { s.fertig = true; s.fertigAm = Date.now(); merkeArbeit(d, id); });
    const nachher = bilanz(fortschritt.daten, kurs.lektionen);
    strahl(l.art === 'boss');
    const voll = l.art === 'boss' ? XP.boss : XP.lektion;
    const plus = nachher.xp - vorher.xp;
    toast('+' + plus + ' XP · ' + id + ' geschafft!' + (plus < voll ? ' Zusammen mit der Kurzversion ' + voll + ' XP.' : ''), 'gut', 5000);
    if (nachher.rang !== vorher.rang) setTimeout(() => toast('Neuer Rang: ' + nachher.rang, 'gut', 6000), 700);
    // Lange Module: Halbzeit feiern, damit es zwischen zwei Bossen ein Zwischenziel gibt
    const mod = kurs.module.find(mm => mm.lektionen.includes(l));
    if (mod && mod.lektionen.length >= 8) {
      const n = mod.lektionen.filter(x => status(x.id) === 'fertig').length;
      if (n === Math.ceil(mod.lektionen.length / 2)) setTimeout(() => toast('Halbzeit in M' + mod.nr + ' ' + mod.name + ': ' + n + ' von ' + mod.lektionen.length + ' geschafft.', 'gut', 6000), 1400);
    }
    const w = document.getElementById('weiter-knopf');
    if (w) w.classList.add('primaer');
    aktualisiereRang();
  }

  function info() {
    const s = fortschritt.lektion(id);
    const teile = [];
    if (schritte.anzahl) teile.push(`Schritte: ${s.schritte.length} von ${schritte.anzahl}`);
    teile.push(s.hinweis ? `Hinweise: bis Stufe ${s.hinweis} offen` : 'Hinweise: noch zu');
    if (s.fertig) teile.push('Status: geschafft' + (s.ohnePruefung ? ' (ohne Prüfung)' : ''));
    else if (s.geliehen) teile.push('Status: geliehen, später selbst bauen');
    else if (s.kurz) teile.push('Status: Kurzversion geschafft, Rest offen');
    box.querySelector('#lektion-info').textContent = teile.join(' · ');
    box.querySelector('#manuell').textContent = s.fertig ? 'Wieder als offen markieren' : 'Ohne Prüfung abhaken';
    const g = box.querySelector('#geliehen');
    g.textContent = s.geliehen ? 'Selbst gebaut: Markierung weg' : 'Geliehen (Notausgang)';
    g.setAttribute('aria-pressed', String(!!s.geliehen));
    g.hidden = !!s.fertig;
    zeigeStatus();
  }

  liste.addEventListener('input', e => {
    const zeile = e.target.closest('.kontrolle');
    if (!zeile) return;
    const k = zeile.dataset.k;
    fortschritt.aendere(d => {
      const s = fortschritt.lektion(id);
      s.eingaben[k] = e.target.value;
      (s.eingabenT = s.eingabenT || {})[k] = Date.now();
      merkeArbeit(d, id);
    }, true);
    tippen(k);
    pruefeAlle();
  });
  liste.addEventListener('keydown', e => {
    const zeile = e.target.closest('.kontrolle');
    if (zeile && e.key === 'Enter') fertigGetippt(zeile.dataset.k);
  });
  liste.addEventListener('focusout', e => {
    const zeile = e.target.closest('.kontrolle');
    if (zeile) fertigGetippt(zeile.dataset.k);
  });
  const einf = box.querySelector('#einfuegen');
  // Eingefügt oder hineingezogen: sofort prüfen. Getippt: wie in den K-Feldern Grün sofort,
  // Rot und Sollwert erst nach Enter oder beim Verlassen des Feldes.
  const einfGetippt = new Set();
  const einfFertig = () => { const ks = [...einfGetippt]; einfGetippt.clear(); ks.forEach(fertigGetippt); };
  if (einf) {
    einf.addEventListener('input', e => {
      const passend = Object.entries(leseAusgabe(einf.value)).filter(([k]) => box.querySelector('#in-' + k));
      if (!passend.length) return;
      const eingefuegt = e.inputType === 'insertFromPaste' || e.inputType === 'insertFromDrop';
      const s = fortschritt.lektion(id);
      const neu = passend.filter(([k, v]) => s.eingaben[k] !== v);
      if (!neu.length) return;
      fortschritt.aendere(d => {
        for (const [k, v] of neu) {
          s.eingaben[k] = v; (s.eingabenT = s.eingabenT || {})[k] = Date.now();
          box.querySelector('#in-' + k).value = v;
          if (eingefuegt) { bestaetigt.add(k); einfGetippt.delete(k); } else { tippen(k); einfGetippt.add(k); }
        }
        merkeArbeit(d, id);
      }, true);
      pruefeAlle();
    });
    einf.addEventListener('keydown', e => { if (e.key === 'Enter') einfFertig(); });
    einf.addEventListener('blur', einfFertig);
  }
  box.querySelector('#manuell').addEventListener('click', () => {
    const s = fortschritt.lektion(id);
    if (s.fertig) {
      fortschritt.aendere(() => { s.fertig = false; s.kurz = false; s.ohnePruefung = false; });
    } else {
      fortschritt.aendere(d => { s.fertig = true; s.fertigAm = Date.now(); s.ohnePruefung = true; s.geliehen = false; merkeArbeit(d, id); });
      strahl();
      toast(id + ' abgehakt.', 'gut');
    }
    pruefeAlle(false);
    aktualisiereRang();
  });
  box.querySelector('#geliehen').addEventListener('click', () => {
    const s = fortschritt.lektion(id);
    if (!s.geliehen) {
      geliehenGemeldet = true;
      fortschritt.aendere(d => { s.geliehen = true; s.uebersprungen = false; s.geliehenAm = Date.now(); merkeArbeit(d, id); });
      toast(id + ' ist als geliehen markiert und steht auf der Karte unter „Rest offen“. Weiter geht’s, später baust du sie selbst.', 'gut', 6000);
      pruefeAlle(false);
    } else {
      fortschritt.aendere(() => { s.geliehen = false; delete s.uebersprungen; });
      toast('Markierung entfernt. Sind alle Werte grün, zählt die Lektion als geschafft.', 'gut');
      pruefeAlle(true);
    }
    aktualisiereRang();
  });

  function auffrischen() {
    const s = fortschritt.lektion(id);
    for (const k of kontrollen) {
      const eingabe = box.querySelector('#in-' + k.id);
      if (eingabe && document.activeElement !== eingabe) {
        eingabe.value = s.eingaben[k.id] || '';
        if (String(eingabe.value).trim()) bestaetigt.add(k.id); else bestaetigt.delete(k.id);
      }
    }
    schritte.auffrischen();
    pruefeAlle(false);
  }

  pruefeAlle(false);
  return {
    kurzModus(an) {
      kurz = an;
      banner.hidden = !an;
      banner.textContent = kurzIds.length ? `5-Minuten-Version: nur ${kurzIds.join(', ')}. Der Rest kann warten.` : '5-Minuten-Version: Mach nur, was im Kurz-Kasten steht.';
      pruefeAlle(false);
    },
    info,
    auffrischen
  };
}

// ------------------------------------------------------------------ Notizen
async function zeigeNotiz(name, abschnitt) {
  if (name === 'KI Fortschritt') { location.hash = '#/fortschritt'; return; }
  const n = kurs.nachName.get(name);
  if (!n) return nichtGefunden('Notiz „' + name + '“ nicht gefunden.');
  setzeNav(name);
  timer.setzeTitel(name.replace(/^KI /, ''));
  const text = await ladeNotiz(n.pfad);
  ansicht.text = text;
  ansicht.pfad = n.pfad;
  const { rumpf } = parseFrontmatter(text);
  haupt.innerHTML = `<div class="ansicht notiz inhalt" id="notiz">${renderMarkdown(rumpf, linkCtx())}</div>`;
  markiereUeberlauf(document.getElementById('notiz'));
  kopierKnoepfe(document.getElementById('notiz'));
  if (!abschnitt) window.scrollTo({ top: 0, behavior: 'instant' });
  await montiereWidgets(document.getElementById('notiz'), null);
  if (abschnitt) setTimeout(() => scrolleZu(abschnitt), 60); else window.scrollTo({ top: 0, behavior: 'instant' });
  scrollWiederherstellen();
}

// ------------------------------------------------------------------ Labor
async function zeigeLabor() {
  setzeNav('labor');
  timer.setzeTitel('Labor');
  const teile = [
    ['neuron', 'Ein Neuron mit Reglern', 'L13'],
    ['softmax', 'Softmax und Temperatur', 'L17'],
    ['gebirge', 'Ball im Fehlergebirge', 'L15'],
    ['ziffern', 'Ziffern malen und erkennen', 'L22'],
    ['attention', 'Attention-Heatmap', 'L30'],
    ['schalter', 'Bauteil abschalten', 'L34'],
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
  timer.setzeTitel('Finale');
  haupt.innerHTML = `<div class="ansicht notiz inhalt" id="finale">
    <h1>Finale: deine KI, live</h1>
    <p>Hier läuft das Mini-GPT, das du selbst trainiert und gespeichert hast. Die Website liest die Modelldatei von der Time Capsule (oder deinem Plan-B-Ordner) und vergleicht sie mit der Kopie auf deinem Mac.</p>
    <div class="callout callout-interaktiv" data-widget="finale"></div>
  </div>`;
  await montiereWidgets(document.getElementById('finale'), 'B10');
}

// ------------------------------------------------------------------ Fortschritt
function asciiBalken(f, n) {
  const voll = n ? Math.round(10 * f / n) : 0;
  return '[' + '█'.repeat(voll) + '░'.repeat(10 - voll) + ']';
}

function statusText(s) {
  if (!s) return '–';
  if (s.fertig) return '✓ geschafft' + (s.ohnePruefung ? ' (ohne Prüfung)' : '');
  if (s.geliehen) return 'geliehen, später selbst bauen';
  if (s.kurz) return 'Kurzversion, Rest offen';
  return '–';
}

function zeigeFortschritt() {
  setzeNav('fortschritt');
  timer.setzeTitel('Fortschritt');
  const b = bilanz(fortschritt.daten, kurs.lektionen);
  const datum = t => t ? new Date(t).toLocaleDateString('de-DE') : '';
  haupt.innerHTML = `<div class="ansicht notiz inhalt">
    <h1>Fortschritt</h1>
    <div class="statistik"><span><b>${b.xp}</b>XP</span><span><b>${esc(b.rang)}</b>Rang</span><span><b>${b.fertig}</b>von ${kurs.lektionen.length} geschafft</span><span><b>${b.bosse}</b>Bosse</span></div>
    <p class="hinweis-zeile">Gespeichert im Browser und in <code>Website/fortschritt.json</code>${fortschritt.serverOk ? '' : ' (Server gerade nicht erreichbar, nur im Browser)'}.</p>
    ${kurs.module.map(m => {
      const f = m.lektionen.filter(l => status(l.id) === 'fertig').length;
      return `<h2>M${m.nr} ${esc(m.name)} <code class="ascii" aria-label="${f} von ${m.lektionen.length} geschafft">${asciiBalken(f, m.lektionen.length)} ${f}/${m.lektionen.length}</code></h2><div class="tabelle-wrap"><table><thead><tr><th>Lektion</th><th>Titel</th><th>Minuten</th><th>Status</th><th>Am</th></tr></thead><tbody>
      ${m.lektionen.map(l => { const s = fortschritt.status(l.id); return `<tr><td><a href="#/l/${l.id}">${esc(l.id)}</a></td><td>${esc(l.titel)}</td><td>${esc(l.minuten || '')}</td><td>${statusText(s)}</td><td>${datum(s && s.fertigAm)}</td></tr>`; }).join('')}
    </tbody></table></div>`;
    }).join('')}
    <h2>Sichern und zurücksetzen</h2>
    <p class="knopf-reihe"><button class="knopf" id="export" type="button">Fortschritt als Datei sichern</button>
    <input class="sr-only datei-eingabe" type="file" id="import" accept="application/json,.json"><label class="knopf" for="import">Fortschritt aus Datei laden</label>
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
    try {
      fortschritt.ersetze(JSON.parse(await datei.text()));
      toast('Fortschritt geladen.', 'gut');
      await route(true, 'still');
      const k = document.getElementById('import');
      if (k) k.focus();
    } catch (err) {
      toast(err instanceof SyntaxError ? 'Das ist keine Fortschritts-Datei. Nimm die Datei, die „Fortschritt als Datei sichern“ gespeichert hat.' : err.message, 'fehler');
    }
  });
  document.getElementById('reset').addEventListener('click', () => {
    if (confirm('Wirklich den ganzen Fortschritt löschen? Das lässt sich nicht rückgängig machen. Sichere ihn vorher als Datei.')) {
      fortschritt.zuruecksetzen();
      toast('Fortschritt gelöscht.');
      route(true, 'still');
    }
  });
}

// ------------------------------------------------------------------ Abschluss
function zeigeAbschluss() {
  setzeNav('');
  timer.setzeTitel('Abschluss');
  const b = bilanz(fortschritt.daten, kurs.lektionen);
  const geschafft = allesGeschafft();
  const nochOffen = kurs.lektionen.filter(l => status(l.id) !== 'fertig');
  const lernzeit = kurs.lektionen.filter(l => status(l.id) === 'fertig').reduce((s, l) => s + minuten(l), 0);
  const zusatz = l => (status(l.id) === 'kurz' ? ' · Kurzversion' : status(l.id) === 'geliehen' ? ' · geliehen' : '');
  // Kleines Protokoll deines Wegs aus dem gespeicherten Fortschritt
  const staende = kurs.lektionen.map(l => fortschritt.status(l.id)).filter(Boolean);
  const zeiten = staende.map(s => s.fertigAm).filter(Boolean).sort((a, c) => a - c);
  const tag = ms => new Date(ms).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const stufe3 = staende.filter(s => (s.hinweis || 0) >= 3).length;
  const ohneHinweis = kurs.lektionen.filter(l => { const s = fortschritt.status(l.id); return s && s.fertig && !s.hinweis; }).length;
  const log = [
    '$ ki-von-null --abschluss',
    zeiten.length ? 'erste Lektion geschafft:  ' + tag(zeiten[0]) : '',
    zeiten.length ? 'letzte Lektion geschafft: ' + tag(zeiten[zeiten.length - 1]) : '',
    'ohne jeden Hinweis:       ' + ohneHinweis + (ohneHinweis === 1 ? ' Lektion' : ' Lektionen'),
    'Pseudocode (Stufe 3):     ' + (stufe3 === 1 ? 'einmal' : stufe3 + '-mal') + ' geöffnet',
    'Rang:                     ' + b.rang
  ].filter(Boolean).join('\n');
  haupt.innerHTML = `<div class="ansicht notiz inhalt abschluss">
    <pre class="banner" aria-hidden="true">${esc(BANNER)}</pre>
    <h1>${geschafft ? 'Geschafft. Deine KI ist von null gebaut.' : 'Fast geschafft.'}</h1>
    <p>Vom ersten Neuron bis zum Mini-GPT, das deinen Text fortsetzt: alles mit <code>numpy</code> und <code>math</code>, alles selbst geschrieben und mit echten Kontrollwerten geprüft.</p>
    <div class="statistik">
      <span><b>${b.fertig}</b>von ${kurs.lektionen.length} Lektionen</span>
      <span><b>${b.bosse}</b>von ${kurs.module.length} Bossen</span>
      <span><b>${b.xp}</b>XP</span>
      <span><b>${esc(b.rang)}</b>Rang</span>
      <span><b>${dauerText(lernzeit)}</b>Lernzeit laut Plan</span>
    </div>
    <figure class="block-code"><figcaption>Dein Weg</figcaption><pre class="code"><code>${esc(log)}</code></pre></figure>
    ${nochOffen.length ? `<h2>Noch offen</h2><p class="chips">${nochOffen.map(l => `<a class="chip ${status(l.id)}" href="#/l/${l.id}">${esc(l.id)}${zusatz(l)}</a>`).join(' ')}</p>` : ''}
    <h2>Was du gebaut hast</h2>
    <ul class="bau-liste">${kurs.module.map(m => `<li><span class="haken">${m.lektionen.every(l => status(l.id) === 'fertig') ? '✓' : '·'}</span> M${m.nr} ${esc(m.name)}</li>`).join('')}</ul>
    <h2>Wie es weitergeht</h2>
    <ul>
      <li><a href="#/finale">Finale</a>: Lass deine KI schreiben, mit eigener Temperatur.</li>
      <li><a href="#/n/KI Masterplan">Masterplan</a>: alle Module auf einen Blick.</li>
      <li><a href="#/n/KI Spickzettel">Spickzettel</a>: die Formeln zum Nachschlagen.</li>
    </ul>
  </div>`;
}

// ------------------------------------------------------------------ Einstellungen
// Warum der Archiv-Ordner nicht erreichbar ist (Antwort des Servers)
const ZUSTAND = {
  fehlt: 'Der Ordner ist gerade nicht erreichbar. Ist die Time Capsule oder dein Plan-B-Ordner verbunden? Tippfehler im Pfad? Siehe L45.',
  zugriff: 'Kein Zugriff: macOS lässt Terminal nicht in diesen Ordner. Systemeinstellungen → Datenschutz & Sicherheit → Dateien und Ordner → Terminal: „Netzwerkvolumes“ einschalten (USB-Stick: „Wechselvolumes“, iCloud: „iCloud Drive“). Danach Terminal mit ⌘Q beenden und Start.command neu starten. Kein Schalter da? KI Pannenhilfe, „Die Time Capsule ist nicht erreichbar“.',
  zeit: 'Der Ordner antwortet gerade nicht. Vielleicht läuft die Platte der Time Capsule erst an, oder ein Fenster „Terminal möchte auf … zugreifen“ wartet hinter dem Browser. 15 Sekunden warten, dann nochmal „Speichern und prüfen“.',
};

async function zeigeEinstellungen() {
  setzeNav('einstellungen');
  timer.setzeTitel('Einstellungen');
  let e = { timecapsule: '' };
  try { e = await (await fetch('/api/einstellungen', { cache: 'no-store' })).json(); } catch (err) { /* offline */ }
  haupt.innerHTML = `<div class="ansicht notiz inhalt">
    <h1>Einstellungen</h1>
    <h2>Ordner für die Archiv-Kopie</h2>
    <p>Hier liegt die Archiv-Kopie deiner Modelldatei: auf der Time Capsule (Fall A in L45) oder bei Plan B auf einem USB-Stick oder in iCloud Drive. Die zweite Kopie liegt immer auf dem Mac in <code>modelle/</code>. Den Pfad bekommst du so: Ordner im Finder auswählen, <kbd>⌥</kbd> gedrückt halten, Rechtsklick, „… als Pfadname kopieren“. Oder im Terminal: <code>cd</code> und ein Leerzeichen tippen, den Ordner ins Fenster ziehen, Enter, dann <code>pwd</code>. Danach <code>cd -</code>, damit das Terminal wieder in deinem Ordner steht und nichts das Auswerfen blockiert.</p>
    <label class="feld-label" for="tc">Pfad des Ordners</label>
    <div class="eingabe-zeile"><input type="text" id="tc" class="feld" placeholder="/Volumes/Data/KI-Modelle" value="${esc(e.timecapsule || '')}"><button class="knopf primaer" id="tc-speichern" type="button">Speichern und prüfen</button></div>
    <p class="status-zeile" id="tc-status" aria-live="polite"></p>
    <h2>Gefundene Modelle</h2>
    <div id="modelle"><p class="status-zeile">Suche …</p></div>
    <h2>Fokus-Timer</h2>
    <p><label><input type="checkbox" id="ton" ${localStorage.getItem('kivn.ton') === '0' ? '' : 'checked'}> Ton, wenn die Zeit um ist</label></p>
    <p><label><input type="checkbox" id="meldung" ${localStorage.getItem('kivn.meldung') === '1' ? 'checked' : ''}> Zusätzlich eine Mitteilung von macOS</label></p>
    <h2>Bewegung</h2>
    <p><label><input type="checkbox" id="ruhig" ${document.documentElement.dataset.ruhig === '1' ? 'checked' : ''}> Animationen reduzieren</label></p>
  </div>`;
  const zeigeModelle = async () => {
    const { modellListe } = await import('./modelle.js');
    const m = await modellListe();
    const zeile = x => `<tr><td>${esc(x.name)}</td><td>${(x.bytes / 1000).toFixed(1)} KB</td><td><code>${esc(x.sha256.slice(0, 12))}…</code></td><td>${new Date(x.geaendert * 1000).toLocaleString('de-DE')}</td></tr>`;
    const tabelle = liste => `<div class="tabelle-wrap"><table><thead><tr><th>Datei</th><th>Größe</th><th>SHA-256</th><th>Geändert</th></tr></thead><tbody>${liste.map(zeile).join('')}</tbody></table></div>`;
    const box = document.getElementById('modelle');
    if (!box) return;
    const warum = ZUSTAND[m.timecapsule_zustand] || ZUSTAND.fehlt;
    box.innerHTML = `
      <h3>Mac: ${esc(m.mac_ordner || 'KI von Null/modelle')}</h3>
      ${m.mac.length ? tabelle(m.mac) : '<p class="hinweis-zeile">Noch kein Modell gespeichert. Das passiert in L39.</p>'}
      <h3>Archiv-Kopie: ${esc(m.timecapsule_ordner || 'nicht eingestellt')}</h3>
      ${m.timecapsule_erreichbar ? (m.timecapsule.length ? tabelle(m.timecapsule) : '<p class="hinweis-zeile">Ordner erreichbar, aber noch keine .npz-Datei darin.</p>') : `<p class="hinweis-zeile">${m.timecapsule_ordner ? esc(warum) : 'Noch kein Ordner eingestellt.'}</p>`}`;
  };
  document.getElementById('tc-speichern').addEventListener('click', async () => {
    const st = document.getElementById('tc-status');
    try {
      const r = await fetch('/api/einstellungen', { method: 'PUT', headers: { 'Content-Type': 'application/json', 'X-KI-Kurs': '1' }, body: JSON.stringify({ timecapsule: document.getElementById('tc').value }) });
      const d = await r.json();
      st.className = 'status-zeile ' + (d.erreichbar ? 'ok' : 'fehler');
      st.textContent = d.erreichbar ? 'Gespeichert. Ordner ist erreichbar.' : (d.timecapsule ? 'Gespeichert. ' + (ZUSTAND[d.zustand] || ZUSTAND.fehlt) : 'Gespeichert: kein Ordner eingestellt.');
      if (d.timecapsule) document.getElementById('tc').value = d.timecapsule;
      zeigeModelle();
    } catch (err) { st.className = 'status-zeile fehler'; st.textContent = 'Server nicht erreichbar.'; }
  });
  document.getElementById('ton').addEventListener('change', ev => localStorage.setItem('kivn.ton', ev.target.checked ? '1' : '0'));
  document.getElementById('meldung').addEventListener('change', async ev => {
    if (!ev.target.checked) { localStorage.setItem('kivn.meldung', '0'); return; }
    if (!('Notification' in window)) { ev.target.checked = false; toast('Dieser Browser kann keine Mitteilungen zeigen.', 'fehler'); return; }
    const erlaubt = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
    if (erlaubt === 'granted') { localStorage.setItem('kivn.meldung', '1'); toast('Mitteilung ist an.', 'gut'); }
    else { ev.target.checked = false; localStorage.setItem('kivn.meldung', '0'); toast('Mitteilungen sind für diese Seite blockiert. Erlauben kannst du sie in den Website-Einstellungen des Browsers.', 'fehler', 7000); }
  });
  document.getElementById('ruhig').addEventListener('change', ev => {
    document.documentElement.dataset.ruhig = ev.target.checked ? '1' : '0';
    localStorage.setItem('kivn.ruhig', ev.target.checked ? '1' : '0');
  });
  zeigeModelle();
}

// ------------------------------------------------------------------ Live-Reload
async function liveAuffrischen(datei) {
  const y = window.scrollY;
  if (ansicht.art === 'karte' || ansicht.art === 'fortschritt' || ansicht.art === 'abschluss') {
    await route(true, 'live');
    window.scrollTo({ top: y, behavior: 'instant' });
    return;
  }
  if ((ansicht.art === 'l' || ansicht.art === 'n') && ansicht.pfad) {
    let neu = null;
    try { neu = await ladeNotiz(ansicht.pfad); } catch (e) { neu = null; }
    const bild = !!datei && /\.(svg|png|jpe?g|gif|webp)$/i.test(datei)
      && [...haupt.querySelectorAll('img')].some(i => { try { return decodeURIComponent(i.getAttribute('src') || '').endsWith('/' + datei); } catch (e) { return false; } });
    // Nur neu zeichnen, wenn sich die offene Notiz wirklich geändert hat: Timer und Eingaben bleiben
    if (neu !== ansicht.text || bild) {
      await route(true, 'live');
      window.scrollTo({ top: y, behavior: 'instant' });
      return;
    }
  }
  aktualisiereRang();
}

// ------------------------------------------------------------------ Start
async function start() {
  document.documentElement.dataset.ruhig = localStorage.getItem('kivn.ruhig') || '0';
  beobachteKopf();
  timer.einrichten({
    ende: () => toast('Zeit um. Steh kurz auf, trink etwas. Danach: weiter oder Schluss für heute. Beides ist okay.', 'gut', 12000),
    tonHinweis: () => toast('Dein Fokus-Timer läuft weiter. Klick einmal irgendwo in die Seite, dann klingelt er am Ende auch.', 'gut', 14000)
  });
  try {
    await Promise.all([ladeKurs(), fortschritt.laden()]);
  } catch (e) {
    haupt.innerHTML = `<div class="ansicht notiz"><h1>Der Kurs lässt sich nicht laden.</h1><p>${esc(e.message)}</p><p>Läuft der Server? Starte ihn mit Doppelklick auf <code>Website/Start.command</code> und öffne dann <a href="http://127.0.0.1:1337/">http://127.0.0.1:1337/</a>.</p></div>`;
    return;
  }
  fortschritt.addEventListener('aenderung', aktualisiereRang);
  fortschritt.addEventListener('extern', async () => {
    aktualisiereRang();
    if (ansicht.art === 'karte' || ansicht.art === 'fortschritt') {
      const y = window.scrollY;
      haupt.classList.add('still');
      await route(true, 'extern');
      window.scrollTo({ top: y, behavior: 'instant' });
      setTimeout(() => haupt.classList.remove('still'), 50);
    } else if (ansicht.art === 'l' && pruefstand) pruefstand.auffrischen();
  });
  window.addEventListener('hashchange', () => route());
  // Sprunglink: Fokus auf den Inhalt, ohne den Hash-Router zu stören
  const sprung = document.querySelector('.sprung-link');
  if (sprung) sprung.addEventListener('click', e => { e.preventDefault(); haupt.focus(); });
  starteLive({
    beiKurs: async datei => {
      try { await ladeKurs(); } catch (e) { return; }
      await liveAuffrischen(datei);
    },
    beiModell: (datei, d = {}) => {
      const wo = d.ort === 'tc' ? 'Archiv-Kopie' : 'Kopie auf dem Mac';
      if (d.heil === false) toast(wo + ' ' + datei + ' ist kaputt, etwa eine abgebrochene Kopie. Läuft die Kopie noch, warte. Sonst kopiere die heile Kopie darüber, nie andersherum (L45, Pannenhilfe).', 'fehler', 9000);
      else if (d.ort === 'tc' && d.wie === 'weg') toast('Archiv-Kopie ' + datei + ' nicht mehr erreichbar. Ist die Time Capsule weg? Das Finale nimmt die Kopie auf dem Mac, siehe Plan B in L45.', 'fehler', 8000);
      else if (d.ort === 'tc' && d.wie === 'neu') toast('Archiv-Kopie wieder da: ' + datei, 'gut');
      else if (d.wie === 'weg') toast('Modell nicht mehr da: ' + datei, 'fehler', 6000);
      else if (d.wie === 'neu') toast('Neues Modell: ' + datei, 'gut');
      else toast('Modell geändert: ' + datei, 'gut');
    },
    meldung: (t, art) => toast(t, art)
  });
  await route(true, 'start');
}

start();
