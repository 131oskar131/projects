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

> [!vorhersage] Vorhersage (1 Min)
> Zeichen 0 schaut nur auf sich selbst: A[0] = [1, 0, 0], egal wie seine Query aussieht. Wie groß ist dann dQ[0]? Tipp: Was ändert ein kleines Wackeln an der Query von Zeichen 0?

## Formel
```formel
vorwärts:   S = s·Q·Kᵀ        A = softmax(S)        out = A·V            s = 1/√d
rückwärts:  dV = Aᵀ·dout      dA = dout·Vᵀ
            dS = A ⊙ (dA − Zeilensumme(dA ⊙ A))           ⊙ = Eintrag mal Eintrag
            dQ = s·dS·K       dK = s·dSᵀ·Q
```

> [!warum]- Woher kommt die dS-Zeile?
> Nimm eine Zeile a = softmax(u), also aⱼ = e^(uⱼ) / Σₖ e^(uₖ). Mit der Quotientenregel:
> ```formel
> ∂aⱼ/∂uᵢ = aⱼ · (δᵢⱼ − aᵢ)        δᵢⱼ = 1 für i = j, sonst 0
> ```
> Mit Σ = Σₖ e^(uₖ): Für i = j ist das (e^(uᵢ) · Σ − e^(uᵢ) · e^(uᵢ)) / Σ² = aᵢ − aᵢ², für i ≠ j ist es (0 · Σ − e^(uⱼ) · e^(uᵢ)) / Σ² = −aⱼ · aᵢ. Jetzt die Kettenregel mit mehreren Wegen aus L19, über alle j:
> ```formel
> duᵢ = Σⱼ daⱼ · aⱼ · (δᵢⱼ − aᵢ) = aᵢ · daᵢ − aᵢ · Σⱼ daⱼ · aⱼ = aᵢ · (daᵢ − Σⱼ daⱼ · aⱼ)
> ```
> Für jede Zeile von S gleichzeitig ist das genau dS = A ⊙ (dA − Zeilensumme(dA ⊙ A)). Der Faktor s kommt erst danach: S = s · (Q·Kᵀ), also bekommen dQ und dK ein s.

> [!warum]- Woher kommt dK = s·dSᵀ·Q?
> Zwei Regeln fürs Transponieren: (A·B)ᵀ = Bᵀ·Aᵀ und (Aᵀ)ᵀ = A. In S = s·Q·Kᵀ spielt Kᵀ die Rolle von W aus L19. Also ist d(Kᵀ) = s·Qᵀ·dS, und dK = (s·Qᵀ·dS)ᵀ = s·dSᵀ·(Qᵀ)ᵀ = s·dSᵀ·Q.

Rechenbeispiel mit A aus L30 und dout = lauter Einsen: dV[0, 0] ist die Summe der Spalte 0 von A.
```formel
dV[0, 0] = 1 + 0.33024 + 0.24826 ≈ 1.5785
```

> [!todo] ▶ Tu das: Kopfrechnen (1 Min)
> Rechne dV[1, 0] genauso. Welche Spalte von A brauchst du?

> [!success]- Sofort-Kontrolle
> Spalte 1 von A: 0 + 0.66976 + 0.24826 ≈ 0.9180. Das ist dV[1, 0].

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

> [!todo] ▶ Tu das: Bauen, Teil 1 (3 Min)
> Fang `attention_rueck` mit dv an, das ist eine Zeile. In `l31_rueck.py`: X und `cache` wie in L30, dann `dq, dk, dv = attention_rueck(np.ones((3, 2)), cache)`. Drucke **K1** `dv[0, 0]` und prüf ihn sofort im Prüfstand.

> [!todo] ▶ Tu das: Bauen, Teil 2 (6 Min)
> Jetzt dq und dk. Drucke **K2** `dq[0, 0]` und **K3** `dq[2, 0]`. Stimmt deine Vorhersage?

**K4, der Beweis:** Die Testfunktion ist f = Summe von `out * R`. Prüf mit deinem `grad_check` aus L21.

> [!todo] ▶ Tu das: Beweisen (4 Min)
> Daten in `l31_rueck.py`, genau in dieser Reihenfolge:
> 1. `rng = np.random.default_rng(0)`
> 2. q, k, v und R, jedes mit `rng.normal(size=(2, 4, 3))`
> 3. q, k, v in das dict `t` stecken
>
> K4 messen. Unter 1e-6 heißt: Deine Attention ist lernfähig.

> [!interaktiv] attention
> Diese Gewichte hat derselbe Rückweg eingestellt, den du gerade gebaut hast, nur tausendfach wiederholt. Auf der Website siehst du hier, wohin jedes Zeichen im trainierten Mini-GPT schaut: http://127.0.0.1:1337/#/l/L31

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Geh die Vorwärts-Zeilen von unten nach oben. Aus `out = A @ v` folgen dv und dA genau wie bei `linear_rueck`. Aus `S = q @ kᵀ` folgen dq und dk ebenso.

> [!example]- Stufe 2 · Ansatz
> Nach dv und dA kommt Softmax rückwärts mit der Formel. Das s kommt erst in dq und dk dazu. Für K4: `f = lambda: np.sum(attention_vor(t["q"], t["k"], t["v"])[0] * R)` und `g = {"q": dq, "k": dk, "v": dv}` aus `attention_rueck(R, cache)`.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion attention_rueck(dout, cache):
>     q, k, v, A, s = cache                     (ᵀ heißt: letzte zwei achsen tauschen)
>     dv = Aᵀ @ dout;   dA = dout @ vᵀ
>     dS = A * (dA − zeilensumme(dA * A))
>     gib s * dS @ k,  s * dSᵀ @ q,  dv zurück
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L31 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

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
> - **K4 ist etwa 1:** dK ohne Transponieren. Es heißt s·dSᵀ·Q, nicht s·dS·Q.
> - **`matmul: Input operand 1 has a mismatch in its core dimension`:** Du hast `.T` bei einem 3D-Array benutzt. `.T` dreht alle Achsen um. Nimm `np.swapaxes(…, -1, -2)`.
> - **K4 klappt nicht, K1 bis K3 aber schon:** Prüf, ob `f` wirklich `t["q"]`, `t["k"]` und `t["v"]` benutzt und nicht alte Variablen.

> [!nebenquest]- Nebenquest: Die Zeilen von dS summieren sich zu 0
> Zeig mit der Formel aus dem Warum-Kasten: Σᵢ duᵢ = 0. Tipp: Σᵢ aᵢ = 1. Prüf es dann mit `dS.sum(axis=-1)`. Bedeutung: Addierst du zu einer ganzen Zeile von S dieselbe Zahl, ändert sich nichts. Das brauchst du in L33 noch einmal.

## Hier geht es weiter
Ein Kopf kann vorwärts und rückwärts. In [[L32 Multi-Head]] schauen mehrere Köpfe gleichzeitig, jeder auf etwas anderes.
