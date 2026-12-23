---
kurs: KI von Null
id: B4
titel: Null-Detektor
modul: 4
modulname: Neuron
art: boss
aufgabe: bauen
minuten: 25
kurzversion: K1, K4
mathe: nein
weiter: L17
---

# B4 Null-Detektor

> [!boss] Bosskampf
> Ein Neuron mit 784 Eingängen, einer pro Pixel. Es soll lernen: Ist das eine Null oder nicht? Danach schaust du ihm ins Gehirn und siehst, was es gelernt hat.

> [!kurz]- ⚡ 5-Minuten-Version
> K1 ausrechnen (Verlust am Start) und K4 (die faule Vergleichsgröße).

## Wozu?
Hier wird aus Spielzeug echte Mustererkennung: 50 000 Bilder, ein Training von wenigen Sekunden. Und du lernst die wichtigste Frage beim Bewerten: Besser als was?

> [!vorhersage] Vorhersage (1 Min)
> Nur etwa jede zehnte Ziffer ist eine Null. Ein Detektor, der immer „keine Null“ sagt, hat dann welche Genauigkeit? Schreib deinen Tipp auf.

## Bild
```bild
 28×28 Pixel ──flach──▶ x (784) ──▶ [ Σ wᵢ·xᵢ + b ] ──▶ σ ──▶ p(„Null“)
 Label:  y = 1, wenn die Ziffer eine 0 ist, sonst 0
 Danach: w als 28×28-Bild zeigen   #  = spricht für Null   -  = spricht dagegen
```

## Aufgabe
In `b4_null.py` mit `lade_mnist` aus B3:
1. Neue Labels: 1 für Nullen, 0 für alle anderen Ziffern (Training und Validierung).
2. w = 784 Nullen als `float32`, b = 0. Dann 100 Schritte Gradientenabstieg mit η = 0.5, immer mit allen 50 000 Bildern, wie in L16.
3. Auf der Validierung messen.

Syntax (nicht die Lösung):
```python
(np.array([3, 0, 7]) == 0).astype(np.float32)    # array([0., 1., 0.], dtype=float32)
((p > 0.5) & (y == 1)).sum()                     # beides gleichzeitig wahr, gezählt
```

> [!todo] ▶ Tu das: Labels (2 Min)
> Bau die neuen Labels und drucke schon mal K6: die Anzahl der Nullen in der Validierung. Prüf K6 sofort im Prüfstand.

- **K1:** Verlust vor dem Training. **K2:** Genauigkeit auf der Validierung. **K3:** Verlust auf der Validierung.
- **K4:** Genauigkeit von „immer keine Null“ auf der Validierung.
- **K5:** erkannte Nullen in der Validierung (p > 0.5 und wirklich Null). **K6:** Nullen in der Validierung insgesamt.

> [!todo] ▶ Tu das: Vor dem Training (4 Min)
> Drucke K4, die Genauigkeit von „immer keine Null“, und K1, den Verlust mit w = 0 und b = 0. Prüf beide sofort.

> [!todo] ▶ Tu das: Trainieren (8 Min)
> Schreib die 100 Schritte und drucke K2, K3 und K5. Das Training dauert nur Sekunden.

> [!todo] ▶ Tu das: Ins Gehirn schauen (3 Min)
> Forme w zu 28 × 28 um. Drucke Zeile für Zeile `#` für w > 0.02, `-` für w < −0.02, sonst `.`. Erkennst du einen Ring?

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Es ist exakt das Training aus L16, nur mit 784 statt 3 Gewichten und 50 000 statt 12 Mails. Deine Funktionen `neuron` und `log_verlust` funktionieren unverändert.

> [!example]- Stufe 2 · Ansatz
> K4 = Anteil der Validierungs-Labels, die 0 sind. K2 = Mittelwert von `(p > 0.5) == (y == 1)` auf der Validierung.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> Xtr, ytr, Xva, yva, … = lade_mnist(pfad);  yt = (ytr == 0) als float32;  yv = (yva == 0) als float32
> w = nullen(784, float32); b = 0.0;  K1 = log_verlust(neuron(Xtr, w, b), yt)
> wiederhole 100 mal: p = neuron(Xtr, w, b); w -= 0.5 * Xtr.T @ (p - yt) / 50000; b -= 0.5 * mittelwert(p - yt)
> pv = neuron(Xva, w, b) -> K2 = treffer-anteil, K3 = log_verlust(pv, yv), K4 = 1 - mittelwert(yv)
> K5 = anzahl (pv > 0.5 und yv == 1);  K6 = summe von yv
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für B4 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Verlust am Start | 0.693147 | ± 0.000001 |
| K2 | Genauigkeit Validierung | 0.9873 | ± 0.002 |
| K3 | Verlust Validierung | 0.0476 | ± 0.002 |
| K4 | Genauigkeit „immer keine Null“ | 0.9009 | ± 0.0001 |
| K5 | erkannte Nullen | 909 | ± 10 |
| K6 | Nullen in der Validierung | 991 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. 98,7 % klingt toll, aber die faule Variante schafft schon 90,1 %. Ehrlicher ist K5 von K6: 909 von 991 Nullen gefunden.

> [!bug]- Pannenhilfe
> - **K2 ist genau 0.9009:** Dein Neuron sagt immer „keine Null“. Prüf, ob sich w beim Training überhaupt ändert, zum Beispiel mit `print(abs(w).max())`.
> - **Das Training dauert Minuten:** Du hast eine Schleife über die Bilder geschrieben. Ein Schritt ist nur zwei Matrixprodukte.
> - **Der Mac stockt:** Xtr ist `float64`. Prüf B3: `float32` halbiert den Speicher.

> [!nebenquest]- Nebenquest: Intrusion Detection
> Angriffe im Netzwerkverkehr sind noch viel seltener als Nullen, oft weniger als 1 %. Warum ist die Genauigkeit dort als Maß fast nutzlos? Was würdest du stattdessen zählen?

## Hier geht es weiter
Ein Neuron kann Ja oder Nein. In [[L17 Softmax]] lernt dein Modell, zwischen vielen Klassen zu wählen, zum Beispiel zehn Ziffern.
