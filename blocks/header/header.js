/**
 * header — HUGO BOSS chrome: top banner, sticky header bar, mega-menu flyouts, mobile drawer
 * Reference: design/components/header.md § 2 (authoring roles, decode notes)
 * @variants cell 1: banner | brand | menu | account | tools | search (default by content)
 * @ew-exempt <p> search form-action link — config, its text is the submit button's label
 * @ew-exempt <p> role word (cell 1, inline form only) — metadata naming the section role
 * Contract: design/components/header.json
 */

const DESKTOP = '(width >= 1280px)';
const SPRITE = '/icons/hb-icons.svg';
const PROMO_ICON = '<svg viewBox="0 0 48 32"><path d="M24 9.5c0-2 1.6-3.5 3.5-3.5S31 7.6 31 9.5c0 '
  + '1.6-1 2.6-2.4 3.4-1.3.7-2.4 1.5-2.4 3.1v.5M26 16.5 3 27.5h42L26 16.5Z" fill="none" stroke="#000" '
  + 'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 2l1 3 3 1-3 1-1 3-1-3-3-1 '
  + '3-1 1-3ZM45 9l.6 1.6 1.6.6-1.6.6L45 13.4l-.6-1.6-1.6-.6 1.6-.6L45 9Z" fill="#000"/></svg>';
const ROLES = ['banner', 'brand', 'menu', 'account', 'tools', 'search'];
const UI = {
  en: {
    skip: 'Skip main navigation',
    menu: 'Menu',
    back: 'Back',
    close: 'Close',
    clear: 'Clear',
    pause: 'Pause',
    play: 'Play',
    prev: 'Previous slide',
    next: 'Next slide',
  },
  de: {
    skip: 'Hauptnavigation überspringen',
    menu: 'Menü',
    back: 'Zurück',
    close: 'Schließen',
    clear: 'Löschen',
    pause: 'Pause',
    play: 'Abspielen',
    prev: 'Previous slide',
    next: 'Next slide',
  },
};

function meta(name) {
  const m = document.head.querySelector(`meta[name="${name}"]`);
  return m ? m.content.trim() : '';
}

function navPath() {
  const m = meta('nav');
  if (m) return new URL(m, window.location).pathname;
  const seg = window.location.pathname.split('/')[1];
  return `/${['us', 'de'].includes(seg) ? seg : 'us'}/nav`;
}

function el(tag, className, attrs = {}) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
  return e;
}

// an icon; with a title it repeats its control's label, as the source's icons do
function icon(name, className = '', title = '') {
  const ns = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(ns, 'svg');
  if (className) s.setAttribute('class', className);
  s.setAttribute('focusable', 'false');
  if (title) {
    const t = document.createElementNS(ns, 'title');
    t.textContent = title;
    s.append(t);
  } else s.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(ns, 'use');
  use.setAttribute('href', `${SPRITE}#${name}`);
  s.append(use);
  return s;
}

// Presentational clones must not keep the editor's indices (EW4).
function stripInstrumentation(node) {
  node.querySelectorAll('[data-prose-index], [data-image-index]').forEach((n) => {
    n.removeAttribute('data-prose-index');
    n.removeAttribute('data-image-index');
  });
  node.removeAttribute('data-prose-index');
  return node;
}

const linkOf = (li) => li.querySelector(':scope > p > a, :scope > a, :scope > p > strong > a, '
  + ':scope > strong > a, :scope > p > em > a, :scope > em > a');

/**
 * Chrome links keep their emphasis INSIDE the anchor, as on the source (<a><strong>…</strong></a>):
 * undo decorateButtons() on the fragment and the pipeline's <strong><a> normalization.
 */
