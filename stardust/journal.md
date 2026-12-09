# Journal — HUGO BOSS replica (same-design migration)

## extract (prep) — 2026-12-09T01:36:27Z

- extract --prep --dynamics over the 100 planned pages (site-plan.pages): 100/100 captured live (Playwright, chrome, medium wait; 19 vision suspects recaptured with slow wait).
- 39 planned URLs redirect at the source: 25 `/de/herren-alle-kategorien_*` → `/de/herren-kleidung/`, 14 `/de/au-men-all-new-arrivals_*` → `/de/herren-alle-neuheiten/`; 36 records are duplicate renders.
- Page types: landing 1 (us-home) · listing 99. Archetypes: us-home, de-herren-anzuege-grau.
- Consent: Usercentrics (`[data-testid="uc-accept-all-button"]`); a MEMBER SALE promo popup appears on some DE listings.
- Census 63 unique pages × 1440/360; fonts AvertaPE (proprietary, self-hosted from source); sizing: content fluid, archetype caps diverge (register candidate).

## preserve-direction — 2026-12-09T01:38:58Z

- Promoted stardust/current/design/ → design/ verbatim (+ root DESIGN.md / PRODUCT.md links; design/ added to .hlxignore).
- direction.md written (preserve mode, hands-off). Register: 2 deferred entries (font licence, per-template container), no applied delta.
- Dynamics: 96 findings → 92 curated rows, all with a disposition; commerce endpoints host-bound; pre-filled decided-out rows moved to static-snapshot pending the owner batch.
- Martech (owner asked to keep tags/consent): spec-martech + dynamics-plan --martech; contract curated from the rendered DOM (Usercentrics CMP, 2 GTM containers, Tealium), all disabled; martech-scaffold wrote scripts/martech.js.

## recreate — listing archetype de-herren-anzuege-grau (approved, hands-off)

- Final round iter3 --full: 1440 pixel 1.70 % (aligned 1.61 %), Δh 0, clipped 0, content-diff 0/0; 360 pixel 3.40 % (aligned 2.29 %), Δh 1, clipped 0. Chrome parity clean.
- At the 3-round cap: accept-residual (header contract recorded after iter3; fixes for search overlay / menu close unverified; live product order unstable; cap-probe false positive on a hidden skip link).
- Shared layers for later archetypes: stardust/prototypes/shared/{base,chrome,motion}.{css,js}.

## recreate — landing archetype us-home (approved, hands-off)

- Generator stardust/.work/proto/gen-home.cjs: US chrome (nav, flyout cards harvested from the live US header, search overlay, footer) on the shared layers; home modules re-authored as hb-hero (image / looping video), hb-stories (rails), hb-gridteaser, hb-textsec; content verbatim from current/pages/us-home.
- Shared-layer changes back-ported: en_US nav padding 0 28px (core.css), footer list entries wrap at column − 24px and grow past 40px, payments row margin 0, lazy flyout cards (template materialised on first open), l_animated-500 entrances.
- Videos: Scene7 HLS masters resolved to the same renditions' progressive MP4 (stardust/replica/harvest/us-videos.json); poster = the asset still.

## source-fidelity-gate — 2026-12-09 (both archetypes approved)

- us-home 1440: aligned 0.58 %, Δh 1, clipped 0, units PASS, cap-probe PASS, chrome crop header 0 % / footer 0.96 %; 360: 4.98 % (hero video band), Δh 0, clipped 0, footer crop 0.35 %. Accept-residual at the cap: the only nothing-lost 🟡 are the Scene7 viewer's per-load runtime state.
- Instrument fix (fail-loud): live-session.mjs dismissOverlays retried --dismiss selectors only before consent; the Wunderkind campaign strip (bx-campaign-*-clone) injected after consent was baked into every live capture (+60 px). Fixed in the project copy (commented), invalidating us-home iter1/iter2; flagged for upstreaming. Gate flag: --dismiss 'button.bx-close-inside:visible'.
- Prototype table (gate-all --stage prototype): 1440 2/2 PASS, 360 2/2 PASS (stardust/replica/gates/prototypes-{1440,360}/).

## migrate plan — 2 archetypes + 98 listing siblings planned (2026-12-09)

- Path A: us-home (landing), de-herren-anzuege-grau (listing). Path A': 98 listing siblings, rendered after the listing archetype is live and gated (13 clusters of ≤ 8). Path B: none.
- The 39 planned URLs that redirect at the source are delivered as their captured pages (fixed scope); their underscore paths fold to hyphens on EDS and get redirect rows.

