// Finale: deine selbst trainierte KI läuft live. Hauptkopie im Archiv (Time Capsule oder Plan B), zweite Kopie auf dem Mac.
import { modellListe, lade, vergiss } from '../modelle.js';
import { generator } from './textgen.js';
import { gptVorwaerts, kodiere, argmax, dekodiere } from '../nn.js';
import { esc } from '../md.js';
import { naechstesBild } from './gemeinsam.js';

const PROMPT = 'Habe nun, ach! ';

function waehle(liste) {
  return liste.find(m => m.name === 'mini_gpt.npz') || liste.find(m => /gpt/i.test(m.name)) || null;
}

// Gierig fortsetzen. Nach spätestens 30 ms Rechnen kurz Luft holen, damit die Seite bedienbar bleibt.
async function gierig(m, start, n, fortschritt = () => {}) {
  const ids = kodiere(m, start), anfang = ids.length;
  let seit = performance.now();
  for (let i = 0; i < n; i++) {
    ids.push(argmax(gptVorwaerts(m, ids).logits));
    if (performance.now() - seit > 30) { fortschritt(i + 1); await naechstesBild(); seit = performance.now(); }
  }
  return dekodiere(m, ids.slice(anfang));
}

export async function mount(el) {
  let gen = null;
  // Kommt während des Vergleichs eine Modell-Meldung, wird erst danach neu aufgebaut.
  // Sonst löscht der Neuaufbau das Ergebnis, bevor du es siehst.
  let laeuft = false, nachholen = false, aktiv = true;
  el.innerHTML = '<div class="widget"><p class="status-zeile">Suche deine Modelle …</p></div>';

  async function aufbauen() {
    if (gen) gen.stopp();
    vergiss();
    const liste = await modellListe();
    const tcRoh = liste.timecapsule_erreichbar ? waehle(liste.timecapsule || []) : null;
    const macRoh = waehle(liste.mac || []);
    // Eine Datei, die der Server nicht lesen kann (in iCloud ausgelagert, kein Zugriff), zählt als nicht erreichbar.
    const tc = tcRoh && tcRoh.lesbar !== false ? tcRoh : null;
    const mac = macRoh && macRoh.lesbar !== false ? macRoh : null;
    // Kaputt heißt: abgebrochenes Speichern oder Kopieren. Eine kaputte Kopie darf nie eine heile überschreiben.
    const kaputt = m => !!m && m.heil === false;
    const heil = m => !!m && !kaputt(m);
    const zeile = (ort, m, roh, erreichbar, ordner) => {
      const datei = m ? esc(m.name) + (kaputt(m) ? ' <b class="status-zeile fehler">✗ kaputt</b>' : '')
        : roh ? esc(roh.name) + ' <b class="status-zeile fehler">nicht lesbar</b>'
        : erreichbar ? 'keine Modelldatei' : 'nicht erreichbar';
      return `<tr><td>${ort}</td><td>${esc(ordner || '–')}</td><td>${datei}</td><td>${m ? (m.bytes / 1000).toFixed(1) + ' KB' : ''}</td><td>${m && m.sha256 ? '<code>' + esc(m.sha256.slice(0, 16)) + '…</code>' : ''}</td></tr>`;
    };
    const ok = t => `<span class="status-zeile ok">${t}</span>`, info = t => `<span class="status-zeile">${t}</span>`, fehler = t => `<span class="status-zeile fehler">${t}</span>`;
    const grund = !liste.timecapsule_ordner ? 'Kein Ordner für die Archiv-Kopie eingestellt'
      : tcRoh && tcRoh.lesbar === false ? 'Die Archiv-Kopie ist nicht lesbar, etwa weil iCloud sie ausgelagert hat oder der Zugriff fehlt'
      : liste.timecapsule_zustand === 'zugriff' ? 'macOS verweigert Terminal den Zugriff auf den Archiv-Ordner (was zu tun ist, steht in den Einstellungen)'
      : liste.timecapsule_zustand === 'zeit' ? 'Das Archiv antwortet gerade nicht: Vielleicht läuft die Platte der Time Capsule erst an, oder ein Fenster „Terminal möchte auf … zugreifen“ wartet hinter dem Browser'
      : 'Die Archiv-Kopie ist gerade nicht erreichbar';
    let lage;
    if (tc && mac) {
      if (kaputt(tc) && kaputt(mac)) lage = fehler('Beide Kopien sind kaputt. Trainiere neu wie in L39 und speichere wieder.');
      else if (kaputt(mac)) lage = fehler('Die Mac-Kopie ist kaputt, die Archiv-Kopie ist heil. Kopiere die Archiv-Kopie zurück nach <code>modelle/</code>, nie andersherum (L45, Pannenhilfe). Bis dahin nehme ich die Archiv-Kopie.');
      else if (kaputt(tc)) lage = fehler('Die Archiv-Kopie ist kaputt, die Mac-Kopie ist heil. Kopiere die Mac-Kopie nochmal ins Archiv wie in L45.');
      else if (tc.sha256 === mac.sha256) lage = ok('Beide Kopien sind Byte für Byte gleich (SHA-256 identisch).');
      else lage = fehler(`Beide Kopien sind heil, aber verschieden, etwa nach neuem Training. Neuer ist die ${mac.geaendert >= tc.geaendert ? 'Mac-Kopie' : 'Archiv-Kopie'}. Willst du sie behalten, kopiere sie wie in L45 über die ältere.`);
    } else if (!tc && mac) {
      lage = kaputt(mac) ? fehler(`Die Mac-Kopie ist kaputt, und die Archiv-Kopie fehlt: ${grund}. Verbinde das Archiv wieder oder trainiere neu (L39).`)
        : info(`Plan B greift: ${grund}. Ich nehme die Kopie auf dem Mac.`);
    } else if (tc && !mac) {
      lage = kaputt(tc) ? fehler('Die einzige Kopie liegt im Archiv und ist kaputt. Trainiere neu wie in L39.')
        : fehler('Nur im Archiv. Leg die zweite Kopie auf dem Mac an (L45), sonst ist das Modell bei einem Ausfall weg.');
    } else lage = info('Noch kein eigenes Mini-GPT gefunden. Speichere es wie in L39 als <code>KI von Null/modelle/mini_gpt.npz</code>. Bis dahin kannst du das Demo-Modell testen.');

    el.innerHTML = `<div class="widget">
      <div class="widget-kopf"><h3>1 · Wo liegt deine KI?</h3><p>Archiv-Kopie: Time Capsule oder Plan B. Zweite Kopie: Mac.</p></div>
      <div class="tabelle-wrap"><table><thead><tr><th>Ort</th><th>Ordner</th><th>Datei</th><th>Größe</th><th>SHA-256</th></tr></thead><tbody>
        ${zeile('Archiv', tc, tcRoh, liste.timecapsule_erreichbar, liste.timecapsule_ordner)}
        ${zeile('Mac', mac, macRoh, true, liste.mac_ordner)}
      </tbody></table></div>
      <p class="hinweis-zeile tabelle-mehr" hidden>Die Tabelle ist breiter als das Fenster: seitlich scrollen, um Größe und SHA-256 zu sehen.</p>
      <p>${lage}</p>
      <p class="hinweis-zeile">Archiv-Ordner ändern: <a href="#/einstellungen">Einstellungen</a>.</p>
      <div class="widget-kopf"><h3>2 · Antworten beide Kopien gleich?</h3></div>
      <div class="eingabe-zeile"><button class="knopf" id="fin-vergleich" type="button" ${heil(tc) && heil(mac) ? '' : 'disabled'}>Beide laden und vergleichen</button></div>
      <div id="fin-vergleich-aus"></div>
      <div class="widget-kopf"><h3>3 · Deine KI live</h3></div>
      <div id="fin-gen"></div>
    </div>`;

    // Schmales Fenster: sagen, dass die Tabelle seitlich weitergeht
    const tw = el.querySelector('.tabelle-wrap'), mehr = el.querySelector('.tabelle-mehr');
    const pruefeBreite = () => { if (tw && mehr) mehr.hidden = tw.scrollWidth <= tw.clientWidth + 2; };
    pruefeBreite();
    if ('ResizeObserver' in window && tw) new ResizeObserver(pruefeBreite).observe(tw);
    const vk = el.querySelector('#fin-vergleich');
    vk.addEventListener('click', async () => {
      const box = el.querySelector('#fin-vergleich-aus');
      box.innerHTML = '<p class="status-zeile" aria-live="polite">Lade beide Dateien …</p>';
      const meldung = box.querySelector('p');
      vk.disabled = true;
      laeuft = true;
      try {
        // Jede Kopie einzeln laden: Lädt eine nicht, steht da, welche kaputt ist.
        let a, b;
        try { a = (await lade('tc:' + tc.name, 'gpt', true)).modell; } catch (e) { throw new Error('Die Archiv-Kopie lädt nicht: ' + e.message + ' Kopiere die heile Mac-Kopie darüber (L45).'); }
        try { b = (await lade('mac:' + mac.name, 'gpt', true)).modell; } catch (e) { throw new Error('Die Mac-Kopie lädt nicht: ' + e.message + ' Kopiere die heile Archiv-Kopie darüber (L45).'); }
        const la = gptVorwaerts(a, kodiere(a, PROMPT)).logits, lb = gptVorwaerts(b, kodiere(b, PROMPT)).logits;
        let maxd = 0;
        for (let i = 0; i < la.length; i++) maxd = Math.max(maxd, Math.abs(la[i] - lb[i]));
        const ta = await gierig(a, PROMPT, 120, n => { meldung.textContent = `Archiv-Kopie: ${n} von 120 Zeichen …`; });
        const tb = await gierig(b, PROMPT, 120, n => { meldung.textContent = `Mac: ${n} von 120 Zeichen …`; });
        box.innerHTML = `<div class="werte"><span>größte Abweichung der Logits: <b>${maxd}</b></span><span>Texte gleich: <b>${ta === tb ? 'ja ✓' : 'nein ✗'}</b></span></div>
          <div class="zweispaltig"><div><span class="hinweis-zeile">Archiv-Kopie</span><div class="ausgabe-text"><span class="prompt">${esc(PROMPT)}</span>${esc(ta)}</div></div>
          <div><span class="hinweis-zeile">Mac</span><div class="ausgabe-text"><span class="prompt">${esc(PROMPT)}</span>${esc(tb)}</div></div></div>`;
      } catch (e) { box.innerHTML = `<p class="status-zeile fehler">${esc(e.message)}</p>`; }
      laeuft = false;
      vk.disabled = false;
      if (nachholen && aktiv) {
        nachholen = false;
        const ergebnis = box.innerHTML;
        await neu();
        const neueBox = el.querySelector('#fin-vergleich-aus');
        if (neueBox) neueBox.innerHTML = ergebnis + '<p class="hinweis-zeile">Während des Vergleichs hat sich bei deinen Modelldateien etwas geändert. Vergleiche zur Sicherheit nochmal.</p>';
      }
    });

    // Live läuft nur eine heile Kopie: zuerst das Archiv, sonst der Mac, sonst das Demo-Modell
    const quelle = heil(tc) ? 'tc:' + tc.name : heil(mac) ? 'mac:' + mac.name : 'demo:mini_gpt.npz';
    const titel = heil(tc) ? 'Deine KI (Archiv-Kopie)' : heil(mac) ? 'Deine KI (Kopie auf dem Mac)' : 'Demo-Modell des Kurses';
    gen = generator(el.querySelector('#fin-gen'), { quelleFest: quelle, titel, start: 'FAUST:\n' });
  }

  const neu = () => aufbauen().catch(e => { el.innerHTML = `<p class="status-zeile fehler">${esc(e.message)}</p>`; });
  const beiMeldung = () => { if (laeuft) nachholen = true; else neu(); };
  window.addEventListener('modell-geaendert', beiMeldung);
  await neu();
  return () => { aktiv = false; window.removeEventListener('modell-geaendert', beiMeldung); if (gen) gen.stopp(); };
}
