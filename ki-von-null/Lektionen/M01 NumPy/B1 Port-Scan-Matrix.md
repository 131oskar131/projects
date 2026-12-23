---
kurs: KI von Null
id: B1
titel: Port-Scan-Matrix
modul: 1
modulname: NumPy
art: boss
aufgabe: bauen
minuten: 25
kurzversion: K1, K2
mathe: nein
weiter: L06
---

# B1 Port-Scan-Matrix

> [!boss] Bosskampf
> Ein Port-Scan im Firmennetz hat 6 Server auf 8 Ports geprüft. Du baust daraus ein Risiko-Ranking, nur mit NumPy, ohne eine einzige Schleife beim Rechnen.

> [!kurz]- ⚡ 5-Minuten-Version
> Matrix aus dem Kasten „Daten“ kopieren, K1 und K2 ausrechnen. Ranking später.

## Wozu?
Hier kommt alles aus M1 zusammen: Arrays, Achsen, Matrixprodukt. Genau so sieht später eine Netzschicht aus, nur mit gelernten statt erfundenen Gewichten.

> [!vorhersage] Vorhersage (1 Min)
> Port 23 ist Telnet: Passwörter gehen dort im Klartext durchs Netz. Gleich kommt die Scan-Matrix. Tipp beim ersten Blick, welcher Server am riskantesten ist, und schreib die Nummer auf.

## Bild
```bild
          21 22 23 80 443 445 3389 8080
 Server 0 [0, 1, 0, 1,  1,  0,   0,   0]
 Server 1 [1, 1, 1, 1,  0,  1,   1,   0]
 Server 2 [0, 1, 0, 0,  0,  0,   0,   1]
 Server 3 [0, 0, 0, 1,  1,  1,   0,   0]
 Server 4 [1, 0, 1, 1,  1,  1,   1,   1]
 Server 5 [0, 1, 0, 1,  1,  0,   0,   0]
```

> [!todo] ▶ Tu das: Daten (1 Min)
> Leg `b1_portscan.py` an und kopier diese Daten hinein. Zeile = Server, Spalte = Port, 1 = offen:
> ```python
> S = np.array([[0, 1, 0, 1, 1, 0, 0, 0],
>               [1, 1, 1, 1, 0, 1, 1, 0],
>               [0, 1, 0, 0, 0, 0, 0, 1],
>               [0, 0, 0, 1, 1, 1, 0, 0],
>               [1, 0, 1, 1, 1, 1, 1, 1],
>               [0, 1, 0, 1, 1, 0, 0, 0]])
> ports = np.array([21, 22, 23, 80, 443, 445, 3389, 8080])
> risiko = np.array([3, 1, 5, 1, 0.5, 4, 4, 2])
> ```
> Druck `S.shape`. Erwartet: `(6, 8)`. Dann sind die Daten vollständig.

## Aufgabe
- **K1:** Wie viele offene Ports insgesamt?
- **K2:** Welcher Server hat die meisten offenen Ports? (Nummer)
- **K3:** Welcher Port ist am häufigsten offen? (die Portnummer, nicht die Spalte)
- **K4:** Risiko-Score = S mal risiko. Score von Server 4?
- **K5:** Wie viele Server haben einen Score über 6?
- **K6:** Score von Server 0 geteilt durch den höchsten Score, 6 Stellen.

Zum Schluss: Drucke die Server nach Score sortiert, höchster zuerst.

Syntax (nicht die Lösung):
```python
np.argsort(np.array([5, 1, 9]))      # array([1, 0, 2]): Reihenfolge aufsteigend
np.argsort(-np.array([5, 1, 9]))     # absteigend
```

> [!todo] ▶ Tu das: Kampf, Runde 1 (3 Min)
> Rechne K1 und K2 und prüf sie sofort im Prüfstand.

> [!todo] ▶ Tu das: Kampf, Runde 2 (5 Min)
> Rechne K3 und K4 und prüf sie sofort im Prüfstand.

> [!todo] ▶ Tu das: Kampf, Runde 3 (7 Min)
> Rechne K5 und K6 und prüf sie. Dann das Ranking.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Summe pro Zeile ist `axis=1`, Summe pro Spalte `axis=0`.

> [!example]- Stufe 2 · Ansatz
> K3: Erst den Spaltenindex mit den meisten Einsen finden, dann in `ports` nachschlagen. K4: Matrix mal Vektor.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> K1 = summe von S
> K2 = index des maximums der zeilensummen
> K3 = ports[index des maximums der spaltensummen]
> score = S @ risiko -> K4 = score[4], K5 = anzahl score > 6, K6 = score[0] / maximum
> reihenfolge = argsort von -score -> für jeden index: server, score drucken
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für B1 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | offene Ports gesamt | 24 | exakt |
| K2 | Server mit den meisten offenen Ports | 4 | exakt |
| K3 | häufigster offener Port | 80 | exakt |
| K4 | Score von Server 4 | 19.5 | ± 0.000001 |
| K5 | Server mit Score über 6 | 2 | exakt |
| K6 | Score 0 geteilt durch Höchstscore | 0.128205 | ± 0.000001 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Dein Ranking muss mit Server 4 und Server 1 beginnen.

> [!bug]- Pannenhilfe
> - **K2 ist 1:** Server 1 und 4 haben beide viele Ports offen. Zähl nach: Server 4 hat 7, Server 1 hat 6.
> - **K3 ist 3:** Das ist die Spalte. Gesucht ist die Portnummer in `ports`.
> - **Formfehler bei `S @ risiko`:** Hat S wirklich 8 Spalten? Ein vergessenes Komma macht aus zwei Zahlen eine.

> [!nebenquest]- Nebenquest: Firewall-Regel
> Schließ Port 23 (Telnet) auf allen Servern: Setz die Spalte auf 0 und rechne die Scores neu. Wie viele Server liegen jetzt noch über 6?

## Hier geht es weiter
Boss besiegt, Rang „Matrix-Lehrling“. In [[L06 Ableitung]] beginnt Mathe für KI: Wie misst man, in welche Richtung eine Zahl wachsen muss?
