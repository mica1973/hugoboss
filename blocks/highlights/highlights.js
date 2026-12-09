/**
 * highlights — the "HIGHLIGHTS" stories rail: portrait campaign tiles on a horizontal track
 * (a tile may be a looping video that plays on its toggle), prev / next arrows stepping one
 * tile (disabled at the ends), track transform .3s, l_fadeInUp entrances.
 * Schema: stardust/eds-schema/us-home.json (section hb-stories, second instance).
 * Decode tier: reconstructive (one row per tile); the section head is reabsorbed (EW8).
 *
 * Section head: the <h2> authored as default content before the block.
 * Authoring rows — one row per tile:
 *   cell 1  image (a video tile adds its MP4 link before the poster image)
 *   cell 2  label: <p><a href>LABEL</a></p> makes the tile a link (EW6); a bare <p> stays text
 *
 * @ew-exempt metadata — the MP4 source link of a video tile is never displayed
 */

const ARROW = '<svg aria-hidden="true"><use href="/icons/hb-icons.svg#icon_arrow_to_right"></use></svg>';
const GLYPH = '<circle cx="20.7544" cy="20.5676" r="19" transform="rotate(-180 20.7544 20.5676)" '
  + 'fill="#1C1C1C" stroke="white" stroke-width="2"></circle>';
const PAUSE = `<svg class="is-pause" viewBox="0 0 41 40" fill="none" aria-hidden="true">${GLYPH}`
  + '<line x1="15.7544" y1="12.5676" x2="15.7544" y2="28.5676" stroke="#FBFBFB" stroke-width="4"></line>'
  + '<line x1="25.7544" y1="12.5676" x2="25.7544" y2="28.5676" stroke="#FBFBFB" stroke-width="4">'
  + '</line></svg>';
const PLAY = `<svg class="is-play" viewBox="0 0 41 40" fill="none" aria-hidden="true">${GLYPH}`
  + '<path d="M29.7544 20.5676 L15.7544 28.5676 L15.7544 12.5676 Z" fill="#FBFBFB"></path></svg>';

function el(tag, className) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  return n;
}

function wrapNode(node, className) {
  const w = el('div', className);
  w.append(node);
  return w;
}

