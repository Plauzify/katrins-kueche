# Katrins Küche

Eine mobile Familienküche mit Rezepten, Wochenplan und geteilter Einkaufsliste.

[Zur Webapp](https://plauzify.github.io/katrins-kueche/)

## Betrieb

React, Vite, TypeScript und Supabase. GitHub Pages veröffentlicht den Ordner `docs` auf `main`. Mit Node 24 lokal `npm ci`, `npm test`, `npm run build` und `npm run preview` ausführen. Die App liegt unter `/katrins-kueche/`.

Die Oberfläche ist öffentlich. Supabase Auth übernimmt die Anmeldung. Die Anwendung leitet intern eine technische Kennung aus dem Benutzernamen ab. Der Publishable Key allein berechtigt zu keinem Zugriff auf die Liste.

Die Datenbank prüft per Row Level Security, ob die ID des angemeldeten Kontos einen der vier Plätze in `family_members` belegt. Nur die Administration kann Plätze vergeben. Bei Verlust eines Zugangs zuerst den Platz entfernen und die Sitzung widerrufen. Private Konfiguration, Passwörter und Benutzerdaten gehören nicht ins Repository.

Eine Anmeldung bleibt auf dem Gerät gespeichert. Auf gemeinsam genutzten Geräten über „Meine Familie“ abmelden. Realtime signalisiert Änderungen, zusätzlich liest die App beim Zurückkehren und alle 30 Sekunden den aktuellen Stand. Schreiben erfordert eine Internetverbindung.

Illustrationen von Microsoft Fluent Emoji, Lizenz in public/LICENSE.txt.
