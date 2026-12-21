#!/bin/bash
# Doppelklick: startet den Kurs-Server (nur 127.0.0.1) und öffnet die Website.
cd "$(dirname "$0")" || exit 1
if ! command -v python3 >/dev/null 2>&1; then
  echo "python3 wurde nicht gefunden. Lies in der Notiz 'KI Pannenhilfe' den Abschnitt 'python3 fehlt'."
  read -r -p "Enter drücken zum Schließen."
  exit 1
fi
python3 server.py
echo
read -r -p "Server gestoppt. Enter drücken zum Schließen."
