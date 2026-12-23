---
kurs: KI von Null
id: L40
titel: Temperatur
modul: 9
modulname: Mini-GPT
art: lektion
aufgabe: kaputt machen
minuten: 20
kurzversion: K1, K4
mathe: ja
weiter: L41
---

# L40 Temperatur

> [!info] Mission
> Dein GPT schreibt zum ersten Mal. Ein Regler, die Temperatur, entscheidet zwischen langweilig und verrückt. Du drehst ihn bis zum Anschlag.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur K1 und K4 mit `softmax` rechnen, dann im Textgenerator der Website den Temperatur-Regler bewegen.

## Wozu?
Für das nächste Zeichen liefert dein GPT Wahrscheinlichkeiten. Nimmst du immer das wahrscheinlichste, landet es in Schleifen. Ziehst du zufällig nach den Wahrscheinlichkeiten, wird der Text lebendig. Die Temperatur τ (tau) teilt die Logits vor softmax: Klein macht vorsichtig, groß macht wild. Wie beim Fuzzing: mal brave, mal verrückte Eingaben.

## Formel
```formel
p = softmax(z / τ)
τ < 1: schärfer      τ = 1: unverändert      τ > 1: flacher
τ → 0: immer das Maximum
```
T bleibt die Kontextlänge (64 Zeichen).
Rechenbeispiel mit z = [1, 0]: Bei τ = 1 ist p = [0.731, 0.269]. Bei τ = 0.5 ist p = softmax([2, 0]) = [0.881, 0.119].

> [!vorhersage] Vorhersage (1 Min)
> z = [2, 1, 0]. Wird die erste Wahrscheinlichkeit bei τ = 2 größer oder kleiner als bei τ = 1? Und was passiert bei τ = 0.01?

## Bild
```bild
 z = [2, 1, 0], drei Balken = Wahrscheinlichkeiten der drei Zeichen
 τ = 0.5   ███████████████████  ███  ▏        sicher, fast immer das erste Zeichen (Index 0)
 τ = 1     ██████████████  █████  ██
 τ = 2     ███████████  ███████  ████         unsicher, alles ist möglich
```

## Aufgabe
Schreib in `ki.py`:
- `stichprobe(logits, temperatur, top_k, rng)`: zieht eine Nummer nach softmax(logits / temperatur). top_k kommt in L41, bis dahin gilt 0 = aus.
- `gpt_logits_letzte(p, ids, n_layer, h, T)`: kürzt ids auf die letzten T Nummern und gibt die Logits der letzten Stelle zurück.
- `generiere(p, start_ids, n, n_layer, h, T, temperatur=1.0, top_k=0, rng=None)`: hängt n gezogene Nummern an und gibt die ganze Liste zurück. Ist rng None, nimmt sie `np.random.default_rng()`.

> [!todo] ▶ Tu das: Regler testen (2 Min)
> Erst die Zahlen, dafür reicht dein `softmax` aus L17. In `l40_temperatur.py`: **K1** bis **K4** sind `softmax(z / temperatur)[0]` für z = [2, 1, 0] und Temperatur 0.5, 1, 2 und 0.01. Prüf sie sofort im Prüfstand. Stimmt deine Vorhersage?

> [!todo] ▶ Tu das: Regler bauen (4 Min)
> Jetzt die drei Funktionen in `ki.py`.

Syntax (nicht die Lösung):
```python
daten = np.load("../modelle/mini_gpt.npz", allow_pickle=False)   # dein Modell, ohne Pickle
p = {k: daten[k] for k in daten.files}               # alle Arrays als dict, die Zeichen in daten["vocab"]
rng.choice(3, p=np.array([0.2, 0.5, 0.3]))           # zieht 0, 1 oder 2 nach Wahrscheinlichkeit
```

> [!todo] ▶ Tu das: Kaputt machen (6 Min)
> Lade dein Modell, baue stoi und itos aus `daten["vocab"]`. Erzeuge je 200 Zeichen nach „FAUST:“ plus Zeilenumbruch, mit Temperatur 0.1, 1.0 und 2.0, für jede mit einem frischen `rng = np.random.default_rng(7)`. Lies alle drei.

> [!interaktiv] textgen
> Auf der Website wählst du hier dein Modell „Mein Modell auf dem Mac: mini_gpt.npz“ und schiebst den Temperatur-Regler: http://127.0.0.1:1337/#/l/L40

## Hinweise

> [!tip]- Stufe 1 · Tipp
> `stichprobe` ist zwei Zeilen: Wahrscheinlichkeiten mit `softmax(logits / temperatur)`, dann `rng.choice`. `generiere` ruft in einer Schleife `gpt_logits_letzte` und `stichprobe` und hängt an.

> [!example]- Stufe 2 · Ansatz
> `gpt_logits_letzte`: `np.array(ids[-T:])[None, :]` hat die Form (1, t). Daraus `gpt_vor`, dann `logits[0, -1]`. In `generiere` wandelst du `start_ids` zuerst in eine Liste, damit `append` geht.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion stichprobe(logits, temperatur, top_k, rng):  w = softmax(logits / temperatur);  gib int(rng.choice(anzahl, p=w)) zurück
> funktion gpt_logits_letzte(p, ids, n_layer, h, T):     ctx = letzte T ids als (1, t);  gib gpt_vor(p, ctx, n_layer, h)[0][0, -1] zurück
> funktion generiere(...):  ids = liste(start_ids)
>     n mal: ids anhängen(stichprobe(gpt_logits_letzte(p, ids, n_layer, h, T), temperatur, top_k, rng));   gib ids zurück
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L40 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | erste Wahrscheinlichkeit, τ = 0.5 | 0.866813 | ± 0.000001 |
| K2 | erste Wahrscheinlichkeit, τ = 1 | 0.665241 | ± 0.000001 |
| K3 | erste Wahrscheinlichkeit, τ = 2 | 0.50648 | ± 0.000001 |
| K4 | erste Wahrscheinlichkeit, τ = 0.01 | 1.0 | ± 0.000001 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. In der Referenz kreist Temperatur 0.1 um immer dieselben Wörter, etwa „der Schauen“. Bei 2.0 kommen Wortsalate wie „ahlfeßopzack“. Bei 1.0 klingt es nach Goethe-Versen mit erfundenen Wörtern.

> [!bug]- Pannenhilfe
> - **`operands could not be broadcast together with shapes (1,65,64) (64,64)`:** Nach 64 Zeichen musst du kürzen. `gpt_logits_letzte` nimmt nur die letzten T Nummern.
> - **`Probabilities are not non-negative`:** Du gibst `rng.choice` die Logits statt der Wahrscheinlichkeiten.
> - **Der Text wiederholt sich auffällig, auch bei Temperatur 1:** Du legst rng in jeder Runde neu an. Erzeuge ihn einmal und reich ihn durch.

> [!nebenquest]- Nebenquest: Fuzzing-Generator
> Erzeuge mit Temperatur 1.5 zwanzig Zeichenketten zu je 12 Zeichen, jede mit einem anderen Startzeichen. Taugt das als Testeingabe für ein Formular? Was fällt dir an Groß- und Kleinschreibung auf?

## Hier geht es weiter
Hohe Temperatur bringt Wortsalat. In [[L41 Top-k]] behältst du die Kreativität und streichst trotzdem den Unsinn.
