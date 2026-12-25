# Design: Dennie Family Weihnachtsquiz

Grundlage ist der Brand Guide „Dennie Family Weihnachts Quiz“. Er geht jeder Skill-Vorgabe vor. Im Code stehen nur Tokens aus `:root` in `stil.css`. Ändert sich ein Token, ändert sich diese Datei mit.

## Idee
Jede Ansicht ist eine farbige Bühne über einem Schneehügel. Die Bühne sagt, was gerade los ist. Auf dem Hügel liegt, was man antippt. Jede Person ist ein Lämpchen an der Lichterkette und behält ihre Farbe bis zum Endstand.

## Farben
| Token | Wert | Aufgabe |
|---|---|---|
| `--rot` | #D32F2F Festive Red | Hauptknopf, Bühne für Anmeldung und Finale |
| `--gold` | #F5A623 Star Gold | Punkte, Joker, Bühne „Am nächsten dran“ |
| `--gruen` | #165B33 Holly Green | richtig, Bühne „Richtig“, Nebenknopf |
| `--nacht` | #102A43 Night Blue | Text, Bühne der Frage, dunkler Modus |
| `--creme` | #FDFBF7 Warm Cream | heller Grund, Schneehügel |
| `--eis` | #81D4FA Winter Ice | Zeit, Auswahl, Bühne „Daneben“ |

Abgeleitet: `--rand` (Linie von Listen), `--rand-fest` (Linie von allem, was man antippt, mindestens 3:1), `--leise` (Nebentext), dunklere Kanten je Farbe. Der dunkle Modus folgt der Einstellung des Handys. Das Logo steht dort in der runden Variante auf Creme.
Farbe steht nie allein: Jede Bühne sagt in Worten, was sie bedeutet, richtige Antworten tragen einen Haken.

## Schrift
Fredoka 600 (Nachfolgerin von Fredoka One) für Titel, Knöpfe und Punkte. Quicksand 500, 600 und 700 für Fragen und alles andere. Der Fragetext steht in 600 (Guide: Medium), weil man ihn aus Armlänge liest. Skala in px: 15, 17, 19, 22, 26, 28, 32, 34, 56. Beide OFL, Dateien und Lizenztext in `fonts/`.

## Abstände und Formen
Raster 4 px, Seitenrand 20. Karten 16 px Radius mit 2 px Linie, Hauptknopf als Pille. Tippflächen mindestens 48 px.

## Bausteine
- **Hauptknopf:** rote Pille mit heller Innenlinie und Kante. Beim Drücken geht er wie ein Buzzer nach unten. Einer je Ansicht.
- **Zuckerstange:** Restzeit und Fortschritt. Sie wird von rechts her aufgegessen.
- **Lichterkette:** Mitspielende. Aus heißt: Verbindung weg.
- **Einladen:** gefüllter grüner Knopf für WhatsApp, darunter Code und Link als Alternative. Rot bleibt dem Start vorbehalten.
- **Karten:** Moduswahl wie die Kategorie-Karten, Antworten wie die Quiz-Optionen des Guides.
- **Joker:** drei Karten wie die Kategorie-Karten, Symbol auf Gold. Erst wählen, dann bestätigen. Halbe-halbe zeigt zwei Karten wie die Quiz-Optionen.
- **Punkteschild:** Gold mit Stern.
- **Auflösung:** erst das eigene Ergebnis mit Platz und Abstand, dann die Lösung, dann die Antworten mit der eigenen Zeile („Du“) oben. „Nächste Frage“ ist 3 Sekunden gesperrt, weil ein Tipp alle Handys weiterschaltet.

## Bewegung
Druck 0,1 s, klein 0,2 s, Öffnen 0,35 s, Konfetti einmal 1,2 s. Nichts läuft endlos. Die Joker-Rückfrage wächst aus der angetippten Karte. Nach jedem Wechsel nimmt die Seite 0,4 s keine Tipps an, damit ein Doppeltipp nichts auslöst. Bei reduzierter Bewegung bleiben Blende und Farbe, Konfetti entfällt.

## Vermeiden
- Logo nie direkt auf dunklen oder roten Grund, immer auf Creme.
- Eis und Gold nie als Textfarbe auf Creme.
- Kein zweiter roter Knopf in derselben Ansicht.
- Keine Attrappen: Was der Guide zeigt, das Quiz aber nicht hat (vier Antworten A bis D, Kategorien), bleibt weg.
