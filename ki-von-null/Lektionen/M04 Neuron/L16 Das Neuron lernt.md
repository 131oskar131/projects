---
kurs: KI von Null
id: L16
titel: Das Neuron lernt
modul: 4
modulname: Neuron
art: lektion
aufgabe: vorhersagen
minuten: 25
kurzversion: K1
mathe: ja
weiter: B4
---

# L16 Das Neuron lernt

> [!info] Mission
> Dein Neuron startet ahnungslos mit lauter Nullen und findet seine Gewichte aus 12 Beispiel-Mails selbst. Zum ersten Mal lernt eine Maschine von dir.

> [!kurz]- ⚡ 5-Minuten-Version
> Kopier die zwei Datenzeilen aus dem Abschnitt „Aufgabe“ unten in `l16_lernen.py`. Drucke den Verlust mit w = (0, 0, 0) und b = 0 und prüf ihn als K1. Dann schreib die Schleife mit nur 100 Schritten und η = 0.1 und drucke alle 10 Schritte den Verlust. Er fällt von 0.69 auf etwa 0.41.

## Wozu?
In L13 hast du die Gewichte erfunden. Echte KI erfindet nichts: Sie startet bei null und verbessert sich mit Gradientenabstieg aus L15. Das hier ist ein komplettes Training im Kleinen.

> [!vorhersage] Vorhersage (1 Min)
> Am Start sind alle Gewichte und b gleich 0. Welche Wahrscheinlichkeit gibt das Neuron dann jeder Mail? Welcher Verlust folgt daraus? (L14 hilft.)

## Formel
```formel
Verlust L = log_verlust(σ(X·w + b), y)            n = Anzahl Mails
∇w L = Xᵀ · (p − y) / n          ∂L/∂b = Mittelwert von (p − y)
w ← w − η · ∇w L                 b ← b − η · ∂L/∂b          ← heißt: wird ersetzt durch
```
Das ist B2 für viele Mails: Pro Mail ist dL/dz = p − y, für y = 1 und für y = 0.

> [!warum]- Warum p − y, und warum Xᵀ?
> - y = 1: L = −ln p, also dL/dz = −1/p · p(1 − p) = p − 1 = p − y.
> - y = 0: L = −ln(1 − p). Die innere Ableitung von 1 − p nach p ist −1, also dL/dp = −1/(1 − p) · (−1) = 1/(1 − p). Mal dp/dz = p(1 − p) gibt dL/dz = p = p − y.
> - Mail i hat zᵢ = Σⱼ xᵢⱼ·wⱼ + b, also ∂zᵢ/∂wⱼ = xᵢⱼ. Mittelwert über n Mails: ∂L/∂wⱼ = (1/n) · Σᵢ (pᵢ − yᵢ) · xᵢⱼ.
> - Xᵀ heißt „X transponiert“: Zeilen und Spalten tauschen, Xᵀ[j, i] = X[i, j]. In NumPy schreibst du `X.T`.
> - Diese Summe über i ist genau Eintrag j von Xᵀ · (p − y). Darum steht dort Xᵀ.

Rechenbeispiel mit 2 Mails, X = [[1, 2], [0, 1]], y = (1, 0), w = (0, 0), b = 0:
```formel
p = (0.5, 0.5)      p − y = (−0.5, 0.5)
Xᵀ = [[1, 0], [2, 1]]
∇w L = Xᵀ·(−0.5, 0.5) / 2 = (−0.5, −0.5) / 2 = (−0.25, −0.25)
∂L/∂b = 0
```

> [!todo] ▶ Tu das: Kopfrechnen (1 Min)
> Gehe im Rechenbeispiel einen Schritt mit η = 1. Welche neuen Gewichte hat das Neuron?

> [!success]- Sofort-Kontrolle
> w = (0, 0) − 1 · (−0.25, −0.25) = (0.25, 0.25), b bleibt 0. Beide Gewichte wachsen, darum bekommt die Phishing-Mail 1 im nächsten Schritt ein höheres p.

## Bild
```bild
 Verlust
 0.69 ●
      │ ●
      │   ●●
      │      ●●●●
 0.30 │            ●●●●●●●●●●●●●●  ◀ hier wird es flach
      └──────────────────────────── Schritte (0 … 1000)
```

