---
kurs: KI von Null
id: L45
titel: Time Capsule
modul: 10
modulname: Archiv
art: lektion
aufgabe: bauen
minuten: 25
kurzversion: K3, K1
mathe: nein
weiter: B10
---

# L45 Time Capsule

> [!info] Mission
> Dein Modell bekommt ein Archiv: die Archiv-Kopie auf der Time Capsule, die zweite Kopie auf dem Mac. Die Website findet beide.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur K3 bestimmen und K1 messen: `shasum -a 256 ../modelle/mini_gpt.npz`.

## Wozu?
Die KI rechnet immer auf dem Mac. Die Time Capsule ist nur eine Netzwerk-Festplatte für die `.npz`-Datei: Fällt der Mac aus oder läuft die SSD voll, ist dein Modell nicht weg. Ob eine Kopie stimmt, beweist ein Hash, der Fingerabdruck einer Datei. Ein anderes Bit, und er ist komplett anders.

## Bild
```bild
 MacBook ─ rechnet die KI ─ zweite Kopie: KI von Null/modelle/mini_gpt.npz
    │ WLAN
 AirPort Express ─ nur Verbindung, kein Speicher
    │
 Time Capsule ─ nur Speicher ─ Archiv-Kopie: /Volumes/Data/KI-Modelle/mini_gpt.npz
```

> [!todo] ▶ Tu das: Welcher Fall? (2 Min)
> Im Terminal: `sw_vers -productVersion`. Beginnt die Zahl mit 27 oder höher, gilt Fall B, sonst Fall A. **K3:** "A" oder "B". Trag ihn sofort in den Prüfstand ein.

## Aufgabe
Apple hat AFP, das Protokoll der Time Capsule, in macOS 15.5 für veraltet erklärt und in macOS 27 entfernt. Ab Werk spricht die Time Capsule nur AFP und das alte SMB1.
- **Fall A, bis macOS 26:** AFP klappt. Schritte im Kasten „Fall A“.
- **Fall B, ab macOS 27:** AFP fehlt. Ein Versuch mit ⌘K und `smb://Name.local` kostet eine Minute, ob macOS 27 das alte SMB1 noch kann, ist ungetestet. Rechne gleich mit Plan B: ohne Time Capsule, in 5 Minuten fertig.

> [!example]- Fall A: verbinden (bis macOS 26)
> 1. Finder, Menü „Gehe zu“, „Netzwerk“ (⇧⌘K). Doppelklick auf deine Time Capsule.
> 2. „Verbinden als …“ klicken, dann „Registrierter Benutzer“. Kennwort: das Kennwort der Time Capsule oder ihr eigenes Festplatten-Kennwort, je nachdem, was im AirPort-Dienstprogramm eingestellt ist. Lass das Kennwort im Schlüsselbund sichern, dann verbindet sich der Mac später ohne Nachfrage.
> 3. Volume „Data“ wählen. Im Terminal prüfen: `ls /Volumes`. Steht dort „Data“, ist der Pfad `/Volumes/Data`. „Macintosh HD“ gehört zum Mac selbst.
> 4. Steht dort „Data-1“, hing noch eine alte Verbindung. Nimm genau diesen Namen, also `/Volumes/Data-1`.
>
> Kurzweg: ⌘K und `afp://Name.local`. Den Namen zeigt der Finder unter „Netzwerk“. Faustregel: Leerzeichen werden zu Bindestrichen, Apostrophe fallen weg. Aus „Oskars Time Capsule“ wird `afp://Oskars-Time-Capsule.local`. Klappt das nicht, nimm den Weg über den Finder.

> [!example]- Vor dem Update auf macOS 27
> Öffne das AirPort-Dienstprogramm und schreib dir Name, Kennwörter und WLAN-Namen der Time Capsule auf, auf Papier oder in einen Passwort-Manager, nicht in Obsidian. Apple garantiert nicht, dass das Programm ab macOS 27 noch läuft. Ob es auf neu eingerichteten Macs noch dabei ist, ist nicht geprüft. Du kannst auch vorerst auf macOS 26 bleiben: Dann geht Fall A weiter, bis die Sicherheitsupdates für macOS 26 enden.

