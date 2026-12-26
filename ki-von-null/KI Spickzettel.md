---
kurs: KI von Null
art: seite
titel: KI Spickzettel
---
# KI Spickzettel

Syntax und Formeln zum Nachschlagen. Keine Lösungen: Wie du die Bausteine zusammensetzt, steht in den Lektionen.

## NumPy
| Was | Syntax | Ergebnis |
|---|---|---|
| Array bauen | `np.array([[1, 2], [3, 4]])` | Matrix 2 × 2 |
| Zahlenreihe | `np.arange(3, 7)` | `[3 4 5 6]`, die 7 fehlt |
| Nullen, Einsen | `np.zeros((2, 3))`, `np.ones(4)` | Form als Tupel |
| Form, Anzahl | `a.shape`, `a.size`, `a.dtype` | etwa `(2, 3)`, `6`, `float64` |
| Umformen | `a.reshape(28, 28)`, `a.reshape(len(a), -1)` | −1 heißt: Rest ausrechnen |
| Ausschnitt | `a[0]`, `a[:, 1]`, `a[2:5]`, `a[-1]` | Zeile, Spalte, Bereich, letztes |
| Bedingung | `a[a > 0]`, `np.where(a > 0, a, 0)` | Filter, Auswahl |
| Summe | `a.sum()`, `a.sum(axis=0)`, `a.mean(axis=1)` | alles, je Spalte, je Zeile |
| Größte Stelle | `np.argmax(a, axis=1)` | Index des Maximums je Zeile |
| Matrixprodukt | `A @ B` | letzte Achse von A = erste von B |
| Elementweise | `a * b`, `np.exp(a)`, `np.log(a)`, `np.sqrt(a)` | Eintrag für Eintrag |
| Achsen tauschen | `a.T`, `np.swapaxes(a, -1, -2)` | transponieren |
| Stapeln | `np.stack([a, b])`, `np.concatenate([a, b])` | neue Achse, gleiche Achse |
| Begrenzen | `np.clip(a, 0, 1)` | alles in 0 bis 1 |
| Vorzeichen | `np.sign(a)` | −1, 0 oder 1 |
| Typ ändern | `a.astype(np.float32)` | Kopie mit neuem Typ |
| Kopie | `a.copy()` | unabhängig vom Original |

## Zufall
| Was | Syntax |
|---|---|
| Generator mit Seed | `rng = np.random.default_rng(0)` |
| Normalverteilt | `rng.normal(0, 1, (3, 4))` |
| Ganze Zahlen | `rng.integers(0, 10, 5)`, die 10 fehlt |
| Mischen | `rng.permutation(100)` |
| Ziehen nach Wahrscheinlichkeit | `rng.choice(len(p), p=p)` |

Gleicher Seed und gleiche Reihenfolge der Züge geben dieselben Zahlen. Jeder zusätzliche Zug verschiebt alle folgenden.

## Dateien
| Was | Syntax |
|---|---|
| npz speichern | `np.savez("datei.npz", a=x, b=y)` oder `np.savez("datei.npz", **p)` |
| npz laden | `d = np.load("datei.npz", allow_pickle=False)`, dann `d.files` und `d["a"]` |
| Text lesen | `open(pfad, encoding="utf-8").read()` |
| Bytes lesen | `open(pfad, "rb").read()` |

## Python
| Was | Syntax |
|---|---|
| Variable, Liste | `n = 3`, `zahlen = [3, 1, 4]`, `zahlen[0]`, `len(zahlen)` |
| Bedingung | `if x > 0:` … `elif x == 0:` … `else:` |
| Schleife | `for x in zahlen:`, `for i in range(5):` (0 bis 4) |
| Funktion | `def mittel(liste, n=1):` … `return wert` |
| Dictionary | `d = {"a": 1}`, `d["b"] = 2`, `for k, v in d.items():` |
| Kontrollzeile drucken | `print("K1", wert)` |
| Runden | `round(x, 4)`, `"%.4e" % x` |
| Schleife mit Index | `for i, x in enumerate(liste):` |
| Liste in einer Zeile | `[x * 2 for x in liste if x > 0]` |
| Dictionary in einer Zeile | `{k: v.copy() for k, v in p.items()}` |
| Menge | `set(liste)`, `x in menge` ist schnell |
| Funktion ohne Namen | `f = lambda x: x ** 2` |
| Fehler abfangen | `try:` … `except ValueError as e:` |
| Mathe | `math.log`, `math.exp`, `math.sqrt`, `math.log10`, `math.pi` |

## Terminal
| Was | Befehl |
|---|---|
| Wo bin ich? | `pwd` |
| Was liegt hier? | `ls`, `ls -l` mit Größen |
| Ordner wechseln | `cd mein-code`, eins hoch: `cd ..` |
| Skript starten | `python3 l01_werkbank.py` |
| Zeit messen | `time python3 skript.py` |
| Fingerabdruck | `shasum -a 256 datei` |
| Kurs-Umgebung an | `source ~/.ki-venv/bin/activate` |
| Abbrechen | Ctrl+C |
| Letzter Befehl | Pfeil nach oben |

