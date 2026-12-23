---
kurs: KI von Null
id: L53
titel: RLHF
modul: 11
modulname: Weltkarte
art: lektion
aufgabe: bauen
minuten: 25
kurzversion: K1, K2
mathe: ja
weiter: L54
---

# L53 RLHF

> [!info] Mission
> Chat-Assistenten wurden mit menschlichen Bewertungen nachtrainiert. Du baust die zwei Kernideen im Kleinen: ein Belohnungsmodell und Best-of-n.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur K1 und K2 mit `math` rechnen.

## Wozu?
Ein Sprachmodell kann vieles schreiben, aber was davon wollen Menschen lesen? Bei RLHF (Reinforcement Learning from Human Feedback) vergleichen Menschen Antwortpaare. Ein Belohnungsmodell lernt daraus Punkte r für jede Antwort. InstructGPT (2022) wurde so trainiert. Die einfachste Nutzung: n Antworten erzeugen und die mit den meisten Punkten nehmen.

## Formel
```formel
P(A besser als B) = σ(r_A − r_B) = 1 / (1 + e^−(r_A − r_B))          Verlust = −ln P
```
Rechenbeispiel: Gleiche Punkte, r_A = r_B. Dann ist P = σ(0) = 0.5 und der Verlust ln 2 ≈ 0.693.

> [!todo] ▶ Tu das: Belohnungsmodell (4 Min)
> Menschen fanden Antwort A besser. Das Belohnungsmodell gibt r_A = 1.2 und r_B = 0.4. **K1:** P(A besser als B). **K2:** der Verlust. Prüf beide sofort im Prüfstand.

## Bild
```bild
 FAUST: ──▶ GPT ──▶ 8 Texte ──▶ Belohnung je Text ──▶ den besten behalten
                     Text 1: ?   Text 2: ?   …   Text 8: ?   ◀ der höchste gewinnt
```

## Aufgabe
Best-of-8 mit einer einfachen Belohnung: dem Anteil echter Wörter. `woerter(s)` kommt in `ki.py` und trennt einen Text an allen Zeichen, die keine Buchstaben sind. Der Wortschatz ist die Menge aller Wörter im Faust-Trainingstext. Nimm dafür den Text selbst, nicht das Array mit den Zeichennummern.

Syntax (nicht die Lösung):
```python
"".join(c if c.isalpha() else " " for c in "Ach, Gott!").split()   # ['Ach', 'Gott']
"Ach" in {"Ach", "Gott"}                                           # True
```

> [!todo] ▶ Tu das: Belohnung (4 Min)
> Bau `woerter`, den Wortschatz und `belohnung(text)`. Test: `belohnung("Habe nun, ach! Qwertz")` ergibt 0.75, denn drei von vier Wörtern stehen im Wortschatz.

Dann Best-of-8:
- 8 Texte mit je 150 Zeichen nach „FAUST:“ plus Zeilenumbruch, Temperatur 1.0, ohne Top-k, alle mit demselben `rng = np.random.default_rng(3)`. Bewerte jeden Text samt Anfang.
- **K3:** höchste Belohnung. **K4:** mittlere Belohnung. **K5:** K3 − K4.

> [!todo] ▶ Tu das: Best-of-8 (6 Min)
> Bau die Schleife über 8 Texte, drucke K3 bis K5 und prüf sie. Lies den besten und den schlechtesten Text.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Belohnung = Anzahl der Wörter, die im Wortschatz stehen, geteilt durch alle Wörter des Texts. Bewerte den ganzen Text, mit „FAUST:“.

> [!example]- Stufe 2 · Ansatz
> `wortschatz = set(woerter(text[:n]))`. Teile durch `max(1, len(w))`, falls ein Text kein Wort enthält. Den rng erzeugst du einmal vor der Schleife.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> K1 = 1 / (1 + exp(−(1.2 − 0.4)));  K2 = −ln(K1)
> wortschatz = menge(woerter(trainingstext));  rng = default_rng(3);  r = []
> 8 mal: t = dekodiere(generiere(p, kodiere("FAUST:\n", stoi), 150, 2, 4, 64, 1.0, 0, rng), itos);  r anhängen(belohnung(t))
> K3 = max(r);  K4 = mittelwert(r);  K5 = K3 − K4
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L53 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | P(A besser als B) | 0.689974 | ± 0.000001 |
| K2 | Verlust | 0.371101 | ± 0.000001 |
| K3 | höchste Belohnung | 0.45 … 0.85 | Bereich |
| K4 | mittlere Belohnung | 0.38 … 0.70 | Bereich |
| K5 | Vorsprung des besten Texts | 0.03 … 0.25 | Bereich |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Der beste von 8 Texten hat spürbar mehr echte Wörter als der Durchschnitt. Echtes RLHF geht weiter: Es ändert die Gewichte, damit gute Antworten von selbst wahrscheinlicher werden.

> [!bug]- Pannenhilfe
> - **K2 ist negativ:** Du hast ln statt −ln genommen.
> - **K5 ist 0:** Du erzeugst den rng in der Schleife jedes Mal neu. Dann sind alle 8 Texte gleich.
> - **`ZeroDivisionError`:** Ein Text hat kein einziges Wort. Teile durch `max(1, len(w))`.
> - **`AttributeError: 'numpy.int64' object has no attribute 'isalpha'`:** Du hast `woerter` das Zahlen-Array `tr` gegeben. Nimm den Text als String.

> [!nebenquest]- Nebenquest: Belohnung austricksen
> Erzeuge mit Temperatur 0.1 und miss die Belohnung. Steigt sie? Ist der Text dadurch lesenswerter? Wenn ein Modell die Belohnung austrickst statt besser zu werden, heißt das Reward Hacking.

## Hier geht es weiter
Ein Modell kann viele echte Wörter schreiben und trotzdem Unsinn erzählen. In [[L54 Halluzinationen]] sagst du voraus, wie viel dein GPT erfindet.
