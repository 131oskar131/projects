---
kurs: KI von Null
id: L38
titel: Mini-GPT
modul: 9
modulname: Mini-GPT
art: lektion
aufgabe: bauen
minuten: 25
kurzversion: K1
mathe: ja
weiter: L39
---

# L38 Mini-GPT

> [!info] Mission
> Embedding vorn, Transformer-Turm in der Mitte, Ausgabe hinten: Du setzt dein eigenes GPT zusammen und lässt es zum ersten Mal raten.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur `gpt_init` bauen und K1 prüfen.

## Wozu?
Alle Teile hast du schon. Jetzt kommen sie in eine Reihe: Aus Zeichen-Nummern werden Vektoren, plus Positions-Vektoren aus L34. Der Turm aus B8 verarbeitet sie, eine letzte LayerNorm und eine lineare Schicht machen daraus für jede Stelle 72 Logits. Das Ziel ist immer das nächste Zeichen. GPT heißt „Generative Pretrained Transformer“, und deins hat gleich gut 113 000 Parameter.

> [!vorhersage] Vorhersage (1 Min)
> Ein Fenster hat 64 Zeichen. Wie viele Vorhersagen, also Beiträge zum Verlust, liefert es pro Durchlauf: 1 oder 64?

## Formel
```formel
x = E[idx] + P[0 … T−1]                  Zeichen plus Stelle
x = Block₁(x), …, Blockₙ(x)              der Turm aus B8
logits = LN_f(x) · W_out + b_out         für jede Stelle V Logits
Verlust = Kreuzentropie(logits, Ziel)    Ziel = derselbe Text, um ein Zeichen verschoben
Parameter = V·d + T·d + n·(12d² + 10d) + 2d + d·V + V
```
Rechenbeispiel für V = 5, T = 4, d = 8, n = 1: 40 + 32 + 848 + 16 + 40 + 5 = 981 Parameter.

> [!todo] ▶ Tu das: Kopfrechnen (2 Min)
> Rechne mit der Formel die Parameter für V = 72, T = 64, d = 64 und n = 2. Gleich prüfst du deine Zahl als K1.

## Bild
```bild
 Text:   F   A   U   S   T   :   ⏎   …       64 Zeichen
 Ziel:   A   U   S   T   :   ⏎   H   …       um eins verschoben
 idx ──▶ E[idx] + P ──▶ Block b0_ ──▶ Block b1_ ──▶ LN_f ──▶ W_out ──▶ 64 × 72 Logits
```

## Aufgabe
Schreib in `ki.py` die Funktion `gpt_init(rng, V, T, d, n_layer, std=0.02)`. Zufall in dieser Reihenfolge: `tok_emb` (V × d), `pos_emb` (T × d), die Blöcke mit `block_init` und den Präfixen `b0_`, `b1_`, …, zuletzt `W_out` (d × V). Dazu `lnf_g` Einsen, `lnf_b` und `b_out` Nullen.

> [!todo] ▶ Tu das: Bauplan (4 Min)
> Schreib `gpt_init`. **K1:** Anzahl aller Parameter von `gpt_init(np.random.default_rng(0), 72, 64, 64, 2)`.

Dann:
- `gpt_vor(p, idx, n_layer, h)` mit Rückgabe `(logits, cache)`. idx hat die Form (B, t) mit t ≤ T, du nimmst `pos_emb[:t]`.
- `gpt_verlust(p, idx, ziel, n_layer, h)` mit Rückgabe `(verlust, g)`, Gradienten für alle Namen.

Syntax (nicht die Lösung):
```python
a.update({"x": np.zeros(2)})                # dict um Einträge erweitern
"b%d_" % 1                                  # ergibt "b1_"
lg.reshape(-1, lg.shape[-1])                # (B, t, V) wird (B·t, V)
```

> [!todo] ▶ Tu das: Erstes Raten (7 Min)
> Schreib `gpt_vor`. Daten in `l38_gpt.py`:
> 1. p aus K1, dazu n_layer = 2 und h = 4
> 2. `va` aus L27, davon 32 Fenster mit Start 0, 64, 128, …, 1984, je 64 Zeichen
> 3. Ziele: dieselben Fenster, um ein Zeichen verschoben
>
> **K2:** Verlust, also `kreuzentropie` der Logits gegen die Ziele. Prüf ihn sofort.

