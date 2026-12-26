---
kurs: KI von Null
id: L27
titel: Bigramm
modul: 7
modulname: Sprache
art: lektion
aufgabe: bauen
minuten: 25
kurzversion: K1, K2
mathe: ja
weiter: L28
---

# L27 Bigramm

> [!info] Mission
> Dein erstes Sprachmodell: Es zählt im Faust, welches Zeichen auf welches folgt, und schreibt dann selbst. Es ist dumm, aber es ist die Messlatte, die dein Mini-GPT später schlagen muss.

> [!kurz]- ⚡ 5-Minuten-Version
> Zähltabelle bauen, K1 und K2 prüfen.

## Wozu?
Ein Bigramm schaut nur auf das letzte Zeichen. Nach „c“ kommt fast immer „h“, nach „q“ fast immer „u“. Mit dieser einen Regel klingt Text schon ein bisschen deutsch. Sein Validierungsverlust ist die Zahl, die dein GPT in M9 unterbieten muss.

> [!vorhersage] Vorhersage (1 Min)
> Welches Zeichenpaar kommt im Faust am häufigsten vor? Tipp eins, K1 verrät es dir gleich.

## Formel
```formel
N[a, b] = wie oft folgt b auf a im Training          V = Anzahl Zeichen
P(b | a) = ( N[a, b] + 1 ) / ( Σ_c N[a, c] + V )      +1: nie gesehene Paare bekommen nicht 0
Verlust = −Mittelwert von ln P(b | a) über alle Paare      Perplexität = e^Verlust
```
Rechenbeispiel mit V = 3 Zeichen {a, q, u}: nach „q“ kam 9-mal „u“, nie „a“, nie „q“:
```formel
P(u | q) = (9 + 1) / (9 + 3) = 0.8333        P(a | q) = (0 + 1) / 12 = 0.0833
```

> [!warum]- Was bedeuten P(b | a) und die Perplexität?
> P(b | a) ist eine bedingte Wahrscheinlichkeit: b unter der Bedingung a. In der Schule schreibt man P_a(b).
>
> Perplexität = e^Verlust = e^(−(1/N) · Σ ln pᵢ) = (1/p₁ · 1/p₂ · … · 1/p_N)^(1/N), das geometrische Mittel der Kehrwerte. Gibt ein Modell jedem richtigen Zeichen p = 1/k, ist die Perplexität genau k: Es rät so gut, als würde es blind zwischen k Zeichen wählen.

> [!todo] ▶ Tu das: Kopfrechnen (1 Min)
> Wie groß ist P(q | q) im Rechenbeispiel? Ergeben alle drei zusammen 1?

> [!success]- Sofort-Kontrolle
> P(q | q) = (0 + 1) / 12 ≈ 0.0833. Zusammen: 10/12 + 1/12 + 1/12 = 12/12 = 1.

## Bild
```bild
          b →   a     h     u    …
 a ↓          [  51   431  2347  … ]
 c            [   0     ?    14  … ]   ◀ diese Zahl zählst du gleich selbst
 q            [   0     0    79  … ]   ◀ nach „q“ immer „u“
 Zeile normieren ──▶ Wahrscheinlichkeiten fürs nächste Zeichen
```
Echte Zählungen aus dem Faust-Training.

> [!todo] ▶ Tu das: Daten holen (2 Min)
> Übernimm in `l27_bigramm.py` aus L26 den Tokenizer und mach Training und Validierung zu Arrays von Nummern: `tr`, `va`. Drucke schon mal K2 (Liste darunter): wie oft „ch“ im Trainingstext steht, mit `.count("ch")` auf dem Text. Prüf ihn sofort.

## Aufgabe
- **K1:** das häufigste Paar als Text, mit `repr`. **K2:** wie oft „ch“ im Training vorkommt.
- **K3:** Validierungsverlust mit +1. **K4:** Perplexität dazu. **K5:** derselbe Verlust auf dem Training.
- **K6:** P(h | c), 4 Stellen.

Syntax (nicht die Lösung):
```python
N = np.zeros((3, 3)); np.add.at(N, (np.array([0, 0]), np.array([1, 1])), 1)   # N[0, 1] wird 2
np.unravel_index(5, (3, 3))                   # (1, 2): Zeile und Spalte der flachen Stelle 5
```

> [!todo] ▶ Tu das: Bauen, Teil 1 (3 Min)
> Zähle die Paare in einer Matrix. Drucke K1 und prüf ihn sofort. Zeigt deine Matrix bei „ch“ wieder K2? Lag dein Tipp richtig?

> [!todo] ▶ Tu das: Bauen, Teil 2 (7 Min)
> Normiere und miss: K3 bis K6.

> [!todo] ▶ Tu das: Schreiben lassen (3 Min)
> Starte mit `"\n"`, zieh mit `rng = np.random.default_rng(0)` und `rng.choice(V, p=P[letztes])` 200 Zeichen. Klingt das nach Goethe?

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Paare sind (Zeichen i, Zeichen i + 1). Mit `daten[:-1]` und `daten[1:]` hast du alle ersten und alle zweiten Zeichen.

> [!example]- Stufe 2 · Ansatz
> `np.add.at(N, (tr[:-1], tr[1:]), 1)` zählt alle Paare auf einmal. Verlust: `P[va[:-1], va[1:]]` holt alle Wahrscheinlichkeiten der Validierungs-Paare.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> N = nullen(V, V); np.add.at(N, (tr[:-1], tr[1:]), 1)
> i, j = unravel_index(argmax(N)) -> K1 = repr(itos[i] + itos[j]);  K2 = N[stoi["c"], stoi["h"]]
> P = (N + 1) / zeilensumme von (N + 1)
> K3 = -mittelwert(ln P[va[:-1], va[1:]]);  K4 = exp(K3);  K5 = dasselbe mit tr;  K6 = P[c, h]
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L27 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | häufigstes Paar | "ch" | exakt |
| K2 | Anzahl „ch“ im Training | 12549 | exakt |
| K3 | Validierungsverlust | 2.4234 | ± 0.0001 |
| K4 | Perplexität | 11.284 | ± 0.001 |
| K5 | Trainingsverlust | 2.3913 | ± 0.0001 |
| K6 | P(h \| c) | 0.93 | ± 0.0001 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Notier dir K3 = 2.4234: Das ist die Messlatte für dein GPT. Perplexität 11 heißt: Das Bigramm schwankt im Schnitt zwischen etwa 11 Zeichen.

> [!bug]- Pannenhilfe
> - **Deine Matrix zeigt bei „ch“ 1 statt K2:** Du hast `N[a, b] += 1` mit Arrays geschrieben. Doppelte Paare zählen so nur einmal. Nimm `np.add.at`.
> - **K2 ist 13895:** Du hast im ganzen Text gezählt. Nimm nur den Trainingsteil `text[:n]`.
> - **K3 ist `inf`:** Das +1 fehlt. Ein Paar aus der Validierung kam im Training nie vor, ln(0) ist minus unendlich.
> - **K1 ist `'e '` oder ähnlich:** Du zählst nicht im Training, oder i und j sind vertauscht.

> [!nebenquest]- Nebenquest: Das Postfach
> Frühe Spamfilter haben ähnlich gezählt: wie oft ein Wort in Spam und in normalen Mails vorkommt. Welche zwei Wörter würdest du in einer Phishing-Mail am häufigsten direkt hintereinander erwarten?

## Hier geht es weiter
Zählen klappt, aber es skaliert nicht. In [[L28 Embeddings]] lernst du, wie ein Netz jedem Zeichen einen eigenen Zahlenvektor gibt.
