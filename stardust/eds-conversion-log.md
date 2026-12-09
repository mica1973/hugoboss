# EDS conversion log — HUGO BOSS replica

## Publish decision (2026-12-09)

- Decision made by the run owner before handoff: **publish**. Every delivered page, the redirects sheet and the chrome documents (nav, footer and their locale variants) go live on `main--72329309--aemcoder.aem.live` (deploy-batch.mjs without `--no-publish`, or `POST https://admin.hlx.page/live/…`).

## C0 foundation (2026-12-09)

- FONT LICENSING: AvertaPE (Light/Regular/Bold/Extrabold, proprietary) is self-hosted from the capture under `fonts/` for fidelity; the owner confirms the web-font licence covers this host before relying on aem.live (remove path: `fonts/LICENSING.md`).
- Decode tier: header and footer are template-slotted (prototype chrome DOM, authored /<locale>/nav and /<locale>/footer nodes moved in by section role); `block-roundtrip --ew` closed for both locales at 1440 and 360.

## C-archetype us-home (2026-12-09)

- Blocks (decode tier): `home-hero` template-slotted per tile — the head teaser (image; `video` variant: Scene7 MP4 autoplay muted loop, small rendition below 47rem, toggle bars/triangle) and the grid teaser (`grid`, `grid shrink`: the module catalog's "campaign tiles"); `top-categories` and `highlights` reconstructive rails (one row per tile, head h2 authored as default content and reabsorbed, EW8; arrows step one tile, track transform .3s; highlights' video tile plays on its toggle). The two rails are one pattern kept as two blocks because the rollout plan lists both ids; their JS is the same code (no cross-block import).
- Position words (`@variants`, cell 3): left | right | flush-right | center; a grid tile whose only link is plain (no strong/em) becomes one link (EW6).
- Default content: the closing "the hugo boss brands" text with section style `text-section`; its CSS and the home `main` pull-up under the floating header ride in `blocks/home-hero/home-hero.css` as scoped overrides (2 lines queued in `stardust/rollout/foundation-requests.md`).
- Headings added for the outline (live has none): h1 FURTHER REDUCTIONS, h2 teaser/section heads, h3 grid tiles — accepted role upgrades (same computed look).
- Media: 28 editorial images authored as captured Scene7 URLs (media-reconcile: 28 keep; the pipeline rehosts them); MP4s stay external Scene7 renditions (hotlink 206 verified), their links are `@ew-exempt metadata`.
- Instrument notes: block-roundtrip ran against a derived prototype copy (`stardust/.work/deploy/proto/`) with the hidden Scene7 viewer markup (div.hb-hidden, display:none) removed and the highlights video label inside its hit link, as live renders it (content-presence: live link "seasonal wardrobe essentials" 350x585); `--styles` = tokens.css + styles.css + fonts.css (the harness default omits tokens.css, so `--hb-font` was undefined). The eds-schema's video-hero repeats from the same hidden viewer were pruned. delivery-lint P1 one-cta-per-p on the text section is a false positive (inline prose links beside a `<strong>` run, not emphasized CTAs).
- `/us/nav` re-delivered: localize-links rewrote its logo link to `/us/home` once the page existed.

## C-archetype de-herren-anzuege-grau — listing (PLP) template (2026-12-09)

- Page: `/de/herren-anzuege_grau/` → DA `/de/herren-anzuege-grau` (folded; row in `stardust/redirects.tsv`), live on main--72329309--aemcoder.aem.live. Chrome via metadata `nav /de/nav`, `footer /de/footer`.
- Encoder (reused by all 98 siblings): `stardust/deploy/encoders/listing.mjs --in <hb-* page> --out content/<path>.html [--capture stardust/current/pages/<slug>.html]`; sibling DOM generator `stardust/migrate/generators/listing-sibling.cjs --slug <slug>` (fork of the gated prototype generator). The committed content file is byte-reproducible from the migrated archetype (encoder + sanitise.js).
- Triage (D1) and decode tier per section:
  - `category-teaser-slider` — block, reconstructive (one row per teaser: image | link; labels row). Only the Neuheiten / all-new-arrivals families carry it (`.dch-denim-fit`, read from the capture); ungated on the archetype, CSS from the variance probe numbers.
  - `plp-header` — block, template-slotted (rows classified by content): breadcrumbs ul, h1 (`<em>` = filter line; no `<em>` = the 32px one-line title of the kategorien / au-men pages — content-driven, no variant class), tabs ul (`<strong>` = current, skip-link paragraph), filter label + chips + reset, drawer (nested ul, closed at rest, static text — contentDeviation), labels ul (`@ew-exempt`). The filter bar sticks (position fixed + placeholder) under the header and moves to top 0 while the header hides.
  - `product-grid` — block, reconstructive (tile row: images | title link, price, VAT, `<em>` brand, swatch ul (`<strong>` = current colour), "+ n"; promo row: images | `<p><strong>` headline, copy, CTA — the tile is the link, EW6 unwrap; labels row). Pagination headline = default content after the block, progress bar generated (decorative).
  - `popular-styles` — block, reconstructive; head = default content styled in place; 5 captured items only (recommendation service host-bound — contentDeviation). The section is `display: flow-root` (no margin collapse with the pagination); the track is a scroll container running to the viewport edge, as on live.
  - `discover-more` — block (one-cell link list; D1 🟡 justified: the column layout needs a container the section-style set does not have). Head = default content.
  - SEO copy (`.dch-text-section`, 25 siblings) — default content + Style `text-section` (same section style us-home requested; queued in foundation-requests.md).
- Gate (published origin, preview host): 1440 aligned 1.89 % (unaligned 1.97), Δh 0, clipped 0, MISSING 0 / HIDDEN 0; 360 aligned 2.96 % (3.94), Δh 1 px, clipped 3 (allow 3: the foundation top banner's second ribbon line, identical count on the origin), MISSING 0 / HIDDEN 0. Sidecars: `gates/all-{1440,360}/presence.json` (verbolia list + recommendation rail are session-variable regions), `gates/all-360/clip-allow.json`.
- Rounds: 1440 — r1 64 px collapse (pagination ↔ rail head margins) + rail clip, r2 rail clip, r3 PASS; 360 — r1 clip/verbolia, r2 PASS; one free re-gate each after a JS-only sticky fix.
- Lint: eslint + stylelint + tokens + breakpoints clean; davids-model-lint 0 🔴 / 1 🟡 (discover-more, above); delivery-lint clean; media-reconcile 60 keep, 0 omit.
