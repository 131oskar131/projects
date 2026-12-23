---
kurs: KI von Null
id: L49
titel: BPE
modul: 11
modulname: Weltkarte
art: lektion
aufgabe: bauen
minuten: 20
kurzversion: K1, K2
mathe: nein
weiter: L50
---

# L49 BPE

> [!info] Mission
> Große Sprachmodelle lesen keine einzelnen Zeichen, sondern Wortstücke. Du baust den Algorithmus, der sie findet: Byte Pair Encoding.

> [!kurz]- ⚡ 5-Minuten-Version
> Nur den ersten Schritt von Hand: das häufigste Nachbarpaar in „aaabdaaabac“ finden und verschmelzen. Das ergibt K1 und K2.

## Wozu?
Dein GPT kennt 72 Zeichen. GPT-2 kennt 50257 Tokens, meist häufige Wörter und Wortstücke. Ein Text wird so kürzer, und mehr Inhalt passt in den Kontext. BPE war ursprünglich ein Kompressionsverfahren (Gage, 1994) und kam 2016 in die Sprach-KI (Sennrich und andere).

## Bild
```bild
 x y x y z        Paare: (x, y) 2-mal, (y, x) 1-mal, (y, z) 1-mal
 xy xy z          häufigstes Paar verschmolzen: 3 Tokens, neues Token „xy“
 …                wiederholen: Paare zählen, verschmelzen
```

> [!todo] ▶ Tu das: Von Hand (3 Min)
> Zähl in „aaabdaaabac“ alle Nachbarpaare. Welches ist das häufigste? Das wird **K1**. Trag es sofort in den Prüfstand ein.

## Aufgabe
Die Regel: Zähle alle Nachbarpaare. Das häufigste wird zu einem neuen Token verschmolzen, bei Gleichstand das Paar, das zuerst vorkommt. Wiederhole das so oft wie gewünscht.

Schreib in `l49_bpe.py` die Funktion `bpe(text, merges)`. Sie gibt die Token-Liste und die Liste der neuen Tokens zurück.
- **K1:** erstes neues Token für „aaabdaaabac“. **K2:** Anzahl Tokens nach 1 Merge. **K3:** nach 3 Merges.

Syntax (nicht die Lösung):
```python
z = {}; z[("a", "b")] = z.get(("a", "b"), 0) + 1    # Paare zählen
max(z, key=lambda q: z[q])                         # Schlüssel mit dem größten Wert
```

> [!todo] ▶ Tu das: BPE bauen, Teil 1 (5 Min)
> Erst ein einziger Merge: Paare zählen, das häufigste verschmelzen. Drucke K1 und K2 und prüf sie sofort.

> [!todo] ▶ Tu das: BPE bauen, Teil 2 (5 Min)
> Mach daraus eine Schleife über `merges` Runden. Drucke nach jedem Merge die Token-Liste, dann K3.

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Jede Runde hat zwei Teile: Paare zählen, dann eine neue Liste bauen, in der jedes Vorkommen des besten Paars ein einziges Token ist.

> [!example]- Stufe 2 · Ansatz
> Merk dir beim Zählen auch die erste Position jedes Paars. Dann löst `key=lambda q: (z[q], -erst[q])` den Gleichstand. Beim Verschmelzen: Findest du das Paar an Stelle i, häng das neue Token an und spring zwei Plätze weiter.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> toks = liste(text);  neu = []
> merges mal:  zähle paare (und erste position);  bestes = größte anzahl, bei gleichstand früheste
>              aus = [];  i = 0
>              solange i < länge:  wenn (toks[i], toks[i+1]) == bestes: aus += [verschmolzen]; i += 2  sonst: aus += [toks[i]]; i += 1
>              toks = aus;  neu anhängen(verschmolzen)
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für L49 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | erstes neues Token | "aa" | exakt |
| K2 | Tokens nach 1 Merge | 9 | exakt |
| K3 | Tokens nach 3 Merges | 5 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. Aus 11 Zeichen wurden K3 Tokens, das häufige „aaab“ ist jetzt eins.

> [!bug]- Pannenhilfe
> - **K2 ist 11:** Nach einem Verschmelzen springst du nur einen Platz weiter. Dann wird das mittlere „a“ von „aaa“ doppelt benutzt.
> - **`IndexError: list index out of range`:** Beim letzten Token gibt es keinen rechten Nachbarn. Prüf `i < len(toks) - 1`, bevor du `toks[i + 1]` liest.
> - **K3 ist 7:** Deine Schleife macht nur 2 Merges.

> [!nebenquest]- Nebenquest: BPE auf Faust
> Lass `bpe` mit 10 Merges über die ersten 20000 Zeichen deines Trainingstexts laufen. In der Referenz entstehen „ch“, „en“, „er“, „t “, „e “, „ei“, „ch “, „s “, „n “ und „en “, und aus 20000 Zeichen werden 16538 Tokens.

## Hier geht es weiter
Kürzere Texte sparen Rechenarbeit. Wie viel Rechenarbeit in deinem GPT steckt und wie viel in GPT-3, sagst du in [[L50 GPUs]] voraus.
