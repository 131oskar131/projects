---
kurs: KI von Null
id: L25
titel: Overfitting
modul: 6
modulname: Ziffern
art: lektion
aufgabe: kaputt machen
minuten: 20
kurzversion: K4, K1
mathe: nein
weiter: B6
---

# L25 Overfitting

> [!info] Mission
> Du gibst deinem Netz nur 500 Bilder und lässt es 100 Runden lang darauf lernen. Es wird perfekt, auf genau diesen 500. Dann siehst du, wie es bei neuen Bildern versagt.

> [!kurz]- ⚡ 5-Minuten-Version
> 1. In `l25_overfitting.py`: Daten mit `lade_mnist`, dann `rng = np.random.default_rng(0)` und `p = mlp_init(rng, [784, 128, 10])`.
> 2. **K4:** noch vor dem Training der Verlust auf den ersten 500 Trainingsbildern. Gleich prüfen.
> 3. Training wie unter „Aufgabe“ (nur Sekunden). **K1:** Genauigkeit auf diesen 500 Bildern.
>
> K2 und K3 schaust du dir beim nächsten Mal an.

## Wozu?
Ein Spamfilter, der nur deine alten Mails auswendig kennt, fällt bei jedem neuen Trick durch. Das ist Overfitting: Das Modell merkt sich Einzelfälle statt Regeln. Die Validierung aus L12 ist dein Alarm dafür.

> [!vorhersage] Vorhersage (1 Min)
> Nach 100 Runden erkennt das Netz alle 500 Trainingsbilder richtig. Wie viel Prozent der 10 000 neuen Validierungsbilder schafft es? Tipp eine Zahl.

## Bild
```bild
 Genauigkeit
 1.0 │        Training ▁▂▃▅▆▇██████████████████
     │      ▁▃▅▆▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇  Validierung
     │    ▂▅                      ◀── die Lücke = Overfitting
     │  ▁▃
     └──────────────────────────────── Runden
```

## Aufgabe
In `l25_overfitting.py`: `rng = np.random.default_rng(0)`, `mlp_init(rng, [784, 128, 10])`, dann `trainiere` mit Adam, lr = 0.001, auf den ersten 500 Trainingsbildern, 100 Epochen, Stapel 50.
- **K4:** Verlust auf diesen 500 Bildern direkt nach `mlp_init`, noch vor dem Training.
- **K1:** Genauigkeit auf diesen 500 Trainingsbildern, nach dem Training.
- **K2:** Genauigkeit auf der ganzen Validierung.
- **K3:** die Lücke K1 − K2.

Syntax (nicht die Lösung):
```python
Xklein, yklein = Xtr[:500], ytr[:500]
trainiere(p, Xklein, yklein, rng, 100, 0.001, batch=50, adam=True)
```

> [!todo] ▶ Tu das: Kaputt machen, Teil 1 (2 Min)
> Drucke K4 noch vor dem Training und prüf ihn sofort.

> [!todo] ▶ Tu das: Kaputt machen, Teil 2 (4 Min)
> Starte das Training (nur Sekunden). Drucke K1, K2 und K3. Lag deine Vorhersage nah dran?

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Es ist dein `trainiere` aus L24, nur mit anderen Zahlen. Neu ist allein, dass du zwei Genauigkeiten misst.

> [!example]- Stufe 2 · Ansatz
> K1: `genauigkeit(p, Xtr[:500], ytr[:500])`. K2: `genauigkeit(p, Xva, yva)`.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> rng = default_rng(0); p = mlp_init(rng, [784, 128, 10])
> trainiere(p, erste 500 bilder, rng, 100 epochen, lr 0.001, batch 50, adam)
> K1 = genauigkeit auf den 500;  K2 = genauigkeit auf der validierung;  K3 = K1 - K2
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L25 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Genauigkeit Training (500) | ≥ 0.99 | Grenze |
| K2 | Genauigkeit Validierung | 0.83 … 0.89 | Bereich |
| K3 | Lücke | 0.10 … 0.17 | Bereich |
| K4 | Verlust vor dem Training, 500 Bilder | 2.3760 | ± 0.0001 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. 100 % im Training, rund 86 % bei neuen Bildern. Mit allen 50 000 Bildern schafft dasselbe Netz schon nach einer Epoche rund 95 %.

> [!todo] ▶ Tu das: Reparieren (3 Min)
> Nimm 5000 statt 500 Bilder und nur 10 Epochen. Wie groß ist die Lücke jetzt? In der Referenz schrumpft sie auf etwa 0.05.

> [!bug]- Pannenhilfe
> - **K4 stimmt nicht:** Seed 0 und `mlp_init(rng, [784, 128, 10])` direkt davor? Ziehst du vorher schon Zufallszahlen aus `rng`, startet die Initialisierung an einer anderen Stelle.
> - **K1 ist deutlich unter 0.99:** Prüf, dass du wirklich 100 Epochen trainierst und Adam benutzt.
> - **K2 ist über 0.9:** Du trainierst versehentlich mit allen Bildern. `Xtr[:500]` statt `Xtr`.
> - **`TypeError: trainiere() got an unexpected keyword argument 'adam'`:** Den Schalter aus L24 noch einbauen.

> [!nebenquest]- Nebenquest: Wann aufhören?
> Miss nach jeder Epoche die Validierung und merk dir die beste Epoche. Das heißt „Early Stopping“: Man nimmt das Modell vom besten Validierungs-Zeitpunkt.

## Hier geht es weiter
Du kennst die Falle. Im Bosskampf [[B6 Ziffernleser]] trainierst du dein bestes Ziffern-Netz, öffnest den Test-Tresor und malst Ziffern für dein eigenes Modell.
