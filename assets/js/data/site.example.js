/* ==========================================================================
   site.js  --  Zentrale Angaben über dich
   Änderst du hier etwas, ändert es sich überall (Fußzeile, Kontaktseite …).
   ========================================================================== */
window.SITE = {
  // Name, wie er in der Fußzeile und im Impressum auftaucht
  name: 'Simon Passenbrunner',
  rolle: 'Grafikdesign & Illustration',
  ort: '[Dein Ort]',                       // z. B. 'Graz, Österreich'
  seit: '2027',

  // Kontakt
  email: 'deine.adresse@beispiel.at',      // Platzhalter - hier deine echte Adresse
  telefon: '',                             // leer lassen, wenn nicht gewünscht

  // Social Media: Reihenfolge = Reihenfolge auf der Kontaktseite
  // "kurz" = das Kürzel links im Pill-Knopf
  socials: [
    { kurz: 'Mail',      text: 'deine.adresse@beispiel.at',        url: 'mailto:deine.adresse@beispiel.at' },
    { kurz: 'Insta',     text: '@deinname',                        url: 'https://instagram.com/' },
    { kurz: 'LinkedIn',  text: 'linkedin.com/in/deinname',         url: 'https://www.linkedin.com/' },
    { kurz: 'TikTok',    text: '@deinname',                        url: 'https://www.tiktok.com/' },
    { kurz: 'Last.fm',   text: 'last.fm/user/popcornfuzzy',        url: 'https://www.last.fm/user/popcornfuzzy' }
  ],

  // Lebenslauf: Datei in assets/ legen und hier eintragen ('#' = noch kein Link)
  lebenslauf: {
    datei: '#',
    beschriftung: 'Lebenslauf herunterladen (PDF)'
  },

  // Impressum (in Österreich und Deutschland für öffentliche Seiten Pflicht)
  impressum: {
    strasse: '[Straße und Nummer]',
    plz: '[PLZ]',
    ort: '[Ort]',
    land: 'Österreich',
    email: 'deine.adresse@beispiel.at'
  },

  /* ------------------------------------------------------------------------
     Last.fm: "Läuft gerade" in der Ecke.
     apiKey = der öffentliche API-Key deiner Last.fm-App.
     ACHTUNG: Der "shared secret" gehört NIEMALS hierher - der ist geheim!
     siehe tools/lastfm/ (nicht mit auf den Server hochladen)
     ------------------------------------------------------------------------ */
  lastfm: {
    anzeigen: true,
    benutzer: 'popcornfuzzy',
    apiKey: ''
  }
};
