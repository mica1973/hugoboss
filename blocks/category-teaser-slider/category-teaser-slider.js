/**
 * category-teaser-slider — the listing's image category slider (source .dch-denim-fit,
 * Neuheiten / all-new-arrivals families): portrait teaser images, each with a centered,
 * underlined text link below, in a horizontally scrolling track with previous / next buttons
 * (shown only while the track scrolls). An optional
 * section head (h2) is default content before the block.
 * Schema: variance probe stardust/migrate/variance-listing.json (probe "slider").
 * Decode tier: reconstructive (one row per teaser, cells classified by content).
 *
 * Authoring rows:
 *   teaser  cell 1: image | cell 2: <p> link (label + target)
 *   labels  cell 1: <ul> of plain-text UI strings: previous | next
 *
 * @ew-exempt labels — UI strings read into aria-labels, never displayed
 */
const SPRITE = '/icons/hb-icons.svg';

function svgIcon(id) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(ns, 'use');
  use.setAttribute('href', `${SPRITE}#${id}`);
  svg.append(use);
  return svg;
}

function el(tag, cls, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  Object.entries(attrs).forEach(([k, v]) => {
    if (v) n.setAttribute(k, v);
  });
  n.append(...kids.filter(Boolean));
  return n;
}

export default async function decorate(block) {
  let labels = [];
  const track = el('div', 'cts-track');
  [...block.children].forEach((row) => {
    const [media, info] = row.children;
    if (!media) return;
    const list = media.querySelector('ul');
    if (list && !media.querySelector('img, picture, a')) {
      labels = [...list.children].map((li) => li.textContent.trim());
      return;
    }
    const pic = media.querySelector('picture') || media.querySelector('img');
    const p = info ? info.querySelector('p') : null;
    const a = p ? p.querySelector('a') : null;
    const mediaLink = el('a', 'cts-media', { href: a ? a.href : '', tabindex: '-1', 'aria-hidden': 'true' }, pic);
    track.append(el('div', 'cts-item', {}, mediaLink, p ? el('div', 'cts-link', {}, p) : null));
  });
  const btn = (dir, label) => el('button', `cts-arrow cts-arrow-${dir}`, { type: 'button', 'aria-label': label }, svgIcon('icon_arrow_to_right'));
  const prev = btn('prev', labels[0]);
  const next = btn('next', labels[1]);
  const update = () => {
    const max = track.scrollWidth - track.clientWidth;
    prev.disabled = track.scrollLeft <= 0;
    next.disabled = track.scrollLeft >= max - 1;
    block.classList.toggle('is-scrollable', max > 1);
  };
  const go = (dir) => track.scrollBy({ left: dir * track.clientWidth * 0.8, behavior: 'smooth' });
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  block.replaceChildren(el('div', 'cts-arrows', {}, prev, next), track);
  requestAnimationFrame(update);
}
