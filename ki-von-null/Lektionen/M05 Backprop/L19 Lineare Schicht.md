---
kurs: KI von Null
id: L19
titel: Lineare Schicht
modul: 5
modulname: Backprop
art: lektion
aufgabe: bauen
minuten: 25
kurzversion: K1, K2
mathe: ja
weiter: L20
---

# L19 Lineare Schicht

> [!info] Mission
> Du baust die wichtigste Schicht jedes Netzes, vorwärts und rückwärts. Dann beweist du mit einem Gradientencheck, dass deine Rückwärtsrechnung stimmt.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur K1 und K2. Schreib `linear_vor` und teste es mit X, W und b aus dem Kasten „Bauen, Teil 1“: K1. Dann rechne nur dW = Xᵀ · dout mit `dout = np.eye(2)` und drucke `dW[1, 1]`: K2.

## Wozu?
Backpropagation heißt: Jede Schicht bekommt von hinten dout, also wie stark der Verlust auf ihre Ausgabe reagiert. Daraus rechnet sie, wie sie selbst lernt (dW, db) und was sie nach vorn weitergibt (dx).

> [!todo] ▶ Tu das: Formen-Quiz (1 Min)
> x hat die Form (4, 3), W die Form (3, 2). Welche Form hat `x @ W`?

> [!success]- Sofort-Kontrolle
> (4, 2). Die inneren Längen 3 und 3 passen und verschwinden, die äußeren 4 und 2 bleiben.

## Formel
```formel
vorwärts:   out = x · W + b              x (n × din), W (din × daus), b (daus)
rückwärts:  dout = ∂L/∂out kommt von hinten, Form wie out (n × daus)
            dW = xᵀ · dout     db = Summe der Zeilen von dout     dx = dout · Wᵀ
Merke: Jeder Gradient hat dieselbe Form wie das, wonach abgeleitet wird.
```
Rechenbeispiel mit `x = [[1, 2]]`, `W = [[3], [4]]`, `b = [0.5]` und `dout = [[1]]`:
```formel
out = 1·3 + 2·4 + 0.5 = 11.5
dW = [[1], [2]]      db = [1]      dx = [[3, 4]]
```

> [!todo] ▶ Tu das: Formen (2 Min)
> Prüf im Rechenbeispiel: Hat dW die Form von W? Hat dx die Form von x?

> [!warum]- Warum xᵀ · dout und dout · Wᵀ? Herleitung mit Indizes
> Hängt L über mehrere Zwischengrößen u₁ … u_m von x ab, addieren sich die Wege: ∂L/∂x = Σⱼ ∂L/∂uⱼ · ∂uⱼ/∂x. Denn ändert sich x ein wenig, ändert sich jedes uⱼ, und jede dieser Änderungen kommt bei L an. Das ist die Kettenregel mit mehreren Wegen. Die Produktregel ist genau dieser Fall: L = u · v mit u = x² und v = 3x gibt v · 2x + u · 3 = 6x² + 3x² = 9x² = (3x³)′.
>
> Eintrag für Eintrag gilt out[i, j] = Σₖ x[i, k] · W[k, j] + b[j]. Ein Gewicht W[k, j] wirkt auf jede Zeile i, darum wird über i summiert. Und x[i, k] steckt in jedem out[i, j] seiner Zeile, darum wird dort über j summiert:
> - ∂L/∂W[k, j] = Σᵢ x[i, k] · dout[i, j] = (xᵀ · dout)[k, j]
> - ∂L/∂x[i, k] = Σⱼ dout[i, j] · W[k, j] = (dout · Wᵀ)[i, k]
> - ∂L/∂b[j] = Σᵢ dout[i, j], die Summe der Zeilen
>
> Rechenbeispiel mit n = 2: x = [[1, 2], [0, 1]], W = [[3], [4]], b = [0.5], dout = [[1], [2]].
> - out = [[11.5], [4.5]]
> - dW = xᵀ · dout = [[1, 0], [2, 1]] · [[1], [2]] = [[1], [4]]: Beide Zeilen tragen bei.
> - db = [1 + 2] = [3]
> - dx = dout · Wᵀ = [[3, 4], [6, 8]]

## Bild
```bild
 x  ───▶ [ x·W + b ] ───▶ out       vorwärts
 dx ◀─── [ dout·Wᵀ ] ◀─── dout      rückwärts, dazu dW und db zum Lernen
```

