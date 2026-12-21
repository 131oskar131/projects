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
import threading
import time
import urllib.parse
import urllib.request
import webbrowser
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
NICHT_DURCHSUCHEN = {"Website", "daten", "mein-code", "modelle", "node_modules", "__pycache__"}
MIME = {".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8", ".html": "text/html; charset=utf-8",
        ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
        ".md": "text/markdown; charset=utf-8", ".npz": "application/octet-stream",
        ".txt": "text/plain; charset=utf-8", ".png": "image/png", ".ico": "image/x-icon"}

_sse_kunden = []
_sse_sperre = threading.Lock()
_hash_cache = {}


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
    tmp = pfad + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(daten, f, ensure_ascii=False, indent=1)
    os.replace(tmp, pfad)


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
        ordner[:] = sorted(o for o in ordner if not o.startswith(".") and o not in NICHT_DURCHSUCHEN)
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


def modell_infos(ordner, quelle):
    infos = []
    if not ordner or not os.path.isdir(ordner):
        return infos
    for name in sorted(os.listdir(ordner)):
        pfad = os.path.join(ordner, name)
        if name.endswith(".npz") and os.path.isfile(pfad):
            st = os.stat(pfad)
            try:
                sha = datei_hash(pfad)
            except OSError:
                sha = ""
            infos.append({"name": name, "quelle": quelle, "bytes": st.st_size,
                          "geaendert": st.st_mtime, "sha256": sha})
    return infos


