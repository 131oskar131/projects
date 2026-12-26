---
kurs: KI von Null
id: L21
titel: Gradientencheck
modul: 5
modulname: Backprop
art: lektion
aufgabe: fehler jagen
minuten: 20
kurzversion: K1, K3
mathe: nein
weiter: B5
---

# L21 Gradientencheck

> [!info] Mission
> Du baust einen Lügendetektor für Backpropagation. Dann baust du zwei typische Fehler ein und schaust, ob er sie entlarvt, obwohl Python keinen Mucks macht.

> [!kurz]- ⚡ 5-Minuten-Version
> 1. Schreib `grad_check(f, p, g)` in deine `ki.py`, beschrieben unter „Aufgabe“: für jeden Namen `num_gradient` und `rel_fehler`, zurück kommt der größte Fehler.
> 2. In `l21_check.py`: X, y und P aus deinem `l20_netz.py` ([[L20 ReLU und Netz]]), dazu `L, G = mlp_verlust(P, X, y)` und `f` wie in der Syntax. **K1:** `grad_check(f, P, G)`.
> 3. Schlägt der Detektor an? `G2 = dict(G)`, dann `G2["b2"] = G["b2"] / 2`. **K3:** `grad_check(f, P, G2)`.
>
> Die zwei kaputten Netze baust du beim nächsten Mal.

## Wozu?
Backprop-Fehler stürzen fast nie ab. Das Netz lernt nur schlechter, und du suchst tagelang an der falschen Stelle. Der Gradientencheck vergleicht jede einzelne Ableitung mit der Messung aus `num_gradient`. Profis machen ihn bei jeder neuen Schicht.

## Bild
```bild
 für jeden Namen in p ("W1", "b1", "W2", "b2"):
     analytisch:  g[name]                    aus deiner Rückwärtsrechnung
     gemessen:    num_gradient(f, p[name])   wackelt an jedem Eintrag
     rel_fehler(analytisch, gemessen)
 Ergebnis = größter Fehler     unter 1e-7: super    über 1e-2: Fehler
```

> [!todo] ▶ Tu das: Verstehen (2 Min)
> `num_gradient` verändert das Array `p[name]` direkt, Eintrag für Eintrag. Überlege: Warum darf deine Verlustfunktion dann das Argument ignorieren und einfach `p` benutzen?

> [!success]- Sofort-Kontrolle
> Weil `p[name]` dasselbe Array ist, das `num_gradient` verändert. Python kopiert ein Array beim Übergeben nicht. Wer `p` liest, sieht also schon den verschobenen Eintrag.

## Aufgabe
Schreib in deine `ki.py` die Funktion `grad_check(f, p, g)`. Dabei ist `f()` eine Funktion ohne Argument, die den Verlust mit dem aktuellen `p` ausrechnet. `g` sind deine Gradienten. Zurück kommt der größte `rel_fehler` über alle Namen.

Syntax (nicht die Lösung):
```python
f = lambda: mlp_verlust(P, X, y)[0]     # Funktion ohne Argument
for name in P: print(name, P[name].shape)
num_gradient(lambda w: f(), P["W1"])    # w wird ignoriert, P["W1"] wackelt direkt
```

> [!todo] ▶ Tu das: Detektor (4 Min)
> Schreib `grad_check`. **K1:** Prüf damit dein richtiges `mlp_verlust` in `l21_check.py`, mit X, y und P aus deinem `l20_netz.py` ([[L20 ReLU und Netz]]).

> [!todo] ▶ Tu das: Detektor testen (2 Min)
> Schlägt er an? `G2 = dict(G)`, dann `G2["b2"] = G["b2"] / 2` und `grad_check(f, P, G2)`. Der Fehler muss weit über 1e-7 liegen. Merk dir die Zahl, sie kommt bei Fehler 2 wieder. In der 5-Minuten-Version trägst du sie als K3 ein.

Jetzt die Jagd:
- **K2 (Fehler 1):** Kopiere `mlp_verlust` als `mlp_kaputt1` und lass darin `relu_rueck` weg. Prüfe die Gradienten von `mlp_kaputt1` gegen das richtige f.
- **K3 (Fehler 2):** `mlp_kaputt2`: berechne db mit dem Mittelwert statt der Summe. Wieder prüfen.

> [!todo] ▶ Tu das: Jagen (6 Min)
> Beide Fehler einbauen, K2 und K3 messen. Laufen die kaputten Versionen ohne Fehlermeldung?

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Die gemessenen Gradienten kommen immer von der richtigen Verlustfunktion. Nur die analytischen kommen aus der kaputten Version.

> [!example]- Stufe 2 · Ansatz
> `grad_check`: Schleife über die Namen, für jeden `num_gradient(lambda w: f(), p[name])` und `rel_fehler(g[name], num)`, das Maximum merken. Für K3 reicht es, in einer Kopie von `linear_rueck` `sum` durch `mean` zu ersetzen.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion grad_check(f, p, g):
>     schlimmster = 0
>     für jeden namen in p: num = num_gradient(funktion w: f(), p[name]); schlimmster = max(schlimmster, rel_fehler(g[name], num))
>     gib schlimmster zurück
> f = funktion: mlp_verlust(P, X, y)[0]
> K1 = grad_check(f, P, gradienten von mlp_verlust);  K2 = grad_check(f, P, gradienten von mlp_kaputt1);  K3 = … mlp_kaputt2
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L21 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | dein richtiges Netz | ≤ 1e-7 | Grenze |
| K2 | ReLU-Rückweg vergessen | ≥ 0.01 | Grenze |
| K3 | Mittelwert statt Summe bei db. In der 5-Minuten-Version: die Probe mit halbiertem b2, gleicher Wert | 0.333333 | ± 0.000001 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Beide Fehler laufen still durch, der Check findet sie trotzdem. K3 = 1/3, weil bei 2 Beispielen der Mittelwert genau die halbe Summe ist.

> [!warum]- Warum genau 1/3?
> Mit Mittelwert ist dein Gradient a = g/2, gemessen wird g. Also |a − g| / (|a| + |g|) = (|g|/2) / (3|g|/2) = 1/3, für jedes g ≠ 0. Einträge mit g = 0, etwa ein totes Neuron in b1, geben 0. Das Maximum bleibt 1/3. Darum gibt auch die Probe mit halbiertem b2 genau diese Zahl.

> [!bug]- Pannenhilfe
> - **K1 ist größer als 1e-7:** Dein Netz hat noch einen Fehler. Drucke den Fehler pro Name: Welcher Name ist schuld?
> - **K2 ist 0:** Du hast auch das f kaputt gemacht. f muss das richtige `mlp_verlust` nutzen.
> - **Die Probe ergibt 0 (in der 5-Minuten-Version K3):** `grad_check` gibt nicht den größten Fehler über alle Namen zurück, sondern etwa nur den ersten. Oder G2 zeigt noch auf die alten Arrays: `G2["b2"]` muss ein neues Array bekommen.
> - **Alles läuft sehr langsam:** Prüf, dass f nur einen Verlust ausrechnet und nicht nebenbei trainiert.

> [!nebenquest]- Nebenquest: Wo genau?
> Drucke im kaputten Fall 1 den Fehler für jeden Namen einzeln. Warum sind W2 und b2 trotzdem richtig?

## Hier geht es weiter
Dein Lügendetektor steht. Im Bosskampf [[B5 Gradienten-Prüfstand]] prüfst du damit ein Netz für echte Ziffern, alle 12 730 Ableitungen.
