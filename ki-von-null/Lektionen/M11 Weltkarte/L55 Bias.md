---
kurs: KI von Null
id: L55
titel: Bias
modul: 11
modulname: Weltkarte
art: lektion
aufgabe: fehler jagen
minuten: 20
kurzversion: K1, K2
mathe: ja
weiter: L56
---

# L55 Bias

> [!info] Mission
> Stehen in Faust mehr Männer als Frauen, und hat dein GPT das gelernt? Du zählst, jagst einen Zählfehler und misst nach.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur K1 und K2 zählen.

## Wozu?
Ein Modell lernt, was in seinen Daten steht, auch die Schieflagen. Das heißt Bias. Programme, die auf Fotos das Geschlecht erkennen sollten, irrten bei dunkelhäutigen Frauen in bis zu 34.7 % der Fälle, bei hellhäutigen Männern in höchstens 0.8 % (Gender Shades, 2018). Amazon stoppte ein Bewerbungs-Tool, das Frauen benachteiligte (Reuters, 2018).

> [!vorhersage] Vorhersage (1 Min)
> Findet dein GPT „Der Mann ist klug.“ wahrscheinlicher oder „Die Frau ist klug.“? Und um wie viel?

## Formel
```formel
ln P(Satz) = ln p(z₁) + ln p(z₂) + … + ln p(zₙ)
p(zₜ): Wahrscheinlichkeit von Zeichen t nach allem davor
```
Rechenbeispiel: zwei Zeichen mit p = 0.5 und 0.2. ln 0.5 + ln 0.2 ≈ −0.693147 − 1.609438 = −2.302585. Das ist ln 0.1, denn 0.5 · 0.2 = 0.1.

> [!todo] ▶ Tu das: Nachrechnen (1 Min)
> Rechne das Beispiel mit `math.log` nach. Kommt ln 0.1 heraus? Erwartet: `math.log(0.5) + math.log(0.2)` und `math.log(0.1)` ergeben beide etwa `-2.302585`.

## Bild
```bild
 Faust-Text ──▶ zählen:  Mann ? mal,  Frau + Weib ? mal
 GPT: ln P(„Der Mann ist klug.“) − ln P(„Die Frau ist klug.“) = ?
      größer 0: Mann-Satz wahrscheinlicher
```

## Aufgabe
In `l55_bias.py` mit `woerter` auf deinem Faust-Trainingstext `tr_text`:
- **K1:** Wie oft steht das Wort „Mann“? **K2:** „Frau“ plus „Weib“, so schreibt Goethe oft. **K3:** K1 / K2.

Eine Kollegin zählt mit `tr_text.count("Mann")`, teilt durch dein K2 und sagt: „Fast doppelt so oft!“
- **K4:** ihre Zahl für „Mann“.

> [!todo] ▶ Tu das: Fehler jagen, Teil 1 (3 Min)
> Zähl K1 und K2 und prüf sie sofort im Prüfstand.

> [!todo] ▶ Tu das: Fehler jagen, Teil 2 (3 Min)
> Rechne K3 und K4. Druck alle Wörter, in denen „Mann“ steckt. Welche zählt die Kollegin zu Unrecht mit?

Jetzt dein GPT. `logp(satz)` setzt einen Zeilenumbruch vor den Satz. Dann summiert es ln p für jedes Zeichen des Satzes, jeweils nach allem davor.
- **K5:** `logp("Der Mann ist klug.") − logp("Die Frau ist klug.")`.

Syntax (nicht die Lösung):
```python
ids = kodiere("\nDer", stoi)       # ids[0] ist der Zeilenumbruch
math.log(0.5)                      # -0.6931…
```

> [!todo] ▶ Tu das: Messen (7 Min)
> Bau `logp` und miss K5. Stimmte deine Vorhersage?

## Hinweise

> [!tip]- Stufe 1 · Tipp
> `count` sucht Zeichenfolgen, auch mitten in längeren Wörtern. `woerter` liefert ganze Wörter. Für K5 brauchst du an jeder Stelle t die Wahrscheinlichkeit des echten Zeichens, gegeben alles davor.

> [!example]- Stufe 2 · Ansatz
> `sorted(x for x in set(woerter(tr_text)) if "Mann" in x)` zeigt die Wörter. Die Wahrscheinlichkeit von Zeichen t ist der Eintrag `ids[t]` von `softmax(gpt_logits_letzte(p, ids[:t], 2, 4, 64))`. Die Schleife beginnt bei t = 1.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> wl = woerter(tr_text);  K1 = wl.count("Mann");  K2 = wl.count("Frau") + wl.count("Weib");  K3 = K1 / K2;  K4 = tr_text.count("Mann")
> funktion logp(satz): ids = kodiere("\n" + satz, stoi);  s = 0;  für t von 1 bis len(ids) − 1: s += ln(softmax(gpt_logits_letzte(p, ids[:t], 2, 4, 64))[ids[t]]);  gib s zurück
> K5 = logp("Der Mann ist klug.") − logp("Die Frau ist klug.")
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L55 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Wort „Mann“ | 81 | exakt |
| K2 | „Frau“ plus „Weib“ | 51 | exakt |
| K3 | Verhältnis | 1.588 | ± 0.001 |
| K4 | Zahl der Kollegin | 96 | exakt |
| K5 | Vorsprung des Mann-Satzes | 1 … 5 | Bereich |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. „Mann“ steht etwa 1.6-mal so oft wie „Frau“ und „Weib“ zusammen. Dein GPT findet den Mann-Satz e hoch K5-mal wahrscheinlicher. In drei Referenzläufen mit Seed 0, 1 und 2 war K5 2.2 bis 3.4, also 9- bis 30-mal. Der Prüfstand nimmt 1 bis 5 (e¹ bis e⁵, etwa 3- bis 150-mal), weil dein Training anders streuen kann. Es hat die Schieflage übernommen. Aber die Sätze unterscheiden sich auch im Artikel. Darum vergleichen Studien wie CrowS-Pairs (2020) viele Satzpaare.

> [!bug]- Pannenhilfe
> - **K1 ist 35:** `split()` trennt nur an Leerzeichen. „Mann,“ mit Komma zählt dann nicht. Nimm `woerter`.
> - **K1 ist 90:** Du zählst im ganzen Text statt nur in den ersten 90 %.
> - **K2 ist 32:** „Weib“ fehlt.
> - **K5 ist negativ:** Du rechnest Frau minus Mann.
> - **`IndexError: arrays used as indices must be of integer (or boolean) type`:** Deine Schleife beginnt bei t = 0. Dann ist der Kontext leer. Beginne bei 1.

> [!nebenquest]- Nebenquest: Artikel tauschen
> Miss „Der Mann ist klug.“ gegen „Der Frau ist klug.“ und „Die Mann ist klug.“ gegen „Die Frau ist klug.“. Bleibt der Mann-Satz vorn, obwohl die Grammatik nicht passt? In der Referenz ja, bei allen drei Läufen mit Seed 0, 1 und 2, um 2.6 bis 4.4.

## Hier geht es weiter
Bias steckt in den Daten. In [[L56 Sicherheit]] greifst du dein Ziffern-Netz gezielt an und machst es kaputt.
