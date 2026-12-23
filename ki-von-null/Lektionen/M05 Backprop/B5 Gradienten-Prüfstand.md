---
kurs: KI von Null
id: B5
titel: Gradienten-Prüfstand
modul: 5
modulname: Backprop
art: boss
aufgabe: vorhersagen
minuten: 25
kurzversion: K1, K3
mathe: nein
weiter: L22
---

# B5 Gradienten-Prüfstand

> [!boss] Bosskampf
> Dein Netz bekommt echte Ziffern: 784 Eingänge, 16 versteckte Neuronen, 10 Ausgänge. Bevor es lernen darf, muss es durch den Prüfstand. Jede einzelne Ableitung wird kontrolliert.

> [!kurz]- ⚡ 5-Minuten-Version
> Netz aufsetzen, nur K1 (Verlust am Start) und K3 (Parameter zählen).

## Wozu?
Im nächsten Modul trainierst du dieses Netz auf 50 000 Bildern. Ein Fehler in den Gradienten würde dort Minuten kosten und nur „schlecht gelernt“ melden. Hier findest du ihn in Sekunden.

## Bild
```bild
 Bild (784) ──▶ Linear 1: W1 (784 × 16), b1 (16) ──▶ ReLU
            ──▶ Linear 2: W2 (16 × 10), b2 (10) ──▶ 10 Logits
 Prüfstand: 4 echte Bilder aus mnist.npz, alles in float64
```

> [!vorhersage] Vorhersage (1 Min)
> Mit winzigen Startgewichten sind alle 10 Logits fast 0. Welchen Verlust erwartest du? (L18 kennt die Antwort.)

> [!todo] ▶ Tu das: Erstes Grün (3 Min)
> In `b5_pruefstand.py`: Nimm die ersten 4 Trainingsbilder als `float64`, also `X4 = Xtr[:4].astype(np.float64); y4 = ytr[:4]`. Bau die winzigen Startwerte von Hand: `rng = np.random.default_rng(0)`, erst W1 (784 × 16), dann W2 (16 × 10) als `rng.normal(0, 1, Form) * 0.01`, b1 und b2 als Nullen. Miss den Verlust mit deinem `mlp_verlust`. Das ist K1. Prüf ihn sofort im Prüfstand. Stimmt deine Vorhersage?

## Aufgabe
Schreib in deine `ki.py` die Funktion `mlp_init(rng, groessen)`. Für `groessen = [784, 16, 10]` legt sie W1, b1, W2, b2 an: jedes W als `rng.normal(0, 1, (din, daus)) * math.sqrt(2 / din)`, jedes b als Nullen. Warum genau dieser Faktor, klärt L23.

> [!todo] ▶ Tu das: Startwerte (3 Min)
> Schreib `mlp_init`. Test: `mlp_init(np.random.default_rng(0), [784, 16, 10])["W2"].shape` muss `(16, 10)` sein.

In `b5_pruefstand.py`, mit den ersten 4 Trainingsbildern als `float64` und ihren Labels:
- **K1:** Verlust mit winzigen Startwerten, wie im Kasten „Erstes Grün“.
- **K2:** `grad_check` für das Netz aus `mlp_init(np.random.default_rng(0), [784, 16, 10])`.
- **K3:** Anzahl aller Parameter (alle Einträge aller vier Arrays).

Syntax (nicht die Lösung):
```python
X4 = Xtr[:4].astype(np.float64); y4 = ytr[:4]
sum(v.size for v in P.values())          # zählt alle Einträge
```

> [!todo] ▶ Tu das: Prüfstand, Teil 1 (3 Min)
> Drucke K1 und K3, die Anzahl der Parameter. Prüf beide sofort.

> [!todo] ▶ Tu das: Prüfstand, Teil 2 (6 Min)
> Drucke K2, den Gradientencheck. Er läuft etwa 3 Sekunden.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> `mlp_verlust` und `grad_check` aus L20 und L21 funktionieren ohne Änderung. Nur die Daten und die Größen sind neu.

> [!example]- Stufe 2 · Ansatz
> `mlp_init`: Schleife über die Paare (784, 16) und (16, 10). Schlüssel als Text bauen: `"W" + str(i + 1)`. K2: Gradientencheck immer in `float64`, sonst misst du nur Rundungsrauschen.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion mlp_init(rng, groessen):
>     p = {}; für i von 0 bis länge-2: din, daus = groessen[i], groessen[i+1]
>         p["W"+(i+1)] = rng.normal(0, 1, (din, daus)) * wurzel(2 / din);  p["b"+(i+1)] = nullen(daus)
>     gib p zurück
> K1: P_klein mit 0.01-startwerten -> mlp_verlust(P_klein, X4, y4)[0]
> K2: P = mlp_init(...); L, g = mlp_verlust(P, X4, y4); grad_check(funktion: mlp_verlust(P, X4, y4)[0], P, g)
> K3: summe der größen aller arrays in P
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für B5 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Verlust mit winzigen Startwerten | 2.3018 | ± 0.005 |
| K2 | Gradientencheck, schlimmster Fehler | ≤ 1e-5 | Grenze |
| K3 | Anzahl Parameter | 12730 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Alles grün? Dann ist dein Netz bereit für 50 000 Bilder. Boss besiegt.

> [!bug]- Pannenhilfe
> - **K2 ist 1.0:** Deine Daten und Gewichte sind `float32`. Sind es nur die Gewichte, landet K2 bei etwa 1e-3. Mach die Gewichte `float64`, dann reicht es.
> - **K2 liegt knapp über 1e-5, etwa 1e-5 bis 3e-5:** Du hast für K2 die winzigen 0.01-Startwerte genommen. Winzige Gradienten machen Rundungsrauschen relativ groß. K2 braucht `mlp_init`.
> - **Der Check dauert Minuten:** Nimm nur 4 Bilder, nicht alle 50 000.

> [!nebenquest]- Nebenquest: Wie viel ist das?
> Rechne nach: Wie viele der 12 730 Parameter stecken allein in W1? Was heißt das für ein Netz, das Bilder mit 1000 × 1000 Pixeln bekommt?

## Hier geht es weiter
Backprop-Boss besiegt. In [[L22 Ziffern-Netz]] trainierst du dein Netz zum ersten Mal auf allen Ziffern und siehst, wie es lesen lernt.
