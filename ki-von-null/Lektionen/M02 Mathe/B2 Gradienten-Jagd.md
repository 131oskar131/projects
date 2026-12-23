---
kurs: KI von Null
id: B2
titel: Gradienten-Jagd
modul: 2
modulname: Mathe
art: boss
aufgabe: fehler jagen
minuten: 25
kurzversion: K1, K4
mathe: ja
weiter: L10
---

# B2 Gradienten-Jagd

> [!boss] Bosskampf
> Eine Kollegin aus dem Security-Team hat einen Phishing-Detektor gebaut: ein einziges Neuron, also eine gewichtete Summe mit der Quetschfunktion σ aus L07 (mehr in L13). In jeder ihrer drei Ableitungs-Formeln steckt genau ein Fehler. Du entlarvst sie mit einem Gradientencheck.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur den Verlust K1 und die Ableitung nach b (K4) rechnen.

## Wozu?
Auch Profis verrechnen sich beim Ableiten. Darum prüft man jede Formel gegen die Messung mit `num_gradient`. Diesen Gradientencheck brauchst du ab jetzt in jedem Modul.

## Bild
Die Formeln der Kollegin:
```bild
 ∂L/∂w₀ = (1 − σ(z)) · x₀
 ∂L/∂w₁ = (σ(z) − 1) · x₀
 ∂L/∂b  = (σ(z) − 1) · z
```

> [!vorhersage] Vorhersage (1 Min)
> Welche Stelle sieht in jeder Zeile verdächtig aus? Rate einmal pro Zeile, bevor du rechnest.

## Formel
Merkmale x, Gewichte w, Bias b (verschiebbare Schwelle). Label 1 heißt Phishing, L ist der Verlust.

> [!warum]- Schreibweise: ln, d und ∂
> ln ist der natürliche Logarithmus, nicht log₁₀ wie auf dem Taschenrechner. Meint der Kurs eine andere Basis, schreibt er sie dazu, etwa log₁₀ in L29 oder log₂ in L42. In Python ist das `np.log` oder `math.log`. Die Regel (−ln p)' = −1/p gilt nur für ln. d steht für die Ableitung nach einer einzigen Größe, ∂ für partielle Ableitungen wie in L08. Der Verlust misst den Fehler: je kleiner, desto besser (mehr in L14).

```formel
z = w₀·x₀ + w₁·x₁ + b          p = σ(z)          L = −ln(p), denn die Mail ist Phishing: y = 1
Kettenglieder:   dL/dp = −1/p     dp/dz = p·(1 − p)     ∂z/∂w₀ = x₀     ∂z/∂w₁ = x₁     ∂z/∂b = 1
rel_fehler(a, n) = max über alle Einträge von  |a − n| / max(1e-8, |a| + |n|)
```
Rechenbeispiel bei z = 0, also p = 0.5:
```formel
L = −ln(0.5) = 0.693147         dL/dz = (−1/0.5) · 0.5 · 0.5 = −0.5
rel_fehler([1.0, 2.0], [1.1, 2.0]) = max(0.1 / 2.1 , 0 / 4.0) = 0.047619
```

> [!todo] ▶ Tu das: Papier (2 Min)
> Multipliziere dL/dp und dp/dz allgemein. Was bleibt für dL/dz übrig? Prüf dein Ergebnis mit dem Rechenbeispiel.

> [!success]- Sofort-Kontrolle
> dL/dz = (−1/p) · p · (1 − p) = −(1 − p) = p − 1. Im Rechenbeispiel: 0.5 − 1 = −0.5, passt.

## Aufgabe
Daten: `x = np.array([2.0, -1.0])`, `w = np.array([0.5, 0.25])`, `b = 0.1`.

Schreib `rel_fehler(a, n)` in deine `ki.py`. Dann in `b2_jagd.py`:
- **K1:** Verlust L, 6 Stellen.

