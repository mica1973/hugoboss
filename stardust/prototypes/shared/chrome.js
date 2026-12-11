/* HUGO BOSS replica — shared chrome behaviour:
   top-banner ribbon rotation (+ pause), desktop mega-menu (hover / focus), mobile drawer
   (burger, sub-panels), footer accordions below 1280px. No dependencies. */
(() => {
  const desktop = window.matchMedia('(min-width: 1280px)');

  /* Top banner: one ribbon at a time, flips every 5 s; the button pauses. */
  document.querySelectorAll('[data-hb-topbanner]').forEach((banner) => {
    const ribbons = [...banner.querySelectorAll('.hb-topbanner__ribbon')];
    const btn = banner.querySelector('.hb-topbanner__play');
    if (ribbons.length < 2) return;
    const cube = banner.querySelector('.hb-topbanner__cube');
    let i = 0;
    let step = 0;
    let timer = null;
    // a cube flip as on live: the incoming ribbon sits on the next face, the box turns 90deg (1s),
    // the ribbons cross-fade (opacity .5s)
    const show = (n) => {
      step += 1;
      const next = ribbons[n % ribbons.length];
      next.style.transform = `rotateX(${-90 * step}deg) translateZ(16px)`;
      ribbons[i].classList.remove('is-active');
      i = n % ribbons.length;
      next.classList.add('is-active');
      if (cube) cube.style.transform = `translateZ(-16px) rotateX(${90 * step}deg)`;
    };
    const start = () => { timer = setInterval(() => show(i + 1), 5000); };
    const stop = () => { clearInterval(timer); timer = null; };
    start();
    btn?.addEventListener('click', () => {
      const paused = btn.getAttribute('aria-pressed') === 'true';
      btn.setAttribute('aria-pressed', String(!paused));
      btn.setAttribute('aria-label', paused ? 'Pause' : 'Abspielen');
      if (paused) start(); else stop();
    });
  });

  /* Header navigation */
  const header = document.querySelector('.hb-header');
  if (header) {
    const backdrop = document.querySelector('[data-hb-backdrop]');
    const menu = header.querySelector('.hb-header__menu');
    const burger = header.querySelector('.hb-header__burger');
    const items = [...header.querySelectorAll('.hb-nav__item')];
    let closeTimer = null;
    const closeAll = () => {
      items.forEach((it) => {
        it.classList.remove('is-open');
        it.querySelector('.hb-nav__link')?.setAttribute('aria-expanded', 'false');
      });
      if (desktop.matches) backdrop?.classList.remove('is-active');
    };
    const open = (it) => {
      clearTimeout(closeTimer);
      items.forEach((o) => { if (o !== it) o.classList.remove('is-open'); });
      it.classList.add('is-open');
      // marketing cards the live header injects on first open (lazy slot): materialised here the same way
      it.querySelectorAll('template.hb-flyout__lazy').forEach((t) => t.replaceWith(t.content.cloneNode(true)));
      it.querySelector('.hb-nav__link')?.setAttribute('aria-expanded', 'true');
      if (desktop.matches) backdrop?.classList.add('is-active');
    };
    items.forEach((it) => {
      const link = it.querySelector('.hb-nav__link');
      it.addEventListener('mouseenter', () => { if (desktop.matches) open(it); });
      it.addEventListener('mouseleave', () => { if (desktop.matches) closeAll(); });
      it.addEventListener('focusin', () => { if (desktop.matches) open(it); });
      link?.addEventListener('click', (e) => {
        if (desktop.matches) return; // desktop: the link navigates
        e.preventDefault();
        open(it);
      });
      it.querySelector('.hb-flyout__back-btn')?.addEventListener('click', () => closeAll());
      /* groups: hover (desktop) or tap (drawer) selects the active group */
      it.querySelectorAll('.hb-flyout__group').forEach((g, _, all) => {
        const activate = () => all.forEach((o) => o.classList.toggle('is-active', o === g));
        g.addEventListener('mouseenter', () => { if (desktop.matches) activate(); });
        g.querySelector('.hb-flyout__group-link')?.addEventListener('click', (e) => {
          if (desktop.matches) return;
          e.preventDefault();
          activate();
        });
      });
    });
    header.addEventListener('focusout', (e) => { if (desktop.matches && !header.contains(e.relatedTarget)) closeAll(); });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      closeAll();
      if (menu?.classList.contains('is-open')) burger?.click();
    });
    backdrop?.addEventListener('click', closeAll);
    burger?.addEventListener('click', () => {
      const openNow = burger.getAttribute('aria-expanded') !== 'true';
      burger.setAttribute('aria-expanded', String(openNow));
      menu?.classList.toggle('is-open', openNow);
      document.documentElement.style.overflow = openNow ? 'hidden' : '';
      if (!openNow) closeAll();
    });
    desktop.addEventListener('change', () => {
      closeAll();
      burger?.setAttribute('aria-expanded', 'false');
      menu?.classList.remove('is-open');
      document.documentElement.style.overflow = '';
    });
  }

  /* Flyout marketing-card sliders (more cards than fit) */
  document.querySelectorAll('.hb-flyout__slot').forEach((slot) => {
    const track = slot.querySelector('.hb-flyout__cards');
    const prev = slot.querySelector('.hb-flyout__slot-btn--prev');
    const next = slot.querySelector('.hb-flyout__slot-btn--next');
    if (!track || !prev || !next) return;
    let x = 0;
    const max = () => Math.max(0, track.scrollWidth - slot.clientWidth);
    const set = (v) => {
      x = Math.min(Math.max(v, 0), max());
      track.style.transform = `translateX(${-x}px)`;
      prev.disabled = x <= 0;
      next.disabled = x >= max() - 1;
    };
    prev.addEventListener('click', () => set(x - 292));
    next.addEventListener('click', () => set(x + 292));
  });

  /* Search overlay: the header search button opens it (focus in the field, page scroll locked);
     the close button closes it, as on the source */
  const search = document.getElementById('hb-search');
  const searchBtn = document.querySelector('.hb-header__icons .header-search-trigger, .hb-header__icons li:first-child button');
  if (search && searchBtn) {
    const openSearch = () => {
      search.hidden = false;
      document.documentElement.style.overflow = 'hidden';
      search.querySelector('.hb-search__input')?.focus();
    };
    const closeSearch = () => {
      search.hidden = true;
      document.documentElement.style.overflow = '';
      searchBtn.focus();
    };
    searchBtn.addEventListener('click', openSearch);
    search.querySelector('.hb-search__close')?.addEventListener('click', closeSearch);
    search.querySelectorAll('.hb-search__suggestion').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      const input = search.querySelector('.hb-search__input');
      input.value = a.textContent.trim();
      search.querySelector('form').submit();
    }));
  }

  /* Footer accordions (below 1280px) */
  document.querySelectorAll('.hb-footer-col__head').forEach((head) => {
    const toggle = () => {
      if (desktop.matches) return;
      const col = head.closest('.hb-footer-col');
      const isOpen = col.classList.toggle('is-open');
      head.setAttribute('aria-expanded', String(isOpen));
    };
    head.addEventListener('click', toggle);
    head.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  });
})();
