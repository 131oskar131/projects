// Live-Reload über Server-Sent Events (/api/live).
// web    -> Seite neu laden (Scrollposition bleibt)
// kurs   -> Notizen neu einlesen und aktuelle Ansicht neu zeichnen
// modell -> Modelle neu laden (Widgets hören auf das Ereignis „modell-geaendert“)

export function starteLive({ beiKurs, beiModell, meldung }) {
  if (!('EventSource' in window)) return;
  let quelle = null, getrennt = false, nachholen = false;
  const oeffne = () => {
    quelle = new EventSource('/api/live');
    quelle.addEventListener('open', () => {
      if (getrennt) { getrennt = false; meldung('Server wieder verbunden.', 'gut'); beiKurs(null); }
      else if (nachholen) { nachholen = false; beiKurs(null); }
    });
    quelle.addEventListener('error', () => {
      if (!getrennt) { getrennt = true; meldung('Verbindung zum Server weg. Läuft Start.command noch?', 'fehler'); }
    });
    quelle.addEventListener('aenderung', e => {
      let d = {};
      try { d = JSON.parse(e.data); } catch (err) { return; }
      if (d.art === 'web') {
        sessionStorage.setItem('kivn.scroll', JSON.stringify({ hash: location.hash, y: window.scrollY }));
        location.reload();
      } else if (d.art === 'kurs') {
        beiKurs(d.datei);
      } else if (d.art === 'modell') {
        beiModell(d.datei, d);
        window.dispatchEvent(new CustomEvent('modell-geaendert', { detail: d }));
      }
    });
  };
  // Versteckte Tabs halten keine Verbindung offen (Browser erlauben nur wenige pro Server).
  // Beim Zurückkommen wird nachgeholt, was sich inzwischen geändert hat.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      if (quelle) { quelle.close(); quelle = null; nachholen = true; }
    } else if (!quelle) oeffne();
  });
  if (document.visibilityState !== 'hidden') oeffne();
  else nachholen = true;
}

export function scrollWiederherstellen() {
  try {
    const s = JSON.parse(sessionStorage.getItem('kivn.scroll') || 'null');
    sessionStorage.removeItem('kivn.scroll');
    if (s && s.hash === location.hash) requestAnimationFrame(() => window.scrollTo(0, s.y));
  } catch (e) { /* egal */ }
}
