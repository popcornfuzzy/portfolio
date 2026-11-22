(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Sticky header: a hairline appears once the page scrolls. */
  const header = document.querySelector('.site-header');
  if (header) {
    const setStuck = () => header.classList.toggle('is-stuck', window.scrollY > 12);
    setStuck();
    window.addEventListener('scroll', setStuck, { passive: true });
  }

  /* Leaving the page: fade the view and let the chosen poster expand. */
  const leaveTo = (href, event) => {
    if (!href || reduceMotion) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (typeof event.button === 'number' && event.button > 0) return;
    event.preventDefault();
    document.body.classList.add('is-leaving');
    window.setTimeout(() => {
      window.location.href = href;
    }, 380);
  };

  /* Poster carousel */
  document.querySelectorAll('[data-carousel]').forEach(carousel => {
    const track = carousel.querySelector('[data-carousel-track]');
    const stage = carousel.querySelector('.carousel-stage');
    const slides = Array.from(carousel.querySelectorAll('[data-slide]'));
    if (!track || slides.length < 2) return;

    const gsap = window.gsap;
    const useGsap = Boolean(gsap) && !reduceMotion;

    const scope = carousel.closest('.hero-carousel, .work-page');
    const titleEl = scope ? scope.querySelector('[data-carousel-title]') : null;
    const metaEl = scope ? scope.querySelector('[data-carousel-meta]') : null;
    const countEl = scope ? scope.querySelector('[data-carousel-count]') : null;

    let index = 0;
    let startX = null;
    let swiped = false;

    if (useGsap) track.style.transition = 'none';

    const render = () => {
      slides.forEach((slide, i) => {
        slide.classList.toggle('is-current', i === index);
        if (i === index) slide.removeAttribute('tabindex');
        else slide.setAttribute('tabindex', '-1');
      });

      const current = slides[index];
      if (titleEl) titleEl.textContent = current.dataset.title || '';
      if (metaEl) metaEl.textContent = current.dataset.meta || '';
      if (countEl) {
        const pad = value => String(value).padStart(2, '0');
        countEl.textContent = `${pad(index + 1)} / ${pad(slides.length)}`;
      }
    };

    /* Fallback without GSAP: a short swing, straight at rest. */
    const swing = (element, from, to) => {
      if (!element || reduceMotion || typeof element.animate !== 'function') return;
      element.animate(
        [
          {
            transform: `rotate(${from}deg) scale(${from === 0 ? 1 : .94})`,
            opacity: from === 0 ? 1 : .3
          },
          {
            transform: `rotate(${to}deg) scale(${to === 0 ? 1 : .94})`,
            opacity: to === 0 ? 1 : .3
          }
        ],
        { duration: 850, easing: 'cubic-bezier(.22, 1, .36, 1)' }
      );
    };

    const go = step => {
      const previous = slides[index];
      index = (index + step + slides.length) % slides.length;
      const current = slides[index];
      render();

      if (useGsap) {
        gsap.to(track, {
          xPercent: -index * 100,
          duration: 1.05,
          ease: 'power3.inOut',
          overwrite: 'auto'
        });

        gsap.to(previous, {
          rotateY: step > 0 ? -26 : 26,
          z: -190,
          scale: .9,
          opacity: 0,
          duration: .9,
          ease: 'power2.in',
          overwrite: 'auto'
        });

        gsap.fromTo(current, {
          rotateY: step > 0 ? 26 : -26,
          z: -230,
          scale: .9,
          opacity: 0
        }, {
          rotateY: 0,
          z: 0,
          scale: 1,
          opacity: 1,
          duration: 1.15,
          ease: 'power4.out',
          delay: .06,
          overwrite: 'auto'
        });
      } else {
        track.style.transform = `translate3d(${-index * 100}%, 0, 0)`;
        swing(previous, 0, step > 0 ? -7 : 7);
        swing(current, step > 0 ? 7 : -7, 0);
      }
    };

    carousel.querySelector('[data-carousel-prev]')?.addEventListener('click', () => go(-1));
    carousel.querySelector('[data-carousel-next]')?.addEventListener('click', () => go(1));

    slides.forEach(slide => {
      slide.addEventListener('click', event => {
        if (swiped) {
          swiped = false;
          event.preventDefault();
          return;
        }
        leaveTo(slide.getAttribute('href'), event);
      });
    });

    carousel.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        go(-1);
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        go(1);
      }
    });

    if (stage) {
      stage.addEventListener('pointerdown', event => {
        if (event.pointerType === 'mouse') return;
        startX = event.clientX;
        swiped = false;
      });

      stage.addEventListener('pointerup', event => {
        if (startX === null) return;
        const delta = event.clientX - startX;
        startX = null;
        if (Math.abs(delta) > 44) {
          swiped = true;
          go(delta > 0 ? -1 : 1);
          window.setTimeout(() => { swiped = false; }, 320);
        }
      });

      stage.addEventListener('pointercancel', () => { startX = null; });

      /* Trackpad: a two-finger horizontal swipe moves one work per gesture.
         Vertical gestures are left to the page, so scrolling still feels normal. */
      let wheelTotal = 0;
      let wheelSpent = false;
      let wheelIdle = 0;

      stage.addEventListener('wheel', event => {
        const { deltaX, deltaY } = event;
        if (Math.abs(deltaX) <= Math.abs(deltaY) || Math.abs(deltaX) < 6) return;

        event.preventDefault();
        wheelTotal += deltaX;

        window.clearTimeout(wheelIdle);
        wheelIdle = window.setTimeout(() => {
          wheelTotal = 0;
          wheelSpent = false;
        }, 160);

        if (wheelSpent || Math.abs(wheelTotal) < 50) return;

        wheelSpent = true;
        go(wheelTotal > 0 ? 1 : -1);
      }, { passive: false });
    }

    /* The whole carousel leans a little toward the pointer. */
    if (useGsap && stage && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const tiltX = gsap.quickTo(track, 'rotationX', { duration: .9, ease: 'power3.out' });
      const tiltY = gsap.quickTo(track, 'rotationY', { duration: .9, ease: 'power3.out' });

      stage.addEventListener('pointermove', event => {
        const box = stage.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - .5;
        const y = (event.clientY - box.top) / box.height - .5;
        tiltY(x * 5);
        tiltX(y * -4);
      });

      stage.addEventListener('pointerleave', () => {
        tiltX(0);
        tiltY(0);
      });
    }

    render();
  });

  /* Index rows use the same quiet page transition. */
  document.querySelectorAll('a[data-transition]').forEach(link => {
    link.addEventListener('click', event => leaveTo(link.getAttribute('href'), event));
  });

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
        const media = button.querySelector('img');
        if (!media || !slot) return;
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

    const unlock = () => {
      document.documentElement.style.overflow = '';
    };

    const close = () => {
      if (typeof lightbox.close === 'function') lightbox.close();
      unlock();
    };

    closeBtn.addEventListener('click', close);
    lightbox.addEventListener('click', event => {
      if (event.target === lightbox) close();
    });
    lightbox.addEventListener('close', () => {
      unlock();
      if (lastTrigger) lastTrigger.focus();
    });
  }

  /* Films: muted loops, optional sound. */
  document.querySelectorAll('[data-film]').forEach(film => {
    const video = film.querySelector('video');
    if (!video) return;

    video.muted = true;
    video.play().catch(() => {});

    const button = film.querySelector('[data-sound]');
    if (!button) return;

    button.addEventListener('click', () => {
      video.muted = !video.muted;
      if (!video.muted) {
        video.currentTime = 0;
        video.play().catch(() => {});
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

  /* Scroll reveals: only armed when JS and motion are available. */
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  if (!reduceMotion && 'IntersectionObserver' in window && revealItems.length) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      });
    }, { threshold: .08, rootMargin: '0px 0px -6% 0px' });

    revealItems.forEach(item => {
      const group = item.closest('[data-reveal-group]');
      if (group) {
        const siblings = Array.from(group.querySelectorAll('.reveal'));
        const order = siblings.indexOf(item);
        if (order > 0) item.style.transitionDelay = `${Math.min(order, 5) * 80}ms`;
      }
      item.classList.add('will-reveal');
      observer.observe(item);
    });
  }

  /* Project titles: split into letters and given an entrance that fits the project. */
  const titleEl = document.querySelector('[data-title-anim]');
  const titleGsap = window.gsap;
  if (titleEl && titleGsap && !reduceMotion && titleEl.textContent.trim()) {
    const label = titleEl.textContent.trim();
    const parts = label.split(/\s+/);
    const chars = [];
    const words = [];

    titleEl.setAttribute('aria-label', label);
    titleEl.textContent = '';

    parts.forEach((word, index) => {
      const wordEl = document.createElement('span');
      wordEl.className = 'title-word';
      wordEl.setAttribute('aria-hidden', 'true');

      Array.from(word).forEach(letter => {
        const charEl = document.createElement('span');
        charEl.className = 'title-char';
        charEl.textContent = letter;
        wordEl.appendChild(charEl);
        chars.push(charEl);
      });

      titleEl.appendChild(wordEl);
      if (index < parts.length - 1) titleEl.appendChild(document.createTextNode(' '));
      words.push(wordEl);
    });

    const entrance = titleGsap.timeline();
    const style = titleEl.dataset.titleAnim;

    if (style === 'kaset') {
      /* Cassette: the letters roll in on the X axis, like tape catching up. */
      entrance.from(chars, {
        rotationX: -88,
        yPercent: 34,
        opacity: 0,
        transformOrigin: '50% 100%',
        transformPerspective: 900,
        duration: 1,
        ease: 'power3.out',
        stagger: .05
      });
    } else if (style === 'plantspot') {
      /* Plants: the letters push up out of the baseline and settle back. */
      entrance.from(chars, {
        yPercent: 58,
        scaleY: .55,
        opacity: 0,
        transformOrigin: '50% 100%',
        duration: 1.05,
        ease: 'back.out(1.8)',
        stagger: .055
      });
    } else if (style === 'typography') {
      /* Type: the words are set from below while the tracking tightens. */
      const size = parseFloat(window.getComputedStyle(titleEl).fontSize) || 100;

      entrance
        .fromTo(titleEl, { letterSpacing: `${(size * .085).toFixed(2)}px` }, {
          letterSpacing: `${(size * -.055).toFixed(2)}px`,
          duration: 1.3,
          ease: 'power2.inOut',
          clearProps: 'letterSpacing'
        }, 0)
        .fromTo(words,
          { yPercent: 92, clipPath: 'inset(100% -10% -14% -10%)' },
          {
            yPercent: 0,
            clipPath: 'inset(-10% -10% -14% -10%)',
            duration: 1.15,
            ease: 'power4.out',
            stagger: .1,
            clearProps: 'clipPath'
          }, 0);
    } else {
      /* Motion: single frames snapping together, from the middle out. */
      entrance.from(chars, {
        yPercent: 30,
        rotation: 8,
        opacity: 0,
        duration: .85,
        ease: 'expo.out',
        stagger: { each: .035, from: 'center' }
      });
    }
  }

  /* Interfaces marked data-scroll-tilt lean back in 3D while they pass the viewport. */
  const tiltStages = Array.from(document.querySelectorAll('[data-scroll-tilt]'));
  if (!reduceMotion && tiltStages.length) {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;

    if (gsap && ScrollTrigger && typeof gsap.matchMedia === 'function') {
      gsap.registerPlugin(ScrollTrigger);

      const motion = gsap.matchMedia();
      motion.add(
        {
          wide: '(min-width: 760px) and (prefers-reduced-motion: no-preference)',
          phone: '(max-width: 759.98px) and (prefers-reduced-motion: no-preference)'
        },
        context => {
          const strength = context.conditions.wide ? 1 : .5;
          const back = 13 * strength;
          const forward = 6 * strength;
          const shrink = .05 * strength;

          tiltStages.forEach(stage => {
            const panel = stage.querySelector('.kaset-ui') || stage;

            /* Scroll range is symmetrical around the panel, so 0deg lands on the viewport centre. */
            gsap.timeline({
              defaults: { ease: 'none' },
              scrollTrigger: {
                trigger: stage,
                start: 'top bottom',
                end: 'bottom top',
                scrub: .55
              }
            })
              .fromTo(panel, { rotateX: back, scale: 1 - shrink }, { rotateX: 0, scale: 1, duration: 1 })
              .to(panel, { rotateX: -forward, scale: 1 - shrink * .6, duration: 1 });
          });
        }
      );
    } else {
      /* Fallback without GSAP: the same mapping, driven by the CSS custom properties. */
      const wide = window.matchMedia('(min-width: 760px)');
      let queued = false;

      const renderTilt = () => {
        queued = false;
        const viewport = window.innerHeight || 1;
        const strength = wide.matches ? 1 : .5;

        tiltStages.forEach(stage => {
          const box = stage.getBoundingClientRect();
          if (box.bottom < -160 || box.top > viewport + 160) return;

          /* +1 below the fold, 0 at the viewport centre, -1 above it. */
          const offset = (box.top + box.height / 2 - viewport / 2) / (viewport * .58);
          const progress = Math.max(-1, Math.min(1, offset));
          const tilt = (progress > 0 ? 13 * progress : 7 * progress) * strength;
          const scale = 1 - Math.abs(progress) * .05 * strength;

          stage.style.setProperty('--kaset-tilt', `${tilt.toFixed(2)}deg`);
          stage.style.setProperty('--kaset-scale', scale.toFixed(4));
        });
      };

      const queueTilt = () => {
        if (queued) return;
        queued = true;
        window.requestAnimationFrame(renderTilt);
      };

      window.addEventListener('scroll', queueTilt, { passive: true });
      window.addEventListener('resize', queueTilt);
      wide.addEventListener('change', queueTilt);
      renderTilt();
    }
  }
  /* Easter egg: a small iPod hides behind the copyright line in the footer.
     Its screen shows the latest Last.fm tracks (settings in assets/js/config.js). */
  const footerNote = document.querySelector('.site-footer span');
  if (footerNote) {
    const wordmark = document.querySelector('a.wordmark');
    const base = wordmark ? (wordmark.getAttribute('href') || '').replace(/index\.html$/, '') : '';
    const settings = window.SITE && window.SITE.lastfm;
    const ready = Boolean(settings && settings.anzeigen !== false && settings.apiKey);

    const egg = document.createElement('div');
    egg.className = 'ipod-egg';
    egg.setAttribute('aria-label', 'Kleiner iPod mit zuletzt gehörter Musik');
    egg.innerHTML = `<div class="ipod-egg-body">
      <img src="${base}assets/img/ipod.png" alt="" aria-hidden="true" width="534" height="272">
      <div class="ipod-egg-display">
        <div class="ipod-egg-top"><span class="ipod-egg-state">Last.fm</span><span class="ipod-egg-count"></span></div>
        <div class="ipod-egg-track">
          <span class="ipod-egg-cover"><span class="ipod-egg-note" aria-hidden="true">♫</span><img alt="" loading="lazy"></span>
          <span class="ipod-egg-copy">
            <span class="ipod-egg-title">Einen Moment …</span>
            <span class="ipod-egg-meta">Musik wird geladen</span>
          </span>
        </div>
        <div class="ipod-egg-bottom"></div>
      </div>
      <button class="ipod-egg-wheel ipod-egg-prev" type="button" aria-label="Älteren Titel anzeigen"></button>
      <button class="ipod-egg-wheel ipod-egg-next" type="button" aria-label="Neueren Titel anzeigen"></button>
      <button class="ipod-egg-wheel ipod-egg-main" type="button" aria-label="Last.fm aktualisieren"></button>
    </div>`;
    document.body.appendChild(egg);

    const find = selector => egg.querySelector(selector);
    const stateEl = find('.ipod-egg-state');
    const countEl = find('.ipod-egg-count');
    const titleEl = find('.ipod-egg-title');
    const metaEl = find('.ipod-egg-meta');
    const bottomEl = find('.ipod-egg-bottom');
    const coverImg = find('.ipod-egg-cover img');

    let tracks = [];
    let index = 0;
    let loadedAt = 0;
    let loading = false;
    let open = false;

    const setCover = url => {
      if (!url) {
        coverImg.removeAttribute('src');
        coverImg.style.visibility = 'hidden';
        return;
      }
      coverImg.style.visibility = 'visible';
      coverImg.onerror = () => { coverImg.style.visibility = 'hidden'; };
      coverImg.src = url;
    };

    const showTrack = () => {
      const track = tracks[index];
      if (!track) {
        stateEl.textContent = 'Last.fm';
        titleEl.textContent = 'Noch ganz still';
        metaEl.textContent = 'Keine Titel gefunden';
        bottomEl.textContent = '';
        countEl.textContent = '';
        setCover('');
        return;
      }

      const artist = typeof track.artist === 'object' ? track.artist['#text'] : track.artist;
      const album = typeof track.album === 'object' ? track.album['#text'] : track.album;
      const nowPlaying = Boolean(track['@attr'] && track['@attr'].nowplaying === 'true');
      const image = Array.isArray(track.image) ? [...track.image].reverse().find(entry => entry && entry['#text']) : null;

      stateEl.textContent = nowPlaying ? 'Jetzt läuft' : 'Zuletzt gehört';
      titleEl.textContent = track.name || 'Unbekannt';
      metaEl.textContent = artist || '';
      bottomEl.textContent = album || '';
      countEl.textContent = `${String(index + 1).padStart(2, '0')} / ${String(tracks.length).padStart(2, '0')}`;
      setCover(image ? image['#text'] : '');
    };

    const loadTracks = async () => {
      if (!ready || loading) return;
      loading = true;

      if (!tracks.length) {
        stateEl.textContent = 'Last.fm';
        titleEl.textContent = 'Einen Moment …';
        metaEl.textContent = 'Musik wird geladen';
        bottomEl.textContent = '';
      }

      try {
        const endpoint = new URL('https://ws.audioscrobbler.com/2.0/');
        endpoint.search = new URLSearchParams({
          method: 'user.getrecenttracks',
          user: settings.benutzer,
          api_key: settings.apiKey,
          format: 'json',
          limit: '10'
        });
        const options = 'timeout' in AbortSignal ? { signal: AbortSignal.timeout(12000) } : {};
        const response = await fetch(endpoint, options);
        if (!response.ok) throw new Error('Last.fm antwortet nicht.');
        const data = await response.json();
        if (data.error) throw new Error('Last.fm meldet einen Fehler.');

        tracks = Array.isArray(data.recenttracks?.track) ? data.recenttracks.track : [];
        index = 0;
        loadedAt = Date.now();
        showTrack();
      } catch {
        if (!tracks.length) {
          stateEl.textContent = 'Musik · offline';
          titleEl.textContent = 'Kurz auf Pause';
          metaEl.textContent = 'Last.fm nicht erreichbar';
          bottomEl.textContent = '▶ lädt neu';
          countEl.textContent = '';
          setCover('');
        }
      } finally {
        loading = false;
      }
    };

    const run = direction => {
      if (!tracks.length) return;
      index = Math.min(Math.max(index + direction, 0), tracks.length - 1);
      showTrack();
    };

    find('.ipod-egg-prev').addEventListener('click', () => run(1));
    find('.ipod-egg-next').addEventListener('click', () => run(-1));
    find('.ipod-egg-main').addEventListener('click', loadTracks);

    const setOpen = value => {
      open = value;
      egg.classList.toggle('is-open', value);
      if (value && ready && Date.now() - loadedAt > 60000) loadTracks();
    };

    footerNote.addEventListener('click', () => setOpen(!open));

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && open) setOpen(false);
      if (!open) return;
      if (event.key === 'ArrowLeft') run(1);
      if (event.key === 'ArrowRight') run(-1);
    });

    document.addEventListener('click', event => {
      if (!open || egg.contains(event.target) || footerNote.contains(event.target)) return;
      setOpen(false);
    });

    if (!ready) {
      stateEl.textContent = 'Ohne Musik';
      titleEl.textContent = 'Musik auf Pause';
      metaEl.textContent = 'Last.fm einrichten';
      bottomEl.textContent = 'assets/js/config.js';
    }
  }
})();
