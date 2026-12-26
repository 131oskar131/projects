---
kurs: KI von Null
id: L46
titel: CNN
modul: 11
modulname: Weltkarte
art: lektion
aufgabe: bauen
minuten: 20
kurzversion: K1
mathe: ja
weiter: L47
---

# L46 CNN

> [!info] Mission
> Bilderkennung mit wenigen Gewichten: Du schiebst einen 3×3-Filter über ein Bild und findest damit eine Kante.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur K1 von Hand rechnen, mit dem Bild und dem Filter unten.

## Wozu?
Dein Ziffern-Netz aus M6 sieht jedes Pixel einzeln. Verschiebst du die Ziffer um ein Pixel, sieht es etwas ganz anderes. Ein CNN (Convolutional Neural Network) schiebt kleine Filter über das ganze Bild. Derselbe Kanten-Finder arbeitet überall, mit denselben 9 Gewichten. In der Forschung werden sogar Schadprogramme als Graustufenbild dargestellt und von CNNs sortiert.

## Bild
```bild
 Bild 6×6          Filter 3×3: senkrechte Kante
 000111            -1  0  1
 000111            -1  0  1
 000111            -1  0  1
 000111
 000111            wandert über das Bild ──▶ Ergebnis ?×?
 000111
```

> [!todo] ▶ Tu das: Kopfrechnen (2 Min)
> Leg den Filter auf Zeile 0 bis 2 und Spalte 1 bis 3 des Bildes. Multipliziere jedes Feld mit dem Filterwert darüber und addiere alles. Das ist **K1**. Trag ihn sofort in den Prüfstand ein.

## Formel
```formel
aus[i, j] = Σₐ Σ_b bild[i + a, j + b] · filter[a, b]          Ausgabegröße = n − k + 1
```
Rechenbeispiel: Ein 28×28-Bild mit einem 3×3-Filter ergibt 28 − 3 + 1 = 26, also 26×26 Werte.

> [!vorhersage] Vorhersage (1 Min)
> Der 3×3-Filter wandert über das 6×6-Bild. Wie viele Zeilen hat das Ergebnis? Und wo wird es groß?

## Aufgabe
In `l46_cnn.py`: `img` ist 6×6 aus Nullen, die Spalten 3 bis 5 sind 1. `ker` ist der Filter aus dem Bild. Fülle mit einer Doppelschleife das Ergebnis `aus`, Größe nach der Formel.
- **K1:** `aus[0, 1]`. **K2:** Summe von `aus`. **K3:** Anzahl der Zeilen von `aus`.
- **K4:** Wie viele Gewichte hätte eine normale Schicht von 36 Eingängen auf 16 Ausgänge, ohne Bias? Der Filter hat 9.

Syntax (nicht die Lösung):
```python
img[:, 3:] = 1               # alle Zeilen, ab Spalte 3
a[1:4, 2:5]                  # 3×3-Ausschnitt: Zeilen 1 bis 3, Spalten 2 bis 4
np.sum(a * b)                # elementweise mal, dann alles addieren
```

> [!todo] ▶ Tu das: Faltung bauen (8 Min)
> Schreib die Doppelschleife und drucke `aus`, dazu K2 und K3. Wo leuchtet die Kante?

## Hinweise

> [!tip]- Stufe 1 · Tipp
> `aus[i, j]` gehört zum 3×3-Ausschnitt, der bei Zeile i und Spalte j beginnt.

> [!example]- Stufe 2 · Ansatz
> Zwei Schleifen über i und j, je von 0 bis 3. Darin `img[i:i + 3, j:j + 3] * ker` und dann summieren. K4 ist eine Multiplikation.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> img = nullen(6, 6);  img[:, 3:] = 1;  ker = [[-1, 0, 1]] dreimal untereinander
> aus = nullen(4, 4)
> für i in 0..3, für j in 0..3:  aus[i, j] = summe(img[i:i+3, j:j+3] · ker)
> K1 = aus[0, 1];  K2 = summe(aus);  K3 = zeilen(aus);  K4 = 36 · 16
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L46 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | aus[0, 1] | 3.0 | ± 0.000001 |
| K2 | Summe von aus | 24.0 | ± 0.000001 |
| K3 | Zeilen von aus | 4 | exakt |
| K4 | Gewichte einer normalen Schicht | 576 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Der Filter schlägt nur dort an, wo links dunkel und rechts hell ist. 9 Gewichte statt K4, und er funktioniert an jeder Stelle des Bildes.

> [!bug]- Pannenhilfe
> - **K1 ist -3.0:** Dein Filter ist gespiegelt. Links steht -1, rechts 1.
> - **`operands could not be broadcast together with shapes (3,2) (3,3)`:** Deine Schleife läuft bis 4. Für 6 − 3 + 1 = 4 Positionen reicht 0 bis 3.
> - **K3 ist 6:** Du hast `aus` so groß wie das Bild angelegt.

> [!nebenquest]- Nebenquest: Echte Ziffer
> Lass deinen Filter über `Xtr[0].reshape(28, 28)` laufen. Das Ergebnis ist 26×26. Zeig es mit `ascii_bild(aus, schwelle=0.5)`: Die linken Kanten senkrechter Striche leuchten, denn dort ist es links dunkel und rechts hell.

## Hier geht es weiter
Bilder durchsucht ein CNN mit Filtern. Texte las man vor dem Transformer anders: In [[L47 RNN]] sagst du voraus, wie schnell ein Netz mit Gedächtnis vergisst.
