---
kurs: KI von Null
id: L02
titel: Arrays
modul: 1
modulname: NumPy
art: lektion
aufgabe: bauen
minuten: 20
kurzversion: K1, K2
mathe: nein
weiter: L03
---

# L02 Arrays

> [!info] Mission
> Du wertest die fehlgeschlagenen Logins eines Servers aus: Wann wurde er angegriffen? Am Ende druckt dein Terminal ein Balkendiagramm.

> [!kurz]- ⚡ 5-Minuten-Version
> Array anlegen, K1 (Anzahl Stunden) und K2 (Summe) drucken, prüfen. Fertig.

## Wozu?
Eine KI rechnet mit Tausenden Zahlen gleichzeitig. Ein NumPy-Array ist eine Liste von Zahlen, mit der das in einem Rutsch geht, ohne Schleife. Fast jede Zeile deiner KI wird Arrays benutzen.

> [!todo] ▶ Tu das: Daten holen (2 Min)
> Leg `l02_arrays.py` an und kopier diese Zeile hinein. Es sind die fehlgeschlagenen SSH-Logins pro Stunde, Stunde 0 bis 23:
> ```python
> fehl = np.array([3, 1, 0, 0, 2, 1, 4, 9, 15, 7, 5, 6, 4, 3, 8, 22, 41, 12, 6, 5, 3, 2, 30, 4])
> ```

## Bild
```bild
 Stunde:  0  1  2 … 15 16 17 … 22 23
 fehl:  [ 3, 1, 0, … 22,41,12, … 30, 4 ]
                         ▲
                 Index 16 = 16:00 Uhr
```
Jeder Wert hat einen Platz (Index), gezählt ab 0.

## Aufgabe
Berechne mit NumPy, ohne Schleife:
- **K1:** Wie viele Stunden sind erfasst?
- **K2:** Wie viele Fehlversuche insgesamt?
- **K3:** Der höchste Stundenwert.
- **K4:** In welcher Stunde war er? (Index)
- **K5:** Durchschnitt pro Stunde, auf 4 Stellen gerundet.
- **K6:** In wie vielen Stunden gab es mehr als 10 Fehlversuche?

Syntax (nicht die Lösung):
```python
a = np.array([4, 9, 2]);  a.max(), a.mean()
a > 3                     # array([ True,  True, False])
round(3.14159, 2)         # 3.14
```

> [!todo] ▶ Tu das: Bauen (10 Min)
> Rechne K1 bis K6 aus und drucke sie als Kontrollzeilen. Danach Bonus fürs Auge: Für jede Stunde eine Zeile mit so vielen `#` wie Fehlversuchen.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> `True` zählt beim Addieren als 1, `False` als 0.

> [!example]- Stufe 2 · Ansatz
> K4 liefert `.argmax()`. Für K6 baust du erst ein Array aus True/False und summierst es dann.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> K1 = anzahl einträge; K2 = summe; K3 = maximum; K4 = index des maximums
> K5 = mittelwert, gerundet auf 4 stellen
> K6 = summe von (fehl größer 10)
> für jede stunde: drucke stunde und "#" mal wert
> ```

> [!notausgang]- Notausgang
> 15 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Frag Claude: „Gib mir die Referenz für L02 aus KI von Null.“ Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Anzahl Stunden | 24 | exakt |
| K2 | Fehlversuche gesamt | 193 | exakt |
| K3 | höchster Stundenwert | 41 | exakt |
| K4 | Stunde mit dem Höchstwert | 16 | exakt |
| K5 | Durchschnitt pro Stunde | 8.0417 | ± 0.0001 |
| K6 | Stunden mit mehr als 10 | 5 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Dann schau aufs Balkendiagramm: Um 16 Uhr und um 22 Uhr lief offenbar ein Angriff.

> [!bug]- Pannenhilfe
> - **`NameError: name 'np' is not defined`:** `import numpy as np` fehlt ganz oben.
> - **K5 ist `np.float64(8.0417)`:** Das ist richtig, nur anders gedruckt. Der Prüfstand versteht beides.
> - **K6 ist 24:** Du hast `len(fehl > 10)` genommen. Das zählt alle Einträge, auch die `False`. Summier das True/False-Array stattdessen.

> [!nebenquest]- Nebenquest: Nachtschicht
> Wie viele Fehlversuche gab es zwischen 0 und 5 Uhr? Mit Slicing `fehl[0:6]` geht das in einer Zeile.

## Hier geht es weiter
Ein Tag ist eine Zeile. In [[L03 Rechnen ohne Schleifen]] wird daraus eine ganze Woche: eine Tabelle mit 7 Zeilen und 24 Spalten.
