---
kurs: KI von Null
id: L13
titel: Das erste Neuron
modul: 4
modulname: Neuron
art: lektion
aufgabe: vorhersagen
minuten: 20
kurzversion: K1
mathe: ja
weiter: L14
---

# L13 Das erste Neuron

> [!info] Mission
> Du baust ein künstliches Neuron, das bei einer Mail sagt: „Phishing, zu 94 %.“ Vorher sagst du selbst voraus, welche Mail es erwischt.

> [!kurz]- ⚡ 5-Minuten-Version
> `neuron` schreiben, nur K1 für Mail A prüfen.

## Wozu?
Ein Neuron ist der kleinste Baustein jeder KI. Es nimmt ein paar Zahlen, gewichtet jede, addiert und macht daraus mit σ aus L07 eine Wahrscheinlichkeit. Dein Mini-GPT besteht am Ende aus Tausenden solcher Rechnungen.

## Bild
```bild
 x₁ Links ─────── w₁ = 0.8 ──╮
 x₂ Drängelwörter ─ w₂ = 1.2 ──┼──▶ Σ + b ──z──▶ σ ──▶ p = Phishing-Wahrscheinlichkeit
 x₃ Absender fremd ─ w₃ = 2.0 ──╯      b = −6
```

> [!vorhersage] Vorhersage (1 Min)
> Mail A: 4 Links, 3 Drängelwörter („sofort“, „gesperrt“), fremder Absender. Mail B: 0, 1, bekannt. Mail C: 2, 2, fremd. Ordne die drei nach Gefahr. Schätz p für Mail C.

## Formel
```formel
z = w₁·x₁ + w₂·x₂ + w₃·x₃ + b  =  w · x + b          p = σ(z)
Viele Mails auf einmal (eine Mail pro Zeile von X):   p = σ(X · w + b)
```
Rechenbeispiel Mail D mit x = (1, 1, 0):
```formel
z = 0.8·1 + 1.2·1 + 2.0·0 − 6 = −4          p = σ(−4) = 0.017986      fast sicher harmlos
```

> [!interaktiv] neuron
> Auf der Website drehst du hier an Reglern: http://127.0.0.1:1337/#/l/L13

> [!todo] ▶ Tu das: Regler (2 Min)
> Stell im Widget „Mail A“ ein. Dreh dann w₃ (fremder Absender) auf 0. Wie tief fällt die Wahrscheinlichkeit?

> [!success]- Sofort-Kontrolle
> Von etwa 94 % auf etwa 69 %. Mit w₃ = 0 fällt der Beitrag 2.0 · 1 weg, z sinkt von 2.8 auf 0.8, und σ(0.8) ≈ 0.69.

## Aufgabe
Schreib in deine `ki.py` die Funktion `neuron(X, w, b)`. X hat eine Mail pro Zeile, die Funktion gibt für jede Mail p zurück.

Dann in `l13_neuron.py` mit den Mails A, B, C als Zeilen von X, w = (0.8, 1.2, 2.0) und b = −6:
- **K1, K2, K3:** p für Mail A, B und C, je 6 Stellen.
- **K4:** der Buchstabe der verdächtigsten Mail, per Code bestimmt.

Syntax (nicht die Lösung):
```python
M = np.array([[1.0, 2.0], [3.0, 4.0]]); v = np.array([10.0, 1.0])
M @ v                    # array([12., 34.]): eine Zahl pro Zeile
"ABC"[2]                 # 'C'
```

> [!todo] ▶ Tu das: Bauen, Teil 1 (3 Min)
> Schreib `neuron`, drucke K1 für Mail A und prüf ihn sofort im Prüfstand.

> [!todo] ▶ Tu das: Bauen, Teil 2 (6 Min)
> Drucke K2 bis K4. Lag deine Vorhersage richtig?

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Matrix mal Vektor liefert pro Zeile eine Zahl: genau das z jeder Mail.

> [!example]- Stufe 2 · Ansatz
> `X @ w + b`, dann `sigmoid` aus L07. Es arbeitet mit ganzen Arrays. Für K4 liefert `np.argmax` die Stelle des größten p.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion neuron(X, w, b): gib sigmoid(X @ w + b) zurück
> X = matrix mit zeilen A, B, C (kommazahlen)
> p = neuron(X, w, b) -> K1 = p[0], K2 = p[1], K3 = p[2]
> K4 = "ABC"[stelle des maximums von p]
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L13 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | p für Mail A (4, 3, 1) | 0.942676 | ± 0.000001 |
| K2 | p für Mail B (0, 1, 0) | 0.008163 | ± 0.000001 |
| K3 | p für Mail C (2, 2, 1) | 0.5 | ± 0.000001 |
| K4 | verdächtigste Mail | "A" | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Wie nah lag deine Schätzung für Mail C?

> [!bug]- Pannenhilfe
> - **K3 ist genau 0.5:** Kein Fehler. Bei Mail C ist z genau 0, das Neuron ist unentschieden.
> - **K1 ist 0.768525:** Du hast `w @ X` gerechnet. Bei 3 × 3 läuft das ohne Fehlermeldung, rechnet aber spaltenweise. Richtig ist `X @ w`.
> - **`TypeError: only length-1 arrays can be converted`:** In `sigmoid` steckt `math.exp`. Nimm `np.exp`.
> - **K4 zeigt `0` statt `A`:** Du druckst die Stelle. Hol den Buchstaben mit `"ABC"[…]`.

> [!nebenquest]- Nebenquest: Dein Spam-Ordner
> Nimm eine echte Mail aus deinem Spam-Ordner, zähl ihre drei Merkmale und frag dein Neuron. Liegt es richtig?

## Hier geht es weiter
Dein Neuron rät, aber wie falsch liegt es? In [[L14 Verlust messen]] gibst du ihm ein Fehlermaß.
