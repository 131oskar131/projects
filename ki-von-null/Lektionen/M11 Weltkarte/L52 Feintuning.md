---
kurs: KI von Null
id: L52
titel: Feintuning
modul: 11
modulname: Weltkarte
art: lektion
aufgabe: kaputt machen
minuten: 25
kurzversion: K5, K1
mathe: nein
weiter: L53
---

# L52 Feintuning

> [!info] Mission
> Dein Faust-GPT lernt in 300 Schritten Schillers „Wilhelm Tell“. Dabei geht etwas kaputt: Wie viel Faust vergisst es?

> [!kurz]- ⚡ 5-Minuten-Version
> 1. In `l52_feintuning.py`: `../daten/tell.txt` lesen, mit deinem Faust-Tokenizer kodieren und 90 zu 10 teilen wie unter „Aufgabe“. **K5:** die Länge von `ttr`.
> 2. Modell laden, nur die Parameter. `verlust_auf` schreiben wie unter „Aufgabe“. **K1:** Tell-Verlust auf `tva`.
>
> Das Feintuning selbst machst du beim nächsten Mal.

## Wozu?
Große Modelle trainiert niemand für jede Aufgabe neu. Man nimmt ein vortrainiertes Modell und trainiert kurz mit eigenen Daten weiter: Feintuning. So werden aus Basismodellen Assistenten oder Fachmodelle. Der Preis: Altes Wissen kann verloren gehen. Das heißt katastrophales Vergessen.

> [!vorhersage] Vorhersage (1 Min)
> Nach 300 Schritten Tell: Wird dein GPT bei Faust besser, gleich gut oder schlechter?

## Bild
```bild
 Faust-GPT ──300 Schritte mit Tell──▶ Tell-GPT
 Tell-Verlust:   K1 ──────────▶ K2   (sinkt)
 Faust-Verlust:  vorher ──────▶ ?
```

## Aufgabe
In `l52_feintuning.py`: Lade dein Modell, nimm aber nur die Parameter, ohne die vier Bauplan-Arrays. Kodiere `../daten/tell.txt` mit deinem Faust-Tokenizer und teile 90 zu 10 bei `int(0.9 * len(…))` wie in L12: `ttr`, `tva`. Schreib `verlust_auf(p, daten)` wie `val_verlust` aus L39, nur für beliebige Daten: Fenster mit Start 0, 64, 128, …, solange Start + 65 ≤ `len(daten)`.
- **K5:** die Länge von `ttr`. So prüfst du die Teilung, bevor du rechnest.
- **K1:** Tell-Verlust auf `tva` vor dem Feintuning.

Syntax (nicht die Lösung):
```python
kopie = {k: v.copy() for k, v in p.items()}    # echte Kopie, das Original bleibt unverändert
```

> [!todo] ▶ Tu das: Messen, Teil 1 (2 Min)
> Drucke K5 und prüf ihn sofort.

> [!todo] ▶ Tu das: Messen, Teil 2 (4 Min)
> Lade dein Modell, miss K1 und prüf ihn. Miss dann den Faust-Verlust auf deiner Validierung vorher. Den brauchst du für K4.

Feintuning: eine Kopie der Parameter, `rng = np.random.default_rng(0)`, Adam mit lr = 0.001, 300 Schritte mit je 32 Fenstern aus `ttr`, h = 4, wie in L39.
- **K2:** Tell-Verlust nachher. **K3:** K1 − K2.
- **K4:** Faust-Verlust nachher minus vorher.

> [!todo] ▶ Tu das: Feintunen (8 Min)
> Trainiere und miss K2 bis K4. Lass die Kopie danach `generiere` mit „TELL:“ plus Zeilenumbruch fortsetzen.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Das ist dein Training aus L39 mit anderen Daten, kleinerer Lernrate und nur 300 Schritten. Und du startest nicht mit `gpt_init`, sondern mit deinen geladenen Gewichten.

> [!example]- Stufe 2 · Ansatz
> `p = {k: daten[k] for k in daten.files if k not in ("vocab", "n_layer", "n_head", "block_size")}`. `verlust_auf` ist `val_verlust` mit einem zusätzlichen Argument statt `va`.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> p = parameter laden;  ttr, tva = tell kodiert, 90/10;  K1 = verlust_auf(p, tva);  faust_vorher = verlust_auf(p, va)
> pf = kopie(p);  st = adam_init(pf);  rng = default_rng(0)
> 300 mal: ix = rng.integers(0, len(ttr) − 65, 32);  x, y = fenster;  l, g = gpt_verlust(pf, x, y, 2, 4);  adam_schritt(pf, g, st, 0.001)
> K2 = verlust_auf(pf, tva);  K3 = K1 − K2;  K4 = verlust_auf(pf, va) − faust_vorher
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L52 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Tell-Verlust vorher | 1.80 … 1.95 | Bereich |
| K2 | Tell-Verlust nachher | 1.55 … 1.72 | Bereich |
| K3 | Verbesserung bei Tell | ≥ 0.15 | Grenze |
| K4 | Faust-Verlust nachher minus vorher | 0.02 … 0.15 | Bereich |
| K5 | Länge von `ttr` | 154295 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Tell wird deutlich besser, Faust etwas schlechter: Das Modell hat für Tell Platz gemacht. Darum mischt man beim Feintuning oft alte Daten unter.

> [!bug]- Pannenhilfe
> - **K5 weicht ab:** Teile mit `int(0.9 * len(tell))` wie bei Faust in L12. Kodiere den Text unverändert, ohne Zeilen oder Leerzeichen zu entfernen.
> - **`KeyError: 'vocab'` in `adam_schritt`:** Die vier Bauplan-Arrays stecken noch in p. Nimm sie heraus.
> - **K1 ist etwa 4.3:** Du misst ein frisches GPT aus `gpt_init` statt deines geladenen Modells.
> - **K3 liegt unter 0.15 und K4 ist negativ:** Du trainierst mit `tr` statt `ttr`. Dann lernt dein Modell weiter Faust.
> - **Das Skript braucht Minuten:** Miss die Verluste nur vorher und nachher, nicht in der Schleife.

> [!nebenquest]- Nebenquest: Dein Tell-GPT
> Speichere die Kopie mit den vier Bauplan-Arrays als `../modelle/tell_gpt.npz`. Weil „gpt“ im Namen steht, kannst du sie auf der Website auswählen und mit „TELL:“ starten.

## Hier geht es weiter
Feintuning passt ein Modell an Daten an. In [[L53 RLHF]] baust du nach, wie man es an menschliche Vorlieben anpasst.