const text = (n) => (n ? n.textContent.trim() : '');
const isVideoLink = (a) => /\.mp4(\?|#|$)/i.test(a.getAttribute('href') || '');

// Expand the runtime's media-led <p> wrapper back into its children (#104).
function cellNodes(cell) {
  const kids = [...cell.children];
  if (kids.length === 1 && kids[0].tagName === 'P' && kids[0].querySelector('picture, img')
    && kids[0].childNodes.length > 1) {
    return [...kids[0].childNodes].map((n) => {
      if (n.nodeType === 1) return n;
      if (!n.textContent.trim()) return null;
      // harness-only fallback: a bare text node next to an image (never in DA content)
      const p = el('p');
      p.append(n);
      return p;
    }).filter(Boolean);
  }
  if (kids.length) return kids;
  if (!text(cell)) return [];
  // harness-only fallback: a bare text cell (DA always delivers a <p>)
  const p = el('p');
  p.append(...cell.childNodes);
  return [p];
}

function parseRow(row) {
  const tile = {
    pic: null, video: '', label: null, link: null, heading: null, extra: [],
  };
  [...row.children].forEach((cell) => {
    cellNodes(cell).forEach((node) => {
      const media = node.matches('picture, img') ? node : node.querySelector('picture, img');
      const link = node.matches('a') ? node : node.querySelector('a');
      if (media) {
        if (!tile.pic) tile.pic = media.closest('picture') || media;
      } else if (link && isVideoLink(link)) {
        tile.video = link.getAttribute('href');
        node.remove();
      } else if (node.matches('h1, h2, h3, h4, h5, h6') && !tile.pic && !tile.label) {
        tile.heading = node;
      } else if (!tile.label && text(node)) {
        tile.label = node;
        tile.link = link;
      } else if (text(node)) {
        tile.extra.push(node);
      }
    });
  });
  return tile;
}

function addVideo(media, src) {
  const video = el('video', 'rail-video');
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = 'metadata';
  video.setAttribute('muted', '');
  video.setAttribute('playsinline', '');
  video.setAttribute('aria-hidden', 'true');
  video.src = src;
  const toggle = el('button', 'rail-toggle');
  toggle.type = 'button';
  const glyph = el('span', 'rail-play');
  glyph.innerHTML = PAUSE + PLAY;
  toggle.append(glyph);
  media.append(video, toggle);
  const sync = () => {
    toggle.classList.toggle('is-paused', video.paused);
    toggle.setAttribute('aria-label', video.paused ? 'Play' : 'Pause');
  };
  ['play', 'playing', 'pause'].forEach((e) => video.addEventListener(e, sync));
  toggle.addEventListener('click', () => {
    if (video.paused) video.play().catch(sync);
    else video.pause();
  });
  sync();
}

function buildItem(tile, animated) {
  const li = el('li', `rail-item${animated ? ' l_before-animated l_fadeInUpHint' : ''}`);
  let story;
  if (tile.link && !tile.video) {
    story = el('a', 'rail-story');
    story.href = tile.link.href;
    story.title = tile.link.title || 'Discover more';
  } else story = el('div', `rail-story${tile.video ? ' is-video' : ''}`);
  const media = el('div', 'rail-media');
  if (tile.pic) media.append(wrapNode(tile.pic, 'rail-pic'));
  if (tile.video) addVideo(media, tile.video);
  // a video tile keeps its toggle: its link is the label overlay (live: the tile's hit area)
  let content;
  if (tile.link && tile.video) {
    content = el('a', 'rail-content rail-hit');
    content.href = tile.link.href;
    content.title = tile.link.title || 'Discover more';
  } else content = el('div', 'rail-content');
  if (tile.label) {
    content.append(wrapNode(tile.label, 'rail-copy'));
    // EW6: the tile (or its overlay) is the link; unwrap the authored anchor after reading href
    if (tile.link) tile.link.replaceWith(...tile.link.childNodes);
  }
  tile.extra.forEach((n) => content.append(wrapNode(n, 'rail-copy')));
  story.append(media, content);
  li.append(story);
  return li;
}

function arrowButton(dir, label) {
  const b = el('button', `rail-arrow rail-arrow-${dir}`);
  b.type = 'button';
  b.setAttribute('aria-label', label);
  const icon = el('span', 'rail-arrow-icon');
  icon.innerHTML = ARROW;
  b.append(icon);
  return b;
}

function wireRail(block, track, prev, next) {
  let index = 0;
  const step = () => {
    const first = track.firstElementChild;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return first ? first.getBoundingClientRect().width + gap : 1;
  };
  const maxIndex = () => {
    const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const w = step();
    const total = 2 * pad + track.children.length * w - gap;
    return Math.max(0, Math.ceil((total - block.clientWidth) / w));
  };
  const update = () => {
    const max = maxIndex();
    index = Math.min(index, max);
    track.style.transform = index ? `translateX(${-index * step()}px)` : '';
    prev.disabled = index === 0;
    next.disabled = index >= max;
  };
  prev.addEventListener('click', () => {
    index = Math.max(0, index - 1);
    update();
  });
  next.addEventListener('click', () => {
    index += 1;
    update();
  });
  if ('ResizeObserver' in window) new ResizeObserver(update).observe(block);
  else window.addEventListener('resize', update);
  update();
}

// l_fadeInUp entrances, as live fires them (the trigger and state classes keep the live names)
function observeEntrances(root) {
  const tagged = [...root.querySelectorAll('.l_before-animated')];
  if (root.classList.contains('l_before-animated')) tagged.unshift(root);
  if (!tagged.length) return;
  if (!('IntersectionObserver' in window)) {
    tagged.forEach((t) => t.classList.remove('l_before-animated', 'l_fadeInUpHint'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('l_animated-500', 'l_fadeInUp');
      e.target.classList.remove('l_before-animated');
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  tagged.forEach((t) => io.observe(t));
}

function decorateRail(block, { animated = false } = {}) {
  if (block.dataset.decorated) return;
  block.dataset.decorated = 'true';
  const head = el('div', 'rail-head');
  // EW8: the section head authored as default content moves into the block
  const prevWrap = block.parentElement && block.parentElement.previousElementSibling;
  if (prevWrap && prevWrap.classList.contains('default-content-wrapper')) {
    head.append(...prevWrap.childNodes);
    prevWrap.remove();
  }
  const tiles = [...block.children].map(parseRow);
  tiles.forEach((t) => {
    if (t.heading) head.append(t.heading);
  });
  const items = tiles.filter((t) => t.pic || t.label);
  const wrapper = el('div', 'rail-wrapper');
  const buttons = el('div', 'rail-buttons');
  const prev = arrowButton('prev', 'Previous slide');
  const next = arrowButton('next', 'Next slide');
  buttons.append(prev, next);
  const track = el('ul', 'rail-track');
  items.forEach((t, i) => {
    const li = buildItem(t, animated);
    li.setAttribute('aria-label', `${i + 1} / ${items.length}`);
    track.append(li);
  });
  wrapper.append(buttons, track);
  block.replaceChildren(...(head.childNodes.length ? [head] : []), wrapper);
  if (animated) block.classList.add('l_before-animated', 'l_fadeInUpHint');
  wireRail(block, track, prev, next);
  observeEntrances(block);
}

export default async function decorate(block) {
  decorateRail(block, { animated: true });
}
