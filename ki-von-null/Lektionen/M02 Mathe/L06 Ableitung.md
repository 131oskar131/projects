---
kurs: KI von Null
id: L06
titel: Ableitung
modul: 2
modulname: Mathe
art: lektion
aufgabe: kaputt machen
minuten: 20
kurzversion: K1
mathe: ja
weiter: L07
---

# L06 Ableitung

> [!info] Mission
> Du baust ein Messgerät für Steigungen: Es sagt dir für jede Funktion, wie stark sie an einer Stelle wächst. Danach machst du es absichtlich kaputt.

> [!kurz]- ⚡ 5-Minuten-Version
> `num_ableitung` schreiben, nur K1 prüfen.

## Wozu?
Lernen heißt für eine KI: eine Zahl ein bisschen ändern und schauen, ob der Fehler kleiner wird. Die Ableitung sagt, in welche Richtung und wie stark. Du kennst sie als Steigung. Hier rechnet sie der Computer, ohne Formel.

## Formel
```formel
f'(x) ≈ ( f(x + h) − f(x − h) ) / (2h)        h klein, im Kurs h = 0.00001
```
Rechenbeispiel mit f(x) = x² bei x = 3 und h = 0.1:
```formel
( 3.1² − 2.9² ) / 0.2  =  ( 9.61 − 8.41 ) / 0.2  =  6.0       exakt: f'(3) = 2·3 = 6
```

> [!todo] ▶ Tu das: nachrechnen (2 Min)
> Rechne das Beispiel mit h = 0.1 im Kopf oder in Python nach. Was kommt bei x = 5 raus?

> [!success]- Sofort-Kontrolle
> (5.1² − 4.9²) / 0.2 = (26.01 − 24.01) / 0.2 = 10.0, genau wie f'(5) = 2 · 5 = 10. Python zeigt 9.999999999999964: Das ist nur Rundung.

## Bild
```bild
   f(x)                    •  f(x+h)
     |                  •
     |              • ← Steigung der Sehne ≈ Steigung der Tangente
     |  f(x−h)  •
     +----------|----|----|------ x
              x−h    x   x+h
```

## Aufgabe
Leg die Funktion `num_ableitung(f, x, h=1e-5)` in deiner `ki.py` an. Sie bekommt eine Funktion f und eine Stelle x. Teste sie in `l06_ableitung.py`:
- **K1:** f(x) = x³ an der Stelle 2.
- **K2:** `math.sin` an der Stelle 0.
- **K3:** f(x) = 1/x an der Stelle 0.5.
- **K4 (kaputt machen):** wie K1, aber mit h = 1e-16.

Runde K1 bis K3 auf 6 Stellen.

Syntax (nicht die Lösung):
```python
def quadrat(x): return x * x
g = lambda x: x * x      # dasselbe, kurz geschrieben
print(g(3))              # 9
```

> [!todo] ▶ Tu das: Bauen, Teil 1 (3 Min)
> `ki.py` beginnt mit `import numpy as np` und `import math`. Dein Testprogramm beginnt mit `from ki import *`. Schreib `num_ableitung` und den ersten Test. Drucke K1 und prüf ihn sofort im Prüfstand.

> [!todo] ▶ Tu das: Bauen, Teil 2 (5 Min)
> Die drei anderen Tests: K2 bis K4.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Funktionen sind in Python normale Werte. Du kannst `f` übergeben und drinnen `f(x + h)` aufrufen.

> [!example]- Stufe 2 · Ansatz
> Die Formel oben ist schon fast die Funktion. K4: Bei h = 1e-16 ist `2 + 1e-16` für den Rechner genau 2.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion num_ableitung(f, x, h = 0.00001):
>     gib (f(x + h) - f(x - h)) / (2 * h) zurück
> K1 = num_ableitung(x hoch 3, 2); K2 = num_ableitung(sin, 0); K3 = num_ableitung(1/x, 0.5)
> K4 = num_ableitung(x hoch 3, 2, h = 1e-16)
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L06 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Ableitung von x³ bei 2 | 12 | ± 0.000001 |
| K2 | Ableitung von sin bei 0 | 1 | ± 0.000001 |
| K3 | Ableitung von 1/x bei 0.5 | -4 | ± 0.000001 |
| K4 | wie K1 mit h = 1e-16 | 0.0 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. K4 = 0 ist kein Fehler von dir: Zu kleines h macht die Messung blind.

> [!bug]- Pannenhilfe
> - **`ModuleNotFoundError: No module named 'ki'`:** `ki.py` muss im selben Ordner liegen wie dein Testprogramm (`mein-code`).
> - **K1 ist 12.00000000021184:** Richtig. Kleine Reste sind normal, der Prüfstand hat Toleranz.
> - **`ZeroDivisionError`:** Du teilst durch `h - h` oder hast die Klammern vergessen.

> [!nebenquest]- Nebenquest: Der beste Abstand
> Probier h = 1e-1, 1e-3, 1e-5, 1e-8, 1e-12 für x³ bei 2. Wo ist der Fehler zu 12 am kleinsten? Zu groß ist ungenau, zu klein auch.

## Hier geht es weiter
Du misst Steigungen. In [[L07 Kettenregel]] kommt das wichtigste Werkzeug des ganzen Kurses: Ableitungen von verschachtelten Funktionen.
