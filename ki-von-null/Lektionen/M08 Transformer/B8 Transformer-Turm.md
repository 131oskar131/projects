---
kurs: KI von Null
id: B8
titel: Transformer-Turm
modul: 8
modulname: Transformer
art: boss
aufgabe: fehler jagen
minuten: 25
kurzversion: K1
mathe: nein
weiter: L38
---

# B8 Transformer-Turm

> [!boss] Bosskampf
> Zwei Blöcke übereinander, vorwärts und rückwärts. Dann baust du zwei Fehler ein: einen, den der Gradientencheck findet, und einen, den er nicht sieht. Zum Schluss misst du das Tempo in Originalgröße.

> [!kurz]- ⚡ 5-Minuten-Version
> Den Turm nur vorwärts rechnen und K1 prüfen.

## Wozu?
Dein GPT ist genau so ein Turm. Bevor du ihn in M9 trainierst, muss er sicher stimmen. Dabei lernst du die wichtigste Regel für Tests: Ein grüner Gradientencheck heißt nur, dass vorwärts und rückwärts zusammenpassen. Ob vorwärts überhaupt das Richtige rechnet, verrät er nicht. Dafür brauchst du einen Kontrollwert der Ausgabe.

> [!vorhersage] Vorhersage (1 Min)
> Gleich baust du Fehler B ein: Ein Plus fehlt vorwärts und rückwärts gleichzeitig. Wird der Gradientencheck dann rot oder grün?

## Bild
```bild
 x ──▶ [Block b0_] ──▶ [Block b1_] ──▶ y          rückwärts: dy ──▶ b1_ ──▶ b0_ ──▶ dx
 Fehler A: ein Plus fehlt nur rückwärts
 Fehler B: dasselbe Plus fehlt vorwärts und rückwärts
```

## Aufgabe
Daten in `b8_turm.py`: `rng = np.random.default_rng(0)`, dann `p = block_init(rng, 8, "b0_", 0.3)` und `p.update(block_init(rng, 8, "b1_", 0.3))`. Danach x und R mit `rng.normal(size=(2, 4, 8))`, h = 2.

Syntax (nicht die Lösung):
```python
y, c1 = block_vor(x, p, "b0_", 2)       # Ausgabe des einen Blocks ist Eingabe des nächsten
d = block_rueck(R, c2, g, "b1_")        # rückwärts: zuerst der obere Block
```

> [!todo] ▶ Tu das: Turm bauen (6 Min)
> Schick x durch beide Blöcke. **K1:** `y.sum()`. Dann rückwärts mit R, zuerst b1_, dann b0_. **K2:** Gradientencheck über alle Parameter und x.

Kopiere `block_rueck` als `block_rueck_kaputt` und gib dort am Ende nur da zurück statt `dx + da`.
- **K3 (Fehler A):** Gradientencheck mit richtigem `block_vor`, aber `block_rueck_kaputt`.

Kopiere `block_vor` als `block_vor_kaputt`: Aus `x + a` wird nur a.
- **K4 (Fehler B):** Gradientencheck mit beiden kaputten Kopien. **K5:** `y.sum()` mit `block_vor_kaputt`.

> [!todo] ▶ Tu das: Fehler jagen (8 Min)
> K3, K4 und K5 messen. Vergleiche K5 mit K1.

Tempo in Originalgröße: `b8_tempo.py` legt zwei Blöcke mit d = 64 an (std 0.02) und schickt `x = rng.normal(size=(32, 64, 64))` 20-mal vorwärts und rückwärts, h = 4. Miss im Terminal mit `time python3 b8_tempo.py`. zsh zeigt am Ende `… total`, das sind die Sekunden.

> [!todo] ▶ Tu das: Tempo (4 Min)
> **K6:** Sekunden für die 20 Durchläufe. Rechne hoch: Wie lange dauern 1500 Trainingsschritte ungefähr?

## Hinweise
> [!tip]- Stufe 1 · Tipp
> Für den Check brauchst du eine Funktion, die x durch beide Blöcke schickt und die Caches zurückgibt. Mit ihr schreibst du f wie in L37, nur für den ganzen Turm.

> [!example]- Stufe 2 · Ansatz
> `turm(x)`: `y, c1 = block_vor(x, …, "b0_", 2)`, dann `y, c2 = block_vor(y, …, "b1_", 2)`, zurück `y, (c1, c2)`. Für K4 und K5 schreibst du eine zweite Version mit `block_vor_kaputt`. Das f muss immer die Vorwärts-Version benutzen, die du gerade prüfst.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> t = dict(p, x=x);  f = funktion: summe(turm(t["x"])[0] * R)
> y, (c1, c2) = turm(x);  g = {};  d = block_rueck(R, c2, g, "b1_");  d = block_rueck(d, c1, g, "b0_");  g["x"] = d
> K2 = grad_check(f, t, g)
> K3: dasselbe mit block_rueck_kaputt;   K4: turm und f mit block_vor_kaputt, rückwärts block_rueck_kaputt
> ```

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | `y.sum()` des Turms | 41.805333 | ± 0.00001 |
| K2 | Gradientencheck, richtig | ≤ 1e-5 | Grenze |
| K3 | Gradientencheck, Fehler A | ≥ 0.01 | Grenze |
| K4 | Gradientencheck, Fehler B | ≤ 1e-5 | Grenze |
| K5 | `y.sum()` mit Fehler B | 15.966085 | ± 0.00001 |
| K6 | Sekunden für 20 Durchläufe | ≤ 10 | Grenze |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. K4 ist grün, obwohl der Turm falsch rechnet. Nur K5 verrät den Fehler. Merke: Gradientencheck plus Kontrollwert der Ausgabe, immer beides.

> [!bug]- Pannenhilfe
> - **K1 weicht ab, L37 stimmte:** Prüf die Reihenfolge: erst beide `block_init`, dann x, dann R.
> - **K3 ist klein:** Dein f benutzt nicht `t["x"]`, oder die kaputte Kopie wird gar nicht aufgerufen.
> - **K4 ist etwa 1:** Du hast nur vorwärts kaputt gemacht. Fehler B braucht beide Kopien.
> - **K6 ist viel größer als 10:** Läuft in `b8_tempo.py` noch ein Gradientencheck mit? Der gehört nicht hinein. Sonst schau in der Aktivitätsanzeige, ob ein anderes Programm gerade viel Rechenzeit frisst.

> [!nebenquest]- Nebenquest: Wer frisst die Zeit?
> Miss mit `time` einzeln: 20-mal nur vorwärts, dann vorwärts und rückwärts. Wie viel teurer ist der Rückweg? Und was ändert sich, wenn du h = 4 durch h = 1 ersetzt?

## Hier geht es weiter
Turm besiegt, Transformer-Modul geschafft. In [[L38 Mini-GPT]] setzt du Embedding, Turm und Ausgabe zu deinem eigenen GPT zusammen.
