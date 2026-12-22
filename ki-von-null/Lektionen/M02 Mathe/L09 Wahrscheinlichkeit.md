---
kurs: KI von Null
id: L09
titel: Wahrscheinlichkeit
modul: 2
modulname: Mathe
art: lektion
aufgabe: bauen
minuten: 20
kurzversion: K1, K3
mathe: ja
weiter: B2
---

# L09 Wahrscheinlichkeit

> [!info] Mission
> Du zählst Buchstaben in einem kurzen Text, machst daraus Wahrscheinlichkeiten und lässt den Zufall danach würfeln. Genau so wählt dein Mini-GPT später jedes Zeichen.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur zählen und teilen: K1 und K3.

## Wozu?
Ein Sprachmodell sagt nie „das nächste Zeichen ist n“. Es sagt: „n mit 80 %, s mit 20 %“, und würfelt dann. Passwort-Knacker nutzen dieselbe Idee: Sie raten zuerst Zeichenfolgen, die in echten Passwörtern oft vorkommen.

> [!vorhersage] Vorhersage (1 Min)
> Im Text `"ananas an anna"`: Welches Zeichen ist am häufigsten, und wie oft kommt es vor? Schätz, dann zähl nach.

## Formel
```formel
P(c)      = Anzahl(c) / Anzahl aller Zeichen               alle P zusammen = 1
P(b | a)  = Anzahl(a direkt gefolgt von b) / Anzahl(a mit Nachfolger)
```
Lies P(b | a) als „P von b, wenn a davorsteht“. In der Schule heißt das P_a(b).
Rechenbeispiel mit dem Wort `"hallo"` (5 Zeichen):
```formel
P(l) = 2/5 = 0.4        P(h) = P(a) = P(o) = 1/5 = 0.2        Summe = 1.0
Nach l folgt einmal l und einmal o:   P(l | l) = 1/2 = 0.5
```

> [!todo] ▶ Tu das: Kopfrechnen (2 Min)
> Im Wort `"otto"`: Wie groß ist P(t)? Und P(o | t)?

> [!success]- Sofort-Kontrolle
> P(t) = 2/4 = 0.5. Beide t haben einen Nachfolger, das erste ein t, das zweite ein o. Also P(o | t) = 1/2 = 0.5.

## Bild
```bild
 Ziehen = Glücksrad mit ungleich großen Feldern ("hallo")
 0.0          0.2      0.4                  0.8          1.0
 |---- h -----|-- a ---|-------- l ---------|----- o -----|
                 Zufallszahl 0.57 landet im Feld l  ->  gezogen: l
```

## Aufgabe
In `l09_zufall.py` mit `s = "ananas an anna"` (das Leerzeichen zählt mit):
- **K1:** P(a), 6 Stellen.
- **K2:** P(n | a), wie in der Formel oben.
- **K3:** Summe aller Einzel-Wahrscheinlichkeiten.
- **K4:** Zieh 10 000 Zeichen mit diesen Wahrscheinlichkeiten. Welcher Anteil davon ist `a`? 4 Stellen.

Syntax (nicht die Lösung):
```python
"banane".count("n")                      # 2
sorted(set("banane"))                    # ['a', 'b', 'e', 'n']
np.random.default_rng(0).choice(3, size=5, p=[0.5, 0.3, 0.2])
```

> [!todo] ▶ Tu das: Bauen, Teil 1 (3 Min)
> Zähl im Text und rechne K1. Drucke ihn und prüf ihn sofort im Prüfstand.

> [!todo] ▶ Tu das: Bauen, Teil 2 (7 Min)
> Rechne K2 bis K4. Für K4 erzeugst du einmal `rng = np.random.default_rng(0)` und ziehst dann Nummern.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Mach dir eine Liste aller verschiedenen Zeichen. Dann zählst du jedes und teilst durch die Gesamtlänge.

> [!example]- Stufe 2 · Ansatz
> K2: Lauf mit einem Index i über den Text bis zum vorletzten Zeichen. Ist `s[i]` ein `a`, schau dir `s[i + 1]` an. Das letzte `a` hat keinen Nachfolger.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> zeichen = sortierte liste der verschiedenen zeichen
> p = array( anzahl von c in s für jedes c ) / länge von s
> K1 = p an der stelle von "a";  K3 = summe von p
> nachfolger = s[i+1] für alle i < länge-1 mit s[i] == "a"
> K2 = anzahl "n" in nachfolger / länge von nachfolger
> gezogen = rng.choice(anzahl zeichen, size=10000, p=p);  K4 = mittelwert von (gezogen == index von "a")
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L09 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | P(a) | 0.428571 | ± 0.000001 |
| K2 | P(n \| a) | 0.8 | ± 0.000001 |
| K3 | Summe aller P | 1.0 | ± 0.000001 |
| K4 | Anteil `a` unter 10 000 Zügen | 0.4237 | ± 0.02 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. K4 liegt nah an K1, aber nicht genau: Das ist Zufall, und je mehr Züge, desto näher.

> [!bug]- Pannenhilfe
> - **K2 ist 0.666667:** Du hast durch alle 6 `a` geteilt. Das letzte `a` steht am Ende und hat keinen Nachfolger.
> - **`ValueError: probabilities do not sum to 1`:** Du übergibst Anzahlen statt Wahrscheinlichkeiten an `p=`.
> - **K1 ist 0.5:** Du hast das Leerzeichen vergessen. Es zählt als Zeichen mit.

> [!nebenquest]- Nebenquest: Wie überrascht bin ich?
> Rechne `-math.log(p)` für jedes Zeichen. Seltene Zeichen geben große Zahlen. Diese „Überraschung“ wird in M5 dein Fehlermaß: die Kreuzentropie.

## Hier geht es weiter
Ableitung, Kettenregel, Gradient, Zufall: Dein Mathe-Werkzeugkasten ist voll. Jetzt der Bosskampf: [[B2 Gradienten-Jagd]].
