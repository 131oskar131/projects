---
kurs: KI von Null
art: seite
titel: KI Bauplan
---
# KI Bauplan

Alle Funktionen deiner `ki.py`, alle Dateiformate und die Architektur deines GPT auf einer Seite. Hier steht, **was** eine Funktion bekommt und zurückgibt, nicht **wie** sie rechnet. Das baust du selbst.

Deine `ki.py` beginnt mit `import numpy as np` und `import math`. Deine Skripte holen alles mit `from ki import *`. Mehr als numpy und math importiert dein KI-Code nie.

## Werkzeuge: Mathe und Prüfen
| Funktion | Rückgabe | Lektion |
|---|---|---|
| `num_ableitung(f, x, h=1e-5)` | Steigung von f an der Stelle x, eine Zahl | [[L06 Ableitung]] |
| `sigmoid(z)` | 1 / (1 + e^−z), für eine Zahl oder ein ganzes Array | [[L07 Kettenregel]] |
| `num_gradient(f, w, h=1e-5)` | Array in der Form von w: jede Steigung einzeln gewackelt | [[L08 Gradient]] |
| `rel_fehler(a, n)` | größter relativer Fehler über alle Einträge, eine Zahl | [[B2 Gradienten-Jagd]] |
| `grad_check(f, p, g)` | größter `rel_fehler` über alle Namen in p; f ist eine Funktion ohne Argument | [[L21 Gradientencheck]] |

## Daten
| Funktion | Rückgabe | Lektion |
|---|---|---|
| `lade_idx(pfad)` | `(kopf, daten)`: Bilder (Anzahl, 28, 28) oder Labels (Anzahl,) | [[L11 Dateiformat knacken]] |
| `ascii_bild(bild, schwelle=128)` | Text: `#` für Pixel über der Schwelle, sonst `.` | [[L11 Dateiformat knacken]] |
| `one_hot(y, k)` | Matrix (Anzahl, k) mit einer 1 pro Zeile | [[B3 Daten-Pipeline]] |
| `lade_mnist(pfad)` | `Xtr, ytr, Xva, yva, Xte, yte`; X flach, float32, 0 bis 1 | [[B3 Daten-Pipeline]] |

## Neuron und Netz
| Funktion | Rückgabe | Lektion |
|---|---|---|
| `neuron(X, w, b)` | p für jede Zeile von X | [[L13 Das erste Neuron]] |
| `log_verlust(p, y)` | mittlerer Log-Verlust, mit Begrenzung von p | [[L14 Verlust messen]] |
| `softmax(z)` | Wahrscheinlichkeiten, bei einer Matrix Zeile für Zeile | [[L17 Softmax]] |
| `kreuzentropie(logits, y)` | `(verlust, dlogits)`: Mittelwert und Ableitung nach den Logits | [[L18 Kreuzentropie]] |
| `linear_vor(x, W, b)` | `(out, cache)` mit `cache = (x, W)` | [[L19 Lineare Schicht]] |
| `linear_rueck(dout, cache)` | `(dx, dW, db)` | [[L19 Lineare Schicht]] |
| `relu_vor(x)` | `(out, cache)` | [[L20 ReLU und Netz]] |
| `relu_rueck(dout, cache)` | dx | [[L20 ReLU und Netz]] |
| `mlp_verlust(p, X, y, mit_dx=False)` | `(verlust, g)`, mit `mit_dx=True` zusätzlich dx, den Gradienten nach X | [[L20 ReLU und Netz]], [[L56 Sicherheit]] |
| `mlp_init(rng, groessen, art="he")` | dict mit W1, b1, W2, b2, …; art: `"he"`, `"null"` oder `"gross"` | [[B5 Gradienten-Prüfstand]], [[L23 Initialisierung]] |
| `genauigkeit(p, X, y)` | Anteil richtig erkannter Bilder, zwischen 0 und 1 | [[L22 Ziffern-Netz]] |
| `trainiere(p, X, y, rng, epochen, lr, batch=64, max_schritte=None, adam=False)` | nichts, ändert p direkt | [[L22 Ziffern-Netz]], Schalter `adam` ab [[L24 Adam]] |
| `adam_init(p)` | Zustand mit `t = 0` und Nullen-Arrays m und v je Name | [[L24 Adam]] |
| `adam_schritt(p, g, zustand, lr)` | nichts, ändert p und den Zustand direkt | [[L24 Adam]] |

