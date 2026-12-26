# Browser-Test

Die Kurs-Website wurde in einem echten Browser durchgeklickt: Chromium, gesteuert mit Playwright, gegen den Live-Server. Letzter Durchgang am 23.12.2026 nach den Funden der dritten Gutachterrunde, mit einer frischen Kopie aller Kursdateien aus dem Repo (Server auf Port 1339, damit der Hauptserver weiterlief).

## Was getestet wurde
- **Alle Lektionen und Bosskämpfe:** jede Notiz öffnen, alle zugeklappten Kästen aufklappen und den Prüfstand mit den Kontrollzeilen aus den echten Referenzläufen füttern.
- **Feste Seiten:** Karte, Labor, Finale, Fortschritt, Einstellungen.
- **Seiten-Notizen:** Startseite, Masterplan, Bauplan, Glossar, Spickzettel, Pannenhilfe. „KI Fortschritt“ leitet auf die Fortschritt-Seite um.
- **Neustart:** Server beenden, neu starten, die Seite in einem frischen Browser öffnen.
- **Finale:** Time-Capsule-Ordner in den Einstellungen setzen, beide Kopien vergleichen. Dann den Ausfall nachstellen: Ordner umbenennen, auf Plan B warten, Ordner zurückbenennen.
- **Live-Ereignisse:** die Nachrichten des Servers an die Seite mitgeschnitten, beim Ausfall, bei der Rückkehr und bei einer geänderten Notiz.
- **Neu am 23.12.:** Prüfstand wird erst nach Enter oder beim Verlassen des Feldes rot. Ein Sollwert erscheint von selbst erst, wenn dein Wert grün ist oder nach dem zweiten Fehlversuch. Neuron-Widget hält bei 1000 Lernschritten an und meldet den Verlust aus L16. „Bauteil abschalten“ steht je Lektion auf dem passenden Bauteil, rechnet erst, wenn es ins Bild kommt, und merkt sich Ergebnisse. Eine kaputte Modelldatei meldet sich rot, ein Wechsel des Archivordners bleibt still. Finale zeigt einen Hinweis, wenn die Tabelle seitlich überläuft. Abschlussseite mit „Dein Weg“. Meldungen fangen keine Klicks ab.
- **Runde 3:** Prüfstand prüft erst nach Tipp-Pause oder Enter und zeigt den Sollwert erst beim zweiten Fehlversuch. L45 K1 wird gegen den Hash geprüft, den der Server selbst misst. „Überspringen“ fragt nach. „Weiter, wo du warst“ führt zum ersten offenen ▶-Schritt. Schmale Level-Karte bei halbem Fenster, Modul-Liste mit Titeln bei 375 px. Hinweis bei zu breiten Formeln. Widget „Bauteil abschalten“. Toasts links unten.

