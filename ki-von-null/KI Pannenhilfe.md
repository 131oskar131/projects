---
kurs: KI von Null
art: seite
titel: KI Pannenhilfe
---
# KI Pannenhilfe

Etwas klemmt? Such hier die Überschrift, die passt, und geh die Schritte der Reihe nach durch. Jede Lektion hat zusätzlich unten ihre eigene Pannenhilfe für typische Fehler genau dieser Aufgabe.

> [!tip] Erst atmen, dann lesen
> Lies bei einer Fehlermeldung die **letzte** Zeile zuerst. Dort steht der Typ des Fehlers, etwa `ValueError`, und meist auch der Grund.

## Port 1337 belegt
Das Terminal meldet `FEHLER: Port 1337 ist von einem anderen Programm belegt.`

Meldet es stattdessen `FEHLER: Ein Kurs-Server aus einem anderen Ordner läuft schon:`, läuft noch ein Kurs-Server aus einer alten Kopie des Kursordners. Der Pfad dahinter sagt, aus welcher. Schließ sein Terminal-Fenster und doppelklicke `Start.command` neu.
1. Öffne im Browser `http://127.0.0.1:1337`. Siehst du die Level-Karte, läuft der Kurs-Server schon in einem anderen Fenster. Dann ist alles in Ordnung.
2. Sonst tippe im Terminal `lsof -nP -iTCP:1337 -sTCP:LISTEN` und Enter. In der Spalte COMMAND steht das Programm, in der Spalte PID seine Nummer.
3. Ist es ein altes Terminal-Fenster des Kurses: Schließ es. Ist es ein anderes Programm: Beende es normal, zum Beispiel über sein Menü.
4. Nur wenn du sicher weißt, was es ist: `kill` und die PID, etwa `kill 12345`.
5. Doppelklick auf `Website/Start.command`.

Der Port bleibt immer 1337, denn der Prüfstand und alle Links der Notizen zeigen dorthin.

## python3 fehlt
`Start.command` meldet „python3 läuft auf diesem Mac noch nicht.“, oder macOS zeigt das Fenster „Befehlszeilen-Entwicklerwerkzeuge erforderlich“.
1. Entweder im Fenster auf „Installieren“ klicken. Das sind Apples Entwicklerwerkzeuge, ein großer Download.
2. Oder bei knapper SSD den Installer von python.org nehmen.
3. Danach das Terminal schließen und neu öffnen, dann `python3 --version` testen.
   Achtung: Auch ohne Python zeigt `which python3` oft `/usr/bin/python3`. Das ist dann nur ein Platzhalter von Apple, der das Installationsfenster öffnet. Ob Python wirklich da ist, zeigt erst `python3 --version`.
4. Weiter in [[L00 Systemstart]] mit Schritt 1 (Version ablesen), dann Schritt 2 (Website starten) und der Reihe nach weiter.

## Die Website lädt nicht
- Läuft der Server? Das Terminal-Fenster von `Start.command` muss offen bleiben, solange du lernst. Schließt du es, ist die Website weg.
- Die Adresse ist genau `http://127.0.0.1:1337`. Der Server ist nur auf deinem Mac erreichbar, nicht von anderen Geräten.
- „Start.command kann nicht geöffnet werden“ oder „Apple konnte nicht überprüfen …“:
  1. Im Fenster „Fertig“ klicken, nicht „In den Papierkorb legen“.
  2. Systemeinstellungen → Datenschutz & Sicherheit, ganz nach unten scrollen.
  3. Bei „Start.command“ auf „Dennoch öffnen“ klicken und mit deinem Mac-Passwort bestätigen.
  4. Nochmal doppelklicken und im neuen Fenster „Dennoch öffnen“ klicken. Das brauchst du einmal pro `.command`-Datei.
  5. Einmal für alle Dateien, wie in [[L00 Systemstart]], Schritt 2: im Terminal `xattr -dr com.apple.quarantine ` mit Leerzeichen am Ende tippen, den Ordner „KI von Null“ ins Fenster ziehen, Enter. Kommt keine Meldung, hat es geklappt. „No such xattr“ heißt: Die Datei war gar nicht gesperrt.
