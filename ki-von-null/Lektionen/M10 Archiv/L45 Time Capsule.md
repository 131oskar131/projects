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
> Dein Modell bekommt ein Archiv: Hauptkopie auf der Time Capsule, zweite Kopie auf dem Mac. Die Website findet beide.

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
 Time Capsule ─ nur Speicher ─ Hauptkopie: /Volumes/Data/KI-Modelle/mini_gpt.npz
```

> [!todo] ▶ Tu das: Welcher Fall? (2 Min)
> Im Terminal: `sw_vers -productVersion`. Beginnt die Zahl mit 27 oder höher, gilt Fall B, sonst Fall A. **K3:** "A" oder "B".

## Aufgabe
Apple hat AFP, das Protokoll der Time Capsule, in macOS 15.5 für veraltet erklärt und in macOS 27 entfernt. Ab Werk spricht die Time Capsule nur AFP und das alte SMB1.
- **Fall A, bis macOS 26:** AFP klappt. Schritte im Kasten „Fall A“.
- **Fall B, ab macOS 27:** AFP fehlt. Ein Versuch mit ⌘K und `smb://Name.local` kostet eine Minute, ob macOS 27 das alte SMB1 noch kann, ist ungetestet. Rechne gleich mit Plan B: ohne Time Capsule, in 5 Minuten fertig.

> [!example]- Fall A: verbinden (bis macOS 26)
> 1. Finder, Menü „Gehe zu“, „Netzwerk“ (⇧⌘K). Doppelklick auf deine Time Capsule.
> 2. „Verbinden als …“ klicken, dann „Registrierter Benutzer“. Kennwort: das Kennwort der Time Capsule oder ihr eigenes Festplatten-Kennwort, je nachdem, was im AirPort-Dienstprogramm eingestellt ist. Lass das Kennwort im Schlüsselbund sichern, dann verbindet sich der Mac später ohne Nachfrage.
> 3. Volume „Data“ wählen. Im Terminal prüfen: `mount | grep -i data`. Der Pfad steht hinter „on“, meist `/Volumes/Data`.
> 4. Steht dort `/Volumes/Data-1`, hing noch eine alte Verbindung. Nimm genau den angezeigten Pfad.
>
> Kurzweg: ⌘K und `afp://Name.local`. Den Namen zeigt der Finder unter „Netzwerk“.

> [!example]- Vor dem Update auf macOS 27
> Öffne das AirPort-Dienstprogramm und schreib dir Name, Kennwörter und WLAN-Namen der Time Capsule auf, auf Papier oder in einen Passwort-Manager, nicht in Obsidian. Apple garantiert nicht, dass das Programm ab macOS 27 noch läuft, auf neu eingerichteten Macs fehlt es. Du kannst auch vorerst auf macOS 26 bleiben: Dann geht Fall A weiter, bis die Sicherheitsupdates für macOS 26 enden.

> [!warning]- Plan B: ohne Time Capsule
> Die Mac-Kopie bleibt in `modelle/`. Die zweite Kopie kommt an einen anderen Ort:
> - **USB-Stick oder SSD (USB-C):** erscheint als `/Volumes/` plus Name, etwa `/Volumes/STICK/KI-Modelle`. Fragt macOS, ob Terminal auf Wechselvolumes zugreifen darf: „Erlauben“.
> - **iCloud Drive:** Ordner `~/Library/Mobile Documents/com~apple~CloudDocs/KI-Modelle`. Ist in den iCloud-Einstellungen „Mac-Speicher optimieren“ an, kann macOS die Datei auslagern, weil deine SSD fast voll ist. Dann zeigt der Finder eine Wolke neben dem Namen. Die Datei kommt erst aus dem Netz zurück, ohne Internet nimmt die Website die Mac-Kopie.
>
> Danach weiter wie unten, nur mit deinem Ordner statt `/Volumes/Data/KI-Modelle`.

> [!warning]- Plan C und D
> - **Plan C, riskant und ungetestet:** Das Community-Projekt TimeCapsuleSMB installiert Samba 4 auf der Time Capsule. Dann klappt `smb://` auch ab macOS 27. Laut seiner Anleitung bleiben die Daten auf der Platte erhalten, aber die Apple-Einrichtung mit WLAN-Name und Kennwort kann zurückgesetzt werden. Installiert wird per Ethernet-Kabel. Ältere Modelle (Generation 1 bis 4) brauchen nach jedem Neustart der Time Capsule den Befehl `tcapsule activate`. Nur mit Datensicherung und auf eigene Gefahr.
> - **Plan D:** ein anderes Netzlaufwerk mit SMB2 oder SMB3, etwa ein NAS.

> [!todo] ▶ Tu das: Verbinden (5 Min)
> Fall A: Kasten „Fall A“. Fall B: einmal `smb://` versuchen, sonst Plan B. Plan B ist ab macOS 27 der Normalfall. Prüf im Terminal mit `mount | grep -i data` (Plan B: `ls /Volumes` oder der iCloud-Pfad), ob dein Ordner erreichbar ist.

Kopier sicher: erst unter einem Hilfsnamen, dann umbenennen. So sieht die Website nie eine halbe Datei, auch wenn das WLAN abbricht.

