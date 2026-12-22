---
kurs: KI von Null
id: L51
titel: Skalierung
modul: 11
modulname: Weltkarte
art: lektion
aufgabe: fehler jagen
minuten: 15
kurzversion: K1, K2
mathe: ja
weiter: L52
---

# L51 Skalierung

> [!info] Mission
> Wie viele Daten braucht ein Modell einer bestimmten Größe? Du rechnest mit der Chinchilla-Regel und jagst den Fehler eines Kollegen.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur K1 und K2 rechnen.

## Wozu?
Größere Modelle werden besser, aber nur mit genug Daten. Die Chinchilla-Studie (Hoffmann und andere, 2022) fand: Bei festem Rechenbudget sind etwa 20 Trainings-Tokens pro Parameter am besten. Ihr Modell Chinchilla hatte 70 Milliarden Parameter und sah 1.4 Billionen Tokens.

## Formel
```formel
D_optimal ≈ 20 · N          N: Parameter,  D: Trainings-Tokens
```
Rechenbeispiel: Das Zwerg-GPT aus L38 hat 981 Parameter, also D_optimal ≈ 20 · 981 = 19620 Tokens.

> [!todo] ▶ Tu das: Dein GPT (3 Min)
> **K1:** D_optimal für dein GPT mit 113096 Parametern. **K2:** Deine echten Tokens aus L50, 1500 · 32 · 64, geteilt durch K1. Prüf beide sofort im Prüfstand.

## Bild
```bild
 Tokens pro Parameter:   0 ── 1.7 ───────────── 20 ──▶
                              ▲ GPT-3 (?)        ▲ Chinchilla
 dein GPT: K2 · 20 Tokens pro Parameter
```

## Aufgabe
Ein Kollege rechnet so: „Dein GPT hat nur 1500 · 32 = 48000 Tokens gesehen. Das sind 0.0212 der Chinchilla-Menge, viel zu wenig! Und GPT-3 mit 175 Milliarden Parametern und 300 Milliarden Tokens war nach Chinchilla gut trainiert.“
- **K3:** Tokens pro Parameter bei GPT-3. **K4:** dasselbe bei Chinchilla.
- **K5:** Um welchen Faktor hat sich der Kollege bei deinem GPT verrechnet?

Syntax (nicht die Lösung):
```python
300e9 / 175e9               # wissenschaftliche Schreibweise: 300 Milliarden durch 175 Milliarden
```

> [!todo] ▶ Tu das: Fehler jagen (5 Min)
> Rechne K3 bis K5. Welche zwei Aussagen des Kollegen sind falsch?

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Jeder Trainingsschritt sieht 32 Fenster, und jedes Fenster hat 64 Ziele, nicht eins.

> [!example]- Stufe 2 · Ansatz
> K5 ist dein D geteilt durch das D des Kollegen. Für K3 und K4 teilst du Tokens durch Parameter.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> K1 = 20 · 113096;  K2 = (1500 · 32 · 64) / K1
> K3 = 300e9 / 175e9;  K4 = 1.4e12 / 70e9;  K5 = (1500 · 32 · 64) / (1500 · 32)
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L51 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | D_optimal deines GPT | 2261920 | exakt |
| K2 | deine Tokens geteilt durch D_optimal | 1.3581 | ± 0.0001 |
| K3 | Tokens pro Parameter, GPT-3 | 1.7143 | ± 0.0001 |
| K4 | Tokens pro Parameter, Chinchilla | 20.0 | ± 0.001 |
| K5 | Fehlerfaktor des Kollegen | 64 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Dein GPT sah etwa das 1.36-Fache der Chinchilla-Menge. Aber Achtung: Das sind rund 7 Runden über denselben Faust-Text. Chinchilla rechnet mit frischen Tokens, Wiederholungen bringen weniger. GPT-3 sah nur 1.7 Tokens pro Parameter: Nach Chinchilla hatte es viel zu wenig Daten für seine Größe.

> [!bug]- Pannenhilfe
> - **K2 ist 0.7363:** Der Bruch ist umgedreht. Deine Tokens stehen oben.
> - **K2 ist 0.0212:** Du hast den Fehler des Kollegen übernommen.
> - **K4 ist 0.05:** Parameter durch Tokens statt Tokens durch Parameter.

> [!nebenquest]- Nebenquest: Wie oft gelesen?
> Dein Trainingstext hat 444996 Zeichen. Teil deine Tokens dadurch: Dein GPT hat ihn im Schnitt etwa 6.9-mal gesehen. Große Modelle sehen die meisten Texte nur ein- bis wenige Male.

## Hier geht es weiter
Ein fertiges Modell muss man nicht neu trainieren. In [[L52 Feintuning]] bringst du deinem Faust-GPT Schiller bei und schaust, was dabei kaputtgeht.
