---
kurs: KI von Null
id: L54
titel: Halluzinationen
modul: 11
modulname: Weltkarte
art: lektion
aufgabe: vorhersagen
minuten: 15
kurzversion: K4, K2
mathe: nein
weiter: L55
---

# L54 Halluzinationen

> [!info] Mission
> Dein GPT erfindet Wörter, die nie in Faust standen. Sag voraus, wie viele es sind, je nach Temperatur. Dann miss nach.

> [!kurz]- ⚡ 5-Minuten-Version
> 1. In `l54_halluzinationen.py`: Wortschatz wie in L53, also `set(woerter(text[:n]))` mit den ersten 90 % von `faust.txt`. **K4:** wie viele Wörter er hat.
> 2. Modell laden, 2000 Zeichen nach einem Zeilenumbruch mit Temperatur 1.0, ohne Top-k, frischer `np.random.default_rng(0)`. **K2:** Anteil der Wörter, die nicht im Wortschatz stehen.
>
> Die anderen Temperaturen kommen beim nächsten Mal.

## Wozu?
Ein Sprachmodell sagt das wahrscheinlichste nächste Token voraus, nicht das wahre. Darum erfindet es manchmal Dinge, die überzeugend klingen: Zitate, Quellen, Fakten. Das heißt Halluzination. Bei deinem Zeichen-GPT siehst du es direkt: Es baut Wörter, die nur nach Goethe klingen.

> [!vorhersage] Vorhersage (1 Min)
> Welcher Anteil der Wörter ist erfunden, bei Temperatur 0.5, 1.0 und 1.5? Schreib drei Zahlen auf.

## Bild
```bild
 Text ──▶ woerter ──▶ im Wortschatz?   ja: bekannt   nein: erfunden
 Anteil erfunden = erfundene Wörter / alle Wörter
 τ = 0.5: ?      τ = 1.0: ?      τ = 1.5: ?
```

> [!todo] ▶ Tu das: Kopfrechnen (1 Min)
> Dein GPT schreibt „Habe nun, ach! Philosophie und Hackerei“. Angenommen, nur „Hackerei“ fehlt im Wortschatz. Wie groß ist der Anteil erfundener Wörter?

> [!success]- Sofort-Kontrolle
> Die Wörter sind Habe, nun, ach, Philosophie, und, Hackerei. Eins von sechs ist erfunden, der Anteil ist 1/6 ≈ 0.167.

## Aufgabe
`woerter` steht seit L53 in deiner `ki.py`. In `l54_halluzinationen.py`: Modell laden wie in L52, Wortschatz wie in L53. Erzeuge für jede Temperatur 2000 Zeichen nach einem Zeilenumbruch, ohne Top-k, jedes Mal mit einem frischen `np.random.default_rng(0)`. Zähle jedes Vorkommen, auch Wiederholungen.
- **K4:** Wie viele Wörter hat dein Wortschatz?
- **K1:** Anteil erfundener Wörter bei Temperatur 0.5. **K2:** bei 1.0. **K3:** bei 1.5.

Syntax (nicht die Lösung):
```python
for tau in (0.5, 1.0, 1.5):        # eine Schleife über drei Temperaturen τ
"Ach" not in {"Ach", "Gott"}       # False
```

> [!todo] ▶ Tu das: Messen, Teil 1 (4 Min)
> Drucke zuerst K4 und prüf ihn. Dann nur Temperatur 1.0: Miss K2 und prüf ihn sofort im Prüfstand. Druck die ersten 10 erfundenen Wörter und lies sie laut.

> [!todo] ▶ Tu das: Messen, Teil 2 (4 Min)
> Jetzt die Schleife über alle drei Temperaturen: K1 bis K3. Stimmen deine drei Zahlen aus der Vorhersage?

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Ein Wort ist erfunden, wenn es nicht im Wortschatz steht. Der Anteil ist: erfundene Wörter geteilt durch alle Wörter des Texts.

> [!example]- Stufe 2 · Ansatz
> `w = woerter(text)`. Zähl die Wörter aus `w`, die nicht im Wortschatz stehen, und teile durch `len(w)`. Den rng erzeugst du in der Schleife über die Temperaturen jedes Mal neu, damit alle drei Texte mit demselben Zufall starten.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> p, stoi, itos = modell laden;  wortschatz = menge(woerter(trainingstext))
> für τ in 0.5, 1.0, 1.5:  rng = default_rng(0);  text = dekodiere(generiere(p, kodiere("\n", stoi), 2000, 2, 4, 64, τ, 0, rng), itos)
>     w = woerter(text);  drucke anzahl(wörter in w, die nicht im wortschatz stehen) / len(w)
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L54 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | erfunden bei τ = 0.5 | 0.18 … 0.33 | Bereich |
| K2 | erfunden bei τ = 1.0 | 0.40 … 0.58 | Bereich |
| K3 | erfunden bei τ = 1.5 | 0.62 … 0.80 | Bereich |
| K4 | Wörter im Wortschatz | 14189 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Je heißer, desto mehr erfindet dein GPT. Aber selbst bei Temperatur 0.5 ist etwa jedes vierte Wort erfunden. In der Referenz kamen bei τ = 1.0 zum Beispiel „Trepcht“ und „stückwäckt“. Große Modelle erfinden ganze Fakten. Darum: Quellen nachschlagen und prüfen.

> [!bug]- Pannenhilfe
> - **K4 ist 15374:** Dein Wortschatz nimmt den ganzen Faust. Nimm nur die ersten 90 %, `text[:n]` wie in L53.
> - **K2 ist etwa 0.99:** Dein Wortschatz ist `set(text)`, also eine Menge von Zeichen. Nimm die Menge der Wörter.
> - **K2 ist etwa 0.59:** Du zählst jedes Wort nur einmal, etwa über `set(w)`. Zähle alle Vorkommen.
> - **K1, K2 und K3 sind gleich:** Du gibst τ nicht an `generiere` weiter. Dann rechnet es immer mit 1.0.
> - **Alle drei sind 0.0:** Dein Wortschatz kommt aus dem erzeugten Text statt aus dem Trainingstext.

> [!nebenquest]- Nebenquest: Erfunden oder nur unbekannt?
> Such unter den erfundenen Wörtern eins, das es im Deutschen gibt. Dein Wortschatz kennt nur Faust: Ein echtes Wort, das dort nicht vorkommt, zählt hier auch als erfunden. Dein Maß misst also „steht in Faust“, nicht „ist richtig“. Auch große Modelle werden mit solchen Ersatzmaßen bewertet.

## Hier geht es weiter
Dein GPT übernimmt, was in Faust häufig steht, und auch, was fehlt. In [[L55 Bias]] jagst du einen Zählfehler und misst, ob dein GPT Männer bevorzugt.
