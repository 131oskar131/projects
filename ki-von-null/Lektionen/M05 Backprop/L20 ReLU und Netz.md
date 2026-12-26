---
kurs: KI von Null
id: L20
titel: ReLU und Netz
modul: 5
modulname: Backprop
art: lektion
aufgabe: vorhersagen
minuten: 25
kurzversion: K1, K5
mathe: ja
weiter: L21
---

# L20 ReLU und Netz

> [!info] Mission
> Zwei Schichten, dazwischen ein Knick: dein erstes echtes neuronales Netz. Du rechnest es vorwärts, dann komplett rückwärts.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur vorwärts bis zum Verlust: K1 und K5.

## Wozu?
Zwei lineare Schichten hintereinander sind wieder nur eine: Matrix mal Matrix ist eine Matrix. Erst der Knick ReLU dazwischen macht das Netz mächtig. Backpropagation ist dann Kettenregel, Schicht für Schicht rückwärts.

## Formel
```formel
ReLU(x) = max(0, x)            rückwärts: dx = dout ⊙ [x > 0]
⊙ heißt Eintrag mal Eintrag.    [x > 0] ist 1, wo x > 0 ist, sonst 0.
h = ReLU(x·W1 + b1)      logits = h·W2 + b2      L = kreuzentropie(logits, y)
```
Rechenbeispiel:
```formel
ReLU([−1, 0.5, 2]) = [0, 0.5, 2]        mit dout = [3, 3, 3]:  dx = [0, 3, 3]
```

> [!todo] ▶ Tu das: Kopfrechnen (1 Min)
> ReLU von (−2, 3)? Und dx, wenn dout = (5, 5) ist?

> [!success]- Sofort-Kontrolle
> ReLU(−2, 3) = (0, 3). dx = (0, 5): Wo ReLU 0 gemacht hat, kommt kein Gradient durch, sonst geht dout unverändert weiter.

## Bild
```bild
 vorwärts:   x ─▶ Linear 1 ─▶ ReLU ─▶ Linear 2 ─▶ kreuzentropie ─▶ L
 rückwärts:  dW1, db1 ◀─ linear_rueck ◀─ relu_rueck ◀─ linear_rueck ◀─ dlogits
                                                       └─▶ dW2, db2
```

## Aufgabe
Die Daten für `l20_netz.py`:
```python
X = np.array([[1.0, -1.0], [2.0, 0.0]]); y = np.array([1, 0])
P = {"W1": np.array([[0.1, -0.2, 0.3], [0.4, 0.5, -0.6]]), "b1": np.array([0.0, 0.1, 0.0]),
     "W2": np.array([[0.2, -0.1], [-0.3, 0.4], [0.5, 0.0]]), "b2": np.array([0.0, 0.0])}
```

> [!vorhersage] Vorhersage (3 Min)
> Rechne für Beispiel 0, also x = (1, −1), die drei Werte von x·W1 + b1 im Kopf. Wie viele davon setzt ReLU auf 0? Das ist K5. Trag ihn gleich in den Prüfstand ein.

Schreib in deine `ki.py`:
- `relu_vor(x)`: gibt `(out, cache)` zurück, `relu_rueck(dout, cache)`: gibt dx zurück.
- `mlp_verlust(p, X, y)`: rechnet das Netz aus dem Bild vorwärts und rückwärts. Gibt den Verlust und ein Dictionary mit den Gradienten `"W1"`, `"b1"`, `"W2"`, `"b2"` zurück.

Kontrollen: **K1** Verlust, **K2** `dW1[0, 0]`, **K3** `dW2[2, 0]`, **K4** `db1[1]`, **K5** Nullen in h für Beispiel 0.

> [!todo] ▶ Tu das: Vorwärts (5 Min)
> Schreib `relu_vor` und in `mlp_verlust` erst den Weg vorwärts bis zum Verlust. Gib vorerst `L, {}` zurück. Drucke K1 und prüf ihn sofort, dann K5.

> [!todo] ▶ Tu das: Rückwärts (7 Min)
> Schreib `relu_rueck` und ergänze den Rückweg in `mlp_verlust`. Drucke K2 bis K4.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Merk dir beim Vorwärtsgehen jeden `cache`. Rückwärts brauchst du sie in umgekehrter Reihenfolge.

> [!example]- Stufe 2 · Ansatz
> Rückwärts: `kreuzentropie` liefert dlogits. Dann `linear_rueck` von Schicht 2, dann `relu_rueck`, dann `linear_rueck` von Schicht 1. Ein leeres Dictionary `g = {}` füllst du unterwegs.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion mlp_verlust(p, X, y):
>     a, c1 = linear_vor(X, p["W1"], p["b1"]);  h, cr = relu_vor(a);  o, c2 = linear_vor(h, p["W2"], p["b2"])
>     L, d = kreuzentropie(o, y)
>     dh, g["W2"], g["b2"] = linear_rueck(d, c2);  da = relu_rueck(dh, cr);  _, g["W1"], g["b1"] = linear_rueck(da, c1)
>     gib L, g zurück
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L20 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Verlust | 0.736255 | ± 0.000001 |
| K2 | `dW1[0, 0]` | -0.123288 | ± 0.000001 |
| K3 | `dW2[2, 0]` | 0.1515 | ± 0.000001 |
| K4 | `db1[1]` | 0.0 | ± 0.000001 |
| K5 | Nullen in h bei Beispiel 0 | 2 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. K4 = 0: Neuron 1 ist bei beiden Beispielen aus. Kein Signal kommt durch, es lernt gerade nichts.

> [!bug]- Pannenhilfe
> - **K4 ist -0.069888:** `relu_rueck` fehlt in deiner Rückwärtsrechnung.
> - **K1 und K3 falsch:** Schicht 2 muss h bekommen, also die Werte nach ReLU, nicht a.
> - **`KeyError: 'W1'`:** Die Namen im Dictionary müssen genau `"W1"`, `"b1"`, `"W2"`, `"b2"` heißen.

> [!nebenquest]- Nebenquest: Tote Neuronen
> Drucke h für beide Beispiele. Ein Neuron, das bei allen Daten 0 ist, bekommt nie Gradienten und bleibt für immer tot. Wie könnte man das verhindern?

## Hier geht es weiter
Dein Netz rechnet rückwärts. Aber stimmt jede Ableitung? In [[L21 Gradientencheck]] baust du den Lügendetektor dafür.
