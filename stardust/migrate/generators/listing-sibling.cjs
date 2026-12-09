#!/usr/bin/env node
// listing-sibling.cjs — the listing template's sibling generator (forked from the archetype's
// gated prototype generator, stardust/.work/proto/gen2.cjs). Renders a listing page's
// slot-typed DOM (hb-* classes) from its captured page record so the template encoder
// (stardust/deploy/encoders/listing.mjs) can convert it.
// Every string, href, title, aria-label and alt comes from the captured page record
// (stardust/current/pages/<slug>.{json,html}). Hidden widget content (filter drawer, swatch
// dialogs, quick-shop panel) is mirrored through mirror(): tags, text and accessibility
// attributes only, source classes mapped to prototype classes or dropped.
//
// Usage: node stardust/migrate/generators/listing-sibling.cjs --slug <slug> [--out <file>]
//   reads   stardust/current/pages/<slug>.{json,html}, stardust/replica/harvest/de-header-flyouts.json
//   writes  stardust/.work/migrate/siblings/<slug>-proposed.html (or --out)
const fs = require('fs');
const path = require('path');
const argv = process.argv.slice(2);
if (!argv.length || argv.includes('--help') || argv.includes('-h')) {
  console.log('Usage: node stardust/migrate/generators/listing-sibling.cjs --slug <slug> [--out <file>]\n'
    + '  reads stardust/current/pages/<slug>.{json,html}; writes stardust/.work/migrate/siblings/<slug>-proposed.html');
  process.exit(0);
}
const argOf = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; };
const SLUG = argOf('--slug');
if (!SLUG) { console.error('listing-sibling.cjs: --slug is required'); process.exit(2); }
let cheerio;
try { cheerio = require('cheerio'); } catch { cheerio = require(process.env.CHEERIO_CJS || '/app/node_modules/cheerio'); }
const ROOT = path.resolve(__dirname, '../../..') + '/';
const OUT = argOf('--out') || ROOT + `stardust/.work/migrate/siblings/${SLUG}-proposed.html`;
const page = JSON.parse(fs.readFileSync(ROOT + `stardust/current/pages/${SLUG}.json`, 'utf8'));
const $ = cheerio.load(fs.readFileSync(ROOT + `stardust/current/pages/${SLUG}.html`, 'utf8'));
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const norm = (s) => String(s ?? '').replace(/[ \t\n\r\f]+/g, ' ').replace(/^[ \t\n\r\f]+|[ \t\n\r\f]+$/g, '');
const T = (el) => norm($(el).text());
const own = (el) => norm($(el).contents().filter((i, n) => n.type === 'text').text());
const useId = (svg) => (($(svg).find('use').attr('href') || $(svg).find('use').attr('xlink:href') || '').split('#')[1] || '');
const usedIcons = new Set();
const A = (name, v) => (v === undefined || v === null ? '' : ` ${name}="${esc(v)}"`);
// icon: <svg> with the source's <title> (when it had one) and our sprite
function icon(id, { title, cls = '', hidden = false, w, h } = {}) {
  usedIcons.add(id);
  return `<svg${cls ? ` class="${cls}"` : ''}${hidden ? ' aria-hidden="true"' : ''}${A('width', w)}${A('height', h)}>${title ? `<title>${esc(title)}</title>` : ''}<use href="assets/icons.svg#${id}"></use></svg>`;
}
function iconFrom(svg, cls = '') {
  const $s = $(svg);
  const t = $s.children('title').length ? $s.children('title').text() : undefined;
  return icon(useId(svg), { title: t, cls, hidden: $s.attr('aria-hidden') === 'true', w: $s.attr('width'), h: $s.attr('height') });
}

// ---------- mirror(): sanitized re-authoring of hidden widget content ----------
const KEEP = ['href', 'title', 'aria-label', 'aria-hidden', 'alt', 'role', 'type', 'name', 'value', 'for', 'id', 'tabindex', 'src', 'loading', 'disabled', 'selected', 'hidden', 'aria-labelledby', 'aria-controls', 'aria-live', 'target', 'rel', 'width', 'height'];
const SKIP = new Set(['script', 'style', 'noscript', 'template', 'iframe', 'link', 'meta', 'source']);
function mirror(node, map = {}) {
  if (!node) return '';
  if (node.type === 'text') return esc(node.data);
  if (node.type !== 'tag' && node.type !== 'script' && node.type !== 'style') return '';
  const tag = node.name;
  if (SKIP.has(tag)) return '';
  if (tag === 'svg') {
    if ($(node).find('use').length) return iconFrom(node, mapCls($(node).attr('class'), map));
    return ''; // decorative inline vector without a sprite reference
  }
  let attrs = '';
  for (const k of KEEP) {
    let v = node.attribs[k];
    if (v === undefined) continue;
    if (k === 'src' && v.startsWith('//')) v = 'https:' + v;
    if (k === 'checked' || k === 'disabled' || k === 'selected' || k === 'hidden') { attrs += ` ${k}`; continue; }
    attrs += A(k, v);
  }
  if (node.attribs.checked !== undefined) attrs += ' checked';
  const cls = mapCls(node.attribs.class, map);
  if (cls) attrs = ` class="${cls}"` + attrs;
  if (tag === 'img' || tag === 'input' || tag === 'br' || tag === 'hr') return `<${tag}${attrs}>`;
  return `<${tag}${attrs}>${(node.children || []).map((c) => mirror(c, map)).join('')}</${tag}>`;
}
function mapCls(cls, map) {
  if (!cls) return '';
  const out = [];
  for (const c of cls.split(/\s+/)) if (map[c]) out.push(map[c]);
  return [...new Set(out)].join(' ');
}

