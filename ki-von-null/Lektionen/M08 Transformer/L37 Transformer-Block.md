---
kurs: KI von Null
id: L37
titel: Transformer-Block
modul: 8
modulname: Transformer
art: lektion
aufgabe: bauen
minuten: 25
kurzversion: K1
mathe: ja
weiter: B8
---

# L37 Transformer-Block

> [!info] Mission
> Alle Teile werden ein Block: LayerNorm, Multi-Head, Plus, LayerNorm, kleines Netz, Plus. Genau diesen Block stapelt dein GPT.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur `block_init` bauen und K1 prüfen.

## Wozu?
Im ersten Teil schaut jedes Zeichen auf frühere Zeichen und sammelt Information. Im zweiten Teil verarbeitet ein kleines MLP sie, für jedes Zeichen einzeln. LayerNorm steht jeweils davor und hält die Zahlen stabil, die Pluszeichen lassen den Gradienten durch. Fast genauso ist GPT-2 gebaut, dort mit GELU statt relu. Große Modelle stapeln nur mehr und breitere Blöcke.

## Formel
```formel
a = x + MHA(LN₁(x))                              Teil 1: schauen
y = a + W₂ · relu(W₁ · LN₂(a) + b₁) + b₂         Teil 2: verarbeiten, MLP mit 4d Neuronen
Parameter pro Block: 12d² + 10d
```
Rechenbeispiel für d = 8: 12 · 64 + 10 · 8 = 768 + 80 = 848 Parameter.

> [!vorhersage] Vorhersage (2 Min)
> Woher kommen 12d² und 10d? Zähl die Matrizen und Vektoren im Bild. Wie viele Parameter hat ein Block mit d = 64?

## Bild
```bild
 x ──┬──▶ LN₁ ──▶ MHA (Wq Wk Wv: d×d, Wo: d×d, bo) ──▶(+)──┬──▶ LN₂ ──▶ W₁ (d×4d), b₁ ──▶ relu ──▶ W₂ (4d×d), b₂ ──▶(+)──▶ y
     └─────────────────────────────────────────────────┘    └──────────────────────────────────────────────────┘
 LN₁ und LN₂ haben je γ und β mit d Zahlen
```

## Aufgabe
Schreib in `ki.py`:
- `block_init(rng, d, pre, std=0.02)`: Alle Namen bekommen pre davor. γ sind Einsen, β und alle Bias-Vektoren Nullen. Zufall nur für die sechs Matrizen, genau in dieser Reihenfolge: Wq, Wk, Wv, Wo, W1, W2, je `rng.normal(0, std, form)`.
- `block_vor(x, p, pre, h)` mit Rückgabe `(y, cache)`.
- `block_rueck(dy, cache, g, pre)`: Gradienten in g, Rückgabe dx.

Namen: `ln1_g`, `ln1_b`, `Wq`, `Wk`, `Wv`, `Wo`, `bo`, `ln2_g`, `ln2_b`, `W1`, `b1`, `W2`, `b2`.

> [!todo] ▶ Tu das: Bausatz (4 Min)
> Schreib `block_init`. **K1:** Anzahl aller Zahlen in `block_init(np.random.default_rng(0), 64, "b0_")`.

Syntax (nicht die Lösung):
```python
for n in ("a", "b"): q["x_" + n] = np.zeros(3)     # Namen mit Vorsilbe per Schleife
sum(v.size for v in q.values())                     # Anzahl aller Zahlen im dict
```

Test für vorwärts und rückwärts in `l37_block.py`: `rng = np.random.default_rng(0)`, `p = block_init(rng, 8, "b0_", 0.3)`, dann x und R mit `rng.normal(size=(2, 4, 8))`, h = 2.

> [!todo] ▶ Tu das: Vorwärts (6 Min)
> Schreib `block_vor`. **K2:** `y.sum()`, **K3:** `y.shape`.

> [!todo] ▶ Tu das: Rückwärts (8 Min)
> Schreib `block_rueck`. **K4:** Gradientencheck mit `t = dict(p, x=x)` und `g["x"] = dx`, wie in L33.

## Hinweise
> [!tip]- Stufe 1 · Tipp
> `block_vor` ist die Formel, Zeile für Zeile, mit deinen Funktionen. Merk dir jeden Cache. `block_rueck` geht die Zeilen rückwärts. Jedes Plus schickt den Gradienten auf beide Wege, also wird am Ende wieder addiert.

> [!example]- Stufe 2 · Ansatz
> Vorwärts: LN₁, `mha_vor`, plus x. Dann LN₂, `linear_vor` mit W1, `relu_vor`, `linear_vor` mit W2, plus. Rückwärts: den MLP-Zweig bis vor LN₂ zurück, zum eingehenden Gradienten addieren. Dann den MHA-Zweig bis vor LN₁ zurück, wieder addieren.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> block_vor:   a = LN1(x);  a = mha(a);  x = x + a;   m = LN2(x);  m = W1-linear(m);  m = relu(m);  m = W2-linear(m)
>              gib x + m und alle sechs caches zurück
> block_rueck: dm = W2 rückwärts(dy);  relu rückwärts;  W1 rückwärts;  LN2 rückwärts;   dx = dy + dm
>              da = mha_rueck(dx);  LN1 rückwärts(da);   gib dx + da zurück   (alle g[pre+name] unterwegs füllen)
> ```

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Parameter eines Blocks, d = 64 | 49792 | exakt |
| K2 | `y.sum()` | -18.26843 | ± 0.00001 |
| K3 | Form der Ausgabe | [2, 4, 8] | exakt |
| K4 | Gradientencheck, Block und x | ≤ 1e-5 | Grenze |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Die Form bleibt gleich: Darum kannst du beliebig viele Blöcke stapeln.

> [!bug]- Pannenhilfe
> - **K2 ist 0.0:** Du normierst nach dem Plus (Post-LN). Wir nehmen Pre-LN: LayerNorm vor MHA und vor dem MLP.
> - **K2 ist 0.664197:** Die beiden Pluszeichen fehlen.
> - **K2 ist −18.848033:** Das relu fehlt.
> - **K2 ist −14.090353:** LN₂ bekommt nur die Attention-Ausgabe statt der Summe x + a.
> - **K4 ist etwa 1:** Im Rückweg fehlt ein Plus, meistens das letzte `dx + da`.
> - **`KeyError: 'b0_Wq'`:** Das Präfix fehlt in `block_init` oder in `mha_vor`.

> [!nebenquest]- Nebenquest: GPT-3 nachzählen
> GPT-3 hat d = 12288 und 96 Blöcke. Rechne 96 · 12d². Vergleiche mit den offiziellen 175 Milliarden Parametern. Fast alles steckt in den Blöcken.

## Hier geht es weiter
Ein Block steht. Im Bosskampf [[B8 Transformer-Turm]] stapelst du zwei und jagst Fehler, die selbst der Gradientencheck nicht sieht.
