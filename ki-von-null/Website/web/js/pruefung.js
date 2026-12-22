// Sofort-Prüfung: vergleicht deine Ergebnisse mit den Kontrollwerten einer Lektion.
// Sollwert-Formen (Spalte „Sollwert“):     Toleranz-Formen (Spalte „Toleranz“):
//   0.942676         Zahl                   exakt            genau gleich
//   2.2 … 2.7        Bereich                ± 0.001          absolute Abweichung
//   ≤ 1e-7, ≥ 0.5    Grenze                 ± 2 %            relative Abweichung
//   "Hack r"         Text                   enthält          Text muss enthalten sein
//   [18, 39, 59]     Liste                  Bereich, Grenze  (Sollwert sagt alles)
//   440fcabf…        Anfang eines Textes
//   = K1             gleich deinem Wert bei K1
//   = Hash(mac:x.npz)  Anfang des SHA-256, den der Server für modelle/x.npz misst (tc: Archiv-Kopie)

const ZAHL = /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i;

export function bereinige(s) {
  let t = String(s ?? '').trim();
  // np.float64(0.5), np.int64(3), np.str_('a') -> Inhalt
  for (let i = 0; i < 3; i++) t = t.replace(/np\.\w+\(([^()]*)\)/g, '$1');
  return t.trim();
}

export function zahl(s) {
  let t = bereinige(s).replace(/\u2212/g, '-');
  if (t === 'True') return 1;
  if (t === 'False') return 0;
  if (/^[-+]?\d+,\d+$/.test(t)) t = t.replace(',', '.');
  t = t.replace(/(\d)\s*(%|[a-zA-Z]{1,3})$/, '$1'); // Einheiten wie MB, KB, s
  t = t.replace(/_/g, '');
  if (!ZAHL.test(t)) return null;
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
}

