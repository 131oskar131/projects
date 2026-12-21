---
kurs: KI von Null
id: L33
titel: Multi-Head rückwärts
modul: 8
modulname: Transformer
art: lektion
aufgabe: bauen
minuten: 15
kurzversion: K1
mathe: nein
weiter: L34
---

# L33 Multi-Head rückwärts

> [!info] Mission
> Der Gradient soll durch alle Köpfe zurückfließen. Du baust `mha_rueck` nur aus Teilen, die du schon hast.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur den Wo-Teil rückwärts rechnen und K1 prüfen.

## Wozu?
Wq, Wk, Wv und Wo lernen nur mit Gradienten. Rückwärts gehst du jeden Vorwärts-Schritt in umgekehrter Reihenfolge. Der Trick: Teilen und Vereinen sortieren nur um, sie rechnen nichts. Darum ist Vereinen das Rückwärts von Teilen und Teilen das Rückwärts von Vereinen.

> [!vorhersage] Vorhersage (2 Min)
> x geht in drei Wege: q, k und v. Wie kommen die drei Beiträge zu dx zusammen: Mittelwert, Summe oder Maximum? Und wenn dy lauter Einsen der Form (1, 3, 4) ist: Wie groß ist der Gradient von bo an Stelle 0?

## Bild
```bild
 vorwärts:   x ──┬── Wq ──▶ q ── teilen ──┐
                 ├── Wk ──▶ k ── teilen ──┼──▶ attention ──▶ vereinen ──▶ Wo, bo ──▶ y
                 └── Wv ──▶ v ── teilen ──┘
 rückwärts:  dx = Summe der drei Wege ◀── vereinen ◀── attention_rueck ◀── teilen ◀── dy
```

## Aufgabe
Schreib in `ki.py` die Funktion `mha_rueck(dy, cache, g, pre)`. Sie bekommt den Cache aus `mha_vor`. Die Gradienten schreibt sie in das dict g unter `pre + "Wq"`, `pre + "Wk"`, `pre + "Wv"`, `pre + "Wo"` und `pre + "bo"`. Zurück gibt sie dx.

Syntax (nicht die Lösung):
```python
g = {}                     # leeres dict, mha_rueck füllt es
g["x"] = dx                # weiterer Eintrag per Name
t = dict(p, x=x)           # Kopie von p plus Eintrag "x"
```

> [!todo] ▶ Tu das: Bauen (6 Min)
> Schreib `mha_rueck`. In `l33_mha_rueck.py`: x, p und cache wie bei K5 in L32, dann `g = {}` und `dx = mha_rueck(np.ones((1, 3, 4)), cache, g, "")`. Drucke **K1** `g["bo"][0]`, **K2** `dx[0, 2, 1]` und **K3** `g["Wq"][1, 2]`.

**K4, der Beweis:** `R = np.random.default_rng(5).normal(size=(1, 3, 4))`. Rechne `mha_rueck(R, cache, g, "")` und setz `g["x"] = dx`. Mit `t = dict(p, x=x)` und f = Summe von `mha_vor(t["x"], t, "", 2)[0] * R` prüft `grad_check` alle sechs Arrays auf einmal.

> [!todo] ▶ Tu das: Beweisen (3 Min)
> K4 messen. Unter 1e-6? Dann lernen alle Köpfe richtig.

## Hinweise
> [!tip]- Stufe 1 · Tipp
> Geh den Cache rückwärts durch: erst Wo, dann die Köpfe, dann Wq, Wk und Wv. Bei den Formen hilft: Was 4D ist, muss vereint werden, bevor es in `linear_rueck` geht.

> [!example]- Stufe 2 · Ansatz
> `linear_rueck(dy, co)` gibt do, dWo und dbo. do wird geteilt und geht in `attention_rueck`. Die drei Ergebnisse vereinst du und gibst sie je in `linear_rueck` mit cq, ck und cv. Die drei dx addierst du.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion mha_rueck(dy, cache, g, pre):
>     cq, ck, cv, ca, co, h = cache
>     do, g[pre+"Wo"], g[pre+"bo"] = linear_rueck(dy, co)
>     dq, dk, dv = attention_rueck(teile_koepfe(do, h), ca);   alle drei vereinen
>     dx1, g[pre+"Wq"], _ = linear_rueck(dq, cq);   genauso dx2 mit k und dx3 mit v
>     gib dx1 + dx2 + dx3 zurück
> ```

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Gradient von bo, Stelle 0 | 3.0 | ± 0.000001 |
| K2 | `dx[0, 2, 1]` | 0.456554 | ± 0.000001 |
| K3 | `g["Wq"][1, 2]` | -0.043124 | ± 0.000001 |
| K4 | Gradientencheck, alle sechs Arrays | ≤ 1e-6 | Grenze |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. K1 ist 3, weil bo bei allen drei Zeichen addiert wird: Jedes Zeichen gibt seinen Gradienten dazu.

> [!bug]- Pannenhilfe
> - **K4 ist etwa 1:** Du gibst nur einen der drei dx-Beiträge zurück. Es ist die Summe aller drei.
> - **`too many values to unpack (expected 3)`:** Du hast `teile_koepfe` auf ein 4D-Array angewandt. Die Gradienten der Köpfe sind 4D und werden vereint.
> - **K1 ist ein Array statt 3.0:** Dein `linear_rueck` ist noch nicht 3D-fähig. Siehe K4 in L32.
> - **K2 weicht ab, K4 stimmt:** dy muss `np.ones((1, 3, 4))` sein und der Cache aus dem K5-Lauf von L32 stammen.

> [!nebenquest]- Nebenquest: Der nutzlose Key-Bias
> Nimm q, k, v und R aus K4 von L31. Gib k einen Bias b (3 Zahlen) und miss mit `num_gradient` dessen Gradienten. Er ist genau 0: q · (k + b) addiert zu jeder Zeile von S dieselbe Zahl, und softmax bleibt gleich. Beim Key ist ein Bias also nutzlos. Bei Q und V lassen wir ihn der Einfachheit halber weg.

## Hier geht es weiter
Multi-Head kann lernen. Doch die Attention hat einen blinden Fleck: Sie weiß nicht, wo ein Zeichen steht. Das reparierst du in [[L34 Position]].
