---
kurs: KI von Null
art: seite
titel: KI Startseite
---
# KI von Null

Du baust eine künstliche Intelligenz selbst, Zeile für Zeile: vom ersten Neuron über ein Netz, das Ziffern liest, bis zu einem Mini-GPT, das deinen Text im Stil von Goethes Faust fortsetzt. Dein KI-Code nutzt nur Python, NumPy und `math`. Keine fertigen KI-Bibliotheken, keine Blackbox.

> [!tip] Heute nur eins
> Fang mit [[L00 Systemstart]] an. Eine Notiz dauert 15 bis 25 Minuten. Mehr musst du heute nicht schaffen.

## Das brauchst du vorher
Python-Grundlagen reichen: Variablen, Listen, `for`, `if` und eigene Funktionen mit `def`. NumPy lernst du hier von null. Für die Mathe genügt der LK.

> [!todo] ▶ Tu das: Selbsttest (3 Min)
> Sag ohne Ausprobieren, was diese drei Stücke drucken.
>
> **A:** `for i in range(4): print(i * i)`
>
> **B:**
> ```python
> for w in ["a", "bb", "ccc"]:
>     if len(w) > 1:
>         print(w)
> ```
>
> **C:** `def f(a, b=2): return a * b`, danach `print(f(3), f(3, 5))`

> [!success]- Auflösung
> **A:** `0`, `1`, `4`, `9`, jede Zahl in einer eigenen Zeile · **B:** `bb` und `ccc`, je in einer Zeile · **C:** `6 15`. Alles richtig? Dann los mit L00. Eins falsch? Fang trotzdem mit L00 an und mach die Nebenquest direkt nach L01. Dort lernst du, eine `.py`-Datei zu schreiben und zu starten.

> [!nebenquest]- Nebenquest: Python in 20 Minuten
> Erst nach L01: Leg `aufwaermen.py` in `mein-code` an wie in L01 und starte sie mit `python3 aufwaermen.py`. Schritt für Schritt:
> 1. `zahlen = [3, 1, 4, 1, 5]`. Drucke Länge und Summe. Erwartet: `5 14`.
> 2. Drucke mit `for` und `if` nur die Zahlen größer als 2. Erwartet: 3, 4 und 5.
> 3. Schreib `def mittel(liste):`, die den Mittelwert zurückgibt. Erwartet für `zahlen`: `2.8`.
> 4. Zähl mit einem Dictionary, wie oft jede Zahl vorkommt. Erwartet: `{3: 1, 1: 2, 4: 1, 5: 1}`.
>
> Hängst du, schau im [[KI Spickzettel]] unter „Python“ nach.

## So startest du
1. [[L00 Systemstart]] richtet Terminal, Python und NumPy ein.
2. Doppelklick auf `Website/Start.command`. Die Kurs-Website öffnet sich unter `http://127.0.0.1:1337` mit der Level-Karte.
3. Ab dann: Lektion öffnen, die ▶-Kästen der Reihe nach machen, die Ausgabe deines Programms in den Prüfstand kopieren. Grün heißt: Deine Rechnung stimmt.
4. Druck K1, sobald dein Programm ihn kennt, und prüf ihn sofort. Warte nicht, bis alles fertig ist.
5. Jeder ▶-Kasten ist ein Haltepunkt. Danach darfst du aufhören, die Website merkt sich, wo du warst.

## So ist jede Notiz gebaut
| Teil | Wozu |
|---|---|
| Mission | worum es geht, in zwei Sätzen |
| ⚡ 5-Minuten-Version | der kleinste sinnvolle Schritt für Tage mit wenig Energie |
| Wozu? | warum das wichtig ist, mit echten Beispielen |
| Formel und Bild | das Prinzip, mit einem Rechenbeispiel |
| ▶ Tu das | kurze Aktionen mit Zeitangabe, immer nach wenigen Sätzen |
| Aufgabe | was du programmierst, mit Syntax-Beispiel, nie mit Lösung |
| Hinweise | drei Stufen: Tipp, Ansatz, Pseudocode |
| Kontrollwerte | die Sollwerte für den Prüfstand |
| Pannenhilfe | typische Fehler dieser Aufgabe mit Lösung |
| Nebenquest | Extra für Neugierige, freiwillig |

