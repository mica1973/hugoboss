/**
 * product-grid — the listing's product tiles (image gallery, wishlist, title, price, colour
 * swatches) with content (promo) tiles in the flow; the pagination headline authored after
 * the block (default content) gets its progress bar here, and the load-more link after it
 * (<p><a> / <p><strong><a>) is styled as the source's CTA bar.
 * Schema: stardust/eds-schema/de-herren-anzuege-grau.json (section product-grid).
 * Decode tier: reconstructive (one row per tile, cells classified by content).
 *
 * Authoring rows:
 *   tile    cell 1: one image per gallery slide | cell 2: <p> title link (the product page),
 *           <p> price, <p> VAT note, <p><em>brand line</em> flag text</p>, <ul> of colour
 *           swatch links (each an image; the current colour wrapped in <strong>), <p>+ n</p>
 *           (rendered as the source's "+ n" more-colours button)
 *   promo   cell 1: images (first = desktop crop, second = mobile crop) | cell 2:
 *           <p><strong>headline</strong></p>, <p>copy</p>, <p>CTA link</p> (the tile links there);
 *           light tile: <p><em>subline</em></p> and/or links inside the copy or several CTA
 *           paragraphs — dark text on a light gradient, each link kept as authored
 *   labels  cell 1: <ul> of plain-text UI strings: wishlist | previous | next | quick shop
 *
 * Captured settled DOM (dynamic-features row 31, static-snapshot): no commerce feed is read.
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
const pics = (cell) => {
  const found = [...cell.querySelectorAll('picture')];
  return found.length ? found : [...cell.querySelectorAll('img')];
};

// smaller rendition for tile-sized pictures (the pipeline's default desktop source is 2000px)
function tileSized(pic, width) {
  pic.querySelectorAll('source').forEach((s) => {
    s.srcset = s.srcset.replace(/width=\d+/, `width=${width}`);
  });
  const img = pic.querySelector('img') || pic;
  img.loading = 'lazy';
  return pic;
}

function gallery(media, labels, title) {
  const slides = el('div', 'hb-tile-slides');
  const list = pics(media);
  list.forEach((p) => slides.append(el('div', 'hb-tile-slide', {}, tileSized(p, 750))));
  return { slides, count: list.length, title };
}

function wireArrows(box, track, n, thumb) {
  const prev = box.querySelector('.hb-tile-arrow-prev');
  const next = box.querySelector('.hb-tile-arrow-next');
  let i = 0;
  // live state classes: slides__arrow--show / --hide / --inactive
  const state = () => {
    [[prev, i > 0], [next, i < n - 1]].forEach(([b, ok]) => {
      b.classList.toggle('is-show', ok && n > 1);
      b.classList.toggle('is-hide', !ok || n < 2);
      b.classList.toggle('is-inactive', n < 2);
    });
  };
  const go = (k) => {
    i = Math.min(Math.max(k, 0), n - 1);
    track.style.transform = `translateX(${-100 * i}%)`;
    if (thumb) thumb.style.transform = `translateX(${100 * i}%)`;
    state();
  };
  prev.addEventListener('click', () => go(i - 1));
  next.addEventListener('click', () => go(i + 1));
  state();
}

// swatch overflow "+ n": a button on source (swatch-list__more-colors; opens all colours there,
// here the product page, which carries them)
function moreButton(moreP, link) {
  if (!moreP) return null;
  const n = text(moreP).replace(/^\+\s*/, '');
  const btn = el(
    'button',
    'hb-tile-more',
    { type: 'button' },
    el(
      'span',
      'hb-tile-more-count',
      {},
      el('span', '', {}, '+'),
      ' ',
      el('span', 'is-underline', {}, n),
    ),
  );
  if (link) btn.addEventListener('click', () => { window.location.href = link.href; });
  return btn;
}