## A-inventory — coverage built over the 100 planned pages (2026-12-09)

- 2 archetypes to deliver, 98 listing siblings content-pending; DA aemcoder/72329309@main, live host main--72329309--aemcoder.aem.live.

## B-block — 9 distinct blocks, one conversion point each (2026-12-09)

- us-home converts home-hero, top-categories, highlights; de-herren-anzuege-grau converts plp-header, category-teaser-slider, product-grid, popular-styles, discover-more, seo-text; siblings reuse.

## B2-dynamic — inventory verified against fresh evidence (2026-12-09)

- dynamics-detect re-run (96 findings); dynamics-plan against the preview host: 6/6 first-party APIs host-bound, 5 already delivered by the capture.
- 6 new evidence ids (Scene7 stream/controls, hashed tag host, snapchat, a second PLP grid slot, category banner slot) added as rows 93–98 with dispositions.
- The plan re-run regenerated the martech contract from scratch; the curated contract (Usercentrics per-locale ids, GTM ×2, Tealium, all disabled) was restored.

## C-deliver foundation — chrome live for us/de, foundation frozen (2026-12-09)

- Foundation subagent: AvertaPE self-hosted, tokens.css from the lifted :root, header/footer blocks (EW pass) reading /us|de/nav and /us|de/footer (live, noindex); preview-only gate shells /drafts/shell-us, /drafts/shell-de.
- Foundation gate (chrome-parity vs live, preview shells): footer parity at both widths and locales; one header delta (outer region background) queued in foundation-requests.md; US 1440 footer 2px offsets carried from the gated prototype. Frozen 19 files.
- Listing variance probe (7 live pages): Neuheiten/all-new-arrivals carry a category slider the archetype lacks; redirecting kategorien/au-men pages have a 32px (one-line) h1 vs 62px → variant classes in the cluster.

## C-deliver archetype us-home — live and gated on the preview origin (2026-12-09)

- Blocks home-hero, top-categories, highlights; published-origin gate 1440 0.75% (Δh 1) / 360 5.87% (Δh 0), clipped 0, missing/hidden 0 — pass in round 2. Hero video autoplay muted loop delivered; highlights tile plays on toggle.
- 2 foundation requests queued (home negative top margin under the floating header, text-section style), scoped overrides in home-hero.css; one delivery-lint P1 (one-cta-per-p) judged a false positive on inline prose links.

## C-deliver archetype de-herren-anzuege-grau — live and gated on the preview origin (2026-12-09)

- Blocks 5; gate 1440 1.89% (Δh 0) / 360 2.96% (Δh 1, clipped 3 = the origin top-banner cuts), missing/hidden 0. Top banner flip + pause delivered; recommendation rail ships the 5 captured items (contentDeviation).
- Reusable encoder stardust/deploy/encoders/listing.mjs and sibling generator stardust/migrate/generators/listing-sibling.cjs committed for the 98 siblings.
- Open: content-diff prototype-vs-preview 🔴172/🟡128 (swatch file renames by the media bus, static filter drawer, unpaired .hb-similar) to be re-read in the first cluster; gate-evidence reads the unfolded path; run-bg job logs of finished jobs were cleaned.

## render — 98 listing siblings rendered in 13 recorded units (2026-12-09)

- listing-sibling.cjs per slug → migrate.mjs render --archetype de-herren-anzuege-grau (tier sibling); 98 rendered, 0 refused; all 100 pages migrated. Siblings carry the listing modules; variants per the variance probe are handled by the encoder.

## C-deliver cluster listing-c — 34/34 live (2026-12-09)

- Sample 6 (anzuege): 4 pass; anzuege-blau (capture left 16/48 tiles + rail unhydrated → recapture) and anzuege-beige (rail empty at capture, -538px) fail, logged. 28 pending the all-pages run.
- Encoder follow-ups for C-final: skip empty-href tiles; keep the rail heading when the rail is empty (fixed per content file on 19 pages). Presence/clip-allow rows added for the cluster.

## C-deliver — session ended at the spend cap with clusters listing-a and listing-b in flight (2026-12-09)

- listing-a, listing-b: 32/32 pages each live per their deploy ledgers; sampled gate rows were running and were stopped. progress.json marks both running with the resume steps.

## C-deliver cluster listing-b — 32/32 live (2026-12-09)

