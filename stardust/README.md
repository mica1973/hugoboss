# Site guide — www.hugoboss.com → main--72329309--aemcoder.aem.live

> Generated 2026-12-09 by `stardust/scripts/rollout/site-index.mjs` from the run's records. Edits here are
> overwritten; re-run it after changing the site. Read this first, then the files it points to.

This site was produced by an automated, AI-driven stardust run — a same-design migration: the old site's design was kept and only the platform changed, 2026-12-09. No person reviewed every detail; the decisions and checks are recorded in this folder and summarised below.

- **Pages:** 100 pages in `content/` (100 verified), plus 6 other documents (/de/footer, /de/nav, /drafts/shell-de, /drafts/shell-us, /us/footer, /us/nav).
- **Blocks:** 15 in `blocks/`. **Redirects:** 102 rows in `stardust/redirects.tsv`.

These lists hold what the run recorded. They are a starting point, not a full audit: for a go-live or quality question,
check the code and `content/` too (stray files, hard-coded hosts, scripts that call into `stardust/`).

## Ask your agent

Open this repository with a coding agent; it reads this guide first. For example:

- "What is left before we can go live?"
- "Which pages use the `discover-more` block, and what do I re-check if I change it?"
- "Build a new `landing` page from `design/`, using only declared looks."
- "Where does this site deliberately differ from www.hugoboss.com, and why?"
- "Add a block for a customer quote, with its contract in `design/components/`."
- "What did `/de/au-men-all-new-arrivals-beige` contain on the old site?"
- "Where do the old URLs that changed now go?"

## Open before go-live

- Turn on analytics, tags and consent: every part of `stardust/martech-contract.json` ships disabled; see `stardust/martech-handoff.md`.
- Commerce and account backend: product tiles, prices, cart, wishlist and the "Mehr Produkte" paging are a captured snapshot linking to the source shop until a catalogue feed is connected.
- Search stays the source product search (header search submits to www.hugoboss.com).
- Third-party features awaiting a decision: experimentation (Dynamic Yield), LivePerson chat, Fit Analytics, Bambuser live shopping, Bounce Exchange forms, and the unknown third-party hosts listed in `stardust/dynamic-features.md`.
- Wide screens (above 1440 px): decide whether the listing grid should grow to full width as on the source (queued change; re-gate after it).
- Locale scope: only `/us/home` and the German listing pages are migrated; other locales stay on the source.
- Optional SEO: page-specific titles and meta descriptions, and JSON-LD (the source has none either).
- Confirm the font licences for the new host (`fonts/LICENSING.md`).
- R-01 — Proprietary typeface self-hosted as captured (deferred; `stardust/replica/inconsistency-register.md`).
- R-02 — Content container widths differ between templates (deferred; `stardust/replica/inconsistency-register.md`).

## Deliberate differences from the old site

Anything not listed here was meant to match the old site; a difference that is not listed is a defect.

- **R-01** Proprietary typeface self-hosted as captured — deferred (`stardust/replica/inconsistency-register.md`)
- **R-02** Content container widths differ between templates — deferred (`stardust/replica/inconsistency-register.md`)
- **Not rebuilt:** first-party API GET /on/demandware.store/Sites-US-Site/en_US/Cart-GetSerializedCart — none (session-bound off-origin)
- **Not rebuilt:** first-party API GET /on/demandware.store/Sites-DE-Site/de_DE/Cart-GetSerializedCart — none (session-bound off-origin)
- **Not rebuilt:** sign-in / account links — auth / commerce on the new host? undecided — owner decision: account backend. Interim: the header account icon links to the source account page; revisit at rollout.
- **Not rebuilt:** commerce signals (cart: true, prices: 0) — auth / commerce on the new host? undecided — owner decision: commerce backend (cart, wishlist, prices). Interim: product tiles and prices ship as captured content linking to the source PDPs; cart/wishlist icons link to the source.

## Blocks as delivered

Counted from the delivered `content/` documents. Each block's contract is `design/components/<name>.json`
(parts, author fields, looks). A variant marked `*` is used in content but not declared there; one marked `†` is
migration debt: a one-off look reproduced from the old site on the pages `stardust/replica/design-debt.json` lists.
Which page uses what: `stardust/site-index.json`, or
`node stardust/scripts/rollout/site-index.mjs --pages-using <block>`.

| Block | What it is | Pages | Variants used |
|---|---|---|---|
| category-teaser-slider | the listing's image category slider | 26 | — |
| discover-more | the "Entdecke Mehr" SEO link list | 99 | — |
| highlights | the "HIGHLIGHTS" stories rail | 1 | — |
| home-hero | the landing page's campaign teasers | 1 | grid*, video*, shrink* |
| plp-header | listing head | 99 | — |
| popular-styles | the recommendation rail | 99 | — |
| product-grid | the listing's product tiles with content tiles in the flow | 99 | — |
| top-categories | the "TOP CATEGORIES" stories rail | 1 | — |

