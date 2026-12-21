# Browser-Test

Die Kurs-Website wurde in einem echten Browser durchgeklickt: Chromium, gesteuert mit Playwright, gegen den Live-Server auf `127.0.0.1:1337`. Stand: alle Module M0 bis M11 fertig.

## Was getestet wurde
- **Alle Lektionen und Bosskämpfe:** jede Notiz öffnen, alle zugeklappten Kästen aufklappen und den Prüfstand mit den Kontrollzeilen aus den echten Referenzläufen füttern.
- **Feste Seiten:** Karte, Labor, Finale, Fortschritt, Einstellungen.
- **Seiten-Notizen:** Startseite, Masterplan, Bauplan, Glossar, Spickzettel, Pannenhilfe. „KI Fortschritt“ leitet auf die Fortschritt-Seite um.
- **Neustart:** Server beenden, neu starten, die Seite in einem frischen Browser öffnen.
- **Finale:** Time-Capsule-Ordner in den Einstellungen setzen, beide Kopien vergleichen. Dann den Ausfall nachstellen: Ordner umbenennen, auf Plan B warten, Ordner zurückbenennen.
- **Live-Ereignisse:** die Nachrichten des Servers an die Seite mitgeschnitten, beim Ausfall, bei der Rückkehr und bei einer geänderten Notiz.

## Ergebnis
| Prüfung | Ergebnis |
|---|---|
| Lektionen und Bosskämpfe geöffnet | 69 von 69 |
| Prüfstand zeigt „Alles grün. Lektion geschafft!“ | 69 von 69 |
| Kontrollwerte grün | 301 von 301 |
| Zugeklappte Kästen aufgeklappt | 417 |
| Tote Links in Lektionen und Bosskämpfen | 0 |
| Links in Seiten-Notizen | Bauplan 56, Glossar 71, Masterplan 205, Pannenhilfe 13, Spickzettel 16, Startseite 32; davon tot: 0 |
| Konsolenfehler und Warnungen | 0 in allen vier Durchgängen: Notizen, Seiten, Neustart, Finale |
| Fortschritt nach Server-Neustart, frischer Browser | 9300 XP, Rang „KI von Null“, 69 von 69 geschafft, 12 Bosse |
| L45 K4: Kopie auf Mac und Time Capsule gleich | 1 (SHA-256 beider Dateien beginnt mit `f53af5f6790f2e6a`) |
| B10: größte Abweichung der Logits | 0, Texte gleich |
| B10 K5: Text der Website gleich Text aus Python | 1 |
| B10 K6 nach dem Ausfall | Mac: „Deine KI (Kopie auf dem Mac)“ |
| Plan B erscheint nach dem Ausfall | nach 1.6 s |
| Nach dem Zurückbenennen | „Beide Kopien sind Byte für Byte gleich“ |
| Live-Reload bei geänderter Notiz, Time Capsule eingestellt | Ereignis kommt an |

9300 XP passen zur Rechnung: 57 Lektionen × 100 XP + 12 Bosskämpfe × 300 XP.

## Gefundener und behobener Fehler
- **Fehler:** Sobald ein Time-Capsule-Ordner eingestellt war, schickte der Server keine Live-Ereignisse mehr. Plan B erschien erst nach dem Neuladen der Seite. Auch der Live-Reload für Notizen stand still.
- **Ursache:** In `Website/server.py` führte `beobachte()` zwei Stände mit `dict(a, **b)` zusammen. Die Schlüssel sind Tupel wie `("modell", pfad)`. Darum warf Python `TypeError: keywords must be strings`, und ein `except` verschluckte den Fehler bei jeder Runde.
- **Beim Start schlimmer:** War der Ordner schon beim Serverstart eingestellt, starb der Beobachter sofort. Nachgeprüft mit der alten Fassung: Thread nach 6 s tot, Fehler `TypeError: keywords must be strings`. Die neue Fassung läuft weiter.
- **Fix:** `{**a, **b}` statt `dict(a, **b)`. Danach kamen beim Ausfall und bei der Rückkehr je ein Ereignis an, und Plan B erschien nach 1.6 s.

## Nicht getestet
- **Safari und Firefox:** Getestet wurde nur Chromium.
- **Echte Time Capsule:** Der Ausfall wurde mit einem umbenannten lokalen Ordner nachgestellt. Auswerfen im Finder und ein hängendes Netzlaufwerk sind nicht getestet.
- **Start auf dem Mac:** Der Test lief in einem Linux-Container. Der Doppelklick auf `Website/Start.command` und `Website/Terminal hier.command` ist nicht getestet.

## Bilder
Die Bildschirmfotos liegen im Repo-Ordner `ki-von-null-zeigen/`, aufgenommen mit doppelter Pixeldichte:
1. `1-level-karte.png`: die Level-Karte
2. `2-boss-B9.png`: Bosskampf B9
3. `3-pruefstand-L55.png`: Prüfstand von L55, alles grün
4. `4-masterplan.png`: der Masterplan
5. `5-fortschritt-nach-neustart.png`: Fortschritt nach dem Server-Neustart
6. `6-einstellungen-time-capsule.png`: Einstellungen mit dem Time-Capsule-Ordner
7. `7-finale-vergleich.png`: Finale, beide Kopien verglichen
8. `8-finale-plan-b.png`: Finale nach dem Ausfall, Plan B greift

## Herkunft
Getestet am 21.12.2026 mit Testskripten der Kurs-Erstellung. Sie liegen nicht im Kursordner, denn zum Lernen brauchst du sie nicht. Der erste Durchgang über alle Notizen lief vor dem Fix. Der Fix ändert nur den Beobachter im Server. Ohne eingestellte Time Capsule lief der schon vorher richtig, und im ersten Durchgang war keine eingestellt.
