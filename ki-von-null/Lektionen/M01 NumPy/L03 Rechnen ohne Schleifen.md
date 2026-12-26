---
kurs: KI von Null
id: L03
titel: Rechnen ohne Schleifen
modul: 1
modulname: NumPy
art: lektion
aufgabe: vorhersagen
minuten: 20
kurzversion: K1, K2
mathe: nein
weiter: L04
---

# L03 Rechnen ohne Schleifen

> [!info] Mission
> Eine Woche Alarme als Tabelle: 7 Tage mal 24 Stunden. Du rechnest ganze Zeilen und Spalten auf einmal und sagst voraus, welche Rechnung abstürzt.

> [!kurz]- ⚡ 5-Minuten-Version
> 1. Leg `l03_woche.py` an: `import numpy as np` und `woche = (np.arange(168).reshape(7, 24) * 7) % 23`.
> 2. **K1:** Drucke die Länge von `woche.mean(axis=0)`.
> 3. **K2:** Drucke die Summe aller Alarme am Donnerstag. Donnerstag ist Zeile 3.
>
> Beide in den Prüfstand. Grün? Geschafft, den Rest machst du beim nächsten Mal.

## Wozu?
Neuronale Netze rechnen immer mit Tabellen (Matrizen). Zwei Tricks brauchst du ständig: entlang einer Achse zusammenfassen (`axis`) und Arrays verschiedener Form verrechnen (Broadcasting).

> [!todo] ▶ Tu das: Woche bauen (2 Min)
> Leg `l03_woche.py` an. Diese Zeile erzeugt Testdaten, Alarme pro Stunde:
> ```python
> woche = (np.arange(168).reshape(7, 24) * 7) % 23
> ```
> Druck `woche.shape`. Erwartet: `(7, 24)`.

## Bild
```bild
              Stunde 0 … 23
 Tag 0 (Mo)  [ ………………………… ]   axis=1: entlang der Zeile, ein Wert pro Tag
 Tag 1 (Di)  [ ………………………… ]
   …
 Tag 6 (So)  [ ………………………… ]
               axis=0: entlang der Spalte, ein Wert pro Stunde
```

> [!vorhersage] Vorhersage (1 Min)
> Schreib auf, bevor du rechnest: Welche Form hat `woche.mean(axis=0)`? Und welche hat `woche.mean(axis=1)`?

## Aufgabe
- **K1:** Länge des Ergebnisses von `woche.mean(axis=0)`.
- **K2:** Summe aller Alarme am Donnerstag (Tag 3).
- **K3:** Welche Stunde hat im Wochenschnitt die meisten Alarme?
- **K4:** Teile jeden Tag durch seinen eigenen Höchstwert. Wert bei Tag 2, Stunde 5?
- **K5:** Zieh von jeder Spalte ihren Stundenschnitt ab. Wert bei Tag 0, Stunde 0?
- **K6:** Welche dieser Rechnungen stürzt ab: (1) `woche + np.ones(24)`, (2) `woche + np.ones((7, 1))`, (3) `woche + np.ones(7)`? Erst tippen, dann ausprobieren.

Syntax (nicht die Lösung):
```python
m.max(axis=1, keepdims=True)   # Form (Zeilen, 1) statt (Zeilen,)
m[2, 5]                        # Zeile 2, Spalte 5
```

> [!todo] ▶ Tu das: Rechnen, Runde 1 (3 Min)
> K1 und K2 ausrechnen, drucken und sofort im Prüfstand prüfen.

> [!todo] ▶ Tu das: Rechnen, Runde 2 (8 Min)
> K3 ausrechnen, drucken und sofort prüfen. Dann K4 und K5. Für K6 alle drei Rechnungen einzeln probieren.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Broadcasting vergleicht die Formen von hinten. Passt eine Größe oder ist sie 1, geht es.

> [!example]- Stufe 2 · Ansatz
> K4: Höchstwert pro Zeile mit `keepdims=True`, dann teilen. K5: Mittelwert pro Spalte (`axis=0`) abziehen, das passt ohne Trick.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> K1 = länge von (mittelwert über achse 0)
> K2 = summe von zeile 3
> K3 = index des maximums von (mittelwert über achse 0)
> norm = woche / (maximum über achse 1, form behalten)    -> K4 = norm[2, 5]
> zent = woche - (mittelwert über achse 0)                -> K5 = zent[0, 0]
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L03 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Länge des Stundenschnitts | 24 | exakt |
| K2 | Alarme am Donnerstag | 274 | exakt |
| K3 | Stunde mit dem höchsten Schnitt | 13 | exakt |
| K4 | normiert, Tag 2 Stunde 5 | 0.136364 | ± 0.000001 |
| K5 | zentriert, Tag 0 Stunde 0 | -11.142857 | ± 0.000001 |
| K6 | Nummer der Rechnung, die abstürzt | 3 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Stimmte deine Vorhersage?

> [!bug]- Pannenhilfe
> - **`operands could not be broadcast together with shapes (7,24) (7,)`:** Genau das ist der Absturz aus K6. Von hinten verglichen: 24 gegen 7 passt nicht.
> - **Absturz bei K4 mit `(7,24) (7,)`:** Ohne `keepdims=True` hat der Höchstwert die Form `(7,)`. Mit `keepdims=True` wird es `(7, 1)`, und das passt zu `(7, 24)`.
> - **K4 falsch, aber kein Absturz:** Du hast über `axis=0` geteilt, also durch den Höchstwert jeder Stunde statt jedes Tages.
> - **K5 positiv:** Du hast andersherum abgezogen.

> [!nebenquest]- Nebenquest: Wochenende
> Wie viele Alarme gab es Samstag und Sonntag zusammen? Ein Slice `woche[5:]` hilft.

## Hier geht es weiter
Zeilen und Spalten sitzen. In [[L04 Matrizen]] multiplizierst du ganze Tabellen und baust damit einen Risiko-Score für Server.
