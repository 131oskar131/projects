---
kurs: KI von Null
id: L12
titel: Daten aufteilen
modul: 3
modulname: Daten
art: lektion
aufgabe: kaputt machen
minuten: 25
kurzversion: K4, K5
mathe: nein
weiter: B3
---

# L12 Daten aufteilen

> [!info] Mission
> Du teilst die Daten in Training, Validierung und Test und speicherst alles in einer kompakten Datei. Dann machst du das Aufteilen absichtlich kaputt und siehst, wie leicht man sich selbst belügt.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur Teil 2, das Kaputtmachen: K4 und K5.

## Wozu?
Eine KI, die man mit den Prüfungsfragen trainiert, besteht jede Prüfung und kann trotzdem nichts. Darum trennst du streng: Mit Training lernt sie, mit Validierung prüfst du während der Arbeit, und der Test bleibt bis zum Schluss im Tresor.

## Bild
```bild
 60 000 Trainingsbilder ──▶ [ 50 000 Training ][ 10 000 Validierung ]
 10 000 Testbilder      ──▶ [ 10 000 Test: erst ganz am Ende öffnen ]
 Faust-Text             ──▶ [ erste 90 % Training ][ letzte 10 % Validierung ]
```

> [!todo] ▶ Tu das: Nachdenken (1 Min)
> Warum schneidest du den Faust-Text am Stück, statt jedes zehnte Zeichen in die Validierung zu legen?

> [!success]- Sofort-Kontrolle
> Dann stünde jedes Validierungszeichen mitten in Sätzen, die das Modell im Training gesehen hat. Es kennt die Prüfungsfragen dann fast schon. Ein Stück am Ende ist echtes Neuland.

## Aufgabe
In `l12_aufteilen.py`, drei Teile.

**Teil 1, MNIST:** Lade alle vier Dateien mit `lade_idx`. Training = die ersten 50 000, Validierung = die letzten 10 000 der Trainingsdatei, Test = die Testdatei. Speichere alles als `../daten/mnist.npz` mit den Namen `x_train`, `y_train`, `x_val`, `y_val`, `x_test`, `y_test`.
- **K1:** Siebenen in der Validierung. **K2:** mittlerer Pixelwert des Trainings, auf 0 bis 1 skaliert. **K3:** Größe von `mnist.npz` in MB (10⁶ Bytes).

Syntax (nicht die Lösung):
```python
np.savez_compressed("../daten/test.npz", a=np.zeros(3))    # speichert unter dem Namen a
text = open("../daten/faust.txt", encoding="utf-8").read()
len(np.fromfile("../daten/test.npz", dtype=np.uint8))      # Dateigröße in Bytes
```

> [!todo] ▶ Tu das: Teil 1a (3 Min)
> Laden und teilen. Drucke K1 und prüf ihn sofort im Prüfstand.

> [!todo] ▶ Tu das: Teil 1b (5 Min)
> Speichern, dann K2 und K3 drucken.

> [!vorhersage] Vorhersage (1 Min)
> 100 Labels: erst 50 Nullen, dann 50 Einsen. Du nimmst die ersten 80 als Training, die letzten 20 als Validierung. Wie viele Nullen landen in der Validierung?

**Teil 2, kaputt machen:** `ys = np.repeat([0, 1], 50)`. **K4:** Nullen unter den letzten 20 ohne Mischen. **K5:** dasselbe, nachdem du `ys` mit `np.random.default_rng(0).permutation(100)` gemischt hast.

**Teil 3, Text:** Lies `../daten/faust.txt`. **K6:** Länge in Zeichen. **K7:** Grenze `int(0.9 * Länge)`. **K8:** Länge der Validierung.

> [!todo] ▶ Tu das: Teil 2 und 3 (6 Min)
> Drucke K4 bis K8. Vergleiche K4 mit deiner Vorhersage.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Ein gemischtes Array bekommst du, indem du es mit einer Liste gemischter Indizes indizierst: `ys[perm]`.

> [!example]- Stufe 2 · Ansatz
> K2: `x_train.mean() / 255` spart Speicher gegenüber `(x_train / 255).mean()`, Ergebnis gleich. K3: Bytes durch 1 000 000.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> bilder, labels = lade_idx(train-dateien);  tb, tl = lade_idx(t10k-dateien)
> x_train = bilder[:50000]; x_val = bilder[50000:]  (labels genauso)
> speichern mit savez_compressed -> K1 = anzahl (y_val == 7), K2 = mittelwert / 255, K3 = bytes / 1e6
> K4 = anzahl nullen in ys[80:];  perm = rng(0).permutation(100);  K5 = anzahl nullen in ys[perm][80:]
> n = int(0.9 * länge text);  K6 = länge, K7 = n, K8 = länge - n
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L12 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Siebenen in der Validierung | 1090 | exakt |
| K2 | mittlerer Pixelwert Training (0 bis 1) | 0.130961 | ± 0.000001 |
| K3 | Größe von `mnist.npz` in MB | 11.49 | ± 5 % |
| K4 | Nullen in der Validierung, ungemischt | 0 | exakt |
| K5 | Nullen in der Validierung, gemischt | 5 … 15 | Bereich |
| K6 | Zeichen im Faust-Text | 494441 | exakt |
| K7 | Grenze Training/Validierung | 444996 | exakt |
| K8 | Zeichen in der Validierung | 49445 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. K4 = 0: Ungemischt hätte deine Validierung nur Einsen gesehen und dir falsche Sicherheit gegeben.

> [!todo] ▶ Tu das: Platz schaffen (1 Min, freiwillig)
> `mnist.npz` ist da und K1 ist grün? Dann lösch die Rohdateien mit `rm ../daten/*-ubyte`. Das spart 55 MB. L10 holt sie jederzeit zurück.

> [!bug]- Pannenhilfe
> - **Der Mac wird zäh:** `x_train / 255` legt eine Kopie mit 314 MB an. Rechne `x_train.mean() / 255`, das Ergebnis ist gleich.
> - **K5 liegt außerhalb:** Du hast die Labels vor dem Mischen schon geteilt. Erst mischen, dann die letzten 20 nehmen.
> - **K6 ist größer als 494441:** Du zählst Bytes statt Zeichen. Umlaute brauchen 2 Bytes. `open(…, encoding="utf-8").read()` zählt Zeichen.

> [!nebenquest]- Nebenquest: Warum Text nicht mischen?
> Mische die Zeichen des Faust-Textes einmal zufällig und lies 100 davon. Ein Sprachmodell lernt aus der Reihenfolge. Darum schneidet man Text am Stück.

## Hier geht es weiter
Deine Daten sind sauber getrennt. Im Bosskampf [[B3 Daten-Pipeline]] machst du sie trainingsfertig.
