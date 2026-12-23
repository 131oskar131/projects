---
kurs: KI von Null
id: L33
titel: Multi-Head rückwärts
modul: 8
modulname: Transformer
art: lektion
aufgabe: bauen
minuten: 22
kurzversion: K1
mathe: nein
weiter: L34
---

# L33 Multi-Head rückwärts

> [!info] Mission
> Der Gradient soll durch alle Köpfe zurückfließen. Du machst `linear_rueck` fit für 3D und baust dann `mha_rueck` nur aus Teilen, die du schon hast.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur das Werkbank-Upgrade bauen und K1 prüfen. `mha_rueck` kommt beim nächsten Mal.

## Wozu?
Wq, Wk, Wv und Wo lernen nur mit Gradienten. Rückwärts gehst du jeden Vorwärts-Schritt in umgekehrter Reihenfolge. Der Trick: Teilen und Vereinen sortieren nur um, sie rechnen nichts. Darum ist Vereinen das Rückwärts von Teilen und Teilen das Rückwärts von Vereinen.

## Bild
```bild
 vorwärts:   x ──┬── Wq ──▶ q ── teilen ──┐
                 ├── Wk ──▶ k ── teilen ──┼──▶ attention ──▶ vereinen ──▶ Wo, bo ──▶ y
                 └── Wv ──▶ v ── teilen ──┘
 rückwärts:  dx = Summe der drei Wege ◀── vereinen ◀── attention_rueck ◀── teilen ◀── dy
```

> [!warum]- Warum die Summe?
> f hängt über drei Wege von x ab: f(q(x), k(x), v(x)). Die Kettenregel mit mehreren Wegen aus L19 sagt: Jeder Weg liefert seinen Beitrag, und die Beiträge addieren sich.
> ```formel
> df/dx = ∂f/∂q · dq/dx  +  ∂f/∂k · dk/dx  +  ∂f/∂v · dv/dx
> ```
> Kennst du schon als Produktregel: f(x) = x · x = g(x) · h(x) mit g = h = x. Weg über g gibt h, Weg über h gibt g, zusammen f'(x) = h + g = 2x.

> [!todo] ▶ Tu das: Kopfrechnen (1 Min)
> f(x) = x · x · x hängt über drei Wege von x ab. Was liefert jeder Weg, was die Summe?

> [!success]- Sofort-Kontrolle
> Jeder Weg liefert das Produkt der beiden anderen Faktoren: x · x = x². Zusammen 3x², genau die Ableitung von x³.

## Werkbank-Upgrade
Ab jetzt sind Daten 3D. Vorwärts klappt `x @ W` schon, `linear_vor` bleibt also, wie es ist, und legt x unverändert in den Cache: `cache = (x, W)` wie im [[KI Bauplan]]. Rückwärts nicht: `x.T` dreht alle Achsen, und `sum(axis=0)` summiert nur über B. Mach darum in `linear_rueck` x und dout flach, mit `reshape(-1, Länge der letzten Achse)`, rechne wie bisher und bring dx am Ende zurück in `x.shape`.

> [!todo] ▶ Tu das: Upgrade (3 Min)
> `out, c = linear_vor(np.ones((2, 3, 4)), np.ones((4, 5)), np.zeros(5))`, dann `dx, dW, db = linear_rueck(np.ones((2, 3, 5)), c)`. Drucke **K1** `db[0]` und prüf ihn sofort im Prüfstand. Lass danach `l20` noch einmal laufen: Die alten Werte müssen bleiben.

> [!vorhersage] Vorhersage (1 Min)
> x geht in drei Wege: q, k und v. Wie kommen die drei Beiträge zu dx zusammen: Mittelwert, Summe oder Maximum? Und wenn dy lauter Einsen der Form (1, 3, 4) ist: Wie groß ist der Gradient von bo an Stelle 0?

## Aufgabe
Schreib in `ki.py` die Funktion `mha_rueck(dy, cache, g, pre)`. Sie bekommt den Cache aus `mha_vor`. Die Gradienten schreibt sie in das dict g unter `pre + "Wq"`, `pre + "Wk"`, `pre + "Wv"`, `pre + "Wo"` und `pre + "bo"`. Zurück gibt sie dx.

Syntax (nicht die Lösung):
```python
g = {}                     # leeres dict, mha_rueck füllt es
g["x"] = dx                # weiterer Eintrag per Name
t = dict(p, x=x)           # Kopie von p plus Eintrag "x"
```

> [!todo] ▶ Tu das: Bauen (6 Min)
> Schreib `mha_rueck`. In `l33_mha_rueck.py`: x, p und cache wie bei K4 in L32, dann `g = {}` und `dx = mha_rueck(np.ones((1, 3, 4)), cache, g, "")`. Drucke **K2** `g["bo"][0]`, **K3** `dx[0, 2, 1]` und **K4** `g["Wq"][1, 2]`.