Syntax (nicht die Lösung):
```python
q = np.array([0.5, 0.25, 0.1])     # w und b in einem Array
q[:2], q[2]                        # die ersten zwei, der letzte
np.maximum(1e-8, np.array([0.0, 3.0]))   # array([1.e-08, 3.e+00])
```

> [!todo] ▶ Tu das: Jagd, Runde 1 (3 Min)
> Rechne K1, den Verlust, und prüf ihn sofort im Prüfstand.

- **K2, K3, K4:** deine richtigen ∂L/∂w₀, ∂L/∂w₁, ∂L/∂b, je 6 Stellen.
- **K5:** `rel_fehler` deiner drei Werte gegen `num_gradient`.
- **K6:** dasselbe für die Formeln der Kollegin.

> [!todo] ▶ Tu das: Jagd, Runde 2 (5 Min)
> Rechne deine drei Ableitungen K2 bis K4 und prüf sie sofort.

> [!todo] ▶ Tu das: Jagd, Runde 3 (7 Min)
> Schreib `rel_fehler` und vergleiche beide Varianten mit `num_gradient`: K5 und K6. Ist K5 winzig und K6 groß, hast du alle Fehler gefunden.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Beim Multiplizieren von dL/dp und dp/dz kürzt sich das p teilweise weg. Übrig bleibt ein kurzer Ausdruck mit σ(z).

> [!example]- Stufe 2 · Ansatz
> dL/dz = σ(z) − 1. Jede gesuchte Ableitung ist dL/dz mal das passende dz-Glied. Für `num_gradient` schreibst du eine Funktion, die aus q die Werte w = q[:2] und b = q[2] nimmt und L zurückgibt.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion rel_fehler(a, n): gib max von |a - n| / maximum(1e-8, |a| + |n|) zurück
> funktion verlust(q): z = q[:2] @ x + q[2];  gib -ln(sigmoid(z)) zurück
> K1 = verlust([w0, w1, b]);  s = sigmoid(z)
> meine = [ (s - 1) * x0 , (s - 1) * x1 , s - 1 ]  -> K2, K3, K4
> num = num_gradient(verlust, array [w0, w1, b])
> K5 = rel_fehler(meine, num);  K6 = rel_fehler(formeln der kollegin, num)
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für B2 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Verlust L | 0.355865 | ± 0.000001 |
| K2 | ∂L/∂w₀ | -0.598866 | ± 0.000001 |
| K3 | ∂L/∂w₁ | 0.299433 | ± 0.000001 |
| K4 | ∂L/∂b | -0.299433 | ± 0.000001 |
| K5 | Gradientencheck deiner Formeln | ≤ 1e-7 | Grenze |
| K6 | Gradientencheck der Kollegin | 1.0 | ± 0.000001 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Faustregel: unter 1e-7 ist super, über 1e-2 ist ein Fehler. K6 = 1.0 heißt sogar: Ein Vorzeichen ist falsch.

> [!bug]- Pannenhilfe
> - **K5 ist 1.0:** Ein Vorzeichen ist falsch, oder in ∂L/∂w₁ steht noch x₀. Drucke deine drei Werte und `num_gradient` untereinander und vergleiche Eintrag für Eintrag.
> - **K5 ist etwa 0.08:** In ∂L/∂b steckt noch das z. Das Glied dz/db ist 1.
> - **`num_gradient` gibt lauter Nullen:** Deine Verlust-Funktion nutzt w und b von außen statt q.

> [!nebenquest]- Nebenquest: Alarmstufen
> Ändere in deiner richtigen Formel für ∂L/∂b das „− 1“ in „− 1.001“. Wie groß wird K5 jetzt? So fein misst der Gradientencheck.

## Hier geht es weiter
Mathe-Boss besiegt. Ab jetzt brauchst du echte Daten: In [[L10 Daten finden]] lädst du 70 000 handgeschriebene Ziffern herunter.
