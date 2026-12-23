---
kurs: KI von Null
id: L36
titel: Residuals
modul: 8
modulname: Transformer
art: lektion
aufgabe: kaputt machen
minuten: 20
kurzversion: K1
mathe: ja
weiter: L37
---

# L36 Residuals

> [!info] Mission
> Ein tiefes Netz verschluckt seinen Gradienten. Du misst das an 30 Schichten und rettest es mit einem einzigen Plus.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur K1, ohne Umgehung.
> 1. In `l36_tief.py`: `rng = np.random.default_rng(0)`, `x = rng.normal(0, 1, (1, 16))`, dann `Ws` aus der ersten Syntax-Zeile.
> 2. Vorwärts: Start mit h = x. Für jedes W: h = tanh(h · W), und jedes neue h kommt in eine Liste ys.
> 3. Rückwärts: d = Einsen der Form (1, 16). Für jedes Paar aus W und y, von hinten: d = (d ⊙ (1 − y²)) · Wᵀ, wie in der Formel.
> 4. **K1:** `math.log10(np.linalg.norm(d))`.
>
> Das Plus holst du beim nächsten Mal nach.

## Wozu?
Jede Schicht multipliziert den Gradienten mit ihrer Ableitung (Kettenregel, L07). Sind die Faktoren kleiner als 1, schrumpft er Schicht für Schicht. Die frühen Schichten lernen dann nichts mehr. Die Rettung: h_neu = h + f(h). Rückwärts lässt das Plus den Gradienten ungebremst durch. Wie eine Direktleitung neben einer langen Kette von Proxys: Selbst wenn jeder Proxy dämpft, kommt über die Direktleitung alles an. Eingeführt wurde das 2015 mit ResNet.

> [!vorhersage] Vorhersage (1 Min)
> 30 Schichten, jede dämpft ein wenig. Wie groß ist der Gradient am Eingang ohne Umgehung: etwa 1, etwa 0.01 oder kleiner als 0.000001?

## Formel
```formel
tanh(z) = (eᶻ − e⁻ᶻ) / (eᶻ + e⁻ᶻ)                liegt zwischen −1 und 1, in NumPy: np.tanh
ohne Umgehung:  h_neu = tanh(h · W)              mit Umgehung:  h_neu = h + tanh(h · W)
rückwärts:      dh_zweig = (dh_neu ⊙ (1 − y²)) · Wᵀ    mit y = tanh(h · W), denn tanh' = 1 − tanh²
                ohne: dh = dh_zweig              mit: dh = dh_neu + dh_zweig
```

> [!warum]- Warum tanh' = 1 − tanh²?
> Quotientenregel mit u = eᶻ − e⁻ᶻ und v = eᶻ + e⁻ᶻ. Es gilt u' = v und v' = u:
> ```formel
> tanh'(z) = (u'·v − u·v') / v² = (v² − u²) / v² = 1 − (u/v)² = 1 − tanh²(z)
> ```
> Wie bei σ in L07 brauchst du rückwärts also nur den Wert von vorwärts.

Rechenbeispiel mit Zahlen statt Matrizen, jede Schicht hat die Ableitung 0.1: Ohne Umgehung bleibt 0.1³⁰ = 1e-30. Mit Umgehung ist jeder Faktor 1 + 0.1, also 1.1³⁰ ≈ 17.

> [!todo] ▶ Tu das: Kopfrechnen (1 Min)
> Rechne 0.5¹⁰ und 0.5³⁰ mit dem Taschenrechner. Wie viele Nullen nach dem Komma?

> [!success]- Sofort-Kontrolle
> 0.5¹⁰ ≈ 0.000977, also 3 Nullen nach dem Komma. 0.5³⁰ ≈ 0.00000000093, also 9 Nullen. Zwanzig Schichten mehr kosten sechs Nullen.

## Bild
```bild
 ohne:  x ──▶ [tanh] ──▶ [tanh] ──▶ … 30 × … ──▶ Ausgang      Gradient: 4 → 2.3 → … → ?
 mit:   x ──┬─▶ [tanh] ──(+)──┬─▶ [tanh] ──(+)── … ──▶ Ausgang
            └───────────────┘  └───────────────┘              Gradient: 4 → 4.2 → … → ?
```

## Aufgabe
Baue in `l36_tief.py` einen Turm aus 30 tanh-Schichten, nur mit NumPy. Daten: `rng = np.random.default_rng(0)`, dann `x = rng.normal(0, 1, (1, 16))`, danach die 30 Matrizen wie in der ersten Syntax-Zeile unten.

