(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Sticky header: compact once the page scrolls. */
  const header = document.querySelector('.site-header');
  if (header) {
    const setStuck = () => header.classList.toggle('is-stuck', window.scrollY > 14);
    setStuck();
    window.addEventListener('scroll', setStuck, { passive: true });
  }

  /* Poster lightbox */
  const lightbox = document.querySelector('[data-lightbox]');
  if (lightbox) {
    const slot = lightbox.querySelector('[data-lightbox-poster]');
    const titleEl = lightbox.querySelector('[data-lightbox-title]');
    const descEl = lightbox.querySelector('[data-lightbox-desc]');
    const closeBtn = lightbox.querySelector('[data-lightbox-close]');
    let lastTrigger = null;

    document.querySelectorAll('.poster-button').forEach(button => {
      button.addEventListener('click', () => {
        const media = button.querySelector('img, .poster');
        if (!media) return;
        const clone = media.cloneNode(true);
        clone.removeAttribute('loading');
        slot.replaceChildren(clone);
        titleEl.textContent = button.dataset.posterTitle || '';
        descEl.textContent = button.dataset.posterDesc || '';
        lastTrigger = button;
        if (typeof lightbox.showModal === 'function') {
          lightbox.showModal();
          closeBtn.focus();
          document.documentElement.style.overflow = 'hidden';
        }
      });
    });

    const close = () => {
      if (typeof lightbox.close === 'function') lightbox.close();
    };

    closeBtn.addEventListener('click', close);
    lightbox.addEventListener('click', event => {
      if (event.target === lightbox) close();
    });
    lightbox.addEventListener('close', () => {
      document.documentElement.style.overflow = '';
      if (lastTrigger) lastTrigger.focus();
    });
  }

  /* Films: start muted and loop; a sound toggle is optional. */
  document.querySelectorAll('[data-film]').forEach(film => {
    const video = film.querySelector('video');
    if (!video) return;

    video.muted = true;
    const play = () => {
      video.play().catch(() => {});
    };
    play();

    const button = film.querySelector('[data-sound]');
    if (!button) return;

    button.addEventListener('click', () => {
      video.muted = !video.muted;
      if (!video.muted) {
        video.currentTime = 0;
        play();
      }
      button.textContent = video.muted ? 'Ton an' : 'Ton aus';
      button.setAttribute('aria-label', video.muted ? 'Ton einschalten' : 'Ton ausschalten');
    });
  });

  if (reduceMotion) {
    document.querySelectorAll('video').forEach(video => {
      video.pause();
      video.removeAttribute('autoplay');
    });
  }

  /* iPod in the footer: last tracks on the click wheel. */
  const ipod = document.querySelector('[data-ipod]');
  if (ipod) {
    const toggle = ipod.querySelector('[data-ipod-toggle]');
    const setOpen = open => {
      ipod.classList.toggle('is-open', open);
      if (toggle) toggle.setAttribute('aria-expanded', String(open));
    };

    if (toggle) {
      toggle.addEventListener('click', () => {
        setOpen(!ipod.classList.contains('is-open'));
      });
    }
    document.addEventListener('click', event => {
      if (!ipod.contains(event.target)) setOpen(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') setOpen(false);
    });

    const settings = window.SITE?.lastfm;
    const state = ipod.querySelector('[data-ipod-state]');
    const cover = ipod.querySelector('[data-ipod-cover]');
    const title = ipod.querySelector('[data-ipod-title]');
    const artist = ipod.querySelector('[data-ipod-artist]');
    const bottom = ipod.querySelector('[data-ipod-bottom]');
    const link = ipod.querySelector('[data-ipod-link]');
    const prev = ipod.querySelector('[data-ipod-action="older"]');
    const next = ipod.querySelector('[data-ipod-action="newer"]');
    const refresh = ipod.querySelector('[data-ipod-action="refresh"]');

    let tracks = [];
    let index = 0;
    let loading = false;

    const idle = (message, sub = '') => {
      state.textContent = 'LAST.FM';
      title.textContent = message;
      artist.textContent = sub;
      bottom.textContent = settings?.benutzer || 'Zuletzt gehört';
    };

    const render = () => {
      const track = tracks[index];
      if (!track) return;
      const isNowPlaying = track['@attr']?.nowplaying === 'true';
      state.textContent = isNowPlaying ? 'Jetzt läuft' : 'Zuletzt gehört';
      title.textContent = track.name || 'Ohne Titel';
      artist.textContent = typeof track.artist === 'object'
        ? track.artist['#text'] || ''
        : track.artist || '';

      const album = typeof track.album === 'object' ? track.album['#text'] : track.album;
      bottom.textContent = album || 'Zuletzt gehört';

      link.href = /^https:\/\//.test(track.url)
        ? track.url
        : `https://www.last.fm/user/${encodeURIComponent(settings.benutzer)}`;

      cover.replaceChildren('♫');
      const coverUrl = track.image?.slice().reverse().find(image => image['#text'])?.['#text'];
      if (coverUrl && /^https:\/\//.test(coverUrl)) {
        const image = new Image();
        image.alt = '';
        image.src = coverUrl;
        image.onerror = () => cover.replaceChildren('♫');
        cover.replaceChildren(image);
      }

      prev.disabled = index >= tracks.length - 1;
      next.disabled = index === 0;
    };

    const load = async () => {
      if (loading) return;
      loading = true;
      if (refresh) refresh.disabled = true;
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
        if (!response.ok) throw new Error('Last.fm offline');
        const data = await response.json();
        if (data.error) throw new Error('Last.fm error');

        tracks = Array.isArray(data.recenttracks?.track) ? data.recenttracks.track : [];
        index = 0;
        if (tracks.length) {
          render();
        } else {
          idle('Noch ganz still', 'Keine Titel gefunden');
        }
      } catch {
        if (!tracks.length) idle('Kurz auf Pause', 'Last.fm nicht erreichbar');
      } finally {
        loading = false;
        if (refresh) refresh.disabled = false;
      }
    };

    if (!settings?.anzeigen || !settings.apiKey) {
      idle('Musik auf Pause', 'Kein Schlüssel hinterlegt');
    } else {
      ipod.querySelectorAll('[data-ipod-action]').forEach(button => {
        button.addEventListener('click', () => {
          switch (button.dataset.ipodAction) {
            case 'refresh':
              load();
              break;
            case 'older':
              if (index < tracks.length - 1) {
                index += 1;
                render();
              }
              break;
            case 'newer':
              if (index > 0) {
                index -= 1;
                render();
              }
              break;
            case 'profile':
              window.open(`https://www.last.fm/user/${encodeURIComponent(settings.benutzer)}`, '_blank', 'noopener,noreferrer');
              break;
            case 'track':
              window.open(link.href, '_blank', 'noopener,noreferrer');
              break;
          }
        });
      });

      load();
      window.setInterval(() => {
        if (!document.hidden) load();
      }, 60000);
    }
  }

  /* Motion layer. Content stays readable without GSAP or with reduced motion. */
  if (reduceMotion || !window.gsap) {
    root.classList.remove('js');
    return;
  }

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
  gsap.set('.wordmark, .site-header .tab', { opacity: 0 });

  if (document.querySelector('.hero-title')) {
    gsap.set('.hero-title .line > span', { yPercent: 112, y: 0 });
    gsap.set('.hero-lead, .hero-side', { opacity: 0 });

    intro
      .to('.hero-title .line > span', { yPercent: 0, duration: 1.15, stagger: 0.09 }, 0.02)
      .to('.hero-lead', { opacity: 1, duration: 0.9 }, 0.42)
      .to('.hero-side', { opacity: 1, duration: 0.9 }, 0.55)
      .to('.wordmark', { opacity: 1, duration: 0.6 }, 0.08)
      .to('.site-header .tab', { opacity: 1, duration: 0.7, stagger: 0.05 }, 0.18);
  } else {
    intro
      .to('.wordmark', { opacity: 1, duration: 0.6 }, 0.05)
      .to('.site-header .tab', { opacity: 1, duration: 0.7, stagger: 0.05 }, 0.1);

    const title = document.querySelector('.project-title, .contact-title, .plain-title');
    if (title) {
      gsap.from(title, { y: 42, autoAlpha: 0, duration: 1.05, ease: 'expo.out' }, 0.18);
    }
  }

  /* Scrolling ticker */
  const ticker = document.querySelector('.ticker-track');
  if (ticker) {
    gsap.to(ticker, { xPercent: -50, duration: 26, ease: 'none', repeat: -1 });
  }

  /* Section entrances, once each. */
  const grouped = new Set();
  document.querySelectorAll('[data-reveal-group] .reveal').forEach(element => grouped.add(element));

  document.querySelectorAll('[data-reveal-group]').forEach(group => {
    const items = group.querySelectorAll('.reveal');
    if (!items.length) return;
    gsap.fromTo(items,
      { y: 34, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 1,
        ease: 'expo.out',
        stagger: 0.09,
        scrollTrigger: { trigger: group, start: 'top 86%', once: true }
      });
  });

  document.querySelectorAll('.reveal').forEach(element => {
    if (grouped.has(element)) return;
    gsap.fromTo(element,
      { y: 28, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.95,
        ease: 'expo.out',
        scrollTrigger: { trigger: element, start: 'top 88%', once: true }
      });
  });

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
})();
