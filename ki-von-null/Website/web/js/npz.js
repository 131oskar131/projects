// Liest NumPy-Dateien (.npz = ZIP mit .npy-Dateien) direkt im Browser. Keine fremden Bibliotheken.
// Unterstützt np.savez (unkomprimiert) und np.savez_compressed (deflate), auch ZIP64.

const SIG_EOCD = 0x06054b50, SIG_Z64_LOC = 0x07064b50, SIG_Z64_EOCD = 0x06064b50;
const SIG_CEN = 0x02014b50, SIG_LOC = 0x04034b50;

function u64(dv, o) {
  return dv.getUint32(o, true) + dv.getUint32(o + 4, true) * 4294967296;
}

async function entpacke(bytes, methode) {
  if (methode === 0) return bytes;
  if (methode !== 8) throw new Error('ZIP-Kompressionsmethode ' + methode + ' wird nicht unterstützt.');
  if (typeof DecompressionStream === 'undefined') throw new Error('Dieser Browser kann deflate nicht entpacken. Speichere mit np.savez statt np.savez_compressed.');
  const strom = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(strom).arrayBuffer());
}

export async function leseZip(puffer) {
  const dv = new DataView(puffer);
  const n = puffer.byteLength;
  let eocd = -1;
  for (let i = n - 22; i >= Math.max(0, n - 65557); i--) {
    if (dv.getUint32(i, true) === SIG_EOCD) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('Keine gültige .npz-Datei (ZIP-Ende fehlt).');
  let eintraege = dv.getUint16(eocd + 10, true);
  let cdOffset = dv.getUint32(eocd + 16, true);
  if (eintraege === 0xffff || cdOffset === 0xffffffff) {
    const loc = eocd - 20;
    if (loc >= 0 && dv.getUint32(loc, true) === SIG_Z64_LOC) {
      const z64 = u64(dv, loc + 8);
      if (dv.getUint32(z64, true) !== SIG_Z64_EOCD) throw new Error('ZIP64-Verzeichnis beschädigt.');
      eintraege = u64(dv, z64 + 32);
      cdOffset = u64(dv, z64 + 48);
    }
  }
  const dateien = {};
  let p = cdOffset;
  for (let e = 0; e < eintraege; e++) {
    if (dv.getUint32(p, true) !== SIG_CEN) throw new Error('ZIP-Verzeichnis beschädigt.');
    const methode = dv.getUint16(p + 10, true);
    let komprimiert = dv.getUint32(p + 20, true);
    let roh = dv.getUint32(p + 24, true);
    const nameLen = dv.getUint16(p + 28, true), extraLen = dv.getUint16(p + 30, true), kommLen = dv.getUint16(p + 32, true);
    let lokal = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(new Uint8Array(puffer, p + 46, nameLen));
    // ZIP64-Zusatzfeld
    let x = p + 46 + nameLen;
    const xEnde = x + extraLen;
    while (x + 4 <= xEnde) {
      const id = dv.getUint16(x, true), groesse = dv.getUint16(x + 2, true);
      if (id === 0x0001) {
        let q = x + 4;
        if (roh === 0xffffffff) { roh = u64(dv, q); q += 8; }
        if (komprimiert === 0xffffffff) { komprimiert = u64(dv, q); q += 8; }
        if (lokal === 0xffffffff) { lokal = u64(dv, q); q += 8; }
      }
      x += 4 + groesse;
    }
    if (dv.getUint32(lokal, true) !== SIG_LOC) throw new Error('Lokaler ZIP-Kopf fehlt bei ' + name);
    const lName = dv.getUint16(lokal + 26, true), lExtra = dv.getUint16(lokal + 28, true);
    const start = lokal + 30 + lName + lExtra;
    const daten = await entpacke(new Uint8Array(puffer, start, komprimiert), methode);
    dateien[name] = daten;
    p += 46 + nameLen + extraLen + kommLen;
  }
  return dateien;
}

export function leseNpy(bytes) {
  const magic = [0x93, 0x4e, 0x55, 0x4d, 0x50, 0x59];
  for (let i = 0; i < 6; i++) if (bytes[i] !== magic[i]) throw new Error('Keine .npy-Daten (Magic Number fehlt).');
  const haupt = bytes[6];
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let kopfLen, kopfStart;
  if (haupt === 1) { kopfLen = dv.getUint16(8, true); kopfStart = 10; }
  else { kopfLen = dv.getUint32(8, true); kopfStart = 12; }
  const kopf = new TextDecoder(haupt === 3 ? 'utf-8' : 'latin1').decode(bytes.subarray(kopfStart, kopfStart + kopfLen));
  const descr = (kopf.match(/'descr':\s*'([^']+)'/) || [])[1];
  const fortran = /'fortran_order':\s*True/.test(kopf);
  const formText = (kopf.match(/'shape':\s*\(([^)]*)\)/) || [])[1] || '';
  const form = formText.split(',').map(s => s.trim()).filter(Boolean).map(Number);
  if (!descr) throw new Error('npy-Kopf ohne dtype.');
  if (fortran && form.length > 1) throw new Error('Fortran-Reihenfolge wird nicht unterstützt. Nutze np.ascontiguousarray.');
  const anzahl = form.reduce((a, b) => a * b, 1);
  const start = kopfStart + kopfLen;
  const ordnung = descr[0];
  const art = descr.slice(1);
  const roh = bytes.slice(start).buffer; // Kopie -> sauber ausgerichtet
  const klein = ordnung === '<' || ordnung === '|' || ordnung === '=';
  let daten;
  if (art === 'f8') daten = klein ? new Float64Array(roh, 0, anzahl) : leseBig(roh, anzahl, 8, 'getFloat64');
  else if (art === 'f4') daten = klein ? new Float32Array(roh, 0, anzahl) : leseBig(roh, anzahl, 4, 'getFloat32');
  else if (art === 'i8') { const b = new BigInt64Array(roh, 0, anzahl); daten = Array.from(b, Number); }
  else if (art === 'i4') daten = klein ? new Int32Array(roh, 0, anzahl) : leseBig(roh, anzahl, 4, 'getInt32');
  else if (art === 'u1' || art === 'b1') daten = new Uint8Array(roh, 0, anzahl);
  else if (art[0] === 'U') {
    const breite = parseInt(art.slice(1), 10);
    const dvr = new DataView(roh);
    daten = [];
    for (let i = 0; i < anzahl; i++) {
      let s = '';
      for (let j = 0; j < breite; j++) {
        const c = dvr.getUint32((i * breite + j) * 4, klein);
        if (c) s += String.fromCodePoint(c);
      }
      daten.push(s);
    }
  } else if (art === 'O') {
    throw new Error('Objekt-Arrays (Pickle) werden aus Sicherheitsgründen nicht geladen.');
  } else throw new Error('dtype ' + descr + ' wird nicht unterstützt.');
  return { dtype: descr, form, daten };
}

function leseBig(puffer, anzahl, breite, methode) {
  const dv = new DataView(puffer);
  const out = new Float64Array(anzahl);
  for (let i = 0; i < anzahl; i++) out[i] = dv[methode](i * breite, false);
  return out;
}

export async function ladeNpz(quelle) {
  let puffer;
  if (quelle instanceof ArrayBuffer) puffer = quelle;
  else if (quelle instanceof Blob) puffer = await quelle.arrayBuffer();
  else {
    const r = await fetch(quelle, { cache: 'no-store' });
    if (!r.ok) throw new Error(r.status === 404 ? 'Datei nicht gefunden: ' + quelle : 'Laden fehlgeschlagen (' + r.status + ').');
    puffer = await r.arrayBuffer();
  }
  const dateien = await leseZip(puffer);
  const arrays = {};
  for (const [name, bytes] of Object.entries(dateien)) {
    if (!name.endsWith('.npy')) continue;
    arrays[name.slice(0, -4)] = leseNpy(bytes);
  }
  return { arrays, bytes: puffer.byteLength };
}
