---
kurs: KI von Null
art: seite
titel: KI Glossar
---
# KI Glossar

Jeder Begriff in einem Satz, dazu die Lektion, in der du ihn baust oder zum ersten Mal brauchst.

## A bis D
- **Ableitung:** Wie stark sich f(x) ändert, wenn x ein winziges Stück wächst. Die Steigung an einer Stelle. → [[L06 Ableitung]]
- **Adam:** Optimierer, der für jeden Parameter eine eigene Schrittweite aus gleitenden Mittelwerten der Gradienten bildet. → [[L24 Adam]]
- **Adversarial Example:** Ein Bild mit einer kaum sichtbaren, gezielten Störung, das ein Netz täuscht. → [[L56 Sicherheit]]
- **AFP:** Apple Filing Protocol, das alte Netzwerkprotokoll der Time Capsule. In macOS 27 entfernt. → [[L45 Time Capsule]]
- **Array:** Ein Block gleichartiger Zahlen mit einer Form, etwa (3, 4). Das Grundwerkzeug von NumPy. → [[L02 Arrays]]
- **Attention:** Jede Stelle im Text mischt sich Informationen von anderen Stellen, gewichtet nach Passung von Query und Key. → [[L30 Attention]]
- **Backpropagation:** Die Kettenregel rückwärts durch das ganze Netz, um alle Gradienten auf einmal zu berechnen. → [[L19 Lineare Schicht]], [[L20 ReLU und Netz]]
- **Batch, Stapel:** Mehrere Beispiele, die das Netz gleichzeitig rechnet. Ein Trainingsschritt nutzt einen Stapel. → [[L22 Ziffern-Netz]]
- **Bias, zwei Bedeutungen:** Der Vektor b, der in einer Schicht addiert wird. Und die Schieflage, die ein Modell aus seinen Daten übernimmt. → [[L13 Das erste Neuron]], [[L55 Bias]]
- **Bigramm:** Modell, das das nächste Zeichen nur aus dem aktuellen Zeichen vorhersagt. → [[L27 Bigramm]]
- **BPE, Byte Pair Encoding:** Tokenizer, der das häufigste Paar immer wieder zu einem neuen Token verschmilzt. → [[L49 BPE]]
- **Broadcasting:** NumPy streckt kleinere Arrays automatisch auf die Form der größeren, ohne Schleife. → [[L03 Rechnen ohne Schleifen]]
- **Chinchilla-Regel:** Bei festem Rechenbudget sind etwa 20 Trainings-Tokens pro Parameter am besten. → [[L51 Skalierung]]
- **CNN:** Faltungsnetz. Ein kleiner Filter wandert über das Bild und sucht überall dasselbe Muster. → [[L46 CNN]]
- **Diffusion:** Bildmodell, das lernt, schrittweise Rauschen zu entfernen, bis ein Bild entsteht. → [[L48 Diffusion]]
- **dtype:** Der Zahlentyp eines Arrays, etwa `uint8`, `float32` oder `float64`. → [[L05 Fehler jagen]]

## E bis K
- **Embedding:** Eine Tabelle, die jedem Token einen lernbaren Zahlenvektor gibt. → [[L28 Embeddings]]
- **Epoche:** Einmal durch alle Trainingsdaten. → [[L22 Ziffern-Netz]]
- **Feintuning:** Ein fertiges Modell kurz mit neuen Daten weitertrainieren. → [[L52 Feintuning]]
- **FGSM:** Fast Gradient Sign Method: jedes Pixel um ε in Richtung des Vorzeichens des Gradienten schieben. → [[L56 Sicherheit]]
- **FLOP:** Eine Rechenoperation mit Kommazahlen. Training kostet etwa 6 FLOP pro Parameter und Token. → [[L50 GPUs]]
- **Gradient:** Alle Ableitungen nach allen Parametern zusammen. Er zeigt bergauf. → [[L08 Gradient]]
- **Gradientenabstieg:** Parameter ein Stück gegen den Gradienten verschieben, damit der Verlust sinkt. → [[L15 Gradientenabstieg]]
- **Gradientencheck:** Deine Rückwärts-Gradienten mit gewackelten, numerischen Gradienten vergleichen. → [[L21 Gradientencheck]]
- **GPU:** Grafikchip mit tausenden kleinen Rechenkernen. Er rechnet viele Multiplikationen gleichzeitig. → [[L50 GPUs]]
- **Halluzination:** Ein Modell erfindet etwas, das überzeugend klingt, aber nicht stimmt. → [[L54 Halluzinationen]]
- **Hash, SHA-256:** Fingerabdruck einer Datei. Ein anderes Bit, und er ist völlig anders. → [[L10 Daten finden]], [[L45 Time Capsule]]
- **He-Initialisierung:** Startgewichte mit Streuung √(2 / Eingänge), damit Signale durch ReLU-Netze nicht verschwinden. → [[B5 Gradienten-Prüfstand]], [[L23 Initialisierung]]
- **Kettenregel:** Die Ableitung von f(g(x)) ist f'(g(x)) · g'(x): äußere Ableitung an der Stelle g(x) mal innere Ableitung. → [[L07 Kettenregel]]
- **Kontextfenster:** Wie viele Zeichen das Modell auf einmal sieht. Bei deinem GPT T = 64. → [[L29 Mehr Kontext]], [[L30 Attention]], [[L38 Mini-GPT]]
- **Kreuzentropie:** Verlust für Klassen: minus der Logarithmus der Wahrscheinlichkeit für die richtige Klasse. → [[L18 Kreuzentropie]]