**K5, der Beweis:** `R = np.random.default_rng(5).normal(size=(1, 3, 4))`. Rechne `dx = mha_rueck(R, cache, g, "")` und setz `g["x"] = dx`. Dann prüft `grad_check` alle sechs Arrays auf einmal. Das Prüfgerüst darfst du so übernehmen:
```python
t = dict(p, x=x)                                        # alle Arrays plus x
f = lambda: (mha_vor(t["x"], t, "", 2)[0] * R).sum()    # eine Zahl, die von allen abhängt
print("K5", grad_check(f, t, g))
```

> [!todo] ▶ Tu das: Beweisen (3 Min)
> K5 messen. Unter 1e-6? Dann lernen alle Köpfe richtig.

> [!interaktiv] schalter
> Lohnen sich mehrere Köpfe? Hier rechnet das Demo-GPT einmal mit allen Köpfen und einmal nur mit Kopf 1. Auf der Website: http://127.0.0.1:1337/#/l/L33

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Upgrade: `linear_vor` bleibt. In `linear_rueck` x und dout flach machen, rechnen, dx zurück in `x.shape`. `mha_rueck`: Geh den Cache rückwärts durch: erst Wo, dann die Köpfe, dann Wq, Wk und Wv. Bei den Formen hilft: Was 4D ist, muss vereint werden, bevor es in `linear_rueck` geht.

> [!example]- Stufe 2 · Ansatz
> Upgrade: Flach heißt `x.reshape(-1, x.shape[-1])` und `dout.reshape(-1, dout.shape[-1])`. Danach rechnest du wie in L19 und gibst `dx.reshape(x.shape)` zurück. `mha_rueck`: `linear_rueck(dy, co)` gibt do, dWo und dbo. do wird geteilt und geht in `attention_rueck`. Die drei Ergebnisse vereinst du und gibst sie je in `linear_rueck` mit cq, ck und cv. Die drei dx addierst du.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion mha_rueck(dy, cache, g, pre):
>     cq, ck, cv, ca, co, h = cache
>     do, g[pre+"Wo"], g[pre+"bo"] = linear_rueck(dy, co)
>     dq, dk, dv = attention_rueck(teile_koepfe(do, h), ca);   alle drei vereinen
>     dx1, g[pre+"Wq"], _ = linear_rueck(dq, cq);   genauso dx2 mit k und dx3 mit v
>     gib dx1 + dx2 + dx3 zurück
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L33 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | `db[0]` aus dem 3D-Test | 6.0 | ± 0.000001 |
| K2 | Gradient von bo, Stelle 0 | 3.0 | ± 0.000001 |
| K3 | `dx[0, 2, 1]` | 0.456554 | ± 0.000001 |
| K4 | `g["Wq"][1, 2]` | -0.043124 | ± 0.000001 |
| K5 | Gradientencheck, alle sechs Arrays | ≤ 1e-6 | Grenze |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. K1 ist 6, weil 2 · 3 = 6 Zeichen ihren Gradienten 1 zu db geben. K2 ist 3, weil bo bei allen drei Zeichen addiert wird: Jedes Zeichen gibt seinen Gradienten dazu.

> [!bug]- Pannenhilfe
> - **K1 ist ein ganzes Array `[2. 2. 2. 2. 2.]`:** `linear_rueck` summiert db nur über die erste Achse. Erst flach machen.
> - **K5 ist etwa 1:** Du gibst nur einen der drei dx-Beiträge zurück. Es ist die Summe aller drei.
> - **`too many values to unpack (expected 3)`:** Du hast `teile_koepfe` auf ein 4D-Array angewandt. Die Gradienten der Köpfe sind 4D und werden vereint.
> - **K2 ist ein Array statt 3.0:** Dein `linear_rueck` ist noch nicht 3D-fähig. Mach zuerst das Upgrade (K1).
> - **K3 weicht ab, K5 stimmt:** dy muss `np.ones((1, 3, 4))` sein und der Cache aus dem K4-Lauf von L32 stammen.

> [!nebenquest]- Nebenquest: Der nutzlose Key-Bias
> Nimm q, k, v und R aus K4 von L31. Gib k einen Bias b (3 Zahlen) und miss mit `num_gradient` dessen Gradienten. Er ist genau 0: q · (k + b) addiert zu jeder Zeile von S dieselbe Zahl, und softmax bleibt gleich. Beim Key ist ein Bias also nutzlos. Bei Q und V lassen wir ihn der Einfachheit halber weg.

## Hier geht es weiter
Multi-Head kann lernen. Doch die Attention hat einen blinden Fleck: Sie weiß nicht, wo ein Zeichen steht. Das reparierst du in [[L34 Position]].