- „Terminal möchte auf Dateien in deinem Ordner Schreibtisch zugreifen“: „Erlauben“ klicken. Hast du abgelehnt, meldet Python `Operation not permitted`. Dann: Systemeinstellungen → Datenschutz & Sicherheit → Dateien und Ordner → Terminal → „Schreibtischordner“ einschalten.
- „Permission denied“: Im Terminal `chmod +x ` tippen, mit Leerzeichen am Ende, die Datei ins Fenster ziehen, Enter.
- macOS blockiert das Einfügen ins Terminal und warnt vor möglicher Schadsoftware: Neuere macOS-Versionen tun das bei Befehlen aus dem Browser. „Nicht einfügen“ klicken und den Befehl abtippen. Nicht am Mac getestet, der Wortlaut kann abweichen.
- Liegt dein Schreibtisch in iCloud, liegt dort auch der Kurs. Bei fast voller SSD lagert macOS Dateien aus. Rechtsklick auf `KI von Null` → „Geladene Objekte behalten“ (ab macOS 15, Wortlaut nicht am Mac geprüft).

## Die Website zeigt einen alten Stand
Die Website lädt Notizen live neu, sobald du sie in Obsidian speicherst. Klappt das einmal nicht, lade die Seite mit ⌘R neu. Hilft das nicht, starte den Server neu: Terminal-Fenster schließen, `Start.command` doppelklicken. Dein Fortschritt bleibt erhalten.

## Der Prüfstand bleibt rot
- Kopiere die Zeilen genau so, wie dein Programm sie druckt: `K1 55`, eine Kontrolle pro Zeile. Die Zeile muss mit K und der Nummer beginnen. `K1: 55` und `K1 = 55` gehen auch, alles hinter `#` gilt als Kommentar.
- Lies den Hinweis neben dem roten Feld. Er sagt, ob eine Zahl, ein Text oder ein Bereich erwartet wird.
- Liegt dein Wert knapp daneben, prüfe Rundung und Datentyp: `float32` rechnet ungenauer als `float64`.
- Stimmt ein ganzes Paket nicht, prüfe den Zufall: Gleicher Seed, aber andere Reihenfolge der Zufallszüge gibt andere Zahlen. Die Lektion nennt die Reihenfolge immer genau.
- Steht als Sollwert ein Bereich wie `0.40 … 0.58`, hängt der Wert vom trainierten Modell ab. Dann zählt nur, dass du im Bereich landest.

## ModuleNotFoundError
- `No module named 'numpy'`: Dein Terminal nutzt nicht die Kurs-Umgebung. Öffne es mit `Website/Terminal hier.command` oder tippe `source ~/.ki-venv/bin/activate`. Vorn in der Zeile steht dann `(.ki-venv)`.
- `No module named 'ki'`: `ki.py` muss im selben Ordner liegen wie dein Skript, also in `mein-code`. Prüf mit `pwd` und `ls`.

## SyntaxError mit Anführungszeichen
`SyntaxError: invalid character '“'` heißt: Dein Editor hat schöne Anführungszeichen gesetzt. Im Code gilt nur `"` oder `'`. In TextEdit: Einstellungen → „Intelligente Anführungszeichen“ aus, und Format → „In reinen Text umwandeln“.

## TabError oder IndentationError
Python liest die Einrückung als Teil des Codes. Die Meldung nennt die Zeile, unter `line …` steht sie selbst.
- `TabError: inconsistent use of tabs and spaces in indentation`: Im selben Block stehen Tabs und Leerzeichen gemischt.
- `IndentationError: expected an indented block after 'for' statement on line 1`: Nach einer Zeile mit `:` (`for`, `if`, `def`) fehlt die Einrückung. Ältere Python-Versionen sagen nur `expected an indented block`.
- `IndentationError: unexpected indent`: Eine Zeile ist eingerückt, obwohl davor kein `:` steht.
- `IndentationError: unindent does not match any outer indentation level`: Die Zeile ist weniger eingerückt als ihr Block, aber auf keiner Stufe davor.

So reparierst du es:
1. Geh in die genannte Zeile. Lösch alles vor dem ersten Zeichen.
2. Rück mit Leerzeichen neu ein: 4 pro Stufe, nie mit der Tab-Taste.
3. Mach dasselbe mit den Nachbarzeilen im selben Block.

Tabs sind in TextEdit unsichtbar. `grep -n $'\t' l01_werkbank.py` zeigt alle Zeilen mit Tab, mit deinem Dateinamen statt `l01_werkbank.py`. In IDLE geht es auf einmal: ⌘A, dann Menü Format → Untabify Region.