## Ergebnis
| Prüfung | Ergebnis |
|---|---|
| Lektionen und Bosskämpfe geöffnet | 69 von 69 |
| Prüfstand zeigt „Alles grün. Lektion geschafft!“ | 69 von 69 |
| Kontrollwerte grün | 314 von 314 |
| Zugeklappte Kästen aufgeklappt | 539 |
| Tote Links in Lektionen und Bosskämpfen | 0 |
| Links in Seiten-Notizen | Bauplan 57, Glossar 72, Masterplan 205, Pannenhilfe 15, Spickzettel 36, Startseite 33; davon tot: 0 |
| Konsolenfehler und Warnungen | 0 in allen Durchgängen: Notizen, Seiten, Neustart, Finale, Widgets, neue Funktionen |
| Fortschritt nach Server-Neustart, frischer Browser | 9300 XP, Rang „KI-Wächter“, 69 von 69 geschafft, 12 Bosse |
| L45 K4: Kopie auf Mac und Time Capsule gleich | 1 (SHA-256 beider Dateien beginnt mit `f53af5f6790f2e6a`) |
| B10: größte Abweichung der Logits | 0, Texte gleich |
| B10 K5: Text der Website gleich Text aus Python | 1 |
| B10 K6 nach dem Ausfall | Mac: „Deine KI (Kopie auf dem Mac)“ |
| Plan B erscheint nach dem Ausfall | nach 4.7 s (der Server fragt das Netzlaufwerk etwa alle 5 Sekunden ab; am 22.12. waren es 1.6 s) |
| Nach dem Zurückbenennen | „Beide Kopien sind Byte für Byte gleich“ |
| Live-Reload bei geänderter Notiz, Time Capsule eingestellt | Ereignis kommt an |
| Widgets im Labor bei 375 px (Breite, Auswahlmenüs) | 12 von 12 ok |
| Funktionsprüfung (Weiter, Hinweise, Timer, 5-Min-Modus, zwei Tabs, Live-Reload) | 48 von 48 ok |
| Funktionen aus Runde 3 (Prüfstand, Überspringen, Weiter-Ziel, schmale Fenster) | 17 von 17 ok |
| Leiste bei 720 px, Rücksprung, Kurzversion, XP-Meldung (Runde 3, Website) | 29 von 29 ok |
| Neu am 23.12. (Neuron-Pause, Sollwert, Schalter, Modell-Meldungen, Finale-Hinweis, Abschluss) | 30 von 30 ok |
| Kaputte Modelldatei im Finale (Mac kaputt, Archiv kaputt, beide heil, beide verschieden) | 4 von 4 Fällen richtig erkannt, nie die kaputte Kopie empfohlen |
| Neuron-Widget, 1000 Lernschritte von null | Verlust 0.297645, wie L16 |
| „Bauteil abschalten“: Verlust auf den ersten Faust-Zeilen | komplett 2.280 · ohne Positionen 3.172 · nur ein Kopf 2.905 · ohne LayerNorm 3.069 · ohne Residuals 5.419 |
| Zwei Tabs tippen fast gleichzeitig in dieselbe Lektion | beide Felder bleiben erhalten (Abgleich je Feld, im Browser und im Server getestet) |

9300 XP passen zur Rechnung: 57 Lektionen × 100 XP + 12 Bosskämpfe × 300 XP.

## Gefundene und behobene Fehler
**1. Beobachter starb bei eingestellter Time Capsule (22.12.)**
- **Fehler:** Sobald ein Time-Capsule-Ordner eingestellt war, schickte der Server keine Live-Ereignisse mehr. Plan B erschien erst nach dem Neuladen der Seite. Auch der Live-Reload für Notizen stand still.
- **Ursache:** In `Website/server.py` führte `beobachte()` zwei Stände mit `dict(a, **b)` zusammen. Die Schlüssel sind Tupel wie `("modell", pfad)`. Darum warf Python `TypeError: keywords must be strings`, und ein `except` verschluckte den Fehler bei jeder Runde.
- **Beim Start schlimmer:** War der Ordner schon beim Serverstart eingestellt, starb der Beobachter sofort. Nachgeprüft mit der alten Fassung: Thread nach 6 s tot, Fehler `TypeError: keywords must be strings`. Die neue Fassung läuft weiter.
- **Fix:** `{**a, **b}` statt `dict(a, **b)`. Danach kamen beim Ausfall und bei der Rückkehr je ein Ereignis an, und Plan B erschien nach 1.6 s.

**2. Widget rechnete beim Lektionswechsel zu früh (23.12.)**
- **Fehler:** Kam man aus einer weit gescrollten Lektion in eine neue, startete „Bauteil abschalten“ sofort, obwohl es weit unten lag.
- **Ursache:** Die Seite scrollte erst nach dem Einbau der Widgets nach oben, und wegen `scroll-behavior: smooth` auch noch mit Animation. Das Widget sah kurz die alte Scroll-Lage.
- **Fix:** Vor dem Einbau der Widgets ohne Animation nach oben springen (`behavior: 'instant'`), ebenso beim Live-Reload. Danach: „Startet, sobald du hierher scrollst“, Scroll-Lage 0.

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
9. `9-schalter-L34.png`: Bauteil abschalten in L34, ohne Positionen
10. `10-pruefstand-noch-nicht.png`: Prüfstand nach dem ersten Fehlversuch, noch ohne Sollwert
11. `11-karte-halbes-fenster.png`: Level-Karte im halben Fenster (720 px)

## Herkunft
Erstmals getestet am 21.12.2026, zuletzt am 23.12.2026, mit Testskripten der Kurs-Erstellung. Sie liegen nicht im Kursordner, denn zum Lernen brauchst du sie nicht. Der erste Durchgang über alle Notizen lief vor dem Fix. Der Fix ändert nur den Beobachter im Server. Ohne eingestellte Time Capsule lief der schon vorher richtig, und im ersten Durchgang war keine eingestellt.
