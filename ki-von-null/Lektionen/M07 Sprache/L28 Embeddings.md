---
kurs: KI von Null
id: L28
titel: Embeddings
modul: 7
modulname: Sprache
art: lektion
aufgabe: fehler jagen
minuten: 20
kurzversion: K1
mathe: ja
weiter: L29
---

# L28 Embeddings

> [!info] Mission
> Jedes Zeichen bekommt einen eigenen Zahlenvektor, den das Netz lernen kann. Du baust die Schicht dafür und jagst einen NumPy-Fehler, der Gradienten still verschluckt.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur `embedding_vor`, K1 prüfen.

## Wozu?
Eine Nummer wie 39 für „a“ sagt einem Netz nichts: „a“ ist nicht kleiner als „b“. Ein Embedding ersetzt jede Nummer durch einen Vektor mit vielen Zahlen. Beim Training rücken ähnliche Zeichen in diesem Raum zusammen. In der Referenz liegen die Vokale näher beieinander als Vokale und Konsonanten.

> [!vorhersage] Vorhersage (1 Min)
> E hat die Form (4, 3). Welche Form hat `E[np.array([[1, 2], [3, 0]])]`? Tipp, dann probier es in Python.

## Formel
```formel
E: V Zeilen (eine pro Zeichen), d Spalten        out = E[idx] = one_hot(idx) · E
rückwärts: dE[i] = Summe aller dout-Zeilen mit idx = i        (unbenutzte Zeilen: 0)
```
Rechenbeispiel mit 3 Zeichen und d = 2:
```formel
E = [[1, 2], [3, 4], [5, 6]]      one_hot(2) · E = [0, 0, 1] · E = [5, 6] = E[2]
idx = [1, 1], dout = [[1, 1], [1, 1]]   ->   dE[1] = [2, 2],  dE[0] = dE[2] = [0, 0]
```

> [!todo] ▶ Tu das: Kopfrechnen (1 Min)
> Was ist dE im Rechenbeispiel für idx = [0, 2, 2] und dout lauter Einsen?

> [!success]- Sofort-Kontrolle
> dE[0] = [1, 1], dE[1] = [0, 0], dE[2] = [2, 2]. Zeile 2 wurde zweimal gelesen, also bekommt sie dout zweimal.

## Bild
```bild
 idx = [1, 1, 2]          E (4 × 3)               out (3 × 3)
                          Zeile 0  ·  ·  ·
       ┌─────────────▶    Zeile 1  ·  ·  ·  ──▶   Zeile 1
       ├─────────────▶                      ──▶   Zeile 1
       └──▶ 2 ────────▶   Zeile 2  ·  ·  ·  ──▶   Zeile 2
 rückwärts: Zeile 1 sammelt ZWEI Gradienten
```

## Aufgabe
Schreib in deine `ki.py`:
- `embedding_vor(idx, E)`: gibt `(E[idx], cache)` zurück, mit `cache = (idx, E.shape)`. idx darf jede Form haben.
- `embedding_rueck(dout, cache)`: gibt dE zurück.

> [!todo] ▶ Tu das: Vorwärts (3 Min)
> Schreib `embedding_vor`. In `l28_embed.py` mit `idx = np.array([1, 1, 2])` und `E = np.arange(12).reshape(4, 3) * 0.1`: **K1** ist `out[2, 1]`. Prüf ihn sofort im Prüfstand.

Dann rückwärts mit dout = lauter Einsen (3 × 3):
- **K2:** `dE[1, 0]` aus deinem `embedding_rueck`.
- **K3 (Fehler jagen):** Rechne dE einmal falsch mit `dE[idx] += dout`. Was steht dann in `dE[1, 0]`?
- **K4:** Gradientencheck für ein Zufalls-E mit 5 Zeilen und 3 Spalten, idx dabei 2D, zum Beispiel `[[0, 2, 2], [4, 0, 2]]`.

Syntax (nicht die Lösung):
```python
a = np.zeros(3); a[[0, 0]] += 1        # a = [1, 0, 0]: doppelter Index zählt nur einmal!
b = np.zeros(3); np.add.at(b, [0, 0], 1)   # b = [2, 0, 0]: zählt richtig
```

> [!todo] ▶ Tu das: Rückwärts (4 Min)
> Schreib `embedding_rueck`. Drucke K2 und prüf ihn sofort.

> [!todo] ▶ Tu das: Jagen (6 Min)
> Rechne K3 mit der falschen Version und K4, den Gradientencheck mit 2D-idx. Laufen richtige und falsche Version beide ohne Fehlermeldung?

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Vorwärts ist eine einzige Indizierung. Rückwärts muss jede Zeile von dout zu ihrer Zeile in dE addiert werden, auch mehrfach. Das ist die Kettenregel mit mehreren Wegen aus L19: Wird eine Zeile von E mehrfach gelesen, addieren sich ihre Beiträge.

> [!example]- Stufe 2 · Ansatz
> `dE = np.zeros(form)` und dann `np.add.at(dE, idx, dout)`. Das klappt auch, wenn idx 2D ist und dout 3D. Für K4 wie in L19: f(E) = Summe von `out * R`.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion embedding_vor(idx, E): gib E[idx], (idx, form von E) zurück
> funktion embedding_rueck(dout, cache): idx, form = cache; dE = nullen(form); add.at(dE, idx, dout); gib dE zurück
> K4: rng = default_rng(0); E = rng.normal(size=(5, 3)); R = rng.normal(size=(2, 3, 3))
>     dE = embedding_rueck(R, cache);  num = num_gradient(funktion e: summe(embedding_vor(idx, e)[0] * R), E)
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L28 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | `out[2, 1]` | 0.7 | ± 0.000001 |
| K2 | `dE[1, 0]` richtig | 2.0 | ± 0.000001 |
| K3 | `dE[1, 0]` mit dem Fehler | 1.0 | ± 0.000001 |
| K4 | Gradientencheck | ≤ 1e-7 | Grenze |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Bei K3 fehlt still die Hälfte des Gradienten. In einem Text kommt jedes Zeichen tausendfach vor: Mit diesem Fehler lernt das Netz fast nichts.

> [!bug]- Pannenhilfe
> - **K2 ist 1.0:** Das ist der Fehler aus K3 in deiner richtigen Version. Nimm `np.add.at`.
> - **`IndexError: index 4 is out of bounds for axis 0 with size 4`:** idx nennt eine Zeile, die E nicht hat. Enthält idx eine 4, braucht E mindestens 5 Zeilen.
> - **Anderer `IndexError` bei 2D-idx:** Prüf, ob du idx irgendwo flach machst. `E[idx]` und `np.add.at` können 2D direkt.
> - **K4 ist etwa 1:** Dein `embedding_rueck` nutzt `+=` statt `np.add.at`.

> [!nebenquest]- Nebenquest: Ähnliche Zeichen
> Nach B7 hast du gelernte Embeddings. Miss dann den Abstand zwischen den Vektoren von „a“ und „e“ und zwischen „a“ und „!“. Welche liegen näher?

## Hier geht es weiter
Zeichen sind jetzt Vektoren. In [[L29 Mehr Kontext]] versuchst du, dem Zählmodell mehr Gedächtnis zu geben, und stößt an eine harte Grenze.
