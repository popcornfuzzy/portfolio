# Simons Portfolio

Die Website besteht aktuell aus dem Header, einem hellen oder dunklen Hintergrund und dem Last.fm-iPod.

## Welche Datei ist wofür?

| Datei / Ordner | Bedeutung |
| --- | --- |
| `index.html` | Startseite. |
| `about.html` | Seite „About me“. Derzeit noch leer, abgesehen von Header und iPod. |
| `contact.html` | Seite „Contact“. Derzeit noch leer, abgesehen von Header und iPod. |
| `work/index.html` | Seite „Work“. Hier kommen später deine Arbeiten hin. |
| `impressum.html` | Reservierte Seite für Impressum und Datenschutz. |
| `404.html` | Seite für eine nicht gefundene Adresse. |
| `assets/css/portfolio.css` | Das Aussehen: Header, Farben, Abstände und iPod. |
| `assets/js/portfolio.js` | Die Funktionen: Navigation, Musiktitel laden und iPod bedienen. |
| `assets/js/config.js` | Deine lokalen Last.fm-Einstellungen. Bleibt auf deinem Computer. |
| `assets/js/config.example.js` | Vorlage der Einstellungen für neue Kopien des Projekts. |
| `assets/img/` | Genau drei benötigte Bilder: Website-Symbol, iPod und seine Außenkontur. |
| `_archive/` | Alte, unbenutzte Dateien als lokale Sicherung. Gehört nicht zur Website und wird nicht hochgeladen. |
| `.git/` | GitHub-Versionsverwaltung. Wird von Git und GitHub Desktop verwaltet. |
| `.gitignore` | Legt fest, welche lokalen Dateien nicht auf GitHub kommen. |

**Du musst nicht alle Dateien bearbeiten.** Für das Design ist `portfolio.css` zuständig, für die Funktionen `portfolio.js` und für Last.fm `config.js`.

## Website ansehen

Im Projektordner einen lokalen Server starten:

```sh
python3 -m http.server 4321 --bind 127.0.0.1
```

Dann http://127.0.0.1:4321/index.html öffnen.

## Last.fm einrichten

In `assets/js/config.js` steht dein Last.fm-Benutzername. Ergänze dort den API-Schlüssel bei `apiKey`. Nach dem Klonen kannst du die Datei aus `config.example.js` kopieren. Ohne Schlüssel zeigt der iPod einen Einrichtungshinweis.

Der iPod zeigt Cover, Titel, Künstler, Album und Hörstatus. Das Click Wheel blättert durch die zehn letzten Titel, öffnet Profil und Titel oder aktualisiert die Anzeige. Er spielt keine Musik ab.

`config.js` wird nicht auf GitHub hochgeladen. Bei einer Veröffentlichung der Website ist ein im Browser verwendeter API-Schlüssel für Besucher einsehbar. Ein Last.fm Shared Secret gehört niemals in diese Datei.
