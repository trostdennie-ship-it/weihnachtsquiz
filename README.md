# Weihnachtsquiz

Quiz für mehrere Handys, ohne Server und ohne Moderation. Die Handys gleichen sich verschlüsselt über öffentliche MQTT-Dienste ab. Der Schlüssel steckt nur im Rundenlink. QR-Code: qrcode-generator von Kazuhiko Arase (MIT).

Zwei Modi: Standard mit 15 Fragen, Max mit 35. Es gibt drei Joker (Hinweis, Halbe-halbe, Anstupser), im Standard jeden einmal, im Max jeden zweimal. Der Modus steckt im Rundenlink (`#max-…`). Bei Änderungen an CSS oder JS die Zahl hinter `?v=` in index.html erhöhen, sonst zeigen Handys noch die alte Fassung.
