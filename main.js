/* BookNStyle, booknstyle.com (vanilla JS, no dependencies, no tracking)
   Shared by the home page and the waitlist page. The STORE_LINKS block and
   the data-soon-only / data-live-only switch work exactly as on the live site. */

/* ==========================================================================
   STORE LINKS: the ONE place to edit when the apps go live.

   Paste each store URL between the quotes and publish the site.
   Fill in BOTH at the same time: the page-wide wording ("Coming soon" ->
   "Get the app", header button, launch line, download section) switches only
   when both are filled in.

   - Empty ('')  : that badge shows as a plain image, with "Coming soon" wording nearby.
   - Filled in   : that badge (hero + download section) becomes a link to the store.
   - Both filled : every element marked data-soon-only is hidden and every
                   element marked data-live-only is shown.

   The invite-link site (web/links/index.html) already uses
   https://apps.apple.com/app/id6813224710 and
   https://play.google.com/store/apps/details?id=com.booknstyle.app
   Confirm both are live before pasting them here. Also uncomment the
   apple-itunes-app meta tag in index.html once the iPhone app is live.
   ========================================================================== */
const STORE_LINKS = {
  appStore: 'https://apps.apple.com/app/id6813224710',
  googlePlay: 'https://play.google.com/store/apps/details?id=com.booknstyle.app',
};

