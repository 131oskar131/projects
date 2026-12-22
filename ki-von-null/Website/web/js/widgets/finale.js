// Finale: deine selbst trainierte KI läuft live. Hauptkopie auf der Time Capsule, zweite Kopie auf dem Mac.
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
    const tc = liste.timecapsule_erreichbar ? waehle(liste.timecapsule || []) : null;
    const mac = waehle(liste.mac || []);
    const zeile = (ort, m, erreichbar, ordner) => `<tr><td>${ort}</td><td>${esc(ordner || '–')}</td><td>${m ? esc(m.name) : erreichbar ? 'keine Modelldatei' : 'nicht erreichbar'}</td><td>${m ? (m.bytes / 1000).toFixed(1) + ' KB' : ''}</td><td>${m ? '<code>' + esc(m.sha256.slice(0, 16)) + '…</code>' : ''}</td></tr>`;
    let lage;
    if (tc && mac) lage = tc.sha256 === mac.sha256 ? '<span class="status-zeile ok">Beide Kopien sind Byte für Byte gleich (SHA-256 identisch).</span>' : '<span class="status-zeile fehler">Die Kopien unterscheiden sich. Kopiere die neueste Datei nochmal auf die Time Capsule (L45).</span>';
    else if (!tc && mac) lage = `<span class="status-zeile">Plan B greift: ${!liste.timecapsule_ordner ? 'Kein Ordner für die Archiv-Kopie eingestellt' : liste.timecapsule_zustand === 'zugriff' ? 'macOS verweigert Terminal den Zugriff auf den Archiv-Ordner (was zu tun ist, steht in den Einstellungen)' : liste.timecapsule_zustand === 'zeit' ? 'Die Time Capsule antwortet gerade nicht, vielleicht läuft ihre Platte erst an' : 'Die Time Capsule ist gerade nicht erreichbar'}. Ich nehme die Kopie auf dem Mac.</span>`;
    else if (tc && !mac) lage = '<span class="status-zeile fehler">Nur auf der Time Capsule. Leg die zweite Kopie auf dem Mac an (L45), sonst ist das Modell bei einem Ausfall weg.</span>';
    else lage = '<span class="status-zeile">Noch kein eigenes Mini-GPT gefunden. Speichere es wie in L39 als <code>KI von Null/modelle/mini_gpt.npz</code>. Bis dahin kannst du das Demo-Modell testen.</span>';

    el.innerHTML = `<div class="widget">
      <div class="widget-kopf"><h3>1 · Wo liegt deine KI?</h3><p>Archiv-Kopie: Time Capsule oder Plan B. Zweite Kopie: Mac.</p></div>
      <div class="tabelle-wrap"><table><thead><tr><th>Ort</th><th>Ordner</th><th>Datei</th><th>Größe</th><th>SHA-256</th></tr></thead><tbody>
        ${zeile('Time Capsule', tc, liste.timecapsule_erreichbar, liste.timecapsule_ordner)}
        ${zeile('Mac', mac, true, liste.mac_ordner)}
      </tbody></table></div>
      <p>${lage}</p>
      <p class="hinweis-zeile">Time-Capsule-Ordner ändern: <a href="#/einstellungen">Einstellungen</a>.</p>
      <div class="widget-kopf"><h3>2 · Antworten beide Kopien gleich?</h3></div>
      <div class="eingabe-zeile"><button class="knopf" id="fin-vergleich" type="button" ${tc && mac ? '' : 'disabled'}>Beide laden und vergleichen</button></div>
      <div id="fin-vergleich-aus"></div>
      <div class="widget-kopf"><h3>3 · Deine KI live</h3></div>
      <div id="fin-gen"></div>
    </div>`;

    const vk = el.querySelector('#fin-vergleich');
    vk.addEventListener('click', async () => {
      const box = el.querySelector('#fin-vergleich-aus');
      box.innerHTML = '<p class="status-zeile" aria-live="polite">Lade beide Dateien …</p>';
      const meldung = box.querySelector('p');
      vk.disabled = true;
      laeuft = true;
      try {
        const a = (await lade('tc:' + tc.name, 'gpt', true)).modell;
        const b = (await lade('mac:' + mac.name, 'gpt', true)).modell;
        const la = gptVorwaerts(a, kodiere(a, PROMPT)).logits, lb = gptVorwaerts(b, kodiere(b, PROMPT)).logits;
        let maxd = 0;
        for (let i = 0; i < la.length; i++) maxd = Math.max(maxd, Math.abs(la[i] - lb[i]));
        const ta = await gierig(a, PROMPT, 120, n => { meldung.textContent = `Time Capsule: ${n} von 120 Zeichen …`; });
        const tb = await gierig(b, PROMPT, 120, n => { meldung.textContent = `Mac: ${n} von 120 Zeichen …`; });
        box.innerHTML = `<div class="werte"><span>größte Abweichung der Logits: <b>${maxd}</b></span><span>Texte gleich: <b>${ta === tb ? 'ja ✓' : 'nein ✗'}</b></span></div>
          <div class="zweispaltig"><div><span class="hinweis-zeile">Time Capsule</span><div class="ausgabe-text"><span class="prompt">${esc(PROMPT)}</span>${esc(ta)}</div></div>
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

    const quelle = tc ? 'tc:' + tc.name : mac ? 'mac:' + mac.name : 'demo:mini_gpt.npz';
    const titel = tc ? 'Deine KI (von der Time Capsule)' : mac ? 'Deine KI (Kopie auf dem Mac)' : 'Demo-Modell des Kurses';
    gen = generator(el.querySelector('#fin-gen'), { quelleFest: quelle, titel, start: 'FAUST:\n' });
  }

  const neu = () => aufbauen().catch(e => { el.innerHTML = `<p class="status-zeile fehler">${esc(e.message)}</p>`; });
  const beiMeldung = () => { if (laeuft) nachholen = true; else neu(); };
  window.addEventListener('modell-geaendert', beiMeldung);
  await neu();
  return () => { aktiv = false; window.removeEventListener('modell-geaendert', beiMeldung); if (gen) gen.stopp(); };
}
