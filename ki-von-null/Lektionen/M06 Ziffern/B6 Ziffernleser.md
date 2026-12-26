---
kurs: KI von Null
id: B6
titel: Ziffernleser
modul: 6
modulname: Ziffern
art: boss
aufgabe: bauen
minuten: 25
kurzversion: K4, K3
mathe: nein
weiter: L26
---

# B6 Ziffernleser

> [!boss] Bosskampf
> Dein bestes Ziffern-Netz: drei Epochen mit Adam. Dann öffnest du ein einziges Mal den Test-Tresor, speicherst dein Modell und malst auf der Website Ziffern, die dein eigenes Netz erkennt.

> [!kurz]- ⚡ 5-Minuten-Version
> 1. In `b6_ziffernleser.py`: Daten mit `lade_mnist`, dann `rng = np.random.default_rng(0)` und `p = mlp_init(rng, [784, 128, 10])`.
> 2. **K4:** noch vor dem Training der Verlust auf der ganzen Validierung. Gleich prüfen.
> 3. Training wie unter „Aufgabe“. **K3:** Genauigkeit auf der Validierung.
>
> Test-Tresor, Speichern und Malen machst du beim nächsten Mal.

## Wozu?
Die Testdaten sind der ehrliche Schlussstrich: Du schaust sie erst an, wenn du nichts mehr änderst. Und `ziffern.npz` ist dein erstes eigenes KI-Modell, eine Datei, die du weitergeben und überall laden kannst.

## Bild
```bild
 trainieren (3 Epochen, Adam) ──▶ Validierung messen ──▶ Test-Tresor öffnen (einmal!)
        ──▶ np.savez("../modelle/ziffern.npz", W1, b1, W2, b2 als float32)
        ──▶ Website lädt dein Modell
```

> [!todo] ▶ Tu das: Nachrechnen (1 Min)
> Dein Netz hat die Schichten [784, 128, 10]. Wie viele Zahlen sind das, Gewichte und Biases zusammen?

> [!success]- Sofort-Kontrolle
> 784 · 128 + 128 + 128 · 10 + 10 = 101 770 Zahlen. Merk sie dir fürs Speichern.

## Aufgabe
In `b6_ziffernleser.py`: `rng = np.random.default_rng(0)`, `mlp_init(rng, [784, 128, 10])`, dann `trainiere` mit Adam, lr = 0.001, 3 Epochen auf allen Trainingsbildern.
- **K4:** Verlust auf der ganzen Validierung direkt nach `mlp_init`, noch vor dem Training.
- **K1:** Genauigkeit auf den Testdaten. **K3:** Genauigkeit auf der Validierung.

Syntax (nicht die Lösung):
```python
np.savez("../modelle/test.npz", **{"a": np.zeros(3, dtype=np.float32)})   # Name a, Inhalt float32
len(np.fromfile("../modelle/test.npz", dtype=np.uint8)) / 1000            # Größe in KB
```

> [!todo] ▶ Tu das: Trainieren (3 Min)
> Skript schreiben. Drucke K4 noch vor dem Training und prüf ihn sofort. Dann Training starten (meist unter einer Minute). Drucke K3, die Genauigkeit auf der Validierung, und prüf sie sofort im Prüfstand.

> [!todo] ▶ Tu das: Test-Tresor öffnen (2 Min)
> Erst jetzt: K1 auf den Testdaten drucken und prüfen. Liegt er nah an K3, hat dein Netz nicht nur auswendig gelernt.

> [!vorhersage] Vorhersage (1 Min)
> W1 hat 784 × 128 Zahlen, jede `float32` braucht 4 Bytes. Dazu kommen die drei kleinen Arrays. Wie viele KB wird die Datei ungefähr?

Dann speichern: alle vier Arrays als `float32` unter genau den Namen `W1`, `b1`, `W2`, `b2` nach `../modelle/ziffern.npz`.
- **K2:** Größe der Datei in KB (1 KB = 1000 Bytes).

> [!todo] ▶ Tu das: Speichern (4 Min)
> Speichern, K2 drucken, Datei im Finder unter `KI von Null/modelle` anschauen.

> [!interaktiv] ziffern
> Auf der Website wählst du hier dein Modell „Mein Modell auf dem Mac: ziffern.npz“ und malst: http://127.0.0.1:1337/#/l/B6

> [!todo] ▶ Tu das: Malen (4 Min)
> Wähl im Widget dein eigenes Modell und male die Ziffern 0 bis 9. Wie viele erkennt es? Welche verwechselt es?

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Alle Werkzeuge hast du schon: `mlp_init`, `trainiere` mit Adam, `genauigkeit`. Neu ist nur das Speichern.

> [!example]- Stufe 2 · Ansatz
> Ein Dictionary-Ausdruck baut die float32-Kopien: `{name: a.astype(np.float32) for name, a in p.items()}`. Mit `**` davor wird es zu benannten Argumenten von `np.savez`.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> rng = default_rng(0); p = mlp_init(rng, [784, 128, 10])
> trainiere(p, Xtr, ytr, rng, 3, 0.001, adam=True)
> K3 = genauigkeit(validierung);  K1 = genauigkeit(test)
> np.savez("../modelle/ziffern.npz", jedes array von p als float32 unter seinem namen)
> K2 = anzahl bytes der datei / 1000
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für B6 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Genauigkeit Test | 0.960 … 0.978 | Bereich |
| K2 | Dateigröße in KB | 408.0 | ± 1 % |
| K3 | Genauigkeit Validierung | 0.960 … 0.978 | Bereich |
| K4 | Verlust vor dem Training, Validierung | 2.4053 | ± 0.0001 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Über 96 % auf Bildern, die dein Netz nie gesehen hat. Boss besiegt, und das Modell gehört dir.

> [!bug]- Pannenhilfe
> - **K4 stimmt nicht:** Seed 0 und `mlp_init` direkt davor? Und die ganze Validierung, nicht nur die ersten 1000 Bilder wie in L22?
> - **Das Training dauert viel länger als eine Minute:** Schließ andere schwere Programme. Hilft das nicht, starte so: `OPENBLAS_NUM_THREADS=1 python3 b6_ziffernleser.py`. Im Test unter Linux sank die Zeit damit von 210 auf 5 Sekunden. Nicht am Mac getestet: Nutzt dein NumPy Apples Accelerate statt OpenBLAS, ändert der Zusatz nichts.
> - **K2 ist etwa 815:** Du hast `float64` gespeichert. `astype(np.float32)` vor dem Speichern.
> - **Das Widget zeigt dein Modell nicht:** Die Datei muss in `KI von Null/modelle` liegen und „ziffer“ im Namen tragen. Läuft der Server (L00)?
> - **Das Widget meldet „Keine Gewichte W1, b1, … gefunden“:** Die Namen in der Datei stimmen nicht. `list(np.load(pfad, allow_pickle=False).keys())` zeigt sie.
> - **Gemalte Ziffern werden schlecht erkannt:** Male groß und mittig, mit dicker Linie. MNIST-Ziffern sind dick und zentriert.

> [!nebenquest]- Nebenquest: Gegen die Demo
> Wähl im Widget abwechselnd dein Modell und das Demo-Modell. Erkennen beide dieselben Ziffern? Die Demo wurde genauso trainiert, nur von der Referenz.

## Hier geht es weiter
Ziffern-Boss besiegt. Jetzt beginnt der Weg zum Mini-GPT: In [[L26 Tokenizer]] verwandelst du Text in Zahlen, die ein Netz verarbeiten kann.