// ---------- Top banner (outside the gated header root) ----------
const ribbons = $('.dch-topbanner__ribbon').map((i, r) => {
  const tc = $(r).find('.dch-topbanner__text-container').first();
  const a = tc.find('a').first();
  const text = a.length
    ? `<p class="hb-topbanner__text"><b><a href="${esc(a.attr('href'))}">${esc(T(a))}</a></b></p>`
    : `<p class="hb-topbanner__text"><b>${esc(T(tc))}</b></p>`;
  const lc = $(r).find('.dch-topbanner__links-container');
  const links = lc.length ? `<div class="hb-topbanner__links">${lc.children().map((j, l) => (l.name === 'a'
    ? `<a href="${esc($(l).attr('href'))}" title="${esc(norm($(l).attr('title')))}"><span>${esc(T(l))}</span></a>`
    : `<p class="hb-topbanner__sep">${esc(T(l))}</p>`)).get().join('')}</div>` : '';
  return `      <div class="hb-topbanner__ribbon${i === 0 ? ' is-active' : ''}">${text}${links}</div>`;
}).get().join('\n');
const playSvg = '<svg viewBox="0 0 41 40" fill="none" aria-hidden="true"><circle cx="20.7544" cy="20.5676" r="19" transform="rotate(-180 20.7544 20.5676)" fill="#1C1C1C" stroke="white" stroke-width="2"></circle><line x1="15.7544" y1="12.5676" x2="15.7544" y2="28.5676" stroke="#FBFBFB" stroke-width="4"></line><line x1="25.7544" y1="12.5676" x2="25.7544" y2="28.5676" stroke="#FBFBFB" stroke-width="4"></line></svg>';

