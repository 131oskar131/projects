# modelle

Hier speichern deine Skripte die trainierten Modelle als `.npz`-Dateien. Die Kurs-Website findet sie hier von selbst.

## Was hier im Lauf des Kurses entsteht
| Datei | aus | Inhalt |
|---|---|---|
| `ziffern.npz` | B6 Ziffernleser | dein Ziffern-Netz: W1, b1, W2, b2 als float32 |
| `mini_gpt.npz` | L39 Training | dein Mini-GPT mit allen Parametern und den vier Bauplan-Arrays |
| `klein_gpt.npz` | L43 Speichern, Nebenquest | dasselbe GPT in float32, halb so groß |
| `kopie_gpt.npz` | L44 Laden | eine Kopie zum Vergleichen, am Ende von L44 wieder gelöscht |
| `tell_gpt.npz` | L52 Feintuning, Nebenquest | dein GPT nach dem Feintuning mit Wilhelm Tell |
| `mini_gpt_seed1.npz` | B10 Finale, Nebenquest | ein zweites GPT mit anderem Zufall |

Die genauen Namen und Formen aller Arrays stehen im [[KI Bauplan]].

## Damit die Website ein Modell erkennt
- Ein GPT braucht „gpt“ im Dateinamen, ein Ziffern-Modell „ziffer“, „mlp“ oder „mnist“.
- Die Array-Namen müssen genau stimmen, sonst meldet die Website, was fehlt.
- Dieser Ordner ist die zweite Kopie auf dem Mac. Die Archiv-Kopie auf der Time Capsule (oder an deinem Plan-B-Ort) liegt in einem eigenen Ordner, etwa `/Volumes/Data/KI-Modelle`. Den trägst du in den Einstellungen der Website ein, wie in L45 Time Capsule.

## Laden in Python
Immer mit `np.load(pfad, allow_pickle=False)`. So kann eine fremde `.npz`-Datei keinen Code auf deinem Mac ausführen.
