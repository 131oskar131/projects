---
kurs: KI von Null
id: L56
titel: Sicherheit
modul: 11
modulname: Weltkarte
art: lektion
aufgabe: kaputt machen
minuten: 20
kurzversion: K1, K4
mathe: ja
weiter: B11
---

# L56 Sicherheit

> [!info] Mission
> Du änderst jedes Pixel um höchstens 0.1, kaum zu sehen. Danach erkennt dein Ziffern-Netz fast nichts mehr.

> [!kurz]- ⚡ 5-Minuten-Version
> 1. In `l56_sicherheit.py`: Ziffern-Modell aus B6 laden. **K1:** Genauigkeit auf den ersten 1000 Validierungsbildern.
> 2. Erweitere `mlp_verlust` um `mit_dx`, beschrieben unter „Aufgabe“.
> 3. Test am kleinen Netz: X, y und P aus deinem `l20_netz.py` ([[L20 ReLU und Netz]]), dann `mlp_verlust(P, X, y, mit_dx=True)`. **K4:** `dx[0, 0]`.
>
> Den Angriff machst du beim nächsten Mal.

## Wozu?
Goodfellow und andere (2014) legten ein unsichtbares Rauschen auf ein Pandafoto. Das Netz sah danach mit 99.3 % Sicherheit einen Gibbon. Solche Angriffsbilder heißen Adversarial Examples. Bei Sprachmodellen gibt es Ähnliches: versteckte Anweisungen im Text, Prompt Injection genannt.

## Formel
```formel
x_neu = clip(x + ε · sign(∂L/∂x), 0, 1)
ε: Stärke,  sign: −1, 0 oder 1,  clip: zurück in 0 bis 1
```
Rechenbeispiel mit ε = 0.1: Pixel 0.3 mit Gradient −2.5 wird 0.3 − 0.1 = 0.2. Pixel 0.95 mit Gradient 4 wird 1.05, clip macht daraus 1.0.

> [!vorhersage] Vorhersage (1 Min)
> Jedes Pixel ändert sich um höchstens 0.1. Wie viele von 100 Ziffern erkennt dein Netz danach noch?

## Bild
```bild
 Bild ──▶ Netz ──▶ „7“ ✓
 Bild + 0.1 · sign(Gradient nach dem Bild) ──▶ Netz ──▶ ?
 Der Gradient zeigt, welche Pixel den Fehler am stärksten wachsen lassen.
```

## Aufgabe
Erweitere in deiner `ki.py` die Funktion zu `mlp_verlust(p, X, y, mit_dx=False)`. Bisher wirfst du beim `linear_rueck` der ersten Schicht das erste Ergebnis mit `_` weg. Genau das ist dx, der Gradient nach dem Bild. Mit `mit_dx=True` gibt die Funktion `(verlust, g, dx)` zurück, sonst wie bisher `(verlust, g)`. So laufen deine alten Skripte weiter.

> [!todo] ▶ Tu das: Erstes Grün (2 Min)
> Lade in `l56_sicherheit.py` dein Ziffern-Modell aus B6, nimm X = Xva[:1000] und y = yva[:1000]. **K1:** Genauigkeit auf X. Dafür brauchst du die Erweiterung noch nicht. Prüf ihn sofort im Prüfstand.

> [!todo] ▶ Tu das: Erweitern (3 Min)
> Bau die Erweiterung. Test am kleinen Netz aus L20: X, y und P aus deinem `l20_netz.py` ([[L20 ReLU und Netz]]), dann `mlp_verlust(P, X, y, mit_dx=True)`. dx hat dieselbe Form wie X. **K4:** `dx[0, 0]`, gleich prüfen.

Dann in `l56_sicherheit.py`: Rechne dx einmal für diese 1000 Bilder.
- **K2:** Genauigkeit auf den Angriffsbildern mit ε = 0.05. **K3:** mit ε = 0.1.

Syntax (nicht die Lösung):
```python
np.sign(np.array([-2.5, 0.0, 4.0]))       # array([-1.,  0.,  1.])
np.clip(np.array([1.05, -0.1]), 0, 1)     # array([1., 0.])
```

> [!todo] ▶ Tu das: Angreifen (8 Min)
> Miss K1 bis K3. Zeig ein Angriffsbild als 28 × 28 mit `ascii_bild(…, schwelle=0.5)`. Erkennst du die Ziffer noch? Was sagt das Netz?

## Hinweise

> [!tip]- Stufe 1 · Tipp
> In L20 rechnest du rückwärts bis zur ersten Schicht. Deren `linear_rueck` liefert drei Dinge. Das erste ist der Gradient nach ihrem Eingang, also nach dem Bild.

> [!example]- Stufe 2 · Ansatz
> Am Ende von `mlp_verlust`: wenn `mit_dx`, dann `verlust, g, dx` zurückgeben, sonst `verlust, g`. Angriffsbilder: `np.clip(X + eps * np.sign(dx), 0, 1)`, dann `genauigkeit`.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> in mlp_verlust:  dx, g["W1"], g["b1"] = linear_rueck(…);  wenn mit_dx: gib verlust, g, dx zurück;  sonst: gib verlust, g zurück
> p = ziffern-modell;  X, y = Xva[:1000], yva[:1000];  _, _, dx = mlp_verlust(p, X, y, mit_dx=True)
> K1 = genauigkeit(p, X, y);  K2 = genauigkeit(p, clip(X + 0.05 · sign(dx), 0, 1), y);  K3 = dasselbe mit 0.1
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L56 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Genauigkeit sauber | 0.94 … 0.975 | Bereich |
| K2 | Genauigkeit bei ε = 0.05 | 0.40 … 0.70 | Bereich |
| K3 | Genauigkeit bei ε = 0.1 | 0.03 … 0.25 | Bereich |
| K4 | `dx[0, 0]` im kleinen Netz aus L20 | 0.045798 | ± 0.000001 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Bei ε = 0.1 erkennt dein Netz nur noch etwa 11 von 100 Ziffern. Blindes Raten trifft 10 von 100. Dabei hat sich kein Pixel um mehr als 0.1 geändert. Der Angriff nutzt genau die Gradienten, mit denen das Netz gelernt hat.

> [!bug]- Pannenhilfe
> - **K4 stimmt nicht:** dx ist das erste Ergebnis von `linear_rueck` in der *ersten* Schicht, also nach dem letzten Schritt rückwärts. Nimmst du das dx der zweiten Schicht, hat es die falsche Form.
> - **`ValueError: too many values to unpack`:** Deine alten Skripte bekommen jetzt drei Werte. Gib dx nur mit `mit_dx=True` zurück.
> - **K2 und K3 sind größer als K1:** Du rechnest minus statt plus. Dann hilfst du dem Netz, statt es anzugreifen.
> - **K2 und K3 sind gleich K1:** `np.sign` fehlt. Der Gradient selbst ist winzig, höchstens etwa 0.002.
> - **K2 ist etwa 0.2 und K3 fast 0:** `np.clip` fehlt. Dann entstehen Pixel unter 0 und über 1, die es in echten Bildern nicht gibt.

> [!nebenquest]- Nebenquest: Gezielt täuschen
> Rechne dx mit `np.full(1000, 3)` als y und geh minus statt plus. Jetzt drängst du jedes Bild zur 3. In der Referenz hielt das Netz bei ε = 0.1 danach 74 bis 87 von 100 Bildern für eine 3, vorher etwa 10.

## Hier geht es weiter
Angreifen kannst du jetzt. Im Bosskampf [[B11 Angriff und Abwehr]] suchst du die Schwachstelle und baust eine Verteidigung.
