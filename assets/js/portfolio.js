(() => {
  'use strict';

  const player = document.querySelector('.ipod');
  if (!player) return;

  const settings = window.SITE?.lastfm;
  const read = id => document.getElementById(id);
  const buttons = [...document.querySelectorAll('[data-music]')];

  if (!settings?.anzeigen || !settings.apiKey) {
    read('track-title').textContent = settings?.anzeigen ? 'Last.fm einrichten' : 'Musik auf Pause';
    read('track-artist').textContent = settings?.anzeigen ? 'API-Schlüssel fehlt noch' : '';
    read('music-bottom').textContent = settings?.benutzer || 'Mein Soundtrack';
    buttons.forEach(button => { button.disabled = true; });
    return;
  }

  let tracks = [];
  let selectedTrack = 0;
  let isLoading = false;

  function showTrack() {
    const track = tracks[selectedTrack];
    if (!track) return;

    read('music-state').textContent = track['@attr']?.nowplaying === 'true'
      ? 'Jetzt läuft'
      : 'Zuletzt gehört';
    read('track-title').textContent = track.name;
    read('track-artist').textContent = typeof track.artist === 'object'
      ? track.artist['#text'] || ''
      : track.artist || '';
    read('music-bottom').textContent = typeof track.album === 'object'
      ? track.album['#text'] || ''
      : track.album || '';

    const link = read('track-link');
    link.href = /^https:\/\//.test(track.url)
      ? track.url
      : `https://www.last.fm/user/${encodeURIComponent(settings.benutzer)}`;

    const coverUrl = track.image?.slice().reverse().find(image => image['#text'])?.['#text'];
    const cover = read('cover');
    cover.replaceChildren('♫');
    if (coverUrl && /^https:\/\//.test(coverUrl)) {
      const image = new Image();
      image.alt = 'Albumcover';
      image.src = coverUrl;
      image.onerror = () => cover.replaceChildren('♫');
      cover.replaceChildren(image);
    }

    document.querySelector('[data-music="older"]').disabled = selectedTrack >= tracks.length - 1;
    document.querySelector('[data-music="newer"]').disabled = selectedTrack === 0;
  }

  async function loadTracks() {
    if (isLoading) return;
    isLoading = true;
    const refreshButton = document.querySelector('[data-music="refresh"]');
    refreshButton.disabled = true;

    try {
      const endpoint = new URL('https://ws.audioscrobbler.com/2.0/');
      endpoint.search = new URLSearchParams({
        method: 'user.getrecenttracks',
        user: settings.benutzer,
        api_key: settings.apiKey,
        format: 'json',
        limit: '10'
      });
      const response = await fetch(endpoint, { signal: AbortSignal.timeout(12000) });
      if (!response.ok) throw new Error('Last.fm ist gerade nicht erreichbar.');

      const data = await response.json();
      if (data.error) throw new Error('Last.fm hat einen Fehler gemeldet.');
      tracks = Array.isArray(data.recenttracks?.track) ? data.recenttracks.track : [];
      selectedTrack = 0;

      if (tracks.length) {
        showTrack();
      } else {
        read('track-title').textContent = 'Noch ganz still';
        read('track-artist').textContent = 'Keine Titel gefunden';
      }
    } catch {
      read('music-state').textContent = 'Musik · offline';
      if (!tracks.length) {
        read('track-title').textContent = 'Kurz auf Pause';
        read('track-artist').textContent = 'Last.fm gerade nicht erreichbar';
      }
    } finally {
      isLoading = false;
      refreshButton.disabled = false;
    }
  }

  buttons.forEach(button => button.addEventListener('click', () => {
    switch (button.dataset.music) {
      case 'refresh':
        loadTracks();
        break;
      case 'older':
        if (selectedTrack < tracks.length - 1) {
          selectedTrack++;
          showTrack();
        }
        break;
      case 'newer':
        if (selectedTrack > 0) {
          selectedTrack--;
          showTrack();
        }
        break;
      case 'profile':
        window.open(`https://www.last.fm/user/${encodeURIComponent(settings.benutzer)}`, '_blank', 'noopener,noreferrer');
        break;
      case 'track':
        window.open(read('track-link').href, '_blank', 'noopener,noreferrer');
        break;
    }
  }));

  loadTracks();
  window.setInterval(() => {
    if (!document.hidden) loadTracks();
  }, 60000);
})();
