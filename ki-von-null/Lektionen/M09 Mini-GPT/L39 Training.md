---
kurs: KI von Null
id: L39
titel: Training
modul: 9
modulname: Mini-GPT
art: lektion
aufgabe: vorhersagen
minuten: 25
kurzversion: K4
mathe: nein
weiter: L40
---

# L39 Training

> [!info] Mission
> Dein GPT liest Faust, 1500 Schritte lang, in zwei bis drei Minuten. Danach schlägt es dein Bigramm deutlich. Am Ende speicherst du es als Datei.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur 500 Schritte trainieren (gut eine Minute) und K4 prüfen.

## Wozu?
Das Bigramm sieht ein Zeichen zurück, dein GPT bis zu 64. Damit kann es Wörter zu Ende schreiben, Zeilen umbrechen und Sprechernamen setzen. Lernen tut es wie dein Ziffernnetz: zufällige Stücke des Texts, Verlust, Gradient, Adam. Jeder Schritt nimmt 32 Fenster zu je 64 Zeichen, also über 2000 Vorhersagen auf einmal.

> [!vorhersage] Vorhersage (1 Min)
> Dein Bigramm hatte den Validierungsverlust 2.42. Wo landet dein GPT nach 1500 Schritten? Schreib eine Zahl auf.

## Bild
```bild
 Verlust
 4.3 ┤●                                    Start: fast gleichmäßiges Raten
     │
 2.4 ┤─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─    dein Bigramm aus L27
     │        ?         ?          ?       hier trägst du deine Messwerte ein
     └────────┬─────────┬──────────┬──▶ Schritte
             500      1000       1500
```

## Aufgabe
Schreib in `l39_training.py` zuerst `val_verlust(p)`: alle Fenster der Validierung mit Start 0, 64, 128, …, solange Start + 65 ≤ `len(va)`. Das sind 772 Fenster. Rechne sie in Paketen zu 64 mit `gpt_vor` und `kreuzentropie` und bilde den Mittelwert über alle Fenster. Rückwärts brauchst du hier nicht.

> [!todo] ▶ Tu das: Messlatte (5 Min)
> Schreib `val_verlust` und teste es mit dem untrainierten GPT aus L38. Es kommt etwa 4.3 heraus.

Training: `rng = np.random.default_rng(0)`, `p = gpt_init(rng, 72, 64, 64, 2)`, `st = adam_init(p)`. Pro Schritt: `ix = rng.integers(0, len(tr) - 65, 32)`, Fenster `tr[j:j + 64]`, Ziele `tr[j + 1:j + 65]`, dann `gpt_verlust` mit h = 4 und `adam_schritt` mit lr = 0.003. Alle 100 Schritte den Verlust drucken, alle 500 Schritte `val_verlust`. Am Ende speichern:

Syntax (nicht die Lösung):
```python
x = np.stack([tr[j:j + 64] for j in ix])        # 32 Fenster als Matrix (32, 64)
np.savez("../modelle/mini_gpt.npz", **p, vocab=np.array(zeichen),
         n_layer=np.array(2), n_head=np.array(4), block_size=np.array(64))
```

> [!todo] ▶ Tu das: Training starten (4 Min)
> Starte im Terminal mit `time python3 l39_training.py`. Während es läuft: Bei Schritt 500 erscheint **K4**. Wie geht es weiter? Sag den Wert bei Schritt 1000 vorher.

zsh zeigt am Ende `… total`, zum Beispiel `2:13.450 total`. Das sind 2 Minuten und 13 Sekunden, also 133 Sekunden.
- **K1:** Validierungsverlust nach 1500 Schritten. **K2:** 2.4234 minus K1. **K3:** Laufzeit in Sekunden.

> [!interaktiv] textgen
> Auf der Website kannst du hier schon mit dem Demo-Modell spielen, während dein eigenes trainiert: http://127.0.0.1:1337/#/l/L39

## Hinweise
> [!tip]- Stufe 1 · Tipp
> Das Training ist B7 mit `gpt_verlust` statt `verlust_nb` und Fenstern statt einzelner Zeichen. `val_verlust` ist eine Schleife über Pakete, die nur vorwärts rechnet.

> [!example]- Stufe 2 · Ansatz
> Startpunkte der Validierung: `np.arange(0, len(va) - 64, 64)`. Pro Paket: Fenster stapeln, `gpt_vor`, Logits flach machen, `kreuzentropie`. Den Verlust mal die Zahl der Fenster im Paket aufsummieren, am Ende durch 772 teilen.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion val_verlust(p): summe = 0
>     für jedes paket aus 64 startpunkten s: x, y = fenster ab s und ab s+1;  lg = gpt_vor(p, x, 2, 4)[0]
>         summe += kreuzentropie(lg flach, y flach)[0] * anzahl in s
>     gib summe / anzahl aller fenster zurück
> 1500 mal: ix ziehen; x, y stapeln; L, g = gpt_verlust(p, x, y, 2, 4); adam_schritt(p, g, st, 0.003); ab und zu drucken
> ```

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Validierungsverlust nach 1500 Schritten | 1.70 … 1.85 | Bereich |
| K2 | Vorsprung vor dem Bigramm | ≥ 0.5 | Grenze |
| K3 | Laufzeit in Sekunden | ≤ 300 | Grenze |
| K4 | Validierungsverlust nach 500 Schritten | 1.90 … 2.10 | Bereich |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Trag deine drei Messwerte ins Bild ein. Prüf im Finder, ob `modelle/mini_gpt.npz` da ist, etwa 914 KB groß.

> [!bug]- Pannenhilfe
> - **Dauert länger als 5 Minuten:** Brich mit ctrl + C ab und nimm 1000 Schritte. Dann liegt K1 in der Referenz bei 1.81 bis 1.87, das reicht für alles Weitere.
> - **Verlust bleibt bei 4.3:** `adam_schritt` ändert p nicht. Prüf, ob du p selbst übergibst und nicht eine Kopie.
> - **Verlust fällt nach 50 Schritten unter 0.1:** Die Ziele sind nicht verschoben. Das GPT lernt nur abschreiben (in der Referenz 0.08 nach 50 Schritten).
> - **`MemoryError` oder der Mac wird zäh:** Rechne `val_verlust` wirklich in Paketen zu 64 Fenstern, nicht alle 772 auf einmal.
> - **`FileNotFoundError` beim Speichern:** Das Skript muss im Ordner `mein-code` laufen, damit `../modelle/` stimmt.

> [!nebenquest]- Nebenquest: Länger trainieren
> Mach weiter: noch einmal 1500 Schritte mit dem geladenen Modell. Sinkt der Validierungsverlust weiter? Achte auf den Abstand zum Trainingsverlust, das kommt in L42.

## Hier geht es weiter
Dein GPT hat gelernt. In [[L40 Temperatur]] bringst du es zum Schreiben und drehst an dem Regler, der zwischen langweilig und verrückt entscheidet.
