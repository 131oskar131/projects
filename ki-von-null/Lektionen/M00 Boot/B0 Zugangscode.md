---
kurs: KI von Null
id: B0
titel: Zugangscode
modul: 0
modulname: Boot
art: boss
aufgabe: fehler jagen
minuten: 24
kurzversion: K1, K2
mathe: nein
weiter: L02
---

# B0 Zugangscode

> [!boss] Bosskampf
> In `daten/faust.txt` liegt der Text, mit dem dein Mini-GPT später schreiben lernt: Goethes Faust I und II. Bevor du Daten vertraust, prüfst du ihren Fingerabdruck. Wurde auch nur ein Zeichen verändert, sieht der Fingerabdruck völlig anders aus.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur K1 und K2: zwei Befehle im Terminal, Werte vergleichen. Das Python-Programm kommt beim nächsten Mal.

## Wozu?
Angreifer können Trainingsdaten manipulieren. Dann lernt die KI etwas Falsches. Ein SHA-256-Fingerabdruck verrät jede Änderung. Genau so prüfst du später auch die Ziffern-Daten aus dem Netz.

> [!todo] ▶ Tu das: Fingerabdruck (2 Min)
> Im Kurs-Terminal (in `mein-code`):
> ```bash
> shasum -a 256 ../daten/faust.txt
> wc -l ../daten/faust.txt
> ```
> Die ersten 8 Zeichen des Fingerabdrucks sind K1. Die Zeilenzahl ist K2. Trag beide sofort in den Prüfstand ein: Grün heißt, deine Daten sind echt.

## Bild
```bild
 faust.txt ──▶ SHA-256 ──▶ fabbc24f…   (gleich = unverändert)
 fau5t.txt ──▶ SHA-256 ──▶ völlig anderer Wert (ein Zeichen anders!)
```

## Aufgabe
Schreib `b0_zugang.py`. Es liest `../daten/faust.txt` als Text (Kodierung `utf-8`) und druckt:
- **K3:** Anzahl der Zeichen im ganzen Text.
- **K4:** Wie oft beginnt eine Rede von Mephisto? Gesucht ist `MEPHISTOPHELES:` mit Zeilenumbruch dahinter.
- **K5:** Wie oft beginnt eine Rede von Faust (`FAUST:` mit Zeilenumbruch)?

Syntax (nicht die Lösung):
```python
text = open("datei.txt", encoding="utf-8").read()
"abcabc".count("bc")                # 2
for zeile in text.split("\n"):      # Zeile für Zeile durchgehen
```

> [!todo] ▶ Tu das: Bauen und stoppen (8 Min)
> Bau `b0_zugang.py`, bis es K3 bis K5 druckt. Starte es mit Stoppuhr: `time python3 b0_zugang.py`. Am Ende der letzten Zeile steht zum Beispiel `0.080 total`. Die Zahl vor `total` ist K6 in Sekunden.

Ein Kollege zählt die Faust-Reden mit `text.count("FAUST")` und meldet 352. Zwei zu viel. Als Faust-Rede zählt jede Zeile, die auf `FAUST:` endet, auch die gemeinsame `HELENA UND FAUST:`. Zweimal steht „FAUST“ aber in einer Zeile ohne `FAUST:`.

> [!todo] ▶ Tu das: Fehler jagen (5 Min)
> Rechne die 352 nach. Dann such die Zeilen, die „FAUST“ enthalten, aber kein `FAUST:`. **K7:** der Text dieser Zeile.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Der Doppelpunkt hinter dem Namen leitet eine Rede ein. Der Zeilenumbruch heißt in Python `"\n"`.

> [!example]- Stufe 2 · Ansatz
> `len(text)` zählt Zeichen. Für K4 und K5 suchst du jeweils den Namen plus Doppelpunkt plus `"\n"`.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> text = datei lesen (utf-8)
> K3 = länge von text
> K4 = zähle "MEPHISTOPHELES:" + zeilenumbruch in text
> K5 = zähle "FAUST:" + zeilenumbruch in text
> für jede zeile im text: wenn "FAUST" in zeile und "FAUST:" nicht in zeile -> K7 = zeile
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für B0 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Fingerabdruck, erste 8 Zeichen | fabbc24f… | exakt |
| K2 | Zeilen laut `wc -l` | 17309 | exakt |
| K3 | Zeichen im Text | 494441 | exakt |
| K4 | Reden von Mephisto | 444 | exakt |
| K5 | Reden von Faust | 350 | exakt |
| K6 | Laufzeit (Zahl vor `total`) in Sekunden | ≤ 5 | Grenze |
| K7 | Zeile mit „FAUST“, aber ohne `FAUST:` | "HELENA, FAUST UND CHOR:" | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Füg deine Ausgabe in den Prüfstand ein, K1, K2 und K6 tippst du von Hand. Alles grün? Boss besiegt.

> [!bug]- Pannenhilfe
> - **K1 passt nicht:** Die Datei wurde verändert, vielleicht beim Öffnen in einem Editor gespeichert. Hol sie neu aus dem Kurs-ZIP. Nie Trainingsdaten von Hand bearbeiten.
> - **`UnicodeDecodeError`:** `encoding="utf-8"` vergessen.
> - **`FileNotFoundError`:** Der Pfad gilt ab `mein-code`. `../` heißt: einen Ordner nach oben.
> - **K4 ist 445:** Du suchst ohne Doppelpunkt. Dann zählt `MEPHISTOPHELES UND DIE DREIE:` mit, eine gemeinsame Rede.
> - **K5 ist 346:** Der Zeilenumbruch steht vor dem Namen (`"\nFAUST:"`) statt dahinter. Dann fehlen die 4 gemeinsamen Reden `HELENA UND FAUST:`.
> - **K7 ist `HELENA UND FAUST:`:** Diese Zeile enthält `FAUST:` und zählt zu K5. Gesucht ist die Zeile ohne Doppelpunkt direkt hinter „FAUST“.
> - **Statt `total` steht `real 0m0.080s`:** Dein Terminal nutzt bash. Dann ist die Zahl hinter `real` in Sekunden K6, hier 0.08.
> - **K7 erscheint zweimal:** Richtig, die Zeile steht zweimal im Text. Druck sie einmal.

> [!nebenquest]- Nebenquest: Ein Zeichen ändern
> Kopier `faust.txt` nach `mein-code/test.txt`, änder dort ein einziges Zeichen und bilde den Fingerabdruck. Wie viele der 64 Zeichen sind anders? Danach `test.txt` löschen.

## Hier geht es weiter
Boss besiegt, Rang „Erster Funke“. In [[L02 Arrays]] lernst du NumPy-Arrays kennen, mit echten Login-Daten eines Servers.
