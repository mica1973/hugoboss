/**
 * footer — HUGO BOSS chrome: XP teaser band, info columns, social, country, legal, copyright
 * Reference: design/components/footer.md § 2 (authoring roles, decode notes)
 * @variants cell 1: teaser | column | social | country | legal | copyright (default by content)
 * @ew-exempt <p> role word (cell 1, inline form only) — metadata naming the section role
 * Contract: design/components/footer.json
 */

const DESKTOP = '(width >= 1280px)';
const SPRITE = '/icons/hb-icons.svg';
const ROLES = ['teaser', 'column', 'social', 'country', 'legal', 'copyright'];
const PAYMENTS = {
  visa: 'visa',
  'visa electron': 'visa-elect',
  mastercard: 'mastercard',
  'american express': 'american-express',
  sofort: 'sofort',
  paypal: 'paypal',
  'apple pay': 'apple-pay',
  'gift card': 'giftcard',
};
const SOCIAL = [
  ['instagram.', 'icon_instagram'],
  ['facebook.', 'icon_fb'],
  ['pinterest.', 'icon_pinterest'],
  ['youtube.', 'icon_youtube'],
];

function meta(name) {
  const m = document.head.querySelector(`meta[name="${name}"]`);
  return m ? m.content.trim() : '';
}

function footerPath() {
  const m = meta('footer');
  if (m) return new URL(m, window.location).pathname;
  const seg = window.location.pathname.split('/')[1];
  return `/${['us', 'de'].includes(seg) ? seg : 'us'}/footer`;
}

function el(tag, className, attrs = {}) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
  return e;
}

function icon(name, className = '') {
  const ns = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(ns, 'svg');
  if (className) s.setAttribute('class', className);
  s.setAttribute('aria-hidden', 'true');
  s.setAttribute('focusable', 'false');
  const use = document.createElementNS(ns, 'use');
  use.setAttribute('href', `${SPRITE}#${name}`);
  s.append(use);
  return s;
}

// Wrap an authored element in a generated wrapper that carries the layout class (EW1/EW2).
function wrapNode(node, className) {
  const w = el('div', className);
  w.append(node);
  return w;
}

// Inner presentation refinement: the text of an authored link or item moves into a span.
function wrapText(node, className = '') {
  const s = el('span', className);
  s.append(...node.childNodes);
  node.append(s);
  return s;
}

/**
 * Chrome links keep their emphasis INSIDE the anchor, as on the source (<a><strong>…</strong></a>):
 * undo decorateButtons() on the fragment and the pipeline's <strong><a> normalization.
 */
function unbutton(root) {
  root.querySelectorAll('a').forEach((a) => {
    let mark = '';
    const parent = a.parentElement;
    if (a.classList.contains('button')) {
      // an older runtime buttonizes bare links too (class "button" alone): no emphasis then
      if (a.classList.contains('secondary')) mark = 'em';
      else if (a.matches('.primary, .accent')) mark = 'strong';
      a.classList.remove('button', 'primary', 'secondary', 'accent');
      if (!a.className) a.removeAttribute('class');
      const p = a.closest('.button-wrapper, .button-container');
      if (p) {
        p.classList.remove('button-wrapper', 'button-container');
        if (!p.className) p.removeAttribute('class');
      }
    } else if (parent && ['STRONG', 'B', 'EM', 'I'].includes(parent.tagName)
      && parent.children.length === 1 && parent.textContent.trim() === a.textContent.trim()) {
      mark = ['STRONG', 'B'].includes(parent.tagName) ? 'strong' : 'em';
      parent.replaceWith(a);
    }
    if (!mark || a.querySelector(':scope > strong, :scope > em')) return;
    const m = document.createElement(mark);
    m.append(...a.childNodes);
    a.append(m);
  });
}

function contentOf(section) {
  const wrap = section.querySelector(':scope > .default-content-wrapper');
  return [...(wrap || section).children];
}

