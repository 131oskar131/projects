# Daten und Lizenzen

Hier steht, woher die Daten des Kurses kommen und unter welcher Lizenz sie stehen.

## faust.txt
- **Werk:** Johann Wolfgang von Goethe, „Faust. Eine Tragödie“ und „Faust. Der Tragödie zweiter Teil“. Das Werk ist gemeinfrei.
- **Quelle:** German Drama Corpus (GerDraCor), https://github.com/dracor-org/gerdracor, Dateien `tei/goethe-faust-eine-tragoedie.xml` und `tei/goethe-faust-der-tragoedie-zweiter-teil.xml`.
- **Lizenz:** GerDraCor steht unter dem Verzicht Creative Commons Zero (CC0).
- **Bearbeitung:** Aus dem TEI-XML wurde reiner Text: Sprechernamen in Großbuchstaben mit Doppelpunkt, Regieanweisungen in Klammern. Typografische Anführungszeichen und Striche wurden zu einfachen Zeichen, Ziffern und eckige Klammern entfernt.
- **Größe:** 502302 Bytes. SHA-256: `fabbc24ff8d94384f9408ee96b2b40aefc574bf24b293e1eeae65550aefcb5dc`

## tell.txt
- **Werk:** Friedrich Schiller, „Wilhelm Tell. Schauspiel“. Das Werk ist gemeinfrei.
- **Quelle:** GerDraCor, Datei `tei/schiller-wilhelm-tell.xml`.
- **Lizenz:** CC0, wie oben.
- **Bearbeitung:** genauso wie bei faust.txt.
- **Größe:** 173995 Bytes. SHA-256: `8491f3779df3ad68d35d8b0902dc4e0eb01e747716ecda365bd9d51e06810831`

## MNIST
- **Werk:** Die MNIST-Datenbank handgeschriebener Ziffern von Yann LeCun, Corinna Cortes und Christopher J. C. Burges: 60 000 Trainings- und 10 000 Testbilder, je 28 × 28 Pixel.
- **Lizenz:** Creative Commons Attribution-Share Alike 3.0 (CC BY-SA 3.0).
- **Download:** Du lädst die vier `.gz`-Dateien in L10 Daten finden selbst, vom Spiegel `https://storage.googleapis.com/cvdf-datasets/mnist/`. Ersatz-Spiegel: `https://ossci-datasets.s3.amazonaws.com/mnist/`.
- **Daraus entsteht:** `mnist.npz` in L12 Daten aufteilen, mit 50 000 Trainings-, 10 000 Validierungs- und 10 000 Testbildern.

## Demo-Modelle der Website
`Website/web/demo/ziffern.npz` und `Website/web/demo/mini_gpt.npz` hat die Referenzlösung des Kurses mit genau diesen Daten trainiert.
