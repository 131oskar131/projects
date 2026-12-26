---
kurs: KI von Null
id: B10
titel: Finale
modul: 10
modulname: Archiv
art: boss
aufgabe: vorhersagen
minuten: 25
kurzversion: K1, K2, K3, K4
mathe: nein
weiter: L46
---

# B10 Finale

> [!boss] Bosskampf
> Das Finale: Deine selbst trainierte KI läuft live auf der Website, geladen von der Archiv-Kopie auf der Time Capsule oder an deinem Plan-B-Ort. Du beweist, dass beide Kopien und dein Python exakt gleich antworten. Dann testest du den Ernstfall.

> [!kurz]- ⚡ 5-Minuten-Version
> Voraussetzung: dein Archiv aus L45. Ohne es bleibt der Vergleichsknopf grau. Das Finale steht unten in dieser Lektion.
> 1. In der Tabelle „Wo liegt deine KI?“: **K1** und **K2** sind die ersten 8 Zeichen unter SHA-256, Archiv und Mac.
> 2. Klick „Beide laden und vergleichen“. **K3:** größte Abweichung der Logits. **K4:** 1, wenn dort „Texte gleich: ja“ steht.
>
> Python und Ausfall machst du beim nächsten Mal.

## Wozu?
Hier läuft alles zusammen: deine Gewichte aus L39, die Datei aus L43, das Archiv aus L45. Die Website rechnet in JavaScript, dein Skript in Python, beide mit derselben Datei. Stimmen sie Zeichen für Zeichen überein, liest die Website deine Datei richtig und rechnet dasselbe Netz wie dein Python. Und ein gutes System übersteht einen Ausfall.

> [!vorhersage] Vorhersage (1 Min)
> Die Website lädt beide Kopien und vergleicht ihre Logits. Wie groß wird die größte Abweichung? Und welche Kopie nimmt das Finale, wenn die Time Capsule plötzlich weg ist?

## Bild
```bild
 Time Capsule: mini_gpt.npz ──┐
                              ├──▶ gleicher Hash? gleiche Logits? gleicher Text? ──▶ deine KI live
 Mac: mini_gpt.npz ───────────┘
 Time Capsule fällt aus ──▶ ?
```

## Aufgabe
Öffne das Finale unten. Oben steht die Tabelle „Wo liegt deine KI?“.
- **K1:** erste 8 Zeichen des SHA-256 der Archiv-Kopie. **K2:** dasselbe für die Mac-Kopie.
- **K3:** Klick „Beide laden und vergleichen“: größte Abweichung der Logits. **K4:** 1, wenn dort „Texte gleich: ja“ steht.

> [!todo] ▶ Tu das: Vergleich, Teil 1 (2 Min)
> Klick im Finale unten „Beide laden und vergleichen“. Lies K3 und K4 ab und trag sie sofort in den Prüfstand ein. Stimmte deine Vorhersage?

> [!todo] ▶ Tu das: Vergleich, Teil 2 (2 Min)
> Lies K1 und K2 aus der Tabelle ab. Sind sie gleich, sind beide Kopien dieselbe Datei. Schon ein einziges geändertes Bit ergäbe einen ganz anderen Fingerabdruck.

> [!interaktiv] finale
> Auf der Website läuft hier das Finale: http://127.0.0.1:1337/#/l/B10

Jetzt dein Python. In `b10_finale.py` lädst du das Modell direkt von der Archiv-Kopie, also `/Volumes/Data/KI-Modelle/mini_gpt.npz` oder dein Plan-B-Ordner. Schreib den vollen Pfad, nie `~`. Erzeuge gierig (top_k = 1) wie im Duell aus B9, aber mit dem Anfang „Habe nun, ach! “ (Leerzeichen am Ende) und 120 Zeichen.
- **K5:** 1, wenn dein Text genau dem Text der Website entspricht.

> [!todo] ▶ Tu das: Python gegen Website (8 Min)
> Bau das Skript und vergleiche Zeichen für Zeichen mit dem Text im Finale. Dann K5 eintragen.

