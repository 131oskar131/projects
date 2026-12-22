---
kurs: KI von Null
id: L26
titel: Tokenizer
modul: 7
modulname: Sprache
art: lektion
aufgabe: vorhersagen
minuten: 20
kurzversion: K1, K2
mathe: nein
weiter: L27
---

# L26 Tokenizer

> [!info] Mission
> Ein Netz versteht keine Buchstaben, nur Zahlen. Du baust den Übersetzer: Jedes Zeichen aus Goethes Faust bekommt eine Nummer, und zurück.

> [!kurz]- ⚡ 5-Minuten-Version
> Zeichenliste bauen, K1 und K2 prüfen.

## Wozu?
Dein Mini-GPT liest und schreibt Text. Intern sieht es nur Nummern: „Faust“ wird zu fünf Zahlen. Der Tokenizer ist die Brücke. Wir nehmen einzelne Zeichen als Token, das ist am einfachsten. Große Modelle nutzen Wortstücke (BPE, L49).

> [!vorhersage] Vorhersage (1 Min)
> Wie viele verschiedene Zeichen stecken im Faust-Text? Denk an große und kleine Buchstaben, Umlaute, ß, Satzzeichen, Leerzeichen, Zeilenumbruch. Schätz eine Zahl.

## Bild
```bild
 "Faust"  ──kodiere──▶  [18, 39, 59, 57, 58]  ──dekodiere──▶  "Faust"
 Zeichenliste (sortiert):  "\n", " ", "!", … , "a", "b", … , "z", "Ä", "Ö", "Ü", "ß", "ä", "ö", "ü"
 Nummer = Platz in der sortierten Liste
```

## Aufgabe
Schreib in deine `ki.py`:
- `baue_tokenizer(text)`: gibt `zeichen` (sortierte Liste aller verschiedenen Zeichen), `stoi` (Zeichen zu Nummer) und `itos` (Nummer zu Zeichen) zurück.
- `kodiere(text, stoi)`: Liste von Nummern. Unbekannte Zeichen werden zur Nummer des Leerzeichens.
- `dekodiere(ids, itos)`: wieder ein Text.

Syntax (nicht die Lösung):
```python
sorted(set("hallo"))                         # ['a', 'h', 'l', 'o']
d = {c: i for i, c in enumerate("abc")}      # {'a': 0, 'b': 1, 'c': 2}
d.get("z", 99)                               # 99, weil "z" fehlt
```

> [!todo] ▶ Tu das: Bauen, Teil 1 (2 Min)
> Schreib `baue_tokenizer` in `ki.py`, drucke K1 (Liste darunter) und prüf ihn sofort im Prüfstand. Wie nah war deine Schätzung?

> [!todo] ▶ Tu das: Bauen, Teil 2 (7 Min)
> Jetzt `kodiere` und `dekodiere`.

In `l26_token.py`: Lies `faust.txt` und nimm die ersten 90 % als Training (wie in L12). Baue den Tokenizer nur aus dem Training.
- **K1:** Anzahl der Zeichen. **K2:** Nummer von `"a"`. **K3:** `kodiere("Faust", stoi)`.
- **K4:** Ergibt `dekodiere(kodiere("Hallo Welt!", stoi), itos)` wieder genau den Text? 1 oder 0.
- **K5:** `repr(dekodiere(kodiere("Hack3r", stoi), itos))`. **K6:** Nummer des Zeilenumbruchs `"\n"`.

> [!todo] ▶ Tu das: Testen (4 Min)
> Drucke K1 bis K6. Stimmte deine Schätzung aus der Vorhersage?

## Hinweise

> [!tip]- Stufe 1 · Tipp
> `set` entfernt Doppelte, `sorted` ordnet. Die Position in der sortierten Liste ist die Nummer.

> [!example]- Stufe 2 · Ansatz
> `stoi` und `itos` sind zwei Dictionaries, beide aus `enumerate(zeichen)`. `kodiere` nutzt `stoi.get(c, stoi[" "])` für jedes Zeichen.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> funktion baue_tokenizer(text): zeichen = sortiert(menge(text)); stoi = {c: i}; itos = {i: c}; gib alle drei zurück
> funktion kodiere(text, stoi): gib [stoi.get(c, stoi[" "]) für jedes c in text] zurück
> funktion dekodiere(ids, itos): gib "".join(itos[i] für jedes i) zurück
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L26 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | verschiedene Zeichen | 72 | exakt |
| K2 | Nummer von „a“ | 39 | exakt |
| K3 | „Faust“ kodiert | [18, 39, 59, 57, 58] | exakt |
| K4 | Hin und zurück fehlerfrei | 1 | exakt |
| K5 | „Hack3r“ hin und zurück | "Hack r" | exakt |
| K6 | Nummer von „\n“ | 0 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. K5: Die 3 kommt im Faust nicht vor und wird zum Leerzeichen. Was der Tokenizer nicht kennt, kann das Modell nie schreiben.

> [!bug]- Pannenhilfe
> - **Tokenizer aus dem ganzen Text gebaut?** Nimm nur die ersten 90 % (`text[:n]`). K1 merkt diesen Fehler nicht: Hier hat auch der ganze Text genau 72 Zeichen. Bei anderen Texten wäre K1 größer.
> - **`KeyError: '3'`:** `kodiere` nutzt `stoi[c]` statt `stoi.get(c, …)`.
> - **K3 hat andere Zahlen:** Die Zeichenliste ist nicht sortiert. Ohne `sorted` ist die Reihenfolge zufällig.

> [!nebenquest]- Nebenquest: Unsichtbare Zeichen
> Angreifer verstecken Wörter vor Filtern, indem sie Buchstaben durch fast gleich aussehende Unicode-Zeichen ersetzen, etwa ein kyrillisches „а“. Was macht dein Tokenizer aus `"Pаssword"` mit kyrillischem а?

## Hier geht es weiter
Text ist jetzt Zahlen. In [[L27 Bigramm]] baust du dein erstes Sprachmodell: Es zählt, welches Zeichen auf welches folgt.
