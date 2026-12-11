/* PLP page behaviour: product-tile image galleries (desktop arrows), the recommendation
   rail (prev / next), wishlist toggle state, the filter drawer. No dependencies. */
(() => {
  /* Tile galleries */
  document.querySelectorAll('.hb-tile__media').forEach((media) => {
    const track = media.querySelector('.hb-tile__slides');
    const n = track ? track.children.length : 0;
    const prev = media.querySelector('.hb-tile__arrow--prev');
    const next = media.querySelector('.hb-tile__arrow--next');
    const thumb = media.querySelector('.hb-tile__indicator span');
    let i = 0;
    // arrow states as on live: hide = greyed / at the end, show = usable, inactive = single image
    const state = () => {
      [[prev, i > 0], [next, i < n - 1]].forEach(([b, ok]) => {
        if (!b) return;
        b.classList.toggle('slides__arrow--show', ok && n > 1);
        b.classList.toggle('slides__arrow--hide', !ok || n < 2);
        b.classList.toggle('slides__arrow--inactive', n < 2);
      });
    };
    state();
    if (n < 2) return;
    const go = (k) => {
      i = Math.min(Math.max(k, 0), n - 1);
      track.style.transform = `translateX(${-100 * i}%)`;
      if (thumb) thumb.style.transform = `translateX(${100 * i}%)`;
      state();
    };
    media.querySelector('.hb-tile__arrow--prev')?.addEventListener('click', () => go(i - 1));
    media.querySelector('.hb-tile__arrow--next')?.addEventListener('click', () => go(i + 1));
  });

  /* Wishlist toggles */
  document.querySelectorAll('.hb-tile__wish').forEach((b) => {
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(on));
    });
  });

  /* Recommendation rail */
  document.querySelectorAll('[data-hb-rail]').forEach((rail) => {
    const viewport = rail.querySelector('.hb-rail__viewport');
    const track = rail.querySelector('.hb-rail__track');
    const prev = rail.querySelector('.hb-rail__btn--prev');
    const next = rail.querySelector('.hb-rail__btn--next');
    let offset = 0;
    const step = () => {
      const item = track.children[0];
      if (!item) return 0;
      const gap = parseFloat(getComputedStyle(item).marginRight) || 0;
      const per = Math.max(1, Math.floor((viewport.clientWidth + gap) / (item.offsetWidth + gap)));
      return per * (item.offsetWidth + gap);
    };
    const max = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
    const update = () => {
      offset = Math.min(Math.max(offset, 0), max());
      track.style.transform = `translateX(${-offset}px)`;
      prev.disabled = offset <= 0;
      next.disabled = offset >= max() - 1;
    };
    prev.addEventListener('click', () => { offset -= step(); update(); });
    next.addEventListener('click', () => { offset += step(); update(); });
    window.addEventListener('resize', update);
    update();
  });

  /* Filter drawer */
  const btn = document.querySelector('.hb-filterbar__btn');
  const drawer = document.getElementById('hb-drawer');
  if (btn && drawer) {
    const set = (open) => {
      drawer.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      if (open) drawer.querySelector('button, input')?.focus(); else btn.focus();
    };
    btn.addEventListener('click', () => set(drawer.hidden));
    drawer.querySelector('.hb-drawer__close')?.addEventListener('click', () => set(false));
    drawer.querySelector('.hb-drawer__apply')?.addEventListener('click', () => set(false));
    /* refinement groups toggle open / closed */
    drawer.querySelectorAll('.hb-drawer__group > [role="button"]').forEach((h) => h.addEventListener('click', () => {
      const list = h.nextElementSibling;
      if (list) list.hidden = !list.hidden;
    }));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !drawer.hidden) set(false); });
  }
})();