## Aufgabe
Schreib in deine `ki.py`:
- `linear_vor(x, W, b)` gibt `(out, cache)` zurück, mit `cache = (x, W)`.
- `linear_rueck(dout, cache)` gibt `(dx, dW, db)` zurück.

Kontrollen: **K1** `out[0, 0]`, **K2** `dW[1, 1]`, **K3** `dx[1, 2]`, **K4** Summe von db.

Syntax (nicht die Lösung):
```python
paar = (np.zeros(2), 5); a, z = paar      # Tupel packen und auspacken
np.eye(2), M.T                            # Einheitsmatrix 2×2, M transponiert
```

> [!todo] ▶ Tu das: Bauen, Teil 1 (3 Min)
> Schreib `linear_vor`. Teste in `l19_linear.py` mit `X = [[1, 2, 0], [0, 1, -1]]`, `W = [[0.5, -0.5], [1, 0], [0, 2]]`, `b = [0.1, -0.1]` als Kommazahl-Arrays. Drucke K1 und prüf ihn sofort im Prüfstand.

> [!todo] ▶ Tu das: Bauen, Teil 2 (5 Min)
> Schreib `linear_rueck` und teste mit `dout = np.eye(2)`. Drucke K2 bis K4.

**K5, der Beweis:** Nimm Zufallszahlen: `rng = np.random.default_rng(0)`, dann x (4 × 3), W (3 × 2), b (2) und R (4 × 2) mit `rng.normal(size=…)`. Die Testfunktion f(W) = Summe von `out * R` hat genau dout = R. Vergleiche dein dW mit `num_gradient` per `rel_fehler`.

> [!todo] ▶ Tu das: Beweisen (5 Min)
> Rechne K5. Unter 1e-7? Dann ist deine Schicht nachweislich richtig.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Schreib dir neben jede Zeile die Formen. Passen die inneren Zahlen beim `@` nicht, ist die Reihenfolge falsch oder ein `.T` fehlt.

> [!example]- Stufe 2 · Ansatz
> `db = dout.sum(axis=0)`. Für K5 gibst du `num_gradient` eine Funktion, die `np.sum(linear_vor(x, W_test, b)[0] * R)` ausrechnet, und vergleichst mit dem dW aus `linear_rueck(R, cache)`.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion linear_vor(x, W, b): gib (x @ W + b, (x, W)) zurück
> funktion linear_rueck(dout, cache): x, W = cache;  gib (dout @ W.T, x.T @ dout, summe von dout über achse 0) zurück
> K5: out, cache = linear_vor(x, W, b);  dW = linear_rueck(R, cache)[1]
>     num = num_gradient(funktion w: summe(linear_vor(x, w, b)[0] * R), W);  K5 = rel_fehler(dW, num)
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L19 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | `out[0, 0]` | 2.6 | ± 0.000001 |
| K2 | `dW[1, 1]` | 1 | ± 0.000001 |
| K3 | `dx[1, 2]` | 2 | ± 0.000001 |
| K4 | Summe von db | 2 | ± 0.000001 |
| K5 | Gradientencheck für dW | ≤ 1e-7 | Grenze |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Ab jetzt testest du jede neue Schicht so: vorwärts, rückwärts, Gradientencheck.

> [!bug]- Pannenhilfe
> - **`matmul: Input operand 1 has a mismatch in its core dimension`:** Reihenfolge oder `.T` falsch. Formen danebenschreiben.
> - **db hat die Form (2, 2):** Du hast vergessen zu summieren.
> - **`operands could not be broadcast together with shapes (2,3) (3,2)`:** Dein dW ist transponiert, etwa `dout.T @ x` statt `x.T @ dout`.
> - **K5 ist etwa 1:** Deine Testfunktion nutzt das alte W statt des Arguments, oder dW ist falsch.

> [!nebenquest]- Nebenquest: Herleitung selbst nachrechnen
> Rechne dW für das Beispiel mit n = 2 (Kasten „Warum“) Eintrag für Eintrag mit der Kettenregel aus und vergleiche mit `x.T @ dout` in Python.

## Hier geht es weiter
Eine Schicht kann lernen. In [[L20 ReLU und Netz]] stapelst du zwei davon mit einem Knick dazwischen: dein erstes echtes Netz.
