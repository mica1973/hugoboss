/**
 * plp-header — listing head: breadcrumbs, title (h1), category tabs, filter bar with the
 * active refinement chips, the filter drawer (closed at rest) and the sticky-on-scroll bar.
 * Schema: stardust/eds-schema/de-herren-anzuege-grau.json (section plp-header).
 * Decode tier: template-slotted (rows classified by content, never by index).
 *
 * Authoring rows (one cell each, any order):
 *   breadcrumbs  <ul> of links, the current page as plain text (the list BEFORE the h1)
 *   title        <h1>; an <em> inside it is the filter line (second line, smaller) —
 *                no <em> = the one-line title (kategorien / au-men pages)
 *   tabs         <ul> of links, the current category wrapped in <strong> (list AFTER the h1)
 *   filter       <p> button label, optional <ul> of refinement chips (links),
 *                optional <p> with the reset link
 *   drawer       <ul> of groups: group label + nested <ul> of options; trailing <p>s are
 *                the drawer actions (reset, apply)
 *   labels       <ul> of plain-text UI strings: breadcrumb skip | tabs skip | prev | next
 *
 * @ew-exempt labels — UI strings read into aria-labels, never displayed
 */

const SPRITE = '/icons/hb-icons.svg';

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

function div(cls, ...kids) {
  const d = document.createElement('div');
  d.className = cls;
  d.append(...kids.filter(Boolean));
  return d;
}

const plain = (list) => [...list.children].every((li) => !li.querySelector('a, ul'));
const text = (el) => (el ? el.textContent.trim() : '');

function classify(block) {
  const out = {
    crumbs: null, title: null, tabs: null, tabSkip: null, filter: null, drawer: null, labels: [],
  };
  let seenTitle = false;
  [...block.children].forEach((row) => {
    const cell = row.firstElementChild || row;
    const h1 = cell.querySelector('h1');
    if (h1) {
      out.title = h1;
      seenTitle = true;
      return;
    }
    const list = cell.querySelector('ul');
    if (list && list.querySelector('ul')) {
      out.drawer = cell;
      return;
    }
    const lead = cell.querySelector('p');
    if (lead && !lead.querySelector('a') && (!list || cell.firstElementChild === lead)) {
      out.filter = cell;
      return;
    }
    if (list && plain(list)) {
      out.labels = [...list.children].map((li) => text(li));
      return;
    }
    if (list && !seenTitle && !out.crumbs) out.crumbs = list;
    else if (list) {
      out.tabs = list;
      out.tabSkip = [...cell.querySelectorAll('p')].find((p) => p.querySelector('a[href^="#"]')) || null;
    }
  });
  return out;
}

function skipLink(label, target) {
  if (!label || label === '-') return null;
  const a = document.createElement('a');
  a.className = 'plp-skiplink';
  a.href = `#${target}`;
  a.setAttribute('aria-label', label);
  return a;
}

function buildDrawer(cell, toggle) {
  const drawer = document.createElement('aside');
  drawer.className = 'plp-drawer';
  drawer.id = 'plp-drawer';
  drawer.hidden = true;
  const groups = cell.querySelector('ul');
  const actions = [...cell.querySelectorAll(':scope > p, :scope p')].filter((p) => !groups.contains(p));
  drawer.append(div('plp-drawer-groups', groups));
  if (actions.length) drawer.append(div('plp-drawer-actions', ...actions));
  const set = (open) => {
    drawer.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('plp-drawer-open', open);
  };
  actions.forEach((p) => p.addEventListener('click', () => set(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !drawer.hidden) set(false);
  });
  return { drawer, set };
}

// Filter bar sticks under the header once scrolled past
// (live: search-result-options__outer--sticky)
function initSticky(bar) {
  const holder = div('plp-filterbar-holder');
  holder.hidden = true;
  bar.before(holder);
  let anchor = 0;
  const navH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 72;
  const measure = () => {
    const ref = bar.classList.contains('is-sticky') ? holder : bar;
    anchor = ref.getBoundingClientRect().top + window.scrollY;
  };
  const onScroll = () => {
    if (!bar.classList.contains('is-sticky')) measure();
    const stuck = window.scrollY > 0 && window.scrollY > anchor - navH();
    if (stuck !== bar.classList.contains('is-sticky')) {
      holder.style.height = `${bar.offsetHeight}px`;
      holder.hidden = !stuck;
      bar.classList.toggle('is-sticky', stuck);
    }
    // read the header state after its own scroll handler ran (it registers later than this block)
    requestAnimationFrame(() => {
      const hb = document.querySelector('header .hb-header');
      const down = !!hb && hb.classList.contains('main-header__wrapper--down');
      bar.classList.toggle('is-scrolling-down', bar.classList.contains('is-sticky') && down);
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', measure);
}

export default async function decorate(block) {
  const {
    crumbs, title, tabs, tabSkip, filter, drawer: drawerCell, labels,
  } = classify(block);
  const [skipCrumbs, , prevLabel, nextLabel] = labels;
  const root = div('plp-results');

  if (crumbs) {
    [...crumbs.children].forEach((li) => {
      if (!li.querySelector('a')) li.setAttribute('aria-current', 'page');
    });
    root.append(div('plp-breadcrumbs', skipLink(skipCrumbs, 'plp-title'), crumbs));
  }
  if (title) {
    const t = div('plp-title', title);
    t.id = 'plp-title';
    root.append(t);
  }
  if (tabs) {
    const edge = (dir, label) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `plp-tabs-edge plp-tabs-edge-${dir}`;
      b.disabled = true;
      if (label && label !== '-') b.setAttribute('aria-label', label);
      b.append(svgIcon(dir === 'prev' ? 'icon_arrow_to_left' : 'icon_arrow_to_right'));
      return b;
    };
    const anchorEnd = div('plp-tabs-end');
    const skipA = tabSkip ? tabSkip.querySelector('a') : null;
    anchorEnd.id = skipA ? decodeURIComponent(skipA.hash.slice(1)) : 'plp-tabs-end';
    const track = div('plp-tabs-track', tabSkip ? div('plp-skip', tabSkip) : null, div('plp-tabs-list', tabs), anchorEnd);
    root.append(div('plp-tabs', edge('prev', prevLabel), track, edge('next', nextLabel)), div('plp-tabs-line'));
  }
  if (filter) {
    const label = filter.querySelector('p');
    const chips = filter.querySelector('ul');
    const clear = [...filter.querySelectorAll('p')].find((p) => p.querySelector('a'));
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'plp-filter-btn';
    btn.setAttribute('aria-label', text(label));
    btn.setAttribute('aria-expanded', 'false');
    btn.append(svgIcon('icon_filter-list'));
    const row = div('plp-filter-row', btn, div('plp-filter-label', label));
    const bar = div('plp-filterbar', row);
    root.append(bar);
    if (chips || clear) {
      if (chips) chips.querySelectorAll('a').forEach((a) => a.prepend(svgIcon('icon_close')));
      root.append(div('plp-refinements', chips ? div('plp-refinement-tags', chips) : null, clear ? div('plp-refinement-clear', clear) : null));
    }
    if (drawerCell) {
      const { drawer, set } = buildDrawer(drawerCell, btn);
      btn.setAttribute('aria-controls', drawer.id);
      row.addEventListener('click', () => set(drawer.hidden));
      root.append(drawer);
    }
    initSticky(bar);
  }
  block.replaceChildren(root);
}
