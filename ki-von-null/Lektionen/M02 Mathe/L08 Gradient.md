---
kurs: KI von Null
id: L08
titel: Gradient
modul: 2
modulname: Mathe
art: lektion
aufgabe: vorhersagen
minuten: 20
kurzversion: K1, K2
mathe: ja
weiter: L09
---

# L08 Gradient

> [!info] Mission
> Eine Funktion mit zwei Reglern. Du sagst ihre Steigungen von Hand voraus und baust dann ein Werkzeug, das sie für beliebig viele Regler misst.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur die Vorhersage von Hand: K1 und K2 auf Papier, eintippen.

## Wozu?
Dein Mini-GPT hat über 100 000 Regler (Parameter). Der Gradient listet alle Steigungen, eine pro Regler. Er zeigt bergauf, die KI geht bergab.

## Formel
```formel
∇f(w) = ( ∂f/∂w₀ , ∂f/∂w₁ , … )         partiell: nur einen Regler bewegen, Rest bleibt konstant
∂f/∂wᵢ ≈ ( f(w + h·eᵢ) − f(w − h·eᵢ) ) / (2h)       eᵢ: 1 an Stelle i, sonst 0
```
Rechenbeispiel mit g(a, b) = a²·b an der Stelle (1, 3):
```formel
∂g/∂a = 2·a·b = 2·1·3 = 6          ∂g/∂b = a² = 1          ∇g(1, 3) = (6, 1)
```

> [!todo] ▶ Tu das: Kopfrechnen (2 Min)
> Wie lautet ∇g an der Stelle (2, 1)? Rechne beide Einträge im Kopf.

> [!success]- Sofort-Kontrolle
> ∂g/∂a = 2·2·1 = 4 und ∂g/∂b = 2² = 4, also ∇g(2, 1) = (4, 4).

## Bild
```bild
 w = [ w₀ , w₁ ]
        │     └── nur w₁ wackeln (±h) ──▶ ∂f/∂w₁
        └──────── nur w₀ wackeln (±h) ──▶ ∂f/∂w₀
```

> [!vorhersage] Vorhersage (4 Min)
> f(w) = (w₀ − 1)² + 2·(w₁ + 0.5)² + w₀·w₁. Leite von Hand ab und setz w = (0, 0) ein. Das sind deine Tipps für K1 und K2. Auf Papier schreiben, dann gleich in den Prüfstand eintragen. Grün heißt: Du kannst von Hand ableiten.

## Aufgabe
Schreib `num_gradient(f, w, h=1e-5)` in deine `ki.py`. f bekommt ein ganzes Array w und gibt eine Zahl zurück. Deine Funktion wackelt an jedem Eintrag von w einzeln und gibt ein Array gleicher Form mit allen Steigungen zurück. Wichtig: Sie muss später auch mit Matrizen klappen und w am Ende unverändert lassen.

Teste in `l08_gradient.py` mit f von oben an den Stellen (0, 0) und (1, 2).

Syntax (nicht die Lösung):
```python
w = np.zeros((2, 3)); w.size     # 6 Einträge
w.flat[4] = 7.0                  # Eintrag Nr. 4, egal welche Form
g = np.zeros_like(w)             # gleiche Form, lauter Nullen
```

> [!todo] ▶ Tu das: Bauen, Teil 1 (6 Min)
> Schreib `num_gradient`. Teste an der Stelle (0, 0): K1 und K2, gleich prüfen.

> [!todo] ▶ Tu das: Bauen, Teil 2 (4 Min)
> Jetzt an der Stelle (1, 2): K3 und K4. Vergleich mit deiner Vorhersage. Drucke danach w: Ist es unverändert?

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Merke dir den alten Wert, setz ihn auf alt + h, dann auf alt − h, dann wieder auf alt.

> [!example]- Stufe 2 · Ansatz
> Eine Schleife über alle Einträge mit `w.flat[i]`. Für jeden Eintrag zwei Aufrufe von f. w muss ein Kommazahl-Array sein, sonst wird `alt + h` abgeschnitten.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion num_gradient(f, w, h):
>     g = nullen wie w
>     für jeden index i von 0 bis w.size - 1:
>         alt = w.flat[i]
>         w.flat[i] = alt + h; plus = f(w)
>         w.flat[i] = alt - h; minus = f(w)
>         w.flat[i] = alt
>         g.flat[i] = (plus - minus) / (2h)
>     gib g zurück
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L08 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | ∂f/∂w₀ bei (0, 0) | -2 | ± 0.000001 |
| K2 | ∂f/∂w₁ bei (0, 0) | 2 | ± 0.000001 |
| K3 | ∂f/∂w₀ bei (1, 2) | 2 | ± 0.000001 |
| K4 | ∂f/∂w₁ bei (1, 2) | 11 | ± 0.000001 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Stimmte deine Papier-Vorhersage?

> [!bug]- Pannenhilfe
> - **Alle Werte 0:** w ist ein Ganzzahl-Array, `np.array([0, 0])`. Nimm `np.array([0.0, 0.0])`.
> - **Werte doppelt so groß:** Im Nenner fehlt die 2.
> - **Der zweite Test liefert Unsinn:** Du hast w nach dem Wackeln nicht zurückgesetzt.

> [!nebenquest]- Nebenquest: Wo ist der Tiefpunkt?
> Setz beide Ableitungen gleich 0 und löse das Gleichungssystem. Prüf mit `num_gradient`: Dort muss der Gradient (0, 0) herauskommen.

## Hier geht es weiter
Du misst Steigungen für viele Regler. In [[L09 Wahrscheinlichkeit]] kommt die zweite Säule der KI: Zufall und Wahrscheinlichkeiten, an einem Wort.