## Sprache
| Funktion | Rückgabe | Lektion |
|---|---|---|
| `baue_tokenizer(text)` | `(zeichen, stoi, itos)`: sortierte Zeichenliste und beide Wörterbücher | [[L26 Tokenizer]] |
| `kodiere(text, stoi)` | Liste von Nummern; unbekannte Zeichen werden zum Leerzeichen | [[L26 Tokenizer]] |
| `dekodiere(ids, itos)` | Text | [[L26 Tokenizer]] |
| `embedding_vor(idx, E)` | `(E[idx], cache)` mit `cache = (idx, E.shape)` | [[L28 Embeddings]] |
| `embedding_rueck(dout, cache)` | dE | [[L28 Embeddings]] |
| `woerter(s)` | Liste der Wörter: getrennt an allem, was kein Buchstabe ist | [[L53 RLHF]], [[L54 Halluzinationen]] |

## Transformer und GPT
| Funktion | Rückgabe | Lektion |
|---|---|---|
| `attention_vor(q, k, v)` | `(out, cache)` mit `cache = (q, k, v, A, s)`, kausal, auch für Stapel | [[L30 Attention]] |
| `attention_rueck(dout, cache)` | `(dq, dk, dv)` | [[L31 Attention rückwärts]] |
| `teile_koepfe(x, h)` | aus (B, T, d) wird (B, h, T, d/h) | [[L32 Multi-Head]] |
| `vereine_koepfe(x)` | aus (B, h, T, d/h) wird (B, T, d) | [[L32 Multi-Head]] |
| `mha_vor(x, p, pre, h)` | `(y, cache)` | [[L32 Multi-Head]] |
| `mha_rueck(dy, cache, g, pre)` | dx; Gradienten landen in g | [[L33 Multi-Head rückwärts]] |
| `layernorm_vor(x, g, b, eps=1e-5)` | `(y, cache)` mit `cache = (x̂, s, g)`, s = √(σ² + ε) | [[L35 LayerNorm]] |
| `layernorm_rueck(dy, cache)` | `(dx, dg, db)` | [[L35 LayerNorm]] |
| `block_init(rng, d, pre, std=0.02)` | dict mit allen Namen eines Blocks, pre davor | [[L37 Transformer-Block]] |
| `block_vor(x, p, pre, h)` | `(y, cache)` | [[L37 Transformer-Block]] |
| `block_rueck(dy, cache, g, pre)` | dx; Gradienten landen in g | [[B8 Transformer-Turm]] |
| `gpt_init(rng, V, T, d, n_layer, std=0.02)` | dict mit allen Parametern | [[L38 Mini-GPT]] |
| `gpt_vor(p, idx, n_layer, h)` | `(logits, cache)`; idx hat die Form (B, t) mit t ≤ T | [[L38 Mini-GPT]] |
| `gpt_verlust(p, idx, ziel, n_layer, h)` | `(verlust, g)` | [[L38 Mini-GPT]] |
| `gpt_logits_letzte(p, ids, n_layer, h, T)` | Logits der letzten Stelle, nur die letzten T Nummern zählen | [[L40 Temperatur]] |
| `stichprobe(logits, temperatur, top_k, rng)` | eine gezogene Nummer | [[L40 Temperatur]] |
| `generiere(p, start_ids, n, n_layer, h, T, temperatur=1.0, top_k=0, rng=None)` | ganze Liste: Start plus n neue Nummern. Ist rng None, nimmt sie `np.random.default_rng()` | [[L40 Temperatur]] |
| `verteilung(logits, temperatur, top_k)` | Wahrscheinlichkeiten nach Temperatur und Top-k; top_k = 0 heißt aus | [[L41 Top-k]] |

