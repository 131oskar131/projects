// Live-Reload über Server-Sent Events (/api/live).
// web    -> Seite neu laden (Scrollposition bleibt)
// kurs   -> Notizen neu einlesen und aktuelle Ansicht neu zeichnen
// modell -> Modelle neu laden (Widgets hören auf das Ereignis „modell-geaendert“)

export function starteLive({ beiKurs, beiModell, meldung }) {
  if (!('EventSource' in window)) return;
  let getrennt = false;
  const quelle = new EventSource('/api/live');
  quelle.addEventListener('open', () => {
    if (getrennt) { getrennt = false; meldung('Server wieder verbunden.', 'gut'); beiKurs(); }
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
      beiModell(d.datei);
      window.dispatchEvent(new CustomEvent('modell-geaendert', { detail: d }));
    }
  });
}

export function scrollWiederherstellen() {
  try {
    const s = JSON.parse(sessionStorage.getItem('kivn.scroll') || 'null');
    sessionStorage.removeItem('kivn.scroll');
    if (s && s.hash === location.hash) requestAnimationFrame(() => window.scrollTo(0, s.y));
  } catch (e) { /* egal */ }
}
