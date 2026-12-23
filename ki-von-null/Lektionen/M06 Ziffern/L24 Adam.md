---
kurs: KI von Null
id: L24
titel: Adam
modul: 6
modulname: Ziffern
art: lektion
aufgabe: vorhersagen
minuten: 25
kurzversion: K1, K2
mathe: ja
weiter: L25
---

# L24 Adam

> [!info] Mission
> Du baust Adam, den Optimierer hinter fast jedem modernen Netz, auch hinter GPT. Erst auf der Schüssel aus L15, dann auf den Ziffern.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur den ersten Adam-Schritt von Hand vorhersagen und prüfen: K1, K2.

## Wozu?
Gradientenabstieg macht in steilen Richtungen zu große und in flachen zu kleine Schritte. Adam merkt sich für jedes Gewicht, wie groß seine Gradienten gewöhnlich sind, und teilt dadurch.

> [!todo] ▶ Tu das: Erinnern (1 Min)
> Wohin ging in L15 der erste normale Schritt mit η = 0.04 vom Start (0, 0)? Schreib ihn auf, gleich vergleichst du mit Adam.

> [!success]- Sofort-Kontrolle
> Nach (0.24, −0.8), denn (0, 0) − 0.04 · (−6, 20) = (0.24, −0.8). Der steile Gradient in w₂-Richtung macht dort den großen Sprung.

## Formel
```formel
t ← t + 1
m ← β₁·m + (1 − β₁)·g          v ← β₂·v + (1 − β₂)·g²          Start: m = v = 0
m̂ = m / (1 − β₁ᵗ)              v̂ = v / (1 − β₂ᵗ)
w ← w − η · m̂ / (√v̂ + ε)       β₁ = 0.9,  β₂ = 0.999,  ε = 1e−8,  im Code lr statt η
```
Rechenbeispiel für den ersten Schritt (t = 1) mit g = 4:
```formel
m = 0.4   v = 0.016   m̂ = 0.4 / 0.1 = 4   v̂ = 0.016 / 0.001 = 16
Schritt = η · 4 / √16 = η · 1
```

> [!warum]- Was sind m und v, und warum die Korrektur?
> η ist die Lernrate wie in L15, im Code heißt sie lr. m ist ein gleitender Mittelwert der Gradienten g, v einer von g². Jeder neue Gradient zählt mit (1 − β), die alten werden mit β schwächer. Am Start sind m und v gleich 0 und darum zu klein. Bei immer gleichem g ist nach t Schritten m = (1 − β) · (1 + β + … + βᵗ⁻¹) · g = (1 − βᵗ) · g, eine geometrische Summe. Die Division durch 1 − βᵗ gibt genau g zurück. Bei t = 1 ist m̂ genau g, siehe Rechenbeispiel. Ergebnis: Jedes Gewicht macht Schritte der Größe etwa η, egal wie groß sein Gradient ist.

> [!vorhersage] Vorhersage (1 Min)
> Auf der Schüssel aus L15 ist der Gradient am Start (−6, 20). Wie weit bewegt der erste Adam-Schritt mit η = 0.1 jedes der beiden Gewichte, und in welche Richtung?

## Bild
```bild
 Gradientenabstieg:  Schritt = η · g
                     steil = Riesenschritt, flach = Schneckentempo
 Adam:               Schritt ≈ η · g / |g|
                     jedes Gewicht etwa η weit, Richtung vom Gradienten
```

## Aufgabe
Schreib in deine `ki.py`:
- `adam_init(p)`: gibt einen Zustand zurück mit `t = 0` und für jeden Namen in `p` Nullen-Arrays m und v.
- `adam_schritt(p, g, zustand, lr)`: ein Schritt nach der Formel für alle Namen. Ändert `p` direkt.

Syntax (nicht die Lösung):
```python
z = {"t": 0, "m": {name: np.zeros_like(a) for name, a in p.items()}}
z["t"] += 1
```

> [!todo] ▶ Tu das: Bauen, Teil 1 (4 Min)
> Schreib beide Funktionen in `ki.py`. Sobald `adam_schritt` läuft, drucke K1 und K2 (Liste darunter) und prüf sie sofort im Prüfstand. Stimmte deine Vorhersage?

> [!todo] ▶ Tu das: Bauen, Teil 2 (4 Min)
> Lass Adam 200 Schritte auf der Schüssel laufen: K3 und K4. Landet er im Tal bei (3, −1)?

