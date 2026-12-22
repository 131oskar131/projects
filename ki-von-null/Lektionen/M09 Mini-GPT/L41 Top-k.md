---
kurs: KI von Null
id: L41
titel: Top-k
modul: 9
modulname: Mini-GPT
art: lektion
aufgabe: bauen
minuten: 20
kurzversion: K1, K4
mathe: ja
weiter: L42
---

# L41 Top-k

> [!info] Mission
> Bei hoher Temperatur rutschen absurde Zeichen durch. Top-k streicht alle außer den k besten, bevor gezogen wird. Der Text bleibt kreativ, aber lesbar.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur `verteilung` mit Top-k bauen und K1 und K4 prüfen.

## Wozu?
Von 72 Zeichen passen an einer Stelle meist nur wenige. Bekommt jedes unpassende nur 0.5 %, sind das bei 60 Stück zusammen 30 % Unsinn, bei jedem einzelnen Zeichen. Top-k behält die k besten Kandidaten und verteilt die Wahrscheinlichkeit nur auf sie. Wie eine Allowlist: Nur die vertrauenswürdigsten Einträge kommen durch.

## Formel
```formel
grenze = k-größter Logit        z_i = −∞, wo z_i < grenze        p = softmax(z / τ)
```
Rechenbeispiel mit z = [1, 3, 2] und k = 2: Die Grenze ist 2, also z = [−∞, 3, 2] und p = [0, 0.731, 0.269].

> [!todo] ▶ Tu das: Kopfrechnen (1 Min)
> Dasselbe z mit k = 3. Was ändert sich? Rechne p mit dem Taschenrechner.

> [!success]- Sofort-Kontrolle
> Bei k = 3 ist die Grenze 1, nichts wird gestrichen. p = softmax([1, 3, 2]) ≈ [0.090, 0.665, 0.245]. Ist k so groß wie die Anzahl der Zeichen, ist Top-k aus.

> [!vorhersage] Vorhersage (1 Min)
> z = [3, 1, 2.2, 0.5, 2] und k = 3. Welche Einträge überleben? Wie viele Wahrscheinlichkeiten sind danach größer als 0?

## Bild
```bild
 vorher:   █████  ▏  ████  ▏  ███        fünf Kandidaten, auch Unsinn hat eine Chance
 k = 3:    ███████  ·  █████  ·  ████    nur die drei besten, neu verteilt
```

## Aufgabe
Schreib in `ki.py` die Funktion `verteilung(logits, temperatur, top_k)`. Sie gibt die Wahrscheinlichkeiten nach Temperatur und Top-k zurück. top_k = 0 heißt: aus. Lass danach `stichprobe` aus L40 mit `verteilung` arbeiten.

Syntax (nicht die Lösung):
```python
np.sort(np.array([5, 1, 3]))[-2]       # 3: der zweitgrößte Wert
np.where(z < 2, -np.inf, z)            # alles unter 2 wird −∞
```

> [!todo] ▶ Tu das: Filter bauen (3 Min)
> Schreib `verteilung`. In `l41_topk.py` mit z aus der Vorhersage, Temperatur 1 und k = 3: **K1** p[0], **K2** p[1], **K3** p[4], **K4** Anzahl der Einträge größer als 0. Prüf sie sofort im Prüfstand. Stimmt deine Vorhersage?

> [!todo] ▶ Tu das: Einbauen (2 Min)
> Lass `stichprobe` aus L40 mit `verteilung` arbeiten: erst die Verteilung, dann ziehen.

- **K5:** Ziehe mit `stichprobe` 20-mal aus z mit top_k = 1. Wie viele verschiedene Ergebnisse kommen heraus?

> [!todo] ▶ Tu das: Schreiben lassen (5 Min)
> K5 messen. Dann 300 Zeichen nach „Der Hacker öffnete das Terminal und“ mit Temperatur 0.8, top_k = 10 und `rng = np.random.default_rng(1)`. Vergleich mit τ = 0.8 ohne Top-k.

> [!interaktiv] textgen
> Auf der Website stellst du hier Top-k ein und schaust, wie die Balken rechts schrumpfen: http://127.0.0.1:1337/#/l/L41

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Erst durch die Temperatur teilen, dann die Grenze bestimmen, dann alles darunter auf −∞ setzen, dann softmax. Die Reihenfolge von Teilen und Grenze ist egal, weil τ positiv ist.

> [!example]- Stufe 2 · Ansatz
> `grenze = np.sort(z)[-top_k]`. Streiche nur, was echt kleiner ist (`<`), sonst fliegt der k-te Kandidat mit raus. Wende das nur an, wenn `0 < top_k < len(z)`.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion verteilung(logits, temperatur, top_k):
>     z = logits / temperatur
>     wenn 0 < top_k < länge(z): grenze = k-größter wert von z;  z = −∞ überall, wo z < grenze
>     gib softmax(z) zurück
> funktion stichprobe(...): w = verteilung(logits, temperatur, top_k);  gib int(rng.choice(länge, p=w)) zurück
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L41 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | p[0] nach Top-3 | 0.550295 | ± 0.000001 |
| K2 | p[1] nach Top-3 | 0.0 | ± 0.000001 |
| K3 | p[4] nach Top-3 | 0.202442 | ± 0.000001 |
| K4 | Einträge größer als 0 | 3 | exakt |
| K5 | verschiedene Ergebnisse bei top_k = 1 | 1 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. top_k = 1 ist dasselbe wie immer das Maximum zu nehmen: Das GPT wird gierig.

> [!bug]- Pannenhilfe
> - **K4 ist 2:** Du streichst mit `<=` statt `<`, oder die Grenze ist `np.sort(z)[k]` statt `np.sort(z)[-k]`.
> - **K2 ist nicht 0:** Die Maske ist falsch herum. Gestrichen wird, was unter der Grenze liegt.
> - **K1 ist 0.49149:** Top-k fehlt ganz, das ist p[0] ohne Filter.
> - **`Probabilities contain NaN`:** Alle Einträge sind −∞. Prüf, ob top_k größer als 0 ist, bevor du filterst.

> [!nebenquest]- Nebenquest: Top-p
> Statt fester k behältst du die kleinste Gruppe der besten Zeichen, die zusammen mindestens 90 % haben. Das heißt Nucleus Sampling (Holtzman und andere, 2019). Bau `top_p` und vergleiche die Texte mit Top-k.

## Hier geht es weiter
Dein GPT schreibt lesbar. In [[L42 Bewertung]] misst du, wie gut es wirklich ist, mit Zahlen, die man fühlen kann.
