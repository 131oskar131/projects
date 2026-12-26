---
kurs: KI von Null
id: L37
titel: Transformer-Block
modul: 8
modulname: Transformer
art: lektion
aufgabe: bauen
minuten: 20
kurzversion: K1
mathe: ja
weiter: B8
---

# L37 Transformer-Block

> [!info] Mission
> Alle Teile werden ein Block: LayerNorm, Multi-Head, Plus, LayerNorm, kleines Netz, Plus. Diesen Block stapelt dein GPT. Heute vorwärts, rückwärts im Bosskampf.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur `block_init` bauen und K1 prüfen.

## Wozu?
Im ersten Teil schaut jedes Zeichen auf frühere Zeichen und sammelt Information. Im zweiten Teil verarbeitet ein kleines MLP sie, für jedes Zeichen einzeln. LayerNorm steht jeweils davor und hält die Zahlen stabil, die Pluszeichen lassen den Gradienten durch. Fast genauso ist GPT-2 gebaut, dort mit GELU statt relu.

## Formel
```formel
a = x + MHA(LN₁(x))                              Teil 1: schauen
y = a + relu(LN₂(a) · W₁ + b₁) · W₂ + b₂         Teil 2: verarbeiten, MLP mit 4d Neuronen
Parameter pro Block: 12d² + 10d
```
Rechenbeispiel für d = 8: 12 · 64 + 10 · 8 = 768 + 80 = 848 Parameter.

> [!todo] ▶ Tu das: Zählen (2 Min)
> Woher kommen 12d² und 10d? Zähl die Matrizen und Vektoren im Bild unten.

> [!success]- Sofort-Kontrolle
> Matrizen: Wq, Wk, Wv, Wo mit je d² sind 4d², dazu W₁ und W₂ mit je 4d². Zusammen 12d². Vektoren: bo (d), b₁ (4d), b₂ (d) und γ, β von LN₁ und LN₂ (4d). Zusammen 10d.

## Bild
```bild
          x ──┬──▶ LN₁ ──▶ MHA ──▶(+)──▶ a
              └────────────────────┘
          a ──┬──▶ LN₂ ──▶ W₁, b₁ ──▶ relu ──▶ W₂, b₂ ──▶(+)──▶ y
              └───────────────────────────────────────────┘
 MHA: Wq, Wk, Wv, Wo je d×d, dazu bo.   W₁: d×4d.   W₂: 4d×d.
 LN₁, LN₂: je γ und β mit d Zahlen
```

## Aufgabe
Schreib in `ki.py`:
- `block_init(rng, d, pre, std=0.02)`: Alle Namen bekommen pre davor. γ sind Einsen, β und alle Bias-Vektoren Nullen. Zufall nur für die sechs Matrizen, genau in dieser Reihenfolge: Wq, Wk, Wv, Wo, W1, W2, je `rng.normal(0, std, form)`.
- `block_vor(x, p, pre, h)` mit Rückgabe `(y, cache)`. Heb alle Caches auf, der Rückweg braucht sie.

Namen: `ln1_g`, `ln1_b`, `Wq`, `Wk`, `Wv`, `Wo`, `bo`, `ln2_g`, `ln2_b`, `W1`, `b1`, `W2`, `b2`.

> [!todo] ▶ Tu das: Bausatz (4 Min)
> Schreib `block_init`. **K1:** Anzahl aller Zahlen in `block_init(np.random.default_rng(0), 64, "b0_")`. Prüf ihn sofort im Prüfstand. Passt er zu 12d² + 10d?

Syntax (nicht die Lösung):
```python
for n in ("a", "b"): q["x_" + n] = np.zeros(3)     # Namen mit Vorsilbe per Schleife
sum(v.size for v in q.values())                     # Anzahl aller Zahlen im dict
```

> [!todo] ▶ Tu das: Vorwärts (6 Min)
> Schreib `block_vor`. Daten in `l37_block.py`, genau in dieser Reihenfolge:
> 1. `rng = np.random.default_rng(0)`
> 2. `p = block_init(rng, 8, "b0_", 0.3)`
> 3. x und R, jedes mit `rng.normal(size=(2, 4, 8))`, dazu h = 2
>
> Drucke **K2** `y.sum()` und **K3** `y.shape`. R brauchst du erst im Bosskampf.

> [!interaktiv] schalter
> Dein Block hat vier Bauteile. Schalte im fertigen Demo-GPT eines ab und sieh, wie Verlust und Text leiden. Auf der Website: http://127.0.0.1:1337/#/l/L37

## Hinweise

> [!tip]- Stufe 1 · Tipp
> `block_init`: erst die sechs Matrizen in der festen Reihenfolge ziehen, dann Einsen und Nullen ergänzen. `block_vor` ist die Formel, Zeile für Zeile, mit deinen Funktionen. Merk dir jeden Cache.

> [!example]- Stufe 2 · Ansatz
> Formen für `block_init`: Wq, Wk, Wv, Wo sind (d, d), W1 ist (d, 4d), W2 ist (4d, d). `block_vor`: LN₁, `mha_vor`, plus x. Dann LN₂, `linear_vor` mit W1, `relu_vor`, `linear_vor` mit W2, plus.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> block_init:  für name, form in (Wq, d×d), (Wk, d×d), (Wv, d×d), (Wo, d×d), (W1, d×4d), (W2, 4d×d):
>                  p[pre+name] = normal(0, std, form)
>              dann ln1_g, ln2_g = einsen(d);  bo, ln1_b, ln2_b, b2 = nullen(d);  b1 = nullen(4d)
> block_vor:   m = LN1(x);  m = mha(m);  a = x + m;   m = LN2(a);  m = W1-linear(m);  m = relu(m);  m = W2-linear(m)
>              gib a + m und alle sechs caches zurück
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L37 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Parameter eines Blocks, d = 64 | 49792 | exakt |
| K2 | `y.sum()` | -18.26843 | ± 0.00001 |
| K3 | Form der Ausgabe | [2, 4, 8] | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Die Form bleibt gleich: Darum kannst du beliebig viele Blöcke stapeln.

> [!bug]- Pannenhilfe
> - **K2 ist 0.0:** Du normierst nach dem Plus (Post-LN). Wir nehmen Pre-LN: LayerNorm vor MHA und vor dem MLP.
> - **K2 ist 0.664197:** Die beiden Pluszeichen fehlen.
> - **K2 ist −18.848033:** Das relu fehlt.
> - **K2 ist −14.090353:** LN₂ bekommt nur die Attention-Ausgabe statt der Summe a = x + MHA(LN₁(x)).
> - **`KeyError: 'b0_Wq'`:** Das Präfix fehlt in `block_init` oder in `mha_vor`.

> [!nebenquest]- Nebenquest: GPT-3 nachzählen
> GPT-3 hat d = 12288 und 96 Blöcke. Rechne 96 · 12d². Vergleiche mit den offiziellen 175 Milliarden Parametern. Fast alles steckt in den Blöcken.

## Hier geht es weiter
Ein Block rechnet vorwärts. Im Bosskampf [[B8 Transformer-Turm]] baust du seinen Rückweg, stapelst zwei Blöcke und jagst Fehler, die selbst der Gradientencheck nicht sieht.
