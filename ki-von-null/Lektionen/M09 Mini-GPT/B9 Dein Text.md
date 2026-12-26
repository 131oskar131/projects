---
kurs: KI von Null
id: B9
titel: Dein Text
modul: 9
modulname: Mini-GPT
art: boss
aufgabe: bauen
minuten: 25
kurzversion: K1
mathe: nein
weiter: L43
---

# B9 Dein Text

> [!boss] Bosskampf
> Dein GPT setzt deinen eigenen Text fort. Du baust ein Programm, das nach einem Anfang fragt und weiterschreibt. Dann trittst du gegen die Website an: Rechnet sie mit deiner Datei Zeichen für Zeichen dasselbe wie dein Python?

> [!kurz]- ⚡ 5-Minuten-Version
> Nur `b9_fortsetzen.py` bauen, einen Satz eingeben und K1 prüfen.

## Wozu?
Das ist das Ziel des ganzen Kurses: Eine KI, die du selbst gebaut und trainiert hast, schreibt deinen Text weiter. Die Website rechnet mit deinen gespeicherten Gewichten, in JavaScript statt Python. Stimmen beide Texte Zeichen für Zeichen überein, liest sie deine Datei richtig und rechnet dasselbe Netz wie dein Python.

> [!warum]- Warum der Text und nicht die Logits?
> JavaScript rechnet in anderer Reihenfolge als NumPy. Die Logits können sich darum um winzige Rundungsreste unterscheiden. Für den Text zählt nur, welches Zeichen an jeder Stelle gewinnt.

> [!warum]- Und wenn mein Modell genauso schreibt wie das Demo-Modell?
> Gleicher Seed, gleiche Daten, gleicher Code: Deine Gewichte können Zahl für Zahl denen des Demo-Modells gleichen. Das ist kein Fehler, sondern Determinismus. Dass die Website wirklich deine Datei nimmt, zeigt die Modellauswahl: „Mein Modell auf dem Mac: mini_gpt.npz“.

## Bild
```bild
 dein Anfang ──▶ kodiere ──▶ GPT ──▶ verteilung (τ, Top-k) ──▶ ziehen ──▶ anhängen ──┐
                                ▲                                                  │
                                └──────────────────── 300-mal ◀────────────────────┘
```

> [!todo] ▶ Tu das: Kopfrechnen (1 Min)
> Dein GPT schaut auf 64 Zeichen. Dein Anfang hat 40 Zeichen, du lässt 300 neue schreiben. Wie viele Zeichen sieht es beim letzten Schritt?

> [!success]- Sofort-Kontrolle
> Nur die letzten 64. Dein Anfang ist dann längst aus dem Fenster gerutscht. Genau dafür kürzt `gpt_logits_letzte` auf T Zeichen.

## Aufgabe
Schreib `b9_fortsetzen.py`. Zuerst der Echtheitsbeweis: Lade dein Modell wie in L40. Kopier `val_verlust` und die Zeilen, die `va` bauen, aus `l39_training.py` in dein Skript. Nicht importieren, sonst startet das Training neu.
- **K2:** Validierungsverlust des geladenen Modells.

> [!todo] ▶ Tu das: Echtheitsbeweis (3 Min)
> Miss K2 und prüf ihn sofort im Prüfstand. Er muss zum Validierungsverlust aus L39 passen, sonst hast du ein anderes Modell geladen.

> [!vorhersage] Vorhersage (1 Min)
> Du gibst „Der Hacker öffnete das Terminal und“ ein. Dein GPT kennt nur Faust. Wie schreibt es weiter?

Dann das Programm: Anfang mit `input` abfragen, 300 Zeichen mit Temperatur 0.8 und top_k = 10 erzeugen, ausgeben. Nimm `np.random.default_rng()` ohne Zahl, dann kommt jedes Mal ein anderer Text. Den Echtheitsbeweis brauchst du danach nicht mehr: Setz ein `#` vor die Zeile, die K2 druckt, dann startet das Programm schneller.

Syntax (nicht die Lösung):
```python
anfang = input("Dein Anfang: ")        # wartet auf deine Eingabe im Terminal
print(len("Hallo"))                    # 5
```

> [!todo] ▶ Tu das: Dein Programm (8 Min)
> Bau es und starte es dreimal mit verschiedenen Anfängen. **K1:** Länge des ganzen Texts minus Länge deines Anfangs.