(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // html.is-static: no parallax (only the local preview tools set it, for full-page screenshots).
  const isStatic = () => root.classList.contains('is-static');

  /* ---------- Store badges ---------- */
  const STORE_LABELS = {
    appStore: 'Download on the App Store',
    googlePlay: 'Get it on Google Play',
  };

  document.querySelectorAll('[data-store]').forEach((badge) => {
    const key = badge.dataset.store;
    const url = (STORE_LINKS[key] || '').trim();
    if (!url) return;

    const link = document.createElement('a');
    link.className = 'store-badge';
    link.href = url;
    link.rel = 'noopener';
    link.dataset.store = key;
    link.setAttribute('aria-label', STORE_LABELS[key] || 'Download BookNStyle');

    const img = badge.querySelector('img');
    if (img) {
      img.removeAttribute('loading');
      link.append(img);
    }
    badge.replaceWith(link);
  });

  const allLive = Object.values(STORE_LINKS).every((u) => (u || '').trim() !== '');
  if (allLive) {
    document.querySelectorAll('[data-soon-only]').forEach((el) => { el.hidden = true; });
    document.querySelectorAll('[data-live-only]').forEach((el) => { el.hidden = false; });
  }

  /* ---------- Links to the waitlist, and to the page for pros, carry this page's link tags ----------
     A visitor who came from a tagged link (?utm_source=ig&utm_medium=bio, or a
     friend's ?ref=CODE) keeps those tags on every link to the waitlist, so the
     sign-up is counted to the right place, and on the pro button to
     app.booknstyle.com/get/pro/ (its own ?c= tag stays). A tag the link sets itself (role,
     or the calculator's utm_campaign and utm_term) is never replaced. Each
     value is cut to 100 characters, as in calculator.js and waitlist.js. Only
     tags from the address bar; nothing else is added. calculator.js runs after
     this and writes its own two choice links in full. */
  (() => {
    const CARRY = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'ref'];
    let params;
    try { params = new URLSearchParams(window.location.search); } catch (e) { return; }
    const carry = CARRY.filter((k) => params.get(k));
    if (!carry.length) return;
    document.querySelectorAll('a[href^="waitlist/"], a[href^="/waitlist/"], a[href^="https://app.booknstyle.com/get/pro/"]').forEach((a) => {
      const href = a.getAttribute('href');
      const hashAt = href.indexOf('#');
      const hash = hashAt < 0 ? '' : href.slice(hashAt);
      const rest = hashAt < 0 ? href : href.slice(0, hashAt);
      const queryAt = rest.indexOf('?');
      const path = queryAt < 0 ? rest : rest.slice(0, queryAt);
      const q = new URLSearchParams(queryAt < 0 ? '' : rest.slice(queryAt + 1));
      let added = false;
      carry.forEach((k) => {
        if (q.has(k)) return;
        q.set(k, params.get(k).slice(0, 100));
        added = true;
      });
      if (added) a.setAttribute('href', path + '?' + q.toString() + hash);
    });
  })();

  /* ---------- Header: frosted after scrolling; logo docks after the hero logo leaves ---------- */
  const header = document.querySelector('[data-header]');
  const dock = document.querySelector('[data-dock]');
  const heroLogo = document.querySelector('[data-hero-logo]');
  if (dock) {
    const dockLogo = dock.querySelector('.gr--inview');
    const setDocked = (on) => {
      dock.classList.toggle('is-docked', on);
      // The header logo plays its quick reveal the first time it docks.
      if (on && dockLogo) dockLogo.classList.add('is-on');
    };
    if (heroLogo && 'IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => setDocked(!entry.isIntersecting), { rootMargin: '-72px 0px 0px 0px' }).observe(heroLogo);
    } else {
      setDocked(true);
    }
  }

  /* ---------- Header over the light Trust section: solid near-black there, never a muddy grey ---------- */
  if (header && 'IntersectionObserver' in window) {
    const paper = Array.from(document.querySelectorAll('.section--paper'));
    const under = new Set();
    // Only the band the header covers (the top 76px) counts.
    const band = () => `0px 0px -${Math.max(0, window.innerHeight - 76)}px 0px`;
    if (paper.length) {
      const pio = new IntersectionObserver((entries) => {
        entries.forEach((e) => (e.isIntersecting ? under.add(e.target) : under.delete(e.target)));
        header.classList.toggle('is-over-paper', under.size > 0);
      }, { rootMargin: band() });
      paper.forEach((el) => pio.observe(el));
    }
  }

  /* ---------- Parallax (transform only, on-screen elements only) ---------- */
  const parallaxEls = reduceMotion ? [] : Array.from(document.querySelectorAll('[data-parallax]'));
  const visible = new Set();
  if (parallaxEls.length && 'IntersectionObserver' in window) {
    const pio = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      // Elements that just appeared (the hero swap) take their offset now, not on the next scroll
      if (!ticking) { ticking = true; window.requestAnimationFrame(onFrame); }
    }, { rootMargin: '20% 0px 20% 0px' });
    parallaxEls.forEach((el) => pio.observe(el));
  }

  let ticking = false;
  const onFrame = () => {
    ticking = false;
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
    if (isStatic()) return;
    const vh = window.innerHeight;
    visible.forEach((el) => {
      const r = el.getBoundingClientRect();
      const offset = r.top + r.height / 2 - vh / 2;
      const speed = parseFloat(el.dataset.parallax) || 0.08;
      el.style.transform = `translate3d(0, ${(-offset * speed).toFixed(1)}px, 0)`;
    });
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onFrame); }
  }, { passive: true });
  window.addEventListener('resize', onFrame, { passive: true });
  onFrame();

  /* ---------- Mobile menu ---------- */
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  if (toggle && nav) {
    const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';
    const setOpen = (open) => {
      root.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    toggle.addEventListener('click', () => setOpen(!isOpen()));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen()) { setOpen(false); toggle.focus(); }
    });
    window.matchMedia('(min-width: 960px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });
  }

  /* ---------- Active section in the nav ---------- */
  const navLinks = Array.from(document.querySelectorAll('.site-nav ul a[href^="#"]'));
  if ('IntersectionObserver' in window && navLinks.length) {
    const byId = new Map(navLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const active = byId.get(entry.target.id);
        navLinks.forEach((a) => a.classList.toggle('is-active', a === active));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main > section[id]').forEach((s) => spy.observe(s));
  }

  /* ---------- Films (For pros, Switching, For clients) ----------
     Muted loops: the file loads when the film nears the screen, plays while it is on screen and pauses
     when it leaves. The speaker button turns sound on for one film at a time (browsers allow sound only
     after a tap, so it always starts muted). Tall film on portrait phones and tablets, wide otherwise, landscape phones included
     (the same media query as .film in styles.css and the <source media> fallback in index.html). No
     autoplay with reduced motion or Data Saver, or when the browser refuses it: the poster shows with a
     play button instead. If the file fails to load, the poster stays as a still and the button goes.
     The poster (a still from the film, the shape matching the film) covers the video until it plays,
     then hides as soon as the film's first frame is on screen (is-live in styles.css), and covers it
     again while a swapped film loads. */
  const TALL_FILM = '(orientation: portrait) and (max-width: 1023px)';
  const tallFilm = window.matchMedia(TALL_FILM);
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  const canWatch = 'IntersectionObserver' in window;
  const films = [];

  document.querySelectorAll('[data-film]').forEach((el) => {
    const video = el.querySelector('video');
    const button = el.querySelector('[data-film-toggle]');
    const sound = el.querySelector('[data-film-sound]');
    const tall = video && video.querySelector('source[media]');
    const wide = video && video.querySelector('source:not([media])');
    if (!button || !tall || !wide) return;

    const start = parseFloat(video.dataset.start) || 0; // where the film starts the first time
    let wants = canWatch && !reduceMotion && !saveData; // play whenever on screen
    let onScreen = false;
    let held = false; // the page-wide "Pause animations" button is on

    video.muted = true; // the property as well as the attribute (iOS Safari, in-app browsers)
    video.removeAttribute('controls');
    button.hidden = false;
    if (sound) sound.hidden = false;
    el.classList.toggle('is-manual', !wants);
    if (el.querySelector('.film__poster')) el.classList.add('has-still');

    const load = () => {
      const src = (tallFilm.matches ? tall : wide).getAttribute('src');
      if (video.getAttribute('src') === src) return;
      const at = video.getAttribute('src') ? video.currentTime : start;
      el.classList.remove('is-live'); // the still covers the swap until the new film plays
      video.src = src;
      video.addEventListener('loadedmetadata', () => { video.currentTime = at; }, { once: true });
    };
    const play = () => {
      load();
      const p = video.play();
      if (p && p.catch) {
        p.catch((err) => {
          if (!err || err.name !== 'NotAllowedError') return;
          // Sound refused without a fresh tap (some browsers, coming back on screen): keep playing muted
          if (!video.muted) { video.muted = true; play(); return; }
          // Autoplay refused (Low Power Mode, some in-app browsers): wait for a tap instead
          wants = false; el.classList.add('is-manual');
        });
      }
    };
    const sync = () => {
      if (onScreen && wants && !held) play();
      else if (!video.paused) video.pause();
    };
    const setState = () => {
      const paused = video.paused;
      button.setAttribute('aria-pressed', String(paused));
      button.setAttribute('aria-label', paused ? 'Play film' : 'Pause film');
      if (!paused) el.classList.remove('is-manual');
    };
    const live = () => el.classList.add('is-live');
    video.addEventListener('playing', () => { if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(live); else live(); });
    video.addEventListener('play', setState);
    video.addEventListener('pause', setState);
    // JS sets video.src, so a failed load (404, dropped connection) fires here, not on the <source>s
    video.addEventListener('error', () => {
      wants = false; button.hidden = true; el.classList.remove('is-manual', 'is-live');
      if (sound) sound.hidden = true;
    });

    const toggle = () => {
      if (video.paused) { wants = true; held = false; play(); } else { wants = false; video.pause(); }
    };
    button.addEventListener('click', toggle);
    video.addEventListener('click', toggle);

    if (sound) {
      const syncSound = () => sound.setAttribute('aria-pressed', String(!video.muted));
      video.addEventListener('volumechange', syncSound);
      sound.addEventListener('click', () => {
        if (!video.muted) { video.muted = true; syncSound(); return; }
        films.forEach((f) => { if (f.el !== el) f.mute(); }); // one film with sound at a time
        video.muted = false;
        wants = true; held = false; play(); // sound on means play it, inside the tap so the browser allows sound
        syncSound(); // set it here too: a film's first load drops the queued volumechange event
      });
    }

    films.push({
      el,
      near: () => { if (wants) { video.preload = 'auto'; load(); } },
      seen: (on) => { onScreen = on; sync(); },
      hold: (on) => { held = on; sync(); },
      mute: () => { video.muted = true; },
      // Phone turned or window resized across the breakpoint: swap the film if it has started loading
      swap: () => { if (video.getAttribute('src')) { load(); sync(); } },
    });
  });

  if (films.length && canWatch) {
    const byEl = new Map(films.map((f) => [f.el, f]));
    const nearIo = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        byEl.get(entry.target).near();
        nearIo.unobserve(entry.target);
      });
    }, { rootMargin: '75% 0px 75% 0px' });
    const seenIo = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const film = byEl.get(entry.target);
        if (entry.intersectionRatio >= 0.35) film.seen(true);
        else if (!entry.isIntersecting) film.seen(false);
      });
    }, { threshold: [0, 0.35] });
    films.forEach((f) => { nearIo.observe(f.el); seenIo.observe(f.el); });
    tallFilm.addEventListener('change', () => films.forEach((f) => f.swap()));
  }

  /* ---------- Pause / play looping animations (WCAG 2.2.2) ---------- */
  const motionToggle = document.querySelector('[data-motion-toggle]');
  const motionCell = document.querySelector('[data-motion-cell]');
  if (motionToggle && !reduceMotion) {
    if (motionCell) motionCell.hidden = false;
    motionToggle.addEventListener('click', () => {
      const paused = motionToggle.getAttribute('aria-pressed') !== 'true';
      motionToggle.setAttribute('aria-pressed', String(paused));
      motionToggle.setAttribute('aria-label', paused ? 'Play animations' : 'Pause animations');
      root.classList.toggle('motion-paused', paused);
      films.forEach((f) => f.hold(paused)); // the films pause with everything else
    });
  }

  /* ---------- Tabs (How it works) ---------- */
  document.querySelectorAll('[data-tabs]').forEach((tabsEl) => {
    const tabs = Array.from(tabsEl.querySelectorAll('[role="tab"]'));
    const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
    const list = tabsEl.querySelector('[role="tablist"]');
    const select = (index, focus) => {
      tabs.forEach((tab, i) => {
        const on = i === index;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        if (panels[i]) panels[i].hidden = !on;
      });
      if (list) list.style.setProperty('--tab-i', String(index));
      if (focus) tabs[index].focus();
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(i, false));
      tab.addEventListener('keydown', (e) => {
        const last = tabs.length - 1;
        const next = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[e.key];
        if (next !== undefined) { e.preventDefault(); select(next, true); }
      });
    });
    select(0, false);
  });

  /* ---------- Audience switch: pros first, clients and shop owners one tap away ----------
     The page leads with pros. "I'm a client" (or a link with ?for=clients) and "I own a shop" (or a link
     with ?for=shops), which the inline script in index.html reads before the first paint, swap the top
     section to that version. The client version moves For clients up to sit right under it; the shop
     version moves For shops and Run your shop up instead. Then the sections are renumbered (only the
     ones on show) and How it works opens its matching tab. The address keeps ?for=clients or ?for=shops,
     so a copied link opens the same version; the pro version has no ?for. */
  const audSwitch = document.querySelector('[data-aud-switch]');
  if (audSwitch) {
    const hero = document.querySelector('.hero');
    const ribbon = document.querySelector('.ribbon');
    const switchSection = document.getElementById('switch');
    const clientsSection = document.getElementById('clients');
    const shopsSection = document.getElementById('shops');
    const shopRun = document.getElementById('shop-run');
    const proRule = document.querySelector('[data-pro-rule]') || switchSection; // the hairline before For clients, pro and shop order
    const audButtons = Array.from(audSwitch.querySelectorAll('[data-aud-set]'));
    const FOR = { client: 'clients', shop: 'shops' };
    const TAB = { pro: 'tab-pros', client: 'tab-clients', shop: 'tab-shops' };

    const setAud = (aud, tapped) => {
      const client = aud === 'client';
      const shop = aud === 'shop';
      root.classList.toggle('aud-client', client);
      root.classList.toggle('aud-shop', shop);
      audButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.audSet === aud)));
      if (ribbon && switchSection && clientsSection && proRule) {
        // Back to the pro order first, then move the chosen version's sections up under the ribbon
        if (shopsSection) proRule.before(shopsSection);
        if (shopRun && shopsSection) shopsSection.after(shopRun);
        proRule.after(clientsSection);
        if (client) ribbon.after(clientsSection);
        if (shop && shopsSection) { ribbon.after(shopsSection); if (shopRun) shopsSection.after(shopRun); }
        // Between two hairlines in the pro and shop order it is tight top and bottom; first in the client order, full
        clientsSection.classList.toggle('section--tight-top', !client);
        clientsSection.classList.toggle('section--tight-bottom', !client);
        // Number only the sections this version shows (Run your shop is shop-only). Read from the
        // data-aud marks, not from the layout, so it is right even before the stylesheet has applied.
        const onShow = (n) => {
          const only = n.closest('[data-aud]');
          const hide = n.closest('[data-aud-hide]');
          return (!only || only.dataset.aud === aud) && (!hide || hide.dataset.audHide !== aud);
        };
        Array.from(document.querySelectorAll('main .eyebrow__num'))
          .filter(onShow)
          .forEach((n, i) => { n.textContent = String(i + 1).padStart(2, '0'); });
      }
      const tab = document.getElementById(TAB[aud] || TAB.pro);
      if (tab && tab.getAttribute('aria-selected') !== 'true') tab.click();
      if (!tapped) return;
      if (hero) hero.classList.add('is-switched');
      try {
        const url = new URL(window.location.href);
        if (FOR[aud]) url.searchParams.set('for', FOR[aud]); else url.searchParams.delete('for');
        window.history.replaceState(window.history.state, '', url);
      } catch (e) { /* the address just stays as it was */ }
    };

    audButtons.forEach((b) => b.addEventListener('click', () => {
      if (b.getAttribute('aria-pressed') !== 'true') setAud(b.dataset.audSet, true);
    }));
    if (root.classList.contains('aud-client')) setAud('client', false);
    else if (root.classList.contains('aud-shop')) setAud('shop', false);
  }

  /* ---------- Scroll reveal + in-view Gold Reveal logos (not the docked header one) ---------- */
  const revealEls = document.querySelectorAll('.reveal, main .gr--inview');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible', 'is-on'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible', 'is-on');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealEls.forEach((el) => io.observe(el));
  }
})();