function buildTile(media, info, labels) {
  const [wishLabel, prevLabel, nextLabel, quickLabel] = labels;
  const ps = [...info.querySelectorAll('p')];
  const titleP = ps.find((p) => p.querySelector('a'));
  const link = titleP ? titleP.querySelector('a') : null;
  const title = text(link);
  const priceP = ps.find((p) => p !== titleP && PRICE.test(text(p)));
  const brandP = ps.find((p) => p.querySelector('em'));
  const moreP = ps.find((p) => /^\+\s*\d+$/.test(text(p)));
  const swatches = info.querySelector('ul');
  const rest = ps.filter((p) => ![titleP, priceP, brandP, moreP].includes(p));

  const { slides, count } = gallery(media, labels, title);
  const gal = el('a', 'hb-tile-gallery', { href: link ? link.href : undefined, 'aria-label': title }, slides);
  const wish = el('button', 'hb-tile-wish', {
    type: 'button', 'aria-pressed': 'false', 'aria-label': wishLabel ? `${wishLabel}: ${title}` : title,
  }, svgIcon('icon_favorite', 'is-off'), svgIcon('icon_favorite_fill', 'is-on'));
  wish.addEventListener('click', () => wish.setAttribute('aria-pressed', String(wish.getAttribute('aria-pressed') !== 'true')));
  const arrow = (dir, label) => el('button', `hb-tile-arrow hb-tile-arrow-${dir}`, {
    type: 'button', 'aria-label': label, tabindex: '-1', 'aria-hidden': 'true',
  }, svgIcon(dir === 'prev' ? 'icon_arrow_to_left' : 'icon_arrow_to_right'));
  const thumb = el('span', '', { style: `width:${count > 1 ? 100 / count : 100}%` });
  const indicator = el('div', 'hb-tile-indicator', { 'aria-hidden': 'true' }, thumb);
  const quick = el('div', 'hb-tile-buttons', {}, el('button', 'hb-tile-quick', { type: 'button', 'aria-label': quickLabel, title: quickLabel }, svgIcon('icon_shopping_bag')));
  const box = el('div', 'hb-tile-media', {}, gal, wish, arrow('prev', prevLabel), arrow('next', nextLabel), indicator, quick);
  wireArrows(box, slides, count, thumb);

  if (link) link.tabIndex = -1;
  const brand = brandP ? el('div', 'hb-tile-brand', {}, svgIcon(/^\s*HUGO/i.test(text(brandP.querySelector('em'))) ? 'hugo_logo' : 'boss_logo', /orange/i.test(text(brandP)) ? 'hb-tile-logo is-orange' : 'hb-tile-logo'), brandP) : null;
  const infoBox = el(
    'div',
    'hb-tile-info',
    {},
    titleP ? el('div', 'hb-tile-title', {}, titleP) : null,
    el('div', 'hb-tile-price', {}, priceP),
    rest.length ? el('div', 'hb-tile-vat', {}, ...rest) : null,
    brand,
    swatches || moreP ? el('div', 'hb-tile-swatches', {}, swatches, moreButton(moreP, link)) : null,
  );
  if (swatches) {
    swatches.querySelectorAll('a').forEach((a) => {
      const img = a.querySelector('img');
      if (img) a.setAttribute('aria-label', img.alt);
      a.querySelectorAll('picture').forEach((p) => tileSized(p, 750));
    });
  }
  // tile not hydrated at capture (no image, no title): keep the tile box, the grid keeps its rows
  const cls = !count && !title ? 'hb-tile is-pending' : 'hb-tile';
  return el('article', cls, {}, el('div', 'hb-tile-gallery-wrap', {}, box), infoBox);
}

// a <p> that is nothing but one link: a CTA (a link inside running copy is not)
const isLinkP = (p) => {
  const a = p.querySelector('a');
  return !!a && p.querySelectorAll('a').length === 1 && text(p) === text(a);
};