- Sample 6 at 1440: pixel 4.06–4.07 % (pass) but Δh 869 px on every page — the SEO text-section is unstyled on listing pages (its CSS lives only in home-hero); queued request. 360: 15.3 % — the same gap plus a product-grid empty cell after the second promo (queued: `grid-auto-flow: row dense` below 1280 px). Rest is catalogue drift. 26 pending the all-pages run.

## C-deliver cluster listing-a — 32/32 live (2026-12-09)

- Rail section restored on 18 pages (captured heading, empty popular-styles, listing-c precedent); tiles unhydrated at capture now link to their products; 25 pages redeployed live. Sample 0/6 at both widths (Δh 1829 / 1764): the main remaining cause is unhydrated tiles collapsing grid rows — `product-grid` block now keeps their tile size (committed; reaches aem.page at push, re-gated at C-final). Remainder is source drift (live rail filled, catalogue changes).

## C-final — foundation request queue applied once (2026-12-09)

- 9/10 lines applied: `text-section` is now a section style in styles.css (listing variant for non-home pages), home main offset, category-teaser-slider source look, product-grid "+ N" button, "Mehr Produkte" bar and dense flow below 1280 px, listing encoder generic fixes. Header outer background not applied: the probe reads a depth artefact, the visible bar already matches. Foundation re-frozen.

## C-final gate-all-1440 — 11/100 PASS (2026-12-09)

- Archetypes re-gated after the request queue: 2/2 PASS at both widths (listing 1.97 / 3.32 %, home 5.34 / 5.91 %).
- All-pages 1440 on the live host: 11 pass, pixel-only 62 pass; failing criteria pixel 31, height 37, content 87. Content misses are mostly live drift on regions the dynamics plan ships as static snapshots (product tiles, "Du hast N von N" counts, rotating "Entdecke mehr" links); presence.json declares those regions for only 35 pages. Next: extend the declarations with evidence, fix the real height/pixel defects (e.g. mix-match Δh 3080), "schließen" top-band button on 45 pages, re-run the failing rows, then gate-all-360.

## C-final gate-all-1440 re-run — 100/100 delivered (2026-12-09)

- Full re-run on the live host after the recapture: pixel-only 98/100, height 100/100, clip 0. Fixed: plp-header tab gap 23.87 → 23.81 px (measured 23.81–23.82 on the source) — the 15th tab "Unterwäsche" now starts inside 1440 as on the source (29 pages). The two casual-looks pages whose grid drifted since capture get the product grid declared variable in presence.json, with the replaced products named.
- Documented overrides (overrides.json, the measured numbers stay beside them): 46 pages whose only blocking finding is a heading inside a declared session-variable region (rotating rail title "Für dich ausgesucht" vs captured "Beliebteste Styles", live "Du hast 48 von N" count); 2 pages (alle-neuheiten grau/gruen) with catalogue-order drift in the grid (same tile count, different order). Result: 52 PASS + 48 override-pass. Next: gate-all-360.

## C-final gate-all-360 — 41/100 PASS (2026-12-09)

