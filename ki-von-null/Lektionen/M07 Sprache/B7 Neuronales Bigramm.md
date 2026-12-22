---
kurs: KI von Null
id: B7
titel: Neuronales Bigramm
modul: 7
modulname: Sprache
art: boss
aufgabe: bauen
minuten: 25
kurzversion: K1, K3
mathe: nein
weiter: L30
---

# B7 Neuronales Bigramm

> [!boss] Bosskampf
> Ein Netz soll lernen, was die Zähltabelle aus L27 weiß: welches Zeichen auf welches folgt. Aber ohne zu zählen, nur mit Embedding, linearer Schicht und Adam. Schafft es die Messlatte 2.4234?

> [!kurz]- ⚡ 5-Minuten-Version
> Netz anlegen, K1 (Verlust am Start) und K3 (Parameter zählen) prüfen.

## Wozu?
Zählen skaliert nicht (L29), Netze schon. Dieses Mini-Netz ist der erste Baustein deines GPT: Embedding vorn, lineare Schicht hinten, Kreuzentropie als Verlust. In M8 kommt dazwischen die Attention, und aus dem Bigramm wird ein Transformer.

## Bild
```bild
 Zeichen-Nummer ──▶ Embedding E (72 × 32) ──▶ Vektor (32) ──▶ Linear W (32 × 72), b ──▶ 72 Logits
 Ziel: das nächste Zeichen       Verlust: kreuzentropie       Optimierer: Adam
```

> [!todo] ▶ Tu das: Nachdenken (1 Min)
> Das Netz sieht ein einziges Zeichen und soll das nächste raten. Kann es mehr wissen als die Zähltabelle aus L27?

> [!success]- Sofort-Kontrolle
> Nein. Mit einem Zeichen Kontext kann es höchstens lernen, welches Zeichen auf welches folgt. Es baut die Zähltabelle nur nach. Mehr Kontext bringt erst die Attention in M8.

## Aufgabe
Schreib in `b7_neuro_bigramm.py` die Funktion `verlust_nb(p, x, y)`: x sind Zeichen-Nummern, y die jeweils nächsten. Vorwärts: Embedding, linear, Kreuzentropie. Rückwärts: alle drei Gradienten `"E"`, `"W"`, `"b"`. Gib Verlust und Gradienten zurück.

Start: `rng = np.random.default_rng(0)`, dann `p = {"E": rng.normal(0, 0.1, (72, 32)), "W": rng.normal(0, 0.1, (32, 72)), "b": np.zeros(72)}`.
- **K1:** Verlust auf allen Paaren der Validierung, vor dem Training.
- **K3:** Anzahl aller Parameter.

> [!todo] ▶ Tu das: Netz, Teil 1 (2 Min)
> Leg p an wie oben und zähl alle Parameter: K3. Prüf ihn sofort im Prüfstand.

> [!vorhersage] Vorhersage (1 Min)
> Am Start sind alle Gewichte winzig, die 72 Logits also fast gleich. Welcher Verlust kommt ungefähr heraus? (Tipp: ln von wie viel?)

> [!todo] ▶ Tu das: Netz, Teil 2 (6 Min)
> Schreib `verlust_nb` und drucke K1. **K5:** `grad_check` aus L21 auf den ersten 32 Paaren des Trainings, also x = `tr[:32]` und y = `tr[1:33]`, mit dem Start-p.

Training: 3000 Adam-Schritte mit lr = 0.01. Pro Schritt 256 zufällige Stellen i im Training: `ix = rng.integers(0, len(tr) - 1, 256)`, Eingabe `tr[ix]`, Ziel `tr[ix + 1]`.
- **K2:** Validierungsverlust nach dem Training. **K4:** K2 minus 2.4234 (dein Bigramm aus L27).

Syntax (nicht die Lösung):
```python
ix = rng.integers(0, 100, 4)          # 4 zufällige ganze Zahlen von 0 bis 99
st = adam_init(p); adam_schritt(p, g, st, 0.01)
```

> [!todo] ▶ Tu das: Trainieren (7 Min)
> Training starten (wenige Sekunden), K2 und K4 drucken. Danach 200 Zeichen erzeugen wie in L27, nur mit `softmax` der Logits deines Netzes.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Du hast alle Teile: `embedding_vor`, `linear_vor`, `kreuzentropie` und rückwärts `linear_rueck`, `embedding_rueck`. Es ist L20 mit Embedding statt ReLU.

> [!example]- Stufe 2 · Ansatz
> Rückwärts: Kreuzentropie liefert dlogits. `linear_rueck` gibt de (für das Embedding), dW und db. `embedding_rueck(de, cache)` gibt dE.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion verlust_nb(p, x, y):
>     e, ce = embedding_vor(x, p["E"]);  lg, cl = linear_vor(e, p["W"], p["b"]);  L, d = kreuzentropie(lg, y)
>     de, g["W"], g["b"] = linear_rueck(d, cl);  g["E"] = embedding_rueck(de, ce)
>     gib L, g zurück
> 3000 mal: ix = zufällige stellen; L, g = verlust_nb(p, tr[ix], tr[ix+1]); adam_schritt(p, g, st, 0.01)
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für B7 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Verlust vor dem Training | 4.24 … 4.32 | Bereich |
| K2 | Validierungsverlust danach | 2.43 … 2.48 | Bereich |
| K3 | Anzahl Parameter | 4680 | exakt |
| K4 | Abstand zum Zähl-Bigramm | 0.0 … 0.06 | Bereich |
| K5 | Gradientencheck auf 32 Paaren | ≤ 1e-4 | Grenze |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Das Netz landet fast genau beim Zähl-Bigramm: Es hat dieselbe Regel gelernt, nur auf einem Weg, der mit mehr Kontext weiter funktioniert.

> [!bug]- Pannenhilfe
> - **K5 liegt zwischen 1e-7 und 1e-4:** Das ist hier in Ordnung. Einige Gradienten von W sind winzig, etwa 1e-7. Dort wird der relative Fehler ungenau, die Referenz misst 1.2e-5. Ab 1e-2 hast du einen echten Fehler.
> - **K2 bleibt bei etwa 4.28:** Das Netz lernt nicht. Prüf, ob `adam_schritt` wirklich `p` ändert und ob x und y verschoben sind (`tr[ix + 1]`).
> - **K2 ist deutlich unter 2.4:** Du misst auf dem Training statt auf der Validierung.
> - **`IndexError: index 444996 is out of bounds for axis 0 with size 444996`:** `ix` ist zu groß. Es darf höchstens `len(tr) - 2` sein, sonst gibt es kein nächstes Zeichen.
> - **`IndexError: index 72 is out of bounds`:** Eine Zeichennummer ist 72 oder größer, etwa weil E nur 72 Zeilen hat, du aber mit einem anderen Tokenizer kodiert hast. Nimm `stoi` aus L26.

> [!nebenquest]- Nebenquest: Ähnliche Zeichen
> Jetzt hast du gelernte Embeddings. Miss mit `np.linalg.norm` den Abstand von „a“ zu „e“ und von „a“ zu „!“. In der Referenz liegt „e“ fast doppelt so nah an „a“ wie „!“.

## Hier geht es weiter
Sprach-Boss besiegt. In [[L30 Attention]] bekommt jedes Zeichen die Fähigkeit, auf frühere Zeichen zu schauen. Das ist das Herz des Transformers.