> [!todo] ▶ Tu das: Vorwärts (3 Min)
> Rechne den Turm vorwärts, einmal ohne und einmal mit Umgehung. Drucke jeweils `np.abs(h).mean()` am Ende. **K4:** der Wert mit Umgehung, prüf ihn sofort. Was fällt dir ohne Umgehung auf?

Rückwärts startest du mit d = Einsen der Form (1, 16). Am Ende misst du `math.log10(np.linalg.norm(d))`.

Syntax (nicht die Lösung):
```python
Ws = [rng.normal(0, 1, (16, 16)) * 0.125 for _ in range(30)]   # Liste mit 30 Matrizen
for W, y in zip(reversed(Ws), reversed(ys)): pass                # rückwärts durch zwei Listen
math.log10(np.linalg.norm(d))                                     # Größenordnung der Länge
```

> [!todo] ▶ Tu das: Kaputt machen, Teil 1 (3 Min)
> Rechne rückwärts ohne Umgehung. **K1:** die Messung. Prüf ihn sofort im Prüfstand. Stimmt deine Vorhersage?

> [!todo] ▶ Tu das: Kaputt machen, Teil 2 (4 Min)
> **K2:** dieselbe Messung mit Umgehung, vorwärts und rückwärts.

Jetzt wird es kürzer: Starte neu mit Seed 0, ziehe x und nur 10 Matrizen.
- **K3:** die Messung ohne Umgehung bei 10 Schichten.

> [!todo] ▶ Tu das: Tiefe ändern (3 Min)
> K3 messen. Wie viele Zehnerstellen verliert der Gradient pro 10 Schichten ungefähr?

> [!interaktiv] schalter
> So wirken die Residuals im fertigen Demo-GPT: einmal mit, einmal ohne Umgehung. Auf der Website siehst du den Vergleich hier: http://127.0.0.1:1337/#/l/L36

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Speichere vorwärts jedes y in einer Liste. Rückwärts brauchst du y für tanh' = 1 − y² und W zum Transponieren.

> [!example]- Stufe 2 · Ansatz
> Vorwärts: `y = np.tanh(h @ W)`, dann `h = h + y` (mit) oder `h = y` (ohne). Rückwärts: `dh_zweig = (d * (1 - y**2)) @ W.T`, dann `d = d + dh_zweig` (mit) oder `d = dh_zweig` (ohne).

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> h = x;  ys = leere liste
> für jedes W in Ws:  y = tanh(h @ W);  ys anhängen;  h = h + y (mit) oder y (ohne)
> d = einsen(1, 16)
> für W, y rückwärts:  dh_zweig = (d * (1 − y²)) @ Wᵀ;  d = d + dh_zweig (mit) oder dh_zweig (ohne)
> K = log10(länge von d)
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L36 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | log10 Gradient, 30 Schichten ohne | -8.60 | ± 0.02 |
| K2 | log10 Gradient, 30 Schichten mit | 1.21 | ± 0.02 |
| K3 | log10 Gradient, 10 Schichten ohne | -2.11 | ± 0.02 |
| K4 | `np.abs(h).mean()` vorwärts, mit Umgehung | 2.864789 | ± 0.000001 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Ohne Umgehung kommen am Eingang ein paar Milliardstel an, mit Umgehung etwa 16. Dein Transformer bekommt darum zwei Pluszeichen pro Block.

> [!bug]- Pannenhilfe
> - **K2 ist etwa −15.3:** Das Plus steht nur vorwärts. Rückwärts fehlt `d = d + dh_zweig`.
> - **K2 ist etwa 1.94:** tanh' fehlt. Rückwärts gehört `(1 - y**2)` dazu.
> - **K3 weicht ab:** Neuer Generator mit Seed 0, erst x, dann genau 10 Matrizen.
> - **`math domain error`:** Die Länge ist 0. Prüf, ob d überhaupt Werte bekommt.

> [!nebenquest]- Nebenquest: Größer starten
> Nimm 0.25 statt 0.125 als Faktor für die Matrizen. Ohne Umgehung liegt K1 dann bei etwa 0, der Gradient überlebt. Gute Initialisierung hilft also auch, ist aber ein Balanceakt wie in L23. Das Plus wirkt dagegen immer.

## Hier geht es weiter
Du hast alle Bauteile. In [[L37 Transformer-Block]] setzt du sie zu einem echten Transformer-Block zusammen.
