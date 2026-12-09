/* HUGO BOSS replica — shared motion layer (see motion.css). Observed-only behaviours:
   header hide-on-scroll-down / show-on-scroll-up, sticky filter bar, l_fadeInUp entrances. */
(() => {
  /* Header + sticky filter bar state machine (live classes: main-header__wrapper--down,
     search-result-options__outer--sticky / --scrolling-down) */
  const header = document.querySelector('.hb-header');
  const bar = document.querySelector('.hb-filterbar');
  const barTop = () => (bar ? bar.getBoundingClientRect().top + window.scrollY : Infinity);
  let anchor = barTop();
  let lastY = window.scrollY;
  // the header's resting bottom edge (offsetTop of a stuck sticky element moves with the page)
  const headerBottom = header ? header.getBoundingClientRect().bottom + window.scrollY : 0;
  const onScroll = () => {
    const y = window.scrollY;
    const down = y > lastY;
    if (header) {
      const hide = down && y > headerBottom;
      if (hide) header.classList.add('main-header__wrapper--down');
      else if (!down) header.classList.remove('main-header__wrapper--down');
    }
    if (bar) {
      if (!bar.classList.contains('search-result-options__outer--sticky')) anchor = barTop();
      const stuck = y > anchor - headerBottom;
      bar.classList.toggle('search-result-options__outer--sticky', stuck);
      bar.classList.toggle('search-result-options__outer--scrolling-down', stuck && header?.classList.contains('main-header__wrapper--down'));
    }
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Entrances: elements tagged l_before-animated get the live trigger classes once in view */
  const tagged = document.querySelectorAll('.l_before-animated');
  if (tagged.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add(e.target.dataset.hbAnim || 'l_animated-1000', 'l_fadeInUp');
        e.target.classList.remove('l_before-animated');
        io.unobserve(e.target);
      });
    }, { threshold: 0.15 });
    tagged.forEach((el) => io.observe(el));
  }
})();
