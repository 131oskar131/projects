---
kurs: KI von Null
id: L10
titel: Daten finden
modul: 3
modulname: Daten
art: lektion
aufgabe: bauen
minuten: 15
kurzversion: K1
mathe: nein
weiter: L11
---

# L10 Daten finden

> [!info] Mission
> Du lädst 70 000 handgeschriebene Ziffern aus dem Netz und prüfst wie ein Forensiker, dass keine Datei verändert wurde.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur die Datei `train-images-idx3-ubyte.gz` laden und K1 prüfen.

## Wozu?
Eine KI lernt nur aus Beispielen. Für Ziffern ist MNIST der Klassiker: 60 000 Trainings- und 10 000 Testbilder, je 28 × 28 Pixel, seit 1998 frei verfügbar (Lizenz CC BY-SA 3.0). Bevor du Daten nutzt, prüfst du drei Dinge: Herkunft, Lizenz, Prüfsumme.

> [!todo] ▶ Tu das: Ort (1 Min)
> Öffne `Website/Terminal hier.command` und wechsle mit `cd ../daten` in den Datenordner.

## Bild
```bild
 Internet ──curl──▶ 4 × .gz ──shasum──▶ Fingerabdruck stimmt? ──gunzip──▶ 4 Rohdateien
                    11,6 MB                 nein: löschen!                  55 MB
```

## Aufgabe
Lade die vier Dateien vom Spiegelserver. Das ist ein Terminal-Befehl, kein KI-Code, darum steht er hier komplett:
```bash
for f in train-images-idx3-ubyte train-labels-idx1-ubyte t10k-images-idx3-ubyte t10k-labels-idx1-ubyte; do curl -fLO https://storage.googleapis.com/cvdf-datasets/mnist/$f.gz; done
```

> [!todo] ▶ Tu das: Laden, erster Fingerabdruck (3 Min)
> Lade die Dateien mit dem Befehl oben. Dann `shasum -a 256 train-images-idx3-ubyte.gz`. Die ersten 8 Zeichen sind K1. Trag K1 sofort in den Prüfstand ein. Grün heißt: Die Datei ist Byte für Byte die echte.

> [!todo] ▶ Tu das: Rest prüfen (2 Min)
> `shasum -a 256 *.gz` und `ls -l *.gz`. Lies K2 und K3 ab. Erst wenn alles stimmt: `gunzip *.gz`.

- **K1:** die ersten 8 Zeichen des Fingerabdrucks von `train-images-idx3-ubyte.gz`.
- **K2:** dasselbe für `t10k-images-idx3-ubyte.gz`.
- **K3:** Größe von `train-images-idx3-ubyte.gz` in Bytes.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> `shasum -a 256` gibt pro Datei eine lange Zeile aus: erst der Fingerabdruck, dann der Name.

> [!example]- Stufe 2 · Ansatz
> Bei `ls -l` steht die Größe in Bytes in der Spalte direkt vor dem Datum.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> im ordner daten: vier dateien mit curl laden
> fingerabdrücke anzeigen -> K1, K2 = die ersten 8 zeichen
> größen anzeigen -> K3
> alles grün? dann entpacken
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L10 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | SHA-256 Trainingsbilder, erste 8 Zeichen | 440fcabf… | exakt |
| K2 | SHA-256 Testbilder, erste 8 Zeichen | 8d422c7b… | exakt |
| K3 | Größe der Trainingsbilder (.gz) in Bytes | 9912422 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Tipp die drei Werte in den Prüfstand. Grün? Dann entpacken. Danach liegen vier Dateien ohne `.gz` im Ordner.

> [!bug]- Pannenhilfe
> - **`curl: (6) Could not resolve host`:** Kein Internet. WLAN prüfen.
> - **`curl: (22) The requested URL returned error: 404` oder K1 falsch:** Der Spiegel hakt. Lösch die `.gz`-Dateien und nimm im Befehl `https://ossci-datasets.s3.amazonaws.com/mnist/` statt der Google-Adresse.
> - **`gunzip: … not in gzip format`:** Du hast eine Fehlerseite statt der Datei geladen. Löschen, neu laden.
> - **SSD voll:** Du brauchst kurz etwa 70 MB. Nach L12 bleiben nur 11,5 MB übrig.

> [!nebenquest]- Nebenquest: Ein Zeichen ändert alles
> Vergleiche `echo hallo | shasum -a 256` mit `echo hallo! | shasum -a 256`. Ein Zeichen mehr, und der Fingerabdruck ist komplett anders. Darum merkt man jede Manipulation an Trainingsdaten (Data Poisoning) sofort.

## Hier geht es weiter
Die Rohdaten liegen da, aber es sind nur Bytes. In [[L11 Dateiformat knacken]] liest du sie aus und siehst deine erste Ziffer.