# ------------------------------------------------------------ Live-Reload
def sende_ereignis(art, datei):
    nachricht = json.dumps({"art": art, "datei": datei, "zeit": time.time()})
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
            ordner[:] = [o for o in ordner if not o.startswith(".") and o not in NICHT_DURCHSUCHEN]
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
                if name.endswith(".npz"):
                    p = os.path.join(ordner, name)
                    try:
                        stand[("modell", p)] = os.stat(p).st_mtime
                    except OSError:
                        pass
        return stand

    def tc_stand():
        # Netzlaufwerk nur alle ~5 s fragen, damit die Time Capsule nicht ständig arbeitet
        try:
            return npz_stand(lies_json(EINSTELLUNGEN, {}).get("timecapsule", ""))
        except OSError:
            return {}

    tc = tc_stand()
    # Schlüssel sind Tupel wie ("modell", pfad): dict(a, **b) ginge hier nicht
    alt = {**schnappschuss(), **tc}
    runde = 0
    while True:
        time.sleep(0.7)
        runde += 1
        try:
            if runde % 7 == 0:
                tc = tc_stand()
            neu = {**schnappschuss(), **tc}
        except Exception:  # Netzlaufwerk kurz weg o. ä.
            continue
        if neu != alt:
            geaendert = [k for k in set(neu) | set(alt) if neu.get(k) != alt.get(k)]
            # Modelle zuerst melden, sonst die erste geänderte Datei
            geaendert.sort(key=lambda k: 0 if k[0] == "modell" else 1)
            art, pfad = geaendert[0]
            sende_ereignis(art, os.path.basename(pfad))
            alt = neu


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

    def antwort_datei(self, pfad):
        if not os.path.isfile(pfad):
            self.antwort_text(404, "Nicht gefunden: " + os.path.basename(pfad))
            return
        endung = os.path.splitext(pfad)[1].lower()
        typ = MIME.get(endung) or mimetypes.guess_type(pfad)[0] or "application/octet-stream"
        try:
            with open(pfad, "rb") as f:
                daten = f.read()
        except OSError as e:
            self.antwort_text(500, "Datei nicht lesbar: %s" % e)
            return
        self.kopf(200, typ, len(daten))
        self.wfile.write(daten)

    # --- GET
    def do_GET(self):
        if not self.pruefe_herkunft():
            return
        weg = urllib.parse.unquote(urllib.parse.urlparse(self.path).path)
        if weg == "/api/ping":
            return self.antwort_json(200, {"ok": True, "app": APP})
        if weg == "/api/kurs":
            return self.antwort_json(200, kurs_notizen())
        if weg == "/api/fortschritt":
            return self.antwort_json(200, lies_json(FORTSCHRITT, {}))
        if weg == "/api/einstellungen":
            return self.antwort_json(200, lies_json(EINSTELLUNGEN, {"timecapsule": ""}))
        if weg == "/api/modelle":
            tc = lies_json(EINSTELLUNGEN, {}).get("timecapsule", "")
            return self.antwort_json(200, {
                "mac": modell_infos(MODELLE, "mac"),
                "mac_ordner": MODELLE,
                "timecapsule": modell_infos(tc, "timecapsule"),
                "timecapsule_ordner": tc,
                "timecapsule_erreichbar": bool(tc) and os.path.isdir(tc)})
        if weg == "/api/live":
            return self.live()
        if weg.startswith("/kurs/"):
            rel = weg[len("/kurs/"):]
            pfad = os.path.join(KURS, *rel.split("/"))
            teile = rel.split("/")
            if (os.path.splitext(pfad)[1].lower() not in KURS_ENDUNGEN or not innerhalb(KURS, pfad)
                    or any(t.startswith(".") for t in teile) or (teile and teile[0] in NICHT_DURCHSUCHEN)):
                return self.antwort_text(404, "Nicht erlaubt.")
            return self.antwort_datei(pfad)
        if weg.startswith("/modelle/"):
            name = weg[len("/modelle/"):]
            pfad = os.path.join(MODELLE, name)
            if not name.endswith(".npz") or "/" in name or not innerhalb(MODELLE, pfad):
                return self.antwort_text(404, "Nicht erlaubt.")
            return self.antwort_datei(pfad)
        if weg.startswith("/timecapsule/"):
            tc = lies_json(EINSTELLUNGEN, {}).get("timecapsule", "")
            name = weg[len("/timecapsule/"):]
            pfad = os.path.join(tc, name)
            if not tc or not name.endswith(".npz") or "/" in name or not innerhalb(tc, pfad):
                return self.antwort_text(404, "Keine Kopie auf der Time Capsule. Ordner in den Einstellungen prüfen.")
            return self.antwort_datei(pfad)
        # statische Website
        if weg in ("", "/"):
            weg = "/index.html"
        pfad = os.path.join(WEB, *weg.lstrip("/").split("/"))
        if not innerhalb(WEB, pfad):
            return self.antwort_text(404, "Nicht erlaubt.")
        return self.antwort_datei(pfad)

    # --- PUT
    def do_PUT(self):
        if not self.pruefe_herkunft(schreibend=True):
            return
        weg = urllib.parse.urlparse(self.path).path
        laenge = int(self.headers.get("Content-Length", "0") or 0)
        if laenge > 2_000_000:
            return self.antwort_text(413, "Zu groß.")
        try:
            daten = json.loads(self.rfile.read(laenge).decode("utf-8") or "{}")
        except ValueError:
            return self.antwort_text(400, "Kein gültiges JSON.")
        if not isinstance(daten, dict):
            return self.antwort_text(400, "Erwarte ein JSON-Objekt.")
        if weg == "/api/fortschritt":
            schreibe_json(FORTSCHRITT, daten)
            return self.antwort_json(200, {"ok": True})
        if weg == "/api/einstellungen":
            tc = str(daten.get("timecapsule", "")).strip()
            if tc:
                tc = os.path.abspath(os.path.expanduser(tc))
            schreibe_json(EINSTELLUNGEN, {"timecapsule": tc})
            return self.antwort_json(200, {"ok": True, "timecapsule": tc,
                                           "erreichbar": bool(tc) and os.path.isdir(tc)})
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
    try:
        with urllib.request.urlopen("http://%s:%d/api/ping" % (HOST, PORT), timeout=1.5) as r:
            return json.loads(r.read().decode("utf-8")).get("app") == APP
    except Exception:
        return False


def main():
    browser = "--kein-browser" not in sys.argv
    adresse = "http://%s:%d/" % (HOST, PORT)
    try:
        server = ThreadingHTTPServer((HOST, PORT), Handler)
    except OSError:
        if laeuft_schon():
            melde("Der Kurs-Server läuft schon. Ich öffne nur den Browser: " + adresse)
            if browser:
                webbrowser.open(adresse)
            return 0
        melde("FEHLER: Port %d ist von einem anderen Programm belegt." % PORT)
        melde("Pannenhilfe: Im Terminal 'lsof -i :%d' eingeben, Programm beenden, neu starten." % PORT)
        return 1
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