Syntax (nicht die Lösung):
```bash
mkdir -p /Volumes/Data/KI-Modelle                                      # Ordner anlegen, kein Fehler, falls es ihn schon gibt
cp a.npz /Volumes/Data/KI-Modelle/a.npz.part                           # erst unter Hilfsnamen kopieren
mv /Volumes/Data/KI-Modelle/a.npz.part /Volumes/Data/KI-Modelle/a.npz  # dann in einem Rutsch umbenennen
```

> [!todo] ▶ Tu das: Archiv anlegen (8 Min)
> Kopier `mini_gpt.npz` aus `modelle/` in den Ordner `KI-Modelle` auf der Time Capsule oder an deinen Plan-B-Ort. Miss mit `shasum -a 256 datei` den Fingerabdruck. **K1:** die ersten 8 Zeichen des Hashes der Mac-Kopie. **K2:** dasselbe für die zweite Kopie.

> [!todo] ▶ Tu das: Website verbinden (3 Min)
> Öffne auf der Website die Einstellungen und trag den Ordner ein, etwa `/Volumes/Data/KI-Modelle`. **K4:** 1, wenn unter „Gefundene Modelle“ beide Kopien mit gleichem SHA-256 stehen.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Der Hash hängt nur von den Bytes ab, nicht von Ort, Name oder Datum. Gleiche Bytes, gleicher Hash.

> [!example]- Stufe 2 · Ansatz
> Fall A: Nach dem Verbinden liegt die Platte unter `/Volumes/Data` (siehe `mount`). Plan B: Ein USB-Stick erscheint als `/Volumes/` plus sein Name. Dann `mkdir -p`, `cp` auf den Hilfsnamen, `mv` und einmal `shasum` mit beiden Pfaden.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> fall = "B", wenn sw_vers mit 27 oder mehr beginnt, sonst "A"
> ziel = /Volumes/Data/KI-Modelle    (Plan B: /Volumes/STICK/KI-Modelle)
> mkdir -p ziel;  cp ../modelle/mini_gpt.npz ziel/
> shasum -a 256 ../modelle/mini_gpt.npz ziel/mini_gpt.npz   → K1, K2
> Website: Einstellungen → ziel eintragen → K4
> ```

> [!notausgang]- Notausgang
> 15 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Frag Claude: „Gib mir die Referenz für L45 aus KI von Null.“ Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Hash der Mac-Kopie, erste 8 Zeichen | /^[0-9a-f]{8}$/ | exakt |
| K2 | Hash der zweiten Kopie, erste 8 Zeichen | = K1 | exakt |
| K3 | dein Fall | "A" oder "B" | exakt |
| K4 | Website zeigt beide Kopien gleich | 1 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Trag die Werte in den Prüfstand ein. Gleiche Hashes heißen: Bit für Bit dieselbe Datei. Das Finale prüft das bei jedem Start neu.

> [!bug]- Pannenhilfe
> - **⌘K mit `afp://` meldet einen Fehler:** Ab macOS 27 fehlt AFP. Probier `smb://` oder nimm Plan B.
> - **macOS fragt, ob Terminal auf ein Netzwerkvolume oder Wechselvolume zugreifen darf:** Klick „Erlauben“, sonst sieht der Server den Ordner nicht. Ändern kannst du das später unter Systemeinstellungen, Datenschutz & Sicherheit, Dateien und Ordner, Terminal.
> - **`Permission denied` beim Kopieren:** Du bist als Gast verbunden, Gäste dürfen oft nur lesen. Trennen und neu verbinden mit „Verbinden als …“ und „Registrierter Benutzer“.
> - **Nach dem Ruhezustand ist die Time Capsule weg:** Einmal im Finder auf ihren Namen klicken oder ⌘K wiederholen. Mit gesichertem Kennwort geht das ohne Nachfrage. Die Website nimmt so lange die Mac-Kopie.
> - **Finder hängt beim Verbinden:** Auswerfen-Symbol neben dem Namen der Time Capsule klicken oder im Terminal `diskutil unmount force /Volumes/Data`. Dann neu verbinden.
> - **K2 ist ungleich K1:** Die Kopie ist unvollständig, etwa weil das WLAN abbrach. Kopier nochmal über den Hilfsnamen und miss erneut.
> - **„Gespeichert, aber der Ordner ist gerade nicht erreichbar“:** Tippfehler im Pfad oder die Time Capsule ist getrennt. Pfad im Finder kopieren: Ordner auswählen, ⌥ halten, Rechtsklick, „… als Pfadname kopieren“.
> - **Die Platte heißt nicht „Data“ oder `/Volumes/Data-1`:** Nimm genau den Pfad aus `mount | grep -i data`. Pfade mit Leerzeichen setzt du im Terminal in Anführungszeichen.
> - **Auf dem USB-Stick liegt zusätzlich `._mini_gpt.npz`:** macOS legt solche Begleitdateien auf Sticks an. Die Website überspringt sie, du kannst sie ignorieren.

> [!nebenquest]- Nebenquest: Hash als Wachhund
> Viele Projekte veröffentlichen zu ihren Downloads einen SHA-256-Wert. Miss den Hash einer heruntergeladenen Datei und vergleiche. So erkennst du kaputte oder manipulierte Downloads.

## Hier geht es weiter
Dein Modell ist doppelt gesichert. Im Bosskampf [[B10 Finale]] läuft es live auf der Website, geladen von der Time Capsule.
