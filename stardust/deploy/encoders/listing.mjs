#!/usr/bin/env node
/**
 * listing.mjs — content encoder for the HUGO BOSS listing (PLP) template.
 *
 * Reads one listing page in the template's slot-typed DOM (hb-* classes): the migrated
 * archetype (stardust/migrated/<path>/index.html) or a sibling render
 * (stardust/.work/migrate/siblings/<slug>-proposed.html, written by
 * stardust/migrate/generators/listing-sibling.cjs), plus — optionally — the captured page
 * record (stardust/current/pages/<slug>.html) for the modules the archetype DOM does not
 * carry (the dch-denim-fit category teaser slider, the dch-text-section SEO copy).
 * Writes the DA body fragment (David's Model, ENCODE contract):
 *
 *   section  category-teaser-slider   (only when the capture carries .dch-denim-fit)
 *   section  plp-header               breadcrumbs ul | h1 (filter line in <em>) | tabs ul
 *                                      (active <strong>; dropped when the capture's
 *                                      secondary nav has one item) | filter label + chips + reset |
 *                                      drawer (nested ul) | UI labels ul
 *   section  product-grid             one row per tile (images | info), promo rows
 *                                      (images | <strong> headline, copy, CTA), labels row;
 *                                      pagination headline as default content after it,
 *                                      then the capture's load-more CTA as <p><strong><a>
 *   section  popular-styles           head as default content, one row per rail tile
 *   section  seo text (default content, Style text-section — only when the capture has it)
 *   section  discover-more            head as default content, one-cell link list
 *   metadata Title, Description, Image, nav, footer
 *
 * Links: every href is resolved against the page's source URL and written absolute on the
 * source host (D4); localize-links.mjs rewrites the ones whose target is in the content tree.
 *
 * Usage:
 *   node stardust/deploy/encoders/listing.mjs --in <page.html> --out <content/x.html>
 *        [--capture <stardust/current/pages/slug.html>] [--meta <_meta.json>]
 *        [--source-url <url>] [--locale de] [--json]
 *   --in        hb-* listing DOM (migrated index.html or sibling *-proposed.html)
 *   --capture   captured page HTML; default: derived from --meta slug when that file exists
 *   --meta      sidecar (_meta.json) for title/description/canonical; default: next to --in
 *   --source-url  the page's live URL (default: meta canonical, else <link rel=canonical>)
 *   --locale    chrome locale for nav/footer metadata rows (default: <html lang>)
 * Writes: --out only. Prints one summary line (or JSON with --json).
 */
import fs from 'node:fs';
import path from 'node:path';

const HELP = fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n')
  .slice(2, 39).map((l) => l.replace(/^ \*\/?\s?/, '')).join('\n');

const args = process.argv.slice(2);
if (!args.length || args.includes('--help') || args.includes('-h')) {
  console.log(HELP);
  process.exit(0);
}
const opt = (k, d) => {
  const i = args.indexOf(k);
  return i >= 0 && args[i + 1] ? args[i + 1] : d;
};

let cheerio;
try {
  cheerio = await import('cheerio');
} catch {
  cheerio = await import(process.env.CHEERIO_ESM || '/app/node_modules/cheerio/dist/esm/index.js');
}

const inFile = opt('--in');
const outFile = opt('--out');
if (!inFile || !outFile) {
  console.error('listing.mjs: --in and --out are required (--help)');
  process.exit(2);
}
const metaFile = opt('--meta', path.join(path.dirname(inFile), '_meta.json'));
const meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')) : {};
const $ = cheerio.load(fs.readFileSync(inFile, 'utf8'));
const sourceUrl = opt('--source-url', meta.metadata?.canonical || $('link[rel="canonical"]').attr('href'));
if (!sourceUrl) {
  console.error('listing.mjs: no source URL (pass --source-url)');
  process.exit(2);
}
const locale = opt('--locale', $('html').attr('lang') || meta.metadata?.lang || 'de');
let captureFile = opt('--capture');
const slugGuess = meta.slug || path.basename(inFile).replace(/-proposed\.html$/, '');
if (!captureFile && slugGuess) {
  const guess = path.join('stardust/current/pages', `${slugGuess}.html`);
  if (fs.existsSync(guess)) captureFile = guess;
}
const captureHtml = captureFile ? fs.readFileSync(captureFile, 'utf8') : '';
const $c = captureFile ? cheerio.load(captureHtml) : null;

