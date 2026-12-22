---
kurs: KI von Null
id: L07
titel: Kettenregel
modul: 2
modulname: Mathe
art: lektion
aufgabe: bauen
minuten: 20
kurzversion: K1, K4
mathe: ja
weiter: L08
---

# L07 Kettenregel

> [!info] Mission
> Du leitest eine verschachtelte Funktion zweimal ab: einmal mit der Kettenregel, einmal mit deinem Messgerät aus L06. Beide Zahlen müssen gleich sein.

> [!kurz]- ⚡ 5-Minuten-Version
> `sigmoid` schreiben, K1 drucken. K4 mit Stift und Papier.

## Wozu?
Ein neuronales Netz ist eine lange Kette von Funktionen. Backpropagation ist nichts anderes als die Kettenregel, Glied für Glied von hinten nach vorn. Was du heute rechnest, macht dein Netz später millionenfach.

## Formel
```formel
( f(g(x)) )'  =  f'(g(x)) · g'(x)          außen abgeleitet mal innen abgeleitet
σ(z) = 1 / (1 + e^(−z))        σ'(z) = σ(z) · (1 − σ(z))
```
Rechenbeispiel mit h(x) = (2x + 1)² bei x = 1:
```formel
außen: u² -> 2u = 2·(2·1 + 1) = 6        innen: 2x + 1 -> 2
h'(1) = 6 · 2 = 12
```

> [!warum]- Warum gilt σ'(z) = σ(z) · (1 − σ(z))? Kettenregel als Beweis
> Schreib σ(z) = u⁻¹ mit u = 1 + e^(−z).
> - außen: (u⁻¹)' = −u⁻²
> - innen: u' = −e^(−z)
> - zusammen: σ'(z) = −u⁻² · (−e^(−z)) = e^(−z) / (1 + e^(−z))² = 1/(1 + e^(−z)) · e^(−z)/(1 + e^(−z))
>
> Der erste Faktor ist σ(z). Der zweite ist 1 − σ(z), denn 1 − 1/(1 + e^(−z)) = e^(−z)/(1 + e^(−z)). Probe bei z = 0: σ = 0.5, also σ' = 0.25.

> [!todo] ▶ Tu das: Papier (3 Min)
> Rechne von Hand die Ableitung von (x² + 1)³ an der Stelle x = 1. Das ist K4. Trag sie gleich in den Prüfstand ein.

## Bild
```bild
 x ──▶ [ 3x + 1 ] ──z──▶ [ σ ] ──▶ y
        innen: 3          außen: σ(z)(1−σ(z))
 dy/dx = σ(z)·(1−σ(z)) · 3
```

## Aufgabe
Schreib `sigmoid(z)` in deine `ki.py`. Sie soll für eine Zahl und für ein ganzes Array funktionieren. Dann in `l07_kette.py`:
- **K1:** σ(2.5), 6 Stellen.
- **K2:** Ableitung von y = σ(3x + 1) bei x = 0.5, mit der Kettenregel gerechnet.
- **K3:** Dieselbe Ableitung mit `num_ableitung` gemessen, 8 Stellen.
- **K4:** Deine Papier-Rechnung von oben.

Syntax (nicht die Lösung):
```python
np.exp(np.array([0.0, 1.0]))   # array([1.        , 2.71828183])
math.exp(1.0)                  # nur für einzelne Zahlen
```

> [!todo] ▶ Tu das: Bauen (8 Min)
> Schreib `sigmoid`, rechne K1 bis K3 und vergleiche K2 mit K3.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Bei x = 0.5 ist das Innere 3·0.5 + 1 = 2.5. Deshalb hängt K2 mit K1 zusammen.

> [!example]- Stufe 2 · Ansatz
> K2 = σ(2.5) · (1 − σ(2.5)) · 3. Für K3 gibst du `num_ableitung` eine Funktion, die σ(3x + 1) ausrechnet.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion sigmoid(z): gib 1 / (1 + e hoch -z) zurück   (mit np.exp)
> s = sigmoid(2.5) -> K1
> K2 = s * (1 - s) * 3
> K3 = num_ableitung(funktion x: sigmoid(3x + 1), 0.5), auf 8 stellen
> K4 = 3 * (1² + 1)² * 2 * 1
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L07 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | σ(2.5) | 0.924142 | ± 0.000001 |
| K2 | Kettenregel, Ableitung bei 0.5 | 0.210311 | ± 0.000001 |
| K3 | gemessen mit `num_ableitung` | 0.21031115 | ± 0.0000001 |
| K4 | Ableitung von (x² + 1)³ bei 1 | 24 | ± 0.000001 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. K2 und K3 sind fast gleich: Rechnung und Messung bestätigen sich.

> [!bug]- Pannenhilfe
> - **K1 ist 0.075858:** Du hast `e^(+z)` statt `e^(−z)` gerechnet. Das ist 1 − σ(2.5).
> - **K2 dreimal zu klein:** Die innere Ableitung 3 fehlt.
> - **`TypeError: only length-1 arrays can be converted`:** Du nutzt `math.exp` mit einem Array. In `sigmoid` immer `np.exp`.

> [!nebenquest]- Nebenquest: Die Glocke
> Drucke σ'(z) für z = −6, −3, 0, 3, 6. Wo ist die Ableitung am größten? Was heißt das für ein Neuron, das sehr sicher ist?

## Hier geht es weiter
Kette geknackt. In [[L08 Gradient]] hat eine Funktion mehrere Regler gleichzeitig, und du misst die Steigung für jeden einzeln.