function normalizeEmphasis(root) {
  root.querySelectorAll('a').forEach((a) => {
    let mark = '';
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
    } else {
      const parent = a.parentElement;
      if (parent && ['STRONG', 'EM', 'B', 'I'].includes(parent.tagName)
        && parent.children.length === 1 && parent.textContent.trim() === a.textContent.trim()) {
        mark = ['STRONG', 'B'].includes(parent.tagName) ? 'strong' : 'em';
        parent.replaceWith(a);
      }
    }
    if (mark && !a.querySelector(':scope > strong, :scope > em')) {
      const m = document.createElement(mark);
      m.append(...a.childNodes);
      a.append(m);
    }
  });
}

function contentOf(section) {
  const wrap = section.querySelector(':scope > .default-content-wrapper');
  return [...(wrap || section).children];
}

function inferRole(nodes, taken) {
  const has = (sel) => nodes.some((n) => n.matches(sel) || n.querySelector(sel));
  if (!taken.has('menu') && has('ul li ul')) return 'menu';
  const lists = nodes.filter((n) => n.matches('ul, ol'));
  const paras = nodes.filter((n) => n.matches('p'));
  if (!taken.has('brand') && !lists.length && paras.length === 1 && has('a')) return 'brand';
  if (!taken.has('search') && lists.length && paras.length >= 2) return 'search';
  if (!taken.has('banner') && !lists.length && paras.length) return 'banner';
  if (!taken.has('tools') && lists.length && lists[0].firstElementChild
    && !lists[0].firstElementChild.querySelector('a')) return 'tools';
  if (!taken.has('account') && lists.length) return 'account';
  return '';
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
    const fragment = await loadFragment(navPath());
    if (!fragment) return {};
    raw = [...fragment.querySelectorAll(':scope > .section')].map((s) => ({
      role: ROLES.find((r) => s.classList.contains(r)) || '',
      nodes: contentOf(s),
    }));
  }
  const out = {};
  const taken = new Set(raw.map((r) => r.role).filter(Boolean));
  raw.forEach((r) => {
    const role = r.role || inferRole(r.nodes, taken);
    if (!role || out[role]) return;
    taken.add(role);
    out[role] = r.nodes;
  });
  return out;
}

function buildBanner(nodes, ui) {
  const banner = el('section', 'hb-topbanner');
  const play = el('button', 'hb-topbanner-play', { type: 'button', 'aria-pressed': 'false', 'aria-label': ui.pause });
  play.innerHTML = '<svg viewBox="0 0 41 40" fill="none" aria-hidden="true"><circle cx="20.75" cy="20.57" r="19" fill="#1C1C1C" stroke="white" stroke-width="2"/>'
    + '<line x1="15.75" y1="12.57" x2="15.75" y2="28.57" stroke="#FBFBFB" stroke-width="4"/>'
    + '<line x1="25.75" y1="12.57" x2="25.75" y2="28.57" stroke="#FBFBFB" stroke-width="4"/></svg>';
  const box = el('div', 'hb-topbanner-box');
  const cube = el('div', 'hb-topbanner-cube');
  box.append(cube);
  let ribbon = null;
  nodes.forEach((n) => {
    const links = n.querySelectorAll('a').length;
    if (ribbon && !ribbon.querySelector('.hb-topbanner-links') && links > 1) {
      const wrap = el('div', 'hb-topbanner-links');
      wrap.append(n);
      ribbon.append(wrap);
      return;
    }
    ribbon = el('div', 'hb-topbanner-ribbon');
    const text = el('div', 'hb-topbanner-text');
    text.append(n);
    ribbon.append(text);
    cube.append(ribbon);
  });
  const ribbons = [...cube.children];
  if (ribbons[0]) ribbons[0].classList.add('is-active');
  if (ribbons.length < 2) play.hidden = true;
  banner.append(play, box);
  return banner;
}

function decorateCard(li) {
  li.classList.add('hb-mcard');
  const a = li.querySelector('a');
  if (!a) return;
  a.classList.add('hb-mcard-label');
  if (a.querySelector(':scope > strong')) a.classList.add('hb-mcard-label-link');
  if (a.querySelector(':scope > em')) a.classList.add('hb-mcard-label-dark');
}