Es gibt vier Aufgabenarten: **bauen**, **vorhersagen**, **kaputt machen** und **fehler jagen**. Jedes Modul endet mit einem Bosskampf.

## Die Module
| Modul | Start | Boss | Darin |
|---|---|---|---|
| M0 Boot | [[L00 Systemstart]] | [[B0 Zugangscode]] | Werkbank, erstes Programm, Prüfstand |
| M1 NumPy | [[L02 Arrays]] | [[B1 Port-Scan-Matrix]] | Arrays, Rechnen ohne Schleifen, Matrizen |
| M2 Mathe | [[L06 Ableitung]] | [[B2 Gradienten-Jagd]] | Ableitung, Kettenregel, Gradient, Wahrscheinlichkeit |
| M3 Daten | [[L10 Daten finden]] | [[B3 Daten-Pipeline]] | MNIST laden, Bytes lesen, Daten aufteilen |
| M4 Neuron | [[L13 Das erste Neuron]] | [[B4 Null-Detektor]] | Neuron, Verlust, Gradientenabstieg |
| M5 Backprop | [[L17 Softmax]] | [[B5 Gradienten-Prüfstand]] | Softmax, Kreuzentropie, Backpropagation, Gradientencheck |
| M6 Ziffern | [[L22 Ziffern-Netz]] | [[B6 Ziffernleser]] | Ziffern-Netz, Initialisierung, Adam, Overfitting |
| M7 Sprache | [[L26 Tokenizer]] | [[B7 Neuronales Bigramm]] | Tokenizer, Bigramm, Embeddings |
| M8 Transformer | [[L30 Attention]] | [[B8 Transformer-Turm]] | Attention, Multi-Head, Position, LayerNorm, Residuals |
| M9 Mini-GPT | [[L38 Mini-GPT]] | [[B9 Dein Text]] | GPT bauen, trainieren, Temperatur, Top-k, Bewertung |
| M10 Archiv | [[L43 Speichern]] | [[B10 Finale]] | Speichern, Laden, Time Capsule, Finale live |
| M11 Weltkarte | [[L46 CNN]] | [[B11 Angriff und Abwehr]] | CNN, RNN, Diffusion, BPE, GPUs, Skalierung, Feintuning, RLHF, Halluzinationen, Bias, Sicherheit |

## Wichtige Seiten
- [[KI Masterplan]]: alle Module, Zeitbedarf, Wochenplan, Pflichtthemen.
- [[KI Fortschritt]]: alle Notizen zum Abhaken, dazu Punkte und Ränge.
- [[KI Glossar]]: jeder Begriff in einem Satz.
- [[KI Spickzettel]]: Syntax und Formeln zum Nachschlagen.
- [[KI Pannenhilfe]]: wenn etwas klemmt.
- [[KI Bauplan]]: alle Funktionen deiner `ki.py` und alle Dateiformate.

## Der Kursordner
```text
KI von Null/
├── KI Startseite.md     diese Seite, dazu Masterplan, Glossar und Co.
├── Lektionen/           M00 Boot bis M11 Weltkarte
├── mein-code/           dein Code: ki.py und ein Skript pro Lektion
├── modelle/             deine trainierten Modelle als .npz
├── daten/               Faust, Tell und später MNIST, Lizenzen in LIZENZEN.md
└── Website/             Start.command, Terminal hier.command, der Server
```

## Drei Regeln
1. Dein KI-Code importiert nur `numpy` und `math`, dazu deine eigene `ki.py`.
2. Erst selbst versuchen, dann die Hinweise Stufe für Stufe aufklappen. Zugeklappt sind sie nur in Obsidian und auf der Website. Öffne die Lektionen darum nicht im Texteditor, sonst stehen alle Stufen offen da.
3. Ein grüner Prüfstand zählt mehr als Perfektion. Pausen auch.
