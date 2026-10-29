# Simons Portfolio

Ein einfaches, modernes Portfolio: warmes Papier, fast schwarze Schrift und Kaset-Pink als einziger
Akzent. Die Navigation ist eine weiße, segmentierte Leiste mit feiner Kontur; die aktive Seite liegt
als dunkle Fläche darin. Bewegung kommt von GSAP und ScrollTrigger.

## Seiten

| Seite | Datei | Inhalt |
| --- | --- | --- |
| Startseite | `index.html` | Name, Positionierung, ausgewählte Arbeiten, Statement, iPod am Seitenende |
| Arbeiten | `work/index.html` | Übersicht der drei Projekte |
| Drei Plakate | `work/typography.html` | Drei typografische Plakate mit Lightbox |
| Kaset | `work/kaset.html` | App-Projekt: Logo-Animation, Interface, Lyrics-Animation und PDF |
| Bewegte Bilder | `work/video.html` | Drei Filme: Farbverlauf, Kaset-Logo, Lyrics |
| Über mich | `about.html` | Haltung, Schwerpunkte, Ausbildung, Praxis, Software |
| Kontakt | `contact.html` | Große E-Mail-Adresse und Links |
| Impressum | `impressum.html` | Rechtliche Angaben (noch unvollständig) |
| 404 | `404.html` | Fehlerseite |

## Was du noch ersetzen solltest

- **Kaset-Text:** Die Projektbeschreibung ist bewusst Lorem ipsum, bis du den echten Text schreibst.
- **Impressum:** Die vollständigen Angaben gemäß § 5 ECG fehlen noch.
- **Plakate:** Die drei Plakate stammen aus `assets/Typoplakate/Passenbrunner_Simon_Typoplakat.pdf`
  und liegen als Bilder in `assets/img/typoplakate/`. Wenn sich das PDF ändert, rendere die Seiten neu.
- **Lebenslauf:** Die Angaben auf `about.html` stammen aus `Lebenslauf_2025-26.pdf`. Das PDF selbst
  liegt absichtlich nicht im Projekt und wird nicht veröffentlicht.

## Gestaltung

- Farben: `--paper` (#f3f0e9), `--ink` (#141412), `--pink` (#f5326b), `--paper-deep` (#e7e3d7).
- Schriften: Instrument Sans für Überschriften, Text und Interface, Instrument Serif für Zitate.
  Beide liegen lokal in `assets/fonts/`, inklusive Lizenztexten.
- Navigation: eine weiße Leiste mit 1-px-Kontur und sehr weichem Schatten; die aktive Seite ist ein
  dunkler, eingelassener Tab. Kein Akzentpunkt.
- Der Footer ist dunkel und schließt jede Seite. Nur auf der Startseite sitzt rechts unten der iPod.
- Der iPod ist zu zwei Dritteln aus dem Bild geschoben. Beim Hover (oder Fokus/Klick auf „Musik“)
  klappt er mit einer 3D-Drehung heraus. Das Click-Wheel blättert durch die zuletzt gehörten Titel;
  Menü öffnet das Last.fm-Profil, Mitte den aktuellen Titel, unten lädt neu.

## Dateien

- `assets/css/portfolio.css` — das komplette Designsystem, alle Seiten, Navigation, Poster-Galerie,
  Filme und iPod.
- `assets/js/site.js` — GSAP-Animationen, Poster-Lightbox, Film-Loops und die Last.fm-Logik des iPods.
- `assets/js/config.js` — private Last.fm-Einstellungen (nicht versioniert).
- `assets/vendor/gsap/` — GSAP und ScrollTrigger lokal, keine CDN-Abhängigkeit.
- `assets/img/typoplakate/` — die drei aus dem PDF gerenderten Plakate.
- `assets/img/kaset/` — Poster, Interface-Screenshot, Lyrics-Poster und PDF-Vorschau.
- `assets/img/video/` — Posterframe des Farbverlauf-Loops.
- `assets/video/farbverlauf.mp4` — der After-Effects-Loop als browserfreundliches MP4.
- `assets/video/kaset-logo.mp4` — die Kaset-Logoanimation, komprimiert fürs Web.
- `assets/video/kaset-lyrics.mp4` — die Lyrics-Animation, komprimiert fürs Web.
- `assets/Typoplakate/` — Original-PDF mit den drei Plakaten.
- `assets/After effects animations/` — Original: `AE gradient animation.webm` und Thumbnail.
- `assets/Kaset/` — Originaldateien: Logo-Animation, Lyrics-Animation, Interface-Screenshot,
  Logoentwicklung (PDF).
- `_backups/pre-redesign-2026-10-29/` — vollständige Sicherung des alten Stands, zusätzlich als
  `_backups/site-backup-2026-10-29.zip`. Der Ordner ist lokal und wird nicht versioniert.

## Website ansehen

Im Projektordner einen lokalen Server starten:

```sh
python3 -m http.server 4321 --bind 127.0.0.1
```

Dann http://127.0.0.1:4321/index.html öffnen.

Die Seite funktioniert auch ohne JavaScript: Alle Inhalte sind sichtbar, nur die Animationen, die
Lightbox und der iPod bleiben statisch. Bei `prefers-reduced-motion` werden die Videos pausiert und
die Bewegung abgeschaltet.
