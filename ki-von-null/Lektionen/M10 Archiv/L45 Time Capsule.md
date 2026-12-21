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
- **Fall A, bis macOS 26:** Finder, ⌘K, `afp://Name.local`. Den Namen zeigt der Finder unter „Netzwerk“. Melde dich mit dem Kennwort der Time Capsule an und wähle das Volume „Data“. Es erscheint als `/Volumes/Data`.
- **Fall B, ab macOS 27:** AFP fehlt. Probier ⌘K mit `smb://Name.local`. Ob macOS 27 das alte SMB1 noch kann, ist ungetestet. Klappt es nicht, klapp unten Plan B auf.

> [!todo] ▶ Tu das: Verbinden (5 Min)
> Verbinde die Time Capsule nach deinem Fall. Prüf im Terminal mit `ls /Volumes`, ob sie da ist.

> [!warning]- Plan B, C und D, wenn die Time Capsule nicht erreichbar ist
> - **Plan B, sicher:** Die Hauptkopie bleibt auf dem Mac in `modelle/`. Die zweite Kopie kommt auf einen USB-Stick oder in iCloud Drive. Die Website nimmt jeden Ordner, zum Beispiel `/Volumes/STICK/KI-Modelle`.
> - **Plan C, riskant:** Das Community-Projekt TimeCapsuleSMB installiert Samba 4 auf der Time Capsule. Dann klappt `smb://` auch ab macOS 27. Laut seiner Anleitung kann sich das Gerät beim Installieren zurücksetzen. Nur mit Datensicherung und auf eigene Gefahr, ungetestet.
> - **Plan D:** ein anderes Netzlaufwerk mit SMB2 oder SMB3, etwa ein NAS.

Syntax (nicht die Lösung):
```bash
mkdir -p /Volumes/Data/KI-Modelle        # Ordner anlegen, kein Fehler, falls es ihn schon gibt
cp a.npz /Volumes/Data/KI-Modelle/       # Datei hineinkopieren
shasum -a 256 a.npz                      # Fingerabdruck (SHA-256)
```

> [!todo] ▶ Tu das: Archiv anlegen (8 Min)
> Kopier `mini_gpt.npz` aus `modelle/` in den Ordner `KI-Modelle` auf der Time Capsule oder an deinen Plan-B-Ort. **K1:** die ersten 8 Zeichen des Hashes der Mac-Kopie. **K2:** dasselbe für die zweite Kopie.

> [!todo] ▶ Tu das: Website verbinden (3 Min)
> Öffne auf der Website die Einstellungen und trag den Ordner ein, etwa `/Volumes/Data/KI-Modelle`. **K4:** 1, wenn unter „Gefundene Modelle“ beide Kopien mit gleichem SHA-256 stehen.

## Hinweise
> [!tip]- Stufe 1 · Tipp
> Der Hash hängt nur von den Bytes ab, nicht von Ort, Name oder Datum. Gleiche Bytes, gleicher Hash.

> [!example]- Stufe 2 · Ansatz
> Fall A: Nach ⌘K liegt die Platte unter `/Volumes/Data`. Plan B: Ein USB-Stick erscheint als `/Volumes/` plus sein Name. Dann `mkdir -p`, `cp` und einmal `shasum` mit beiden Pfaden.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> fall = "B", wenn sw_vers mit 27 oder mehr beginnt, sonst "A"
> ziel = /Volumes/Data/KI-Modelle    (Plan B: /Volumes/STICK/KI-Modelle)
> mkdir -p ziel;  cp ../modelle/mini_gpt.npz ziel/
> shasum -a 256 ../modelle/mini_gpt.npz ziel/mini_gpt.npz   → K1, K2
> Website: Einstellungen → ziel eintragen → K4
> ```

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
> - **macOS fragt, ob Terminal auf ein Netzwerkvolume zugreifen darf:** Klick „Erlauben“, sonst sieht der Server die Time Capsule nicht. Ändern kannst du das später unter Systemeinstellungen, Datenschutz & Sicherheit, Dateien und Ordner.
> - **K2 ist ungleich K1:** Die Kopie ist unvollständig, etwa weil das WLAN abbrach. Kopier nochmal und miss erneut.
> - **„Gespeichert, aber der Ordner ist gerade nicht erreichbar“:** Tippfehler im Pfad oder die Time Capsule ist getrennt. Pfad im Finder kopieren: Ordner auswählen, ⌥ halten, Rechtsklick, „… als Pfadname kopieren“.
> - **Die Platte heißt nicht „Data“:** Nimm den Namen aus dem Finder. Pfade mit Leerzeichen setzt du im Terminal in Anführungszeichen.

> [!nebenquest]- Nebenquest: Hash als Wachhund
> Viele Projekte veröffentlichen zu ihren Downloads einen SHA-256-Wert. Miss den Hash einer heruntergeladenen Datei und vergleiche. So erkennst du kaputte oder manipulierte Downloads.

## Hier geht es weiter
Dein Modell ist doppelt gesichert. Im Bosskampf [[B10 Finale]] läuft es live auf der Website, geladen von der Time Capsule.
