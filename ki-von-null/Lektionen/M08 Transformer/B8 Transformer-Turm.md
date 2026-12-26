---
kurs: KI von Null
id: B8
titel: Transformer-Turm
modul: 8
modulname: Transformer
art: boss
aufgabe: fehler jagen
minuten: 25
kurzversion: K2
mathe: nein
weiter: L38
---

# B8 Transformer-Turm

> [!boss] Bosskampf
> Du stapelst zwei Blöcke zu einem Turm und baust seinen Rückweg. Dann baust du zwei Fehler ein: einen, den der Gradientencheck findet, und einen, den er nicht sieht.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur den Turm vorwärts rechnen (Daten unter „Aufgabe“, `block_vor` hast du schon) und K2 prüfen. Den Rückweg baust du beim nächsten Mal.

## Wozu?
Dein GPT ist genau so ein Turm. Bevor du ihn in M9 trainierst, muss er sicher stimmen. Dabei lernst du die wichtigste Regel für Tests: Ein grüner Gradientencheck heißt nur, dass vorwärts und rückwärts zusammenpassen. Ob vorwärts überhaupt das Richtige rechnet, verrät er nicht. Dafür brauchst du einen Kontrollwert der Ausgabe.

## Bild
```bild
 x ──▶ [Block b0_] ──▶ [Block b1_] ──▶ y          rückwärts: dy ──▶ b1_ ──▶ b0_ ──▶ dx
 Fehler A: ein Plus fehlt nur rückwärts
 Fehler B: dasselbe Plus fehlt vorwärts und rückwärts
```

> [!todo] ▶ Tu das: Kopfrechnen (1 Min)
> Ein Block mit d = 8 hat 12d² + 10d Parameter. Wie viele hat dein Turm aus zwei Blöcken?

> [!success]- Sofort-Kontrolle
> Ein Block: 12 · 64 + 10 · 8 = 848. Zwei Blöcke: 1696 Zahlen, und jede braucht einen richtigen Gradienten.

## Aufgabe
Zuerst der Turm vorwärts. Daten für den Turm in `b8_turm.py`, genau in dieser Reihenfolge:
1. `rng = np.random.default_rng(0)`
2. `p = block_init(rng, 8, "b0_", 0.3)`, dann `p.update(block_init(rng, 8, "b1_", 0.3))`
3. x und R, jedes mit `rng.normal(size=(2, 4, 8))`, dazu h = 2

Syntax (nicht die Lösung):
```python
y, c1 = block_vor(x, p, "b0_", 2)       # Ausgabe des einen Blocks ist Eingabe des nächsten
d = block_rueck(R, c2, g, "b1_")        # rückwärts: zuerst der obere Block
```

> [!todo] ▶ Tu das: Turm vorwärts (3 Min)
> Schick x durch beide Blöcke. **K2:** `y.sum()`. Prüf ihn sofort im Prüfstand.

Dann der Rückweg: Schreib in `ki.py` die Funktion `block_rueck(dy, cache, g, pre)`. Die Gradienten kommen in g unter `pre + name`, zurück gibt sie dx.

> [!todo] ▶ Tu das: Rückweg, Teil 1: MLP-Zweig (3 Min)
> Schreib in `block_rueck` zuerst den MLP-Zweig rückwärts, also den zweiten Teil des Blocks. Prüf ihn in einer neuen Datei `b8_block.py`, damit sich die Ausgaben nicht mit denen aus L37 mischen. Kopier die Datenzeilen aus `l37_block.py` hinein (rng, p, x und R, wie in [[L37 Transformer-Block]]). Dann `block_vor` und `block_rueck` mit dy = R und `pre = "b0_"`. **K7:** `np.abs(g["b0_W1"]).sum()`. Prüf ihn sofort.

> [!todo] ▶ Tu das: Rückweg, Teil 2: Attention-Zweig (4 Min)
> Ergänze den Attention-Zweig und gib dx zurück, dann `g["x"] = dx`. Testfunktion f = Summe von `block_vor(t["x"], t, "b0_", 2)[0] * R` mit `t = dict(p, x=x)`. **K1:** `grad_check(f, t, g)`.

> [!todo] ▶ Tu das: Turm rückwärts (3 Min)
> Jetzt den Turm rückwärts mit R, zuerst b1_, dann b0_. **K3:** Gradientencheck über alle Parameter und x.

> [!vorhersage] Vorhersage (1 Min)
> Gleich baust du Fehler B ein: Ein Plus fehlt vorwärts und rückwärts gleichzeitig. Wird der Gradientencheck dann rot oder grün?

Kopiere `block_rueck` als `block_rueck_kaputt`. Lass dort im ersten Teil (schauen) die Umgehung weg: Zurück gibst du nur den Gradienten über den MHA-Zweig. Es fehlt genau der Summand, der unverändert über das Plus kommt.
- **K4 (Fehler A):** Gradientencheck am Turm mit richtigem `block_vor`, aber `block_rueck_kaputt`.

> [!todo] ▶ Tu das: Fehler A (3 Min)
> Bau `block_rueck_kaputt` und miss K4. Prüf ihn sofort.

Kopiere `block_vor` als `block_vor_kaputt`. Lass dort im ersten Plus das x weg: Statt a = x + MHA(LN₁(x)) rechnest du nur a = MHA(LN₁(x)).
- **K5 (Fehler B):** Gradientencheck am Turm mit beiden kaputten Kopien. **K6:** `y.sum()` des Turms mit `block_vor_kaputt`.

