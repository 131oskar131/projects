---
kurs: KI von Null
id: L42
titel: Bewertung
modul: 9
modulname: Mini-GPT
art: lektion
aufgabe: vorhersagen
minuten: 20
kurzversion: K1, K3
mathe: ja
weiter: B9
---

# L42 Bewertung

> [!info] Mission
> Ein Verlust von 1.78 sagt wenig. Du übersetzt ihn in Zahlen, die man fühlen kann, und vergleichst Raten, Bigramm und dein GPT.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur K1 und K3: K1 rechnest du mit der Formel unter „Formel“. K3 = `math.exp(val_verlust(p))` mit deinem Modell aus L39, geladen wie in L40. So siehst du deine eigene Zahl.

## Wozu?
Perplexität heißt: Das Modell ist im Schnitt so unsicher, als würfle es zwischen so vielen Zeichen. Bits pro Zeichen sagt, wie viel Platz ein Kompressor mit diesem Modell bräuchte. Vorhersagen und Komprimieren sind dasselbe Problem. Und der Abstand zwischen Trainings- und Validierungsverlust zeigt dir Overfitting, wie in L25.

## Formel
```formel
Perplexität = e^Verlust          Bits pro Zeichen = Verlust / ln 2          reines Raten: Verlust = ln V, Perplexität = V
```
Rechenbeispiel: Verlust 0.6931 = ln 2. Dann ist die Perplexität 2 und es braucht 1 Bit pro Zeichen, wie ein Münzwurf.

> [!warum]- Warum diese Formeln?
> - **Perplexität:** Wie in L27 hergeleitet, ist e^Verlust = (1/p₁ · 1/p₂ · … · 1/p_N)^(1/N), das geometrische Mittel der Kehrwerte. Gibt das Modell jedem richtigen Zeichen p = 1/k, kommt genau k heraus.
> - **Bits:** Ein guter Kompressor braucht für ein Zeichen mit Wahrscheinlichkeit p etwa −log₂ p Bits (Shannon, 1948). Beispiel: p = 1/2 kostet 1 Bit, p = 1/8 kostet 3 Bits.
> - Wegen log₂ p = ln p / ln 2 ist der mittlere Bedarf −(1/N) · Σ log₂ pᵢ = Verlust / ln 2.

> [!vorhersage] Vorhersage (1 Min)
> Ein Modell rät gleichmäßig zwischen allen 72 Zeichen. Welche Perplexität hat es? Und dein GPT: eher 30, 6 oder 2?

## Bild
```bild
 Perplexität (kleiner ist besser)
 72     ████████████████████████████████████   Raten
 11.3   █████▌                                 Bigramm
  ?     ?                                      dein GPT
  1     ▏                                      perfekt: immer sicher und richtig
```

## Aufgabe
In `l42_bewertung.py` lädst du dein Modell wie in L40. `val_verlust` und die Zeilen, die `va` bauen, kopierst du aus `l39_training.py`. Nicht importieren: `import l39_training` startet das Training neu.
- **K1:** Perplexität beim reinen Raten. **K2:** Perplexität deines Bigramms (Verlust 2.4234).
- **K3:** Perplexität deines GPT. **K4:** seine Bits pro Zeichen.

Syntax (nicht die Lösung):
```python
math.exp(1.0), math.log(2)       # e hoch 1 und ln 2
```

> [!todo] ▶ Tu das: Übersetzen, Teil 1 (2 Min)
> Rechne K1 und K2, dafür reicht `math`. Prüf beide sofort im Prüfstand. Stimmt deine Vorhersage fürs Raten?

> [!todo] ▶ Tu das: Übersetzen, Teil 2 (3 Min)
> Jetzt dein GPT: K3 und K4. Trag es ins Bild ein.

Overfitting-Test: `rng = np.random.default_rng(123)`, dann 256 Trainingsfenster mit `ix = rng.integers(0, len(tr) - 65, 256)`. Ihr Verlust mit `gpt_vor` und `kreuzentropie`, ohne Training.
- **K5:** Trainingsverlust minus Validierungsverlust.

> [!todo] ▶ Tu das: Overfitting-Test (6 Min)
> Miss K5. Ist dein GPT ein Auswendiglerner oder versteht es Muster?

## Hinweise

> [!tip]- Stufe 1 · Tipp
> K1 ist eine Kopfrechnung: e hoch ln 72. Für K3 und K4 brauchst du nur deinen Validierungsverlust.

> [!example]- Stufe 2 · Ansatz
> K3 = `math.exp(val_verlust(p))`, K4 = derselbe Verlust geteilt durch `math.log(2)`. Für K5 stapelst du die 256 Fenster und ihre Ziele wie in L39 und rechnest einmal vorwärts.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> v = val_verlust(p);  K1 = exp(ln 72);  K2 = exp(2.4234);  K3 = exp(v);  K4 = v / ln 2
> ix = 256 startpunkte aus rng(123);  x, y = fenster;  lg = gpt_vor(p, x, 2, 4)[0]
> K5 = kreuzentropie(lg flach, y flach)[0] − v
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L42 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Perplexität beim Raten | 72 | ± 0.001 |
| K2 | Perplexität Bigramm | 11.284 | ± 0.001 |
| K3 | Perplexität deines GPT | 5.47 … 6.49 | Bereich |
| K4 | Bits pro Zeichen deines GPT | 2.45 … 2.70 | Bereich |
| K5 | Training minus Validierung | −0.15 … 0.0 | Bereich |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Dein GPT schwankt im Schnitt nur noch zwischen etwa 6 Zeichen statt 11. K5 ist klein: Es lernt Muster und kaum Text auswendig.

> [!bug]- Pannenhilfe
> - **K3 ist etwa 75:** Du misst das untrainierte GPT. Lade das Modell aus `modelle/mini_gpt.npz`.
> - **K4 ist etwa 1.24:** Du hast mit ln 2 malgenommen statt geteilt.
> - **K5 ist genau 0:** Du hast zweimal dieselben Daten gemessen.
> - **K5 liegt nahe 0, aber K3 stimmt nicht:** Prüf, ob du für K5 wirklich `tr` und für K3 wirklich `va` nimmst.

> [!nebenquest]- Nebenquest: GPT gegen gzip
> Im Terminal: `gzip -9 -c ../daten/faust.txt | wc -c`. Rechne 8 · Bytes / 494441. In der Referenz braucht gzip 3.34 Bits pro Zeichen, das GPT etwa 2.6. Ganz fair ist das nicht: gzip muss sein Wörterbuch mitspeichern, dein GPT seine Parameter nicht.

## Hier geht es weiter
Du weißt jetzt, wie gut dein GPT ist. Im Bosskampf [[B9 Dein Text]] setzt es deinen eigenen Text fort, im Terminal und live auf der Website.
