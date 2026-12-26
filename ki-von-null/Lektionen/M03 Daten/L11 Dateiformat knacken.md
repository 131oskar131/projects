---
kurs: KI von Null
id: L11
titel: Dateiformat knacken
modul: 3
modulname: Daten
art: lektion
aufgabe: vorhersagen
minuten: 20
kurzversion: K1, K2
mathe: nein
weiter: L12
---

# L11 Dateiformat knacken

> [!info] Mission
> Die Datei ist ein Haufen Bytes ohne Erklärung. Du knackst ihr Format wie ein Reverse Engineer und malst die erste Ziffer ins Terminal.

> [!kurz]- ⚡ 5-Minuten-Version
> 1. In `l11_format.py`: `roh = np.fromfile("../daten/train-images-idx3-ubyte", dtype=np.uint8)`.
> 2. Die ersten 16 Bytes sind vier Zahlen zu je 4 Bytes, das höchste Byte zuerst. Mach daraus vier Zahlen mit `np.frombuffer` und `dtype=">i4"`, wie in der Syntax unter „Aufgabe“.
> 3. **K1** ist die erste Zahl, **K2** die zweite. Beide in den Prüfstand.
>
> `lade_idx` und `ascii_bild` baust du beim nächsten Mal.

## Wozu?
Echte Daten kommen selten als hübsche Tabelle. Wer rohe Bytes lesen kann, kommt an jede Quelle. Genau so analysieren Forensiker unbekannte Dateien.

> [!vorhersage] Vorhersage (1 Min)
> `train-images-idx3-ubyte` ist 47 040 016 Bytes groß. 60 000 Bilder mit 28 × 28 Pixeln sind 47 040 000 Bytes. Was steckt in den 16 Bytes, die übrig sind? Schreib deinen Tipp auf.

## Bild
```bild
 Byte  0 bis  3   Magic Number: 2051 = Bilder, 2049 = Labels
 Byte  4 bis  7   Anzahl Bilder
 Byte  8 bis 11   Zeilen pro Bild
 Byte 12 bis 15   Spalten pro Bild
 ab Byte 16       Pixel, je 1 Byte (0 = Papier, 255 = Tinte), Bild für Bild, Zeile für Zeile
 Label-Datei: nur Magic Number und Anzahl (8 Bytes), danach 1 Byte pro Label
```
Jede Zahl im Kopf belegt 4 Bytes, das größte Byte zuerst („big-endian“).

> [!todo] ▶ Tu das: Erster Blick (2 Min)
> In `l11_format.py`: Lies die Bilder-Datei mit `np.fromfile` (Syntax unten) und drucke die ersten 16 Bytes. Erwartet: `[  0   0   8   3   0   0 234  96   0   0   0  28   0   0   0  28]`. Findest du die 28 zweimal?

## Aufgabe
Schreib in deine `ki.py`:
- `lade_idx(pfad)`: gibt `(kopf, daten)` zurück. `kopf` ist ein Array mit den Kopfzahlen aus dem Bild oben. Bilder als Array der Form (Anzahl, 28, 28), Labels als (Anzahl,).
- `ascii_bild(bild, schwelle=128)`: ein Text mit `#` für Pixel über der Schwelle, sonst `.`, eine Zeile pro Bildzeile.

Dann in `l11_format.py` für die Trainingsdateien:
- **K1, K2:** Magic Number und Anzahl der Bilder-Datei.
- **K3:** Magic Number der Label-Datei. **K4:** das erste Label.
- **K5:** Summe aller Pixel des ersten Bildes. **K6:** sein hellster Pixelwert.

Syntax (nicht die Lösung):
```python
roh = np.fromfile("../daten/datei", dtype=np.uint8)   # alle Bytes als Array
np.frombuffer(bytes([0, 0, 1, 0]), dtype=">i4")       # die Zahl 256 als Array
```

> [!todo] ▶ Tu das: Kopf lesen (3 Min)
> Lies die ersten 16 Bytes der Bilder-Datei als vier Zahlen, wie in der Syntax. Drucke K1 und K2 und prüf sie sofort im Prüfstand.

> [!todo] ▶ Tu das: Bauen, Teil 1 (2 Min)
> Pack das in `lade_idx`: Kopf und Daten, Bilder als (Anzahl, 28, 28).

> [!todo] ▶ Tu das: Bauen, Teil 2 (8 Min)
> Drucke K3 und prüf ihn sofort. Dann K4 bis K6. Schreib `ascii_bild` und dann `print(ascii_bild(bilder[0]))`. Stimmt die Ziffer mit K4 überein?

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Lies erst alle Bytes. Die ersten 4 sagen dir, ob es Bilder oder Labels sind.

> [!example]- Stufe 2 · Ansatz
> Bilder: Kopf = die ersten 16 Bytes als 4 Zahlen `>i4`, Pixel = alles ab Byte 16, mit `reshape` in Bildform. Labels: Kopf = 8 Bytes, Daten ab Byte 8.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion lade_idx(pfad):
>     roh = alle bytes als uint8
>     magic = bytes 0..3 als >i4
>     wenn magic == 2051: kopf = bytes 0..15 als >i4; gib kopf, roh[16:] in form (kopf[1], kopf[2], kopf[3]) zurück
>     wenn magic == 2049: kopf = bytes 0..7 als >i4;  gib kopf, roh[8:] zurück
> funktion ascii_bild(bild, schwelle): pro zeile "#" oder "." je pixel, zeilen mit "\n" verbinden
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L11 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Magic Number Bilder | 2051 | exakt |
| K2 | Anzahl Trainingsbilder | 60000 | exakt |
| K3 | Magic Number Labels | 2049 | exakt |
| K4 | erstes Label | 5 | exakt |
| K5 | Pixelsumme erstes Bild | 27525 | exakt |
| K6 | hellster Pixel erstes Bild | 255 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Und stimmte dein Tipp? Die 16 Bytes sind genau der Kopf: 4 Zahlen mal 4 Bytes.

> [!bug]- Pannenhilfe
> - **K1 ist 50855936:** Du hast die Bytes falsch herum gelesen. Nimm `">i4"`, nicht `"i4"` oder `"<i4"`.
> - **`cannot reshape array of size 47040016`:** Du hast den Kopf nicht abgeschnitten.
> - **`FileNotFoundError`:** Aus `mein-code` heißt der Pfad `../daten/train-images-idx3-ubyte`, ohne `.gz`. Noch nicht entpackt oder schon gelöscht? Der Befehl aus L10 holt die Datei, `gunzip` entpackt sie.

> [!nebenquest]- Nebenquest: Wie fair sind die Daten?
> `np.bincount(labels)` zählt jede Ziffer. Kommen alle zehn etwa gleich oft vor? Eine KI, die fast nur Einsen sieht, lernt vor allem Einsen.

## Hier geht es weiter
Du kannst die Daten lesen. In [[L12 Daten aufteilen]] teilst du sie fair auf und machst es danach absichtlich falsch.
