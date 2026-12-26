---
kurs: KI von Null
id: L44
titel: Laden
modul: 10
modulname: Archiv
art: lektion
aufgabe: kaputt machen
minuten: 20
kurzversion: K5, K1
mathe: nein
weiter: L45
---

# L44 Laden

> [!info] Mission
> Du holst dein Modell aus einer Kopie zurück und beweist: Es rechnet exakt gleich. Dann machst du Dateien absichtlich kaputt und siehst, wie `np.load` dich schützt.

> [!kurz]- ⚡ 5-Minuten-Version
> 1. In `l44_laden.py`: Modell laden wie in [[L40 Temperatur]], alle Arrays als `../modelle/kopie_gpt.npz` speichern, Syntax unter „Aufgabe“.
> 2. Kopie laden. **K5:** Zähl die `.size` aller ihrer Arrays zusammen, in einer Schleife über `.files`.
> 3. **K1:** größte Abweichung der Logits von Original und Kopie nach „Habe nun, ach! “ mit Leerzeichen am Ende.
>
> Texte und Kaputtmachen kommen beim nächsten Mal.

## Wozu?
Ein Modell, das nach dem Laden auch nur minimal anders rechnet, ist nicht mehr dasselbe. Und Laden ist ein Einfallstor: Ein Pickle kann beim Laden beliebigen Code ausführen. Seit numpy 1.16.3 ist darum `allow_pickle=False` die Voreinstellung, nach der Sicherheitsmeldung CVE-2019-6446. Eine Modelldatei aus dem Internet behandelst du wie ein fremdes Programm.

> [!vorhersage] Vorhersage (1 Min)
> Du speicherst dein Modell, lädst es wieder und vergleichst die Logits. Wie groß ist die größte Abweichung: etwa 1e-3, etwa 1e-16 oder genau 0?

## Bild
```bild
 mini_gpt.npz  ──np.load──▶ p  ──┐
                                 ├──▶ gleiche Logits? gleicher Text mit Seed 42?
 kopie_gpt.npz ──np.load──▶ p2 ──┘
```

## Aufgabe
In `l44_laden.py`: Lade dein Modell wie in [[L40 Temperatur]]. Speichere alle Arrays als `../modelle/kopie_gpt.npz` und lade die Kopie.
- **K1:** größte Abweichung der Logits von Original und Kopie nach „Habe nun, ach! “ mit Leerzeichen am Ende.
- **K5:** alle Zahlen der Kopie: die `.size` aller Arrays zusammengezählt, die vier Bauplan-Arrays mitgezählt.

Syntax (nicht die Lösung):
```python
np.savez("b.npz", **{k: d[k] for k in d.files})    # alle Arrays einer Datei neu speichern
np.max(np.abs(a - b))                               # größte Abweichung
np.zeros((2, 3)).size                               # 6 Zahlen
```

> [!todo] ▶ Tu das: Zwillinge, Teil 1 (2 Min)
> Speichern, laden, K5 zählen und K1 messen. Prüf beide sofort im Prüfstand. Stimmt deine Vorhersage?

- **K2:** 1, wenn beide mit `generiere` nach „Habe nun, ach! “, Temperatur 0.8, top_k = 10 und je einem frischen `np.random.default_rng(42)` dieselben 120 Zeichen schreiben, sonst 0.

> [!todo] ▶ Tu das: Zwillinge, Teil 2 (4 Min)
> Lass beide schreiben und miss K2.

Jetzt kaputt machen. `np.save("../modelle/objekt.npy", np.array([{"a": 1}], dtype=object))` speichert ein Objekt-Array als Pickle.
- **K3:** Lade es mit `allow_pickle=False`. Wie heißt der Fehler?
- **K4:** Schreib die ersten 400000 Byte deines Modells in `../modelle/kaputt.npz`, wie bei einer abgebrochenen Kopie aufs Netzlaufwerk. Lade sie. Wie heißt der Fehler?

Syntax (nicht die Lösung):
```python
open("b.bin", "wb").write(open("a.bin", "rb").read()[:10])        # die ersten 10 Byte kopieren
try: np.load("x.npy", allow_pickle=False)
except Exception as e: print(type(e).__name__)                   # Name des Fehlers
```

> [!todo] ▶ Tu das: Kaputt machen (6 Min)
> Löse K3 und K4 aus. Danach die Testdateien `objekt.npy`, `kaputt.npz` und `kopie_gpt.npz` im Finder in den Papierkorb ziehen.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Gleiche Gewichte plus gleicher Startwert des Zufalls ergeben denselben Text. Jeder Text braucht deshalb seinen eigenen frischen Zufallsgenerator.

> [!example]- Stufe 2 · Ansatz
> K1: `gpt_logits_letzte` für beide Modelle, dann die größte Abweichung. K3 und K4: jeden Ladeversuch in sein eigenes `try` packen und den Namen des Fehlers drucken.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> p = laden(original);  speichere alle arrays als kopie;  p2 = laden(kopie)
> K1 = max |logits(p) − logits(p2)|;  K2 = (text(p, rng 42) == text(p2, neuer rng 42))
> objekt.npy speichern;  versuche laden ohne pickle → K3 = fehlername
> erste 400000 byte → kaputt.npz;  versuche laden → K4 = fehlername
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L44 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | größte Abweichung der Logits | ≤ 1e-12 | Grenze |
| K2 | gleicher Text | 1 | exakt |
| K3 | Fehler beim Pickle | ValueError | enthält |
| K4 | Fehler bei der halben Datei | BadZipFile | enthält |
| K5 | Zahlen in der Kopie | 113171 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. K1 ist genau 0: Speichern und Laden verlieren kein einziges Bit. Bei K3 hat `np.load` den Pickle gar nicht erst ausgeführt.

> [!bug]- Pannenhilfe
> - **K5 ist 113096:** In der Kopie fehlen die vier Bauplan-Arrays. Speichere wirklich alle Arrays aus `.files`.
> - **K2 ist 0, aber K1 ist 0:** Beide Texte teilen sich einen Zufallsgenerator. Der zweite Text zieht dann andere Zufallszahlen.
> - **K3 lädt ohne Fehler:** Du hast `allow_pickle=True` geschrieben. Genau das tust du bei fremden Dateien nie.
> - **K4 lädt ohne Fehler:** Du hast die ganze Datei kopiert. Nimm nur `[:400000]`.
> - **`KeyError: 'vocab'` beim Laden der Kopie:** Speichere alle Namen aus `daten.files`, nicht nur die Parameter.

> [!nebenquest]- Nebenquest: Fingerabdruck
> Vor dem Aufräumen, im Terminal: `shasum -a 256 ../modelle/mini_gpt.npz ../modelle/kopie_gpt.npz`. In der Referenz sind beide Hashes gleich, denn `np.savez` schreibt bei gleichen Arrays dieselben Bytes. Hänge mit `echo x >> ../modelle/kopie_gpt.npz` zwei Byte an und miss nochmal: Der Hash ist ein völlig anderer.

## Hier geht es weiter
Dein Modell übersteht Speichern und Laden ohne Verlust. In [[L45 Time Capsule]] bekommt es eine Archiv-Kopie im Netzwerk. Die Datei in `modelle/` bleibt als zweite Kopie auf dem Mac.
