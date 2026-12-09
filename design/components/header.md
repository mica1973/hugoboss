---
id: header
version: 0.1.0
lifecycle: interim
---

# Header

## 1. Requirements

## 2. Rules and reasons

HUGO BOSS chrome: top banner, sticky header bar, mega-menu flyouts, mobile drawer,
search overlay. Template-slotted from the authored nav document.

Content: the page's `nav` metadata (default /<us|de>/nav from the first path segment). The
document's sections carry a section style naming their role:
  banner  — ribbons above the header: a paragraph per ribbon, then an optional links paragraph
  brand   — the logo link
  menu    — top items (link + list of groups); a group is a link, a list of links and an
            optional list of marketing cards (image + link; <em> link = dark label,
            <strong> link = underlined link label)
  account — drawer-only links
  tools   — icon row: a text item (search) and the account, wishlist and cart links
  search  — overlay: label paragraph, form-action link (its text = submit label), headline,
            promo link (<strong> title + subline), suggestion list
Inline form (no fetch, e.g. a harness): block rows of two cells, role word | content.

@ew-exempt <p> search form-action link — config, its text is the submit button's label
@ew-exempt <p> role word (cell 1, inline form only) — metadata naming the section role
Contract: design/components/header.json
