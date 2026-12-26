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
s = √(σ² + ε)                              ε = 1e-5 schützt vor Teilen durch 0
x̂ = (x − μ) / s
y = γ ⊙ x̂ + β                              γ, β lernbar, Start: γ = 1, β = 0
```
Rechenbeispiel für x = [0, 0, 3, 3]: μ = 1.5, σ² = 2.25, s = √2.25001 ≈ 1.5, also x̂ ≈ [−1, −1, 1, 1].

## Bild
```bild
 Zeichen-Vektor:  [ 1    2    3    4 ]      Mittelwert 2.5, Streuung 1.118
 normiert x̂:      [−1.34 −0.45 0.45 1.34]   Mittelwert 0,   Streuung 1
 y = γ ⊙ x̂ + β:   das Netz lernt, wie breit und wo es die Werte haben will
```

> [!todo] ▶ Tu das: Kopfrechnen (1 Min)
> Was kommt für x = [2, 4, 6, 8] heraus? Vergleich mit dem Bild. Was lernst du daraus über die Größe der Eingabe?

> [!success]- Sofort-Kontrolle
> Mittelwert 5, Abstände −3, −1, 1, 3, Streuung √5 ≈ 2.236. Also wieder [−1.34, −0.45, 0.45, 1.34], genau wie im Bild. LayerNorm vergisst, wie groß die Zahlen waren. Nur ihr Muster bleibt.

## Aufgabe
Schreib in `ki.py` die Funktion `layernorm_vor(x, g, b, eps=1e-5)` mit Rückgabe `(y, cache)` und `cache = (x̂, s, g)`.

Syntax (nicht die Lösung):
```python
x.mean(axis=-1, keepdims=True)       # Mittelwert pro Zeichen
x.var(axis=-1, keepdims=True)        # Varianz pro Zeichen, geteilt durch n
a.sum(axis=(0, 1))                   # Form (2, 3, 5) wird zu (5,)
```

> [!todo] ▶ Tu das: Vorwärts, Teil 1 (3 Min)
> Schreib `layernorm_vor`. In `l35_layernorm.py` mit x = [1, 2, 3, 4], g = Einsen, b = Nullen: **K1** `y[0]`. Prüf ihn sofort im Prüfstand.

> [!todo] ▶ Tu das: Vorwärts, Teil 2 (2 Min)
> **K2** `abs(y.mean())`, **K3** `y.std()`. Prüf beide. Stimmt deine Vorhersage?

Jetzt `layernorm_rueck(dy, cache)` mit Rückgabe `(dx, dg, db)`. γ und β gelten für alle Zeichen, darum summierst du ihre Gradienten über alle Zeichen (alle Achsen außer der letzten):
```formel
dγ = Σ dy ⊙ x̂       dβ = Σ dy       dx̂ = dy ⊙ γ           Σ über alle Zeichen
dx = (dx̂ − mittel(dx̂) − x̂ ⊙ mittel(dx̂ ⊙ x̂)) / s          mittel über die letzte Achse
```

> [!warum]- Woher kommt die dx-Zeile?
> Ein Vektor mit n Zahlen. Jedes xᵢ steckt dreimal in x̂ⱼ: direkt, in μ und in s.
> ```formel
> 0.  μ = (1/n) · Σⱼ xⱼ, also ∂μ/∂xᵢ = 1/n
> 1.  ∂σ²/∂xᵢ = (2/n) · (xᵢ − μ)                       der μ-Anteil fällt weg, weil Σⱼ (xⱼ − μ) = 0
>     ∂s/∂xᵢ = 1/(2s) · (2/n) · (xᵢ − μ) = x̂ᵢ / n        denn s = √(σ² + ε) und x̂ᵢ = (xᵢ − μ) / s
> 2.  ∂x̂ⱼ/∂xᵢ = (δᵢⱼ − 1/n − x̂ᵢ · x̂ⱼ / n) / s          Quotientenregel, δᵢⱼ = 1 für i = j, sonst 0
> 3.  dxᵢ = Σⱼ dx̂ⱼ · ∂x̂ⱼ/∂xᵢ = (dx̂ᵢ − mittel(dx̂) − x̂ᵢ · mittel(dx̂ ⊙ x̂)) / s
> ```
> Die 1/n in Zeile 2 werden in Zeile 3 zu Mittelwerten: (1/n) · Σⱼ dx̂ⱼ = mittel(dx̂).

**K4:** Prüf mit `grad_check` wie in L31: Testfunktion f = Summe von `y * R` mit festem Zufalls-R, dein Rückweg bekommt dy = R.

> [!todo] ▶ Tu das: Rückwärts (8 Min)
> Schreib `layernorm_rueck`. Daten in dieser Reihenfolge, jedes mit `rng.normal(size=…)`:
> 1. `rng = np.random.default_rng(0)`
> 2. x (2, 3, 5), dann g (5), dann b (5), dann R (2, 3, 5)
> 3. x, g und b in ein dict stecken
>
> Miss K4.

> [!interaktiv] schalter
> So wirkt LayerNorm im fertigen Demo-GPT: einmal mit, einmal ohne. Auf der Website siehst du den Vergleich hier: http://127.0.0.1:1337/#/l/L35

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Vorwärts sind es vier Zeilen. Im Cache brauchst du nur x̂, s und γ, mehr braucht der Rückweg nicht.

> [!example]- Stufe 2 · Ansatz
> s = `np.sqrt(var + eps)`, mit keepdims. Rückwärts summierst du dγ und dβ über alle Achsen außer der letzten: `axis=tuple(range(dy.ndim - 1))`. Bei dx nimmst du die Mittelwerte mit `axis=-1, keepdims=True`.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion layernorm_vor(x, g, b, eps):
>     mu = mittel(x, letzte achse);  s = wurzel(varianz(x, letzte achse) + eps);  xh = (x − mu) / s
>     gib g * xh + b, (xh, s, g) zurück
> funktion layernorm_rueck(dy, cache):   dg, db = summen wie in der formel;  dxh = dy * g
>     dx = (dxh − mittel(dxh) − xh * mittel(dxh * xh)) / s;   gib dx, dg, db zurück
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L35 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | `y[0]` | -1.341635 | ± 0.000001 |
| K2 | Betrag des Mittelwerts | ≤ 1e-12 | Grenze |
| K3 | Streuung von y | 0.999996 | ± 0.000001 |
| K4 | Gradientencheck x, g, b | ≤ 1e-6 | Grenze |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. K3 liegt knapp unter 1: Das ε unter der Wurzel macht s minimal größer als die echte Streuung σ.

> [!bug]- Pannenhilfe
> - **K3 ist genau 1.0:** Das ε fehlt unter der Wurzel.
> - **K1 ist etwa −1.1619:** Du hast die Stichproben-Streuung (geteilt durch n − 1) genommen. LayerNorm teilt durch n.
> - **K4 ist etwa 1:** Dein dx ist nur dx̂ / s. Die zwei Mittelwert-Terme fehlen.
> - **K4 ist groß und dg hat die Form (2, 3, 5):** dγ und dβ müssen über alle Achsen außer der letzten summiert werden.

> [!nebenquest]- Nebenquest: Warum nicht über den Stapel?
> BatchNorm normiert über alle Beispiele im Stapel statt über einen Vektor. Überleg: Was wüsste ein Zeichen dann über die anderen Texte im Stapel? Und was passiert beim Erzeugen, wenn nur ein einziger Text da ist?

## Hier geht es weiter
Die Zahlen bleiben jetzt brav. In [[L36 Residuals]] baust du eine Umgehungsstraße, damit Gradienten auch durch tiefe Netze kommen.