## Schreibweisen
| Zeichen | Bedeutung | Erstmals |
|---|---|---|
| η (eta) | Lernrate, im Code `lr` | [[L15 Gradientenabstieg]] |
| ← | wird ersetzt durch: `w ← w − η · g` heißt im Code `w = w - lr * g` | [[L16 Das Neuron lernt]] |
| ∂L/∂w, ∇L | partielle Ableitung nach einem Regler, Gradient = alle partiellen Ableitungen | [[L08 Gradient]] |
| ln | natürlicher Logarithmus, in NumPy `np.log` | [[B2 Gradienten-Jagd]] |
| ⊙ | Eintrag mal Eintrag, in NumPy `a * b` | [[L20 ReLU und Netz]] |
| ᵀ | transponiert: Zeilen werden Spalten, Xᵀ[j, i] = X[i, j]. In NumPy `a.T` oder `np.swapaxes(a, -1, -2)`. Regeln: (A·B)ᵀ = Bᵀ·Aᵀ, (Aᵀ)ᵀ = A | [[L16 Das Neuron lernt]] |
| δᵢⱼ | 1 für i = j, sonst 0 | [[L31 Attention rückwärts]] |
| N(0, 1) | Normalverteilung mit Mittelwert 0 und Streuung 1, in NumPy `rng.normal(0, 1, form)` | [[L23 Initialisierung]] |
| P(b \| a) | „P von b, wenn a davorsteht“, Schule: P_a(b) | [[L09 Wahrscheinlichkeit]] |
| T | Kontextlänge: Zeichen im Fenster, bei dir 64 | [[L30 Attention]] |
| d | Länge der Vektoren, bei dir 64. Im Pseudocode von L20 und L36 heißt auch der Gradient von hinten d, ab L38 `dout` | [[L30 Attention]] |
| B | Anzahl der Fenster in einem Stapel | [[L30 Attention]] |
| τ (tau) | Temperatur beim Erzeugen | [[L17 Softmax]] |
| E[x²], Var | Erwartungswert (praktisch der Mittelwert), Varianz Var(X) = E[X²] − E[X]². Schule: E(X), V(X) | [[L23 Initialisierung]] |
| E (Tabelle) | Embedding-Tabelle: E[idx] sind die Zeilen für die Zeichen in idx. Nicht verwechseln mit dem Erwartungswert | [[L28 Embeddings]] |
| Streuung | Standardabweichung, √Var | [[L23 Initialisierung]] |
| σ | zwei Bedeutungen: Sigmoid σ(z) (L07) und Streuung, σ² = Varianz (L35) | [[L07 Kettenregel]] |
| ε | eine kleine Zahl, je nach Ort: 1e-8 in Adam (L24), 1e-5 in LayerNorm (L35), Rauschen (L48), Angriffsstärke (L56) | [[L24 Adam]] |
| h | Schrittweite beim Ableiten (L06), Funktionsname h(x) (L07), verdeckte Schicht (L20, L36), Anzahl der Köpfe (L32), Zustand im RNN (L47) | [[L06 Ableitung]] |
| [k = y], δᵢⱼ | 1, wenn beides gleich ist, sonst 0. [k = y] in L18 und δᵢⱼ in L31 meinen dasselbe | [[L18 Kreuzentropie]] |
| Zählweise | Arrays und Code zählen ab 0: x₀ = x[0]. Schreibt eine Formel w₁, w₂, ist im Code w[0], w[1] gemeint | [[L02 Arrays]] |

## Formeln
| Was | Formel | Lektion |
|---|---|---|
| Ableitung, numerisch | (f(x + h) − f(x − h)) / (2h) | [[L06 Ableitung]] |
| Sigmoid | σ(z) = 1 / (1 + e^−z) | [[L07 Kettenregel]] |
| Neuron | p = σ(w · x + b) | [[L13 Das erste Neuron]] |
| Gradientenabstieg | w ← w − η · ∂L/∂w, im Code `lr` statt η | [[L15 Gradientenabstieg]] |
| Softmax | softmax(z)ᵢ = e^zᵢ / Σⱼ e^zⱼ, vorher max(z) abziehen | [[L17 Softmax]] |
| Kreuzentropie | L = −Mittelwert von ln pᵧ | [[L18 Kreuzentropie]] |
| Lineare Schicht | out = x · W + b | [[L19 Lineare Schicht]] |
| ReLU | max(0, x) | [[L20 ReLU und Netz]] |
| He-Start | W = Zufallszahl aus N(0, 1) · √(2 / din) | [[L23 Initialisierung]] |
| Perplexität | e^Verlust | [[L27 Bigramm]] |
| Attention | softmax(Q · Kᵀ / √d, mit Maske) · V | [[L30 Attention]] |
| LayerNorm | γ ⊙ (x − μ) / √(σ² + ε) + β | [[L35 LayerNorm]] |
| Temperatur | softmax(logits / τ), τ = Temperatur | [[L40 Temperatur]] |
| Rechenaufwand | C ≈ 6 · N · D | [[L50 GPUs]] |
| Chinchilla | D ≈ 20 · N | [[L51 Skalierung]] |
| FGSM | x_neu = clip(x + ε · sign(∂L/∂x), 0, 1) | [[L56 Sicherheit]] |

## Prüfstand
| Sollwert | Bedeutung |
|---|---|
| `55` mit „exakt“ | genau dieser Wert |
| `0.4615` mit „± 0.0001“ | so nah dran |
| `0.40 … 0.58` | irgendwo in diesem Bereich |
| `≥ 0.15` | Grenze |
| `"A" oder "B"` | einer dieser Texte |
| `= K1` | derselbe Wert wie deine K1 |