In `l24_adam.py`:
- Schüssel aus L15, Start (0, 0), lr = 0.1, Gewichte als `p = {"w": np.array([0.0, 0.0])}`. **K1, K2:** w nach dem ersten Schritt. **K3, K4:** w nach 200 Schritten, 4 Stellen.
- Ziffern: `rng = np.random.default_rng(0)`, `p = mlp_init(rng, [784, 128, 10])` wie in L22, 1 Epoche mit Adam, lr = 0.001. **K5:** Genauigkeit auf der Validierung.

> [!interaktiv] gebirge
> Auf der Website lässt du hier Gradientenabstieg und Adam gegeneinander rollen: http://127.0.0.1:1337/#/l/L24

> [!todo] ▶ Tu das: Wettrennen (3 Min)
> Wähle im Widget das „Bananental“ und schalte Gradientenabstieg und Adam ein. Runde 1 mit dem voreingestellten η = 0.0015: Wer liegt nach 300 Schritten vorn? Runde 2: Schieb η auf 0.02, klick „Zurück zum Start“ und lass beide noch einmal rollen. Was passiert jetzt?

> [!example]- Auflösung Wettrennen
> Runde 1: Gradientenabstieg liegt vorn, nach 300 Schritten etwa Verlust 3.3 gegen 5.8. Adam macht nur Schritte von etwa η = 0.0015 und kriecht. Runde 2: Gradientenabstieg explodiert nach 4 Schritten, weil die Gradienten am steilen Hang riesig sind. Adam bleibt stabil und ist nach 1000 Schritten fast im Minimum (1, 1). Adam verträgt riesige Gradienten, braucht aber ein passendes η.

> [!todo] ▶ Tu das: Testen (6 Min)
> Gib `trainiere` einen Schalter `adam=False`. Drucke K1 bis K5.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> m und v sind pro Gewicht eigene Arrays, genauso geformt wie das Gewicht selbst. `np.zeros_like` erzeugt sie.

> [!example]- Stufe 2 · Ansatz
> Erhöhe t zuerst, dann rechne m, v, m̂, v̂ für jeden Namen. In `trainiere` ersetzt `adam_schritt(p, g, zustand, lr)` die Zeile mit `p[name] -= …`. Den Zustand legst du einmal vor der ersten Epoche an.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion adam_schritt(p, g, z, lr):
>     z["t"] += 1; t = z["t"]
>     für jeden namen: m = 0.9*m + 0.1*g;  v = 0.999*v + 0.001*g*g  (in z speichern)
>         mh = m / (1 - 0.9^t);  vh = v / (1 - 0.999^t);  p[name] -= lr * mh / (wurzel(vh) + 1e-8)
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L24 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | w₁ nach einem Schritt | 0.1 | ± 0.000001 |
| K2 | w₂ nach einem Schritt | -0.1 | ± 0.000001 |
| K3 | w₁ nach 200 Schritten | 3.0001 | ± 0.0005 |
| K4 | w₂ nach 200 Schritten | -1.0 | ± 0.0005 |
| K5 | Ziffern, 1 Epoche Adam | 0.94 … 0.965 | Bereich |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Zum Vergleich: Gradientenabstieg mit lr = 0.1 schafft in einer Epoche etwa 0.936.

> [!bug]- Pannenhilfe
> - **K1 ist 0.316228:** Die Korrektur m̂ und v̂ fehlt. Ohne sie ist der erste Schritt verzerrt.
> - **K1 ist `nan` oder `inf`:** t ist beim Rechnen noch 0, dann teilst du durch 1 − β⁰ = 0. Erst t erhöhen.
> - **Die Gewichte ändern sich nicht:** Du speicherst m und v nicht zurück in den Zustand, oder du änderst nur eine Kopie von `p[name]`.

> [!nebenquest]- Nebenquest: Warum lr = 0.001?
> Probier Adam auf den Ziffern mit lr = 0.1. Die Referenz landet nach einer Epoche bei nur 75 bis 80 % statt rund 95 %. Warum? Adam bewegt jedes Gewicht etwa lr weit, und 0.1 ist für ein Gewicht der Größe 0.05 riesig.

## Hier geht es weiter
Dein Netz lernt schnell. Zu schnell? In [[L25 Overfitting]] bringst du es dazu, auswendig zu lernen statt zu verstehen.