## Aufgabe
Die 12 Mails (Links, Drängelwörter, fremd) und ihre Labels, 1 = Phishing:
```python
X16 = np.array([[0,0,0],[1,0,0],[2,1,0],[0,1,1],[3,0,0],[1,1,1],[4,3,1],[2,4,1],[5,2,1],[3,3,1],[1,3,1],[3,2,1]], dtype=float)
y16 = np.array([0,0,0,0,0,1,1,1,1,1,1,0], dtype=float)
```

> [!todo] ▶ Tu das: Daten (1 Min)
> Kopier die zwei Zeilen in eine neue Datei `l16_lernen.py`, unter `from ki import *`.

Start mit w = (0, 0, 0), b = 0. Dann 1000 Schritte Gradientenabstieg mit η = 0.1, immer mit allen 12 Mails.
- **K1:** Verlust vor dem ersten Schritt. **K2:** Verlust nach 1000 Schritten.
- **K3:** das gelernte Gewicht für Drängelwörter. **K4:** das gelernte b.
- **K5:** Anteil richtig eingeordneter Mails (p > 0.5 heißt Phishing).

> [!todo] ▶ Tu das: Erstes Grün (2 Min)
> Drucke K1, den Verlust vor dem ersten Schritt, und prüf ihn sofort im Prüfstand. Stimmt deine Vorhersage?

> [!todo] ▶ Tu das: Trainieren (8 Min)
> Schreib die Schleife. Drucke alle 100 Schritte den Verlust: Du siehst ihn fallen. Dann K2 bis K5.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Pro Schritt: p ausrechnen, Gradienten ausrechnen, w und b gleichzeitig verbessern. `neuron` und `log_verlust` hast du schon.

> [!example]- Stufe 2 · Ansatz
> `X16.T @ (p - y16) / 12` ist der Gradient für w. Für K5 vergleichst du `p > 0.5` mit `y16 == 1` und nimmst den Mittelwert der Treffer.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> w = nullen(3); b = 0.0
> K1 = log_verlust(neuron(X16, w, b), y16)
> wiederhole 1000 mal:
>     p = neuron(X16, w, b)
>     w = w - 0.1 * X16.T @ (p - y16) / 12;   b = b - 0.1 * mittelwert(p - y16)
> K2 = verlust danach; K3 = w[1]; K4 = b; K5 = mittelwert((p > 0.5) == (y16 == 1))
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L16 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Verlust am Start | 0.693147 | ± 0.000001 |
| K2 | Verlust nach 1000 Schritten | 0.297645 | ± 0.0001 |
| K3 | Gewicht Drängelwörter | 1.580085 | ± 0.0001 |
| K4 | gelerntes b | -3.476949 | ± 0.0001 |
| K5 | Anteil richtig | 0.833333 | ± 0.000001 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. K5 heißt: 10 von 12 richtig. Zwei Mails passen in kein einfaches Muster, das ist bei echten Daten normal.

> [!interaktiv] neuron
> Auf der Website: Drück erst „Alles auf 0“, dann „Lernen lassen“, und sieh dem Neuron beim Lernen zu. Nach 1000 Schritten hält es an und zeigt den Verlust. Ist es dein K2? http://127.0.0.1:1337/#/l/L16

> [!bug]- Pannenhilfe
> - **Der Verlust steigt:** Im Update steht `+` statt `-`.
> - **K2 ist etwa 0.290:** Du teilst den Gradienten von w nicht durch 12. Die Schritte sind dann 12-mal größer. Nimmt auch b die Summe statt des Mittelwerts, kommt etwa 0.277 heraus.
> - **K2 ist etwa 0.527:** Du aktualisierst b nicht.
> - **`matmul: Input operand 1 has a mismatch`:** `X16 @ (p - y16)` statt `X16.T @ (p - y16)`.

> [!nebenquest]- Nebenquest: Die zwei Querköpfe
> Welche zwei Mails liegen falsch? Drucke ihre Nummern und Merkmale. Würdest du sie als Mensch richtig einordnen?

## Hier geht es weiter
Dein Neuron lernt. Im Bosskampf [[B4 Null-Detektor]] bekommt es 784 Eingänge und lernt, handgeschriebene Nullen zu erkennen.
