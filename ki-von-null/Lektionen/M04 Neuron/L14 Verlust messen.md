---
kurs: KI von Null
id: L14
titel: Verlust messen
modul: 4
modulname: Neuron
art: lektion
aufgabe: bauen
minuten: 20
kurzversion: K3, K2
mathe: ja
weiter: L15
---

# L14 Verlust messen

> [!info] Mission
> Du baust ein Fehlermaß, das hart bestraft, wenn dein Neuron sicher ist und trotzdem falsch liegt.

> [!kurz]- ⚡ 5-Minuten-Version
> 1. Schreib `log_verlust(p, y)` in deine `ki.py`, mit der Begrenzung aus dem Abschnitt „Formel“.
> 2. **K3:** das faule Modell, p = 0.5 für drei Mails mit den Labels y = (1, 0, 1).
> 3. **K2:** `log_verlust(np.array([1.0, 0.0]), np.array([0, 1]))`, zweimal sicher und falsch.
>
> K1 mit deinem Neuron aus L13 machst du beim nächsten Mal.

## Wozu?
Lernen braucht eine Zahl, die sagt: so schlecht bist du gerade. Diese Zahl heißt Verlust. Die KI dreht ihre Gewichte so, dass der Verlust sinkt. Ohne Verlust kein Lernen.

## Formel
```formel
Für eine Mail mit Label y (1 = Phishing, 0 = harmlos) und Vorhersage p:
ℓ = −( y·ln(p) + (1 − y)·ln(1 − p) )
Verlust L = Mittelwert von ℓ über alle Mails        vorher p auf [1e−12, 1 − 1e−12] begrenzen
```
Rechenbeispiel mit p = 0.9:
```formel
y = 1:  ℓ = −ln(0.9) = 0.105361      fast richtig, kleine Strafe
y = 0:  ℓ = −ln(0.1) = 2.302585      sicher und falsch, große Strafe
```

> [!vorhersage] Vorhersage (1 Min)
> Ein faules Modell sagt bei jeder Mail p = 0.5. Wie groß ist sein Verlust? Tipp: Es ist egal, ob y = 0 oder y = 1 ist.

## Bild
```bild
 ℓ │█
   │█
   │██                     Strafe für y = 1:  ℓ = −ln(p)
   │ ███
   │    █████
   │         ████████████▁▁▁▁
   └──────────────────────────── p
   0                          1
```

## Aufgabe
Schreib in deine `ki.py` die Funktion `log_verlust(p, y)` mit der Begrenzung aus der Formel.

Dann in `l14_verlust.py`:
- **K1:** Verlust deines Neurons aus L13 für die Mails A, B, C mit den Labels y = (1, 0, 1).
- **K2:** `log_verlust(np.array([1.0, 0.0]), np.array([0, 1]))`, 4 Stellen. Zweimal sicher und falsch.
- **K3:** Verlust des faulen Modells mit p = 0.5 für alle drei Mails.

Syntax (nicht die Lösung):
```python
np.log(np.array([1.0, 0.25]))                # array([ 0.        , -1.38629436])
np.clip(np.array([0.0, 2.0]), 0.1, 1.0)      # array([0.1, 1. ])
```

> [!todo] ▶ Tu das: Bauen, Teil 1 (2 Min)
> Schreib `log_verlust`. Rechne zuerst K3, das faule Modell, und prüf ihn sofort im Prüfstand. Stimmt er mit deiner Vorhersage?

> [!todo] ▶ Tu das: Bauen, Teil 2 (6 Min)
> Drucke K2, dann K1 mit deinem Neuron und den Mails aus L13.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Die Formel funktioniert für ganze Arrays auf einmal. Am Ende brauchst du einen Mittelwert.

> [!example]- Stufe 2 · Ansatz
> Erst `p = np.clip(p, 1e-12, 1 - 1e-12)`. Ohne Begrenzung wird `log(0)` zu minus unendlich, und K2 wäre `inf`.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion log_verlust(p, y):
>     p = begrenzen auf 1e-12 bis 1 - 1e-12
>     gib mittelwert von -(y * ln(p) + (1 - y) * ln(1 - p)) zurück
> K1 = log_verlust(neuron(X, w, b), y);  K2 = siehe aufgabe;  K3 = log_verlust(drei mal 0.5, y)
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L14 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Verlust deines Neurons | 0.253459 | ± 0.000001 |
| K2 | sicher und falsch | 27.631 | ± 0.001 |
| K3 | faules Modell mit p = 0.5 | 0.693147 | ± 0.000001 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Merk dir K3: So groß ist der Verlust, wenn ein Modell gar nichts weiß. Du siehst diese Zahl noch oft.

> [!bug]- Pannenhilfe
> - **K2 ist `inf` oder `RuntimeWarning: divide by zero encountered in log`:** Die Begrenzung fehlt.
> - **K1 ist 0.760376:** Du hast summiert statt gemittelt.
> - **K1 ist negativ:** Das Minus vor der Klammer fehlt.

> [!nebenquest]- Nebenquest: Wie hart ist die Strafe?
> Rechne −ln(p) für p = 0.1, 0.01, 0.001 und 0.0001. Um wie viel wächst die Strafe jedes Mal, wenn p zehnmal kleiner wird?

## Hier geht es weiter
Jetzt weißt du, wie falsch das Neuron liegt. In [[L15 Gradientenabstieg]] lernst du, wie man den Verlust Schritt für Schritt kleiner macht.
