---
kurs: KI von Null
id: L00
titel: Systemstart
modul: 0
modulname: Boot
art: lektion
aufgabe: bauen
minuten: 20
kurzversion: K1, K2
mathe: nein
weiter: L01
---

# L00 Systemstart

> [!info] Mission
> In 20 Minuten läuft deine Werkbank: Terminal, Python, NumPy, dein Editor und die Kurs-Website mit Level-Karte.

> [!kurz]- ⚡ 5-Minuten-Version
> 1. ⌘ + Leertaste, `Terminal` tippen, Enter. Dann `python3 --version` und Enter. Du siehst etwa `Python 3.9.6`: K1 ist die Zahl vor dem ersten Punkt (3), K2 die Zahl danach (9).
> 2. Website starten wie in Schritt 2 unten: `xattr`-Befehl, dann Doppelklick auf `Start.command`.
> 3. Auf der Level-Karte L00 öffnen, K1 und K2 in den Prüfstand eintragen. Grün? Geschafft. Rest morgen.

## Wozu?
Jede KI in diesem Kurs schreibst du selbst in Python. Das Terminal startet deine Programme. NumPy rechnet mit vielen Zahlen auf einmal. Die Website zeigt dir Karte, Prüfstand und Spielzeuge.

> [!todo] ▶ Tu das: Schritt 1 (1 Min)
> Drück ⌘ + Leertaste, tippe `Terminal`, drück Enter. Tippe dann `python3 --version` und Enter.
> Siehst du `Python 3.…`? Merk dir die Zahl vor dem ersten Punkt als K1 und die Zahl danach als K2.

> [!bug]- Statt der Version kommt das Fenster „Befehlszeilen-Entwicklerwerkzeuge erforderlich“?
> Dann fehlt Python. Bei fast voller SSD: „Abbrechen“ und den kleineren Installer von python.org nehmen, siehe Pannenhilfe unten. Sonst „Installieren“. Das ist ein großer Download, je nach Internet grob 10 bis 30 Minuten (geschätzt, nicht gemessen). Mach in der Zeit Pause oder lies die [[KI Startseite]]. Danach Terminal neu öffnen und Schritt 1 wiederholen.

## Bild
```bild
 Terminal ──▶ python3 + NumPy ──▶ mein-code/l01_….py ──▶ Ausgabe "K7 42"
                                                            │
 Start.command ──▶ Website http://127.0.0.1:1337 ◀──────────┘  Prüfstand: grün
```

> [!todo] ▶ Tu das: Schritt 2 (2 Min)
> Erst die Download-Sperre für den ganzen Kursordner lösen, dann fragt macOS bei keiner Kursdatei nach: Tippe im Terminal `xattr -dr com.apple.quarantine ` mit Leerzeichen am Ende. Zieh den Ordner `KI von Null` aus dem Finder ins Terminal-Fenster, drück Enter. Keine Meldung heißt: alles gut.
> Dann im Finder `KI von Null` → `Website` → Doppelklick auf `Start.command`. Ein Terminal-Fenster geht auf, dann der Browser mit der Level-Karte. Lass das Terminal-Fenster offen, solange du lernst. Gleich trägst du dort K1 und K2 ein.

> [!bug]- macOS meldet „nicht geöffnet“ oder fragt nach dem Schreibtisch?
> - **„nicht geöffnet“:** „Fertig“ klicken, nicht „In den Papierkorb legen“. Systemeinstellungen → Datenschutz & Sicherheit → ganz nach unten → „Dennoch öffnen“ → Passwort. Nochmal doppelklicken, „Dennoch öffnen“.
> - **Frage nach dem Ordner „Schreibtisch“:** „Erlauben“ klicken. Sonst kann das Terminal den Kursordner nicht lesen.

Klemmt es trotzdem, hilft die Pannenhilfe unten. Der Server läuft nur auf deinem Mac (127.0.0.1), niemand sonst sieht ihn.

> [!todo] ▶ Tu das: Erstes Grün (1 Min)
> Klick auf der Level-Karte auf L00. Trag K1 und K2 in den Prüfstand ein: rechts neben der Lektion, im halben Fenster über den Knopf „Prüfstand“. Leuchten beide grün? Dein erster Erfolg. Lies auch K3 ab: die Zahl hinter dem Doppelpunkt in der Adresse. Zeigt Safari nur den Anfang, klick in die Adresszeile.