> [!warning]- Plan B: ohne Time Capsule
> Die zweite Kopie bleibt auf dem Mac in `modelle/`. Die Archiv-Kopie kommt an einen anderen Ort:
> - **USB-Stick oder SSD (USB-C):** erscheint als `/Volumes/` plus Name, etwa `/Volumes/STICK/KI-Modelle`. Fragt macOS, ob Terminal auf Wechselvolumes zugreifen darf: „Erlauben“. Ein Stick mit NTFS ist am Mac schreibgeschützt (`Read-only file system`). Nimm einen mit APFS oder exFAT. Umformatieren im Festplattendienstprogramm löscht alles auf dem Stick.
> - **iCloud Drive:** Ordner anlegen mit `mkdir -p "$HOME/Library/Mobile Documents/com~apple~CloudDocs/KI-Modelle"`, genau so: Ohne Anführungszeichen zerbricht der Pfad am Leerzeichen, und in Anführungszeichen wirkt `~` nicht, darum `$HOME`. Fragt macOS, ob Terminal auf iCloud Drive zugreifen darf: „Erlauben“. Ist „Mac-Speicher optimieren“ an, kann macOS die Datei auslagern, weil deine SSD fast voll ist. Dann zeigt der Finder eine Wolke neben dem Namen, und ohne Internet nimmt die Website die Mac-Kopie. Liegt dein Schreibtisch selbst in iCloud, nimm lieber einen USB-Stick, sonst liegen beide Kopien in derselben Cloud.
>
> Danach weiter wie unten, nur mit deinem Ordner statt `/Volumes/Data/KI-Modelle`. In Python schreibst du den vollen Pfad, nie `~`, denn `np.load` versteht `~` nicht. Den vollen Pfad holst du im Finder: Ordner auswählen, ⌥ halten, Rechtsklick, „… als Pfadname kopieren“. Oder im Terminal: `cd` und ein Leerzeichen tippen, den Ordner ins Terminal-Fenster ziehen, Enter, dann `pwd`. Danach `cd -`: Jetzt stehst du wieder in `mein-code`.

> [!warning]- Plan C und D
> - **Plan C, riskant und ungetestet:** Das Community-Projekt TimeCapsuleSMB installiert Samba 4 auf der Time Capsule. Dann klappt `smb://` auch ab macOS 27. Laut seiner Anleitung bleiben die Daten auf der Platte erhalten, aber die Apple-Einrichtung mit WLAN-Name und Kennwort kann zurückgesetzt werden. Neu einrichten geht nur mit dem AirPort-Dienstprogramm, und das fehlt auf neu eingerichteten Macs mit macOS 27. Die App der Anleitung braucht macOS 14 oder neuer und die Freigabe „Lokales Netzwerk“. Ein Ethernet-Kabel brauchst du laut Anleitung nur, wenn dein Mac direkt im WLAN der Time Capsule hängt. Deine hängt hinter der AirPort Express. Ältere Modelle (Generation 1 bis 4) brauchen nach jedem Neustart der Time Capsule den Befehl `tcapsule activate`. Nur mit Datensicherung und auf eigene Gefahr.
> - **Plan D:** ein anderes Netzlaufwerk mit SMB2 oder SMB3, etwa ein NAS.

> [!todo] ▶ Tu das: Verbinden (5 Min)
> Fall A: Kasten „Fall A“. Fall B: einmal `smb://` versuchen, sonst Plan B. Plan B ist ab macOS 27 der Normalfall. Prüf im Terminal mit `ls /Volumes`, ob „Data“ oder dein Stick dasteht. Bei iCloud: `ls "$HOME/Library/Mobile Documents/com~apple~CloudDocs"`.

Kopier sicher: erst unter einem Hilfsnamen, dann umbenennen. So sieht die Website nie eine halbe Datei, auch wenn das WLAN abbricht.

Syntax (nicht die Lösung):
```bash
mkdir -p /Volumes/Data/KI-Modelle                                      # Ordner anlegen, kein Fehler, falls es ihn schon gibt
cp a.npz /Volumes/Data/KI-Modelle/a.npz.part                           # erst unter Hilfsnamen kopieren
mv /Volumes/Data/KI-Modelle/a.npz.part /Volumes/Data/KI-Modelle/a.npz  # dann in einem Rutsch umbenennen
```

> [!todo] ▶ Tu das: Archiv anlegen (8 Min)
> Kopier `mini_gpt.npz` aus `modelle/` in den Ordner `KI-Modelle` auf der Time Capsule oder an deinen Plan-B-Ort. Miss mit `shasum -a 256 datei` den Fingerabdruck. **K1:** die ersten 8 Zeichen des Hashes der Mac-Kopie. **K2:** dasselbe für die Archiv-Kopie.

> [!todo] ▶ Tu das: Website verbinden (3 Min)
> Öffne auf der Website die Einstellungen und trag den Ordner ein, etwa `/Volumes/Data/KI-Modelle`. **K4:** 1, wenn unter „Gefundene Modelle“ beide Kopien mit gleichem SHA-256 stehen.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Der Hash hängt nur von den Bytes ab, nicht von Ort, Name oder Datum. Gleiche Bytes, gleicher Hash.

> [!example]- Stufe 2 · Ansatz
> Fall A: Nach dem Verbinden liegt die Platte unter `/Volumes/Data` (siehe `ls /Volumes`). Plan B: Ein USB-Stick erscheint als `/Volumes/` plus sein Name. Dann `mkdir -p`, `cp` auf den Hilfsnamen, `mv` und einmal `shasum` mit beiden Pfaden.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> fall = "B", wenn sw_vers mit 27 oder mehr beginnt, sonst "A"
> ziel = /Volumes/Data/KI-Modelle    (Plan B: /Volumes/STICK/KI-Modelle)
> mkdir -p ziel;  cp ../modelle/mini_gpt.npz ziel/mini_gpt.npz.part;  mv ziel/mini_gpt.npz.part ziel/mini_gpt.npz
> shasum -a 256 ../modelle/mini_gpt.npz ziel/mini_gpt.npz   → K1, K2
> Website: Einstellungen → ziel eintragen → K4
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L45 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Hash der Mac-Kopie, erste 8 Zeichen | = Hash(mac:mini_gpt.npz) | exakt |
| K2 | Hash der Archiv-Kopie, erste 8 Zeichen | = K1 | exakt |
| K3 | dein Fall | "A" oder "B" | exakt |
| K4 | Website zeigt beide Kopien gleich | 1 | exakt |

