---
kurs: KI von Null
id: L50
titel: GPUs
modul: 11
modulname: Weltkarte
art: lektion
aufgabe: vorhersagen
minuten: 15
kurzversion: K1, K3
mathe: ja
weiter: L51
---

# L50 GPUs

> [!info] Mission
> Wie viel Rechenarbeit steckt in deinem GPT, und wie viel in GPT-3? Du sagst den Unterschied voraus und rechnest nach.

> [!kurz]- ⚡ 5-Minuten-Version
> Vorhersage aufschreiben, dann K1 und K3 mit `math` rechnen.

## Wozu?
Training ist fast nur Matrixmultiplikation. Eine GPU hat tausende kleine Rechenkerne und rechnet viele Multiplikationen gleichzeitig. numpy rechnet auf dem Prozessor deines M2, nicht auf seiner GPU. Die Faustregel von Kaplan und anderen (2020): Training kostet etwa 6 Rechenschritte pro Parameter und Token.

## Formel
```formel
C ≈ 6 · N · D          C: Rechenschritte in FLOP,  N: Parameter,  D: Trainings-Tokens
```
Rechenbeispiel: Das Zwerg-GPT aus L38 hat 981 Parameter. Mit 10000 Tokens: 6 · 981 · 10000 = 58 860 000, also etwa 5.9e7 FLOP.

> [!vorhersage] Vorhersage (1 Min)
> GPT-3 brauchte 3.14e23 FLOP. Wie viel mal mehr als dein GPT: tausendmal, eine Million mal oder noch viel mehr?

## Bild
```bild
 dein GPT      N = 113096        D = 1500 Schritte · 32 Fenster · 64 Zeichen
 GPT-3         N = 175 Milliarden   D = 300 Milliarden Tokens
 log10(FLOP):  0 ──── 6 ──── 12 ──── 18 ──── 24
                             ▲ ?                ▲ GPT-3
```

## Aufgabe
In `l50_gpus.py`, nur mit `math`:
- **K1:** C deines GPT nach der Formel.
- **K2:** Tempo deines Macs in FLOP pro Sekunde: K1 geteilt durch deine Trainingszeit aus L39 (K3 dort).
- **K3:** `log10` von GPT-3 geteilt durch dein GPT.

Syntax (nicht die Lösung):
```python
"%.4e" % 12345.0            # '1.2345e+04'
math.log10(1000)            # 3.0
```

> [!todo] ▶ Tu das: Nachrechnen, Teil 1 (2 Min)
> Rechne K1 nach der Formel und prüf ihn sofort im Prüfstand.

> [!todo] ▶ Tu das: Nachrechnen, Teil 2 (3 Min)
> Rechne K2 und K3 und trag dein GPT ins Bild ein.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> D zählt alle Zeichen, die dein GPT im Training vorhergesagt hat: pro Schritt 32 Fenster mit je 64 Zielen.

> [!example]- Stufe 2 · Ansatz
> D = 1500 · 32 · 64. K2 ist eine Division durch Sekunden, K3 ein `math.log10` des Verhältnisses.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> N = 113096;  D = 1500 · 32 · 64;  K1 = 6 · N · D
> K2 = K1 / sekunden_aus_L39;  K3 = log10(3.14e23 / K1)
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L50 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Rechenarbeit deines GPT in FLOP | 2.0846e12 | ± 0.1 % |
| K2 | Tempo deines Macs in FLOP/s | 1e9 … 1e12 | Bereich |
| K3 | log10 des Abstands zu GPT-3 | 11.18 | ± 0.01 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. GPT-3 brauchte rund 10^11-mal so viel Rechenarbeit. Im Referenzlauf schaffte numpy etwa 1.9e10 FLOP/s. In diesem Tempo bräuchte GPT-3 über 500 000 Jahre. Darum trainiert man große Modelle auf sehr vielen GPUs gleichzeitig.

> [!bug]- Pannenhilfe
> - **K1 ist 3.2572e+10:** Du hast die 64 Zeichen pro Fenster vergessen.
> - **K3 ist negativ:** Der Bruch ist umgedreht. Groß durch klein.
> - **K2 ist riesig:** Du hast durch Minuten statt Sekunden geteilt, oder die Zeit in m:ss falsch umgerechnet. 1:49 sind 109 Sekunden.

> [!nebenquest]- Nebenquest: Faustregel prüfen
> Rechne 6 · 175e9 · 300e9. Kommt etwa die veröffentlichte Zahl 3.14e23 heraus? In der Referenz: 3.15e23, die Faustregel passt.

## Hier geht es weiter
Mehr Rechenarbeit hilft nur mit genug Daten. In [[L51 Skalierung]] rechnest du mit der Chinchilla-Regel und jagst den Fehler eines Kollegen.
