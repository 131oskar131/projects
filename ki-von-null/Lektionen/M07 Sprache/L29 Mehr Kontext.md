---
kurs: KI von Null
id: L29
titel: Mehr Kontext
modul: 7
modulname: Sprache
art: lektion
aufgabe: kaputt machen
minuten: 20
kurzversion: K1, K4
mathe: ja
weiter: B7
---

# L29 Mehr Kontext

> [!info] Mission
> Du gibst dem Zählmodell ein längeres Gedächtnis: zwei Zeichen statt einem. Es wird besser. Dann rechnest du aus, warum Zählen bei mehr Kontext unmöglich wird.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur rechnen, nichts zählen: K1 und K4.

## Wozu?
Je mehr Vortext ein Modell sieht, desto besser rät es: Nach „Gretch“ kommt fast sicher „e“, nach „h“ allein nicht. Aber jedes Zeichen Kontext mehr vervielfacht die Tabelle.

## Formel
```formel
Trigramm:  P(c | a, b) = ( N[a, b, c] + 1 ) / ( Σ_x N[a, b, x] + V )
k Zeichen Kontext:  V^(k+1) Einträge = 10^e,  e = (k + 1) · log₁₀(V)
Stellen: ⌊e⌋ + 1        ⌊e⌋ = e abgerundet        (10² = 100: e = 2, 3 Stellen)
```
Rechenbeispiel mit V = 10 Zeichen:
```formel
k = 1:  10² = 100 Einträge       k = 2:  10³ = 1000       k = 5:  10⁶ = eine Million
```

> [!vorhersage] Vorhersage (1 Min)
> Dein Mini-GPT schaut später auf 64 Zeichen. Wie viele Stellen hätte die Anzahl der Einträge einer Zähltabelle für 64 Zeichen Kontext bei V = 72? Erst schätzen.

## Bild
```bild
 Bigramm  (1 Zeichen):     72 × 72          =       5 184 Einträge
 Trigramm (2 Zeichen):     72 × 72 × 72     =     373 248
 4-Gramm  (3 Zeichen):     72⁴              =  26 873 856      ~ 215 MB als float64
 …
 64 Zeichen:               72⁶⁵  ≈ 10^120.7     mehr als Atome im Universum (etwa 10^80)
```

> [!todo] ▶ Tu das: Nachrechnen (1 Min)
> Prüf eine Zeile des Bildes in Python, zum Beispiel `72 ** 4`. Erwartet: `26873856`, wie im Bild.

## Aufgabe
In `l29_kontext.py` mit Training und Validierung als Nummern-Arrays aus L26:
- **K1:** Anzahl der Einträge einer Trigramm-Tabelle (V × V × V).
- **K2:** Anteil der Einträge, die nach dem Zählen im Training 0 sind, 4 Stellen.
- **K3:** Validierungsverlust des Trigramms mit +1, 4 Stellen.
- **K4:** Zehnerexponent e der Tabellengröße für 64 Zeichen Kontext, also für V^65: `65 * math.log10(V)`, 1 Stelle. Nicht anlegen!
- **K5:** Anteil der Validierungs-Dreier, die im Training nie vorkamen, 4 Stellen.

Syntax (nicht die Lösung):
```python
N3 = np.zeros((V, V, V))                      # 373 248 Einträge, etwa 3 MB
np.add.at(N3, (d[:-2], d[1:-1], d[2:]), 1)    # alle Dreier auf einmal zählen
```

> [!todo] ▶ Tu das: Rechnen (2 Min)
> Erst die zwei Rechnungen ohne Zählen: K1 und K4. Prüf sie sofort im Prüfstand.

> [!todo] ▶ Tu das: Zählen (7 Min)
> Drucke K2, K3 und K5. Vergleiche K3 mit dem Bigramm aus L27 (2.4234).

> [!todo] ▶ Tu das: Kaputt machen (2 Min)
> Rechne K3 noch einmal ohne das +1. Was kommt heraus, und warum? Tipp: K5.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Es ist L27 mit einer Dimension mehr. Normiert wird jetzt über die letzte Achse.

> [!example]- Stufe 2 · Ansatz
> `P3 = (N3 + 1) / (N3 + 1).sum(axis=2, keepdims=True)`. Für K3 holst du `P3[va[:-2], va[1:-1], va[2:]]`. K5: dieselbe Indizierung auf N3, dann `== 0` und Mittelwert.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> N3 = nullen(V, V, V); add.at(N3, (tr[:-2], tr[1:-1], tr[2:]), 1)
> K1 = N3.size;  K2 = mittelwert(N3 == 0)
> P3 = (N3 + 1) / summe über achse 2 (keepdims);  K3 = -mittelwert(ln P3[va[:-2], va[1:-1], va[2:]])
> K4 = 65 * log10(V);  K5 = mittelwert(N3[va[:-2], va[1:-1], va[2:]] == 0)
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L29 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Einträge der Trigramm-Tabelle | 373248 | exakt |
| K2 | Anteil leerer Einträge | 0.9699 | ± 0.0001 |
| K3 | Validierungsverlust Trigramm | 2.0758 | ± 0.0001 |
| K4 | Zehnerexponent bei 64 Zeichen Kontext | 120.7 | ± 0.1 |
| K5 | nie gesehene Validierungs-Dreier | 0.0116 | ± 0.0001 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Das Trigramm schlägt das Bigramm deutlich. Aber 97 % seiner Tabelle sind leer, und für 64 Zeichen Kontext hätte schon die Anzahl der Einträge 121 Stellen.

> [!bug]- Pannenhilfe
> - **K3 ist `nan` oder `inf`, dazu Warnungen wie `divide by zero`:** Das +1 fehlt, siehe „Kaputt machen“. 1,2 % der Validierungs-Dreier hat das Training nie gesehen. Ihr P ist 0, und ln 0 ist −∞. Kam schon der Kontext aus zwei Zeichen nie vor, rechnet NumPy 0/0 und gibt `nan`, „keine Zahl“.
> - **K2 ist 0:** Du hast vor dem Zählen schon +1 gerechnet. K2 misst die rohe Zähltabelle.
> - **Der Mac wird langsam:** Du hast versucht, eine 4-Gramm-Tabelle oder größer anzulegen. Abbrechen mit Ctrl + C.

> [!nebenquest]- Nebenquest: Wo ist die Grenze?
> Wie viele MB bräuchte eine 5-Gramm-Tabelle mit `float64` (8 Bytes pro Eintrag)? Nur ausrechnen. Passt sie in deine 8 GB?

## Hier geht es weiter
Zählen stößt an die Wand. Im Bosskampf [[B7 Neuronales Bigramm]] lernt ein Netz dasselbe wie die Zähltabelle, mit Embeddings statt Zählen. Das ist der erste Baustein deines GPT.