Kommt der Fehler immer wieder, nimm den Editor IDLE aus der Nebenquest in [[L00 Systemstart]]. Er setzt die Leerzeichen selbst.

## Formen passen nicht
`ValueError: matmul: Input operand 1 has a mismatch …` oder `operands could not be broadcast together with shapes …`:
1. Druck vor der Zeile die Formen: `print(a.shape, b.shape)`.
2. Bei `a @ b` muss die letzte Achse von a so lang sein wie die erste von b.
3. Vergleich mit den Formen in der Lektion oder im [[KI Bauplan]].

## nan oder inf
- In `softmax`: Zieh vor `exp` das Maximum ab, wie in [[L17 Softmax]].
- Im Log-Verlust: `log(0)` ist minus unendlich. Begrenze p wie in [[L14 Verlust messen]].
- Im Training: Die Lernrate ist zu groß, der Verlust springt immer höher. Teil sie durch 10.

## Mein Skript ist sehr langsam
- Schleifen über einzelne Pixel oder Zeichen sind langsam. Rechne mit ganzen Arrays, wie in [[L03 Rechnen ohne Schleifen]].
- Training dauert: Das GPT-Training aus [[L39 Training]] lief in mehreren Testläufen etwa 2 bis 3 Minuten, auf einem Cloud-Rechner. Dein Mac kann schneller oder langsamer sein. Über 5 Minuten: abbrechen und 1000 Schritte nehmen, wie in der Pannenhilfe von L39.
- Der Mac wird zäh: Ein riesiges Zwischenergebnis frisst den Speicher, etwa `X / 255` für alle Bilder auf einmal. Rechne in Paketen.
- Viel langsamer als im Kurs angegeben? Starte mit einem Rechenkern: `OPENBLAS_NUM_THREADS=1 python3 datei.py`, mit deinem Dateinamen. Im Test unter Linux sank die Zeit für B6 damit von 210 auf 5 Sekunden. Nicht am Mac getestet: Nutzt dein NumPy Apples Accelerate statt OpenBLAS, ändert der Zusatz nichts.
- Abbrechen kannst du jederzeit mit Ctrl+C im Terminal.

## Mein Fortschritt ist weg
Der Fortschritt liegt doppelt: im Browser und in `Website/fortschritt.json`. Beim Start gewinnt der neuere Stand.
- Anderer Browser oder privates Fenster: Der Stand kommt trotzdem aus `fortschritt.json`, solange der Server läuft.
- Zum Sichern: Seite Fortschritt → „Fortschritt als Datei sichern“. Zurückholen mit „Fortschritt aus Datei laden“.

## Mein Modell erscheint nicht auf der Website
- Die Datei muss in `KI von Null/modelle/` liegen oder im Ordner aus den Einstellungen.
- Ein GPT braucht „gpt“ im Dateinamen, ein Ziffern-Modell „ziffer“, „mlp“ oder „mnist“.
- Die Namen der Arrays müssen genau stimmen. Die Liste steht im [[KI Bauplan]].
- Ein GPT braucht die vier Bauplan-Arrays `vocab`, `n_layer`, `n_head` und `block_size`. Speichere wie in [[L39 Training]].

