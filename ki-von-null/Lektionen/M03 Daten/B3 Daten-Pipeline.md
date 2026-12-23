---
kurs: KI von Null
id: B3
titel: Daten-Pipeline
modul: 3
modulname: Daten
art: boss
aufgabe: bauen
minuten: 25
kurzversion: K2, K4
mathe: nein
weiter: L13
---

# B3 Daten-Pipeline

> [!boss] Bosskampf
> Dein Netz frisst Daten nur in einer Form: flach, skaliert, als `float32`, die Labels als One-Hot. Du baust die Pipeline, die das auf Knopfdruck liefert, und beschwörst die Durchschnitts-Drei.

> [!kurz]- ⚡ 5-Minuten-Version
> 1. Schreib `one_hot(y, k)` in deine `ki.py`, beschrieben unter „Aufgabe“. Test: `one_hot(np.array([2]), 4)` ergibt `0. 0. 1. 0.`
> 2. In `b3_pipeline.py`: `d = np.load("../daten/mnist.npz", allow_pickle=False)` und `ytr = d["y_train"]`.
> 3. **K2:** Summe von `one_hot(ytr[:5], 10)`. **K4:** Wie viele Dreien stehen in `ytr`?
>
> `lade_mnist` und die anderen Werte machst du beim nächsten Mal.

## Wozu?
Ab M4 holt jede Lektion die Ziffern mit einer einzigen Zeile. Fehler in der Pipeline sind tückisch: Das Netz lernt trotzdem irgendwas, nur schlecht, und du suchst den Fehler an der falschen Stelle.

## Bild
```bild
 x_train   (50000, 28, 28)   uint8      0 … 255
     ▼
 Xtr       (50000, 784)      float32    0.0 … 1.0        eine Zeile = ein Bild
 y_train   (50000,)          5, 0, 4, 1, …
     ▼
 one_hot   (50000, 10)       5 ──▶ [0 0 0 0 0 1 0 0 0 0]
```

> [!todo] ▶ Tu das: Nachrechnen (1 Min)
> Ein Bild hat 784 Pixel. Wie viele Bytes braucht es als `uint8` (1 Byte pro Zahl), wie viele als `float32` (4 Bytes pro Zahl)?

> [!success]- Sofort-Kontrolle
> 784 Bytes als `uint8`, 784 · 4 = 3136 Bytes als `float32`. Skalieren kostet also viermal so viel Speicher.

## Aufgabe
Schreib in deine `ki.py`:
- `one_hot(y, k)`: Matrix der Form (Anzahl, k), pro Zeile eine 1 an der Stelle des Labels.
- `lade_mnist(pfad)`: lädt `mnist.npz` und gibt `Xtr, ytr, Xva, yva, Xte, yte` zurück. X flach, `float32`, 0 bis 1. Die Labels bleiben Ziffern.

Syntax (nicht die Lösung):
```python
d = np.load("../daten/test.npz", allow_pickle=False); d["a"]   # Array zurückholen, sicher
m = np.zeros((2, 3)); m[[0, 1], [2, 0]] = 1   # Zeile 0 Spalte 2 und Zeile 1 Spalte 0
a.nbytes                                      # Speicher in Bytes
```

> [!todo] ▶ Tu das: Werkzeuge, Teil 1 (3 Min)
> Schreib zuerst `lade_mnist`, drucke K1 (Liste darunter) und prüf ihn sofort im Prüfstand.

> [!vorhersage] Vorhersage (1 Min)
> Xtr hat 50 000 × 784 Zahlen, jede `float32` belegt 4 Bytes. Wie viele MB sind das? Rechne im Kopf. Mit `float64` wäre es doppelt so viel, bei 8 GB RAM zählt das.

> [!todo] ▶ Tu das: Werkzeuge, Teil 2 (5 Min)
> Jetzt `one_hot`. Test: `one_hot(np.array([2]), 4)` muss eine Zeile mit `0. 0. 1. 0.` ergeben.

Dann in `b3_pipeline.py`:
- **K1:** Spaltenzahl von Xtr. **K2:** Summe von `one_hot(ytr[:5], 10)`.
- **K3:** Durchschnittsbild aller Dreien im Training: sein hellster Wert, 4 Stellen.
- **K4:** Anzahl der Dreien im Training. **K5:** Speicher von Xtr in MB.

> [!todo] ▶ Tu das: Messen (8 Min)
> Drucke K1 bis K5. Zum Schluss: `print(ascii_bild(drei.reshape(28, 28), schwelle=0.3))`.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> `Xtr[ytr == 3]` wählt alle Zeilen, deren Label 3 ist. Davon den Mittelwert pro Spalte.

> [!example]- Stufe 2 · Ansatz
> Erst `reshape(-1, 784)`, dann `astype(np.float32)`, dann durch 255 teilen. In dieser Reihenfolge bleibt alles `float32`. `one_hot`: Nullmatrix, dann mit `m[np.arange(n), y] = 1` alle Einsen auf einmal.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion one_hot(y, k): m = nullen (länge von y, k); m[0..n-1, y] = 1; gib m zurück
> funktion lade_mnist(pfad):
>     d = np.load(pfad, allow_pickle=False)
>     für jeden teil: X = d["x_…"] flach auf 784, als float32, geteilt durch 255;  y = d["y_…"]
>     gib Xtr, ytr, Xva, yva, Xte, yte zurück
> drei = mittelwert von Xtr[ytr == 3] über achse 0 -> K3 = maximum, K4 = anzahl, K5 = Xtr.nbytes / 1e6
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für B3 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Spalten von Xtr | 784 | exakt |
| K2 | Summe der One-Hot-Matrix für 5 Labels | 5.0 | exakt |
| K3 | hellster Wert der Durchschnitts-Drei | 0.7754 | ± 0.0001 |
| K4 | Dreien im Training | 5101 | exakt |
| K5 | Speicher von Xtr in MB | 156.8 | ± 0.1 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Die Durchschnitts-Drei im Terminal ist verschwommen: So „sieht“ ein einfaches Modell eine Drei.

> [!bug]- Pannenhilfe
> - **K5 ist 313.6:** Xtr ist `float64`, weil du vor dem Umwandeln geteilt hast. Erst `astype(np.float32)`, danach durch 255 teilen.
> - **K3 ist etwa 197.7:** Du hast nicht durch 255 geteilt.
> - **`KeyError: 'x_train is not a file in the archive'`:** Die Namen in L12 waren anders. `list(d.keys())` zeigt sie.

> [!nebenquest]- Nebenquest: Tote Pixel
> Wie viele der 784 Spalten sind in allen 50 000 Bildern 0? Tipp: `np.all(Xtr == 0, axis=0).sum()`. Diese Pixel kann keine KI je nutzen.

## Hier geht es weiter
Daten-Boss besiegt. Jetzt kommt das Herz jeder KI: In [[L13 Das erste Neuron]] baust du eine künstliche Nervenzelle, die Phishing-Mails erkennt.