Der Ernstfall: Wirf die Time Capsule im Finder aus, mit dem Auswerfen-Symbol neben ihrem Namen, oder im Terminal mit `diskutil unmount /Volumes/Data`. Bei Plan B wirfst du den Stick aus. Bei iCloud gibt es nichts auszuwerfen: Benenn den Ordner kurz um, etwa in `KI-Modelle-weg`. Warte etwa 5 Sekunden.
- **K6:** Welche Kopie nimmt das Finale jetzt? Antworte mit „Mac“ oder „Archiv“.

> [!todo] ▶ Tu das: Ausfall (3 Min)
> K6 ablesen. Danach wieder verbinden wie in L45, bei iCloud den alten Namen zurückgeben.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Alles hast du schon: Laden aus L40, gierig heißt top_k = 1 wie in B9. Neu ist nur der Pfad zur Datei.

> [!example]- Stufe 2 · Ansatz
> `daten = np.load("/Volumes/Data/KI-Modelle/mini_gpt.npz", allow_pickle=False)`, dann weiter wie in B9 mit „Habe nun, ach! “ und 120 Zeichen. Bei Plan B setzt du den vollen Pfad aus „… als Pfadname kopieren“ ein.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> daten = lade von der time capsule (allow_pickle=False);  p = alle arrays;  stoi, itos aus vocab
> text = dekodiere(generiere(p, kodiere("Habe nun, ach! ", stoi), 120, 2, 4, 64, 1.0, 1, rng), itos)
> drucke text;  K5 = 1, wenn er gleich dem text im finale ist
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für B10 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Hash der Archiv-Kopie | /^[0-9a-f]{8}$/ | exakt |
| K2 | Hash der Mac-Kopie | = K1 | exakt |
| K3 | größte Abweichung der Logits | ≤ 1e-12 | Grenze |
| K4 | Texte gleich | 1 | exakt |
| K5 | Python gleich Website | 1 | exakt |
| K6 | Kopie nach dem Ausfall | Mac | enthält |

> [!todo] ▶ Prüfen (1 Min)
> Trag alles in den Prüfstand ein. Bosskampf gewonnen: Deine KI ist gespeichert, doppelt gesichert, übersteht einen Ausfall und läuft live. Du hast sie von null gebaut.

> [!bug]- Pannenhilfe
> - **„Noch kein eigenes Mini-GPT gefunden“:** Die Datei muss in `KI von Null/modelle/` liegen und „gpt“ im Namen tragen. Am besten heißt sie `mini_gpt.npz`.
> - **„Die Kopien unterscheiden sich“ oder „✗ kaputt“:** Die Website prüft jede Kopie. Kopiere immer die heile über die kaputte, wie in L45, nie einfach die neueste. Sind beide heil, aber verschieden, nennt das Finale die neuere. Kopier sie wie in L45 über den Hilfsnamen auf die ältere. Altes Modell behalten? Leg es vorher in einen Unterordner, etwa `modelle/alt/`. Unterordner liest die Website nicht.
> - **Auswerfen klappt nicht, „wird verwendet“:** Ein Terminal steht noch im Archiv-Ordner. Schließ dieses Fenster, dann nochmal auswerfen. Für den Kurs öffnest du danach `Terminal hier.command` neu.
> - **Der Knopf „Beide laden und vergleichen“ ist grau:** Eine Kopie fehlt. Er geht nur, wenn beide gefunden sind.
> - **K6 zeigt weiter die Archiv-Kopie:** Die Website fragt das Netzlaufwerk nur etwa alle 5 Sekunden. Warte kurz oder lade die Seite neu.
> - **K5 ist 0:** Prüf den Anfang „Habe nun, ach! “ mit Leerzeichen am Ende und top_k = 1.

> [!nebenquest]- Nebenquest: Zweites Modell
> Trainier wie in L39, aber mit `np.random.default_rng(1)`, und speichere als `mini_gpt_seed1.npz`. Die Website zeigt beide Modelle zur Auswahl. In der Referenz kam Seed 1 auf den Validierungsverlust 1.763, Seed 0 auf 1.784. Allein der Zufall macht diesen Unterschied.

## Hier geht es weiter
Du hast eine KI von null gebaut, vom ersten Neuron bis zum GPT, das deinen Text fortsetzt. Dein Rang heißt ab jetzt „KI von Null“. In [[L46 CNN]] beginnt die Weltkarte: Wie arbeiten die großen Modelle, und was davon kennst du schon?
