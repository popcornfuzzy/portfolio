# Simon Passenbrunner — Portfolio

Minimal static portfolio: folder-tab header, an off-white / off-black background following the browser's color scheme, and a Last.fm iPod using the original device image.

## Local setup

1. Copy `assets/js/data/site.example.js` to `assets/js/data/site.js`.
2. Set your Last.fm API key and username in the local configuration.
3. Start a local server from the project folder:

   ```sh
   python3 -m http.server 4321 --bind 127.0.0.1
   ```

4. Open http://127.0.0.1:4321/index.html.

The local configuration is ignored by Git. Last.fm's API key is used by the browser, so a deployed frontend exposes that key to visitors. Never place a Last.fm shared secret or other private credential in this configuration.

## iPod

The screen displays listening status, cover, song, artist and album. The click wheel opens the Last.fm profile, browses the ten most recent tracks, opens the selected track or refreshes the data. The widget refreshes every minute while the page is visible. It does not play audio.

## Files

- `assets/css/portfolio.css`: layout, header, light/dark mode and iPod appearance.
- `assets/js/portfolio.js`: navigation and Last.fm functionality.
- `assets/js/data/site.example.js`: configuration template without an API key.
- `assets/img/ipod.png` and `ipod-mask.svg`: original housing and silhouette mask.

Only the current website is tracked. Previous designs, source artwork and private helper files remain local and are excluded by `.gitignore`.