> [!todo] ▶ Tu das: Ziel ansehen (2 Min)
> Klick auf der Website oben auf „Finale“, dann unter „3 · Deine KI live“ auf „Generieren“. Ein kleines GPT schreibt Faust weiter, Zeichen für Zeichen. Genau so eins baust du in diesem Kurs selbst.

## Aufgabe
Leg eine eigene Python-Umgebung für den Kurs an und installiere NumPy hinein. Sie liegt in deinem Benutzerordner, nicht im Vault. So bleibt Obsidian schlank. NumPy ist ein Download von etwa 5 MB (PyPI). Welche Version du bekommst, hängt von deinem Python ab: Apples Python 3.9 bekommt NumPy 2.0.2, ein neueres Python von python.org eine neuere 2.x.

> [!todo] ▶ Tu das: Schritt 3 (5 Min)
> Tippe im Terminal diese drei Befehle, jeden mit Enter:
> ```bash
> python3 -m venv ~/.ki-venv
> ~/.ki-venv/bin/python -m pip install --upgrade pip
> ~/.ki-venv/bin/python -m pip install numpy
> ```
> Am Ende steht `Successfully installed numpy-…`.

> [!todo] ▶ Tu das: Schritt 4 (1 Min)
> Teste die Kurs-Umgebung: `~/.ki-venv/bin/python -c "import numpy; print(numpy.__version__)"`. Du siehst `2.0.2` oder eine neuere 2.x. Die Zahl vor dem ersten Punkt ist K4.

> [!todo] ▶ Tu das: Schritt 5: Editor einstellen (2 Min)
> Deinen Code schreibst du in TextEdit. Ohne diese Einstellung setzt es schöne Anführungszeichen, und die versteht Python nicht.
> 1. ⌘ + Leertaste, `TextEdit`, Enter. Oben im Menü: TextEdit → Einstellungen.
> 2. Reiter „Neues Dokument“: „Reiner Text“ wählen. Häkchen weg bei allem mit „intelligent“, bei „Textersetzung“ und bei „Rechtschreibung automatisch korrigieren“. Fenster schließen, TextEdit mit ⌘Q beenden.
> 3. Merk dir für später: Einrücken immer mit 4 Leerzeichen, nie mit der Tab-Taste. TextEdit rückt nicht von selbst ein.
>
> Eigener Code-Editor mit Zeilennummern? Nimm ihn ruhig.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Die Versionsnummer hat drei Teile, zum Beispiel `3.9.6`: Haupt-, Neben-, Fehlerkorrekturversion.

> [!example]- Stufe 2 · Ansatz
> Bei `Python 3.12.4` ist K1 = 3 und K2 = 12. Den Port siehst du in der Adresse hinter dem Doppelpunkt. Klick dazu in die Adresszeile, sonst kürzt Safari sie. Sie steht auch im Server-Fenster hinter „Adresse:“.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> python3 --version          -> "Python A.B.C"   -> K1 = A, K2 = B
> Adresse der Website lesen  -> "127.0.0.1:P/"   -> K3 = P
> NumPy-Version der Kurs-Umgebung "A.B.C" -> K4 = A
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L00 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Hauptversion von Python | 3 | exakt |
| K2 | Nebenversion von Python | ≥ 9 | Grenze |
| K3 | Port der Kurs-Website | 1337 | exakt |
| K4 | Hauptversion von NumPy in der Kurs-Umgebung | 2 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Trag K3 und K4 in den Prüfstand ein. Alles grün? Erste Lektion geschafft.