// ---------- Header ----------
// flyout marketing cards, harvested from the live hover states (stardust/replica/harvest/de-header-flyouts.json)
const FLY = JSON.parse(fs.readFileSync(ROOT + 'stardust/replica/harvest/de-header-flyouts.json', 'utf8'));
function slot(label, first) {
  const cards = first && FLY[label] ? FLY[label].cards : [];
  if (!cards.length) return '<div class="hb-flyout__slot"></div>';
  const btns = cards.length > 3 ? `<div class="hb-flyout__slot-btns"><button type="button" class="hb-flyout__slot-btn hb-flyout__slot-btn--prev" aria-label="Previous slide" disabled>${icon('icon_arrow_to_right')}</button><button type="button" class="hb-flyout__slot-btn hb-flyout__slot-btn--next" aria-label="Next slide">${icon('icon_arrow_to_right')}</button></div>` : '';
  return `<div class="hb-flyout__slot">${btns}<div class="hb-flyout__cards">${cards.map((c) => `<a class="hb-mcard" href="${esc(c.href)}" title="${esc(c.title)}"><img src="${esc(c.img)}" alt="${esc(c.alt)}" width="468" height="782" loading="lazy"><${c.labelTag === 'span' ? 'span' : 'div'} class="hb-mcard__label${c.labelTag === 'span' ? ' hb-mcard__label--link' : ''}" style="color: ${esc(c.color)}">${esc(c.label)}</${c.labelTag === 'span' ? 'span' : 'div'}></a>`).join('')}</div></div>`;
}
const navItems = $('.main-header__nav-list > li').map((i, li) => {
  const a = $(li).children('a').first();
  const label = own(a);
  const back = $(li).find('.main-header__nav-flyout-back-button');
  const backHead = $(li).find('.main-header__nav-flyout-back-headline');
  const groups = $(li).find('.flyout-nav__third-level > li').map((j, t) => {
    const ta = $(t).children('a').first();
    const links = $(t).find('.flyout-nav__fourth-level-list > li > a').map((k, f) => {
      const inner = $(f).find('strong').length ? `<strong>${esc(T(f))}</strong>` : esc(T(f));
      return `<li><a href="${esc($(f).attr('href'))}">${inner}</a></li>`;
    }).get().join('');
    return `<li class="hb-flyout__group${j === 0 ? ' is-active' : ''}"><a class="hb-flyout__group-link" href="${esc(ta.attr('href'))}">${esc(own(ta))}${iconFrom(ta.find('svg').first())}</a>`
      + `<div class="hb-flyout__panel">${slot(own($(li).children('a').first()), j === 0)}${links ? `<ul class="hb-flyout__links">${links}</ul>` : ''}</div></li>`;
  }).get().join('');
  return `          <li class="hb-nav__item">
            <a class="hb-nav__link" href="${esc(a.attr('href'))}">${esc(label)}${iconFrom(a.find('svg').first())}</a>
            <div class="hb-flyout">
              <div class="hb-flyout__back"><button class="hb-flyout__back-btn"${A('title', back.attr('title'))}>${iconFrom(back.find('svg').first())}</button><a href="${esc(backHead.attr('href'))}"><strong>${esc(T(backHead))}</strong></a></div>
              <ul class="hb-flyout__groups">${groups}</ul>
            </div>
          </li>`;
}).get().join('\n');
const smallNav = mirror($('.main-header__small-nav-list')[0], {
  'main-header__small-nav-list': 'hb-smallnav__list', 'main-header__small-nav-link': 'hb-smallnav__link', hide: 'hb-hidden', 'main-header__small-nav-icon': 'hb-smallnav__icon',
});
const iconNav = mirror($('.header-icon-nav__list')[0], {
  'header-icon-nav__list': 'hb-header__icon-list', 'header-icon-nav__item--desktop': 'is-desktop', 'header-icon-nav__button': 'hb-header__icon-btn',
  'header-icon-nav__icon--account-signed-in': 'hb-header__icon-signed-in', 'header-icon-nav__counter': 'hb-header__icon-counter',
});
const logo = $('.main-header__logo-link');
// search overlay (source: div.search-header, a sibling of the header)
const sh = $('.search-header');
const shForm = sh.find('form');
const shSuggest = sh.find('.html-slot-container li a').map((i, a) => `<li><a href="${esc($(a).attr('href'))}" class="hb-search__suggestion">${iconFrom($(a).find('svg'))}${esc(T(a))}</a></li>`).get().join('');
const searchOverlay = `<div class="hb-search" id="hb-search" hidden>
    <div class="hb-search__bar">
      <form class="hb-search__form" role="search" method="get" name="simpleSearch" action="${esc(shForm.attr('action'))}" novalidate>
        <input id="simpleSearch-search-header" class="hb-search__input" type="text" name="q" value="" placeholder=" " autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">
        <label for="simpleSearch-search-header" class="hb-search__label">${esc(T(sh.find('label[for="simpleSearch-search-header"]')))}</label>
        <input id="search-header__suggestion" class="hb-search__input hb-search__input--suggestion" aria-hidden="true" disabled>
        <label for="search-header__suggestion" class="hb-visually-hidden" aria-hidden="true">${esc(T(sh.find('label[for="search-header__suggestion"]')))}</label>
        <button class="hb-search__submit" type="submit" value="Suchen" aria-label="${esc(sh.find('button[type=submit]').attr('aria-label'))}" title="${esc(sh.find('button[type=submit]').attr('title'))}">${iconFrom(sh.find('button[type=submit] svg'))}</button>
        <button type="button" title="${esc(sh.find('button[type=button]').attr('title'))}" class="hb-search__clear">${esc(T(sh.find('button[type=button]').first()))}</button>
        <button type="button" class="hb-search__close" aria-label="${esc(sh.find('.search-header__button-close').attr('aria-label'))}" tabindex="-1">${icon('icon_close')}</button>
      </form>
      <div class="hb-search__context">${mirror($('.header-icon-nav__list')[0], { 'header-icon-nav__list': 'hb-header__icon-list', 'header-icon-nav__item--desktop': 'is-desktop', 'header-icon-nav__item--search': 'hb-hidden', 'header-icon-nav__button': 'hb-header__icon-btn', 'header-icon-nav__icon--account-signed-in': 'hb-header__icon-signed-in', 'header-icon-nav__counter': 'hb-header__icon-counter' })}</div>
    </div>
    <div class="hb-search__content-wrap">
      <div class="hb-search__content">
        <div class="hb-search__row">
          <div class="hb-search__history" hidden><div>${esc(T(sh.find('.search-history-title')))}</div><ul></ul></div>
          <div class="hb-search__suggest">
            <div class="hb-search__headline">${esc(T(sh.find('.search-header__suggestion-headline')))}</div>
            <a class="hb-search__promo" href="https://www.hugoboss.com/de/search">
              <svg class="hb-search__promo-icon" viewBox="0 0 48 32" aria-hidden="true"><path d="M24 9.5c0-2 1.6-3.5 3.5-3.5S31 7.6 31 9.5c0 1.6-1 2.6-2.4 3.4-1.3.7-2.4 1.5-2.4 3.1v.5M26 16.5 3 27.5h42L26 16.5Z" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 2l1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3ZM45 9l.6 1.6 1.6.6-1.6.6L45 13.4l-.6-1.6-1.6-.6 1.6-.6L45 9Z" fill="#000"/></svg>
              <span class="hb-search__promo-text"><strong>Dein neues Sucherlebnis</strong><span>Finde blitzschnell, was du brauchst.</span></span>
              ${icon('icon_arrow_to_right', { cls: 'hb-search__promo-arrow' })}
            </a>
            <div class="hb-search__slot"><ul>${shSuggest}</ul></div>
          </div>
        </div>
      </div>
    </div>
    <div class="hb-search__background"></div>
  </div>`;
const skip = $('#skiplinkmain a');
const burger = $('.main-header__burger');

