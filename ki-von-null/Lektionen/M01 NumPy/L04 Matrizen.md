---
kurs: KI von Null
id: L04
titel: Matrizen
modul: 1
modulname: NumPy
art: lektion
aufgabe: bauen
minuten: 25
kurzversion: K1, K2
mathe: ja
weiter: L05
---

# L04 Matrizen

> [!info] Mission
> Du multiplizierst Matrizen und baust damit einen Risiko-Score für vier Server. Genau diese Rechnung steckt in jeder Schicht eines neuronalen Netzes.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur das Produkt `A @ B` ausrechnen, K1 und K2 prüfen.

## Wozu?
Eine Netzschicht nimmt viele Eingaben, gewichtet jede und addiert. Für viele Beispiele gleichzeitig ist das genau ein Matrixprodukt. Wer `@` versteht, versteht 80 % der Rechenarbeit einer KI.

## Formel
```formel
C = A · B        C[i, j] = Σₖ A[i, k] · B[k, j]      k läuft über die p inneren Einträge
Formen:  (n × p) · (p × m)  =  (n × m)     die inneren p müssen gleich sein
```
Rechenbeispiel:
```formel
[1 2]   [5 6]     [1·5 + 2·7   1·6 + 2·8]   [19 22]
[3 4] · [7 8]  =  [3·5 + 4·7   3·6 + 4·8] = [43 50]
```

> [!todo] ▶ Tu das: von Hand (3 Min)
> Rechne den Eintrag unten rechts (50) selbst nach. Prüf dann mit NumPy: `np.array([[1, 2], [3, 4]]) @ np.array([[5, 6], [7, 8]])`. Erwartet: unten rechts `50`. Dann hast du Zeile mal Spalte verstanden.

## Bild
```bild
 Server-Merkmale H (4×3)          Gewichte w (3)      Score s (4)
 [ Ports  Logins  alt ]   ·   [ 0.5 ]   =   [ s0 ]
 [  3      0      1   ]       [ 0.2 ]       [ s1 ]
 [ 12      5      0   ]       [ 3.0 ]       [ s2 ]
 [  1     30      1   ]                     [ s3 ]
 [  7      2      1   ]
```

> [!vorhersage] Vorhersage (1 Min)
> Welcher Server wirkt am gefährlichsten? Tipp ohne Rechnen und schreib die Nummer auf. K4 zeigt dir gleich, ob du richtig lagst.

## Aufgabe
Datei `l04_matrizen.py`:
- **K1, K2:** `A = [[1, 2, 3], [4, 5, 6]]`, `B = [[7, 8], [9, 10], [11, 12]]`. Einträge `[0, 0]` und `[1, 1]` von `A @ B`.
- **K3, K4:** H wie im Bild (offene Ports, fehlgeschlagene Logins, veraltete Software ja/nein), w wie im Bild. Score von Server 2, und welcher Server hat den höchsten Score?
- **K5, K6:** Zweite Gewichtsmatrix `W2 = [[0.5, 0.1], [0.2, 0.0], [3.0, 2.0]]`. Form von `H @ W2` als Zeilen·10 + Spalten, also (3, 5) wäre 35. Dann Eintrag `[3, 1]`.

Syntax (nicht die Lösung):
```python
M = np.array([[1, 0], [0, 1]])   # 2×2-Matrix
(M @ M).shape                    # (2, 2)
```

> [!todo] ▶ Tu das: Bauen, Teil 1 (2 Min)
> Rechne `A @ B`, drucke K1 und K2 und prüf sie sofort im Prüfstand.

> [!todo] ▶ Tu das: Bauen, Teil 2 (5 Min)
> Bau H und w wie im Bild. Drucke K3 und K4 und prüf sie sofort.

> [!todo] ▶ Tu das: Bauen, Teil 3 (5 Min)
> Jetzt mit W2: Drucke K5 und K6.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Matrix mal Vektor gibt einen Vektor: einen Score pro Zeile.

> [!example]- Stufe 2 · Ansatz
> Score von Server 2 = 1·0.5 + 30·0.2 + 1·3.0. Damit kannst du K3 selbst nachrechnen.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> C = A @ B                -> K1 = C[0, 0], K2 = C[1, 1]
> s = H @ w                -> K3 = s[2],    K4 = index des maximums von s
> S2 = H @ W2              -> K5 = zeilen*10 + spalten, K6 = S2[3, 1]
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L04 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | `(A @ B)[0, 0]` | 58 | exakt |
| K2 | `(A @ B)[1, 1]` | 154 | exakt |
| K3 | Score von Server 2 | 9.5 | ± 0.000001 |
| K4 | Server mit höchstem Score | 2 | exakt |
| K5 | Form von `H @ W2` als Zahl | 42 | exakt |
| K6 | `(H @ W2)[3, 1]` | 2.7 | ± 0.000001 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Server 2 hat 30 fehlgeschlagene Logins: Dein Score hat ihn gefunden.

> [!bug]- Pannenhilfe
> - **`matmul: Input operand 1 has a mismatch in its core dimension 0 … (size 4 is different from 3)`:** Die inneren Größen passen nicht. Reihenfolge prüfen: `H @ w`, nicht `w @ H`.
> - **K6 ist 2.6999999999999997:** Kommazahlen sind im Rechner nie ganz exakt. Der Prüfstand rechnet mit Toleranz, das ist grün.
> - **`*` statt `@`:** `*` multipliziert Eintrag für Eintrag. Für das Matrixprodukt immer `@`.

> [!nebenquest]- Nebenquest: Eigene Gewichtung
> Ändere w so, dass Server 1 (12 offene Ports) vorne liegt. Welche Gewichte sind dafür nötig?

## Hier geht es weiter
Du kannst Matrizen multiplizieren. In [[L05 Fehler jagen]] lernst du die drei häufigsten NumPy-Fehler kennen, bevor sie dich nachts erwischen.
