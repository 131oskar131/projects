---
kurs: KI von Null
id: L34
titel: Position
modul: 8
modulname: Transformer
art: lektion
aufgabe: kaputt machen
minuten: 20
kurzversion: K1, K3
mathe: ja
weiter: L35
---

# L34 Position

> [!info] Mission
> Attention ist blind für die Reihenfolge. Du beweist es, indem du zwei Zeichen vertauschst. Dann reparierst du es mit einem Vektor für jede Stelle.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur K1 und K3, noch ohne Positionen im Netz.
> 1. **K1:** PE(3, 1) mit der Formel unten, nur mit `math`.
> 2. In `l34_position.py`, genau in dieser Reihenfolge: `rng = np.random.default_rng(1)`, `E = rng.normal(0, 1, (10, 4))`, dann p wie in L32 (Wq, Wk, Wv, Wo, je `rng.normal(0, 0.5, (4, 4))`, dazu `"bo": np.zeros(4)`).
> 3. **K3:** `E[[3, 7, 1, 5]]` und `E[[7, 3, 1, 5]]` mit h = 2 durch `mha_vor` (Form (1, 4, 4), siehe Syntax). Drucke den größten Unterschied der Ausgaben am letzten Zeichen.
>
> Die Positionen kommen beim nächsten Mal dazu.

## Wozu?
„Login fehlgeschlagen, dann Login erfolgreich“ ist ein Brute-Force-Muster. Umgekehrt ist es harmlos. Gleiche Einträge, andere Bedeutung. Attention mischt aber nur nach Ähnlichkeit: Für das letzte Zeichen ist egal, in welcher Reihenfolge die früheren stehen. Die Lösung: Zu jedem Zeichen-Vektor kommt ein Vektor für seine Stelle dazu. Dein GPT lernt diese Positions-Vektoren selbst, als Tabelle mit einer Zeile pro Stelle. Das Original von 2017 nahm feste Sinuswellen.

> [!vorhersage] Vorhersage (1 Min)
> Du vertauschst die ersten zwei Zeichen: aus [3, 7, 1, 5] wird [7, 3, 1, 5]. Ändert sich die Ausgabe der Attention am letzten Zeichen (der 5)?

## Formel
```formel
gelernt (dein GPT):   x[t] = E[Zeichen an Stelle t] + P[t]        P hat eine Zeile pro Stelle
fest (Vaswani 2017):  PE(pos, 2i)   = sin(pos / 10000^(2i/d))
                      PE(pos, 2i+1) = cos(pos / 10000^(2i/d))
```

> [!todo] ▶ Tu das: Kopfrechnen (1 Min)
> Wie sieht die Sinus-Position PE(0) bei d = 4 aus? Tipp: sin(0) und cos(0).

> [!success]- Sofort-Kontrolle
> PE(0) = [0, 1, 0, 1]: Sinus-Spalten sin(0) = 0, Kosinus-Spalten cos(0) = 1. Stelle 0 bekommt immer dasselbe Muster.

Rechenbeispiel für pos = 1, d = 4, i = 0: Spalte 0 ist sin(1 / 10000⁰) = sin(1) = 0.841471, Spalte 1 ist cos(1) = 0.540302.

Rechne genauso mit `math.sin` und `math.cos` bei d = 4: **K1** ist PE(3, 1), also pos = 3 und Spalte 1. **K2** ist PE(2, 2).

> [!todo] ▶ Tu das: Wellen rechnen (3 Min)
> K1 und K2 in `l34_position.py` ausrechnen und sofort im Prüfstand prüfen. Achtung: Bei Spalte 2 ist i = 1.

## Bild
```bild
 Zeichen:     E[3]     E[7]     E[1]     E[5]
               +        +        +        +
 Stelle:      P[0]     P[1]     P[2]     P[3]
               =        =        =        =
 Eingabe:     x0       x1       x2       x3
```

## Aufgabe
Zwei Folgen mit denselben Zeichen, nur vertauscht. Ohne Position sieht die Attention am letzten Zeichen keinen Unterschied.

