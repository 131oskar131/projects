---
kurs: KI von Null
id: L00
titel: Systemstart
modul: 0
modulname: Boot
art: lektion
aufgabe: bauen
minuten: 18
kurzversion: K1, K2
mathe: nein
weiter: L01
---

# L00 Systemstart

> [!info] Mission
> In 18 Minuten läuft deine Werkbank: Terminal, Python, NumPy und die Kurs-Website mit Level-Karte.

> [!kurz]- ⚡ 5-Minuten-Version
> 1. ⌘ + Leertaste, `Terminal` tippen, Enter.
> 2. `python3 --version` tippen, Enter. Du siehst etwa `Python 3.9.6`.
> 3. K1 ist die Zahl vor dem ersten Punkt (3), K2 die Zahl danach (9). Beide in den Prüfstand. Rest morgen.

## Wozu?
Jede KI in diesem Kurs schreibst du selbst in Python. Das Terminal startet deine Programme. NumPy rechnet mit vielen Zahlen auf einmal. Die Website zeigt dir Karte, Prüfstand und Spielzeuge.

> [!todo] ▶ Tu das: Schritt 1 (1 Min)
> Drück ⌘ + Leertaste, tippe `Terminal`, drück Enter. Tippe dann `python3 --version` und Enter.
> Siehst du `Python 3.…`? Dann stimmt K1. Die Zahl nach dem ersten Punkt ist K2.

## Bild
```bild
 Terminal ──▶ python3 + NumPy ──▶ mein-code/l01_….py ──▶ Ausgabe "K7 42"
                                                            │
 Start.command ──▶ Website http://127.0.0.1:1337 ◀──────────┘  Prüfstand: grün
```

> [!todo] ▶ Tu das: Schritt 2 (3 Min)
> Öffne im Finder den Kursordner `KI von Null` → `Website`. Doppelklick auf `Start.command`.
> Ein Terminal-Fenster geht auf, dann der Browser mit der Level-Karte. Lass das Terminal-Fenster offen, solange du lernst.
> - **macOS meldet „nicht geöffnet“?** Im Fenster „Fertig“ klicken, nicht „In den Papierkorb legen“. Dann Systemeinstellungen → Datenschutz & Sicherheit → nach unten zu „Sicherheit“ → „Dennoch öffnen“ → Passwort. Nochmal doppelklicken. Das gilt einmal pro `.command`-Datei.
> - **macOS fragt nach dem Ordner „Schreibtisch“?** „Erlauben“ klicken. Sonst kann das Terminal den Kursordner nicht lesen.

Klemmt es trotzdem, hilft die Pannenhilfe unten. Der Server läuft nur auf deinem Mac (127.0.0.1), niemand sonst sieht ihn.

> [!todo] ▶ Tu das: Ziel ansehen (2 Min)
> Klick auf der Website oben auf „Finale“, dann unter „3 · Deine KI live“ auf „Generieren“. Ein kleines GPT schreibt Faust weiter, Zeichen für Zeichen. Genau so eins baust du in diesem Kurs selbst.

## Aufgabe
Leg eine eigene Python-Umgebung für den Kurs an und installiere NumPy hinein. Sie liegt in deinem Benutzerordner, nicht im Vault. So bleibt Obsidian schlank. NumPy ist ein Download von etwa 5,5 MB (PyPI, NumPy 2.5 für macOS 14 und neuer).

> [!todo] ▶ Tu das: Schritt 3 (5 Min)
> Tippe im Terminal diese drei Befehle, jeden mit Enter:
> ```bash
> python3 -m venv ~/.ki-venv
> ~/.ki-venv/bin/python -m pip install --upgrade pip
> ~/.ki-venv/bin/python -m pip install numpy
> ```
> Am Ende steht `Successfully installed numpy-…`.

