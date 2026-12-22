---
kurs: KI von Null
id: L47
titel: RNN
modul: 11
modulname: Weltkarte
art: lektion
aufgabe: vorhersagen
minuten: 15
kurzversion: K1, K4
mathe: ja
weiter: L48
---

# L47 RNN

> [!info] Mission
> Vor dem Transformer lasen Netze Text Schritt für Schritt, mit einem Gedächtnis. Du sagst voraus, wie schnell dieses Gedächtnis vergisst.

> [!kurz]- ⚡ 5-Minuten-Version
> Vorhersage aufschreiben, dann nur K1 und K4 rechnen.

## Wozu?
Ein RNN (Recurrent Neural Network) trägt einen Zustand h von Schritt zu Schritt und mischt ihn mit jeder neuen Eingabe. Das Problem: Was am Anfang stand, verblasst. Der Transformer (2017) löst das mit Attention: Jede Stelle schaut direkt auf jede frühere, wie in L30.

## Formel
```formel
h_t = tanh(w_x · x_t + w_h · h_(t−1))          tanh (L36): Werte zwischen −1 und 1
```
Rechenbeispiel mit w_x = 0.5, w_h = 0.8, h_0 = 0 und den Eingaben 2, 0: h_1 = tanh(1) ≈ 0.7616, h_2 = tanh(0.8 · 0.7616) ≈ 0.5436.

> [!vorhersage] Vorhersage (1 Min)
> Eingabe: eine 1, danach nur Nullen. Wie viel ist nach 5 Schritten noch übrig? Nach wie vielen Schritten ist h kleiner als 0.01?

## Bild
```bild
 x:   1      0      0      0      0     …
      ▼      ▼      ▼      ▼      ▼
 h:  [h1] ─▶ [h2] ─▶ [h3] ─▶ [h4] ─▶ [h5] ─▶ …    jeder Pfeil: mal 0.8, dann tanh
     ████   ███    ██▌    ██     █▌         die 1 vom Anfang verblasst
```

## Aufgabe
In `l47_rnn.py`: w_x = 0.5, w_h = 0.8, h_0 = 0. Die Eingaben sind eine 1 und danach 39 Nullen. Rechne h Schritt für Schritt und sammle alle Werte in einer Liste.
- **K1:** h_1. **K2:** h_3. **K3:** h_5.
- **K4:** Bei welchem Schritt ist h zum ersten Mal kleiner als 0.01? Der erste Schritt heißt 1.

Syntax (nicht die Lösung):
```python
math.tanh(0.5)              # 0.46211…
[1] + [0] * 3               # [1, 0, 0, 0]
```

> [!todo] ▶ Tu das: Gedächtnis messen, Teil 1 (2 Min)
> Rechne K1 und prüf ihn sofort im Prüfstand.

> [!todo] ▶ Tu das: Gedächtnis messen, Teil 2 (4 Min)
> Rechne K2 bis K4 und vergleiche mit deiner Vorhersage.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Eine Schleife über die Eingaben reicht. Vor der Schleife ist h = 0.

> [!example]- Stufe 2 · Ansatz
> Pro Schritt `h = math.tanh(0.5 * x + 0.8 * h)` und h an eine Liste anhängen. h_3 ist dann der Eintrag mit Index 2.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> h = 0;  hs = []
> für x in [1] + [0] · 39:  h = tanh(0.5 · x + 0.8 · h);  hs anhängen(h)
> K1 = hs[0];  K2 = hs[2];  K3 = hs[4];  K4 = erster index mit hs < 0.01, plus 1
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L47 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | h nach Schritt 1 | 0.462117 | ± 0.000001 |
| K2 | h nach Schritt 3 | 0.27566 | ± 0.000001 |
| K3 | h nach Schritt 5 | 0.171893 | ± 0.000001 |
| K4 | erster Schritt mit h < 0.01 | 18 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Nach K4 Schritten ist die 1 fast vergessen. Dein GPT schaut mit Attention 64 Zeichen weit direkt zurück, ohne dass etwas verblasst.

> [!bug]- Pannenhilfe
> - **K2 ist 0.353724:** Das ist h_2. Python zählt ab 0, h_3 steht bei Index 2.
> - **K4 ist 17:** Du hast den Index genommen. Der erste Schritt heißt 1, also plus 1.
> - **K2 und K3 sind 0:** Du setzt h in der Schleife jedes Mal auf 0 zurück.

> [!nebenquest]- Nebenquest: Längeres Gedächtnis
> Setz w_h auf 0.95: In der Referenz fällt h erst bei Schritt 68 unter 0.01. Mit w_h = 1.0 erst bei Schritt 14993. Beim Training ist das ein Drahtseilakt: Ist der Faktor pro Schritt größer als 1, können Gradienten explodieren, ist er kleiner, verschwinden sie. Das LSTM (1997) milderte dieses Dilemma, Attention umgeht es.

## Hier geht es weiter
Ein RNN vergisst Schritt für Schritt. In [[L48 Diffusion]] zerstörst du absichtlich ein Bild mit Rauschen, denn genau daraus lernen Bild-KIs.
