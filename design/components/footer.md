---
id: footer
version: 0.1.0
lifecycle: interim
---

# Footer

## 1. Requirements

## 2. Rules and reasons

HUGO BOSS chrome: XP teaser band, info columns (accordions below 1280px), social and
app links, country, legal links, copyright. Template-slotted from the authored footer document.

Content: the page's `footer` metadata (default /<us|de>/footer from the first path segment).
The document's sections carry a section style naming their role:
  teaser    — large image, small image, copy paragraphs, CTA link
  column    — repeatable: head paragraph, then either image + copy (a teaser column, linked to
              its "more" link) or a list (links; a text item; a payment item "Visa, PayPal, …"),
              then the "more" link
  social    — head paragraph, list of social links, list of app-store links
  country   — label paragraph, country link
  legal     — list of links
  copyright — the copyright line
Inline form (no fetch, e.g. a harness): block rows of two cells, role word | content.

@ew-exempt <p> role word (cell 1, inline form only) — metadata naming the section role
Contract: design/components/footer.json
