---
kurs: KI von Null
id: L23
titel: Initialisierung
modul: 6
modulname: Ziffern
art: lektion
aufgabe: kaputt machen
minuten: 20
kurzversion: K1
mathe: ja
weiter: L24
---

# L23 Initialisierung

> [!info] Mission
> Du startest dein Netz dreimal: mit lauter Nullen, mit riesigen Zufallszahlen und mit den richtigen Startwerten. Zwei davon gehen kaputt.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur die Nullen-Variante: K1.

## Wozu?
Sind alle Startwerte gleich, lernen alle Neuronen dasselbe. Sind sie zu groß, explodieren die Werte von Schicht zu Schicht. Die He-Initialisierung hält sie in jeder Schicht etwa gleich groß.

## Formel
```formel
He:  W = Zufallszahl aus N(0, 1) · √(2 / din),   b = 0
N(0, 1): Mittelwert 0, Streuung 1.   din = Eingänge
Grund: Var(z) ≈ din · Var(w) · E[x²], und ReLU halbiert.
Mit Var(w) = 2/din bleibt Var(z) konstant.
```

> [!warum]- E, Var und Streuung
> E[x²] ist der Erwartungswert von x², praktisch der Mittelwert (Schule: E(X)). Var(X) = E[X²] − E[X]² ist die Varianz (Schule: V(X)). Streuung heißt Standardabweichung: √Var.

Rechenbeispiel:
```formel
Schicht 1:  din = 784  ->  √(2/784) = 0.0505        Schicht 2:  din = 128  ->  √(2/128) = 0.125
```

> [!warum]- Varianz-Regeln: Woher kommt √(2 / din)?
> Drei Regeln für unabhängige Zufallszahlen:
> - Var(X + Y) = Var(X) + Var(Y). Also hat eine Summe aus din gleichartigen Teilen die din-fache Varianz. Das gilt auch für die wᵢ·xᵢ, obwohl Nachbarpixel zusammenhängen: Die wᵢ sind unabhängig mit Mittelwert 0, darum ist E[wᵢxᵢ · wⱼxⱼ] = E[wᵢ] · E[wⱼ] · E[xᵢxⱼ] = 0 für i ≠ j.
> - Var(w · x) = Var(w) · E[x²], wenn E[w] = 0 ist. Denn E[w·x] = E[w]·E[x] = 0 und E[w²x²] = E[w²]·E[x²] = Var(w)·E[x²]. Damit gilt für z = Σ wᵢ·xᵢ: Var(z) = din · Var(w) · E[x²].
> - ReLU lässt von einem um 0 symmetrischen z nur die positive Hälfte durch: E[relu(z)²] = E[z²] / 2 = Var(z) / 2. Wegen E[z] = 0 ist E[z²] = Var(z).
>
> Die nächste Schicht bekommt also E[x²] = Var(z) / 2. Mit Var(w) = 2 / din wird Var(z) = din · (2 / din) · E[x²] = 2 · E[x²], und nach ReLU wieder E[x²]. Die Größe bleibt von Schicht zu Schicht gleich. Die Wurzel kommt daher, dass rng.normal eine Standardabweichung will, nicht die Varianz.

> [!todo] ▶ Tu das: Kopfrechnen (1 Min)
> Welchen Faktor bekommt eine Schicht mit nur 2 Eingängen? Und eine mit 200?

> [!success]- Sofort-Kontrolle
> √(2/2) = 1 und √(2/200) = √0.01 = 0.1. Viele Eingänge, kleine Startgewichte: So bleibt die Summe gleich groß.

> [!vorhersage] Vorhersage (1 Min)
> Alle Gewichte 0. Was gibt die versteckte Schicht aus? Welchen Gradienten bekommt dann W1? Lernt das Netz überhaupt?

## Bild
```bild
 Streuung der Werte nach Schicht 1 (1000 Bilder)
 null:   ▏ 0            alle Neuronen gleich, nichts fließt
 He:     ███ 0.27       gesund
 gross:  ██████████████████████████████████████████████ 5.3
         Logits streuen um 66, Verlust am Start 120
```

## Aufgabe
Erweitere `mlp_init(rng, groessen, art="he")` in deiner `ki.py`: `"null"` setzt alle W auf 0, `"gross"` lässt den Faktor weg.

In `l23_init.py` für jede Art: neues `rng = np.random.default_rng(0)`, Netz [784, 128, 10], 300 Schritte mit lr = 0.1 (`max_schritte=300`), dann Verlust auf den ersten 1000 Validierungsbildern:
- **K1:** `"null"`. **K2:** `"gross"`. **K3:** `"he"`.

Syntax (nicht die Lösung):
```python
def f(a, art="he"): return a * (2 if art == "he" else 1)
f(3), f(3, art="null")          # (6, 3)
```

> [!todo] ▶ Tu das: Kaputt machen, Teil 1 (4 Min)
> Erweitere `mlp_init`. Lass den Lauf „null“ laufen, drucke K1 und prüf ihn sofort im Prüfstand.

> [!todo] ▶ Tu das: Kaputt machen, Teil 2 (7 Min)
> Jetzt „gross“ und „he“ für K2 und K3.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Für die drei Läufe brauchst du nur eine Schleife über die drei Namen. `trainiere` aus L22 macht den Rest.

> [!example]- Stufe 2 · Ansatz
> Bei Nullen ist h = 0, also bekommt W2 keinen Gradienten, und weil W2 = 0 ist, bekommt auch W1 keinen. Nur b2 lernt. Darum bleibt der Verlust bei ln(10).

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> in mlp_init: wenn art == "he": faktor = wurzel(2/din);  wenn "gross": faktor = 1;  wenn "null": W = nullen
> für art in "null", "gross", "he":
>     rng = default_rng(0); p = mlp_init(rng, [784, 128, 10], art)
>     trainiere(p, Xtr, ytr, rng, 1, 0.1, max_schritte=300)
>     K = mlp_verlust(p, Xva[:1000], yva[:1000])[0]
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L23 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | alles 0, nach 300 Schritten | 2.30 | ± 0.01 |
| K2 | riesige Startwerte, nach 300 Schritten | 2.5 … 5 | Bereich |
| K3 | He, nach 300 Schritten | 0.30 … 0.50 | Bereich |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Gleiches Netz, gleiche Daten, gleiche Lernrate. Nur die Startwerte sind anders, und der Verlust unterscheidet sich fast um das Zehnfache.

> [!bug]- Pannenhilfe
> - **K1 ist deutlich kleiner als 2.30:** In deiner Null-Variante sind nicht alle W gleich 0.
> - **K2 ist `nan`:** Deinem `softmax` fehlt der Trick aus L17. Riesige Logits brauchen ihn.
> - **K3 liegt über 0.5:** Prüf den Faktor: `math.sqrt(2 / din)` mit din = Eingänge, nicht Ausgänge.

> [!nebenquest]- Nebenquest: Miss es selbst
> Drucke `h.std()` nach der ersten Schicht für alle drei Arten, vor dem Training. Passt es zum Bild oben?

## Hier geht es weiter
Die Startwerte stimmen. In [[L24 Adam]] bekommt dein Netz einen schlaueren Weg bergab, der sich jedem Gewicht einzeln anpasst.
