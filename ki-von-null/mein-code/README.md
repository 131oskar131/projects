# mein-code

Hier liegt dein eigener Code. Nur du schreibst in diesen Ordner.

## Was hier hineinkommt
- `ki.py`: deine Werkzeugkiste. Sie wächst mit jeder Lektion, vom ersten `num_ableitung` bis zu `generiere`. Welche Funktionen hineingehören und was sie zurückgeben, steht im [[KI Bauplan]].
- Ein Skript pro Lektion, benannt nach der Lektion: `l01_werkbank.py`, `l13_neuron.py`, `b6_ziffernleser.py` und so weiter. Die Lektion nennt den Namen jeweils in der Aufgabe.

## So startest du ein Skript
1. Doppelklick auf `Website/Terminal hier.command`. Das Terminal steht dann in diesem Ordner, mit deiner Kurs-Umgebung `~/.ki-venv`.
2. `python3 l01_werkbank.py` und Enter.
3. Die Zeilen wie `K1 55` kopierst du in den Prüfstand der Website.

## Regeln
- Dein KI-Code importiert nur `numpy` und `math`. Deine Skripte holen die Werkzeuge mit `from ki import *`.
- `ki.py` beginnt mit `import numpy as np` und `import math`.
- Daten liest du aus `../daten/`, Modelle speicherst du nach `../modelle/`.

## Sichern
Dein Code ist dein Lernweg. Leg ab und zu eine Kopie des Ordners an, etwa auf der Time Capsule oder einem USB-Stick.