// ---------- Main ----------
const bcSkip = $('.search-result__breadcrumbs-container .skiplink__link');
const crumbs = $('.breadcrumb__item').map((i, li) => {
  const a = $(li).children('a');
  const sep = $(li).find('.breadcrumb__separator').length ? '<span class="hb-breadcrumbs__sep">|</span>' : '';
  if (a.length) return `<li><a href="${esc(a.attr('href'))}" title="${esc(a.attr('title'))}"><span>${esc(T(a))}</span></a>${sep}</li>`;
  const s = $(li).children('span').first();
  return `<li><span title="${esc(s.attr('title'))}" aria-current="page"><span>${esc(T(s))}</span></span></li>`;
}).get().join('');
const h1 = $('h1.search-result-options__headline');
const sw = $('.secondary-nav__wrapper');
const tabEdges = sw.find('.fade-out-slider__button').map((i, b) => `<button type="button" class="hb-tabs__edge hb-tabs__edge--${i ? 'next' : 'prev'}" aria-label="${esc($(b).attr('aria-label'))}" disabled>${iconFrom($(b).find('svg'))}</button>`).get();
const tabSkip = sw.find('#skiplinkslidernavigation a');
const tabs = sw.find('nav.secondary-nav a').map((i, a) => `<a href="${esc($(a).attr('href'))}"${$(a).hasClass('secondary-nav__item--active') ? ' aria-current="page"' : ''}>${esc(T(a))}</a>`).get().join('');
const fbtn = $('.search-result-options__filter-button');
const tag = $('.search-result__refinements .search-result__refinement-tag').first();
const clear = $('.search-result__refinements .search-result__refinement-clear-all');
const drawer = mirror($('#secondary')[0], {
  searchrefinebarwrapper: 'hb-drawer__inner', refinements__header: 'hb-drawer__head', 'refinebar__header-headline': 'hb-drawer__title',
  'search-refinebar__sorting-list': 'hb-drawer__sort', 'search-refinebar__refinement': 'hb-drawer__group',
  'search-refinebar__refinement__text--brand': 'hb-drawer__group-title', skiplink: 'hb-skiplink', 'hide-s': 'hb-hidden',
  'refinebar__actions': 'hb-drawer__actions', 'refinebar__button-close': 'hb-drawer__apply', 'fitanalytics__size-recommendation--hidden': 'hb-hidden',
  'fitanalytics__size-recommendation-info--tooltip': 'hb-hidden', 'tab-content': 'hb-drawer__tab', active: 'is-active',
});