function buildMenu(ul, ui) {
  ul.classList.add('hb-nav-list');
  [...ul.children].forEach((li) => {
    li.classList.add('hb-nav-item');
    const trigger = linkOf(li);
    const label = trigger ? trigger.textContent.trim() : '';
    if (trigger) {
      if (trigger.parentElement.tagName === 'P') trigger.parentElement.classList.add('hb-nav-link-wrap');
      trigger.classList.add('hb-nav-link');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.append(icon('icon_arrow_to_right', '', label));
    }
    const groups = li.querySelector(':scope > ul');
    if (!groups) return;
    const flyout = el('div', 'hb-flyout');
    const back = el('div', 'hb-flyout-back');
    const backBtn = el('button', 'hb-flyout-back-btn', { type: 'button', title: ui.back, 'aria-label': ui.back });
    backBtn.append(icon('icon_arrow_to_left', '', label));
    back.append(backBtn);
    if (trigger) {
      const copy = stripInstrumentation(trigger.cloneNode(true));
      copy.removeAttribute('class');
      copy.removeAttribute('aria-expanded');
      copy.querySelectorAll('svg').forEach((s) => s.remove());
      if (!copy.querySelector('strong')) {
        const s = document.createElement('strong');
        s.append(...copy.childNodes);
        copy.append(s);
      }
      back.append(copy);
    }
    groups.classList.add('hb-flyout-groups');
    flyout.append(back, groups);
    li.append(flyout);
    [...groups.children].forEach((g, i) => {
      g.classList.add('hb-flyout-group');
      if (i === 0) g.classList.add('is-active');
      const gl = linkOf(g);
      if (gl) {
        if (gl.parentElement.tagName === 'P') gl.parentElement.classList.add('hb-flyout-group-wrap');
        gl.classList.add('hb-flyout-group-link');
        const groupLabel = gl.textContent.trim();
        gl.append(icon('icon_arrow-down', '', groupLabel));
      }
      const panel = el('div', 'hb-flyout-panel');
      const slot = el('div', 'hb-flyout-slot');
      panel.append(slot);
      [...g.querySelectorAll(':scope > ul, :scope > ol')].forEach((list) => {
        if (list.querySelector('picture, img')) {
          list.classList.add('hb-flyout-cards');
          [...list.children].forEach(decorateCard);
          if (list.children.length > 3) {
            const btns = el('div', 'hb-flyout-slot-btns');
            const prev = el('button', 'hb-flyout-slot-btn hb-flyout-slot-btn-prev', { type: 'button', 'aria-label': ui.prev });
            const next = el('button', 'hb-flyout-slot-btn hb-flyout-slot-btn-next', { type: 'button', 'aria-label': ui.next });
            prev.disabled = true;
            prev.append(icon('icon_arrow_to_right'));
            next.append(icon('icon_arrow_to_right'));
            btns.append(prev, next);
            slot.append(btns);
          }
          slot.append(list);
        } else {
          list.classList.add('hb-flyout-links');
          panel.append(list);
        }
      });
      g.append(panel);
    });
  });
  const nav = el('nav', 'hb-nav');
  nav.append(ul);
  return nav;
}

function moveIntoHidden(target, nodes) {
  const label = el('span', 'hb-visually-hidden');
  label.append(...nodes);
  target.append(label);
}

