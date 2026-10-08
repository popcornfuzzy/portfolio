# Simons Portfolio

## Wo du Inhalte änderst

Öffne die HTML-Datei der Seite, die du bearbeiten willst. Dort fügst du deine Inhalte an der markierten Stelle innerhalb von `<main>` ein. Texte, Abschnitte und Bilder gehören direkt in diese HTML-Datei.

| Seite | Datei |
| --- | --- |
| Startseite | `index.html` |
| About me | `about.html` |
| Arbeiten | `work/index.html` |
| Kontakt | `contact.html` |

Zum Beispiel:

```html
<main id="content">
  <section>
    <h1>Über mich</h1>
    <p>Hier schreibst du deinen Text.</p>
    <img src="assets/img/mein-foto.jpg" alt="Simon in seinem Atelier">
  </section>
</main>
```

Lege eigene Bilder in `assets/img/` und verwende ihren Namen im `src`-Attribut. Die Navigation steht ebenfalls als normales HTML in jeder Seite. Der iPod steht nur in `index.html`. Den Titel in der Mitte änderst du dort im `<h1 class="home-title">`.

## Welche Dateien machen was?

- HTML-Dateien enthalten den sichtbaren Aufbau und die Inhalte jeder Seite.
- `assets/css/portfolio.css` bestimmt Farben, Schrift, Abstände und iPod-Design.
- `assets/js/portfolio.js` bedient den iPod und lädt die Last.fm-Titel. Dort kommen keine Seiteninhalte hinein.
- `assets/js/config.js` enthält lokale Last.fm-Einstellungen und bleibt privat.
- `assets/js/config.example.js` ist eine leere Vorlage für diese Einstellungen.
- `assets/img/` enthält Website-Symbol und iPod-Bilder.
- `assets/fonts/` enthält die Titelschrift Dela Gothic One und ihre freie Lizenz.
- `_archive/` enthält ältere Entwürfe als lokale Sicherung.

## Last.fm einrichten

Falls `assets/js/config.js` noch nicht existiert, kopiere `config.example.js` und nenne die Kopie `config.js`. Trage dort deinen Last.fm-API-Schlüssel ein. Die private Datei wird nicht auf GitHub hochgeladen.

## Website ansehen

Im Projektordner einen lokalen Server starten:

```sh
python3 -m http.server 4321 --bind 127.0.0.1
```

Dann http://127.0.0.1:4321/index.html öffnen.
