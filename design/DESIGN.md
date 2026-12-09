---
name: "HUGO BOSS"
colors:
  hb-black: "#000000"
  hb-white: "#ffffff"
  hb-page-bg: "#f9f9f9"
  hb-grey-text: "#4a4a4a"
  hb-grey-copy: "#666666"
  hb-grey-line: "#b2b2b2"
  hb-grey-border: "#d7d7d7"
  hb-grey-link: "#595959"
  hb-drawer-bg: "#ededed"
  hb-footer-bg: "#f6f6f6"
  hb-footer-legal-bg: "#f0f0f0"
  hb-footer-dark: "#1c1c1c"
  hb-flyout-bg: "#f9f9f9"
  hb-flyout-side-bg: "#f2f2f2"
  hb-boss-orange: "#f26a1b"
components:
  button-primary:
    backgroundColor: "{colors.hb-black}"
    textColor: "{colors.hb-white}"
    rounded: "0px"
  card:
    backgroundColor: "{colors.hb-footer-bg}"
    rounded: "0px"
    padding: "0px"
  input:
    rounded: "0px"
---

# HUGO BOSS

<!-- stardust:provenance
  writtenBy: stardust:extract
  writtenAt: 2026-12-09T01:35:07Z
  readArtifacts:
    - stardust/current/_brand-extraction.json
    - stardust/current/_computed-styles.json
    - stardust/current/pages/
  synthesizedInputs: []
  stardustVersion: 0.55.0
-->

## Overview

The captured HUGO BOSS online shop (US home page plus the German men's listing pages) is a
monochrome luxury-fashion storefront: photography carries all colour, the chrome is black, white
and light grey, and type is a single family (AvertaPE) used from hairline 100 to black 900.
Headings are uppercase and black-weight; body and product copy are small (11–15 px) and light.
Corners are square almost everywhere. The page is image-led: a full-bleed hero on the home page,
a four-up grid of portrait product photos on every listing.

## Colors

- **Background** #ffffff — page canvas.
- **Text primary / primary** #000000 — all copy, links, black buttons and the promo bar.
- **Surface** #1c1c1c — the dark footer band and dark promo tiles.
- **Text secondary** #4a4a4a — breadcrumb and secondary links (hover to #000000).
- **Border** #eeeeee — hairlines, filter chips, dividers.
- **Surface muted** rgba(249,249,249,.9) — product image wells.
- **Accent** #595959 — navigation sub-links.

## Typography

AvertaPE (proprietary, self-hosted from the source: Light, Regular, Bold, Extrabold files).
H1 32 px / 900 uppercase on listings; H2 20 px / 900; home section titles 24 px; body 15 px,
product names and prices 12–14 px at weights 100–400. The scale is ad hoc (54 → 32 → 24 → 20 → 16).

## Layout

Full-width header (logo left, centred category navigation, icons right) under a black promo bar.
Listings: breadcrumb, title + product count, filter chips, a four-column product grid at 1440
(two columns at 360) with promo tiles inset, a black "load more" button, a recommendations
carousel, a "discover more" link list, a loyalty banner and a mega footer.

## Elevation & Depth

Flat. No meaningful shadows; depth comes from photography and the black/white contrast.

## Shapes

Square corners (0 px) on buttons, tiles and inputs; 2 px on filter chips; colour swatches are
round (50 %).

## Components

- Site header with mega-menu flyouts (Men, Women, Kids, Gifts, Discover) — every page.
- Site footer (loyalty, app, contact, services, company columns; dark social strip) — every page.
- Product tile: image well, wishlist icon, name, price, colour swatches.
- Category teaser slider (image + label links) at the top of listings.
- "Beliebteste Styles" chips, "Entdecke Mehr" link list, category SEO copy.
- Home: hero, TOP CATEGORIES carousel, two-up campaign tiles, HIGHLIGHTS carousel, brand text.

## Do's and Don'ts

- Do keep everything monochrome; colour belongs to the product photography only.
- Do keep headings uppercase in the 900 weight and body copy small and light.
- Don't round corners or add shadows; don't introduce accent colours.
