---
kurs: KI von Null
id: L35
titel: LayerNorm
modul: 8
modulname: Transformer
art: lektion
aufgabe: bauen
minuten: 20
kurzversion: K1, K2
mathe: ja
weiter: L36
---

# L35 LayerNorm

> [!info] Mission
> Die Zahlen im Netz sollen nicht weglaufen. LayerNorm bringt jeden Vektor auf Mittelwert 0 und Streuung 1. Danach darf das Netz ihn mit γ und β wieder strecken und verschieben.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur `layernorm_vor` bauen und K1 und K2 prüfen.

## Wozu?
Bei der Anomalie-Erkennung vergleichst du Bytes pro Sekunde mit der Zahl der Logins. Das klappt erst nach einer Normierung, dem z-Wert. LayerNorm macht genau das, für jedes Zeichen einzeln. So bekommt jede Schicht Zahlen in vernünftiger Größe. In L23 hast du gesehen, was sonst droht: Logits mit Streuung 66. Die Idee stammt von Ba, Kiros und Hinton (2016).

> [!vorhersage] Vorhersage (1 Min)
> Für x = [1, 2, 3, 4] mit γ = 1 und β = 0: Welchen Mittelwert hat y? Ist die Streuung genau 1, knapp darüber oder knapp darunter?

## Formel
```formel
μ = Mittelwert(x),  σ² = Varianz(x)        über die letzte Achse, für jedes Zeichen einzeln
x̂ = (x − μ) / √(σ² + ε)                    ε = 1e-5 schützt vor Teilen durch 0
y = γ ⊙ x̂ + β                              γ, β lernbar, Start: γ = 1, β = 0
```
Rechenbeispiel für x = [0, 0, 3, 3]: μ = 1.5, σ² = 2.25, √2.25 = 1.5, also x̂ ≈ [−1, −1, 1, 1].

## Bild
```bild
 Zeichen-Vektor:  [ 1    2    3    4 ]      Mittelwert 2.5, Streuung 1.118
 normiert x̂:      [−1.34 −0.45 0.45 1.34]   Mittelwert 0,   Streuung 1
 y = γ·x̂ + β:     das Netz lernt, wie breit und wo es die Werte haben will
```

> [!todo] ▶ Tu das: Kopfrechnen (1 Min)
> Was kommt für x = [2, 4, 6, 8] heraus? Vergleich mit dem Bild. Was lernst du daraus über die Größe der Eingabe?

## Aufgabe
Schreib in `ki.py` die Funktion `layernorm_vor(x, g, b, eps=1e-5)` mit Rückgabe `(y, cache)` und `cache = (x̂, σ, g)`.

Syntax (nicht die Lösung):
```python
x.mean(axis=-1, keepdims=True)       # Mittelwert pro Zeichen
x.var(axis=-1, keepdims=True)        # Varianz pro Zeichen, geteilt durch n
a.sum(axis=(0, 1))                   # Form (2, 3, 5) wird zu (5,)
```

> [!todo] ▶ Tu das: Vorwärts (5 Min)
> Schreib `layernorm_vor`. In `l35_layernorm.py` mit x = [1, 2, 3, 4], g = Einsen, b = Nullen: **K1** `y[0]`, **K2** `abs(y.mean())`, **K3** `y.std()`.

Jetzt `layernorm_rueck(dy, cache)` mit Rückgabe `(dx, dg, db)`. Summiert wird über alle Achsen außer der letzten:
```formel
dγ = Σ dy ⊙ x̂       dβ = Σ dy       dx̂ = dy ⊙ γ
dx = (dx̂ − mittel(dx̂) − x̂ ⊙ mittel(dx̂ ⊙ x̂)) / √(σ² + ε)      mittel über die letzte Achse
```
**K4:** `rng = np.random.default_rng(0)`, dann in dieser Reihenfolge x (2, 3, 5), g (5), b (5) und R (2, 3, 5) mit `rng.normal(size=…)`. Steck x, g und b in ein dict und prüf mit `grad_check` wie in L31.

> [!todo] ▶ Tu das: Rückwärts (8 Min)
> Schreib `layernorm_rueck` und miss K4.

## Hinweise
> [!tip]- Stufe 1 · Tipp
> Vorwärts sind es vier Zeilen. Im Cache brauchst du nur x̂, σ und γ, mehr braucht der Rückweg nicht.

> [!example]- Stufe 2 · Ansatz
> σ = `np.sqrt(var + eps)`, mit keepdims. Rückwärts summierst du dγ und dβ über alle Achsen außer der letzten: `axis=tuple(range(dy.ndim - 1))`. Bei dx nimmst du die Mittelwerte mit `axis=-1, keepdims=True`.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion layernorm_vor(x, g, b, eps):
>     mu = mittel(x, letzte achse);  sigma = wurzel(varianz(x, letzte achse) + eps);  xh = (x − mu) / sigma
>     gib g * xh + b, (xh, sigma, g) zurück
> funktion layernorm_rueck(dy, cache):   dg, db = summen wie in der formel;  dxh = dy * g
>     dx = (dxh − mittel(dxh) − xh * mittel(dxh * xh)) / sigma;   gib dx, dg, db zurück
> ```

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | `y[0]` | -1.341635 | ± 0.000001 |
| K2 | Betrag des Mittelwerts | ≤ 1e-12 | Grenze |
| K3 | Streuung von y | 0.999996 | ± 0.000001 |
| K4 | Gradientencheck x, g, b | ≤ 1e-6 | Grenze |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. K3 liegt knapp unter 1: Das ε unter der Wurzel macht σ minimal größer.

> [!bug]- Pannenhilfe
> - **K3 ist genau 1.0:** Das ε fehlt unter der Wurzel.
> - **K1 ist etwa −1.1619:** Du hast die Stichproben-Streuung (geteilt durch n − 1) genommen. LayerNorm teilt durch n.
> - **K4 ist etwa 1:** Dein dx ist nur dx̂ / σ. Die zwei Mittelwert-Terme fehlen.
> - **K4 ist groß und dg hat die Form (2, 3, 5):** dγ und dβ müssen über alle Achsen außer der letzten summiert werden.

> [!nebenquest]- Nebenquest: Warum nicht über den Stapel?
> BatchNorm normiert über alle Beispiele im Stapel statt über einen Vektor. Überleg: Was wüsste ein Zeichen dann über die anderen Texte im Stapel? Und was passiert beim Erzeugen, wenn nur ein einziger Text da ist?

## Hier geht es weiter
Die Zahlen bleiben jetzt brav. In [[L36 Residuals]] baust du eine Umgehungsstraße, damit Gradienten auch durch tiefe Netze kommen.
