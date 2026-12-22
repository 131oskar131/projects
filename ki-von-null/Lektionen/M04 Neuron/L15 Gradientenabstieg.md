---
kurs: KI von Null
id: L15
titel: Gradientenabstieg
modul: 4
modulname: Neuron
art: lektion
aufgabe: kaputt machen
minuten: 20
kurzversion: K1, K2
mathe: ja
weiter: L16
---

# L15 Gradientenabstieg

> [!info] Mission
> Du lässt einen Ball ins Tal rollen: Schritt für Schritt gegen den Gradienten. Dann drehst du die Schrittweite hoch, bis alles explodiert.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur die Schleife mit η = 0.04: K1 und K2.

## Wozu?
So lernt jede KI, auch GPT: Verlust messen, Gradient ausrechnen, ein kleines Stück bergab gehen, wiederholen. Die Schrittweite η (eta) heißt Lernrate. Sie ist die wichtigste Stellschraube beim Training.

## Formel
```formel
w_neu = w − η · ∇f(w)
Heute: f(w₁, w₂) = (w₁ − 3)² + 10·(w₂ + 1)²        Start bei (0, 0)
```
Rechenbeispiel, ein Schritt mit η = 0.04:
```formel
∇f(0, 0) = ( 2·(0 − 3) , 20·(0 + 1) ) = (−6, 20)
w_neu = (0, 0) − 0.04 · (−6, 20) = (0.24, −0.8)
```

> [!interaktiv] gebirge
> Auf der Website rollt hier der Ball durch das Gebirge: http://127.0.0.1:1337/#/l/L15

> [!vorhersage] Vorhersage (1 Min)
> η = 0.11 ist nicht mal dreimal so groß wie 0.04. Was passiert: schneller im Tal, langsamer, oder Chaos?

> [!todo] ▶ Tu das: Ball rollen (2 Min)
> Lass im Widget die „Schüssel aus L15“ mit η = 0.04 laufen. Schieb η dann langsam hoch. Ab wann schaukelt sich der Ball auf? Stimmt deine Vorhersage?

> [!success]- Sofort-Kontrolle
> Ab η = 0.1. In w₂-Richtung ist die Schüssel steil: Jeder Schritt multipliziert den Abstand zum Tal mit 1 − 20·η. Bei η = 0.1 ist das −1, der Ball springt ewig hin und her. Bei 0.11 ist es −1.2, jeder Sprung wird größer.

## Bild
```bild
 η klein:   ●→●→●→●→●→●→ ● Tal          langsam, aber sicher
 η passend: ●──→●──→● Tal                schnell
 η zu groß: ●────────→   ←────────●      springt über das Tal, jedes Mal weiter
```

## Aufgabe
Leite ∇f von Hand ab. Schreib dann in `l15_abstieg.py` eine Schleife, die vom Start (0, 0) aus Schritte macht.
- **K1, K2:** w₁ und w₂ nach 100 Schritten mit η = 0.04, 6 Stellen.
- **K3:** f(w) nach 10 Schritten mit η = 0.04, 6 Stellen.
- **K4 (kaputt machen):** w₂ nach 100 Schritten mit η = 0.11, im Format `"%.4e"`.

Syntax (nicht die Lösung):
```python
w = np.array([0.0, 0.0])
for schritt in range(3): w = w - 0.5 * np.array([1.0, 2.0])
print("K9", "%.4e" % 12345678.9)        # K9 1.2346e+07
```

> [!todo] ▶ Tu das: Bauen, Teil 1 (3 Min)
> Schreib die Schleife mit η = 0.04, drucke K1 und K2 und prüf sie sofort im Prüfstand.

> [!todo] ▶ Tu das: Sprengen (5 Min)
> Drucke K3. Dann η auf 0.11 und K4.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Jede Klammer im Quadrat leitest du mit der Kettenregel ab: (w₁ − 3)² ergibt 2·(w₁ − 3).

> [!example]- Stufe 2 · Ansatz
> ∇f = (2·(w₁ − 3), 20·(w₂ + 1)). Pro Schritt: Gradient ausrechnen, dann `w = w - eta * grad`. Schreib die Schleife als Funktion mit η und Schrittzahl, dann rufst du sie dreimal auf.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion abstieg(eta, schritte):
>     w = [0.0, 0.0]
>     wiederhole schritte mal: grad = [2*(w1 - 3), 20*(w2 + 1)];  w = w - eta * grad
>     gib w zurück
> K1, K2 = abstieg(0.04, 100);  K3 = f(abstieg(0.04, 10));  K4 = abstieg(0.11, 100)[1] als "%.4e"
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L15 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | w₁ nach 100 Schritten | 2.999282 | ± 0.000001 |
| K2 | w₂ nach 100 Schritten | -1.0 | ± 0.000001 |
| K3 | f nach 10 Schritten | 1.69824 | ± 0.00001 |
| K4 | w₂ mit η = 0.11 | 8.2818e+07 | ± 0.1 % |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. K4: Der Ball ist 80 Millionen Einheiten vom Tal entfernt. In w₂-Richtung ist die Schüssel steil, da reicht schon η = 0.11 für die Explosion.

> [!bug]- Pannenhilfe
> - **Die Werte werden schon bei η = 0.04 riesig:** Du gehst bergauf. Im Update steht `+` statt `-`.
> - **K3 ist 2.006427 oder 1.437390:** ein Schritt zu wenig oder zu viel. Zähl deine Schleifendurchläufe.
> - **`RuntimeWarning: overflow`:** Du hast mit η = 0.11 viel mehr als 100 Schritte gemacht.

> [!nebenquest]- Nebenquest: Die Explosionsgrenze
> Pro Schritt wird der Abstand (w₂ + 1) mit (1 − 20η) malgenommen. Ab welchem η ist der Betrag dieses Faktors größer als 1? Prüf deine Grenze mit der Schleife.

## Hier geht es weiter
Du kannst bergab gehen. In [[L16 Das Neuron lernt]] wendest du genau das auf dein Phishing-Neuron an: Es findet seine Gewichte selbst.
