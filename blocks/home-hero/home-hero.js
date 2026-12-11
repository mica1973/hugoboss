/**
 * home-hero — the landing page's campaign teasers: the head teaser (image or looping video,
 * text overlay) and the full-bleed grid teaser (image tiles, text at the bottom).
 * Schema: stardust/eds-schema/us-home.json (sections hb-hero, hb-gridteaser).
 * Decode tier: template-slotted per tile (authored nodes are MOVED into the slots).
 *
 * Authoring rows — one row per tile:
 *   cell 1  media: one image, or two (desktop first, then the small-screen crop shown below
 *           47rem); the `video` variant adds the Scene7 MP4 links (desktop first, then the small
 *           rendition) before the poster images
 *   cell 2  text: a heading (the lead line), optional paragraphs, then the CTAs —
 *           <strong><a> uppercase buttons, <em><a> text links; in a `grid` tile a plain <a>
 *           alone makes the whole tile the link (its label stays as the visible "Shop now")
 *   cell 3  position word (optional)
 *
 * Variants (block classes): (none) image head teaser | video | grid | grid shrink
 * @variants cell 3: left | right | flush-right | center (default left; head teaser default right)
 * @ew-exempt metadata — the position word (cell 3) and the MP4 source links are never displayed
 */

const SMALL = '(width < 47rem)';
const POSITIONS = ['left', 'right', 'flush-right', 'center'];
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

// Wrap an AUTHORED element in a generated wrapper that carries the layout class (EW1/EW2).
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

function parseTile(row) {
  const tile = {
    pics: [], videos: [], heading: null, paras: [], ctas: [], card: null, position: '',
  };
  [...row.children].forEach((cell) => {
    cellNodes(cell).forEach((node) => {
      const media = node.matches('picture, img') ? node : node.querySelector('picture, img');
      const link = node.matches('a') ? node : node.querySelector('a');
      if (media) {
        tile.pics.push(media.closest('picture') || media);
      } else if (link && isVideoLink(link)) {
        tile.videos.push(link.getAttribute('href'));
        node.remove();
      } else if (node.matches('h1, h2, h3, h4, h5, h6')) {
        if (!tile.heading) tile.heading = node;
        else tile.paras.push(node);
      } else if (link) {
        // a CTA carries its authored emphasis (or the classes decorateButtons derived from it)
        const marked = link.closest('strong, em')
          || ['primary', 'secondary', 'accent'].some((c) => link.classList.contains(c));
        if (!marked && !tile.card) tile.card = node;
        else tile.ctas.push(node);
      } else if (POSITIONS.includes(text(node).toLowerCase()) && !tile.position) {
        tile.position = text(node).toLowerCase();
        node.remove();
      } else if (text(node)) {
        tile.paras.push(node);
      }
    });
  });
  return tile;
}

function mediaBox(tile, className) {
  const media = el('div', className);
  tile.pics.forEach((pic, i) => {
    let cls = 'home-hero-pic';
    if (tile.pics.length > 1) cls += i === 0 ? ' is-large' : ' is-small';
    media.append(wrapNode(pic, cls));
  });
  return media;
}

function addVideo(media, tile, { autoplay }) {
  const [large, small] = tile.videos;
  const video = el('video', 'home-hero-video');
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.setAttribute('muted', '');
  video.setAttribute('playsinline', '');
  video.setAttribute('aria-hidden', 'true');
  video.preload = autoplay ? 'auto' : 'metadata';
  const toggle = el('button', 'home-hero-toggle');
  toggle.type = 'button';
  const glyph = el('span', 'home-hero-play');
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
  const useSmall = window.matchMedia(SMALL).matches && small;
  video.src = useSmall ? small : large;
  sync();
  if (autoplay) {
    video.autoplay = true;
    video.play().catch(sync);
  }
}

function heroTile(tile, isVideo) {
  const pos = tile.position || (isVideo ? 'center' : 'right');
  const root = el('div', `home-hero-tile${isVideo ? ' is-video' : ' is-image'}`);
  const media = mediaBox(tile, 'home-hero-media');
  if (isVideo && tile.videos.length) addVideo(media, tile, { autoplay: true });
  const content = el('div', `home-hero-content is-${pos}`);
  const area = el('div', 'home-hero-area');
  const sub = el('div', 'home-hero-subline');
  if (tile.heading) sub.append(wrapNode(tile.heading, 'home-hero-lead'));
  // the source's sized steps nest: each further line sits inside the previous one (smaller again)
  let host = sub;
  tile.paras.forEach((p) => {
    const line = wrapNode(p, 'home-hero-line');
    host.append(line);
    if (!isVideo) host = line;
  });
  const links = el('div', 'home-hero-links');
  tile.ctas.forEach((p) => links.append(wrapNode(p, 'home-hero-links-item')));
  if (tile.card) links.append(wrapNode(tile.card, 'home-hero-links-item'));
  if (isVideo) area.append(sub, links);
  else {
    sub.append(links);
    area.append(sub);
  }
  content.append(area);
  root.append(media, content);
  return root;
}

function gridCell(tile) {
  const cell = el('div', 'home-hero-cell l_before-animated l_fadeInUpHint');
  let item;
  const cardLink = tile.card && (tile.card.matches('a') ? tile.card : tile.card.querySelector('a'));
  if (cardLink) {
    const link = cardLink;
    item = el('a', 'home-hero-item');
    item.href = link.href;
    if (link.title) item.title = link.title;
  } else item = el('div', 'home-hero-item');
  const content = el('div', `home-hero-content is-${tile.position || 'left'}`);
  if (tile.heading) content.append(wrapNode(tile.heading, 'home-hero-subline'));
  if (tile.paras.length) {
    const copy = el('div', 'home-hero-copy');
    copy.append(...tile.paras);
    content.append(copy);
  }
  const links = el('div', 'home-hero-links');
  tile.ctas.forEach((p) => links.append(wrapNode(p, 'home-hero-links-item')));
  if (tile.card) {
    links.append(wrapNode(tile.card, 'home-hero-links-item'));
    // EW6: the tile is the link; the authored inner anchor is unwrapped after reading its href
    if (cardLink) cardLink.replaceWith(...cardLink.childNodes);
  }
  content.append(links);
  item.append(mediaBox(tile, 'home-hero-media'), content);
  cell.append(item);
  return cell;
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

export default async function decorate(block) {
  if (block.dataset.decorated) return;
  block.dataset.decorated = 'true';
  const isVideo = block.classList.contains('video');
  const isGrid = block.classList.contains('grid');
  const tiles = [...block.children].map(parseTile)
    .filter((t) => t.pics.length || t.heading || t.paras.length || t.ctas.length || t.card);
  if (!tiles.length) return;

  if (isGrid) {
    const items = el('div', 'home-hero-items');
    tiles.forEach((t) => items.append(gridCell(t)));
    block.replaceChildren(items);
    block.classList.add('l_before-animated', 'l_fadeInUpHint');
  } else {
    block.replaceChildren(...tiles.map((t) => heroTile(t, isVideo)));
    if (isVideo) block.classList.add('l_before-animated', 'l_fadeInUpHint');
    else {
      block.querySelectorAll('.home-hero-pic img').forEach((img) => {
        img.loading = 'eager';
      });
    }
  }
  observeEntrances(block);
}
