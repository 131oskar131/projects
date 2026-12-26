#!/usr/bin/env python3
"""Live-Server für den Kurs „KI von Null“.

- läuft nur auf 127.0.0.1 (dein Mac, nicht im Netz sichtbar)
- lädt die Seite neu, sobald sich Website-Dateien, Kursnotizen oder Modelle ändern
- speichert deinen Fortschritt zusätzlich in Website/fortschritt.json
- nur Python-Standardbibliothek, keine fremden Pakete

Start: Doppelklick auf „Start.command“ oder im Terminal: python3 server.py
Stopp: Terminal-Fenster schließen oder Ctrl+C.
"""
import hashlib
import json
import mimetypes
import os
import queue
import re
import sys
import tempfile
import threading
import time
import urllib.parse
import urllib.request
import webbrowser
import zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HOST = "127.0.0.1"
PORT = 1337
APP = "ki-von-null"

BASIS = os.path.dirname(os.path.abspath(__file__))          # .../Website
KURS = os.path.dirname(BASIS)                                 # Kursordner
WEB = os.path.join(BASIS, "web")
MODELLE = os.path.join(KURS, "modelle")
FORTSCHRITT = os.path.join(BASIS, "fortschritt.json")
EINSTELLUNGEN = os.path.join(BASIS, "einstellungen.json")

ERLAUBTE_HOSTS = {"%s:%d" % (HOST, PORT), "localhost:%d" % PORT}
ERLAUBTE_ORIGINS = {"http://%s:%d" % (HOST, PORT), "http://localhost:%d" % PORT}
KURS_ENDUNGEN = {".md", ".svg", ".png", ".jpg", ".jpeg", ".gif", ".webp"}
NICHT_DURCHSUCHEN = {"website", "daten", "mein-code", "modelle", "node_modules", "__pycache__"}  # klein: macOS unterscheidet Groß/klein nicht
CSP = ("default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; "
       "connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'")
MIME = {".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8", ".html": "text/html; charset=utf-8",
        ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
        ".md": "text/markdown; charset=utf-8", ".npz": "application/octet-stream",
        ".txt": "text/plain; charset=utf-8", ".png": "image/png", ".ico": "image/x-icon"}

_sse_kunden = []
_sse_sperre = threading.Lock()
_hash_cache = {}
_schreib_sperre = threading.Lock()
_fortschritt_sperre = threading.Lock()
_tc_cache = {}          # Ergebnisse vom Netzlaufwerk, kurz gemerkt
_tc_sperre = threading.Lock()
_einstellungen_stand = [0]  # zählt Änderungen des Archiv-Ordners: Der Beobachter nimmt dann still neu auf
_tc_haengt = {}         # Schlüssel -> Thread, der über sein Zeitlimit hinaus auf das Laufwerk wartet
_tc_gemeldet = {"text": "", "zeit": 0.0}


def melde(text):
    print(text, flush=True)


# ------------------------------------------------------------ Hilfsfunktionen
def innerhalb(basis, pfad):
    """True, wenn pfad wirklich in basis liegt (Schutz vor ../-Tricks)."""
    basis = os.path.realpath(basis)
    pfad = os.path.realpath(pfad)
    try:
        return os.path.commonpath([basis, pfad]) == basis
    except ValueError:
        return False


