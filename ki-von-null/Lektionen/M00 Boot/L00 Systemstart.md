---
kurs: KI von Null
id: L00
titel: Systemstart
modul: 0
modulname: Boot
art: lektion
aufgabe: bauen
minuten: 15
kurzversion: K1, K2
mathe: nein
weiter: L01
---

# L00 Systemstart

> [!info] Mission
> In 15 Minuten läuft deine Werkbank: Terminal, Python, NumPy und die Kurs-Website mit Level-Karte.

> [!kurz]- ⚡ 5-Minuten-Version
> 1. Terminal öffnen (Schritt 1 unten).
> 2. `python3 --version` eintippen.
> 3. K1 und K2 mit der Tabelle vergleichen. Rest morgen.

## Wozu?
Jede KI in diesem Kurs schreibst du selbst in Python. Das Terminal startet deine Programme. NumPy rechnet mit vielen Zahlen auf einmal. Die Website zeigt dir Karte, Prüfstand und Spielzeuge.

> [!todo] ▶ Tu das: Schritt 1 (1 Min)
> Drück ⌘ + Leertaste, tippe `Terminal`, drück Enter. Tippe dann `python3 --version` und Enter.
> Siehst du `Python 3.…`? Dann stimmt K1. Die Zahl nach dem ersten Punkt ist K2.

## Bild
```bild
 Terminal ──▶ python3 + NumPy ──▶ mein-code/l01_….py ──▶ Ausgabe "K1 55"
                                                            │
 Start.command ──▶ Website http://127.0.0.1:1337 ◀──────────┘  Prüfstand: grün
```

> [!todo] ▶ Tu das: Schritt 2 (2 Min)
> Öffne im Finder den Kursordner `KI von Null` → `Website`. Doppelklick auf `Start.command`.
> Ein Terminal-Fenster geht auf, dann der Browser mit der Level-Karte. Lass das Terminal-Fenster offen, solange du lernst.

Klappt der Doppelklick nicht, hilft die Pannenhilfe unten. Der Server läuft nur auf deinem Mac (127.0.0.1), niemand sonst sieht ihn.

## Aufgabe
Leg eine eigene Python-Umgebung für den Kurs an und installiere NumPy hinein. Sie liegt in deinem Benutzerordner, nicht im Vault. So bleibt Obsidian schlank. NumPy ist ein Download von etwa 5 MB (PyPI).

> [!todo] ▶ Tu das: Schritt 3 (5 Min)
> Tippe im Terminal diese drei Befehle, jeden mit Enter:
> ```bash
> python3 -m venv ~/.ki-venv
> ~/.ki-venv/bin/python -m pip install --upgrade pip
> ~/.ki-venv/bin/python -m pip install numpy
> ```
> Am Ende steht `Successfully installed numpy-…`.

## Hinweise
> [!tip]- Stufe 1 · Tipp
> Die Versionsnummer hat drei Teile, zum Beispiel `3.9.6`: Haupt-, Neben-, Fehlerkorrekturversion.

> [!example]- Stufe 2 · Ansatz
> Bei `Python 3.12.4` ist K1 = 3 und K2 = 12. Den Port siehst du in der Adresszeile des Browsers hinter dem Doppelpunkt.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> python3 --version          -> "Python A.B.C"   -> K1 = A, K2 = B
> Adresse der Website lesen  -> "127.0.0.1:P/"   -> K3 = P
> ```

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Hauptversion von Python | 3 | exakt |
| K2 | Nebenversion von Python | ≥ 9 | Grenze |
| K3 | Port der Kurs-Website | 1337 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Trag K1 bis K3 auf der Website rechts in den Prüfstand ein. Alles grün? Erste Lektion geschafft.

> [!bug]- Pannenhilfe
> - **Fenster „Befehlszeilen-Entwicklerwerkzeuge erforderlich“:** Python fehlt. Zwei Wege: „Installieren“ klicken (Apple-Werkzeuge, laut Quellen 1,2 bis über 3 GB, nicht selbst gemessen) oder bei fast voller SSD den kleineren Installer von python.org nehmen (rund 68 MB laut python.org). Danach Terminal neu öffnen.
> - **„Start.command kann nicht geöffnet werden“:** Rechtsklick auf die Datei, „Öffnen“, nochmal „Öffnen“. Ab macOS 15: Systemeinstellungen → Datenschutz & Sicherheit → „Dennoch öffnen“.
> - **„Permission denied“ beim Doppelklick:** Im Terminal `chmod +x ` tippen (mit Leerzeichen), die Datei `Start.command` ins Fenster ziehen, Enter.
> - **Port belegt:** Läuft der Kurs-Server schon in einem anderen Fenster? Dann öffnet der Doppelklick nur den Browser. Sonst: [[KI Pannenhilfe#Port 1337 belegt]].
> - **Ohne Doppelklick:** Im Terminal `cd ` tippen, den Ordner `Website` ins Fenster ziehen, Enter, dann `python3 server.py`.

> [!nebenquest]- Nebenquest: Wo liegt was?
> Tippe `which python3` und `ls ~/.ki-venv/bin`. Welche Python-Datei nutzt das Terminal, welche deine Kurs-Umgebung?

## Hier geht es weiter
Deine Werkbank steht. In [[L01 Werkbank]] schreibst du dein erstes Programm und lässt den Prüfstand grün leuchten.