## L bis P
- **LayerNorm:** Normiert jeden Vektor auf Mittelwert 0 und Streuung 1, dann skaliert mit γ und verschiebt mit β. → [[L35 LayerNorm]]
- **Lernrate (η, im Code lr):** Wie groß ein Schritt beim Gradientenabstieg ist. → [[L15 Gradientenabstieg]]
- **Logits:** Die rohen Ausgaben eines Netzes vor softmax. → [[L17 Softmax]]
- **Matrixmultiplikation:** `A @ B`: jede Zeile von A mal jede Spalte von B. → [[L04 Matrizen]]
- **Maske, kausal:** Sorgt dafür, dass ein GPT beim Lernen nicht in die Zukunft des Texts schaut. → [[L30 Attention]]
- **MLP:** Mehrschichtiges Netz aus linearen Schichten und ReLU dazwischen. → [[L20 ReLU und Netz]]
- **MNIST:** 70 000 handgeschriebene Ziffern, je 28 × 28 Pixel. → [[L10 Daten finden]]
- **Multi-Head-Attention:** Mehrere Attention-Köpfe parallel, jeder mit einem Teil der Dimensionen. → [[L32 Multi-Head]]
- **Neuron:** Gewichtete Summe der Eingänge plus b, danach eine Aktivierung wie sigmoid. → [[L13 Das erste Neuron]]
- **npz:** NumPy-Format für mehrere benannte Arrays in einer Datei. → [[L12 Daten aufteilen]], [[L43 Speichern]]
- **One-Hot:** Ein Label als Vektor mit einer einzigen 1 an der Stelle der Klasse. → [[B3 Daten-Pipeline]]
- **Overfitting:** Das Netz lernt die Trainingsdaten auswendig und wird auf neuen Daten schlechter. → [[L25 Overfitting]]
- **Parameter:** Alle Zahlen, die das Training ändert: Gewichte, Bias-Vektoren, Embeddings. → [[L38 Mini-GPT]]
- **Perplexität:** e hoch Verlust. Zwischen wie vielen Zeichen das Modell im Schnitt schwankt. → [[L27 Bigramm]], [[L42 Bewertung]]
- **Positions-Embedding:** Ein lernbarer Vektor pro Stelle, damit das Modell die Reihenfolge kennt. → [[L34 Position]]
- **Prompt Injection:** Versteckte Anweisungen in einem Text, die ein Sprachmodell vom eigentlichen Auftrag abbringen. → [[L56 Sicherheit]]
- **Prüfstand:** Feld auf der Website, das deine Kontrollzeilen mit der Referenz vergleicht. → [[L01 Werkbank]]

## R bis Z
- **ReLU:** max(0, x). Lässt Positives durch, setzt Negatives auf 0. → [[L20 ReLU und Netz]]
- **Residualverbindung:** Der Eingang wird zum Ergebnis eines Teils addiert, x + f(x). So fließen Gradienten leicht durch tiefe Netze. → [[L36 Residuals]]
- **RLHF:** Nachtraining mit menschlichen Bewertungen über ein Belohnungsmodell. → [[L53 RLHF]]
- **RNN:** Netz, das einen Text Schritt für Schritt liest und einen Zustand h weiterreicht. → [[L47 RNN]]
- **Seed:** Startwert des Zufallsgenerators. Gleicher Seed, gleiche Zufallszahlen. → [[L09 Wahrscheinlichkeit]]
- **Sigmoid:** 1 / (1 + e^−z). Drückt jede Zahl zwischen 0 und 1. → [[L07 Kettenregel]]
- **Skalierung:** Wie Modelle mit mehr Parametern, Daten und Rechenzeit besser werden. → [[L51 Skalierung]]
- **Softmax:** Macht aus Logits Wahrscheinlichkeiten, die zusammen 1 ergeben. → [[L17 Softmax]]
- **Temperatur:** Teilt die Logits vor softmax. Klein heißt vorsichtig, groß heißt wild. → [[L40 Temperatur]]
- **Time Capsule:** Apples alte Netzwerk-Festplatte. Hier das Archiv für dein Modell. → [[L45 Time Capsule]]
- **Token, Tokenizer:** Ein Token ist ein Textbaustein mit Nummer, der Tokenizer zerlegt Text in Tokens. → [[L26 Tokenizer]]
- **Top-k:** Nur die k wahrscheinlichsten Tokens dürfen gezogen werden. → [[L41 Top-k]]
- **Training, Validierung, Test:** Drei getrennte Datenteile: zum Lernen, zum Einstellen und für die ehrliche Schlussnote. → [[L12 Daten aufteilen]]
- **Transformer:** Stapel aus Blöcken mit Attention und MLP, verbunden durch LayerNorm und Residuals. → [[L37 Transformer-Block]]
- **venv:** Eigene Python-Umgebung für den Kurs, bei dir `~/.ki-venv`. → [[L00 Systemstart]]
- **Verlust:** Eine Zahl, die misst, wie falsch das Modell liegt. Training macht sie kleiner. → [[L14 Verlust messen]]
