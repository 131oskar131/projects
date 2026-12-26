---
kurs: KI von Null
id: B11
titel: Angriff und Abwehr
modul: 11
modulname: Weltkarte
art: boss
aufgabe: bauen
minuten: 25
kurzversion: K4, K2
mathe: nein
weiter: KI Masterplan
---

# B11 Angriff und Abwehr

> [!boss] Bosskampf
> Der letzte Boss: Du findest heraus, wie wenig Störung dein Ziffern-Netz besiegt. Dann baust du eine Verteidigung und prüfst, ob sie hält.

> [!kurz]- ⚡ 5-Minuten-Version
> Heute nur die Verteidigung.
> 1. Schreib `verteidige(X)`: jedes Pixel über 0.5 wird 1.0, alle anderen 0.0. Syntax unter „Aufgabe“.
> 2. In `b11_boss.py`: X = Xva[:1000]. **K4:** die Summe von `verteidige(X)`.
> 3. Ziffern-Modell aus B6 laden. **K2:** Genauigkeit auf `verteidige(X)`.
>
> Den Angriff machst du beim nächsten Mal.

## Wozu?
KI-Sicherheit ist ein Wettrennen: Jede Verteidigung muss gegen einen Angreifer bestehen, der sie kennt. Deine Verteidigung nutzt eine Eigenschaft der Ziffernbilder: Sie sind fast schwarz-weiß. Nur etwa 2 von 100 Pixeln liegen zwischen 0.4 und 0.6. Rundet man jedes Pixel auf 0 oder 1, verschwinden kleine Störungen.

> [!vorhersage] Vorhersage (1 Min)
> Die Rundung kostet bei sauberen Bildern vielleicht etwas Genauigkeit. Wie viele von 100 Ziffern rettet sie beim Angriff mit ε = 0.1?

## Bild
```bild
 Angriff:       Bild + ε · sign(dx)  ──▶ Netz        ε = 0.01, 0.02, … bis unter 50 % richtig
 Verteidigung:  Bild + Störung ──▶ runden: über 0.5 wird 1, sonst 0 ──▶ Netz
```

## Aufgabe
In `b11_boss.py`, wie in L56: dein Ziffern-Modell, X = Xva[:1000], y = yva[:1000] und dx einmal aus diesen sauberen Bildern.
- **K1:** das kleinste ε aus 0.01, 0.02, …, 0.20, bei dem die Genauigkeit unter 0.5 fällt.

> [!todo] ▶ Tu das: Aufwärmen (2 Min)
> Lauf deinen Angriff aus L56 mit ε = 0.1 noch einmal. Erwartet: dieselbe Genauigkeit wie in L56 bei ε = 0.1.

> [!todo] ▶ Tu das: Angriff (4 Min)
> Bau die Schleife und finde K1. Druck für jedes ε die Genauigkeit mit. Prüf K1 sofort im Prüfstand.

Jetzt die Verteidigung: `verteidige(X)` setzt jedes Pixel über 0.5 auf 1.0, alle anderen auf 0.0. Sie läuft direkt vor dem Netz, also nach dem Angriff.
- **K4:** die Summe von `verteidige(X)`, also die Zahl der Pixel über 0.5.
- **K2:** Genauigkeit mit Verteidigung auf den sauberen Bildern.
- **K3:** Genauigkeit mit Verteidigung auf den Angriffsbildern mit ε = 0.1.

Syntax (nicht die Lösung):
```python
np.where(np.array([0.2, 0.7]) > 0.5, 9, 3)    # array([3, 9])
for i in range(1, 21):                        # i = 1, 2, …, 20;  break beendet die Schleife
```

> [!todo] ▶ Tu das: Verteidigung (8 Min)
> Bau `verteidige`. Drucke zuerst K4 und prüf ihn sofort, dann miss K2 und K3. Vergleich K3 mit deinem Wert aus L56 bei ε = 0.1.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> dx hängt nicht von ε ab. Rechne es einmal vor der Schleife. Für K1: ε = i / 100 und `break`, sobald die Genauigkeit unter 0.5 liegt.

> [!example]- Stufe 2 · Ansatz
> `verteidige` ist eine Zeile mit `np.where`. Für K3: erst angreifen wie in L56, mit clip, dann verteidigen, dann `genauigkeit`.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> p = ziffern-modell;  X, y = Xva[:1000], yva[:1000];  _, _, dx = mlp_verlust(p, X, y, mit_dx=True)
> für i von 1 bis 20: eps = i / 100;  wenn genauigkeit(p, clip(X + eps · sign(dx), 0, 1), y) < 0.5: K1 = eps;  abbrechen
> K2 = genauigkeit(p, verteidige(X), y);  K3 = genauigkeit(p, verteidige(clip(X + 0.1 · sign(dx), 0, 1)), y)
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für B11 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | kleinstes ε unter 50 % | 0.04 … 0.08 | Bereich |
| K2 | mit Verteidigung, sauber | 0.93 … 0.98 | Bereich |
| K3 | mit Verteidigung, ε = 0.1 | 0.80 … 0.95 | Bereich |
| K4 | Pixel über 0.5 in X | 100897 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Trag alles in den Prüfstand ein. Bosskampf gewonnen: Ohne Verteidigung blieben bei ε = 0.1 nur etwa 11 von 100 richtig, mit Verteidigung etwa 90. Bei sauberen Bildern kostet die Rundung fast nichts. Aber Athalye, Carlini und Wagner (2018) zeigten: Viele Verteidigungen fallen, sobald der Angreifer sie kennt.

> [!bug]- Pannenhilfe
> - **K4 ist 147284:** Deine Bilder gehen noch von 0 bis 255. Nimm X aus `lade_mnist`, das liefert 0 bis 1.
> - **K1 ist 0.01:** Du vergleichst mit 50 statt mit 0.5. `genauigkeit` gibt einen Anteil zwischen 0 und 1 zurück.
> - **K3 ist etwa 0.11:** Die Verteidigung fehlt bei den Angriffsbildern.
> - **K3 liegt bei 0.15 bis 0.18:** Du rundest vor dem Angriff statt danach. Die Verteidigung muss direkt vor dem Netz sitzen.

> [!nebenquest]- Nebenquest: Der Angreifer passt sich an
> Greif das verteidigte Netz mit ε = 0.3 und ε = 0.5 an. In der Referenz blieben etwa 0.6 und dann 0.0 richtig. Ab ε = 0.5 drückt der Angreifer helle Pixel auf 0.5, und deine Rundung macht sie schwarz. Die Verteidigung hilft nur gegen kleine Störungen.

## Hier geht es weiter
Du hast die ganze Weltkarte bereist: vom ersten Neuron über dein eigenes GPT bis zu Angriff und Abwehr. Auf der Website wartet jetzt die Abschlussseite mit deiner Bilanz: Knopf „Abschluss ansehen“ unter dieser Lektion. In Obsidian siehst du im [[KI Fortschritt]] alles, was du gebaut hast. Zurück zum Anfang geht es über die [[KI Startseite]].