// swatch area: dialog + mobile list mirrored (hidden), visible row authored-by-map
const SWMAP = {
  'swatch-list__container-wrapper': 'hb-swatch-area', 'swatch-list__all-colors-desktop': 'hb-swatch-dialog', 'swatch-list__close-desktop': 'hb-swatch-dialog__close',
  'swatch-list__all-colors-desktop__title': 'hb-swatch-dialog__title', 'swatch-list__all-colors-desktop__grid': 'hb-swatch-dialog__grid', 'display-none': 'hb-hidden',
  'swatch-list__wrapper': 'hb-tile__swatches', 'swatch-list__wrapper-title': 'hb-tile__swatch-title', 'swatch-list__colors-wrapper': 'hb-swatches-wrap',
  'swatch-list__colors': 'hb-swatches', 'swatch-list__button': 'hb-swatch', 'swatch-list__button--is-selected': 'is-selected', 'swatch-list__image': 'hb-swatch__img',
  'swatch-list__more-colors': 'hb-swatch-more', 'swatch-list__count--underline': 'hb-swatch-more__n', strong: 'hb-strong',
};
function tile(wrap, { rail = false } = {}) {
  const art = $(wrap).find('article').first();
  const ga = art.find('.js-product-tile__product-image').first();
  // one container-query slide per source slide: the source's six renditions (s … xxxl),
  // the one matching the slide's own width is displayed (lifted @container thresholds)
  const slides = art.find('.slides__slide').map((i, s) => {
    const pics = $(s).find('picture').map((j, p) => {
      const size = ($(p).attr('class').match(/product-tile__picture--(\w+)/) || [])[1];
      const img = $(p).find('img').first();
      const srcset = $(p).find('source').attr('srcset');
      return `<picture class="hb-tile__pic hb-tile__pic--${size}">${srcset ? `<source srcset="${esc(srcset)}">` : ''}<img src="${esc(img.attr('src'))}" alt="${esc(img.attr('alt'))}" width="264" height="400" loading="${i === 0 ? 'eager' : 'lazy'}"></picture>`;
    }).get().join('');
    return `<div class="hb-tile__slide">${pics}</div>`;
  }).get().join('');
  const wish = art.find('button.toggle').first();
  const arrows = art.find('.slides__button').map((i, b) => `<button type="button" class="hb-tile__arrow hb-tile__arrow--${$(b).hasClass('slides__button--prev') ? 'prev' : 'next'}" aria-label="${esc($(b).attr('aria-label'))}"${A('tabindex', $(b).attr('tabindex'))}${A('aria-hidden', $(b).attr('aria-hidden'))}>${iconFrom($(b).find('svg'))}</button>`).get().join('');
  const ind = art.find('.product-tile-plp__image-indicator');
  const indicator = rail ? '' : `<div class="hb-tile__indicator" aria-hidden="true"><span style="width:50%"></span></div>`;
  const qs = art.find('.product-tile-plp__quickshop-size-header').first();
  const quick = art.find('.product-tile-plp__quickshop-mobile').first();
  const tl = art.find('.product-tile-plp__title-link').first();
  const bf = art.find('.product-tile-plp__brand-and-flags').first();
  const brand = bf.children().map((i, c) => (c.name === 'svg'
    ? icon(useId(c), { title: $(c).children('title').text(), cls: /orange/.test($(c).attr('class') || '') ? 'hb-tile__logo is-orange' : 'hb-tile__logo' })
    : `<span class="hb-tile__flag">${esc(T(c))}</span>`)).get().join('');
  const flags = rail ? bf.find('.product-tile-plp__info-flag').map((i, f) => `<span>${esc(T(f).replace(/^\|\s*/, ''))}</span>`).get().join('') : '';
  const swatches = mirror(art.find('.product-tile-plp__swatches .swatch-list__container-wrapper')[0], SWMAP);
  return `<article class="hb-tile">
          <div class="hb-tile__gallery-wrap">
          <div class="hb-tile__media">
            <a class="hb-tile__gallery" href="${esc(ga.attr('href'))}" title="${esc(ga.attr('title'))}" aria-label="${esc(ga.attr('aria-label'))}"><div class="hb-tile__slides">${slides}</div></a>
            <button class="hb-tile__wish" title="${esc(wish.attr('title'))}" tabindex="0" aria-label="${esc(wish.attr('aria-label'))}"><span class="hb-tile__announcer" aria-live="polite"></span><span class="hb-tile__wish-icons">${icon('icon_favorite', { cls: 'is-off' })}${icon('icon_favorite_fill', { cls: 'is-on' })}</span></button>
            ${arrows}${ind.length || !rail ? indicator : ''}
          </div>
          ${flags ? `<div class="hb-tile__flags">${flags}</div>` : ''}
          ${qs.length ? `<div class="hb-tile__quickshop" tabindex="0"><div><div><strong>${esc(T(qs.find('strong')))}</strong> ${esc(own(qs.children('div').first()))}</div></div><div class="hb-tile__quickshop-sizes"></div></div>` : ''}
          ${quick.length ? `<div class="hb-tile__buttons"><button class="hb-tile__quick" tabindex="0" title="${esc(quick.attr('title'))}" aria-label="${esc(quick.attr('aria-label'))}">${iconFrom(quick.find('svg'))}</button></div>` : ''}
          </div>
          <div class="hb-tile__info">
            <div class="hb-tile__title"><a class="hb-tile__title-link" href="${esc(tl.attr('href'))}" title="${esc(tl.attr('title'))}" tabindex="-1">${esc(T(tl))}</a></div>
            <div class="hb-tile__price"><div class="hb-tile__amount">${esc(T(art.find('.pricing__main-price').first()))}</div><div class="hb-tile__vat">${esc(T(art.find('.pricing__vat').first()))}</div></div>
            <div class="hb-tile__brand">${brand}</div>
            <div class="hb-tile__swatch-col">${swatches}</div>
          </div>
        </article>`;
}
function promo(wrap) {
  const s = $(wrap).find('section').first();
  const a = s.find('a').first();
  const sources = s.find('source').map((j, so) => `<source type="image/webp" media="${esc($(so).attr('media'))}" srcset="${esc($(so).attr('srcset'))}" width="${esc($(so).attr('width'))}" height="${esc($(so).attr('height'))}">`).get().join('');
  const large = s.find('img.dch-image-item__fallback--large');
  const small = s.find('img.dch-image-item__fallback--small');
  const p = s.find('.dch-textbox-item__link-items p').first();
  // light content tile (no dch-core--invert, not a card link): subline, copy with inline links and
  // standalone CTA links on the image's light gradient — every link stays a link
  if (!s.hasClass('dch-core--invert') && !s.children('a').length) {
    const copy = s.find('.dch-textbox-item__copy p').first();
    const copyHtml = copy.contents().map((j, n) => (n.type === 'text' ? esc(n.data.replace(/[ \t\n\r\f]+/g, ' ')) : n.tagName === 'a' ? `<a href="${esc($(n).attr('href'))}" title="${esc($(n).attr('title'))}">${esc(T(n))}</a>` : esc(T(n)))).get().join('');
    const ctas = s.find('.dch-textbox-item__link-items a').map((j, a2) => `<a class="hb-promo__cta" href="${esc($(a2).attr('href'))}" title="${esc($(a2).attr('title'))}"><span class="hb-promo__cta-text">${esc(T($(a2).find('.dch-links-item__text')))}</span></a>`).get().join('');
    const sub = T(s.find('.dch-textbox-item__subline'));
    return `<div class="hb-promo hb-promo--light">
          <picture class="hb-promo__media">${sources}<img class="is-large" src="${esc(large.attr('src'))}" alt="${esc(large.attr('alt'))}" width="797" height="1300" loading="eager"><img class="is-small" src="${esc(small.attr('src'))}" alt="${esc(small.attr('alt'))}" width="767" height="1000" loading="eager"></picture>
          <div class="hb-promo__box">
            ${sub ? `<div class="hb-promo__subline">${esc(sub)}</div>` : ''}
            <div class="hb-promo__headline">${esc(T(s.find('.dch-textbox-item__headline')))}</div>
            <div class="hb-promo__copy"><span><p>${copyHtml.trim()}</p></span></div>
            <div class="hb-promo__links">${ctas}</div>
          </div>
        </div>`;
  }
  return `<div class="hb-promo">
          <a class="hb-promo__link" href="${esc(a.attr('href'))}" title="${esc(a.attr('title'))}">
            <picture class="hb-promo__media">${sources}<img class="is-large" src="${esc(large.attr('src'))}" alt="${esc(large.attr('alt'))}" width="797" height="1300" loading="eager"><img class="is-small" src="${esc(small.attr('src'))}" alt="${esc(small.attr('alt'))}" width="767" height="1000" loading="eager"></picture>
            <div class="hb-promo__box">
              <div class="hb-promo__headline">${esc(T(s.find('.dch-textbox-item__headline')))}</div>
              <div class="hb-promo__copy"><span><p>${esc(T(s.find('.dch-textbox-item__copy p').first()))}</p></span></div>
              <div class="hb-promo__links"><p class="hb-promo__cta" title="${esc(p.attr('title'))}"><span class="hb-promo__cta-text">${esc(T(p.find('.dch-links-item__text')))}</span><span class="hb-promo__cta-icon">${iconFrom(p.find('svg'))}</span></p></div>
            </div>
          </a>
        </div>`;
}
const grid = $('#search-result-items').children('.search-result-items__grid-tile').map((i, t) => ($(t).hasClass('search-result-items__content-tile') ? promo(t) : tile(t))).get().join('\n        ');
const recoW = $('.recommendationwrapper.more-products-content--visible');
const railBtns = recoW.find('.productrail__button').map((i, b) => `<button type="button" class="hb-rail__btn hb-rail__btn--${$(b).hasClass('productrail__button--prev') ? 'prev' : 'next'}" aria-label="${esc($(b).attr('aria-label'))}"${A('tabindex', $(b).attr('tabindex'))}${A('aria-hidden', $(b).attr('aria-hidden'))}>${iconFrom($(b).find('svg'))}</button>`).get().join('');
const rail = recoW.find('.productrail__item').filter((i, it) => $(it).find('article').length).map((i, it) => `<li class="hb-rail__item">${tile($(it).find('.search-result-items__grid-tile').first(), { rail: true })}</li>`).get().join('\n          ');
const pag = $('.simplepagination');
const sim = $('.similar-products');