function inferRole(nodes, has) {
  const any = (sel) => nodes.some((n) => n.matches(sel) || n.querySelector(sel));
  const paras = nodes.filter((n) => n.matches('p'));
  const lists = nodes.filter((n) => n.matches('ul, ol'));
  if (!has.teaser && nodes.filter((n) => n.querySelector('picture, img')).length > 1) return 'teaser';
  if (paras.length === 1 && !lists.length && /©|\(c\)/i.test(paras[0].textContent)) return 'copyright';
  if (lists.length === 2) return 'social';
  if (!paras.length && lists.length === 1) return 'legal';
  if (paras.length === 2 && !lists.length && !any('picture, img')) return 'country';
  return 'column';
}

async function readSections(block) {
  const rows = [...block.children].filter((r) => r.textContent.trim() || r.querySelector('img'));
  let raw;
  if (rows.length) {
    raw = rows.map((row) => {
      const cells = [...row.children];
      const word = cells.length > 1 ? cells[0].textContent.trim().toLowerCase() : '';
      return { role: ROLES.includes(word) ? word : '', nodes: contentOf(cells[cells.length - 1]) };
    });
  } else {
    const { loadFragment } = await import('../fragment/fragment.js');
    const fragment = await loadFragment(footerPath());
    if (!fragment) return { column: [] };
    raw = [...fragment.querySelectorAll(':scope > .section')].map((s) => ({
      role: ROLES.find((r) => s.classList.contains(r)) || '',
      nodes: contentOf(s),
    }));
  }
  const out = { column: [] };
  raw.filter((r) => r.nodes.length).forEach((r) => {
    const role = r.role || inferRole(r.nodes, out);
    if (role === 'column') out.column.push(r.nodes);
    else if (!out[role]) out[role] = r.nodes;
    else out.column.push(r.nodes);
  });
  return out;
}

function buildTeaser(nodes) {
  const section = el('section', 'hb-footer-teaser l_before-animated l_fadeInUpHint');
  const media = el('div', 'hb-footer-teaser-media l_before-animated l_fadeInUpHint');
  const box = el('div', 'hb-footer-teaser-box l_before-animated l_fadeInUpHint');
  const copy = el('div', 'hb-footer-teaser-copy');
  const links = el('div', 'hb-footer-teaser-links');
  const pics = nodes.filter((n) => n.querySelector('picture, img') || n.matches('picture, img'));
  pics.forEach((p, i) => {
    let size = 'is-small';
    if (pics.length === 1) size = 'is-only';
    else if (i === 0) size = 'is-large';
    media.append(wrapNode(p, `hb-footer-teaser-pic ${size}`));
  });
  const isLead = (n) => {
    const strong = n.querySelector('strong, b');
    return Boolean(strong) && strong.textContent.trim() === n.textContent.trim();
  };
  const hasLead = nodes.some((n) => n.matches('p') && isLead(n));
  nodes.filter((n) => !pics.includes(n)).forEach((n) => {
    const a = n.querySelector('a');
    if (a && n.textContent.trim() === a.textContent.trim()) {
      a.classList.add('hb-footer-teaser-cta');
      const text = wrapText(a, 'hb-footer-teaser-cta-text');
      const label = el('span', 'hb-footer-teaser-cta-label');
      label.append(...text.childNodes);
      const ic = el('span', 'hb-footer-teaser-cta-icon');
      ic.append(icon('icon_arrow_right'));
      text.append(label, ic);
      links.append(n);
      return;
    }
    if (isLead(n)) n.classList.add('hb-footer-teaser-lead');
    else if (!hasLead && n.matches('p')) wrapText(n, 'hb-footer-teaser-tone'); // inline copy run
    copy.append(n);
  });
  box.append(copy, links);
  section.append(media, box);
  return section;
}

function decorateMore(p) {
  const more = wrapNode(p, 'hb-footer-col-more');
  const a = p.querySelector('a');
  if (a) {
    wrapText(a, 'hb-footer-col-more-text');
    const ic = el('span', 'hb-footer-col-more-icon');
    ic.append(icon('icon_arrow_to_right'));
    a.prepend(ic);
  }
  return more;
}