Jetzt das Duell. In Python: 40 Zeichen nach „FAUST:“ plus Zeilenumbruch, mit top_k = 1, also gierig. Auf der Website unten: Modell „Mein Modell auf dem Mac: mini_gpt.npz“, Häkchen bei „Gierig“, Anfangstext „FAUST:“ plus Zeilenumbruch, Länge 40.
- **K3:** 1, wenn beide Texte gleich sind, sonst 0.

> [!todo] ▶ Tu das: Duell (6 Min)
> Vergleich die 40 neuen Zeichen beider Texte, Zeichen für Zeichen, und trag K3 ein.

> [!interaktiv] textgen
> Auf der Website trittst du hier gegen dein Python an: http://127.0.0.1:1337/#/l/B9

## Hinweise

> [!tip]- Stufe 1 · Tipp
> Alles ist schon da: Laden aus L40, `generiere` und `stichprobe` aus L40 und L41, `val_verlust` aus L39. Dieses Programm klebt nur zusammen.

> [!example]- Stufe 2 · Ansatz
> `ids = generiere(p, kodiere(anfang, stoi), 300, 2, 4, 64, 0.8, 10, rng)`, dann `dekodiere(ids, itos)`. Für das Duell dasselbe mit „FAUST:\n“, 40 und top_k = 1.

> [!abstract]- Stufe 3 · Pseudocode
> ```text
> daten = lade modell;  p = alle arrays;  stoi, itos aus daten["vocab"]
> anfang = input(...);  text = dekodiere(generiere(p, kodiere(anfang, stoi), 300, 2, 4, 64, 0.8, 10, rng), itos);  drucke text
> K1 = länge(text) − länge(anfang);  K2 = val_verlust(p)
> duell = dekodiere(generiere(p, kodiere("FAUST:\n", stoi), 40, 2, 4, 64, 1.0, 1, rng), itos);  drucke duell
> ```

> [!notausgang]- Notausgang
> 10 Minuten fest, auch mit Stufe 3? Das ist kein Versagen. Erst ohne Claude: 5 Minuten Pause, dann Stufe 3 Zeile für Zeile durchgehen und zu jeder Zeile eine Python-Zeile schreiben. Hilft das nicht, frag Claude: „Gib mir die Referenz für B9 aus KI von Null.“ Im Kurs liegt sie absichtlich nicht, Claude gibt sie dir auf Nachfrage. Tipp sie in deine Datei ab, statt sie zu kopieren, und klick auf der Website bei dieser Lektion „Geliehen“. Dann geht es weiter, und später baust du sie noch einmal selbst.

## Kontrollwerte
| Kontrolle | Bedeutung | Sollwert | Toleranz |
|---|---|---|---|
| K1 | neue Zeichen | 300 | exakt |
| K2 | Validierungsverlust des geladenen Modells | 1.70 … 1.87 | Bereich |
| K3 | Python und Website gleich | 1 | exakt |

> [!todo] ▶ Prüfen (1 Min)
> Ausgabe in den Prüfstand. In einem Referenzlauf wurde aus dem Hacker-Satz „… und schleich sie ein.“ und danach sprach Mephistopheles. Dein GPT schreibt Faust, egal womit du anfängst: Es kann nur, was es gelesen hat.

> [!bug]- Pannenhilfe
> - **K1 ist 300 plus deine Länge:** Du ziehst die Länge des Anfangs nicht ab.
> - **K3 ist 0, die Texte beginnen verschieden:** Prüf auf der Website das Modell. Steht dort „Demo-Modell“, wähle „Mein Modell auf dem Mac: mini_gpt.npz“.
> - **K3 ist 0, die Website rechnet Unsinn:** Fehlt `n_head` in deiner Datei, nimmt die Website 1 Kopf statt 4. Speichere wie in L39.
> - **Dein Modell fehlt in der Auswahl:** Die Datei muss in `KI von Null/modelle/` liegen, „gpt“ im Namen tragen und auf `.npz` enden. Lade die Seite neu.
> - **Das Skript trainiert plötzlich minutenlang:** Du hast `import l39_training` geschrieben. Das startet das Training neu. Kopier nur `val_verlust` und die Datenzeilen.

> [!nebenquest]- Nebenquest: Gesprächsschleife
> Bau eine Schleife: Das Programm fragt immer wieder nach einem Anfang, bis du „ende“ eingibst. Probier Sprechernamen wie „MEPHISTOPHELES:“ als Anfang.

## Hier geht es weiter
Boss besiegt, dein GPT schreibt. In [[L43 Speichern]] lernst du, was in der Modelldatei steckt und wie du sie klein und sicher machst.