> [!todo] ▶ Tu das: Rückweg (7 Min)
> Schreib `gpt_verlust`: derselbe Verlust wie K2, dazu alle Gradienten. **K3:** `np.abs(g["tok_emb"]).sum()` für dieselben Daten. Stimmt K3, kommt der Gradient durch alle Teile bis ganz unten an. Den vollen Gradientencheck machst du zu Beginn von L39.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> `gpt_vor` ist die Formel, Zeile für Zeile, mit deinen Funktionen. `gpt_verlust` ruft `gpt_vor` und geht dann alles rückwärts, die Blöcke in umgekehrter Reihenfolge.

> [!example]- Stufe 2 · Ansatz
> Vorwärts: `embedding_vor`, plus `pos_emb[:t]`, Schleife über `block_vor`, `layernorm_vor`, `linear_vor`. Rückwärts: `kreuzentropie` auf die flachen Logits, dlogits zurück auf (B, t, V). Dann `linear_rueck`, `layernorm_rueck`, die Blöcke rückwärts. Der Gradient von `pos_emb` ist die Summe über den Stapel, Zeilen ab t bleiben 0. Zuletzt `embedding_rueck`.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> gpt_vor:     x, ce = embedding_vor(idx, p["tok_emb"]);  x = x + p["pos_emb"][:t]
>              für i in 0 … n−1: x, c_i = block_vor(x, p, "b"+i+"_", h);   x, cf = LN_f(x);  logits, co = linear_vor(x, W_out, b_out)
> gpt_verlust: L, dout = kreuzentropie(logits flach, ziel flach);  dout wieder 3D
>              dout = linear_rueck → layernorm_rueck → block_rueck für i von n−1 bis 0
>              g["pos_emb"] = nullen; g["pos_emb"][:t] = summe von dout über achse 0;  g["tok_emb"] = embedding_rueck(dout, ce)
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L38 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Parameter deines GPT | 113096 | exakt |
| K2 | Verlust vor dem Training | 4.319015 | ± 0.0001 |
| K3 | Rückweg-Stichprobe: Beträge von `g["tok_emb"]` summiert | 13.118035 | ± 0.00001 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. K2 liegt knapp über ln 72 = 4.277: Dein GPT rät noch fast gleichmäßig. Das ändert sich in der nächsten Lektion.

> [!bug]- Pannenhilfe
> - **K1 ist 109000:** `pos_emb` fehlt.
> - **K2 stimmt, K3 nicht:** Der Fehler sitzt im Rückweg. Grenz ihn ein, von oben nach unten: `np.abs(g["W_out"]).sum()` ist 40.34288, `np.abs(g["pos_emb"]).sum()` ist 11.309534. Wo es zuerst abweicht, sitzt der Fehler. Stimmt `pos_emb`, aber nicht `tok_emb`: Gleiche Zeichen im Fenster zählen mehrfach, also `np.add.at` wie in L28.
> - **K2 ist genau 4.276666:** `W_out` ist Null statt Zufall. Dann sind alle Logits gleich.
> - **K2 weicht leicht ab:** Prüf die Reihenfolge der Zufallszahlen und die Fenster: Start bei 0, 64, …, 1984.
> - **`cannot reshape array`:** `kreuzentropie` will 2D-Logits und 1D-Ziele. Forme beide flach um.

> [!nebenquest]- Nebenquest: Wo stecken die Parameter?
> Drucke für jeden Namen in p die Anzahl Zahlen. Welcher Anteil steckt in den zwei Blöcken? (Tipp: 99 584 von 113 096.)

## Hier geht es weiter
Dein GPT steht und rät. In [[L39 Training]] prüfst du zuerst seinen Rückweg an einem Zwerg-GPT. Dann liest es Faust und lernt in zwei bis drei Minuten, was das Bigramm nie schafft.
