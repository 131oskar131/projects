#!/bin/bash
# Doppelklick: startet den Kurs-Server (nur 127.0.0.1) und öffnet die Website.
cd "$(dirname "$0")" || exit 1
# /usr/bin/python3 gibt es auf jedem Mac, auch ohne Python: Es ist ein Platzhalter von Apple.
# Erst ein echter Aufruf zeigt, ob Python wirklich läuft.
if ! python3 -c 'import sys' >/dev/null 2>&1; then
  echo "python3 läuft auf diesem Mac noch nicht."
  echo "Lies in der Notiz 'KI Pannenhilfe' den Abschnitt 'python3 fehlt'."
  read -r -p "Enter drücken zum Schließen."
  exit 1
fi
python3 server.py
code=$?
echo
case $code in
  0) read -r -p "Server gestoppt. Enter drücken zum Schließen." ;;
  3) echo "Der Kurs-Server läuft schon in einem anderen Fenster. Der Browser ist offen."
     read -r -p "Dieses Fenster kannst du schließen. Enter drücken." ;;
  4) echo "Der Server konnte nicht starten. Lies in der Notiz 'KI Pannenhilfe' den Abschnitt 'Port 1337 belegt'."
     read -r -p "Enter drücken zum Schließen." ;;
  5) echo "Ein Kurs-Server aus einem anderen Ordner läuft noch. Schließ sein Terminal-Fenster und starte dann neu."
     read -r -p "Enter drücken zum Schließen." ;;
  *) echo "Der Server wurde mit Fehler $code beendet. Lies die Meldung oben und die Notiz 'KI Pannenhilfe'."
     read -r -p "Enter drücken zum Schließen." ;;
esac