def lies_json(pfad, standard):
    try:
        with open(pfad, "r", encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return standard


def schreibe_json(pfad, daten):
    """Schreibt atomar: erst in eine eigene Temp-Datei, dann umbenennen. Die Sperre verhindert,
    dass zwei gleichzeitige Anfragen (zwei Tabs) sich gegenseitig die Datei zerschießen."""
    with _schreib_sperre:
        fd, tmp = tempfile.mkstemp(prefix=".tmp-", suffix=".json", dir=os.path.dirname(pfad))
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as f:
                json.dump(daten, f, ensure_ascii=False, indent=1)
                f.flush()
                os.fsync(f.fileno())
            os.replace(tmp, pfad)
        except BaseException:
            try:
                os.unlink(tmp)
            except OSError:
                pass
            raise


def fortschritt_gueltig(d):
    return isinstance(d, dict) and d.get("version") == 1 and isinstance(d.get("lektionen"), dict)


def mische_felder(w, v):
    """Wie mischeFelder() in fortschritt.js: neuere Einzelfelder des anderen Stands übernehmen."""
    if not isinstance(w, dict) or not isinstance(v, dict) or w is v:
        return
    zahl = lambda x: x if isinstance(x, (int, float)) else 0
    for feld in ("eingaben", "vorhersagen"):
        tv = v.get(feld + "T") if isinstance(v.get(feld + "T"), dict) else {}
        for k, zeit in tv.items():
            tw = w.get(feld + "T") if isinstance(w.get(feld + "T"), dict) else {}
            if zahl(zeit) > zahl(tw.get(k)):
                if not isinstance(w.get(feld), dict):
                    w[feld] = {}
                quelle = v.get(feld) if isinstance(v.get(feld), dict) else {}
                if k in quelle:
                    w[feld][k] = quelle[k]
                else:
                    w[feld].pop(k, None)
                if not isinstance(w.get(feld + "T"), dict):
                    w[feld + "T"] = {}
                w[feld + "T"][k] = zeit


def fortschritt_zusammen(a, b):
    """Wie zusammenfuehren() in fortschritt.js: pro Lektion gewinnt der neuere Zeitstempel t,
    einzelne Felder mit neuerem eigenem Zeitstempel kommen vom anderen Stand."""
    if not fortschritt_gueltig(a):
        return b if fortschritt_gueltig(b) else a
    if not fortschritt_gueltig(b):
        return a
    zahl = lambda x: x if isinstance(x, (int, float)) else 0
    basis = max(zahl(a.get("basis")), zahl(b.get("basis")))
    erg = {"version": 1, "geaendert": max(zahl(a.get("geaendert")), zahl(b.get("geaendert"))), "basis": basis,
           "letzte": None, "lektionen": {},
           "einstellungen": (b if zahl(b.get("geaendert")) > zahl(a.get("geaendert")) else a).get("einstellungen") or {}}
    for lid in set(a["lektionen"]) | set(b["lektionen"]):
        x, y = a["lektionen"].get(lid), b["lektionen"].get(lid)
        tx = zahl(x.get("t")) if isinstance(x, dict) else -1
        ty = zahl(y.get("t")) if isinstance(y, dict) else -1
        w = x if tx >= ty else y
        if isinstance(w, dict) and zahl(w.get("t")) >= basis:
            v = y if w is x else x
            if isinstance(v, dict) and zahl(v.get("t")) >= basis:
                mische_felder(w, v)
            erg["lektionen"][lid] = w
    la, lb = a.get("letzte"), b.get("letzte")
    la = la if isinstance(la, dict) else None
    lb = lb if isinstance(lb, dict) else None
    l = lb if (la is None or (lb is not None and zahl(lb.get("zeit")) > zahl(la.get("zeit")))) else la
    erg["letzte"] = l if l is not None and zahl(l.get("zeit")) >= basis else None
    return erg


def melde_zugriff(text):
    """Schreibt einen Zugriffsfehler höchstens einmal pro Minute ins Terminal."""
    jetzt = time.time()
    with _tc_sperre:
        if text == _tc_gemeldet["text"] and jetzt - _tc_gemeldet["zeit"] < 60:
            return
        _tc_gemeldet["text"], _tc_gemeldet["zeit"] = text, jetzt
    melde("Kein Zugriff auf den Archiv-Ordner: %s" % text)
    melde("  macOS verweigert Terminal den Zugriff. Systemeinstellungen > Datenschutz & Sicherheit >")
    melde("  Dateien und Ordner > Terminal: Netzwerkvolumes (USB-Stick: Wechselvolumes, iCloud: iCloud Drive) einschalten.")
    melde("  Danach Terminal mit Cmd+Q beenden und Start.command neu starten.")


def mit_zeitlimit(fn, standard, sekunden, schluessel=None, merken=5.0):
    """Fragt das Netzlaufwerk in einem eigenen Thread. Hängt die Time Capsule (WLAN weg,
    Ruhezustand), wartet der Server höchstens `sekunden` und antwortet mit `standard`.
    Eine Zeitüberschreitung wird nicht gemerkt: Die nächste Frage versucht es neu. Hängt der
    vorige Thread mit demselben Schlüssel noch, startet kein zweiter."""
    jetzt = time.time()
    if schluessel is not None:
        with _tc_sperre:
            alt = _tc_cache.get(schluessel)
            if alt and jetzt - alt[0] < merken:
                return alt[1]
            h = _tc_haengt.get(schluessel)
            if h is not None:
                if h.is_alive():
                    return standard
                del _tc_haengt[schluessel]
    ergebnis = {}

    def arbeit():
        try:
            ergebnis["wert"] = fn()
        except PermissionError as e:
            ergebnis["wert"] = standard
            ergebnis["fehler"] = str(e)
        except Exception:
            ergebnis["wert"] = standard
    t = threading.Thread(target=arbeit, daemon=True)
    t.start()
    t.join(sekunden)
    if "wert" not in ergebnis:
        if schluessel is not None:
            with _tc_sperre:
                _tc_haengt[schluessel] = t
        return standard
    if "fehler" in ergebnis:
        melde_zugriff(ergebnis["fehler"])
    wert = ergebnis["wert"]
    if schluessel is not None and merken > 0:
        with _tc_sperre:
            _tc_cache[schluessel] = (time.time(), wert)
    return wert


def tc_zustand(tc):
    """'ok', 'fehlt' (nicht verbunden oder falscher Pfad), 'zugriff' (macOS verweigert den
    Zugriff) oder 'zeit' (das Laufwerk antwortet nicht, etwa weil seine Platte anläuft)."""
    if not tc:
        return "fehlt"

    def pruefen():
        try:
            os.stat(tc)
            os.listdir(tc)
            return "ok"
        except PermissionError as e:
            melde_zugriff(str(e))
            return "zugriff"
        except OSError:
            return "fehlt"
    return mit_zeitlimit(pruefen, "zeit", 2.0, ("zustand", tc))


def tc_erreichbar(tc):
    return tc_zustand(tc) == "ok"


def tc_modelle(tc):
    if not tc:
        return []
    return mit_zeitlimit(lambda: modell_infos(tc, "timecapsule"), [], 4.0, ("modelle", tc))


def frontmatter(text):
    """Liest einfache YAML-Frontmatter (key: wert) einer Notiz."""
    if not text.startswith("---"):
        return {}
    ende = text.find("\n---", 3)
    if ende < 0:
        return {}
    daten = {}
    for zeile in text[3:ende].splitlines():
        m = re.match(r"^([A-Za-z_][\w-]*):\s*(.*)$", zeile)
        if m:
            wert = m.group(2).strip().strip('"').strip("'")
            daten[m.group(1)] = wert
    return daten


def kurs_notizen():
    """Alle Notizen des Kurses (erkennbar an 'kurs: KI von Null')."""
    liste = []
    for wurzel, ordner, dateien in os.walk(KURS):
        ordner[:] = sorted(o for o in ordner if not o.startswith(".") and o.lower() not in NICHT_DURCHSUCHEN)
        for name in sorted(dateien):
            if not name.endswith(".md"):
                continue
            pfad = os.path.join(wurzel, name)
            try:
                with open(pfad, "r", encoding="utf-8") as f:
                    kopf = f.read(4000)
            except OSError:
                continue
            fm = frontmatter(kopf)
            if fm.get("kurs") != "KI von Null":
                continue
            fm["pfad"] = os.path.relpath(pfad, KURS).replace(os.sep, "/")
            fm["name"] = name[:-3]
            liste.append(fm)
    return liste


def datei_hash(pfad):
    st = os.stat(pfad)
    schluessel = (pfad, st.st_size, st.st_mtime)
    if schluessel in _hash_cache:
        return _hash_cache[schluessel]
    h = hashlib.sha256()
    with open(pfad, "rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            h.update(block)
    _hash_cache[schluessel] = h.hexdigest()
    return _hash_cache[schluessel]


def datei_heil(pfad):
    """True, wenn die .npz-Datei ein vollständiges ZIP ist: np.savez schreibt ein ZIP.
    Eine abgebrochene Kopie hat kein ZIP-Ende oder falsche Prüfsummen und fällt hier durch.
    Lesefehler (kein Zugriff, Laufwerk weg) gehen als OSError an den Aufrufer."""
    st = os.stat(pfad)
    schluessel = ("heil", pfad, st.st_size, st.st_mtime)
    if schluessel in _hash_cache:
        return _hash_cache[schluessel]
    try:
        with zipfile.ZipFile(pfad) as z:
            heil = bool(z.namelist()) and z.testzip() is None
    except OSError:
        raise
    except Exception:
        heil = False
    _hash_cache[schluessel] = heil
    return heil


def modell_infos(ordner, quelle):
    infos = []
    if not ordner or not os.path.isdir(ordner):
        return infos
    for name in sorted(os.listdir(ordner)):
        pfad = os.path.join(ordner, name)
        # „._mini_gpt.npz“ legt macOS auf USB-Sticks und Netzlaufwerken an: keine Modelle
        if name.startswith("."):
            continue
        if name.endswith(".npz") and os.path.isfile(pfad):
            st = os.stat(pfad)
            # lesbar: Der Server kann die Datei lesen (nicht ausgelagert, Zugriff erlaubt).
            # heil: Sie ist vollständig. Eine kaputte Kopie darf nie eine heile überschreiben.
            try:
                sha, heil, lesbar = datei_hash(pfad), datei_heil(pfad), True
            except OSError:
                sha, heil, lesbar = "", False, False
            infos.append({"name": name, "quelle": quelle, "bytes": st.st_size,
                          "geaendert": st.st_mtime, "sha256": sha, "heil": heil, "lesbar": lesbar})
    return infos


# ------------------------------------------------------------ Live-Reload
def sende_ereignis(art, datei, **extra):
    nachricht = json.dumps({"art": art, "datei": datei, "zeit": time.time(), **extra})
    with _sse_sperre:
        for q in list(_sse_kunden):
            q.put(nachricht)


def beobachte():
    """Schaut alle 0,7 s nach geänderten Dateien."""
    def schnappschuss():
        stand = {}
        for wurzel, ordner, dateien in os.walk(WEB):
            for name in dateien:
                p = os.path.join(wurzel, name)
                try:
                    stand[("web", p)] = os.stat(p).st_mtime
                except OSError:
                    pass
        for wurzel, ordner, dateien in os.walk(KURS):
            ordner[:] = [o for o in ordner if not o.startswith(".") and o.lower() not in NICHT_DURCHSUCHEN]
            for name in dateien:
                if os.path.splitext(name)[1].lower() in KURS_ENDUNGEN:
                    p = os.path.join(wurzel, name)
                    try:
                        stand[("kurs", p)] = os.stat(p).st_mtime
                    except OSError:
                        pass
        stand.update(npz_stand(MODELLE))
        return stand

    def npz_stand(ordner):
        stand = {}
        if ordner and os.path.isdir(ordner):
            for name in os.listdir(ordner):
                if name.endswith(".npz") and not name.startswith("."):
                    p = os.path.join(ordner, name)
                    try:
                        stand[("modell", p)] = os.stat(p).st_mtime
                    except OSError:
                        pass
        return stand

    def tc_stand():
        # Netzlaufwerk nur alle ~5 s fragen und höchstens 2 s warten, damit eine hängende
        # Time Capsule das Live-Reload nicht blockiert
        tc = lies_json(EINSTELLUNGEN, {}).get("timecapsule", "")
        if not tc:
            return {}
        return mit_zeitlimit(lambda: npz_stand(tc), {}, 2.0, ("stand", tc), merken=0)

    tc = tc_stand()
    # Schlüssel sind Tupel wie ("modell", pfad): dict(a, **b) ginge hier nicht
    alt = {**schnappschuss(), **tc}
    gesehen = _einstellungen_stand[0]
    runde = 0
    # Halb kopierte Modelle: Eine Datei, in die gerade noch geschrieben wird, ist noch kein heiles ZIP.
    # Sie wird erst gemeldet, wenn sie eine Weile gleich bleibt: auf dem Mac 2 s, im Archiv 6 s,
    # weil das Netzlaufwerk nur alle ~5 s gefragt wird. Heile Dateien kommen sofort.
    warten = {}  # pfad -> [wie, ort, seit]
    while True:
        time.sleep(0.7)
        runde += 1
        try:
            if _einstellungen_stand[0] != gesehen:
                # Anderer oder leerer Archiv-Ordner: still neu aufnehmen. Sonst gäbe es Meldungen
                # wie „wieder da“ oder „weg“, nur weil du den Ordner gewechselt hast.
                gesehen = _einstellungen_stand[0]
                tc = tc_stand()
                alt = {**schnappschuss(), **tc}
                for pfad in [p for p, w in warten.items() if w[1] == "tc"]:
                    del warten[pfad]
                continue
            if runde % 7 == 0:
                tc = tc_stand()
            neu = {**schnappschuss(), **tc}
        except Exception:  # Netzlaufwerk kurz weg o. ä.
            continue
        if neu != alt:
            geaendert = [k for k in set(neu) | set(alt) if neu.get(k) != alt.get(k)]
            # Modelle zuerst melden, sonst die erste geänderte Datei
            geaendert.sort(key=lambda k: 0 if k[0] == "modell" else 1)
            if geaendert[0][0] == "modell":
                # Frischer Blick aufs Laufwerk: Gemerkte Antworten zur Time Capsule sind jetzt
                # veraltet. Sonst sähe die Seite nach der Rückkehr noch bis zu 5 s „nicht erreichbar“.
                with _tc_sperre:
                    _tc_cache.clear()
            art, pfad = geaendert[0]
            if art == "modell":
                # wie: weg, neu oder geaendert; ort: mac (modelle/) oder tc (Archiv-Kopie)
                wie = "weg" if geaendert[0] not in neu else "neu" if geaendert[0] not in alt else "geaendert"
                ort = "mac" if os.path.dirname(pfad) == os.path.normpath(MODELLE) else "tc"
                # heil mitsenden: Eine abgebrochene Kopie soll rot gemeldet werden, nicht grün
                heil = None
                if wie != "weg":
                    heil = mit_zeitlimit(lambda p=pfad: datei_heil(p), None, 2.0, merken=0)
                if heil is False:
                    # vielleicht noch mitten im Kopieren: später nachsehen, erstes „wie“ behalten
                    w = warten.get(pfad)
                    warten[pfad] = [w[0] if w else wie, ort, time.time()]
                else:
                    # Kam die Datei erst mit Verspätung heil an, zählt das erste „wie“ (meist „neu“).
                    # Eine halbe Kopie, die wieder verschwindet, war nie da: nichts melden.
                    w = warten.pop(pfad, None)
                    if not (wie == "weg" and w and w[0] == "neu"):
                        sende_ereignis(art, os.path.basename(pfad), wie=w[0] if w and wie != "weg" else wie, ort=ort, heil=heil)
            else:
                sende_ereignis(art, os.path.basename(pfad))
            alt = neu
        jetzt = time.time()
        for pfad, (wie, ort, seit) in list(warten.items()):
            if jetzt - seit >= (6.0 if ort == "tc" else 2.0):
                del warten[pfad]
                heil = mit_zeitlimit(lambda p=pfad: datei_heil(p), None, 2.0, merken=0)
                sende_ereignis("modell", os.path.basename(pfad), wie=wie, ort=ort, heil=heil)


# ------------------------------------------------------------ HTTP
class Handler(BaseHTTPRequestHandler):
    server_version = "KIvonNull/1.0"

    def log_message(self, format, *args):  # leise
        pass

    # --- Sicherheit
    def pruefe_herkunft(self, schreibend=False):
        host = self.headers.get("Host", "")
        if host not in ERLAUBTE_HOSTS:
            self.antwort_text(403, "Falscher Host. Öffne http://127.0.0.1:%d/" % PORT)
            return False
        origin = self.headers.get("Origin")
        if origin and origin not in ERLAUBTE_ORIGINS:
            self.antwort_text(403, "Fremde Seite darf hier nicht zugreifen.")
            return False
        if schreibend and self.headers.get("X-KI-Kurs") != "1":
            self.antwort_text(403, "Schreiben nur durch die Kurs-Website.")
            return False
        return True

    # --- Antworten
    def kopf(self, code, typ, laenge=None):
        self.send_response(code)
        self.send_header("Content-Type", typ)
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy", CSP)
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "no-referrer")
        if laenge is not None:
            self.send_header("Content-Length", str(laenge))
        self.end_headers()

    def antwort_text(self, code, text):
        daten = text.encode("utf-8")
        self.kopf(code, "text/plain; charset=utf-8", len(daten))
        self.wfile.write(daten)

    def antwort_json(self, code, obj):
        daten = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.kopf(code, "application/json; charset=utf-8", len(daten))
        self.wfile.write(daten)

    def antwort_datei(self, pfad, netz=False, basis=None):
        endung = os.path.splitext(pfad)[1].lower()
        typ = MIME.get(endung) or mimetypes.guess_type(pfad)[0] or "application/octet-stream"

        def lesen():
            # Auch die Pfadprüfung fragt das Laufwerk, darum läuft sie im Zeitlimit mit
            if basis is not None and not innerhalb(basis, pfad):
                return "verboten"
            if not os.path.isfile(pfad):
                return None
            try:
                with open(pfad, "rb") as f:
                    return f.read()
            except PermissionError as e:
                return ("fehler", 403, "Kein Zugriff auf %s: macOS verweigert Terminal den Zugriff (KI Pannenhilfe)." % os.path.basename(pfad), str(e))
            except OSError as e:
                return ("fehler", 500, "Datei nicht lesbar: %s" % e, "")
        try:
            daten = mit_zeitlimit(lesen, "zeit", 15.0, ("datei", pfad), merken=0) if netz else lesen()
        except OSError as e:
            self.antwort_text(500, "Datei nicht lesbar: %s" % e)
            return
        if isinstance(daten, tuple):
            if daten[1] == 403 and daten[3]:
                melde_zugriff(daten[3])
            self.antwort_text(daten[1], daten[2])
            return
        if daten == "zeit":
            self.antwort_text(504, "Die Time Capsule antwortet nicht. Verbindung im Finder prüfen (KI Pannenhilfe).")
            return
        if daten == "verboten":
            self.antwort_text(404, "Nicht erlaubt.")
            return
        if daten is None:
            self.antwort_text(404, "Nicht gefunden: " + os.path.basename(pfad))
            return
        self.kopf(200, typ, len(daten))
        self.wfile.write(daten)

    # --- Fehler abfangen: eine kaputte Anfrage darf den Server nie mit einem Traceback stören
    def do_GET(self):
        try:
            self.get()
        except (BrokenPipeError, ConnectionResetError):
            pass
        except Exception as e:  # noqa: BLE001
            melde("Fehler bei GET %s: %s" % (self.path[:80], e))
            try:
                self.antwort_text(500, "Interner Fehler. Details stehen im Terminal.")
            except OSError:
                pass

    def do_PUT(self):
        try:
            self.put()
        except (BrokenPipeError, ConnectionResetError):
            pass
        except Exception as e:  # noqa: BLE001
            melde("Fehler bei PUT %s: %s" % (self.path[:80], e))
            try:
                self.antwort_text(500, "Interner Fehler. Details stehen im Terminal.")
            except OSError:
                pass

    # --- GET
    def get(self):
        if not self.pruefe_herkunft():
            return
        weg = urllib.parse.unquote(urllib.parse.urlparse(self.path).path)
        if "\x00" in weg or "\\" in weg:
            return self.antwort_text(400, "Ungültiger Pfad.")
        if weg == "/api/ping":
            return self.antwort_json(200, {"ok": True, "app": APP, "kurs": KURS})
        if weg == "/api/kurs":
            return self.antwort_json(200, kurs_notizen())
        if weg == "/api/fortschritt":
            return self.antwort_json(200, lies_json(FORTSCHRITT, {}))
        if weg == "/api/einstellungen":
            return self.antwort_json(200, lies_json(EINSTELLUNGEN, {"timecapsule": ""}))
        if weg == "/api/modelle":
            tc = lies_json(EINSTELLUNGEN, {}).get("timecapsule", "")
            zustand = tc_zustand(tc) if tc else ""
            erreichbar = zustand == "ok"
            return self.antwort_json(200, {
                "mac": modell_infos(MODELLE, "mac"),
                "mac_ordner": MODELLE,
                "timecapsule": tc_modelle(tc) if erreichbar else [],
                "timecapsule_ordner": tc,
                "timecapsule_erreichbar": erreichbar,
                "timecapsule_zustand": zustand})
        if weg == "/api/live":
            return self.live()
        if weg.startswith("/kurs/"):
            rel = weg[len("/kurs/"):]
            teile = [t for t in rel.split("/") if t]
            pfad = os.path.join(KURS, *teile)
            if (os.path.splitext(pfad)[1].lower() not in KURS_ENDUNGEN or not innerhalb(KURS, pfad)
                    or any(t.startswith(".") for t in teile) or (teile and teile[0].lower() in NICHT_DURCHSUCHEN)):
                return self.antwort_text(404, "Nicht erlaubt.")
            return self.antwort_datei(pfad)
        if weg.startswith("/modelle/"):
            name = weg[len("/modelle/"):]
            pfad = os.path.join(MODELLE, name)
            if not name.endswith(".npz") or "/" in name or name.startswith(".") or not innerhalb(MODELLE, pfad):
                return self.antwort_text(404, "Nicht erlaubt.")
            return self.antwort_datei(pfad)
        if weg.startswith("/timecapsule/"):
            tc = lies_json(EINSTELLUNGEN, {}).get("timecapsule", "")
            name = weg[len("/timecapsule/"):]
            pfad = os.path.join(tc, name)
            if not tc or not name.endswith(".npz") or "/" in name or name.startswith("."):
                return self.antwort_text(404, "Keine Archiv-Kopie gefunden. Ordner in den Einstellungen prüfen.")
            return self.antwort_datei(pfad, netz=True, basis=tc)
        # statische Website
        if weg in ("", "/"):
            weg = "/index.html"
        pfad = os.path.join(WEB, *weg.lstrip("/").split("/"))
        if not innerhalb(WEB, pfad):
            return self.antwort_text(404, "Nicht erlaubt.")
        return self.antwort_datei(pfad)

    # --- PUT
    def put(self):
        if not self.pruefe_herkunft(schreibend=True):
            return
        weg = urllib.parse.urlparse(self.path).path
        try:
            laenge = int(self.headers.get("Content-Length", "0") or 0)
        except ValueError:
            return self.antwort_text(400, "Ungültige Länge.")
        if laenge < 0:
            return self.antwort_text(400, "Ungültige Länge.")
        if laenge > 2_000_000:
            return self.antwort_text(413, "Zu groß.")
        try:
            daten = json.loads(self.rfile.read(laenge).decode("utf-8") or "{}")
        except ValueError:
            return self.antwort_text(400, "Kein gültiges JSON.")
        if not isinstance(daten, dict):
            return self.antwort_text(400, "Erwarte ein JSON-Objekt.")
        if weg == "/api/fortschritt":
            if not fortschritt_gueltig(daten):
                return self.antwort_text(400, "Kein Fortschritt dieses Kurses.")
            with _fortschritt_sperre:
                stand = fortschritt_zusammen(lies_json(FORTSCHRITT, {}), daten)
                schreibe_json(FORTSCHRITT, stand)
            return self.antwort_json(200, {"ok": True, "stand": stand})
        if weg == "/api/einstellungen":
            tc = str(daten.get("timecapsule", "")).strip()
            # Aus dem Terminal kopiert? "…" oder '…' weg, und „\ “ wird wieder ein Leerzeichen
            if len(tc) >= 2 and tc[0] == tc[-1] and tc[0] in "\"'":
                tc = tc[1:-1].strip()
            # Aus dem Terminal gezogen: „\ “, „\~“, „\(“ … sind maskierte Zeichen
            tc = re.sub(r"\\(.)", r"\1", tc)
            # Die Datei statt des Ordners kopiert? Dann gilt ihr Ordner.
            if tc.lower().endswith(".npz"):
                tc = os.path.dirname(tc)
            if tc:
                tc = os.path.abspath(os.path.expanduser(tc))
            schreibe_json(EINSTELLUNGEN, {"timecapsule": tc})
            with _tc_sperre:
                _tc_cache.clear()
                _einstellungen_stand[0] += 1
            zustand = tc_zustand(tc) if tc else ""
            return self.antwort_json(200, {"ok": True, "timecapsule": tc, "erreichbar": zustand == "ok", "zustand": zustand})
        return self.antwort_text(404, "Unbekannt.")

    def do_POST(self):
        return self.do_PUT()

    # --- Server-Sent Events
    def live(self):
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Connection", "keep-alive")
        self.end_headers()
        q = queue.Queue()
        with _sse_sperre:
            _sse_kunden.append(q)
        try:
            self.wfile.write(b"retry: 1500\n\n")
            self.wfile.flush()
            while True:
                try:
                    nachricht = q.get(timeout=15)
                    self.wfile.write(("event: aenderung\ndata: %s\n\n" % nachricht).encode("utf-8"))
                except queue.Empty:
                    self.wfile.write(b": lebt\n\n")
                self.wfile.flush()
        except (BrokenPipeError, ConnectionResetError, OSError):
            pass
        finally:
            with _sse_sperre:
                if q in _sse_kunden:
                    _sse_kunden.remove(q)


def laeuft_schon():
    """Kursordner des Servers, der schon auf dem Port läuft, sonst None."""
    try:
        with urllib.request.urlopen("http://%s:%d/api/ping" % (HOST, PORT), timeout=1.5) as r:
            d = json.loads(r.read().decode("utf-8"))
            return d.get("kurs") or "" if d.get("app") == APP else None
    except Exception:
        return None


def main():
    browser = "--kein-browser" not in sys.argv
    adresse = "http://%s:%d/" % (HOST, PORT)
    try:
        server = ThreadingHTTPServer((HOST, PORT), Handler)
    except OSError:
        anderer = laeuft_schon()
        if anderer is not None and os.path.realpath(anderer or KURS) == os.path.realpath(KURS):
            melde("Der Kurs-Server läuft schon. Ich öffne nur den Browser: " + adresse)
            if browser:
                webbrowser.open(adresse)
            return 3
        if anderer is not None:
            melde("FEHLER: Ein Kurs-Server aus einem anderen Ordner läuft schon:")
            melde("  " + anderer)
            melde("Schließ dessen Terminal-Fenster (oder drück dort Ctrl+C) und starte dann neu.")
            return 5
        melde("FEHLER: Port %d ist von einem anderen Programm belegt." % PORT)
        melde("Pannenhilfe: Im Terminal 'lsof -nP -iTCP:%d -sTCP:LISTEN' eingeben, Programm beenden, neu starten." % PORT)
        return 4
    server.daemon_threads = True
    threading.Thread(target=beobachte, daemon=True).start()
    melde("")
    melde("  KI von Null – Live-Server läuft")
    melde("  Adresse:  " + adresse + "   (nur auf diesem Mac erreichbar)")
    melde("  Kursordner: " + KURS)
    melde("  Beenden: dieses Fenster schließen oder Ctrl+C")
    melde("")
    if browser:
        threading.Timer(0.6, lambda: webbrowser.open(adresse)).start()
    try:
        server.serve_forever(poll_interval=0.3)
    except KeyboardInterrupt:
        melde("\nServer beendet. Bis zum nächsten Mal!")
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
