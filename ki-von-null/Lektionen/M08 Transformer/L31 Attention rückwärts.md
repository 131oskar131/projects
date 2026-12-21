---
kurs: KI von Null
id: L31
titel: Attention rückwärts
modul: 8
modulname: Transformer
art: lektion
aufgabe: bauen
minuten: 20
kurzversion: K1, K2
mathe: ja
weiter: L32
---

# L31 Attention rückwärts

> [!info] Mission
> Die Attention soll lernen können. Du leitest sie rückwärts ab und beweist mit dem Gradientencheck, dass jede Ableitung stimmt.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur dV ausrechnen (eine Zeile) und K1 prüfen. K2 per Vorhersage.

## Wozu?
Gleich bekommen Query, Key und Value eigene lernbare Matrizen. Die lernen nur, wenn der Gradient durch die Attention zurückfließt. Rückwärts sind es vier Zeilen. Drei davon kennst du schon von der linearen Schicht aus L19. Neu ist nur Softmax rückwärts.

> [!vorhersage] Vorhersage (2 Min)
> Zeichen 0 schaut nur auf sich selbst: A[0] = [1, 0, 0], egal wie seine Query aussieht. Wie groß ist dann dQ[0]? Tipp: Was ändert ein kleines Wackeln an der Query von Zeichen 0?

## Formel
```formel
vorwärts:   S = Q·Kᵀ·s        A = softmax(S)        out = A·V
rückwärts:  dV = Aᵀ·dout      dA = dout·Vᵀ
            dS = A ⊙ (dA − Zeilensumme(dA ⊙ A)) · s           ⊙ = Eintrag mal Eintrag
            dQ = dS·K         dK = dSᵀ·Q
```
Rechenbeispiel mit A aus L30 und dout = lauter Einsen: dV[0, 0] ist die Summe der Spalte 0 von A.
```formel
dV[0, 0] = 1 + 0.3302 + 0.2483 ≈ 1.5785
```

> [!todo] ▶ Tu das: Kopfrechnen (1 Min)
> Rechne dV[1, 0] genauso. Welche Spalte von A brauchst du?

## Bild
```bild
 vorwärts:    q, k ──▶ S ──softmax──▶ A ──mal V──▶ out
 rückwärts:  dq, dk ◀── dS ◀────────── dA ◀──────── dout
                                       └──▶ dV = Aᵀ · dout
 Maske: wo A = 0 ist, wird auch dS = 0. Rückwärts braucht sie keine eigene Zeile.
```

## Aufgabe
Schreib in `ki.py` die Funktion `attention_rueck(dout, cache)`. Sie bekommt den Cache aus `attention_vor` und gibt `(dq, dk, dv)` zurück. Auch sie muss Stapel können.

Syntax (nicht die Lösung):
```python
(dA * A).sum(axis=-1, keepdims=True)   # Zeilensumme, Form bleibt (…, T, 1)
np.swapaxes(A, -1, -2) @ dout          # Aᵀ für Stapel, nie A.T bei 3D!
t = {"q": q, "k": k, "v": v}           # grad_check prüft jedes Array im dict
```

> [!todo] ▶ Tu das: Bauen (8 Min)
> Schreib `attention_rueck`. In `l31_rueck.py`: X und `cache` wie in L30, dann `dq, dk, dv = attention_rueck(np.ones((3, 2)), cache)`. Drucke **K1** `dv[0, 0]`, **K2** `dq[0, 0]` und **K3** `dq[2, 0]`.

**K4, der Beweis:** `rng = np.random.default_rng(0)`, dann in dieser Reihenfolge q, k, v und R mit `rng.normal(size=(2, 4, 3))`. Steck q, k, v in das dict `t`. Die Testfunktion ist f = Summe von `out * R`. Prüf mit deinem `grad_check` aus L21.

> [!todo] ▶ Tu das: Beweisen (4 Min)
> K4 messen. Unter 1e-6 heißt: Deine Attention ist lernfähig.

## Hinweise
> [!tip]- Stufe 1 · Tipp
> Geh die Vorwärts-Zeilen von unten nach oben. Aus `out = A @ v` folgen dv und dA genau wie bei `linear_rueck`. Aus `S = q @ kᵀ` folgen dq und dk ebenso.

> [!example]- Stufe 2 · Ansatz
> Nach dv und dA kommt Softmax rückwärts mit der Formel, danach mal s. Für K4: `f = lambda: np.sum(attention_vor(t["q"], t["k"], t["v"])[0] * R)` und `g = {"q": dq, "k": dk, "v": dv}` aus `attention_rueck(R, cache)`.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion attention_rueck(dout, cache):
>     q, k, v, A, s = cache                     (ᵀ heißt: letzte zwei achsen tauschen)
>     dv = Aᵀ @ dout;   dA = dout @ vᵀ
>     dS = A * (dA − zeilensumme(dA * A)) * s
>     gib dS @ k, dSᵀ @ q, dv zurück
> ```

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | `dv[0, 0]` | 1.578494 | ± 0.000001 |
| K2 | `dq[0, 0]` | 0.0 | ± 0.000001 |
| K3 | `dq[2, 0]` | 0.088384 | ± 0.000001 |
| K4 | Gradientencheck q, k, v | ≤ 1e-6 | Grenze |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. K2 ist genau 0: Zeichen 0 hat nur eine Wahl, darum kann seine Query nichts ändern.

> [!bug]- Pannenhilfe
> - **K3 ist 0.124994:** Das `* s` fehlt im Rückweg.
> - **K4 ist etwa 1:** dK ohne Transponieren. Es heißt dSᵀ·Q, nicht dS·Q.
> - **`matmul: Input operand 1 has a mismatch in its core dimension`:** Du hast `.T` bei einem 3D-Array benutzt. `.T` dreht alle Achsen um. Nimm `np.swapaxes(…, -1, -2)`.
> - **K4 klappt nicht, K1 bis K3 aber schon:** Prüf, ob `f` wirklich `t["q"]`, `t["k"]` und `t["v"]` benutzt und nicht alte Variablen.

> [!nebenquest]- Nebenquest: Softmax von Hand ableiten
> Zeig für a = softmax(s): ∂aⱼ/∂sᵢ = aⱼ(δᵢⱼ − aᵢ). Daraus folgt die dS-Formel oben in zwei Zeilen. Mathe-LK reicht dafür völlig.

## Hier geht es weiter
Ein Kopf kann vorwärts und rückwärts. In [[L32 Multi-Head]] schauen mehrere Köpfe gleichzeitig, jeder auf etwas anderes.
