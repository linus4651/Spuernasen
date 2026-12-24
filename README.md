# Die Spürnasen

„Der Fall der verschwundenen Plätzchen“ ist ein Detektivspiel für Kinder: Spuren am Tatort suchen, eine Geheimbotschaft entschlüsseln, Verdächtige befragen, den Fall mit Rechen- und Logikrätseln lösen und den Täter mit Knallerbsen aus dem Versteck locken. Figuren und Schauplätze sind in 3D, und alle Texte werden vorgelesen, damit auch Kinder spielen können, die noch nicht viel lesen.

## Spielen

`index.html` im Browser öffnen. Die anderen Dateien und der Ordner `ton` müssen daneben liegen.

## Dateien

- `index.html`, `stil.css`: Seite und Aussehen
- `spiel.js`: Kapitel, Texte und Rätsel
- `figuren.js`: die Personen (Haare, Kleidung, Gesichter, Posen)
- `szenen.js`: Schrebergarten, Schauplätze und Kamera
- `stimme.js`: Vorlesen und Töne
- `ton/`: die Aufnahmen aller Sätze. Der Dateiname ist eine Prüfsumme aus Sprecher und Text. Wird ein Text geändert, braucht er eine neue Aufnahme, bis dahin spricht die Stimme des Geräts.
- `werkzeug/aufnahmen.py`: erzeugt die Aufnahmen neu
- `three.min.js`: 3D-Bibliothek [three.js](https://threejs.org) (MIT-Lizenz)

Alle Stimmen sind computererzeugt, mit [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) (Modell unter OpenRAIL-M).