## Die Time Capsule ist nicht erreichbar
Die Website nimmt in der Zwischenzeit automatisch die Kopie auf dem Mac. Du verlierst also nichts.
1. Ist sie verbunden? Im Terminal `ls /Volumes`. Steht dort „Data“ oder „Data-1“, ist sie verbunden. Nimm genau diesen Namen, also `/Volumes/Data` oder `/Volumes/Data-1`. „Macintosh HD“ ist dein Mac selbst.
2. Nicht verbunden: bis macOS 26 Finder → „Gehe zu“ → „Netzwerk“ (⇧⌘K), Time Capsule doppelklicken, „Verbinden als …“, „Registrierter Benutzer“. Ab macOS 27 gibt es kein AFP mehr, dann `smb://Name.local` probieren oder Plan B. Alles in [[L45 Time Capsule]].
3. Nach dem Ruhezustand weg: einmal im Finder auf ihren Namen klicken. Hast du das Kennwort im Schlüsselbund gesichert, verbindet sie sich ohne Nachfrage.
4. `Permission denied` bei `mkdir` oder beim Kopieren: Erst `ls /Volumes`. Fehlt „Data“, ist sie nicht verbunden, dann Schritt 2. Steht „Data“ da, bist du als Gast verbunden. Trennen und als registrierter Benutzer neu verbinden.
5. Kurz „Plan B greift“, obwohl sie verbunden ist: Ihre Platte schläft und läuft erst an. Warte 15 Sekunden. Die Website fragt alle paar Sekunden neu und schaltet von selbst zurück.
6. Der Finder hängt: Auswerfen-Symbol neben ihrem Namen oder `diskutil unmount force /Volumes/Data`, dann neu verbinden.
7. Fragt macOS, ob das Terminal auf ein Netzwerkvolume, ein Wechselvolume oder iCloud Drive zugreifen darf: „Erlauben“. Das Fenster kann hinter dem Browser warten. Ändern geht unter Systemeinstellungen → Datenschutz & Sicherheit → Dateien und Ordner → Terminal. Danach Terminal mit ⌘Q beenden und `Start.command` neu starten. Melden die Einstellungen der Website „Kein Zugriff“, fehlt genau so eine Freigabe.
8. Kein Schalter für Terminal zu sehen, obwohl du einmal „Ablehnen“ geklickt hast: `tccutil reset All com.apple.Terminal` setzt alle Freigaben des Terminals zurück. Danach fragt macOS bei jedem Ordner neu, und du klickst „Erlauben“. Das stammt aus dem Apple-Entwicklerforum und ist nicht auf einem echten Mac getestet.
9. Stimmt der Pfad in den Einstellungen der Website? Ordner im Finder auswählen, ⌥ halten, Rechtsklick, „… als Pfadname kopieren“. Oder im Terminal `cd` und ein Leerzeichen tippen, den Ordner ins Fenster ziehen, Enter, dann `pwd`, danach `cd -`. Anführungszeichen um den Pfad stören nicht, die Website entfernt sie.
10. Plan B mit iCloud Drive: Zeigt der Finder eine Wolke neben `mini_gpt.npz`, hat macOS die Datei ausgelagert, weil die SSD voll ist. Sie kommt beim nächsten Zugriff aus dem Netz zurück, ohne Internet nimmt die Website die Mac-Kopie.
11. Pfad mit Leerzeichen: Im Terminal in Anführungszeichen setzen. In Anführungszeichen wirkt `~` nicht, schreib dort `$HOME`, etwa `"$HOME/Library/Mobile Documents/com~apple~CloudDocs/KI-Modelle"`. In Python schreibst du den vollen Pfad, denn `np.load` versteht `~` nicht.
12. Liegt in `mein-code` plötzlich ein Ordner namens `~`? Er entsteht, wenn `~` in Anführungszeichen stand. **Lösch ihn nie mit `rm -rf ~`: Das löscht deinen ganzen Benutzerordner.** Zieh ihn im Finder in den Papierkorb.
13. USB-Stick meldet `Read-only file system`: Er ist mit NTFS formatiert, das kann der Mac nur lesen. Nimm einen Stick mit APFS oder exFAT. Umformatieren im Festplattendienstprogramm löscht alles auf dem Stick.
14. Unterwegs meldet macOS „Server-Verbindung unterbrochen“: „Trennen“ klicken. Die Website nimmt die Mac-Kopie. Zu Hause verbindest du neu wie in Schritt 2. Nicht am Mac getestet.
15. Das Finale zeigt „✗ kaputt“ bei einer Kopie: Kopiere die heile über die kaputte, nie andersherum. Wie, steht in [[L45 Time Capsule]], Pannenhilfe.

## Der Gradientencheck schlägt fehl
- Rechne beim Check mit `float64`, nicht mit `float32`.
- Nimm h = 1e-5 wie in [[L08 Gradient]].
- Prüfe Schicht für Schicht: erst `linear_rueck` allein wie in [[L19 Lineare Schicht]], dann das ganze Netz wie in [[L21 Gradientencheck]].

## Ich komme bei einer Aufgabe nicht weiter
1. Klapp die Hinweise auf, eine Stufe nach der anderen. Stufe 3 ist Pseudocode.
2. Mach die ⚡ 5-Minuten-Version. Sie zählt auch als Fortschritt.
3. Pause, Wasser, kurz bewegen. Danach liest sich die Aufgabe oft anders.
4. Immer noch fest? Der Notausgang unten in jeder Lektion: Frag Claude nach der Referenz für genau diese Lektion, tipp sie ab und markier die Lektion auf der Website als „Geliehen“. Später baust du sie noch einmal selbst.