// light tile: an <em> subline, copy with inline links and/or several CTA paragraphs — dark text
// on the image's light gradient, every link stays a link (no card link around nested links)
function buildLightPromo(media, ps) {
  const sub = ps.find((p) => p.querySelector('em') && !p.querySelector('strong') && !p.querySelector('a'));
  const headline = ps.find((p) => p.querySelector('strong') && !p.querySelector('a'));
  const ctas = ps.filter(isLinkP);
  const copy = ps.filter((p) => p !== sub && p !== headline && !ctas.includes(p));
  const list = pics(media);
  list.forEach((p, i) => p.classList.add(i === 0 ? 'is-large' : 'is-small'));
  const box = el(
    'div',
    'hb-promo-box',
    {},
    sub ? el('div', 'hb-promo-subline', {}, sub) : null,
    headline ? el('div', 'hb-promo-headline', {}, headline) : null,
    el('div', 'hb-promo-copy', {}, ...copy),
    ctas.length ? el('div', 'hb-promo-links', {}, ...ctas) : null,
  );
  return el('div', 'hb-promo is-light', {}, el('div', 'hb-promo-frame', {}, el('div', 'hb-promo-media', {}, ...list), box));
}

function buildPromo(media, info) {
  const ps = [...info.querySelectorAll('p')];
  const multi = ps.filter(isLinkP).length > 1 || ps.some((p) => p.querySelector('a') && !isLinkP(p));
  if (multi || ps.some((p) => p.querySelector('em') && !p.querySelector('strong, a'))) return buildLightPromo(media, ps);
  const headline = ps.find((p) => p.querySelector('strong') && !p.querySelector('a'));
  const ctaP = ps.find((p) => p.querySelector('a'));
  const copy = ps.filter((p) => p !== headline && p !== ctaP);
  const a = ctaP ? ctaP.querySelector('a') : null;
  const href = a ? a.href : undefined;
  const title = a ? a.title : undefined;
  // card-as-link (EW6): read the href, unwrap the inner anchor, the paragraph stays
  if (a) a.replaceWith(...a.childNodes);
  const list = pics(media);
  list.forEach((p, i) => p.classList.add(i === 0 ? 'is-large' : 'is-small'));
  const mediaBox = el('div', 'hb-promo-media', {}, ...list);
  const box = el(
    'div',
    'hb-promo-box',
    {},
    headline ? el('div', 'hb-promo-headline', {}, headline) : null,
    el('div', 'hb-promo-copy', {}, ...copy),
    ctaP ? el('div', 'hb-promo-cta', {}, ctaP) : null,
  );
  return el('div', 'hb-promo', {}, el('a', 'hb-promo-link', { href, title }, mediaBox, box));
}

function pagination(block) {
  const section = block.closest('.section');
  if (!section) return;
  const head = section.querySelector('.default-content-wrapper h3');
  if (!head) return;
  const wrap = head.closest('.default-content-wrapper');
  if (wrap.querySelector('.hb-pagination-track')) return;
  const [seen, total] = (text(head).match(/\d+/g) || []).map(Number);
  const pct = seen && total ? Math.min(100, (100 * seen) / total) : 100;
  wrap.classList.add('hb-pagination');
  const bar = el('div', 'hb-pagination-bar', { style: `width:${pct}%` });
  head.after(el('div', 'hb-pagination-track', { 'aria-hidden': 'true' }, bar));
  // load-more CTA authored after the headline (<p><a> or <p><strong><a>): the source's black bar
  const cta = [...wrap.querySelectorAll('p')].find((p) => p.querySelector('a'));
  if (cta) {
    cta.classList.add('hb-pagination-cta');
    cta.querySelector('a').append(svgIcon('icon_arrow_to_right'));
  }
}

export default async function decorate(block) {
  const rows = [...block.children];
  let labels = [];
  const grid = el('div', 'hb-grid');
  rows.forEach((row) => {
    const cells = [...row.children];
    const first = cells[0];
    if (!first) return;
    const list = first.querySelector('ul');
    if (list && !first.querySelector('img, picture, a')) {
      labels = [...list.children].map((li) => {
        const t = text(li);
        return t === '-' ? '' : t;
      });
      row.dataset.role = 'labels';
    }
  });
  rows.forEach((row) => {
    if (row.dataset.role === 'labels') return;
    const [media, info] = row.children;
    if (!media || !info) return;
    const isPromo = !!info.querySelector('p strong') && ![...info.querySelectorAll('p')].some((p) => PRICE.test(text(p)));
    grid.append(isPromo ? buildPromo(media, info) : buildTile(media, info, labels));
  });
  block.replaceChildren(grid);
  pagination(block);
}
