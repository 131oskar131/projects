---
kurs: KI von Null
id: L05
titel: Fehler jagen
modul: 1
modulname: NumPy
art: lektion
aufgabe: fehler jagen
minuten: 20
kurzversion: K3, K4
mathe: nein
weiter: B1
---

# L05 Fehler jagen

> [!info] Mission
> Drei typische NumPy-Fehler, drei Tatorte. Du löst jeden Fall aus, verstehst ihn und reparierst ihn.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur Fall 3 (der stille Überlauf): K3 und K4.

## Wozu?
Die gemeinsten KI-Fehler stürzen nicht ab. Sie rechnen still falsch weiter, und das Netz lernt Unsinn. Wer die Muster kennt, findet sie in Sekunden statt Stunden.

## Bild
```bild
 Fall 1  Form-Fehler        (2,3) @ (2,)        -> Absturz, laut
 Fall 2  Broadcast-Fehler   (3,4) - (3,)        -> Absturz, laut
 Fall 3  Überlauf           uint8: 200 + 200    -> 144, STILL
```

> [!todo] ▶ Tu das: Fall 1 (4 Min)
> In `l05_fehler.py`: `x = np.arange(6).reshape(2, 3)` und `w = np.ones(2)`. Rechne `x @ w` und lies die Meldung. Repariere w so, dass es zu x passt (nur w ändern). **K1** ist die Summe von `x @ w`. Trag ihn sofort in den Prüfstand ein.

## Aufgabe
Löse alle drei Fälle im selben Programm.
- **Fall 2:** `a = np.arange(12).reshape(3, 4)`. Jede Zeile soll ihren eigenen Mittelwert abgezogen bekommen. `a - a.mean(axis=1)` stürzt ab. Repariere es. **K2:** Eintrag `[2, 3]` des Ergebnisses.
- **Fall 3:** Zwei Pixelhelligkeiten `img = np.array([200, 100], dtype=np.uint8)`. Addiere `img + img`. **K3:** der erste Eintrag. Warum nicht 400? Repariere es mit einem größeren Datentyp. **K4:** Summe beider reparierter Einträge.

Syntax (nicht die Lösung):
```python
b = a.astype(np.int64)    # gleiche Zahlen, größerer Datentyp
a.dtype                   # zeigt den Datentyp
```

> [!todo] ▶ Tu das: Fall 2 (5 Min)
> Erst den Absturz bewusst auslösen, dann reparieren. Drucke K2 und prüf ihn sofort.

> [!todo] ▶ Tu das: Fall 3 (5 Min)
> Rechne `img + img` und drucke K3. Dann mit größerem Datentyp reparieren: K4. Am Ende druckt dein Programm K1 bis K4.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> `uint8` kann nur 0 bis 255 speichern. Darüber fängt es wieder bei 0 an, wie ein Kilometerzähler.

> [!example]- Stufe 2 · Ansatz
> Fall 1: w braucht so viele Einträge, wie x Spalten hat. Fall 2: `keepdims=True` aus L03. Fall 3: 400 − 256 = ?

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> fall 1: w = einsen mit länge 3   -> K1 = summe von x @ w
> fall 2: m = mittelwert pro zeile mit keepdims -> K2 = (a - m)[2, 3]
> fall 3: K3 = (img + img)[0];  groß = img als int64 -> K4 = summe von groß + groß
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L05 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Summe von `x @ w` nach Reparatur | 15 | exakt |
| K2 | zentriert, Eintrag `[2, 3]` | 1.5 | ± 0.000001 |
| K3 | `uint8`: 200 + 200 | 144 | exakt |
| K4 | repariert: Summe beider Einträge | 600 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Merk dir Fall 3: Bilder kommen als `uint8`. Vor dem Rechnen immer umwandeln.

> [!bug]- Pannenhilfe
> - **`matmul: Input operand 1 has a mismatch in its core dimension 0 … (size 2 is different from 3)`:** Das ist Fall 1, gewollt.
> - **`operands could not be broadcast together with shapes (3,4) (3,)`:** Das ist Fall 2, gewollt.
> - **K3 ist 400:** Du hast schon umgewandelt. Für K3 brauchst du den Fehler im Original.

> [!nebenquest]- Nebenquest: Wie fällt Fall 3 auf?
> Rechne `np.uint8(200) + np.uint8(200)` mit einzelnen Zahlen statt Array. NumPy warnt dann. Bei Arrays bleibt es still.

## Hier geht es weiter
Drei Fehlerbilder erkannt. Jetzt der Bosskampf mit allem aus M1: [[B1 Port-Scan-Matrix]].