„= Hash(mac:mini_gpt.npz)“ heißt: Die Website misst den Hash von `modelle/mini_gpt.npz` selbst und vergleicht ihn mit deinem K1.

> [!todo] ▶ Prüfen (1 Min)
> Trag die Werte in den Prüfstand ein. Gleiche Hashes heißen: Bit für Bit dieselbe Datei. Das Finale prüft das bei jedem Start neu.

> [!bug]- Pannenhilfe
> - **⌘K mit `afp://` meldet einen Fehler:** Ab macOS 27 fehlt AFP. Probier `smb://` oder nimm Plan B.
> - **macOS fragt, ob Terminal auf ein Netzwerkvolume oder Wechselvolume zugreifen darf:** Klick „Erlauben“, sonst sieht der Server den Ordner nicht. Ändern kannst du das später unter Systemeinstellungen, Datenschutz & Sicherheit, Dateien und Ordner, Terminal. Danach Terminal mit ⌘Q beenden und `Start.command` neu starten. Kein Schalter zu sehen: [[KI Pannenhilfe]], Abschnitt „Die Time Capsule ist nicht erreichbar“.
> - **`Permission denied` bei `mkdir` oder beim Kopieren:** Erst `ls /Volumes` eingeben. Fehlt „Data“, ist die Time Capsule nicht verbunden: Kasten „Fall A“, Schritt 1. Steht „Data“ da, bist du als Gast verbunden, und Gäste dürfen oft nur lesen. Trennen und neu verbinden mit „Verbinden als …“ und „Registrierter Benutzer“.
> - **Nach dem Ruhezustand ist die Time Capsule weg:** Einmal im Finder auf ihren Namen klicken oder ⌘K wiederholen. Mit gesichertem Kennwort geht das ohne Nachfrage. Die Website nimmt so lange die Mac-Kopie.
> - **Finder hängt beim Verbinden:** Auswerfen-Symbol neben dem Namen der Time Capsule klicken oder im Terminal `diskutil unmount force /Volumes/Data`. Dann neu verbinden.
> - **K2 ist ungleich K1:** Die Kopie ist unvollständig, etwa weil das WLAN abbrach. Kopier nochmal über den Hilfsnamen und miss erneut.
> - **Die Mac-Kopie ist kaputt, die Archiv-Kopie heil:** Das Finale zeigt dann „✗ kaputt“ bei der Mac-Kopie, Python meldet `BadZipFile` wie in L44. Hol die Archiv-Kopie zurück, wieder über den Hilfsnamen: `cp /Volumes/Data/KI-Modelle/mini_gpt.npz ../modelle/mini_gpt.npz.part && mv ../modelle/mini_gpt.npz.part ../modelle/mini_gpt.npz`, bei Plan B mit deinem Pfad. Kopiere nie eine kaputte Datei über eine heile.
> - **Die Einstellungen melden „nicht erreichbar“:** Tippfehler im Pfad, die Time Capsule ist getrennt, oder ein Fenster „Terminal möchte auf … zugreifen“ wartet hinter dem Browser. Dann „Erlauben“ und nochmal „Speichern und prüfen“. Melden sie „Kein Zugriff“, steht dort, welcher Schalter fehlt. Pfad im Finder kopieren: Ordner auswählen, ⌥ halten, Rechtsklick, „… als Pfadname kopieren“.
> - **Kurz „Plan B greift“, obwohl die Time Capsule verbunden ist:** Ihre Platte schläft und läuft erst an. Die Website fragt alle paar Sekunden neu und schaltet von selbst zurück. Melden die Einstellungen „antwortet gerade nicht“, warte 15 Sekunden.
> - **Die Platte heißt nicht „Data“ oder `/Volumes/Data-1`:** Schau mit `ls /Volumes`, wie sie heißt, und nimm genau diesen Namen. Pfade mit Leerzeichen setzt du im Terminal in Anführungszeichen, etwa `"/Volumes/Meine Platte/KI-Modelle"`. In Anführungszeichen wirkt `~` nicht, schreib dort `$HOME`.
> - **Auf dem USB-Stick liegt zusätzlich `._mini_gpt.npz`:** macOS legt solche Begleitdateien auf Sticks an. Die Website überspringt sie, du kannst sie ignorieren.

> [!nebenquest]- Nebenquest: Hash als Wachhund
> Viele Projekte veröffentlichen zu ihren Downloads einen SHA-256-Wert. Miss den Hash einer heruntergeladenen Datei und vergleiche. So erkennst du kaputte oder manipulierte Downloads.

## Hier geht es weiter
Dein Modell ist doppelt gesichert. Im Bosskampf [[B10 Finale]] läuft es live auf der Website, geladen von der Archiv-Kopie.
