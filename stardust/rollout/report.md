# Rollout report — www.hugoboss.com → aem-eds (main--72329309--aemcoder.aem.live)

```
rollout — https://www.hugoboss.com/ → aem-eds
Pages       100 total · 100 verified · 0 deployed-only · 0 pending · 0 content-pending · 0 stale
Templates   2 (us-home 1/1 · listing de-herren-anzuege-grau 99/99)
Blocks      9 module blocks + header, footer (all converted) · 0 pending
Quality     health 60/100 · open P1 0 / P2 102 / P3 0 (P2: source parity — shared titles across colour variants, missing meta descriptions)
Pixel table prototypes 2/2 PASS at 1440 and 360 · deployed 1440 100/100 delivered (52 PASS + 48 documented overrides, pixel-only 98/100) · 360 100/100 delivered (45 PASS + 55 documented overrides, pixel-only 92/100) — gates/{prototypes,all}-{1440,360}/summary.md
Wide 2560   report only: 16 sampled pages over threshold — the source listing grid is fluid to full width, the delivered one stays in the 1440 container (queued in foundation-requests.md)
Design      drift advisory only (no gate)
To deliver  none
Content     0 pages awaiting content track
```

Overrides are listed per page in `stardust/replica/gates/all-<w>/overrides.json`, each with its measured
number: session-variable rail titles and live "Du hast N von M" counts, and live catalogue-order drift in
the statically captured product grids.

## Dynamic parity

`stardust/qa/dynamics-report.md`: 42/42 checks PASS on aem.live — home video playing, listing grid and
filter, header menu, no page errors, martech gate (every contract part off). 69 features ship their
interim tier awaiting an owner decision (named in `stardust/dynamics/parity.json`).

## Owner actions

- Turn on analytics, tags and consent: every part of `stardust/martech-contract.json` ships disabled; see `stardust/martech-handoff.md`.
- Commerce and account backend: product tiles, prices, cart, wishlist and the "Mehr Produkte" paging are a captured snapshot linking to the source shop until a catalogue feed is connected.
- Search stays the source product search (header search submits to www.hugoboss.com).
- Third-party features awaiting a decision: experimentation (Dynamic Yield), LivePerson chat, Fit Analytics, Bambuser live shopping, Bounce Exchange forms, and the unknown third-party hosts listed in `stardust/dynamic-features.md`.
- Wide screens (above 1440 px): decide whether the listing grid should grow to full width as on the source (queued change; re-gate after it).
- Locale scope: only `/us/home` and the German listing pages are migrated; other locales stay on the source.
- Optional SEO: page-specific titles and meta descriptions, and JSON-LD (the source has none either).
