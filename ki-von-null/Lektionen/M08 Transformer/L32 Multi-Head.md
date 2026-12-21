---
kurs: KI von Null
id: L32
titel: Multi-Head
modul: 8
modulname: Transformer
art: lektion
aufgabe: fehler jagen
minuten: 25
kurzversion: K1, K2
mathe: nein
weiter: L33
---

# L32 Multi-Head

> [!info] Mission
> Mehrere Köpfe schauen gleichzeitig, jeder auf etwas anderes. Du baust Multi-Head-Attention und jagst einen Fehler, der still ein Datenleck aus der Zukunft öffnet.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur `teile_koepfe` bauen und K1 und K2 vergleichen.

## Wozu?
Ein Kopf holt pro Zeichen genau eine Mischung. Mit h Köpfen zerlegst du jeden Vektor in h Stücke. Jeder Kopf rechnet seine eigene Attention. Danach klebst du die Stücke zusammen und mischst sie mit Wo. Wie ein SOC-Team: Eine Analystin achtet auf IP-Adressen, einer auf Uhrzeiten.

## Bild
```bild
 x (B, T, 4) ── Wq, Wk, Wv ──▶ q, k, v (B, T, 4)
 teile_koepfe:  (B, T, 4) ──▶ (B, T, 2, 2) ──▶ (B, 2, T, 2)
 attention_vor pro Kopf ──▶ (B, 2, T, 2)
 vereine_koepfe ──▶ (B, T, 4) ── Wo, bo ──▶ y (B, T, 4)
```

> [!vorhersage] Vorhersage (2 Min)
> `x = np.arange(12.0).reshape(1, 3, 4)`: Zeichen 1 ist [4, 5, 6, 7]. Bei h = 2 bekommt Kopf 0 von jedem Zeichen die ersten zwei Zahlen. Was steht in Kopf 0 bei Zeichen 1?

## Aufgabe
Schreib in `ki.py`: `teile_koepfe(x, h)` macht aus (B, T, d) die Form (B, h, T, d/h). `vereine_koepfe(x)` macht es rückgängig.

Ein Kollege hat `teile_koepfe` als reines `x.reshape(B, h, T, d // h)` geschrieben. Das läuft ohne Fehler.

Syntax (nicht die Lösung):
```python
a = np.arange(24).reshape(2, 3, 4)
a.reshape(2, 3, 2, 2).shape          # (2, 3, 2, 2): letzte Achse zerlegt
a.transpose(0, 2, 1).shape           # (2, 4, 3): Achsen 1 und 2 getauscht
```

> [!todo] ▶ Tu das: Köpfe teilen (5 Min)
> Schreib beide Funktionen. In `l32_koepfe.py` mit x aus der Vorhersage: **K1** `teile_koepfe(x, 2)[0, 0, 1, 1]`, **K2** dieselbe Stelle bei der Kollegen-Version, **K3** `np.array_equal(vereine_koepfe(teile_koepfe(x, 2)), x)`.

Bei der Kollegen-Version steht in Kopf 1 an Stelle 0 der Wert [6, 7]. Das gehört zu Zeichen 1. Zeichen 0 sieht also die Zukunft, die Maske wird umgangen.

Werkbank-Upgrade: Ab jetzt sind Daten 3D. Vorwärts klappt `x @ W` schon. Rückwärts nicht: `x.T` dreht alle Achsen, und `sum(axis=0)` summiert nur über B. Mach `linear_vor` und `linear_rueck` darum flach: `x.reshape(-1, x.shape[-1])`, am Ende zurück in die alte Form.

> [!todo] ▶ Tu das: Upgrade (4 Min)
> `out, c = linear_vor(np.ones((2, 3, 4)), np.ones((4, 5)), np.zeros(5))`, dann `dx, dW, db = linear_rueck(np.ones((2, 3, 5)), c)`. **K4:** `db[0]`. Lass danach `l20` noch einmal laufen: Die alten Werte müssen bleiben.

Jetzt `mha_vor(x, p, pre, h)`: Q, K und V sind `linear_vor` mit `p[pre + "Wq"]` usw. und Bias 0.0. Dann teilen, `attention_vor`, vereinen, `linear_vor` mit `p[pre + "Wo"]` und `p[pre + "bo"]`. Rückgabe: `(y, cache)`. In den Cache gehören alle fünf Caches und h.