function buildTools(ul) {
  ul.classList.add('hb-header-icon-list');
  [...ul.children].forEach((li) => {
    const a = li.querySelector('a');
    if (!a) {
      const btn = el('button', 'hb-header-icon-btn hb-search-trigger', { type: 'button' });
      btn.append(icon('icon_header_search'));
      moveIntoHidden(btn, [...li.childNodes]);
      li.append(btn);
      return;
    }
    const href = a.getAttribute('href') || '';
    let name = 'icon_header_customer';
    let counter = false;
    if (/wishlist/i.test(href)) {
      name = 'icon_header_favorite';
      counter = '';
      li.classList.add('is-desktop');
    } else if (/cart|bag/i.test(href)) {
      name = 'icon_header_shopping_bag';
      counter = '0';
    } else {
      li.classList.add('is-desktop');
    }
    a.classList.add('hb-header-icon-btn');
    const text = [...a.childNodes];
    a.prepend(icon(name));
    moveIntoHidden(a, text);
    if (counter !== false) {
      const c = el('strong', 'hb-header-icon-counter', { 'aria-hidden': 'true' });
      c.textContent = counter;
      a.append(c);
    }
  });
  const nav = el('nav', 'hb-header-icons');
  nav.append(ul);
  return nav;
}

function buildSearch(nodes, tools, ui) {
  const search = el('div', 'hb-search', { id: 'hb-search' });
  search.hidden = true;
  const paras = nodes.filter((n) => n.matches('p'));
  const plain = paras.filter((p) => !p.querySelector('a'));
  const linked = paras.filter((p) => p.querySelector('a'));
  const [labelP, headlineP] = plain;
  const [actionP, promoP] = linked;
  const list = nodes.find((n) => n.matches('ul, ol'));
  const action = actionP ? actionP.querySelector('a') : null;

  const bar = el('div', 'hb-search-bar');
  const form = el('form', 'hb-search-form', { role: 'search', method: 'get', novalidate: '' });
  let actionUrl = null;
  try {
    actionUrl = action ? new URL(action.href) : null;
  } catch (e) {
    actionUrl = null;
  }
  if (actionUrl) {
    form.action = `${actionUrl.origin}${actionUrl.pathname}`;
    actionUrl.searchParams.forEach((v, k) => {
      form.append(el('input', '', { type: 'hidden', name: k, value: v }));
    });
  }
  const input = el('input', 'hb-search-input', {
    id: 'hb-search-input',
    type: 'text',
    name: 'q',
    placeholder: ' ',
    autocomplete: 'off',
    autocorrect: 'off',
    autocapitalize: 'off',
    spellcheck: 'false',
  });
  const label = el('div', 'hb-search-label');
  if (labelP) {
    labelP.id = 'hb-search-label-text';
    label.append(labelP);
    input.setAttribute('aria-labelledby', labelP.id);
  }
  label.addEventListener('click', () => input.focus());
  const submitLabel = action ? action.textContent.trim() : '';
  const submit = el('button', 'hb-search-submit', { type: 'submit', 'aria-label': submitLabel });
  submit.append(icon('icon_search'));
  const config = el('div', 'hb-search-config');
  config.hidden = true;
  if (actionP) config.append(actionP);
  const close = el('button', 'hb-search-close', { type: 'button', 'aria-label': ui.close });
  close.append(icon('icon_close'));
  form.append(input, label, submit, close, config);
  bar.append(form);
  if (tools) {
    const ctx = el('div', 'hb-search-context');
    const copy = stripInstrumentation(tools.cloneNode(true));
    copy.querySelectorAll('.hb-search-trigger').forEach((b) => b.closest('li').classList.add('hb-hidden'));
    copy.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    ctx.append(copy);
    bar.append(ctx);
  }

  const wrap = el('div', 'hb-search-content-wrap');
  const content = el('div', 'hb-search-content');
  const row = el('div', 'hb-search-row');
  const suggest = el('div', 'hb-search-suggest');
  if (headlineP) {
    const h = el('div', 'hb-search-headline');
    h.append(headlineP);
    suggest.append(h);
  }
  if (promoP) {
    const a = promoP.querySelector('a');
    const box = el('div', 'hb-search-promo-wrap');
    a.classList.add('hb-search-promo');
    const text = el('span', 'hb-search-promo-text');
    text.append(...a.childNodes);
    a.append(text);
    const promoIcon = el('span', 'hb-search-promo-icon', { 'aria-hidden': 'true' });
    promoIcon.innerHTML = PROMO_ICON;
    a.prepend(promoIcon);
    a.append(icon('icon_arrow_to_right', 'hb-search-promo-arrow'));
    box.append(promoP);
    suggest.append(box);
  }
  if (list) {
    const slot = el('div', 'hb-search-slot');
    [...list.children].forEach((li) => {
      const a = el('a', 'hb-search-suggestion', { href: '#' });
      a.append(icon('icon_arrow_to_right'), ...li.childNodes);
      li.append(a);
    });
    slot.append(list);
    suggest.append(slot);
  }
  row.append(suggest);
  content.append(row);
  wrap.append(content);
  search.append(bar, wrap, el('div', 'hb-search-background'));
  return search;
}

