---
kurs: KI von Null
id: L18
titel: Kreuzentropie
modul: 5
modulname: Backprop
art: lektion
aufgabe: vorhersagen
minuten: 20
kurzversion: K1, K4
mathe: ja
weiter: L19
---

# L18 Kreuzentropie

> [!info] Mission
> Du baust das Fehlermaß für viele Klassen, samt seiner Ableitung. Ab jetzt trainiert jedes Netz im Kurs damit, auch dein Mini-GPT.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur den Verlust (ohne Ableitung): K1 und K4.

## Wozu?
L14 war für Ja/Nein. Kreuzentropie ist dasselbe für viele Klassen: Sie schaut nur auf die Wahrscheinlichkeit der richtigen Antwort. Ihre Ableitung ist verblüffend einfach.

## Formel
```formel
p = softmax(z) pro Zeile        y = richtige Klasse (ganze Zahl) pro Zeile, n Zeilen
L = −(1/n) · Σᵢ ln( p[i, yᵢ] )
∂L/∂z = ( p − one_hot(y) ) / n
```
Rechenbeispiel mit einer Zeile z = (0, ln 3) und y = 1:
```formel
p = (0.25, 0.75)       L = −ln(0.75) = 0.287682
∂L/∂z = ( 0.25 − 0 , 0.75 − 1 ) / 1 = (0.25, −0.25)
```

> [!warum]- Warum p − one_hot?
> Für eine Zeile mit richtiger Klasse y gilt L = −ln p_y = −ln( e^(z_y) / Σⱼ e^(zⱼ) ) = −z_y + ln Σⱼ e^(zⱼ).
> - Ableitung des ersten Teils nach z_k: −1, wenn k = y, sonst 0.
> - Ableitung des zweiten Teils nach z_k: e^(z_k) / Σⱼ e^(zⱼ) = p_k (Kettenregel mit ln).
> - Zusammen: ∂L/∂z_k = p_k − [k = y]. Die Klammer [k = y] ist 1, wenn k = y, sonst 0. Das ist one_hot(y).
>
> Der Faktor 1/n kommt vom Mittelwert über n Zeilen.

> [!todo] ▶ Tu das: Kopfrechnen (1 Min)
> Wie groß ist L, wenn die richtige Klasse p = 1 bekommt? Und wenn sie p = 0.5 bekommt?

> [!success]- Sofort-Kontrolle
> p = 1: L = −ln 1 = 0, kein Fehler. p = 0.5: L = −ln 0.5 ≈ 0.693. Je unsicherer die richtige Klasse, desto größer der Verlust.

> [!vorhersage] Vorhersage (1 Min)
> Ein Netz, das nichts weiß, gibt allen 10 Ziffern dieselbe Wahrscheinlichkeit. Wie groß ist sein Verlust? Und: Welches Vorzeichen hat ∂L/∂z bei der richtigen Klasse?

## Bild
```bild
 Logits ──softmax──▶ p = (0.66, 0.24, 0.10)      richtig: Klasse 0
 Ableitung:          p − (1, 0, 0) = (−0.34, +0.24, +0.10)
                       ▲ richtige Klasse: hochschieben    ▲ falsche: runterschieben
```

## Aufgabe
Schreib in deine `ki.py` die Funktion `kreuzentropie(logits, y)`. Sie gibt den mittleren Verlust und die Ableitung nach den Logits zurück.

> [!todo] ▶ Tu das: Gerüst (1 Min)
> Leg `l18_kreuz.py` an mit `logits = np.array([[2.0, 1.0, 0.1], [0.5, 2.5, 0.0]])` und `y = np.array([0, 2])`. Drucke `softmax(logits)`. Erwartet in der ersten Zeile: `0.659001 0.242433 0.098566`, wie in L17.

Dann:
- **K1:** der Verlust. **K2:** Ableitung an der Stelle `[1, 2]`. **K3:** Ableitung an `[0, 1]`.
- **K4:** Verlust für `np.zeros((1, 10))` mit `y = [3]`.

Syntax (nicht die Lösung):
```python
p = np.array([[0.1, 0.9], [0.8, 0.2]])
p[np.arange(2), np.array([1, 0])]       # array([0.9, 0.8]): pro Zeile die gewählte Spalte
d = p.copy(); d[0, 1] -= 1.0            # Kopie ändern, Original bleibt
```

> [!todo] ▶ Tu das: Bauen, Teil 1 (3 Min)
> Erst nur der Verlust, die Ableitung kommt in Teil 2: Drucke K1 und K4 und prüf sie sofort im Prüfstand. Stimmt deine Vorhersage?

> [!todo] ▶ Tu das: Bauen, Teil 2 (7 Min)
> Jetzt die Ableitung: K2 und K3. Stimmt dein Vorzeichen?

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Du brauchst nur die Wahrscheinlichkeit der richtigen Klasse jeder Zeile. Die Syntax oben holt genau die.

> [!example]- Stufe 2 · Ansatz
> Ableitung: Kopie von p, an der richtigen Stelle jeder Zeile 1 abziehen, alles durch n teilen. Für Sicherheit gegen ln(0): `np.log(… + 1e-300)`.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion kreuzentropie(logits, y):
>     n = anzahl zeilen; p = softmax(logits)
>     verlust = -mittelwert von ln(p[0..n-1, y] + 1e-300)
>     d = kopie von p; d[0..n-1, y] -= 1; d = d / n
>     gib verlust, d zurück
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L18 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Verlust für 2 Zeilen | 1.556882 | ± 0.000001 |
| K2 | Ableitung `[1, 2]` | -0.466287 | ± 0.000001 |
| K3 | Ableitung `[0, 1]` | 0.121216 | ± 0.000001 |
| K4 | ahnungsloses Netz, 10 Klassen | 2.302585 | ± 0.000001 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. K4 = ln(10): Diese Zahl siehst du am Start jedes Ziffern-Trainings. Steht sie da, ist dein Netz richtig aufgesetzt.

> [!bug]- Pannenhilfe
> - **K1 ist 3.113764:** Du summierst statt zu mitteln.
> - **K2 ist -0.932575:** Du hast die Ableitung nicht durch n geteilt.
> - **`IndexError: arrays used as indices must be of integer type`:** y besteht aus Kommazahlen. `np.array([0, 2])` ohne Punkt, oder `y.astype(int)`.

> [!nebenquest]- Nebenquest: Zwei Klassen
> Prüf: `softmax(np.array([0.0, z]))[1]` ist dasselbe wie `sigmoid(z)`. Kreuzentropie mit zwei Klassen ist also genau dein `log_verlust` aus L14.

## Hier geht es weiter
Verlust und seine Ableitung stehen. In [[L19 Lineare Schicht]] baust du die Schicht, die diese Ableitung nach hinten weiterreicht.
