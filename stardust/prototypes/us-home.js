/* HUGO BOSS replica — landing archetype behaviour:
   stories rails (prev / next by one tile, arrows disabled at the ends, as on live),
   Scene7 looping videos (HLS where the browser plays it natively; the poster stays otherwise),
   hero video pause / play toggle. No dependencies. */
(() => {
  /* Rails */
  document.querySelectorAll('[data-hb-rail]').forEach((rail) => {
    const track = rail.querySelector('.hb-stories__track');
    const prev = rail.querySelector('.hb-stories__arrow--prev');
    const next = rail.querySelector('.hb-stories__arrow--next');
    if (!track || !prev || !next) return;
    const items = [...track.children];
    let index = 0;
    const maxIndex = () => {
      const view = rail.clientWidth;
      const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const w = items[0] ? items[0].getBoundingClientRect().width + gap : 1;
      const total = pad + items.length * w - gap + pad;
      return Math.max(0, Math.ceil((total - view) / w));
    };
    const update = () => {
      const max = maxIndex();
      index = Math.min(index, max);
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const w = items[0] ? items[0].getBoundingClientRect().width + gap : 0;
      track.style.transform = index ? `translateX(${-index * w}px)` : '';
      prev.disabled = index === 0;
      next.disabled = index >= max;
    };
    prev.addEventListener('click', () => { index = Math.max(0, index - 1); update(); });
    next.addEventListener('click', () => { index += 1; update(); });
    window.addEventListener('resize', update);
    update();
  });

  /* Videos: the Scene7 rendition as progressive MP4 (small rendition below 47rem, as the live viewer picks it),
     autoplay muted loop; the toggle glyph follows the playing state (bars playing, triangle paused) */
  const small = window.matchMedia('(max-width: 46.99rem)');
  document.querySelectorAll('video[data-hb-video]').forEach((v) => {
    const media = v.parentElement;
    const toggle = media && media.querySelector('.hb-video-toggle');
    // the viewer's own (hidden) control bar mirrors the state too, as the Scene7 viewer labels it
    const ui = v.nextElementSibling;
    const sync = () => {
      ui?.querySelectorAll('[aria-label="Pause"], [aria-label="Play"]').forEach((el) => el.setAttribute('aria-label', v.paused ? 'Play' : 'Pause'));
      if (!toggle) return;
      toggle.classList.toggle('is-paused', v.paused);
      toggle.setAttribute('aria-label', v.paused ? 'Play' : 'Pause');
    };
    v.addEventListener('play', sync);
    v.addEventListener('playing', sync);
    v.addEventListener('pause', sync);
    toggle?.addEventListener('click', () => { if (v.paused) v.play().catch(() => {}); else v.pause(); });
    const useSmall = small.matches && v.dataset.hbVideoSmall;
    v.poster = (useSmall ? v.dataset.hbPosterSmall : v.dataset.hbPoster) || '';
    v.src = useSmall ? v.dataset.hbVideoSmall : v.dataset.hbVideo;
    if ('hbAutoplay' in v.dataset) v.play().catch(sync); else sync();
  });
})();
