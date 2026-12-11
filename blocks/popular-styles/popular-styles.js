/**
 * popular-styles — the recommendation rail ("BELIEBTESTE STYLES"): product tiles in a
 * horizontal track with previous / next buttons. The rail head is default content before the
 * block in the same section (styled in place). Only the items captured from the host-bound
 * recommendation service are authored (5 of 30 at capture) — none are invented.
 * Schema: stardust/eds-schema/de-herren-anzuege-grau.json (section popular-styles).
 * Decode tier: reconstructive (one row per tile, cells classified by content).
 *
 * Authoring rows:
 *   tile    cell 1: one image per gallery slide | cell 2: <p> title link, <p> price,
 *           <p> VAT note, <p><em>brand line</em> flag text</p>
 *   labels  cell 1: <ul> of plain-text UI strings: previous | next | wishlist
 *
 * @ew-exempt labels — UI strings read into aria-labels, never displayed
 */

const SPRITE = '/icons/hb-icons.svg';
const PRICE = /\d[\d.,]*\s*(€|EUR|\$|£|CHF)|(€|\$|£)\s*\d/;

function svgIcon(id, cls = '') {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  if (cls) svg.setAttribute('class', cls);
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
    if (v !== undefined && v !== null && v !== '') n.setAttribute(k, v);
  });
  n.append(...kids.filter(Boolean));
  return n;
}

const text = (n) => (n ? n.textContent.trim() : '');

function tileSized(pic) {
  pic.querySelectorAll('source').forEach((s) => {
    s.srcset = s.srcset.replace(/width=\d+/, 'width=750');
  });
  const img = pic.querySelector('img') || pic;
  img.loading = 'lazy';
  return pic;
}

function buildTile(media, info, wishLabel) {
  const ps = [...info.querySelectorAll('p')];
  const titleP = ps.find((p) => p.querySelector('a'));
  const link = titleP ? titleP.querySelector('a') : null;
  const title = text(link);
  const priceP = ps.find((p) => p !== titleP && PRICE.test(text(p)));
  const brandP = ps.find((p) => p.querySelector('em'));
  const rest = ps.filter((p) => ![titleP, priceP, brandP].includes(p));

  const slides = el('div', 'hb-tile-slides');
  const found = [...media.querySelectorAll('picture')];
  (found.length ? found : [...media.querySelectorAll('img')])
    .forEach((p) => slides.append(el('div', 'hb-tile-slide', {}, tileSized(p))));
  const gal = el('a', 'hb-tile-gallery', { href: link ? link.href : undefined, 'aria-label': title }, slides);
  const wish = el('button', 'hb-tile-wish', {
    type: 'button', 'aria-pressed': 'false', 'aria-label': wishLabel ? `${wishLabel}: ${title}` : title,
  }, svgIcon('icon_favorite', 'is-off'), svgIcon('icon_favorite_fill', 'is-on'));
  wish.addEventListener('click', () => wish.setAttribute('aria-pressed', String(wish.getAttribute('aria-pressed') !== 'true')));
  if (link) link.tabIndex = -1;
  const em = brandP ? brandP.querySelector('em') : null;
  const brand = brandP ? el(
    'div',
    'hb-tile-brand',
    {},
    svgIcon(/^\s*HUGO/i.test(text(em)) ? 'hugo_logo' : 'boss_logo', /orange/i.test(text(em)) ? 'hb-tile-logo is-orange' : 'hb-tile-logo'),
    brandP,
  ) : null;
  return el(
    'article',
    'hb-tile',
    {},
    el('div', 'hb-tile-media', {}, gal, wish),
    el(
      'div',
      'hb-tile-info',
      {},
      titleP ? el('div', 'hb-tile-title', {}, titleP) : null,
      el('div', 'hb-tile-price', {}, priceP),
      rest.length ? el('div', 'hb-tile-vat', {}, ...rest) : null,
      brand,
    ),
  );
}

export default async function decorate(block) {
  const rows = [...block.children];
  let labels = [];
  const track = el('ul', 'hb-rail-track');
  rows.forEach((row) => {
    const first = row.firstElementChild;
    const list = first ? first.querySelector('ul') : null;
    if (list && !first.querySelector('img, picture, a')) {
      labels = [...list.children].map((li) => (text(li) === '-' ? '' : text(li)));
      row.dataset.role = 'labels';
    }
  });
  const [prevLabel, nextLabel, wishLabel] = labels;
  rows.forEach((row) => {
    if (row.dataset.role === 'labels') return;
    const [media, info] = row.children;
    if (!media || !info) return;
    track.append(el('li', 'hb-rail-item', {}, buildTile(media, info, wishLabel)));
  });
  const btn = (dir, label) => el('button', `hb-rail-btn hb-rail-btn-${dir}`, { type: 'button', 'aria-label': label }, svgIcon('icon_arrow_right'));
  const prev = btn('prev', prevLabel);
  const next = btn('next', nextLabel);
  const viewport = el('div', 'hb-rail-viewport', {}, track);
  block.replaceChildren(prev, next, viewport);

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
  prev.addEventListener('click', () => {
    offset -= step();
    update();
  });
  next.addEventListener('click', () => {
    offset += step();
    update();
  });
  window.addEventListener('resize', update);
  requestAnimationFrame(update);
}