/* ---------- behaviour ---------- */

function initBanner(banner, ui, signal) {
  const ribbons = [...banner.querySelectorAll('.hb-topbanner-ribbon')];
  if (ribbons.length < 2) return;
  const cube = banner.querySelector('.hb-topbanner-cube');
  const btn = banner.querySelector('.hb-topbanner-play');
  let i = 0;
  let step = 0;
  let timer = null;
  // a cube flip as on the source: the incoming ribbon sits on the next face, the box turns 90deg
  const show = (n) => {
    step += 1;
    const next = ribbons[n % ribbons.length];
    next.style.transform = `rotateX(${-90 * step}deg) translateZ(16px)`;
    ribbons[i].classList.remove('is-active');
    i = n % ribbons.length;
    next.classList.add('is-active');
    cube.style.transform = `translateZ(-16px) rotateX(${90 * step}deg)`;
  };
  const stop = () => {
    clearInterval(timer);
    timer = null;
  };
  const start = () => {
    stop();
    timer = setInterval(() => {
      if (!banner.isConnected) {
        stop();
        return;
      }
      show(i + 1);
    }, 5000);
  };
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) start();
  signal.addEventListener('abort', stop);
  btn.addEventListener('click', () => {
    const paused = btn.getAttribute('aria-pressed') === 'true';
    btn.setAttribute('aria-pressed', String(!paused));
    btn.setAttribute('aria-label', paused ? ui.pause : ui.play);
    if (paused) start();
    else stop();
  });
}