Syntax (nicht die Lösung):
```python
E[[3, 7, 1, 5]]            # Zeilen 3, 7, 1 und 5 von E, Form (4, 4)
a[None].shape              # neue Achse vorn: (4, 4) wird (1, 4, 4)
np.abs(a - b).max()        # größter Unterschied
```

> [!todo] ▶ Tu das: Kaputt machen (7 Min)
> Daten in `l34_position.py`, genau in dieser Reihenfolge:
> 1. `rng = np.random.default_rng(1)`
> 2. `E = rng.normal(0, 1, (10, 4))`
> 3. dict p wie in L32: Wq, Wk, Wv, Wo, je `rng.normal(0, 0.5, (4, 4))`, dazu `"bo": np.zeros(4)`
> 4. `Pos = rng.normal(0, 1, (4, 4))`
> 5. Folgen `s1 = [3, 7, 1, 5]` und `s2 = [7, 3, 1, 5]`, h = 2
>
> Schick beide Folgen ohne Position durch `mha_vor`. **K3:** größter Unterschied der Ausgaben am letzten Zeichen. Dann mit `E[s] + Pos`: **K4**, dieselbe Messung.

> [!interaktiv] schalter
> So wirken die Positionen im fertigen Demo-GPT: einmal mit, einmal ohne. Auf der Website siehst du den Vergleich hier: http://127.0.0.1:1337/#/l/L34

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Die Vertauschung ändert nur die Reihenfolge der Keys und Values, die das letzte Zeichen sieht. Softmax und die gewichtete Summe kommen auf dasselbe, nur anders sortiert.

> [!example]- Stufe 2 · Ansatz
> `o1, _ = mha_vor(E[s1][None], p, "", 2)`, ebenso o2. K3 ist der größte Unterschied zwischen `o1[0, -1]` und `o2[0, -1]`. Für K4 addierst du Pos vor dem `[None]`.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> o1 = mha_vor(E[s1] mit neuer achse vorn, p, "", 2)[0];   o2 genauso mit s2
> K1 = cos(3 / 10000^(0/4));   K2 = sin(2 / 10000^(2/4))
> K3 = größter betrag von o1[0, letzte stelle] − o2[0, letzte stelle]
> K4 = dasselbe mit E[s1] + Pos und E[s2] + Pos
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L34 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | PE(3, 1) | -0.989992 | ± 0.000001 |
| K2 | PE(2, 2) | 0.019999 | ± 0.000001 |
| K3 | Unterschied ohne Position | ≤ 1e-12 | Grenze |
| K4 | Unterschied mit Position | 0.7531 | ± 0.0001 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. K3 ist praktisch 0: Ohne Position sind beide Folgen für das letzte Zeichen gleich. Erst P macht sie verschieden.

> [!bug]- Pannenhilfe
> - **K1 ist 0.14112:** Du hast sin statt cos genommen. Ungerade Spalten sind cos.
> - **K2 ist 0.0002:** Im Exponenten steht 2i/d mit i = 1, nicht 2 · 2/d.
> - **K3 ist deutlich größer als 0:** Du hast schon Pos addiert oder das letzte Zeichen mitvertauscht.
> - **K3 ist etwa 1e-16 statt 0:** Alles gut. Das ist Rundungsrauschen, weil die Summe anders sortiert ist.
> - **K4 weicht ab:** Prüf die Reihenfolge der Zufallszahlen: E, dann Wq, Wk, Wv, Wo, dann Pos.

> [!nebenquest]- Nebenquest: Wellen sehen
> Rechne PE für pos 0 bis 31 und d = 16 in ein Array (32 × 16) und drucke `ascii_bild((PE + 1) * 127)` aus L11. Links wechseln die Zeichen schnell, rechts fast nie: Jede Spalte ist eine Uhr mit eigener Geschwindigkeit.

## Hier geht es weiter
Dein Transformer kennt jetzt die Reihenfolge. In [[L35 LayerNorm]] sorgst du dafür, dass die Zahlen im Netz nicht weglaufen.