// ---------- Footer ----------
const ftArea = $('#footer .dch-teaser-banner__content');
const ftSources = ftArea.find('source').map((j, so) => `<source type="image/webp" media="${esc($(so).attr('media'))}" srcset="${esc($(so).attr('srcset'))}">`).get().join('');
const ftL = ftArea.find('img.dch-image-item__fallback--large');
const ftS = ftArea.find('img.dch-image-item__fallback--small');
const ftParas = ftArea.find('.dch-textbox-item__copy-content p').map((i, p) => {
  const b = $(p).children('b');
  return b.length && T(b) === T(p) ? `<p class="hb-footer-teaser__lead"><b>${esc(T(p))}</b></p>` : `<p>${esc(T(p))}</p>`;
}).get().join('');
const ftCta = ftArea.find('.dch-textbox-item__link-items a').first();
const footCols = $('.dch-footer__item').map((i, it) => {
  const $it = $(it);
  const headEl = $it.find('.dch-footer__item-headline');
  const head = own(headEl);
  const arrow = iconFrom(headEl.find('svg').first());
  const img = $it.find('img.dch-image-item__fallback--large');
  const isTeaser = img.length > 0;
  const la = $it.find('.dch-footer__item-link a');
  const more = la.length ? `<div class="hb-footer-col__more"><a href="${esc(la.attr('href'))}" title="${esc(la.attr('title'))}"${A('target', la.attr('target'))}><span class="hb-footer-col__more-icon">${iconFrom(la.find('svg'))}</span><span>${esc(T(la.find('.dch-links-item__text')))}</span></a></div>` : '';
  let body;
  if (isTeaser) {
    const ia = $it.find('.dch-footer__item-content > a');
    const st = (img.attr('style') || '').replace(/^object-position:\s*/, '').replace(/;\s*$/, '') || '0 0';
    body = `<a class="hb-footer-col__teaser" href="${esc(ia.attr('href'))}"><span class="hb-footer-col__media"><img src="${esc(img.attr('src'))}" alt="${esc(img.attr('alt'))}" width="640" height="343" loading="lazy" style="object-position: ${esc(st)}"></span><span class="hb-footer-col__copy">${esc(T($it.find('.dch-footer__item-copy').first()))}</span></a>`;
  } else {
    const entries = $it.find('.dch-footer__item-copy').map((j, c) => {
      const $c = $(c);
      if ($c.hasClass('dch-footer__item-payments')) {
        return `<li class="hb-footer-payments">${$c.find('.dch-icon').map((k, ic) => `<span class="${esc(($(ic).attr('class').match(/icon-payment-[\w-]+/) || [''])[0])}"></span>`).get().join('')}</li>`;
      }
      const btn = $c.find('button');
      if (btn.length) return `<li class="is-tight"><button class="hb-chat-trigger" title="${esc(btn.attr('title'))}"><span>${esc(T(btn))}</span></button></li>`;
      const a = $c.find('a');
      return `<li><a href="${esc(a.attr('href'))}" title="${esc(a.attr('title'))}"${A('target', a.attr('target'))}><span>${esc(T(a))}</span></a></li>`;
    }).get().join('');
    body = `<ul class="hb-footer-col__list">${entries}</ul>`;
  }
  return { isTeaser, html: `<div class="hb-footer-col${isTeaser ? '' : ' hb-footer-col--list'}">
            <div class="hb-footer-col__head" role="button" tabindex="0" aria-expanded="false">${esc(head)}<div class="hb-footer-col__arrow">${arrow}</div></div>
            <div class="hb-footer-col__body">${body}${more}</div>
          </div>` };
}).get();
const social = $('.dch-socialbar__link').map((i, a) => `<a class="hb-social__link" data-href="${esc($(a).attr('data-href-boss'))}" target="_blank" rel="noopener" tabindex="0">${iconFrom($(a).find('svg'))}</a>`).get().join('');
const apps = $('.dch-socialbar__appstore-item a');
const gplay = fs.readFileSync(ROOT + 'stardust/prototypes/assets/google-play.svg', 'utf8');
const country = $('.dch-footer__change-country');
const countryA = country.find('a');
const legal = $('.dch-footer__links a').map((i, a) => {
  const strong = $(a).find('strong');
  return `<a href="${esc($(a).attr('href'))}" title="${esc($(a).attr('title'))}"><span class="hb-legal__text">${strong.length ? `<strong>${esc(T(strong))}</strong>` : esc(T(a))}</span></a>`;
}).get().join('');
const paymentPos = {
  'icon-payment-visa': '-10px -795px', 'icon-payment-mastercard': '-10px -371px', 'icon-payment-american-express': '-10px -32px',
  'icon-payment-sofort': '-10px -625px', 'icon-payment-paypal': '-10px -540px', 'icon-payment-apple-pay': '-10px -965px', 'icon-payment-giftcard': '-10px -1045.5px',
};