> [!todo] ▶ Tu das: Fehler B (4 Min)
> Miss K5 und K6 und prüf sie. Stimmte deine Vorhersage? Vergleiche K6 mit K2.

> [!success]- Auflösung
> K5 ist grün, obwohl der Turm falsch rechnet. Nur K6 verrät den Fehler. Merke: Gradientencheck plus Kontrollwert der Ausgabe, immer beides.

> [!interaktiv] schalter
> Dein Turm im Großen: das fertige Demo-GPT, einmal komplett und einmal ohne ein Bauteil deiner Wahl. Auf der Website: http://127.0.0.1:1337/#/l/B8

## Hinweise

> [!tip]- Stufe 1 · Tipp
> `block_rueck` geht die Zeilen von `block_vor` rückwärts. Jedes Plus schickt den Gradienten auf beide Wege, also wird danach addiert. Für den Turm brauchst du eine Funktion, die x durch beide Blöcke schickt und die Caches zurückgibt.

> [!example]- Stufe 2 · Ansatz
> `block_rueck`: erst den MLP-Zweig bis vor LN₂ zurück und zum eingehenden Gradienten addieren, dann den MHA-Zweig bis vor LN₁ zurück und wieder addieren. `turm(x)`: `y, c1 = block_vor(x, …, "b0_", 2)`, dann `y, c2 = block_vor(y, …, "b1_", 2)`, zurück `y, (c1, c2)`. Für K5 und K6 schreibst du eine zweite Version mit `block_vor_kaputt`. Das f muss immer die Vorwärts-Version benutzen, die du gerade prüfst.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> block_rueck: dm = W2 rückwärts(dy);  relu rückwärts;  W1 rückwärts;  LN2 rückwärts;   dx = dy + dm
>              da = mha_rueck(dx);  LN1 rückwärts(da);   gib dx + da zurück   (alle g[pre+name] unterwegs füllen)
> t = dict(p, x=x);  f = funktion: summe(turm(t["x"])[0] * R)
> y, (c1, c2) = turm(x);  g = {};  d = block_rueck(R, c2, g, "b1_");  d = block_rueck(d, c1, g, "b0_");  g["x"] = d
> K3 = grad_check(f, t, g)
> K4: dasselbe mit block_rueck_kaputt;   K5: turm und f mit block_vor_kaputt, rückwärts block_rueck_kaputt
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für B8 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Gradientencheck, ein Block | ≤ 1e-5 | Grenze |
| K2 | `y.sum()` des Turms | 41.805333 | ± 0.00001 |
| K3 | Gradientencheck Turm, richtig | ≤ 1e-5 | Grenze |
| K4 | Gradientencheck, Fehler A | ≥ 0.01 | Grenze |
| K5 | Gradientencheck, Fehler B | ≤ 1e-5 | Grenze |
| K6 | `y.sum()` mit Fehler B | 15.966085 | ± 0.00001 |
| K7 | MLP-Zweig rückwärts: Beträge von `g["b0_W1"]` summiert | 238.528895 | ± 0.0001 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Alles grün? Dein Turm rechnet vorwärts und rückwärts richtig, und du erkennst beide Fehlerarten.

> [!bug]- Pannenhilfe
> - **K7 stimmt nicht:** Der Fehler sitzt zwischen R und dW₁. Druck zuerst `np.abs(g["b0_W2"]).sum()`: Ist das 214.113692, kommt R richtig an. Dann bleiben drei Stellen: R · W₂ᵀ (K7 = 262.194272 heißt W₁ statt W₂ᵀ, beide sind d × 4d), die ReLU-Maske (K7 = 346.249633 heißt: Maske vergessen) und der Eingang von W₁, also LN₂(a) aus dem Cache. LN₂ rückwärts kommt erst danach und ändert K7 nicht.
> - **K1 ist etwa 1:** Im Rückweg fehlt ein Plus, meistens das letzte `dx + da`. Oder ein Zweig bekommt den falschen Cache, zum Beispiel LN₁ und LN₂ vertauscht. Das läuft ohne Fehlermeldung, weil beide Caches gleich geformt sind.
> - **K2 weicht ab, L37 stimmte:** Prüf die Reihenfolge: erst beide `block_init`, dann x, dann R.
> - **K4 ist klein:** Dein f benutzt nicht `t["x"]`, oder die kaputte Kopie wird gar nicht aufgerufen.
> - **K5 ist etwa 1:** Du hast nur vorwärts kaputt gemacht. Fehler B braucht beide Kopien.

> [!nebenquest]- Nebenquest: Tempo in Originalgröße
> `b8_tempo.py` legt zwei Blöcke mit d = 64 an (std 0.02) und schickt `x = rng.normal(size=(32, 64, 64))` 20-mal vorwärts und rückwärts, h = 4. Miss im Terminal mit `time python3 b8_tempo.py`, zsh zeigt am Ende `… total`. Auf dem Testrechner (Linux, kein M2) waren es 1.2 bis 1.6 Sekunden, unter 10 ist gut. Rechne hoch: Wie lange dauern 1500 Trainingsschritte? Viel langsamer? Dann steckt vielleicht ein Gradientencheck mit drin. Extra: Miss 20-mal nur vorwärts. Wie viel teurer ist der Rückweg?

## Hier geht es weiter
Turm besiegt, Transformer-Modul geschafft. In [[L38 Mini-GPT]] setzt du Embedding, Turm und Ausgabe zu deinem eigenen GPT zusammen.
