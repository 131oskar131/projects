---
kurs: KI von Null
id: L17
titel: Softmax
modul: 5
modulname: Backprop
art: lektion
aufgabe: kaputt machen
minuten: 20
kurzversion: K1, K2, K3
mathe: ja
weiter: L18
---

# L17 Softmax

> [!info] Mission
> Aus drei Punktzahlen werden drei Wahrscheinlichkeiten: Phishing, Spam, harmlos. Dann fütterst du deine Funktion mit riesigen Zahlen, bis sie zerbricht, und reparierst sie.

> [!kurz]- ⚡ 5-Minuten-Version
> Einfache Softmax schreiben, K1 bis K3 prüfen. Das Kaputtmachen später.

## Wozu?
Ein Ziffern-Netz hat 10 Ausgänge, dein Mini-GPT 72. Die Rohwerte (Logits) können alles sein: negativ, riesig, krumm. Softmax macht daraus eine echte Verteilung: alles positiv, Summe 1.

## Formel
```formel
softmax(z)ᵢ = e^(zᵢ) / Σⱼ e^(zⱼ)
Trick: softmax(z) = softmax(z − c) für jede Zahl c.  Nimm c = max(z).
```
Rechenbeispiel mit z = (0, ln 3):
```formel
e^0 = 1,  e^(ln 3) = 3      ->   (1/4, 3/4) = (0.25, 0.75)
mit Trick: z − max = (−ln 3, 0)  ->  (1/3, 1) / (4/3) = (0.25, 0.75)     gleich!
```

> [!warum]- Warum darf man c abziehen?
> e^(zᵢ − c) / Σⱼ e^(zⱼ − c) = e^(−c) · e^(zᵢ) / ( e^(−c) · Σⱼ e^(zⱼ) ). Der Faktor e^(−c) steht oben und unten und kürzt sich weg. Mit c = max(z) ist der größte Exponent 0, also wird kein e^z riesig.

> [!todo] ▶ Tu das: Kopfrechnen (1 Min)
> Was ist softmax(5, 5)? Und softmax(0, 0, 0, 0)?

> [!success]- Sofort-Kontrolle
> softmax(5, 5) = (0.5, 0.5) und softmax(0, 0, 0, 0) = (0.25, 0.25, 0.25, 0.25). Gleiche Logits geben gleiche Wahrscheinlichkeiten, egal wie groß sie sind.

> [!interaktiv] softmax
> Auf der Website schiebst du hier Logits und siehst die Wahrscheinlichkeiten: http://127.0.0.1:1337/#/l/L17

> [!todo] ▶ Tu das: Schieben (1 Min)
> Zieh im Widget alle drei Logits um denselben Betrag hoch. Was passiert mit den Wahrscheinlichkeiten?

## Bild
```bild
 Logits z        e^z        durch die Summe 11.21
 Phishing  2.0 ──▶ 7.39 ──▶ 0.66  ████████████
 Spam      1.0 ──▶ 2.72 ──▶ 0.24  ████
 harmlos   0.1 ──▶ 1.11 ──▶ 0.10  ██
```

## Aufgabe
Schreib `softmax(z)` in deine `ki.py`, erst ohne Trick. Bei einer Matrix rechnet sie Zeile für Zeile.
- **K1, K2, K3:** in `l17_softmax.py` die drei Einträge von `softmax(np.array([2.0, 1.0, 0.1]))`, 6 Stellen.

Syntax (nicht die Lösung):
```python
M = np.array([[1.0, 5.0], [2.0, 3.0]])
M.max(axis=-1, keepdims=True)        # array([[5.], [3.]]): pro Zeile, Form bleibt 2D
np.exp(np.array([1000.0]))           # array([inf]) mit Warnung: zu groß für float64
```

> [!todo] ▶ Tu das: Bauen (3 Min)
> Einfache Softmax schreiben, K1 bis K3 drucken und sofort im Prüfstand prüfen.

> [!vorhersage] Vorhersage (1 Min)
> Was liefert deine Softmax für `np.array([1000.0, 1001.0])`? Tipp, dann probier es aus.

- **K4 (kaputt machen):** Zweiter Eintrag von `softmax(np.array([1000.0, 1001.0]))`. Erst kommt `nan`. Repariere es mit dem Trick.
- **K5:** `softmax(np.array([[1.0, 2.0, 3.0], [1.0, 1.0, 1.0]]))`, Eintrag `[1, 0]`.

> [!todo] ▶ Tu das: Sprengen und reparieren (8 Min)
> Löse den Fehler aus, lies die Warnung, bau den Trick ein. Drucke K4 und K5.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> e^710 ist schon größer als die größte Zahl, die `float64` kennt. Nach dem Trick ist der größte Exponent 0.

> [!example]- Stufe 2 · Ansatz
> Zieh pro Zeile das Maximum ab (`axis=-1, keepdims=True`), dann `np.exp`, dann pro Zeile durch die Summe teilen, wieder mit `keepdims=True`.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion softmax(z):
>     z = z - maximum von z pro zeile (keepdims)
>     e = exp(z)
>     gib e / summe von e pro zeile (keepdims) zurück
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L17 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Phishing | 0.659001 | ± 0.000001 |
| K2 | Spam | 0.242433 | ± 0.000001 |
| K3 | harmlos | 0.098566 | ± 0.000001 |
| K4 | riesige Logits, zweiter Eintrag | 0.731059 | ± 0.000001 |
| K5 | Matrix, Eintrag `[1, 0]` | 0.333333 | ± 0.000001 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. K4 ist dasselbe wie softmax von (0, 1): Nur der Abstand der Logits zählt.

> [!bug]- Pannenhilfe
> - **`RuntimeWarning: overflow encountered in exp` und `nan`:** Das ist der gewollte Bruch. Jetzt den Trick einbauen.
> - **K5 ist 0.070885:** Du teilst durch die Summe der ganzen Matrix statt pro Zeile.
> - **`operands could not be broadcast together with shapes (2,3) (2,)`:** `keepdims=True` fehlt.

> [!nebenquest]- Nebenquest: Temperatur
> Rechne `softmax(z / τ)` für z = (2, 1, 0.1) und τ = 0.5, 1, 2. τ (tau) heißt Temperatur. Was macht ein großes τ? Genau diesen Regler bekommt dein Textgenerator in L40.

## Hier geht es weiter
Dein Netz kann jetzt Wahrscheinlichkeiten ausgeben. In [[L18 Kreuzentropie]] misst du, wie gut sie zur richtigen Antwort passen.