function initNav(root, desktop, signal) {
  const header = root.querySelector('.hb-header');
  const backdrop = root.querySelector('.hb-backdrop');
  const menu = root.querySelector('.hb-header-menu');
  const burger = root.querySelector('.hb-header-burger');
  const items = [...root.querySelectorAll('.hb-nav-item')];
  const closeAll = () => {
    items.forEach((it) => {
      it.classList.remove('is-open');
      it.querySelector('.hb-nav-link')?.setAttribute('aria-expanded', 'false');
    });
    if (desktop.matches) backdrop.classList.remove('is-active');
  };
  const open = (it) => {
    items.forEach((o) => {
      if (o !== it) o.classList.remove('is-open');
    });
    if (!it.querySelector('.hb-flyout')) return;
    it.classList.add('is-open');
    it.querySelector('.hb-nav-link')?.setAttribute('aria-expanded', 'true');
    if (desktop.matches) backdrop.classList.add('is-active');
  };
  items.forEach((it) => {
    const link = it.querySelector('.hb-nav-link');
    it.addEventListener('mouseenter', () => {
      if (desktop.matches) open(it);
    });
    it.addEventListener('mouseleave', () => {
      if (desktop.matches) closeAll();
    });
    it.addEventListener('focusin', () => {
      if (desktop.matches) open(it);
    });
    link?.addEventListener('click', (e) => {
      if (desktop.matches || !it.querySelector('.hb-flyout')) return; // desktop: the link navigates
      e.preventDefault();
      open(it);
    });
    it.querySelector('.hb-flyout-back-btn')?.addEventListener('click', () => closeAll());
    const groups = [...it.querySelectorAll('.hb-flyout-group')];
    groups.forEach((g) => {
      const activate = () => groups.forEach((o) => o.classList.toggle('is-active', o === g));
      g.addEventListener('mouseenter', () => {
        if (desktop.matches) activate();
      });
      g.querySelector('.hb-flyout-group-link')?.addEventListener('click', (e) => {
        if (desktop.matches) return;
        e.preventDefault();
        activate();
      });
    });
  });
  header.addEventListener('focusout', (e) => {
    if (desktop.matches && !header.contains(e.relatedTarget)) closeAll();
  });
  const setMenu = (openNow) => {
    burger.setAttribute('aria-expanded', String(openNow));
    menu.classList.toggle('is-open', openNow);
    document.documentElement.style.overflow = openNow ? 'hidden' : '';
    if (!openNow) closeAll();
  };
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    closeAll();
    if (menu.classList.contains('is-open')) {
      setMenu(false);
      burger.focus();
    }
  }, { signal });
  backdrop.addEventListener('click', closeAll);
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  desktop.addEventListener('change', () => {
    closeAll();
    setMenu(false);
  }, { signal });

  // marketing-card sliders (more cards than fit)
  root.querySelectorAll('.hb-flyout-slot').forEach((slot) => {
    const track = slot.querySelector('.hb-flyout-cards');
    const prev = slot.querySelector('.hb-flyout-slot-btn-prev');
    const next = slot.querySelector('.hb-flyout-slot-btn-next');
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
}

function initSearch(root) {
  const search = root.querySelector('.hb-search');
  const trigger = root.querySelector('.hb-header-icons .hb-search-trigger');
  if (!search || !trigger) return;
  const input = search.querySelector('.hb-search-input');
  const openSearch = () => {
    search.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    input.focus();
  };
  const closeSearch = () => {
    search.hidden = true;
    document.documentElement.style.overflow = '';
    trigger.focus();
  };
  trigger.addEventListener('click', openSearch);
  search.querySelector('.hb-search-close').addEventListener('click', closeSearch);
  search.querySelector('.hb-search-background').addEventListener('click', closeSearch);
  search.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSearch();
  });
  search.querySelectorAll('.hb-search-suggestion').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    input.value = a.textContent.trim();
    search.querySelector('form').requestSubmit();
  }));
}

// Header hidden while scrolling down, back on scroll up (live class main-header__wrapper--down).
function initScroll(root, signal) {
  const header = root.querySelector('.hb-header');
  let lastY = window.scrollY;
  // the header's resting bottom edge (measured before any scroll: the element sticks in place)
  const host = root.closest('header') || root;
  const restBottom = host.getBoundingClientRect().bottom + window.scrollY;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const down = y > lastY;
    if (down && y > restBottom) header.classList.add('main-header__wrapper--down');
    else if (!down) header.classList.remove('main-header__wrapper--down');
    lastY = y;
  }, { passive: true, signal });
}

