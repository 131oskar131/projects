---
kurs: KI von Null
id: L30
titel: Attention
modul: 8
modulname: Transformer
art: lektion
aufgabe: vorhersagen
minuten: 25
kurzversion: K1, K2
mathe: ja
weiter: L31
---

# L30 Attention

> [!info] Mission
> Jedes Zeichen darf auf frühere Zeichen schauen und sich holen, was es braucht. Du baust diesen Blick, die Attention, und sagst vorher, wohin jedes Zeichen schaut.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur rechnen, noch ohne Funktion. X = [[1, 0], [0, 1], [1, 1]], d = 2, s = 1/√2. Die Softmax hast du aus L17.
> 1. Zeichen 1 sieht Zeichen 0 und sich selbst. Die Skalarprodukte sind 0 und 1. Mal s, dann Softmax. **K1** ist der zweite Wert, 6 Stellen.
> 2. Zeichen 2 sieht 0, 1 und sich selbst. Die Skalarprodukte sind 1, 1 und 2. Mal s, dann Softmax. **K2** ist der letzte Wert.
>
> `attention_vor` baust du beim nächsten Mal.

## Wozu?
Das Bigramm sieht ein Zeichen zurück, und Zähltabellen für mehr Kontext explodieren (L29). Attention löst das: Jedes Zeichen stellt eine Frage (Query), jedes frühere Zeichen trägt ein Schild (Key) und einen Inhalt (Value). Passt die Frage gut zum Schild, holt sich das Zeichen viel von diesem Inhalt. Wie ein SIEM, das zu jedem neuen Log-Eintrag die passenden früheren Einträge heraussucht.

> [!vorhersage] Vorhersage (1 Min)
> Zeichen 0 darf nur auf sich selbst schauen. Wie groß sind dann A[0, 0] und A[0, 1]? Und wie groß ist die Summe aller Einträge von A bei 3 Zeichen?

## Formel
```formel
S = Q · Kᵀ / √d                 T × T Punkte: Wie gut passt Frage i zu Schild j?
S[i, j] = −∞  für j > i         Maske: kein Blick in die Zukunft
A = softmax(S)  pro Zeile       jede Zeile summiert sich zu 1
out = A · V                     jedes Zeichen bekommt einen Mix der Inhalte
T = Zeichen im Fenster (Beispiel: 3, GPT: 64), d = Länge der Vektoren, B = Fenster im Stapel
```
Rechenbeispiel mit X = [[1, 0], [0, 1], [1, 1]], Q = K = V = X, d = 2. Zeichen 1 sieht Zeichen 0 und sich selbst:
```formel
S[1] = [0·1 + 1·0, 0·0 + 1·1] / √2 = [0, 0.7071]
A[1] = softmax([0, 0.7071]) = [0.3302, 0.6698]
```

> [!todo] ▶ Tu das: Nachrechnen (2 Min)
> Rechne S[2] und A[2] für Zeichen 2 = [1, 1] mit dem Taschenrechner. Den letzten Eintrag von A[2] prüfst du später noch als K2.

> [!success]- Sofort-Kontrolle
> S[2] = [1, 1, 2] / √2 = [0.7071, 0.7071, 1.4142]. A[2] = [0.2483, 0.2483, 0.5035].

## Bild
```bild
              schaut auf:  Zeichen 0   Zeichen 1   Zeichen 2
 Zeichen 0                 ██████         ·           ·
 Zeichen 1                 ███          ██████        ·
 Zeichen 2                 ██           ██          ████
 · = Maske (wird nach softmax zu 0)
```

## Aufgabe
Schreib in `ki.py` die Funktion `attention_vor(q, k, v)`. Rückgabe: `(out, cache)` mit `cache = (q, k, v, A, s)` und s = 1/√d. Später kommen Stapel (B, T, d) und (B, h, T, d) mit h Köpfen. Nimm T und d von hinten: `T, d = q.shape[-2], q.shape[-1]`.

Syntax (nicht die Lösung):
```python
maske = np.triu(np.ones((3, 3), dtype=bool), k=1)   # True oberhalb der Diagonale
S = np.where(maske, -np.inf, S)                      # dort −∞, sonst bleibt S
kT = np.swapaxes(k, -1, -2)                          # nur die letzten zwei Achsen tauschen
```

> [!todo] ▶ Tu das: Bauen (8 Min)
> Schreib `attention_vor`. In `l30_attention.py`: X wie im Rechenbeispiel, dann `out, cache = attention_vor(X, X, X)` und `A = cache[3]`. Drucke K1 und prüf ihn sofort. Dann K2 bis K5.

- **K1:** `A[1, 1]` · **K2:** `A[2, 2]` · **K3:** `out[2, 0]` · **K4:** `A[0, 1]` · **K5:** `A.sum()`

> [!todo] ▶ Tu das: Echte Köpfe ansehen (3 Min)
> Öffne unten die Heatmap. Sie zeigt die Attention eines fertig trainierten Mini-GPT. Fahr über die Zeile eines Vokals: Auf welche Zeichen schaut er?

> [!interaktiv] attention
> Auf der Website siehst du hier, wohin jedes Zeichen in einem trainierten Mini-GPT schaut: http://127.0.0.1:1337/#/l/L30

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Vier Zeilen genügen: Punkte S ausrechnen und skalieren, Maske setzen, `softmax` aus L17, mit V multiplizieren. Dein `softmax` normiert schon über die letzte Achse.

> [!example]- Stufe 2 · Ansatz
> `S = q @ np.swapaxes(k, -1, -2) * s` hat die Form (…, T, T). Die Maske ist nur T × T, NumPy verteilt sie automatisch auf alle vorderen Achsen. Nach `np.where` kommt `A = softmax(S)` und `out = A @ v`.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion attention_vor(q, k, v):
>     T, d = letzte zwei größen von q;   s = 1 / wurzel(d)
>     S = q @ (k mit getauschten letzten achsen) * s
>     S = −∞ überall, wo maske (oberhalb der diagonale) wahr ist
>     A = softmax(S);   gib A @ v, (q, k, v, A, s) zurück
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L30 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | `A[1, 1]` | 0.669762 | ± 0.000001 |
| K2 | `A[2, 2]` | 0.50349 | ± 0.000001 |
| K3 | `out[2, 0]` | 0.751745 | ± 0.000001 |
| K4 | `A[0, 1]` (Zukunft) | 0.0 | ± 0.000001 |
| K5 | Summe aller Gewichte | 3.0 | ± 0.000001 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Stimmt deine Vorhersage? Jede Zeile von A ist eine Verteilung, darum ist die Summe genau die Zahl der Zeichen.

> [!bug]- Pannenhilfe
> - **K1 ist 0.731059:** Die Skalierung mit 1/√d fehlt.
> - **K4 ist 0.197776:** Die Maske fehlt. Zeichen 0 schaut in die Zukunft.
> - **K5 ist 1.0:** Du hast über alle Einträge normiert statt pro Zeile. Prüf `axis=-1, keepdims=True` in `softmax`.
> - **`RuntimeWarning: invalid value encountered`:** Eine ganze Zeile ist −∞. Die Diagonale darf nie maskiert sein, darum `k=1` in `np.triu`.

> [!nebenquest]- Nebenquest: Warum √d?
> Zieh 1000 Paare von Zufallsvektoren mit d = 64 und miss die Streuung von q · k mit und ohne Teilen durch √d. Ohne Teilen ist sie etwa 8-mal so groß, und softmax wird fast zu einem harten Maximum.

## Hier geht es weiter
Vorwärts klappt. In [[L31 Attention rückwärts]] leitest du die Attention ab, damit sie lernen kann.