Diese Funktionen schreibst du direkt in die Lektionsskripte, nicht in `ki.py`: `val_verlust(p)` ([[L39 Training]]), `verlust_auf(p, daten)` ([[L52 Feintuning]]), `belohnung(text)` ([[L53 RLHF]]), `logp(satz)` ([[L55 Bias]]) und `verteidige(X)` ([[B11 Angriff und Abwehr]]).

## Architektur deines GPT
- Zeichen-Tokenizer mit V = 72 Zeichen aus Faust, Kontext T = 64 Zeichen.
- Eingang: Token-Embedding plus gelerntes Positions-Embedding, d = 64.
- n_layer = 2 Blöcke, jeder mit Pre-LayerNorm: `x = x + MHA(LN₁(x))`, dann `x = x + MLP(LN₂(x))`.
- Multi-Head-Attention mit h = 4 Köpfen, kausal: Jede Stelle sieht nur sich und die Stellen davor. Q, K und V ohne Bias, die Ausgabe Wo mit Bias bo.
- MLP: d → 4d mit ReLU → d.
- Zum Schluss LayerNorm `lnf`, dann `W_out` und `b_out` auf V Logits.
- Zusammen 113096 Parameter, nach der Formel aus [[L38 Mini-GPT]].

## Dateiformate
Alle Modelle und Daten sind `.npz`-Dateien: ein Zip mit benannten numpy-Arrays. Lade sie immer mit `np.load(pfad, allow_pickle=False)`.

### mnist.npz (aus L12, Ordner daten)
| Name | Form | Typ |
|---|---|---|
| `x_train`, `y_train` | (50000, 28, 28), (50000,) | uint8 |
| `x_val`, `y_val` | (10000, 28, 28), (10000,) | uint8 |
| `x_test`, `y_test` | (10000, 28, 28), (10000,) | uint8 |

### ziffern.npz (aus B6, Ordner modelle)
| Name | Form | Typ |
|---|---|---|
| `W1`, `b1` | (784, 128), (128,) | float32 |
| `W2`, `b2` | (128, 10), (10,) | float32 |

Die Website liest beliebig viele Schichten W1, b1, W2, b2, … Sie erkennt ein Ziffern-Modell daran, dass „ziffer“, „mlp“ oder „mnist“ im Dateinamen steht.

### mini_gpt.npz (aus L39, Ordner modelle)
| Name | Form | Bedeutung |
|---|---|---|
| `tok_emb` | (V, d) | Token-Embedding |
| `pos_emb` | (T, d) | Positions-Embedding |
| `b0_ln1_g`, `b0_ln1_b` | (d,) | LayerNorm vor der Attention, Block 0 |
| `b0_Wq`, `b0_Wk`, `b0_Wv`, `b0_Wo` | (d, d) | Attention-Matrizen |
| `b0_bo` | (d,) | Bias der Attention-Ausgabe |
| `b0_ln2_g`, `b0_ln2_b` | (d,) | LayerNorm vor dem MLP |
| `b0_W1`, `b0_b1` | (d, 4d), (4d,) | MLP, erste Schicht |
| `b0_W2`, `b0_b2` | (4d, d), (d,) | MLP, zweite Schicht |
| `b1_…` | wie b0 | Block 1, dieselben Namen |
| `lnf_g`, `lnf_b` | (d,) | letzte LayerNorm |
| `W_out`, `b_out` | (d, V), (V,) | Ausgabe auf V Logits |
| `vocab` | (V,), Typ `<U1` | die Zeichen, Bauplan |
| `n_layer`, `n_head`, `block_size` | Zahl ohne Form | 2, 4 und 64, Bauplan |

Die vier Bauplan-Arrays `vocab`, `n_layer`, `n_head` und `block_size` sind keine Parameter. Nimm sie vor dem Training aus p heraus, sonst meldet Adam `KeyError: 'vocab'`. Die Website erkennt ein GPT daran, dass „gpt“ im Dateinamen steht.

## Kontrollzeilen
Jedes Lektionsskript druckt Zeilen wie `K1 55`: erst die Kontrolle, ein Leerzeichen, dann der Wert. Diese Zeilen kopierst du in den Prüfstand der Website. Dezimalzahlen schreibst du mit Punkt.
