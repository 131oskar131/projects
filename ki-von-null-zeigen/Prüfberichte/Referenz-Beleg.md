# Referenz-Beleg

Bevor der Kurs entstand, wurde die ganze KI einmal als Referenz gebaut und laufen gelassen. Alle Kontrollwerte im Kurs stammen aus diesen Läufen. Der Referenz-Code ist nicht im Kurs, damit du selbst baust. Du bekommst ihn auf Nachfrage.

Stand: 2026-12-21, nachgeprüft am 2026-12-23. Linux-Container mit 4 Kernen, Python 3.13, NumPy 2.5.3. Zeiten auf deinem M2 sind geschätzt, nicht gemessen.

## Nur NumPy und math
Die KI-Bibliothek der Referenz und die Skripte für diesen Beleg importieren nur `numpy` und `math`. Gezählt mit dem Python-Parser (`ast`), nicht von Hand:

| Datei | Importe |
|---|---|
| Werkzeugkiste (`ki.py`) | numpy, math |
| Training Mini-GPT (wie L39) | numpy, math, ki (über eine kleine Datendatei, die selbst nur numpy, math und ki lädt) |
| Gradientencheck | numpy, math, ki |
| Training, Vergleich, Speichern, Laden | numpy, math, ki |

Ein paar Hilfsskripte zum Erzeugen der Kontrollwerte nutzen zusätzlich `sys`, `os`, `re` oder `time`, für Seeds, Pfade und Zeitmessung. Die KI selbst braucht sie nicht. Der Kurs verlangt von dir nur `numpy` und `math`; eine Suche über alle Lektionen findet keinen anderen Import.

## Gradientencheck unter 1e-5
Analytischer Gradient gegen numerischen Gradienten, schlechtester relativer Fehler je Baustein:

| Baustein | schlechtester Wert | Ergebnis |
|---|---|---|
| Linear + Kreuzentropie | 2.45e-09 | OK |
| MLP mit 2 Schichten | 1.22e-09 | OK |
| Embedding (doppelte Indizes) | 2.55e-11 | OK |
| Attention, ein Kopf | 3.71e-09 | OK |
| LayerNorm | 3.85e-08 | OK |
| Transformer-Block | 1.51e-07 | OK |
| Mini-GPT, ganz | 1.92e-06 | OK |

Laufzeit: 2,7 Sekunden. Am 23.12.2026 erneut gelaufen, nachdem `ki.py` die Funktionen `lade_mnist`, `trainiere` und `woerter` aus dem Bauplan bekommen hatte: dieselben sieben Werte, 4,5 Sekunden mit einem Thread.

## Mini-GPT schlägt Bigramm auf der Validierung
Beide Modelle werden auf genau denselben 49 408 Zeichen bewertet: 772 Fenster mit je 64 Zeichen aus den letzten 10 % von Faust.

| Modell | Validierungsverlust | Perplexität |
|---|---|---|
| Bigramm (Zählen, +1-Glättung, wie L27) | 2.4232 | 11.282 |
| Mini-GPT (113 096 Parameter, 1500 Schritte, wie L39) | 1.784 | 5.953 |
| Vorsprung | 0.6392 | |

Über alle Zeichenpaare der Validierung gerechnet hat das Bigramm 2.4234. Das ist der Wert in L27 und L42.

Trainingszeit: 1:49 min mit 4 Threads, 2:43 min mit einem Thread. Beide Läufe ergeben bitgleiche Gewichte.

## Geladenes Modell antwortet identisch
Antworten direkt nach dem Training, dann speichern als `.npz`, laden und dieselben Fragen noch einmal stellen:

| Prüfung | Ergebnis |
|---|---|
| Gewichte bitgleich | ja |
| Größte Abweichung der Logits nach „Habe nun, ach! “ | 0.0 |
| 200 Zeichen gierig | identisch |
| 200 Zeichen mit Temperatur 0.8, top-k 10, Seed 42 | identisch |
| Gleich dem Demo-Modell der Website (SHA-256 `f53af5f6790f2e6a…`) | ja |

Gierige Fortsetzung des geladenen Modells:

```text
Habe nun, ach! daß ich mit der Schönen schon.

MEPHISTOPHELES:
Der Schaft der Schaft und schern Schauen.

MEPHISTOPHELES
```

Die Website rechnet dasselbe Modell in JavaScript nach. Logits und 120 gierige Zeichen stimmen mit Python überein (siehe [[B10 Finale]] und [[Browser-Test]]).

## Alle Kontrollwerte
Ein Abgleich-Werkzeug liest jede Kontrollwert-Tabelle im Kurs und vergleicht sie mit den Ausgaben der Referenzläufe: 314 Werte, 314 passen, 0 falsch, 0 ohne Referenzwert (Stand 2026-12-23). Werte, die vom Zufall abhängen, wurden in M6 und M11 zusätzlich mit den Seeds 1 und 2 gerechnet: je Seed 36 Werte, alle in der Toleranz, 0 falsch. Das Training aus L39 kam mit Seed 1 auf 1.763, mit Seed 0 auf 1.784. Beide liegen im Bereich 1.70 … 1.87 von L39 K1.

Nach dem Umbau vom 23.12.2026 (M6 und M11 holen `trainiere`, `lade_mnist` und `woerter` jetzt aus `ki.py`) liefen beide Module noch einmal: M6 mit allen 16 Werten gleich, M11 mit einer Ausgabe, die Zeichen für Zeichen der alten gleicht.
