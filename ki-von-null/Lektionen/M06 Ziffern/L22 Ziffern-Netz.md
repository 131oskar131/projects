---
kurs: KI von Null
id: L22
titel: Ziffern-Netz
modul: 6
modulname: Ziffern
art: lektion
aufgabe: bauen
minuten: 25
kurzversion: K1
mathe: nein
weiter: L23
---

# L22 Ziffern-Netz

> [!info] Mission
> Dein Netz aus B5, jetzt mit 128 versteckten Neuronen, lernt alle 50 000 Ziffern. In zwei Runden steigt es von Raten (10 %) auf über 94 % Treffer.

> [!kurz]- ⚡ 5-Minuten-Version
> Netz anlegen, nur K1 (Verlust vor dem Training) prüfen. Dann im Ziffern-Kasten unten eine Ziffer malen: So liest ein fertig trainiertes Netz. Deins kann das nach dem Rest dieser Lektion auch.

## Wozu?
Bisher hast du immer mit allen Daten auf einmal gerechnet. Bei 50 000 Bildern wäre jeder Schritt langsam. Darum nimmt man pro Schritt nur einen kleinen Stapel (Mini-Batch) von 64 Bildern. Einmal durch alle Daten heißt eine Epoche.

## Bild
```bild
 Epoche:  50 000 Bilder mischen ──▶ [64][64][64] … [64][16]  ──▶  782 Schritte
          jeder Stapel: mlp_verlust ──▶ Gradienten ──▶ p[name] -= lr · g[name]
 nach jeder Epoche: Genauigkeit auf der Validierung messen
```

> [!vorhersage] Vorhersage (1 Min)
> Vor dem Training sind die Gewichte zufällig. Welche Genauigkeit erwartest du bei 10 Ziffern? Und etwa welchen Verlust?

## Aufgabe
In `l22_ziffern.py`: `rng = np.random.default_rng(0)`, `p = mlp_init(rng, [784, 128, 10])`.
- **K1:** Verlust auf den ersten 1000 Validierungsbildern, vor dem Training.
- **K2:** Genauigkeit auf der ganzen Validierung nach 2 Epochen mit lr = 0.1. Nimm dasselbe `rng` zum Mischen.

> [!todo] ▶ Tu das: Erstes Grün (2 Min)
> K1 braucht nur `mlp_init` und `mlp_verlust`. Miss ihn und prüf ihn sofort im Prüfstand. Stimmt deine Vorhersage?

Dann schreib in deine `ki.py`:
- `genauigkeit(p, X, y)`: Anteil der Bilder, bei denen die größte Logit-Stelle gleich dem Label ist.
- `trainiere(p, X, y, rng, epochen, lr, batch=64, max_schritte=None)`: pro Epoche einmal mit `rng.permutation` mischen, dann Stapel für Stapel ein Schritt Gradientenabstieg. `max_schritte` stoppt vorzeitig (brauchst du in L23).

Syntax (nicht die Lösung):
```python
perm = rng.permutation(10)                 # die Zahlen 0 bis 9 gemischt
for i in range(0, 10, 4): print(perm[i:i + 4])   # Stapel zu 4, der letzte ist kürzer
np.argmax(np.array([[1, 9, 3], [7, 2, 0]]), axis=1)   # array([1, 0])
```

> [!todo] ▶ Tu das: Werkzeuge (8 Min)
> Schreib beide Funktionen in `ki.py`.

> [!todo] ▶ Tu das: Trainieren (5 Min)
> Starte das Training. Ruf dafür `trainiere` in einer Schleife zweimal mit `epochen=1` auf und drucke nach jedem Aufruf die Genauigkeit. Die nach dem zweiten Aufruf ist K2. Das ergibt dasselbe wie einmal 2 Epochen und dauert nur Sekunden.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> `mlp_verlust` liefert für einen Stapel Verlust und Gradienten. Mehr brauchst du nicht. Ändere die Arrays in `p` direkt.

> [!example]- Stufe 2 · Ansatz
> Für jeden Namen in `p`: `p[name] -= lr * g[name]`. So ändert sich das Array im Dictionary. Für `genauigkeit` rechnest du die zwei Schichten vorwärts wie in `mlp_verlust`, ohne Rückweg.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion genauigkeit(p, X, y): logits = netz vorwärts; gib mittelwert von (argmax pro zeile == y) zurück
> funktion trainiere(p, X, y, rng, epochen, lr, batch, max_schritte):
>     schritt = 0
>     für jede epoche: perm = rng.permutation(anzahl bilder)
>         für i von 0 bis anzahl in sprüngen von batch:
>             idx = perm[i : i+batch]; L, g = mlp_verlust(p, X[idx], y[idx]); für jeden namen: p[name] -= lr * g[name]
>             schritt += 1; wenn max_schritte erreicht: zurück
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L22 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Verlust vor dem Training | 2.2 … 2.7 | Bereich |
| K2 | Genauigkeit nach 2 Epochen | 0.94 … 0.965 | Bereich |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Über 94 %: Dein Netz liest Handschrift, nur mit deiner eigenen Mathematik.

> [!interaktiv] ziffern
> Auf der Website malst du hier Ziffern und ein Netz erkennt sie live: http://127.0.0.1:1337/#/l/L22

> [!bug]- Pannenhilfe
> - **K2 ist etwa 0.1:** Das Netz lernt nicht. Prüf, ob du `p[name] -= …` schreibst. Mit `w = w - …` änderst du nur eine Kopie.
> - **Das Training dauert Minuten:** `genauigkeit` steckt in der inneren Schleife. Miss nur nach jeder Epoche.
> - **Der Mac wird zäh:** Deine Daten sind `float64`. `lade_mnist` aus B3 liefert `float32`.

> [!nebenquest]- Nebenquest: Die Problemfälle
> Such eine Ziffer aus der Validierung, die dein Netz falsch erkennt. Zeig sie mit `ascii_bild(…, schwelle=0.5)`, dazu Label und Vorhersage. Hättest du sie erkannt?

## Hier geht es weiter
Dein Netz liest. Aber warum klappte das so gut? In [[L23 Initialisierung]] machst du die Startwerte kaputt und siehst, wie viel an ihnen hängt.
