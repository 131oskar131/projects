---
kurs: KI von Null
id: L01
titel: Werkbank
modul: 0
modulname: Boot
art: lektion
aufgabe: vorhersagen
minuten: 20
kurzversion: K1
mathe: nein
weiter: B0
---

# L01 Werkbank

> [!info] Mission
> Du sagst voraus, welche drei Zahlen dein erstes Kursprogramm druckt. Dann baust du es, und der Prüfstand leuchtet grün.

> [!kurz]- ⚡ 5-Minuten-Version
> 1. Doppelklick auf `Website/Terminal hier.command`.
> 2. TextEdit eingestellt wie in [[L00 Systemstart]], Schritt 5? Dann `touch l01_werkbank.py && open -e l01_werkbank.py`.
> 3. Nur K1 ausrechnen und drucken, ⌘S, `python3 l01_werkbank.py`.
> 4. Die Zeile in den Prüfstand kopieren. Grün? Geschafft.

## Wozu?
So läuft jede Lektion: Du schreibst ein kleines Programm, es druckt Zeilen wie `K7 42`, du kopierst sie in den Prüfstand. Grün heißt: Deine Rechnung stimmt mit der echten Referenz überein.

> [!todo] ▶ Tu das: Terminal am richtigen Ort (1 Min)
> Doppelklick auf `Website/Terminal hier.command`. Das Terminal steht dann in `KI von Null/mein-code` und nutzt deine Kurs-Umgebung. Vorn in der Zeile steht `(.ki-venv)`.
> Meldet macOS „nicht geöffnet“: Wiederhole den `xattr`-Befehl aus [[L00 Systemstart]], Schritt 2.

## Bild
```bild
 mein-code/
 ├── ki.py              deine Werkzeugkiste (wächst mit jeder Lektion)
 ├── l01_werkbank.py    heute
 └── l02_….py           morgen
```

## Aufgabe
Dein Programm `l01_werkbank.py` importiert NumPy und druckt drei Kontrollzeilen:
- **K1:** die Summe der Zahlen 1 bis 10, mit `np.arange` gebaut.
- **K2:** die Anzahl der Einträge einer Nullmatrix mit 3 Zeilen und 4 Spalten.
- **K3:** die Hauptversion von NumPy, als Zahl.

> [!vorhersage] Vorhersage (1 Min)
> Bevor du tippst: Welche drei Zahlen wird dein Programm drucken? K1 schaffst du mit dem kleinen Gauß im Kopf, K3 darfst du raten. Schreib alle drei auf einen Zettel.

So sieht die Syntax aus (nicht die Lösung):
```python
import numpy as np
a = np.arange(3, 7)       # [3 4 5 6], die 7 ist nicht dabei
print("K9", a.max())       # so sieht eine Kontrollzeile aus
```

> [!todo] ▶ Tu das: Bauen, Teil 1 (2 Min)
> Leg die Datei im Kurs-Terminal an: `touch l01_werkbank.py && open -e l01_werkbank.py`. So legst du ab jetzt jede neue Datei an, dann hängt TextEdit kein `.txt` an.
> Schreib `import numpy as np` und die Zeile für K1. Speichern mit ⌘S, starten mit `python3 l01_werkbank.py`. Kopier die Zeile `K1 …` in den Prüfstand. Grün? Dann läuft deine Werkbank.

> [!todo] ▶ Tu das: Bauen, Teil 2 (7 Min)
> Ergänze K2 und K3. Starte nochmal. Drei Zeilen erscheinen. Vergleich sie mit deinem Zettel.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Arrays haben `.sum()` und `.size`. Die Version steht in `np.__version__` als Text, zum Beispiel `"2.0.2"`.

> [!example]- Stufe 2 · Ansatz
> Bei `np.arange` ist die Ende-Zahl nicht dabei, also eins mehr angeben. Den Versionstext am Punkt trennen und den ersten Teil in eine Zahl umwandeln.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> zahlen = arange von 1 bis 11  -> K1 = summe
> nullen = Nullmatrix 3 mal 4   -> K2 = anzahl einträge
> version = numpy-version, an "." trennen, erster Teil als ganze Zahl -> K3
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L01 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Summe 1 bis 10 | 55 | exakt |
| K2 | Einträge einer 3×4-Nullmatrix | 12 | exakt |
| K3 | Hauptversion von NumPy | 2 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Markier die drei Ausgabezeilen im Terminal, ⌘C, dann auf der Website ins Feld „Ausgabe hier einfügen“ (⌘V).

> [!bug]- Pannenhilfe
> - **`ModuleNotFoundError: No module named 'numpy'`:** Das Terminal nutzt nicht deine Kurs-Umgebung. Öffne es über `Terminal hier.command` oder tippe `source ~/.ki-venv/bin/activate`.
> - **`SyntaxError: invalid character '“'`:** TextEdit setzt noch schöne Anführungszeichen. Menü Bearbeiten → Ersetzungen → „Intelligente Anführungszeichen“ ausschalten, dann die Anführungszeichen in deiner Datei neu tippen. Im Code gilt nur `"` oder `'`.
> - **`TabError: inconsistent use of tabs and spaces in indentation` oder `IndentationError: …`:** Die Einrückung stimmt nicht. Lösch in der genannten Zeile alles vor dem ersten Zeichen und rück mit 4 Leerzeichen neu ein. Mehr: [[KI Pannenhilfe#TabError oder IndentationError]].
> - **Die Fehlermeldung nennt `line 3`, aber TextEdit zeigt keine Zeilennummern:** Unter `line 3` druckt Python die Zeile selbst. Such ihren Anfang in TextEdit mit ⌘F.
> - **Die Datei heißt `l01_werkbank.py.txt`:** TextEdit hat `.txt` angehängt. Leg sie neu an wie in „Bauen, Teil 1“, mit `touch`. Hat TextEdit noch schöne Anführungszeichen, prüf die Einstellungen aus [[L00 Systemstart]], Schritt 5.
> - **`Terminal hier.command` geht gar nicht auf:** Normales Terminal öffnen, `cd ` tippen (mit Leerzeichen), den Ordner `mein-code` ins Fenster ziehen, Enter. Dann `source ~/.ki-venv/bin/activate`.
> - **`can't open file … l01_werkbank.py`:** Du stehst im falschen Ordner. `pwd` zeigt, wo du bist. Es muss auf `mein-code` enden.
> - **K3 ist 1:** Deine NumPy ist alt. `python -m pip install --upgrade numpy` im Kurs-Terminal.

> [!nebenquest]- Nebenquest: Dein Werkzeug-Ordner
> Leg schon jetzt eine leere Datei `ki.py` in `mein-code` an. Ab M2 sammelst du dort Funktionen, die du immer wieder brauchst. Die Lektionen holen sie mit `from ki import *`.

## Hier geht es weiter
Werkbank steht, Prüfstand kennt dich. War im Selbsttest der [[KI Startseite]] etwas falsch? Dann ist jetzt die Nebenquest „Python in 20 Minuten“ dran. Danach der erste Bosskampf: [[B0 Zugangscode]]. Du prüfst, ob die Trainingsdaten echt sind.