function paymentSlugs(text) {
  const parts = text.split(/[,·|/]/).map((t) => t.trim().toLowerCase()).filter(Boolean);
  if (!parts.length || !parts.every((t) => PAYMENTS[t])) return null;
  return parts.map((t) => PAYMENTS[t]);
}

function decorateList(ul) {
  ul.classList.add('hb-footer-col-list');
  [...ul.children].forEach((li) => {
    const a = li.querySelector('a');
    if (a) {
      wrapText(a);
      return;
    }
    const slugs = paymentSlugs(li.textContent);
    if (slugs) {
      li.classList.add('hb-footer-payments');
      // the source shows the marks only: the authored names stay in the DOM, not on screen
      const label = el('span', 'hb-payments-names');
      label.hidden = true;
      label.append(...li.childNodes);
      li.append(label);
      slugs.forEach((s) => li.append(el('span', `hb-payment hb-payment-${s}`, { 'aria-hidden': 'true' })));
      return;
    }
    wrapText(wrapText(li, 'hb-footer-col-text'));
  });
}

function buildColumn(nodes, idx) {
  const col = el('div', 'hb-footer-col');
  const [headP, ...rest] = nodes;
  const head = el('div', 'hb-footer-col-head', {
    role: 'button', tabindex: '0', 'aria-expanded': 'false', 'aria-controls': `hb-footer-col-${idx}`,
  });
  head.append(headP);
  const arrow = el('div', 'hb-footer-col-arrow');
  arrow.append(icon('icon_arrow_to_right'));
  // the arrow shares the head's text box, as on the source
  (headP || head).append(arrow);
  const body = el('div', 'hb-footer-col-body', { id: `hb-footer-col-${idx}` });
  const morePs = rest.filter((n) => n.matches('p') && n.querySelector('a')
    && n.textContent.trim() === n.querySelector('a').textContent.trim());
  const more = morePs[morePs.length - 1];
  const list = rest.find((n) => n.matches('ul, ol'));
  const pic = rest.find((n) => n !== more && (n.matches('picture, img') || n.querySelector('picture, img')));
  if (pic) {
    const href = more ? more.querySelector('a').getAttribute('href') : '#';
    const teaser = el('a', 'hb-footer-col-teaser', { href });
    teaser.append(wrapNode(pic, 'hb-footer-col-media'));
    rest.filter((n) => n !== pic && n !== more && n !== list).forEach((n) => {
      teaser.append(wrapNode(n, 'hb-footer-col-copy'));
    });
    body.append(teaser);
  } else {
    col.classList.add('hb-footer-col-list-col');
    rest.filter((n) => n !== more && n !== list).forEach((n) => body.append(n));
  }
  if (list) {
    decorateList(list);
    body.append(list);
  }
  if (more) body.append(decorateMore(more));
  col.append(head, body);
  return col;
}

function buildSocial(nodes) {
  const social = el('div', 'hb-social');
  const lists = nodes.filter((n) => n.matches('ul, ol'));
  nodes.filter((n) => !lists.includes(n)).forEach((n) => social.append(wrapNode(n, 'hb-social-head')));
  lists.forEach((ul) => {
    const isApps = [...ul.querySelectorAll('a')].some((a) => /apps\.apple|play\.google/.test(a.href));
    ul.classList.add(isApps ? 'hb-social-apps' : 'hb-social-links');
    ul.querySelectorAll('a').forEach((a) => {
      const text = [...a.childNodes];
      const label = el('span', 'hb-visually-hidden');
      label.append(...text);
      if (isApps) {
        a.classList.add('hb-social-app');
        if (/play\.google/.test(a.href)) {
          // inline, as on the source (its artwork is a multi-colour SVG, not a sprite symbol)
          fetch('/icons/google-play.svg').then((r) => (r.ok ? r.text() : '')).then((svgText) => {
            const svg = new DOMParser().parseFromString(svgText, 'image/svg+xml').documentElement;
            if (!svg || svg.nodeName !== 'svg') return;
            svg.setAttribute('class', 'hb-social-badge');
            svg.setAttribute('width', '135');
            svg.setAttribute('height', '40');
            svg.setAttribute('aria-hidden', 'true');
            a.prepend(document.importNode(svg, true));
          }).catch(() => {});
        } else {
          const s = icon('appstore', 'hb-social-badge');
          s.setAttribute('width', '120');
          s.setAttribute('height', '40');
          a.append(s);
        }
      } else {
        a.classList.add('hb-social-link');
        a.target = '_blank';
        a.rel = 'noopener';
        const host = SOCIAL.find(([h]) => a.href.includes(h));
        if (host) a.append(icon(host[1]));
      }
      a.append(label);
    });
    social.append(ul);
  });
  return social;
}