- All-pages 360 on the live host: 41 pass, pixel-only 92, height 100/100. Failing criteria: clip 31 (the top-banner ribbon's second line, already allowed on 25 pages, not yet declared on the rest), content 53 (mostly the session-variable rail heading also waived at 1440), pixel 8 (casual-looks pages and alle-neuheiten grau/gruen catalogue drift), one font load miss.
- Next: verify each class against the origin, extend the sidecars with evidence, fix the real defects, re-run the failing rows.

## C-final gate-all-360 re-run — 100/100 delivered (2026-12-09)

- Each failing class checked against the evidence before any sidecar: clip (32 pages) is only the top-banner ribbon's second line, cut by the banner box as on the source (origin probe counts the same 3 on the archetype and 17 siblings; the source rotates its ribbons per load, and the "|" separator adds a 4th cut mid-rotation) → `clip-allow.json` max 4 with that reason.
- Content: the blocking findings were the session-variable rail title and the live "Du hast N von M" count (same as the 1440 waivers) → `overrides.json` waives content; 8 pixel rows are live catalogue-order drift in the static product grid (crops: same 2-column geometry, different products in place, Δh 1/95) → product-grid declared variable in `presence.json` and pixel waived with the crop numbers.
- capsule-wardrobe-kragenlos: AvertaPE 300 reported unloaded on a reused capture while the file serves 200 → served side re-shot: PASS. Result: 45 PASS + 55 override-pass, pixel-only 92/100. Next: gate-all-wide, coverage from both tables, C-deliver end.

## C-final gate-all-wide + C-deliver end (2026-12-09)

- Wide 2560 report: the roster run paced at ~2 min a page (≈3.5 h), so it was stopped and completed on 16 pages (9 au-men, home, listing archetype, one page per listing family) — all over threshold: the source listing grid is fluid to the full 2560 width (4 columns of growing tiles), ours stays in the 1440 container (origin 16571 vs eds 10926 px on mix-match-blau); home 62 %. Report only; queued in foundation-requests.md as a post-delivery change (it voids every 1440/360 row, so a re-gate must follow it).
- `update-coverage.mjs --gate` from both tables: 100/100 deployed, gate pass recorded; foundation-freeze check unchanged. C-deliver closed. Next: D-site (sitemap, redirects sheet, root, chrome noindex).

## D-site — sitemap 100 served, redirects live, / 200 (2026-12-09)

- Source root chain measured in the browser tier: `/` 302 → `/us/` 301 → `/us/home` 200, so the sheet carries `/`, `/index.html` and `/us/` → `/us/home` beside the 99 folded-path rows of `stardust/redirects.tsv`; `/redirects.json` PUT, previewed and published (102 rows). `/` ends 200 on both hosts.
- Served sitemap 100 = assembled 100 (chrome docs carry noindex); DA library published (9 blocks, 3 templates, config tab). Next: D2-dynamic.

## D2-dynamic — parity 42/42 on the live origin (2026-12-09)

- `stardust/dynamics/parity.json` built from the curated table (100 rows): self rows checked as flows — home head video playing (Δt 0.8 s), listing grid 16 tiles / 69 product links, filter button, header menu (228 links, burger), no page errors; martech gate from the contract (no tag host requested, all parts off). Owner rows stay `scaffolded-awaiting-owner` with their decision named (commerce/account backend, experimentation, chat, third-party hosts to inspect, locale scope). No listing reads an index, so no `helix-query.yaml` was added. Next: E-full-site.

## E-full-site — 100/100 verified (2026-12-09)

- First verify: 91/100. Seven anzuege pages (eight with the archetype) carried `og:image` = about:error — the source's social image (`21100_suits.jfif`, 130×200 JPEG) answers 403 to a non-browser fetch, so DA never ingested it. Fetched once through the browser tier, rehosted at `media/og/21100-suits.jpg`, metadata repointed, the 8 pages redeployed live.
- us-home and de-herren-anzuege-grau were migrated as folder indexes, so their coverage path is served with a trailing slash (`/us/home/`), which 404s on the platform: two redirect rows added (`/us/home/`, `/de/herren-anzuege-grau/` → extensionless); sheet republished (104 rows). Re-run: 100/100 verified. Render check PASS on both templates (home autoplay video playing). Next: E2 link audit.

## E2-link-audit — check PASS (2026-12-09)

- 16 source-host links resolved to delivered pages (via the redirects map) and were localized on 13 pages, redeployed live; `--check` PASS. 11 of them are the listing "Mehr Produkte" pagination link (`?start=48&sz=48`): it now stays on the new site and reloads the same static grid — live paging needs the commerce catalogue, already the named owner decision (commerce backend) in the parity report.
- 14 internal targets, all 200 on aem.live; every other source-host target (product pages, other categories, account) is outside the fixed 100-page scope and stays absolute. Next: F-optimize.

## F-optimize — gate PASS, 0 open P1 (2026-12-09)

- optimize over 100 pages on aem.live: 0 P1, 102 P2 — duplicate titles shared by a category's colour variants and missing meta descriptions, both as on the source (source parity, not gated, not auto-fixed); scorecard overall 60 (seo 100, cross-page 80, ai-search 0). Next: G-aem autofix (dry run first), H report, I dashboard.

## G-aem — nothing to auto-fix (2026-12-09)

- autofix-aem dry run: 102 candidates, all manual (JSON-LD via head/metadata, disambiguating titles shared by colour variants). Not applied: each changes metadata the source does not carry, and replica permits only register entries — left as findings for the owner. Next: H report, I dashboard.

## H-report, I-dashboard, handoff end (2026-12-09)

- `stardust/rollout/report.md` (summary + 7 owner actions), `stardust/learnings.md` (7 entries), site index and dashboard refreshed. The local done-check named advisory units_not_declared rows on the listing pages; the runner's done-check answered complete with no gaps, so the replica handoff end line was written.