> [!todo] ▶ Tu das: Multi-Head (7 Min)
> `rng = np.random.default_rng(0)`, dann x mit `rng.normal(0, 1, (1, 3, 4))`. Danach das dict p: Wq, Wk, Wv, Wo in dieser Reihenfolge, je `rng.normal(0, 0.5, (4, 4))`, und `"bo": np.zeros(4)`. `y, cache = mha_vor(x, p, "", 2)`: **K5** `y.sum()`, **K6** `y[0, 2, 3]`.

> [!interaktiv] attention
> Auf der Website schaltest du hier die Köpfe eines trainierten Mini-GPT durch. Schaut jeder Kopf woanders hin? http://127.0.0.1:1337/#/l/L32

## Hinweise
> [!tip]- Stufe 1 · Tipp
> Erst die letzte Achse zerlegen: (B, T, h, d/h). Dann die Kopf-Achse vor die Zeit-Achse holen. `vereine_koepfe` macht beide Schritte rückwärts, in umgekehrter Reihenfolge.

> [!example]- Stufe 2 · Ansatz
> `teile_koepfe`: reshape auf (B, T, h, d // h), dann transpose so, dass die Kopf-Achse (Nummer 2) an Stelle 1 rückt. `vereine_koepfe`: wieder dieselben zwei Achsen tauschen, dann reshape auf (B, T, h · dh). Für `linear_vor`: Die neue Form ist `x.shape[:-1] + (W.shape[1],)`.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion teile_koepfe(x, h):  B, T, d = form von x;  letzte achse in h stücke zerlegen;  achsen 1 und 2 tauschen
> funktion mha_vor(x, p, pre, h):
>     q, cq = linear_vor(x, p[pre+"Wq"], 0.0);   genauso k, ck und v, cv
>     o, ca = attention_vor(teile_koepfe(q, h), teile_koepfe(k, h), teile_koepfe(v, h))
>     y, co = linear_vor(vereine_koepfe(o), p[pre+"Wo"], p[pre+"bo"]);   gib y, (cq, ck, cv, ca, co, h) zurück
> ```

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Kopf 0, Zeichen 1, Zahl 1 | 5.0 | ± 0.000001 |
| K2 | dieselbe Stelle, Kollegen-Version | 3.0 | ± 0.000001 |
| K3 | hin und zurück identisch | 1 | exakt |
| K4 | `db[0]` aus dem 3D-Test | 6.0 | ± 0.000001 |
| K5 | `y.sum()` | 1.649752 | ± 0.000001 |
| K6 | `y[0, 2, 3]` | -0.194094 | ± 0.000001 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. K1 und K2 zeigen den Unterschied: Die Kollegen-Version mischt Zahlen verschiedener Zeichen in einen Kopf.

> [!bug]- Pannenhilfe
> - **K1 ist 3.0 oder K5 ist 0.701762:** Dein Teilen ist die Kollegen-Version. Das transpose fehlt.
> - **K3 ist False:** `vereine_koepfe` muss erst transponieren und dann reshapen.
> - **K4 ist ein ganzes Array `[2. 2. 2. 2. 2.]`:** `linear_rueck` summiert db nur über die erste Achse. Erst flach machen.
> - **`cannot reshape array of size 12 into shape (1,3,3,1)`:** d muss durch h teilbar sein. 4 Zahlen lassen sich nicht auf 3 Köpfe verteilen.
> - **K5 weicht ab, K1 bis K4 stimmen:** Prüf die Reihenfolge der Zufallszahlen: erst x, dann Wq, Wk, Wv, Wo.

> [!nebenquest]- Nebenquest: Ein Kopf ist ein Spezialfall
> Rechne `mha_vor` mit h = 1 und vergleiche mit `attention_vor(x @ Wq, x @ Wk, x @ Wv)`, danach mal Wo plus bo. Der größte Unterschied muss 0 sein.

## Hier geht es weiter
Multi-Head läuft vorwärts. In [[L33 Multi-Head rückwärts]] fließt der Gradient zurück, und du merkst: Rückwärts von Teilen ist Vereinen.