function ohneAnfuehrung(s) {
  const t = bereinige(s);
  const m = t.match(/^(['"])([\s\S]*)\1$/);
  return m ? m[2] : t;
}

function liste(s) {
  const t = bereinige(s).replace(/^\[|\]$/g, '').replace(/^\(|\)$/g, '').trim();
  if (!t) return [];
  return t.split(/[,\s]+/).filter(Boolean).map(zahl);
}

function toleranz(t) {
  const s = String(t || '').trim().toLowerCase();
  if (!s || s === 'exakt' || s === '–' || s === '-' || s === 'bereich' || s === 'grenze') return { art: 'exakt', wert: 0 };
  if (s === 'enthält') return { art: 'enthaelt' };
  const m = s.replace(',', '.').match(/^±\s*([-+\d.e]+)\s*(%?)$/);
  if (m) return { art: m[2] ? 'relativ' : 'absolut', wert: Number(m[1]) };
  return { art: 'exakt', wert: 0 };
}

function nahe(ist, soll, tol) {
  if (tol.art === 'absolut') return Math.abs(ist - soll) <= tol.wert * (1 + 1e-9) + 1e-15;
  if (tol.art === 'relativ') return Math.abs(ist - soll) <= Math.abs(soll) * tol.wert / 100 * (1 + 1e-9) + 1e-15;
  return ist === soll || Math.abs(ist - soll) <= 1e-12 * Math.max(1, Math.abs(soll));
}

// Liefert { ok: true|false|null, hinweis } – null bedeutet: noch nichts eingegeben
export function pruefe(kontrolle, eingabe, alleEingaben = {}, kontext = {}) {
  const roh = String(eingabe ?? '').trim();
  if (!roh) return { ok: null, hinweis: '' };
  let soll = String(kontrolle.soll || '').trim();
  const tol = toleranz(kontrolle.toleranz);

  // Hash einer Modelldatei, die die Website selbst sieht
  const hash = soll.match(/^=\s*Hash\((mac|tc):([^)]+)\)$/i);
  if (hash) {
    const schluessel = hash[1].toLowerCase() + ':' + hash[2].trim();
    const echt = String((kontext.hashes || {})[schluessel] || '').toLowerCase();
    const ein = ohneAnfuehrung(roh).toLowerCase();
    if (!/^[0-9a-f]{8,64}$/.test(ein)) return { ok: false, hinweis: 'Erwarte mindestens 8 Zeichen aus 0–9 und a–f.' };
    if (!echt) return { ok: false, hinweis: 'Die Website sieht ' + (hash[1].toLowerCase() === 'mac' ? 'modelle/' : 'im Archiv-Ordner ') + hash[2].trim() + ' noch nicht. Liegt die Datei dort, prüft sie deinen Hash.' };
    return { ok: echt.startsWith(ein), hinweis: 'Die Website vergleicht mit dem Hash, den sie selbst misst.' };
  }

  // Verweis auf eine andere Kontrolle
  const verweis = soll.match(/^=\s*(K\d+)$/i);
  if (verweis) {
    const anderer = alleEingaben[verweis[1].toUpperCase()];
    if (!anderer) return { ok: false, hinweis: 'Trag zuerst ' + verweis[1].toUpperCase() + ' ein.' };
    soll = anderer;
    const a = zahl(roh), b = zahl(soll);
    if (a !== null && b !== null) return { ok: nahe(a, b, tol.art === 'exakt' ? { art: 'absolut', wert: 0 } : tol), hinweis: 'muss gleich ' + verweis[1] + ' sein' };
    return { ok: ohneAnfuehrung(roh) === ohneAnfuehrung(soll), hinweis: 'muss gleich ' + verweis[1] + ' sein' };
  }

  // Bereich a … b
  const ber = soll.match(/^([-\u2212+\d.e]+)\s*(?:…|\.\.\.)\s*([-\u2212+\d.e]+)$/i);
  if (ber && zahl(ber[1]) !== null && zahl(ber[2]) !== null) {
    const v = zahl(roh);
    if (v === null) return { ok: false, hinweis: 'Erwarte eine Zahl.' };
    return { ok: v >= zahl(ber[1]) && v <= zahl(ber[2]), hinweis: 'zwischen ' + ber[1] + ' und ' + ber[2] };
  }

  // Grenzen
  const gr = soll.match(/^(≤|<=|<|≥|>=|>)\s*(.+)$/);
  if (gr) {
    const v = zahl(roh), g = zahl(gr[2]);
    if (v === null) return { ok: false, hinweis: 'Erwarte eine Zahl.' };
    const op = gr[1];
    const ok = op === '≤' || op === '<=' ? v <= g : op === '<' ? v < g : op === '≥' || op === '>=' ? v >= g : v > g;
    return { ok, hinweis: op + ' ' + gr[2] };
  }

  // Liste
  if (/^\[.*\]$/.test(soll)) {
    const a = liste(roh), b = liste(soll);
    if (b.some(x => x === null)) {
      return { ok: bereinige(roh).replace(/\s+/g, '') === soll.replace(/\s+/g, ''), hinweis: 'Liste genau wie angegeben' };
    }
    if (a.length !== b.length) return { ok: false, hinweis: 'Erwarte ' + b.length + ' Werte, gefunden ' + a.length + '.' };
    if (a.some(x => x === null)) return { ok: false, hinweis: 'Nicht alle Einträge sind Zahlen.' };
    return { ok: a.every((x, i) => nahe(x, b[i], tol)), hinweis: 'jeder Eintrag einzeln' };
  }

  // Muster wie /^[0-9a-f]{8}/
  const muster = soll.match(/^\/(.+)\/([a-z]*)$/);
  if (muster) {
    try { return { ok: new RegExp(muster[1], muster[2]).test(ohneAnfuehrung(roh)), hinweis: 'Format ' + soll }; }
    catch (e) { /* kein gültiges Muster: weiter unten als Text */ }
  }

  // Auswahl: "A" oder "B"
  if (/^(['"])[^'"]*\1(\s+oder\s+(['"])[^'"]*\3)+$/.test(soll)) {
    const moeglich = [...soll.matchAll(/(['"])([^'"]*)\1/g)].map(m => m[2]);
    return { ok: moeglich.includes(ohneAnfuehrung(roh)), hinweis: 'eine dieser Antworten: ' + moeglich.join(', ') };
  }

  // Text mit Anführungszeichen
  if (/^(['"]).*\1$/.test(soll)) {
    return { ok: ohneAnfuehrung(roh) === ohneAnfuehrung(soll), hinweis: 'Text, Zeichen für Zeichen' };
  }

  // Anfang eines Textes (Hash)
  if (/…$/.test(soll)) {
    const anfang = soll.slice(0, -1).trim().toLowerCase();
    return { ok: ohneAnfuehrung(roh).toLowerCase().startsWith(anfang), hinweis: 'beginnt mit ' + anfang };
  }

  if (tol.art === 'enthaelt') {
    return { ok: roh.toLowerCase().includes(soll.toLowerCase()), hinweis: 'muss „' + soll + '“ enthalten' };
  }

  // Zahl
  const sz = zahl(soll);
  if (sz !== null) {
    const v = zahl(roh);
    if (v === null) return { ok: false, hinweis: 'Erwarte eine Zahl (Punkt oder Komma als Dezimalzeichen).' };
    return { ok: nahe(v, sz, tol), hinweis: tol.art === 'exakt' ? 'genau ' + soll : soll + ' ' + kontrolle.toleranz };
  }

  // sonst: Text
  return { ok: ohneAnfuehrung(roh).toLowerCase() === ohneAnfuehrung(soll).toLowerCase(), hinweis: 'Text' };
}

// Programmausgabe lesen. Eine Zeile beginnt mit K und der Nummer, davor darf eine Lektion stehen:
// „K1 0.5“, „K1: 0.5“, „K1=0.5“, „L13 K2 0.0081“, „K3 'Hack r'“. Alles ab „ #“ ist ein Kommentar.
export function leseAusgabe(text) {
  const werte = {};
  for (const roh of String(text || '').split(/\r?\n/)) {
    const zeile = roh.replace(/\s+#.*$/, '');
    const m = zeile.match(/^\s*(?:[LB]\d+\s+)?(K\d+)(?:\s*[:=]\s*|\s+)(.+?)\s*$/i);
    if (m) werte[m[1].toUpperCase()] = m[2];
  }
  return werte;
}