const html = `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(page.title)}</title>
  <meta name="description" content="${esc(page.description)}">
  <meta property="og:title" content="${esc(page.og.title)}">
  <meta property="og:description" content="${esc(page.og.description)}">
  <meta property="og:image" content="${esc(page.og.image)}">
  <meta property="og:type" content="${esc(page.og.type)}">
  <link rel="canonical" href="${esc(page.url)}">
  <link rel="preload" href="assets/fonts/AvertaPE-Regular.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="assets/fonts/AvertaPE-Bold.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="shared/base.css">
  <link rel="stylesheet" href="shared/chrome.css">
  <link rel="stylesheet" href="shared/motion.css">
  <link rel="stylesheet" href="../../../prototypes/de-herren-anzuege-grau.css">
  <style>${Object.entries(paymentPos).map(([c, p]) => `.hb-footer-payments .${c}{background-position:${p}}`).join('')}</style>
</head>
<body class="de_DE product-list-page">
  <section class="hb-topbanner" data-hb-topbanner>
    <button type="button" class="hb-topbanner__play" aria-pressed="false">${playSvg}</button>
    <div class="hb-topbanner__box"><div class="hb-topbanner__cube">
${ribbons}
    </div></div>
  </section>

  <header class="hb-header">
    <div class="hb-header__bar">
      <div class="hb-header__logo-wrap"><a class="hb-header__logo" href="${esc(logo.attr('href'))}">${(() => { const s = logo.find('svg'); usedIcons.add('full_logo'); return `<svg width="118" height="14" viewBox="0 0 118 14"><title>${esc(s.children('title').text())}</title><use href="assets/icons.svg#full_logo"></use></svg>`; })()}</a></div>
      <div class="hb-skiplink" id="skiplinkmain"><a tabindex="0" href="${esc(skip.attr('href'))}">${esc(T(skip))}</a></div>
      <div class="hb-header__menu" id="hb-menu">
        <nav class="hb-nav">
          <ul class="hb-nav__list">
${navItems}
          </ul>
          <div class="hb-nav__slot"></div>
        </nav>
        <nav class="hb-smallnav">${smallNav}</nav>
      </div>
      <div class="hb-header__right"><nav class="hb-header__icons">${iconNav}</nav></div>
      <div class="hb-header__burger-wrap"><button class="hb-header__burger" title="${esc(burger.attr('title'))}" aria-expanded="false" aria-controls="hb-menu"><span class="hb-header__burger-lines"></span></button></div>
    </div>
  </header>
  <div class="hb-backdrop" data-hb-backdrop></div>
  ${searchOverlay}

  <main id="main" class="hb-plp">
    <div class="hb-plp__results">
      <div class="hb-breadcrumbs">
        <div class="hb-skiplink"><button type="button" role="link" class="hb-skiplink__btn">${esc(T(bcSkip))}</button></div>
        <ol>${crumbs}</ol>
      </div>
      <h1 class="hb-plp__title">${esc(own(h1))} <span class="hb-plp__title-filter">${esc(T(h1.find('span')))}</span></h1>
      <div class="hb-tabs">
        ${tabEdges[0]}
        <div class="hb-tabs__track">
          <div class="hb-skiplink" id="skiplinkslidernavigation"><a tabindex="0" href="${esc(tabSkip.attr('href'))}">${esc(T(tabSkip))}</a></div>
          <nav class="hb-tabs__list">${tabs}</nav>
          <div id="skipslidernavigation"></div>
        </div>
        ${tabEdges[1]}
      </div>
      <div class="hb-tabs__line"></div>
      <div class="hb-filterbar">
        <button class="hb-filterbar__btn" tabindex="0" aria-controls="hb-drawer" aria-expanded="false"><span class="hb-filterbar__icon">${iconFrom(fbtn.find('svg'))}</span><span class="hb-filterbar__text">${esc(T(fbtn.find('.search-result-options__filter-button__text')))}</span></button>
      </div>
      <div class="hb-refinements">
        <div class="hb-refinements__tags"><a class="hb-refinements__tag" href="${esc(tag.attr('href'))}">${iconFrom(tag.find('svg'))}<span>${esc(T(tag))}</span></a></div>
        <a class="hb-refinements__clear" href="${esc(clear.attr('href'))}"><i class="hb-refinements__clear-icon"></i> ${esc(T(clear))}</a>
      </div>
      <aside class="hb-drawer" id="hb-drawer" hidden>
        ${drawer}
      </aside>
      <div class="hb-grid">
        ${grid}
      </div>
      <div class="hb-pagination-wrap">
        <nav class="hb-pagination">
          <h3 class="hb-pagination__title">${esc(T(pag.find('h3')))}</h3>
          <div class="hb-pagination__track"><div class="hb-pagination__bar" style="width: 100%"></div></div>
          <div class="hb-pagination__buttons"></div>
        </nav>
      </div>
    </div>

    <section class="hb-reco">
      <h3 class="hb-reco__head">${esc(T(recoW.find('h3').first()))}</h3>
      <div class="hb-rail" data-hb-rail>
        ${railBtns}
        <div class="hb-rail__viewport">
          <ul class="hb-rail__track">
          ${rail}
          </ul>
        </div>
      </div>
    </section>
    <section class="hb-reco hb-reco--more" hidden>
      <h3 class="hb-reco__head"></h3>
      <div class="hb-rail">${$('.recommendationwrapper.more-products-content .productrail__button').map((i, b) => `<button type="button" class="hb-rail__btn hb-rail__btn--${$(b).hasClass('productrail__button--prev') ? 'prev' : 'next'}" aria-label="${esc($(b).attr('aria-label'))}" tabindex="0">${iconFrom($(b).find('svg'))}</button>`).get().join('')}<div class="hb-rail__viewport"><ul class="hb-rail__track"></ul></div></div>
    </section>
  </main>

  <section class="hb-similar" id="verbolia-linking">
    <h2 class="hb-similar__head">${esc(T(sim.find('h2')))}</h2>
    <div class="hb-similar__list">${sim.find('a').map((i, a) => `<a href="${esc($(a).attr('href'))}">${esc(T(a))}</a>`).get().join('')}</div>
  </section>

  <footer class="hb-footer" id="footer">
    <section class="hb-footer-teaser l_before-animated l_fadeInUpHint">
      <picture class="hb-footer-teaser__media l_before-animated l_fadeInUpHint">${ftSources}<img class="is-large" src="${esc(ftL.attr('src'))}" alt="${esc(ftL.attr('alt'))}" width="1920" height="381" loading="lazy"><img class="is-small" src="${esc(ftS.attr('src'))}" alt="${esc(ftS.attr('alt'))}" width="1024" height="415" loading="lazy"></picture>
      <div class="hb-footer-teaser__box l_before-animated l_fadeInUpHint">
        <div class="hb-footer-teaser__copy"><span class="hb-footer-teaser__copy-content">${ftParas}</span></div>
        <div class="hb-footer-teaser__links"><a class="hb-footer-teaser__cta" href="${esc(ftCta.attr('href'))}" title="${esc(ftCta.attr('title'))}"><span class="hb-footer-teaser__cta-text"><span>${esc(T(ftCta.find('.dch-links-item__text-content')))}</span><span class="hb-footer-teaser__cta-icon">${iconFrom(ftCta.find('svg'))}</span></span></a></div>
      </div>
    </section>
    <div class="hb-footer-main">
      <div class="hb-footer-info">
        <div class="hb-footer-info__group hb-footer-info__group--teasers">
          ${footCols.filter((c) => c.isTeaser).map((c) => c.html).join('\n          ')}
        </div>
        <div class="hb-footer-info__group hb-footer-info__group--lists">
          ${footCols.filter((c) => !c.isTeaser).map((c) => c.html).join('\n          ')}
        </div>
      </div>
      <div class="hb-footer-bottom">
        <div class="hb-social">
          <div class="hb-social__head">${esc(T($('.dch-socialbar__headline')))}</div>
          <div class="hb-social__links">${social}</div>
          <div class="hb-social__apps">
            <div class="hb-social__app"><a title="${esc(apps.eq(0).attr('title'))}" href="${esc(apps.eq(0).attr('href'))}">${(() => { usedIcons.add('appstore'); return '<svg width="120" height="40"><use href="assets/icons.svg#appstore"></use><title>AppStore</title></svg>'; })()}</a></div>
            <div class="hb-social__app"><a title="${esc(apps.eq(1).attr('title'))}" href="${esc(apps.eq(1).attr('href'))}">${gplay}</a></div>
          </div>
        </div>
        <div class="hb-country">
          <span class="hb-country__label">${esc(T(country.children('.dch-links-item__text')))}</span>
          <a title="${esc(countryA.attr('title'))}" href="${esc(countryA.attr('href'))}"><span class="hb-country__text">${esc(T(countryA.find('.dch-links-item__text')))}</span><span class="hb-country__icon">${iconFrom(countryA.find('svg'))}</span></a>
        </div>
        <div class="hb-legal">${legal}</div>
        <p class="hb-copyright">${esc(T($('.dch-footer__copyright')))}</p>
      </div>
    </div>
  </footer>

  <script src="shared/chrome.js" defer></script>
  <script src="shared/motion.js" defer></script>
  <script src="../../../prototypes/de-herren-anzuege-grau.js" defer></script>
</body>
</html>
`;
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, html);
const sprite = fs.readFileSync(ROOT + 'stardust/prototypes/assets/icons.svg', 'utf8');
const missing = [...usedIcons].filter((id) => !sprite.includes(`id="${id}"`));
console.log('wrote', html.length, 'bytes; icons used', usedIcons.size, 'missing from sprite:', missing.join(' ') || 'none');