> [!bug]- Pannenhilfe
> - **Fenster „Befehlszeilen-Entwicklerwerkzeuge erforderlich“:** Python fehlt. Zwei Wege: „Installieren“ klicken (Apple-Werkzeuge, laut Quellen 1,2 bis über 3 GB, nicht selbst gemessen) oder bei fast voller SSD den viel kleineren Installer von python.org nehmen (etwa 80 MB). Danach Terminal neu öffnen.
> - **„Start.command“ wurde nicht geöffnet:** Ab macOS 15 hilft kein Rechtsklick mehr. 1. Im Fenster „Fertig“ klicken. 2. Systemeinstellungen → Datenschutz & Sicherheit → ganz nach unten → „Dennoch öffnen“ → Passwort oder Touch ID. 3. Nochmal doppelklicken, „Dennoch öffnen“. Oder den `xattr`-Befehl aus Schritt 2 wiederholen: Du musst den Ordner `KI von Null` ins Terminal ziehen, nicht nur `Website`.
> - **„No such xattr“ nach dem `xattr`-Befehl:** Die Dateien waren gar nicht gesperrt. Alles gut.
> - **`Operation not permitted` oder „Schreibtisch“ abgelehnt:** Systemeinstellungen → Datenschutz & Sicherheit → Dateien und Ordner → Terminal → „Schreibtischordner“ einschalten. Terminal beenden (⌘Q) und neu öffnen.
> - **Fenster: `Start.command` kann nicht ausgeführt werden (Zugriffsrechte):** Im Terminal `chmod +x ` tippen (mit Leerzeichen), die Datei `Start.command` ins Fenster ziehen, Enter.
> - **K4 fehlt, `No such file or directory`:** Schritt 3 hat nicht geklappt. Lies die letzte rote Zeile im Terminal und wiederhole Schritt 3.
> - **`TabError` oder `IndentationError`:** Die Einrückung stimmt nicht, siehe [[KI Pannenhilfe#TabError oder IndentationError]].
> - **Port belegt:** Läuft der Kurs-Server schon in einem anderen Fenster? Dann öffnet der Doppelklick nur den Browser. Sonst: [[KI Pannenhilfe#Port 1337 belegt]].
> - **Ohne Doppelklick:** Im Terminal `cd ` tippen, den Ordner `Website` ins Fenster ziehen, Enter, dann `python3 server.py`.
> - **macOS blockiert das Einfügen ins Terminal (Warnung vor möglicher Schadsoftware):** Neuere macOS-Versionen warnen, wenn du Befehle aus dem Browser einfügst. Klick auf „Nicht einfügen“ und tipp den Befehl ab, das ist ohnehin sicherer. Nicht am Mac getestet, der Wortlaut kann abweichen.
> - **Dein Schreibtisch liegt in iCloud?** Dann liegt auch der Kurs dort, und bei fast voller SSD lagert macOS Dateien aus. Rechtsklick auf den Ordner `KI von Null` → „Geladene Objekte behalten“ (ab macOS 15). Den Wortlaut des Menüs habe ich nicht am Mac geprüft.

> [!nebenquest]- Nebenquest: Wo liegt was?
> Tippe `which python3` und `ls ~/.ki-venv/bin`. Welche Python-Datei nutzt das Terminal, welche deine Kurs-Umgebung?

> [!nebenquest]- Nebenquest: Ein Editor mit Zeilennummern, ohne Download
> Python bringt den Editor IDLE mit. Er rückt nach `:` von selbst 4 Leerzeichen ein, und die Tab-Taste setzt Leerzeichen statt Tabs. Quelle: die IDLE-Doku auf docs.python.org.
> 1. Im Terminal: `~/.ki-venv/bin/python -m idlelib`. So kennt IDLE dein NumPy.
> 2. Menü File → Open, deine `.py`-Datei wählen.
> 3. Menü Options → Show Line Numbers.
>
> Hast du Python von python.org, liegt IDLE auch im Ordner Programme unter „Python 3.…“. Diese IDLE nimmt aber nicht deine Kurs-Umgebung: Mit F5 gestartet, meldet dein Programm `ModuleNotFoundError: No module named 'numpy'`. Öffne IDLE darum wie in Schritt 1. Nicht am Mac getestet: Mit Apples Python fehlt IDLE manchmal die Fensterbibliothek Tk, dann kommt ein Fehler. Bleib dann einfach bei TextEdit.

## Hier geht es weiter
Deine Werkbank steht. In [[L01 Werkbank]] schreibst du dein erstes Programm und lässt den Prüfstand grün leuchten.