// ---------- helpers ----------
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const norm = (s) => String(s ?? '').replace(/[ \t\n\r\f ]+/g, ' ').trim();
const T = (el, q = $) => norm(q(el).text());
const own = (el) => norm($(el).contents().filter((i, n) => n.type === 'text').text());
// absolute source-host URL; the migrate driver's folder links (x/index.html) become x/
function href(raw) {
  if (!raw) return '';
  try {
    const u = new URL(raw, sourceUrl);
    if (u.pathname.endsWith('/index.html')) u.pathname = u.pathname.slice(0, -'index.html'.length);
    return u.href;
  } catch {
    return raw;
  }
}
const src = (raw) => (raw && raw.startsWith('//') ? `https:${raw}` : raw);
const A = (name, v) => (v ? ` ${name}="${esc(v)}"` : '');
const link = (a, text, q = $) => `<a href="${esc(href(q(a).attr('href')))}"${A('title', norm(q(a).attr('title')))}>${esc(text ?? T(a, q))}</a>`;
const img = (el, q = $) => `<img src="${esc(src(q(el).attr('src')))}" alt="${esc(norm(q(el).attr('alt')))}">`;
const row = (...cells) => `<div>${cells.map((c) => `<div>${c}</div>`).join('')}</div>`;
const block = (name, rows) => `<div class="${name}">${rows.join('')}</div>`;
const ul = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
const sections = [];
const deviations = [];

// ---------- category-teaser-slider (capture only: .dch-denim-fit) ----------
let teaserCount = 0;
if ($c) {
  const slider = $c('.dch-denim-fit').first();
  if (slider.length) {
    const rows = [];
    slider.find('.dch-denim-fit__item').each((i, it) => {
      const a = $c(it).find('a[href]').first();
      const im = $c(it).find('img.dch-image-item__fallback--large, img').first();
      const label = norm($c(it).find('.dch-denim-fit__content_bottom, .dch-denim-fit__headline, .dch-headline-item').first().text())
        || norm(a.attr('title'));
      if (!a.length) return;
      rows.push(row(im.length ? img(im, $c) : '', `<p>${link(a, label, $c)}</p>`));
    });
    const head = norm(slider.find('h2').first().text());
    const labels = slider.find('.dch-slick-arrow').map((i, b) => esc(norm($c(b).attr('aria-label')))).get();
    if (labels.length) rows.push(row(ul(labels), ''));
    teaserCount = rows.length - (labels.length ? 1 : 0);
    if (teaserCount) sections.push(`<div>${head ? `<h2>${esc(head)}</h2>` : ''}${block('category-teaser-slider', rows)}</div>`);
  }
}