/**
 * loads and decorates the header
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  const inline = [...block.children].some((r) => r.textContent.trim() || r.querySelector('img'));
  const sections = await readSections(block);
  // locale: the fetched nav document's folder; inline content: the logo link's first segment
  const brandLink = (sections.brand || []).map((n) => n.querySelector('a')).find(Boolean);
  let locale = inline ? '' : navPath().split('/')[1];
  if (!locale && brandLink) {
    try {
      [, locale] = new URL(brandLink.href, window.location).pathname.split('/');
    } catch (e) {
      locale = '';
    }
  }
  locale = locale === 'de' ? 'de' : 'us';
  const ui = UI[locale === 'de' ? 'de' : 'en'];
  Object.values(sections).flat().forEach((n) => normalizeEmphasis(n));

  const root = el('div', `hb-chrome hb-locale-${locale}`);
  // the banner sits above the header element, as on the source (it scrolls away; the header sticks)
  const host = block.closest('header');
  if (host) host.parentElement.querySelectorAll(':scope > .hb-topbanner-host').forEach((n) => n.remove());
  if (sections.banner) {
    const bannerHost = el('div', 'hb-topbanner-host');
    bannerHost.append(buildBanner(sections.banner, ui));
    if (host) host.before(bannerHost);
    else root.append(bannerHost);
  }

  const header = el('div', 'hb-header');
  const bar = el('div', 'hb-header-bar');
  const logoWrap = el('div', 'hb-header-logo-wrap');
  const brandP = (sections.brand || []).find((n) => n.querySelector('a'));
  if (brandP) {
    const a = brandP.querySelector('a');
    a.classList.add('hb-header-logo');
    const text = [...a.childNodes];
    const logo = icon('full_logo', 'hb-header-logo-svg');
    logo.setAttribute('viewBox', '0 0 118 14');
    logo.setAttribute('width', '118');
    logo.setAttribute('height', '14');
    a.prepend(logo);
    moveIntoHidden(a, text);
    logoWrap.append(brandP);
  }
  const skip = el('div', 'hb-skiplink');
  const skipLink = el('a', '', { href: '#main' });
  skipLink.textContent = ui.skip;
  skip.append(skipLink);

  const menu = el('div', 'hb-header-menu', { id: 'hb-menu' });
  const menuList = (sections.menu || []).find((n) => n.matches('ul, ol'));
  if (menuList) menu.append(buildMenu(menuList, ui));
  const accountList = (sections.account || []).find((n) => n.matches('ul, ol'));
  if (accountList) {
    accountList.classList.add('hb-smallnav-list');
    accountList.querySelectorAll('a').forEach((a) => {
      a.classList.add('hb-smallnav-link');
      // the parenthesised live value (currency, count) is its own span, as on the source
      const t = a.firstChild;
      const data = t && t.nodeType === 3 ? t.data.trimEnd() : '';
      const open = data.lastIndexOf('(');
      const inner = open > -1 && data.endsWith(')') ? data.slice(open + 1, -1) : '';
      if (inner && inner.trim() === inner) {
        const value = t.splitText(open + 1);
        value.splitText(inner.length);
        const span = document.createElement('span');
        value.replaceWith(span);
        span.append(value);
      }
    });
    const small = el('nav', 'hb-smallnav');
    small.append(accountList);
    menu.append(small);
  }
  const right = el('div', 'hb-header-right');
  const toolsList = (sections.tools || []).find((n) => n.matches('ul, ol'));
  const tools = toolsList ? buildTools(toolsList) : null;
  if (tools) right.append(tools);
  const burgerWrap = el('div', 'hb-header-burger-wrap');
  const burger = el('button', 'hb-header-burger', {
    type: 'button', title: ui.menu, 'aria-label': ui.menu, 'aria-expanded': 'false', 'aria-controls': 'hb-menu',
  });
  burger.append(el('span', 'hb-header-burger-lines'));
  burgerWrap.append(burger);
  bar.append(logoWrap, skip, menu, right, burgerWrap);
  header.append(bar);
  root.append(header, el('div', 'hb-backdrop'));
  if (sections.search) root.append(buildSearch(sections.search, tools, ui));

  // leftovers: an authored element no slot consumed stays reachable instead of vanishing
  const used = new Set([brandP, menuList, accountList, toolsList].filter(Boolean));
  ['brand', 'menu', 'account', 'tools'].forEach((role) => (sections[role] || []).forEach((n) => {
    if (!used.has(n) && !root.contains(n)) {
      n.classList.add('hb-hidden');
      root.append(n);
    }
  }));

  block.replaceChildren(root);

  if (window.hbHeaderAbort) window.hbHeaderAbort.abort();
  const controller = new AbortController();
  window.hbHeaderAbort = controller;
  const desktop = window.matchMedia(DESKTOP);
  const banner = (host ? host.parentElement : root).querySelector('.hb-topbanner');
  if (banner) initBanner(banner, ui, controller.signal);
  initNav(root, desktop, controller.signal);
  initSearch(root);
  initScroll(root, controller.signal);
}