> [!todo] ▶ Tu das: Schritt 4 (1 Min)
> Teste die Kurs-Umgebung: `~/.ki-venv/bin/python -c "import numpy; print(numpy.__version__)"`. Du siehst etwa `2.0.2`. Die Zahl vor dem ersten Punkt ist K4.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Die Versionsnummer hat drei Teile, zum Beispiel `3.9.6`: Haupt-, Neben-, Fehlerkorrekturversion.

> [!example]- Stufe 2 · Ansatz
> Bei `Python 3.12.4` ist K1 = 3 und K2 = 12. Den Port siehst du in der Adresszeile des Browsers hinter dem Doppelpunkt.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> python3 --version          -> "Python A.B.C"   -> K1 = A, K2 = B
> Adresse der Website lesen  -> "127.0.0.1:P/"   -> K3 = P
> NumPy-Version der Kurs-Umgebung "A.B.C" -> K4 = A
> ```

> [!notausgang]- Notausgang
> 15 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Frag Claude: „Gib mir die Referenz für L00 aus KI von Null.“ Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Hauptversion von Python | 3 | exakt |
| K2 | Nebenversion von Python | ≥ 9 | Grenze |
| K3 | Port der Kurs-Website | 1337 | exakt |
| K4 | Hauptversion von NumPy in der Kurs-Umgebung | 2 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Trag K1 bis K4 auf der Website rechts in den Prüfstand ein. Alles grün? Erste Lektion geschafft.

> [!bug]- Pannenhilfe
> - **Fenster „Befehlszeilen-Entwicklerwerkzeuge erforderlich“:** Python fehlt. Zwei Wege: „Installieren“ klicken (Apple-Werkzeuge, laut Quellen 1,2 bis über 3 GB, nicht selbst gemessen) oder bei fast voller SSD den viel kleineren Installer von python.org nehmen (je nach Version etwa 40 bis 75 MB). Danach Terminal neu öffnen.
> - **„Start.command“ wurde nicht geöffnet:** Ab macOS 15 hilft kein Rechtsklick mehr. 1. Im Fenster „Fertig“ klicken. 2. Sofort Systemeinstellungen → Datenschutz & Sicherheit → nach unten zu „Sicherheit“ → „Dennoch öffnen“ → Passwort oder Touch ID. 3. Nochmal doppelklicken, „Dennoch öffnen“. Dasselbe später für `Terminal hier.command`. Einmal für alle Dateien geht auch: im Terminal `xattr -dr com.apple.quarantine ` tippen (mit Leerzeichen am Ende), den Ordner `KI von Null` ins Fenster ziehen, Enter.
> - **`Operation not permitted` oder „Schreibtisch“ abgelehnt:** Systemeinstellungen → Datenschutz & Sicherheit → Dateien und Ordner → Terminal → „Schreibtischordner“ einschalten. Terminal beenden (⌘Q) und neu öffnen.
> - **Fenster: `Start.command` kann nicht ausgeführt werden (Zugriffsrechte):** Im Terminal `chmod +x ` tippen (mit Leerzeichen), die Datei `Start.command` ins Fenster ziehen, Enter.
> - **K4 fehlt, `No such file or directory`:** Schritt 3 hat nicht geklappt. Lies die letzte rote Zeile im Terminal und wiederhole Schritt 3.
> - **Port belegt:** Läuft der Kurs-Server schon in einem anderen Fenster? Dann öffnet der Doppelklick nur den Browser. Sonst: [[KI Pannenhilfe#Port 1337 belegt]].
> - **Ohne Doppelklick:** Im Terminal `cd ` tippen, den Ordner `Website` ins Fenster ziehen, Enter, dann `python3 server.py`.

> [!nebenquest]- Nebenquest: Wo liegt was?
> Tippe `which python3` und `ls ~/.ki-venv/bin`. Welche Python-Datei nutzt das Terminal, welche deine Kurs-Umgebung?

## Hier geht es weiter
Deine Werkbank steht. In [[L01 Werkbank]] schreibst du dein erstes Programm und lässt den Prüfstand grün leuchten.
