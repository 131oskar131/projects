---
kurs: KI von Null
id: L43
titel: Speichern
modul: 10
modulname: Archiv
art: lektion
aufgabe: vorhersagen
minuten: 20
kurzversion: K2, K5
mathe: ja
weiter: L44
---

# L43 Speichern

> [!info] Mission
> Deine ganze KI steckt in einer Datei. Du sagst ihre Größe voraus, bevor du nachsiehst. Dann schaust du hinein.

> [!kurz]- ⚡ 5-Minuten-Version
> K5 rechnen, dann im Terminal `ls -l ../modelle/mini_gpt.npz`. Die Größe in Byte geteilt durch 1000 ist K2.

## Wozu?
Training kostet Minuten, Laden Millisekunden. Darum speichert man ein Modell einmal und nutzt es überall: im Terminal, auf der Website, auf der Time Capsule. Wer weiß, was in der Datei steht, kann sie prüfen, verkleinern und sicher weitergeben.

> [!vorhersage] Vorhersage (1 Min)
> Dein GPT hat 113096 Parameter. Wie viele KB hat `mini_gpt.npz`? Schreib eine Zahl auf.

## Bild
```bild
 mini_gpt.npz = ZIP-Archiv, darin eine .npy-Datei pro Array
 ├─ tok_emb.npy    Kopf: Form (72, 64), Typ <f8, danach 4608 Zahlen à 8 Byte
 ├─ pos_emb.npy, b0_ln1_g.npy … b1_b2.npy, lnf_g, lnf_b, W_out, b_out
 └─ vocab, n_layer, n_head, block_size      der Bauplan, keine Parameter
```

## Formel
```formel
Byte ≈ Anzahl der Zahlen · Byte pro Zahl          float64: 8 Byte          float32: 4 Byte
```
Rechenbeispiel: Das Zwerg-GPT aus L38 hat 981 Parameter. In float64 sind das 981 · 8 = 7848 Byte, also etwa 7.8 KB.

> [!todo] ▶ Tu das: Nachrechnen (1 Min)
> Rechne mit der Formel die Größe deines GPT in KB. Das ist K5. Prüf ihn sofort im Prüfstand. Wie weit lag deine Vorhersage daneben?

## Aufgabe
In `l43_speichern.py` öffnest du dein Modell mit `allow_pickle=False`.
- **K1:** Anzahl der Arrays. **K2:** Dateigröße in KB, 1 KB = 1000 Byte.
- **K3:** `dtype.str` von `vocab`. **K4:** Anzahl der Parameter: alle Zahlen ohne die vier Bauplan-Arrays.
- **K5:** deine Rechnung von eben, K4 · 8 / 1000.

Syntax (nicht die Lösung):
```python
d = np.load("x.npz", allow_pickle=False); print(d.files)    # Namen aller Arrays
print(np.zeros((2, 3)).size, np.zeros(1).dtype.str)         # 6 <f8
print(len(open("x.npz", "rb").read()))                      # Dateigröße in Byte
```

> [!todo] ▶ Tu das: Hineinschauen (8 Min)
> Schreib das Skript und drucke K1 bis K4. Vergleiche K2 mit K5 und mit deiner Vorhersage.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> `daten.files` ist eine Liste von Namen, `daten[name]` das Array dazu. Die vier Bauplan-Namen stehen in deinem Speicherbefehl aus L39.

> [!example]- Stufe 2 · Ansatz
> K4: Summiere `daten[k].size` über alle Namen in `daten.files`, die nicht in `("vocab", "n_layer", "n_head", "block_size")` stehen.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> daten = np.load(pfad, allow_pickle=False)
> K1 = länge(daten.files);  K2 = länge(datei als bytes) / 1000;  K3 = daten["vocab"].dtype.str
> K4 = summe(daten[k].size für k in daten.files, wenn k kein Bauplan-Name);  K5 = K4 · 8 / 1000
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L43 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | Arrays in der Datei | 36 | exakt |
| K2 | Dateigröße in KB | 913.9 | ± 1 % |
| K3 | Zahlentyp des Vokabulars | "<U1" | exakt |
| K4 | Parameter | 113096 | exakt |
| K5 | Größe nach der Formel in KB | 904.768 | ± 0.001 |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Die Formel liegt nur 1 % daneben. Der Rest sind Köpfe, das ZIP-Verzeichnis und das Vokabular. `<U1` heißt: ein Unicode-Zeichen pro Eintrag, gespeichert in 4 Byte.

> [!bug]- Pannenhilfe
> - **`FileNotFoundError`:** Starte das Skript im Ordner `mein-code`, sonst stimmt `../modelle/` nicht.
> - **K1 ist 32 und K3 meldet `KeyError`:** Du hast in L39 ohne die vier Bauplan-Arrays gespeichert. Speichere wie in L39 neu, sonst fehlt der Website `n_head`.
> - **K4 ist 113171:** Du zählst die vier Bauplan-Arrays mit, das sind 72 + 1 + 1 + 1 Zahlen.
> - **K2 ist etwa 461:** Du hast die float32-Kopie aus der Nebenquest geöffnet.

> [!nebenquest]- Nebenquest: Halbe Größe
> Speichere eine Kopie `klein_gpt.npz`, in der alle Parameter `astype(np.float32)` sind, die vier Bauplan-Arrays unverändert. In der Referenz: 461.5 KB, die Logits weichen nur um Millionstel ab (nach „FAUST:“ plus Zeilenumbruch bis etwa 5e-6, je nach Rechenweg auch weniger), der gierige Text bleibt gleich. Weil „gpt“ im Namen steht, kannst du die Kopie auf der Website auswählen.

## Hier geht es weiter
Du weißt, was in der Datei steckt. In [[L44 Laden]] holst du dein Modell zurück und machst Dateien absichtlich kaputt.