In `blocks/` but used by no content document: cards, columns, hero, widget.

## Building something new

Build new pages and blocks from the design system in `design/`, not from the old site or another block's CSS.

- **Intent and rules:** `design/DESIGN.md` and `design/PRODUCT.md`.
- **Values:** the tokens in `design/tokens/`, used through `styles/tokens.css`. Never hard-code a value a token holds; after a token change, regenerate with `node stardust/scripts/stardust/design-tokens.mjs css`.
- **Blocks:** reuse a block and its declared looks before writing a new one; its contract lists the parts and the fields an author fills. Never put a `†` look on a new page.
- **A new block gets a contract:** `node stardust/scripts/stardust/design-seed.mjs blocks` drafts one for each block folder without it; complete it before the block ships.
- **Before shipping:** `node stardust/scripts/stardust/design-validate.mjs design --drift --content content` compares each contract with its block's CSS and flags debt looks on pages the register does not list; the `*` marks above add what authors put in content.

Page types (`design/context.json`):

| Page type | What it is | Built from |
|---|---|---|
| landing | — | — |
| listing | — | — |

## Where to look

| Question | Read |
|---|---|
| What is left to do, and what was verified | `stardust/rollout/report.md` |
| Why the site is built the way it is | `stardust/direction.md`, `stardust/eds-conversion-log.md` |
| What happened, day by day | `stardust/journal.md` |
| How to build a new page or block | `design/`, § Building something new above |
| How a block is authored | `design/components/<name>.md` |
| Which pages use a block, which blocks a page uses | `stardust/site-index.json`, `content/` |
| Forms, search, listings, embeds | `stardust/dynamic-features.md`, `stardust/qa/dynamics-report.md` |
| Analytics, tags and consent | `stardust/martech-handoff.md` |
| Where an old URL went | `stardust/redirects.tsv` |
| What the old page contained | `stardust/current/pages` |
| How a page was compared with the old one | `stardust/replica/gates` |

When a record under `stardust/` and the code or `content/` disagree, the code and `content/` are what was delivered;
the records describe the plan and the checks at the time.

## Words the records use

| Term | Meaning |
|---|---|
| archetype | the one page per template that was rebuilt and checked first; the other pages of the template follow it |
| template | a group of source pages sharing one layout; also the `Template` page metadata |
| sibling | a page rendered from its template's archetype (Path A′) rather than rebuilt on its own |
| Path A / A′ / B | how a page was rendered: approved archetype / sibling of an archetype / one-off render |
| canon | the shared design decisions (chrome, buttons, cards, tokens) every page reuses |
| chrome | the header and footer, authored as the `nav` and `footer` documents |
| register | the inconsistency register: the only design changes a same-design migration was allowed to make |
| residual | a measured difference from the source that was accepted, with the reason recorded |
| gate | an automated comparison of the new page with the source (pixels, text, layout) that had to pass |
| round, iter | one gate attempt; `iter3` is the third |
| Δh | page height difference between source and new page, in pixels |
| unit | a repeated element (a card, a row) whose copies were checked one by one |
| interim | works now, with a simpler mechanism than the source (for example authored rows instead of a feed) |
| scaffolded-awaiting-owner | built and switched off until the owner supplies something (an endpoint, an id, a decision) |
| decided-out | deliberately not rebuilt (for example a signed-in area that stays on the old application) |
| content-pending | code delivered, page content not yet imported |
| EW1–EW10 | editability rules: block code moves authored elements instead of rebuilding them, so the editor keeps working |
| source parity | a quality finding the old site has too; recorded, not fixed by the migration |
| contract | a block's entry in `design/components/`: its parts, the fields an author fills, its looks |
| look | a declared visual variant of a block, set by a class on the block in content |
| migration debt | a one-off look reproduced from the old site on listed pages only; new content never uses it |

## What the repo still needs from `stardust/`

- `stardust/` is listed in `.hlxignore`: nothing in it is served or loaded by a page.
- `npm run lint:tokens` runs `node stardust/scripts/stardust/design-tokens.mjs check`: keep that file, or remove the script from `package.json`.
- `npm run lint:breakpoints` runs `node stardust/scripts/replica/breakpoint-lint.mjs`: keep that file, or remove the script from `package.json`.
- Everything else is records and evidence. Keep it while questions about the migration are likely: it is what an agent reads to answer them.
- To re-run the checks, install the stardust plugin (`adobe/skills`) and run its `qa` skill against the live site. The comparison gates measure against the old site, so they only work while it is still online.
- `stardust/learnings.md` holds notes for the tool's maintainers (0 pending), not open items for this site.
