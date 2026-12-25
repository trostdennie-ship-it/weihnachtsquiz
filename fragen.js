// Fragen, Lösungen und Joker. Standard spielt die ersten 15, Max alle 35 (siehe MODI in regeln.js)
// Leichte Fragen zuerst. Joker: tipp = Hinweis, falsch = zweite Antwort bei Halbe-halbe, stups = Wort für den Anstupser (mit * ein fertiger Satz)
var FRAGEN = [
 {
  "typ": "raten",
  "frage": "Welches Lied wurde im Dezember 1965 als erstes im Weltall gespielt?",
  "loesung": "Jingle Bells",
  "ok": [
   "jingle"
  ],
  "info": "Die Crew von Gemini 6 meldete erst ein unbekanntes Flugobjekt und packte dann Mundharmonika und Glöckchen aus.",
  "tipp": "Im Text fährt ein Schlitten, den ein einziges Pferd zieht.",
  "stups": "Jingle Bells",
  "falsch": "Let It Snow"
 },
 {
  "typ": "schaetzen",
  "frage": "1882 leuchtete in New York der erste elektrisch beleuchtete Weihnachtsbaum. Wie viele Glühbirnen hingen daran?",
  "einheit": "Glühbirnen",
  "wert": 80,
  "info": "80 handverdrahtete Birnen in Rot, Weiß und Blau. Der Baum gehörte einem Partner von Thomas Edison.",
  "tipp": "Zwischen 20 und 300.",
  "falsch": 24
 },
 {
  "typ": "raten",
  "frage": "Welchen Haushaltsgegenstand versteckt man in Norwegen nach altem Brauch an Heiligabend?",
  "loesung": "Den Besen",
  "ok": [
   "besen"
  ],
  "info": "In dieser Nacht sollen Hexen und böse Geister unterwegs sein. Und die brauchen ein Fluggerät.",
  "tipp": "Er steht meistens in der Abstellkammer.",
  "stups": "Besen",
  "falsch": "Den Kochlöffel"
 },
 {
  "typ": "raten",
  "frage": "Im mexikanischen Oaxaca schnitzen die Menschen jedes Jahr am 23. Dezember ganze Krippen aus einem Gemüse. Aus welchem?",
  "loesung": "Aus Radieschen",
  "ok": [
   "radies",
   "rettich",
   "radish",
   "rabano"
  ],
  "info": "Die „Nacht der Radieschen“ gibt es seit 1897. Manche der Riesenradieschen werden über 75 Zentimeter lang.",
  "tipp": "Es ist außen rot, innen weiß und schmeckt ein bisschen scharf.",
  "stups": "Radieschen",
  "falsch": "Aus Kürbissen"
 },
 {
  "typ": "schaetzen",
  "frage": "Wie viele Wunschzettel und Briefe gingen 2025 in der Weihnachtspostfiliale Himmelpfort ein?",
  "einheit": "Briefe",
  "wert": 280000,
  "info": "Rund 280.000 Briefe erreichten das Dorf in Brandenburg zur Saison 2025.",
  "tipp": "Zwischen 100.000 und 1.000.000.",
  "falsch": 1200000
 },
 {
  "typ": "raten",
  "frage": "Welcher Schmuck am Christbaum bringt in der Ukraine Glück, obwohl man ihn hierzulande wegputzen würde?",
  "loesung": "Spinnennetze",
  "ok": [
   "spinn",
   "netz"
  ],
  "info": "In der Legende verwandeln sich die Netze am kahlen Baum einer armen Familie am Weihnachtsmorgen in Silber und Gold.",
  "tipp": "Ein Tier mit acht Beinen stellt ihn her.",
  "stups": "Spinnennetze",
  "falsch": "Staubflocken"
 },
 {
  "typ": "raten",
  "frage": "Was essen in Japan seit den Siebzigern Millionen Menschen zu Weihnachten?",
  "loesung": "Frittiertes Hähnchen von KFC",
  "ok": [
   "kfc",
   "kentucky",
   "hahnchen",
   "huhn",
   "huhnchen",
   "chicken",
   "broiler"
  ],
  "info": "1974 startete die Kampagne „Kentucky for Christmas“. Viele bestellen ihr Festessen Wochen im Voraus.",
  "tipp": "Es kommt aus einem amerikanischen Schnellrestaurant.",
  "stups": "Hähnchen",
  "falsch": "Burger von McDonald’s"
 },
 {
  "typ": "schaetzen",
  "frage": "Wie hoch war der höchste Weihnachtsbaum, der je geschlagen und aufgestellt wurde? Er stand 1950 in Seattle.",
  "einheit": "Meter",
  "wert": 64.6,
  "info": "Die Douglasie hält den Guinness-Rekord bis heute. Statt eines Sterns trug sie rote Warnlichter für Flugzeuge.",
  "tipp": "Zwischen 30 und 75 Metern.",
  "falsch": 41.2
 },
 {
  "typ": "raten",
  "frage": "Der finnische Weihnachtsmann heißt Joulupukki. Was bedeutet das wörtlich?",
  "loesung": "Weihnachtsbock",
  "ok": [
   "bock",
   "ziege",
   "geiss"
  ],
  "info": "Früher zog ein Mann als Ziegenbock verkleidet von Haus zu Haus und forderte Gaben, statt welche zu bringen.",
  "tipp": "Es geht um ein Tier mit Hörnern.",
  "stups": "*Weihnachts…, und dann ein Wort mit B und 4 Buchstaben.",
  "falsch": "Weihnachtswichtel"
 },
 {
  "typ": "schaetzen",
  "frage": "Wie viele Schoko-Weihnachtsmänner und Nikoläuse wurden in Deutschland für 2026 hergestellt?",
  "einheit": "Millionen",
  "wert": 142,
  "info": "Rund 142 Millionen, vier Millionen weniger als 2025. Etwa 59 Millionen gingen ins Ausland.",
  "tipp": "Zwischen 20 und 180 Millionen.",
  "falsch": 310
 },
 {
  "typ": "raten",
  "frage": "Womit fahren die Menschen in Caracas traditionell zur Weihnachtsmesse?",
  "loesung": "Mit Rollschuhen",
  "ok": [
   "rollschuh",
   "inline",
   "rollerblade",
   "rollerskate",
   "skates",
   "skate"
  ],
  "info": "Die „Patinatas“: Ganze Straßen werden für die Rollschuhfahrer am frühen Morgen gesperrt.",
  "tipp": "Man trägt sie an den Füßen.",
  "stups": "Rollschuhe",
  "falsch": "Mit Eselkarren"
 },
 {
  "typ": "schaetzen",
  "frage": "„Last Christmas“ erschien im Dezember 1984. Wie viele Jahre dauerte es bis zur Nummer 1 in Großbritannien?",
  "einheit": "Jahre",
  "wert": 36,
  "info": "Erst am Neujahrstag 2021 stand Wham! ganz oben. 1984 blockierte Band Aid den Platz.",
  "tipp": "Zwischen 5 und 45 Jahren.",
  "falsch": 19
 },
 {
  "typ": "raten",
  "frage": "Beim Dreh von „Drei Haselnüsse für Aschenbrödel“ stank der Kunstschnee fürchterlich. Woraus war er?",
  "loesung": "Fischmehl",
  "ok": [
   "fisch"
  ],
  "info": "In Böhmen fehlte der Schnee. Also streute das Team Fischmehl, und der Geruch blieb allen in Erinnerung.",
  "tipp": "Es riecht nach Hafen und landet sonst im Tierfutter.",
  "stups": "Fischmehl",
  "falsch": "Plastikflocken"
 },
 {
  "typ": "schaetzen",
  "frage": "In welchem Jahr wurde der erste Weihnachtstag in Schottland zum gesetzlichen Feiertag?",
  "einheit": "",
  "wert": 1958,
  "jahr": true,
  "info": "Erst 1958. Die Reformation hatte das Fest verdrängt, gefeiert wurde Silvester.",
  "tipp": "Zwischen 1900 und 1980.",
  "falsch": 1891
 },
 {
  "typ": "raten",
  "frage": "In katalanischen Weihnachtskrippen hockt traditionell ein Mann versteckt in der Ecke. Was macht er da?",
  "loesung": "Er macht sein großes Geschäft",
  "ok": [
   "kack",
   "kaka",
   "scheiss",
   "notdurft",
   "toilette",
   "stuhlgang",
   "sein geschaft",
   "grosses geschaft",
   "grosse geschaft",
   "aufs klo",
   "auf klo",
   "auf dem klo",
   "einen haufen",
   "hose runter",
   "hosen runter"
  ],
  "info": "Der „Caganer“ düngt die Erde und soll so Glück fürs neue Jahr bringen. Es gibt ihn auch als Angela Merkel und Barack Obama.",
  "tipp": "Seine Hose ist heruntergelassen.",
  "stups": "*Das derbe Wort dafür beginnt mit K und hat 6 Buchstaben.",
  "falsch": "Er schläft seinen Rausch aus"
 },
 // Ab hier nur im Max-Modus
 {
  "typ": "raten",
  "frage": "Am 3. Dezember 1992 ging in England die erste SMS der Welt raus. Was stand drin?",
  "loesung": "Merry Christmas",
  "ok": [
   "merry",
   "christmas",
   "weihnacht"
  ],
  "info": "Der Programmierer Neil Papworth, damals 22, schickte sie an seinen Kollegen Richard Jarvis.",
  "tipp": "Es war Dezember. Zwei englische Wörter, die auf Millionen Karten stehen.",
  "stups": "Merry Christmas",
  "falsch": "Hello World"
 },
 {
  "typ": "schaetzen",
  "frage": "1939 verschenkte das US-Kaufhaus Montgomery Ward erstmals das Heft über Rudolph mit der roten Nase. Wie viele Exemplare waren es im ersten Jahr?",
  "einheit": "Millionen",
  "wert": 2.4,
  "info": "2,4 Millionen Hefte gingen gratis an Kinder. Das berühmte Lied kam erst zehn Jahre später.",
  "tipp": "Zwischen 1 und 10 Millionen.",
  "falsch": 7.5
 },
 {
  "typ": "raten",
  "frage": "Welche Disney-Figur schauen Millionen Schweden jedes Jahr an Heiligabend um 15 Uhr im Fernsehen?",
  "loesung": "Donald Duck",
  "ok": [
   "donald",
   "kalle anka"
  ],
  "info": "In Schweden heißt er Kalle Anka. Die Sendung läuft seit 1960, im Jahr 2020 sahen über 4,5 Millionen zu.",
  "tipp": "Er trägt einen Matrosenanzug und keine Hose.",
  "stups": "Donald Duck",
  "falsch": "Micky Maus"
 },
 {
  "typ": "raten",
  "frage": "Was werfen ledige Frauen in Tschechien nach altem Weihnachtsbrauch hinter sich, um zu erfahren, ob sie bald heiraten?",
  "loesung": "Einen Schuh",
  "ok": [
   "schuh",
   "pantoffel",
   "stiefel",
   "latsche",
   "sandale"
  ],
  "info": "Zeigt die Spitze zur Tür, steht eine Hochzeit bevor. Zeigt sie ins Zimmer, dauert es noch mindestens ein Jahr.",
  "tipp": "Man zieht es aus, bevor man es wirft.",
  "stups": "Schuh",
  "falsch": "Einen Tannenzapfen"
 },
 {
  "typ": "schaetzen",
  "frage": "1659 verbot die Kolonie Massachusetts das Weihnachtsfest. Wie viele Schilling Strafe kostete das Feiern?",
  "einheit": "Schilling",
  "wert": 5,
  "info": "Den strengen Puritanern war das Fest ein Dorn im Auge. Erst 1681 fiel das Verbot auf Druck aus London.",
  "tipp": "Zwischen 1 und 20.",
  "falsch": 12
 },
 {
  "typ": "raten",
  "frage": "Welche Stadt schenkt London jedes Jahr den Weihnachtsbaum für den Trafalgar Square?",
  "loesung": "Oslo",
  "ok": [
   "oslo"
  ],
  "info": "Seit 1947 bedankt sich Oslo so für die britische Hilfe im Zweiten Weltkrieg. Norwegens König lebte damals im Londoner Exil.",
  "tipp": "Es ist eine Hauptstadt in Skandinavien.",
  "stups": "Oslo",
  "falsch": "Stockholm"
 },
 {
  "typ": "schaetzen",
  "frage": "Im schwedischen Gävle steht jeden Advent ein riesiger Ziegenbock aus Stroh. Wie viele der 60 Böcke von 1966 bis 2025 sind abgebrannt?",
  "einheit": "Böcke",
  "wert": 30,
  "info": "Rund die Hälfte ging in Flammen auf, meist durch Brandstiftung. Schon der allererste brannte in der Silvesternacht.",
  "tipp": "Zwischen 20 und 55.",
  "falsch": 44
 },
 {
  "typ": "raten",
  "frage": "Welches berühmte Kinderbuch schrieb und zeichnete ein Frankfurter Arzt 1844 als Weihnachtsgeschenk für seinen dreijährigen Sohn?",
  "loesung": "Der Struwwelpeter",
  "ok": [
   "struw",
   "strubbel",
   "strubel",
   "struvel"
  ],
  "info": "Heinrich Hoffmann machte das Buch für seinen Sohn Carl. 1845 erschien es im Druck, zunächst unter falschem Namen.",
  "tipp": "Die Titelfigur war lange nicht beim Friseur.",
  "stups": "Struwwelpeter",
  "falsch": "Max und Moritz"
 },
 {
  "typ": "raten",
  "frage": "In Wales zieht zur Weihnachtszeit die „Mari Lwyd“ singend von Tür zu Tür. Was trägt die Gestalt als Kopf?",
  "loesung": "Einen Pferdeschädel",
  "ok": [
   "pferd",
   "stute",
   "gaul"
  ],
  "info": "An der Tür gibt es ein Reimduell mit den Bewohnern. Gewinnt die Mari, darf sie mit ihrem Gefolge hinein.",
  "tipp": "Er stammt von einem Tier, auf dem man reiten kann.",
  "stups": "Pferdeschädel",
  "falsch": "Einen Widderschädel"
 },
 {
  "typ": "schaetzen",
  "frage": "Wie oft hat sich Bing Crosbys „White Christmas“ laut Guinness-Buch schätzungsweise verkauft?",
  "einheit": "Millionen",
  "wert": 50,
  "info": "Rund 50 Millionen Mal. Damit ist es die meistverkaufte Single der Welt.",
  "tipp": "Zwischen 10 und 200 Millionen.",
  "falsch": 120
 },
 {
  "typ": "raten",
  "frage": "Zu welchem Staat gehört die Weihnachtsinsel im Indischen Ozean?",
  "loesung": "Zu Australien",
  "ok": [
   "austral"
  ],
  "info": "Ein englischer Kapitän kam am 25. Dezember 1643 vorbei, daher der Name. Berühmt ist sie für Millionen roter Krabben.",
  "tipp": "Dort leben auch Kängurus.",
  "stups": "Australien",
  "falsch": "Zu Indonesien"
 },
 {
  "typ": "schaetzen",
  "frage": "In welchem Jahr hing in Hamburg der erste Adventskranz?",
  "einheit": "",
  "wert": 1839,
  "jahr": true,
  "info": "Der Theologe Johann Hinrich Wichern bastelte ihn für die Kinder im Rauhen Haus. Er hatte für jeden Tag bis Heiligabend eine Kerze.",
  "tipp": "Zwischen 1750 und 1860.",
  "falsch": 1788
 },
 {
  "typ": "raten",
  "frage": "„Stille Nacht“ erklang an Heiligabend 1818 zum ersten Mal, in Oberndorf bei Salzburg. Welches Instrument begleitete den Gesang?",
  "loesung": "Eine Gitarre",
  "ok": [
   "gitar",
   "guitar"
  ],
  "info": "Joseph Mohr spielte und sang Tenor, Franz Xaver Gruber den Bass. Die Geschichte von den Mäusen in der Orgel gilt als Legende.",
  "tipp": "Es hat Saiten und passt an jedes Lagerfeuer.",
  "stups": "Gitarre",
  "falsch": "Eine Orgel"
 },
 {
  "typ": "raten",
  "frage": "In welchem Monat beginnt auf den Philippinen die Weihnachtszeit?",
  "loesung": "Im September",
  "ok": [
   "sept"
  ],
  "info": "Sie dauert alle Monate, die auf „ber“ enden. Ab dann laufen Weihnachtslieder in den Einkaufszentren.",
  "tipp": "Bei uns ist da gerade noch Spätsommer.",
  "stups": "September",
  "falsch": "Im Oktober"
 },
 {
  "typ": "schaetzen",
  "frage": "Auf Island bringt nicht ein Weihnachtsmann die Geschenke, dort kommt eine ganze Bande von Weihnachtsgesellen. Wie viele sind es?",
  "einheit": "Gesellen",
  "wert": 13,
  "info": "Ab dem 12. Dezember kommt jede Nacht einer. Sie heißen zum Beispiel Türzuschläger, Wurststibitzer und Fenstergucker.",
  "tipp": "Zwischen 3 und 16.",
  "falsch": 9
 },
 {
  "typ": "raten",
  "frage": "Was können Tiere nach einer polnischen Legende an Heiligabend um Mitternacht?",
  "loesung": "Sprechen",
  "ok": [
   "sprech",
   "sprach",
   "reden",
   "plauder",
   "unterhalten",
   "quatschen",
   "quasseln"
  ],
  "info": "Lauschen sollte man lieber nicht. Manche erzählen, wer sie hört, habe nicht mehr lange zu leben.",
  "tipp": "Papageien können es ein bisschen, auch im Juli.",
  "stups": "Sprechen",
  "falsch": "Fliegen"
 },
 {
  "typ": "schaetzen",
  "frage": "Im Dezember 1843 erschien „Eine Weihnachtsgeschichte“ von Charles Dickens. Wie viele Exemplare hatte die erste Auflage?",
  "einheit": "Exemplare",
  "wert": 6000,
  "info": "Am 19. Dezember kamen die 6.000 Bücher heraus, an Heiligabend waren sie ausverkauft.",
  "tipp": "Zwischen 1.000 und 8.000.",
  "falsch": 2500
 },
 {
  "typ": "raten",
  "frage": "In welcher italienischen Stadt liegen die Gebeine des heiligen Nikolaus?",
  "loesung": "In Bari",
  "ok": [
   "bari"
  ],
  "info": "Seeleute aus Bari holten sie 1087 aus Myra in der heutigen Türkei. Ob das Rettung oder Raub war, ist bis heute umstritten.",
  "tipp": "Eine Hafenstadt in Apulien, am Absatz des Stiefels.",
  "stups": "Bari",
  "falsch": "In Neapel"
 },
 {
  "typ": "schaetzen",
  "frage": "1730 ließ August der Starke in Sachsen einen Riesenstollen backen. Wie viele Kilogramm wog er?",
  "einheit": "Kilogramm",
  "wert": 1800,
  "info": "Rund 1,8 Tonnen. Hofbäcker Johann Andreas Zacharias buk ihn für ein gewaltiges Fest bei Zeithain.",
  "tipp": "Zwischen 500 und 5.000.",
  "falsch": 3200
 },
 {
  "typ": "raten",
  "frage": "Bei der spanischen Weihnachtslotterie liest niemand die Gewinnzahlen einfach vor. Was machen Schulkinder stattdessen damit?",
  "loesung": "Sie singen sie",
  "ok": [
   "sing",
   "sang",
   "gesung"
  ],
  "info": "Die Kinder der Madrider Schule San Ildefonso singen jede Zahl und jeden Gewinn. Das dauert stundenlang.",
  "tipp": "Ein Chor macht es auch.",
  "stups": "Singen",
  "falsch": "Sie trommeln sie"
 }
];
