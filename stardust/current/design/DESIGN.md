---
name: "HUGO BOSS"
colors:
  background: "#ffffff"
  text-primary: "#000000"
  primary: "#000000"
  surface: "#1c1c1c"
  text-secondary: "#4a4a4a"
  border: "#eeeeee"
  surface-muted: "#f9f9f9e6"
  accent-1: "#595959"
typography:
  h1:
    fontFamily: "\"AvertaPE\", Arial, sans-serif"
    fontSize: "32px"
    fontWeight: 900
  h2:
    fontFamily: "\"AvertaPE\", Arial, sans-serif"
    fontSize: "20px"
    fontWeight: 900
  h3:
    fontFamily: "\"AvertaPE\", Arial, sans-serif"
    fontSize: "32px"
    fontWeight: 900
  body:
    fontFamily: "\"AvertaPE\", Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 100
rounded:
  primary: "0px"
  secondary: "2px"
components:
  button-primary:
    backgroundColor: "{colors.text-primary}"
    textColor: "{colors.background}"
    rounded: "{rounded.primary}"
  card:
    backgroundColor: "#f6f6f6"
    rounded: "{rounded.primary}"
    padding: "0px"
  input:
    rounded: "{rounded.primary}"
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