// ---------- plp-header ----------
{
  const rows = [];
  const crumbs = $('.hb-breadcrumbs ol > li').map((i, li) => {
    const a = $(li).children('a').first();
    return a.length ? link(a) : esc(T($(li).find('[aria-current], span').first()));
  }).get();
  if (crumbs.length) rows.push(row(ul(crumbs)));
  const h1 = $('h1').first();
  const filterLine = norm(h1.find('.hb-plp__title-filter, span').first().text());
  const h1Own = own(h1) || norm(h1.text());
  rows.push(row(`<h1>${esc(h1Own)}${filterLine ? ` <em>${esc(filterLine)}</em>` : ''}</h1>`));
  const tabs = $('.hb-tabs__list a').map((i, a) => ($(a).attr('aria-current') ? `<strong>${link(a)}</strong>` : link(a))).get();
  const tabSkip = $('#skiplinkslidernavigation a').first();
  const skipP = tabSkip.length && T(tabSkip) ? `<p><a href="#${esc((tabSkip.attr('href') || '').split('#')[1] || 'skipslidernavigation')}">${esc(T(tabSkip))}</a></p>` : '';
  // the source hides the tabs row when its secondary nav holds a single item
  const navItems = (captureHtml.match(/class="secondary-nav__item/g) || []).length;
  if (tabs.length && navItems !== 1) rows.push(row(`${skipP}${ul(tabs)}`));
  const fText = T($('.hb-filterbar__text'));
  if (fText) {
    const chips = $('.hb-refinements__tag').filter((i, a) => T(a)).map((i, a) => link(a)).get();
    const clear = $('.hb-refinements__clear').filter((i, a) => T(a)).first();
    rows.push(row(`<p>${esc(fText)}</p>${chips.length ? ul(chips) : ''}${clear.length ? `<p>${link(clear)}</p>` : ''}`));
  }
  // filter drawer: groups as a nested list (closed at rest; filtering is commerce-bound)
  const drawer = $('#hb-drawer');
  if (drawer.length) {
    const groups = [];
    const sort = drawer.find('.hb-drawer__sort li').map((i, l) => esc(T(l))).get().filter(Boolean);
    const title = T(drawer.find('.hb-drawer__title').first());
    if (sort.length) groups.push(`${esc(title)}${ul(sort)}`);
    drawer.find('.hb-drawer__group').each((i, g) => {
      const name = T($(g).find('.hb-drawer__group-title').first());
      const opts = $(g).find('li button, li a').map((j, b) => {
        const hidden = norm($(b).find('.hb-hidden').first().text());
        const count = (T(b).match(/\(\d+\)/) || [''])[0];
        if (hidden) return esc(`${hidden}${count ? ` ${count}` : ''}`);
        const t = T(b);
        const half = t.split(' ');
        const n = half.length / 2;
        return esc(n >= 1 && Number.isInteger(n) && half.slice(0, n).join(' ') === half.slice(n).join(' ') ? half.slice(0, n).join(' ') : t);
      }).get().filter(Boolean);
      if (name && opts.length) groups.push(`${esc(name)}${ul(opts)}`);
    });
    // the drawer's own action (apply); its reset link and chips repeat the bar's and are not re-authored
    const taken = new Set([...$('.hb-refinements__tag, .hb-refinements__clear').map((i, a) => T(a)).get()]);
    const acts = drawer.find('.hb-drawer__actions a, .hb-drawer__actions button')
      .map((i, b) => T(b)).get().filter((t) => t && !taken.has(t)).map((t) => `<p>${esc(t)}</p>`);
    if (groups.length) rows.push(row(`${ul(groups)}${acts.join('')}`));
    deviations.push({
      kind: 'interaction', source: 'filter drawer (ajax refinements, sort)', target: 'drawer opens with the captured groups as text',
      reason: 'filtering and sorting are commerce-bound (dynamic-features row 33, owner decision: commerce backend)',
    });
  }
  const labels = [
    T($('.hb-skiplink__btn').first()),
    '-',
    norm($('.hb-tabs__edge--prev').attr('aria-label')),
    norm($('.hb-tabs__edge--next').attr('aria-label')),
  ];
  if (labels.some(Boolean)) rows.push(row(ul(labels.map((l) => esc(l || '-')))));
  sections.push(`<div>${block('plp-header', rows)}</div>`);
}

// ---------- product tiles ----------
function tileRow(t, { rail = false } = {}) {
  const $t = $(t);
  const slides = $t.find('.hb-tile__slide').map((i, s) => {
    const pick = ['.hb-tile__pic--xxl img', '.hb-tile__pic--xl img', 'img']
      .map((q) => $(s).find(q).first()).find((x) => x.length) || $();
    return pick.length ? img(pick) : '';
  }).get().join('');
  const title = $t.find('.hb-tile__title-link').first();
  const info = [`<p>${link(title)}</p>`];
  const amount = T($t.find('.hb-tile__amount').first());
  if (amount) info.push(`<p>${esc(amount)}</p>`);
  const vat = T($t.find('.hb-tile__vat').first());
  if (vat) info.push(`<p>${esc(vat)}</p>`);
  const logo = $t.find('.hb-tile__brand svg title').first().text();
  const flag = T($t.find('.hb-tile__brand .hb-tile__flag').first());
  if (logo) info.push(`<p><em>${esc(norm(logo))}</em>${flag ? ` ${esc(flag)}` : ''}</p>`);
  if (!rail) {
    const sw = $t.find('.hb-tile__swatches .hb-swatches .hb-swatch').map((i, a) => {
      const im = $(a).find('img').first();
      const l = `<a href="${esc(href($(a).attr('href')))}">${img(im)}</a>`;
      return $(a).hasClass('is-selected') ? `<strong>${l}</strong>` : l;
    }).get();
    if (sw.length) info.push(ul(sw));
    const more = T($t.find('.hb-tile__swatches .hb-swatch-more').first());
    if (more) info.push(`<p>${esc(more)}</p>`);
  }
  return row(slides, info.join(''));
}
function promoRow(p) {
  const $p = $(p);
  const imgs = $p.find('.hb-promo__media img').map((i, im) => img(im)).get().join('');
  if ($p.hasClass('hb-promo--light')) {
    // light content tile: subline (<em>), headline, copy with its inline links, one <p> per CTA link
    const link = (a) => `<a href="${esc(href($(a).attr('href')))}"${A('title', norm($(a).attr('title')))}>${esc(T(a))}</a>`;
    const copy = $p.find('.hb-promo__copy p').first().contents()
      .map((i, n) => (n.type === 'text' ? esc(n.data) : n.tagName === 'a' ? link(n) : esc(T(n)))).get().join('');
    const sub = T($p.find('.hb-promo__subline').first());
    return row(imgs, [
      sub ? `<p><em>${esc(sub)}</em></p>` : '',
      `<p><strong>${esc(T($p.find('.hb-promo__headline').first()))}</strong></p>`,
      `<p>${copy.trim()}</p>`,
      ...$p.find('a.hb-promo__cta').map((i, a) => `<p>${link(a)}</p>`).get(),
    ].join(''));
  }
  const a = $p.find('a.hb-promo__link').first();
  const cta = T($p.find('.hb-promo__cta-text').first());
  return row(imgs, [
    `<p><strong>${esc(T($p.find('.hb-promo__headline').first()))}</strong></p>`,
    `<p>${esc(T($p.find('.hb-promo__copy').first()))}</p>`,
    `<p><a href="${esc(href(a.attr('href')))}"${A('title', norm(a.attr('title')))}>${esc(cta)}</a></p>`,
  ].join(''));
}
const tileLabels = (scope) => {
  const wish = norm($(scope).find('.hb-tile__wish').first().attr('aria-label')).split(':')[0];
  const arrows = $(scope).find('.hb-tile__arrow').slice(0, 2).map((i, b) => norm($(b).attr('aria-label'))).get();
  const quick = norm($(scope).find('.hb-tile__quick').first().attr('aria-label'));
  return [wish, arrows[0], arrows[1], quick].map((l) => esc(l || '-'));
};

let tileCount = 0;
let promoCount = 0;
{
  const rows = [];
  $('.hb-grid').first().children().each((i, el) => {
    if ($(el).hasClass('hb-promo')) {
      rows.push(promoRow(el));
      promoCount += 1;
    } else if ($(el).hasClass('hb-tile')) {
      rows.push(tileRow(el));
      tileCount += 1;
    }
  });
  rows.push(row(ul(tileLabels('.hb-grid')), ''));
  const pag = T($('.hb-pagination__title').first());
  // load-more CTA (capture .js-simplepagination-link), authored as a strong link after the h3
  const more = $c ? $c('a.js-simplepagination-link').first() : null;
  const moreP = pag && more && more.length && norm(more.text())
    ? `<p><strong>${link(more, norm(more.text()), $c)}</strong></p>` : '';
  sections.push(`<div>${block('product-grid', rows)}${pag ? `<h3>${esc(pag)}</h3>${moreP}` : ''}</div>`);
}

// ---------- popular-styles (recommendation rail: the captured items only) ----------
let railCount = 0;
{
  const reco = $('section.hb-reco').not('.hb-reco--more').first();
  const items = reco.find('.hb-rail__item .hb-tile');
  if (items.length) {
    const rows = items.map((i, t) => tileRow(t, { rail: true })).get();
    railCount = rows.length;
    const btns = reco.find('.hb-rail__btn').map((i, b) => esc(norm($(b).attr('aria-label')))).get();
    rows.push(row(ul([...btns, tileLabels(reco)[0]]), ''));
    sections.push(`<div><h3>${esc(T(reco.find('.hb-reco__head').first()))}</h3>${block('popular-styles', rows)}</div>`);
    deviations.push({
      kind: 'content', source: `recommendation rail (${railCount} of the service's items hydrated at capture)`, target: `${railCount} captured items authored`,
      reason: 'the recommendation service is host-bound (dynamics); only the captured items ship, none invented',
    });
  }
}

// ---------- seo-text (capture only: .dch-text-section) ----------
let seoParas = 0;
if ($c) {
  const s = $c('.dch-text-section').first();
  if (s.length) {
    const h2 = norm(s.find('h2').first().text());
    const ps = s.find('.dch-textbox-item__copy p').map((i, p) => norm($c(p).text())).get().filter(Boolean);
    seoParas = ps.length;
    if (h2 || ps.length) {
      sections.push(`<div>${h2 ? `<h2>${esc(h2)}</h2>` : ''}${ps.map((p) => `<p>${esc(p)}</p>`).join('')}`
        + '<div class="section-metadata"><div><div>Style</div><div>text-section</div></div></div></div>');
    }
  }
}

// ---------- discover-more ----------
let simCount = 0;
{
  const sim = $('.hb-similar').first();
  const links = sim.find('.hb-similar__list a').map((i, a) => link(a)).get();
  simCount = links.length;
  if (links.length) sections.push(`<div><h2>${esc(T(sim.find('.hb-similar__head').first()))}</h2>${block('discover-more', [row(ul(links))])}</div>`);
}

// ---------- metadata ----------
const title = meta.metadata?.title ? cheerio.load(`<p>${meta.metadata.title}</p>`)('p').text() : $('title').text();
const desc = meta.metadata?.description || $('meta[name="description"]').attr('content') || '';
const ogImage = $('meta[property="og:image"]').attr('content');
const metaRows = [
  ['Title', norm(title)], ['Description', norm(desc)], ogImage ? ['Image', `<img src="${esc(ogImage)}" alt="">`] : null,
  ['nav', `/${locale}/nav`], ['footer', `/${locale}/footer`],
].filter(Boolean).map(([k, v]) => `<div><div>${k}</div><div>${k === 'Image' ? v : esc(v)}</div></div>`).join('');
sections.push(`<div><div class="metadata">${metaRows}</div></div>`);

const html = `<body><header></header><main>${sections.join('')}</main><footer></footer></body>\n`;
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, html);
const summary = {
  out: outFile, sections: sections.length, teasers: teaserCount, tiles: tileCount, promos: promoCount,
  rail: railCount, seoParagraphs: seoParas, discover: simCount, contentDeviations: deviations,
};
if (args.includes('--json')) console.log(JSON.stringify(summary, null, 2));
else console.log(`listing.mjs: wrote ${outFile} — sections ${summary.sections}, teasers ${teaserCount}, tiles ${tileCount}, promos ${promoCount}, rail ${railCount}, seo ${seoParas}, discover ${simCount}`);
