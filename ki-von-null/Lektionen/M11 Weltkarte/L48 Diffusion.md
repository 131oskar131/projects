---
kurs: KI von Null
id: L48
titel: Diffusion
modul: 11
modulname: Weltkarte
art: lektion
aufgabe: kaputt machen
minuten: 20
kurzversion: K1
mathe: ja
weiter: L49
---

# L48 Diffusion

> [!info] Mission
> Bild-KIs lernen, Rauschen aus Bildern zu entfernen. Du machst zuerst das Gegenteil: Du zerstörst eine Ziffer Stück für Stück mit Rauschen.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur K1 rechnen und ein Bild mit ᾱ = 0.5 ansehen.

## Wozu?
Ein Diffusionsmodell lernt einen einzigen Trick: aus einem verrauschten Bild ein bisschen Rauschen herausrechnen. Startet man mit reinem Rauschen und wendet den Trick viele Male an, entsteht ein neues Bild. Fürs Training braucht man die Gegenrichtung: echte Bilder kontrolliert verrauschen.

> [!vorhersage] Vorhersage (1 Min)
> Bei ᾱ = 0.1 bleibt nur ein kleiner Rest vom Bild übrig. Erkennst du die Ziffer dann noch?

## Formel
```formel
x_t = √ᾱ · x_0 + √(1 − ᾱ) · ε          ε: Rauschen aus der Normalverteilung, ᾱ zwischen 0 und 1
```
Rechenbeispiel: ᾱ = 0.64 heißt √0.64 = 0.8 vom Bild und √0.36 = 0.6 vom Rauschen.

> [!warum]- Warum Wurzeln?
> Zwei Varianz-Regeln: Var(a · X) = a² · Var(X) kennst du aus der Schule, und bei unabhängigen X und Y gilt Var(X + Y) = Var(X) + Var(Y) wie in L23. Haben Bild und Rauschen beide die Varianz 1, dann ist
> ```formel
> Var(x_t) = (√ᾱ)² · 1 + (√(1 − ᾱ))² · 1 = ᾱ + 1 − ᾱ = 1
> ```
> Die Streuung bleibt bei jeder Rauschstärke gleich. Nur das Mischverhältnis ändert sich.

> [!todo] ▶ Tu das: Kopfrechnen (1 Min)
> Wie viel vom Bild bleibt bei ᾱ = 0.5? Rechne √0.5. Das ist **K1**. Trag ihn sofort in den Prüfstand ein.

## Bild
```bild
 ᾱ = 1          ᾱ = 0.9          ᾱ = 0.5     ᾱ = 0.1     ᾱ = 0
 Ziffer klar ──▶ leicht verrauscht ──▶ ? ──▶ ? ──▶ nur Rauschen
 Das Modell lernt den Rückweg nach links.
```

## Aufgabe
In `l48_diffusion.py`: x0 ist das erste Trainingsbild aus `lade_mnist`, als 28×28 und auf −1 bis 1 gebracht. Rauschen: `np.random.default_rng(0).normal(0, 1, (28, 28))`. Rechne x_t für ᾱ = 0.9, 0.5 und 0.1, zeig jedes mit `ascii_bild(x_t, schwelle=0.0)`.
- **K2, K3, K4:** Korrelation von x_t mit x0 bei ᾱ = 0.9, 0.5 und 0.1.

Syntax (nicht die Lösung):
```python
math.sqrt(0.5)                                  # 0.7071…
np.corrcoef(a.ravel(), b.ravel())[0, 1]         # Korrelation zweier Bilder, −1 bis 1
```

> [!todo] ▶ Tu das: Ziffer zerstören (8 Min)
> Rechne die drei Bilder und K2 bis K4. Bei welchem ᾱ verlierst du die Ziffer aus den Augen?

## Hinweise

> [!tip]- Stufe 1 · Tipp
> x_t ist eine gewichtete Summe aus Bild und Rauschen. Die Gewichte sind Wurzeln, nicht ᾱ selbst.

> [!example]- Stufe 2 · Ansatz
> `x0 = Xtr[0].reshape(28, 28) * 2 - 1`. In einer Schleife über die drei ᾱ: x_t nach der Formel, dann `ascii_bild` und `np.corrcoef`.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> x0 = erstes bild als 28×28, mal 2 minus 1;  eps = normal(0, 1, 28×28) mit rng 0
> für ab in 0.9, 0.5, 0.1:  xt = wurzel(ab) · x0 + wurzel(1 − ab) · eps;  zeige ascii_bild(xt);  drucke korrelation(xt, x0)
> K1 = wurzel(0.5)
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L48 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Anteil des Bildes bei ᾱ = 0.5 | 0.707107 | ± 0.000001 |
| K2 | Korrelation bei ᾱ = 0.9 | 0.84 … 0.92 | Bereich |
| K3 | Korrelation bei ᾱ = 0.5 | 0.45 … 0.60 | Bereich |
| K4 | Korrelation bei ᾱ = 0.1 | 0.10 … 0.28 | Bereich |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Bei ᾱ = 0.1 ist die Ziffer im Bild kaum noch zu sehen, die Korrelation ist aber noch nicht 0. Ein Diffusionsmodell lernt, genau diese Reste zu finden.

> [!bug]- Pannenhilfe
> - **K2 ist etwa 0.67:** Du hast x0 nicht auf −1 bis 1 gebracht.
> - **K2 ist etwa 0.98 und K4 etwa 0.03:** Du hast ᾱ statt √ᾱ als Gewicht genommen.
> - **`cannot reshape array of size 39200000 into shape (28,28)`:** Du hast alle Trainingsbilder genommen. Nimm nur `Xtr[0]`.
> - **Alle Korrelationen sind 1.0:** Du vergleichst x0 mit sich selbst statt mit x_t.

> [!nebenquest]- Nebenquest: Schummel-Rückweg
> Wer ε kennt, bekommt x0 exakt zurück: x0 = (x_t − √(1 − ᾱ) · ε) / √ᾱ. Probier es aus. Ein Diffusionsmodell kennt ε nicht, es muss ε aus x_t schätzen. Genau das lernt es im Training (DDPM, Ho und andere, 2020).

## Hier geht es weiter
Bilder entstehen aus Rauschen. Zurück zur Sprache: In [[L49 BPE]] baust du den Tokenizer, mit dem große Sprachmodelle Text in Wortstücke zerlegen.