function buildCountry(nodes) {
  const country = el('div', 'hb-country');
  nodes.forEach((n) => {
    const a = n.querySelector('a');
    if (!a) {
      country.append(wrapNode(n, 'hb-country-label'));
      return;
    }
    wrapText(a, 'hb-country-text');
    const ic = el('span', 'hb-country-icon');
    ic.append(icon('icon_arrow_right'));
    a.append(ic);
    country.append(wrapNode(n, 'hb-country-link'));
  });
  return country;
}

function initBehaviour(root, signal) {
  const desktop = window.matchMedia(DESKTOP);
  root.querySelectorAll('.hb-footer-col-head').forEach((head) => {
    const toggle = () => {
      if (desktop.matches) return;
      const col = head.closest('.hb-footer-col');
      const isOpen = col.classList.toggle('is-open');
      head.setAttribute('aria-expanded', String(isOpen));
    };
    head.addEventListener('click', toggle);
    head.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });
  // entrances: l_before-animated elements get the live trigger classes once in view
  const tagged = root.querySelectorAll('.l_before-animated');
  if (tagged.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('l_animated-1000', 'l_fadeInUp');
        e.target.classList.remove('l_before-animated');
        io.unobserve(e.target);
      });
    }, { threshold: 0.15 });
    tagged.forEach((t) => io.observe(t));
    signal.addEventListener('abort', () => io.disconnect());
  }
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  const sections = await readSections(block);
  Object.values(sections).flat(2).forEach((n) => unbutton(n));
  const locale = footerPath().split('/')[1] === 'de' ? 'de' : 'us';
  const root = el('div', `hb-footer hb-locale-${locale}`);
  if (sections.teaser) root.append(buildTeaser(sections.teaser));

  const main = el('div', 'hb-footer-main');
  const info = el('div', 'hb-footer-info');
  const teasers = el('div', 'hb-footer-info-group hb-footer-info-group-teasers');
  const lists = el('div', 'hb-footer-info-group hb-footer-info-group-lists');
  sections.column.forEach((nodes, i) => {
    const col = buildColumn(nodes, i);
    (col.classList.contains('hb-footer-col-list-col') ? lists : teasers).append(col);
  });
  [teasers, lists].forEach((g) => {
    if (g.children.length) info.append(g);
  });
  main.append(info);

  const bottom = el('div', 'hb-footer-bottom');
  if (sections.social) bottom.append(buildSocial(sections.social));
  if (sections.country) bottom.append(buildCountry(sections.country));
  if (sections.legal) {
    const legal = el('div', 'hb-legal');
    sections.legal.forEach((n) => {
      n.querySelectorAll('a').forEach((a) => wrapText(a, 'hb-legal-text'));
      legal.append(n);
    });
    bottom.append(legal);
  }
  if (sections.copyright) {
    const copy = el('div', 'hb-copyright');
    copy.append(...sections.copyright);
    bottom.append(copy);
  }
  main.append(bottom);
  root.append(main);
  block.replaceChildren(root);

  if (window.hbFooterAbort) window.hbFooterAbort.abort();
  const controller = new AbortController();
  window.hbFooterAbort = controller;
  initBehaviour(root, controller.signal);
}
