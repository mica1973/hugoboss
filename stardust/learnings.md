# Learnings — hugoboss.com replica run (2026-12-09)

- **Rotating chrome counts as clipping.** The source's top banner rotates its ribbons per load; the clip probe counts the cut second line only when that ribbon is active (origin 0 or 3, served 3 or 4 mid-rotation). Declare the allowance per page with the origin counts as evidence; do not fix it.
- **Statically captured catalogue grids drift within hours.** On a live commerce listing the source reorders and replaces tiles between capture and gate; at 360 (2 columns) the same drift reads 12–15 % pixel where 1440 passed. Declare the grid variable in presence.json and waive pixel with a crop as evidence, per page.
- **A transient font miss on a reused capture is not a defect.** `fontsFailed` on a `--skip-existing` capture: check the font URL serves 200, then `--recapture-eds --only <slug>`.
- **The wide report is expensive at full roster.** `gate-all --wide` at 2560 ran ~2 min a page on long listings (≈3.5 h for 100); `--sample` is refused with `--wide`, so pick one page per template family by hand.
- **Fluid source grids above the container cap.** The listing grid grows to the full viewport at 2560; the sizing model's 1440 cap came from the home page's teaser container. Probe the listing template's own cap before freezing the foundation.
- **Bot-protected source media never ingest.** An og:image on the source's demandware.static host answers 403 to DA's fetch → `about:error` in the served head. Fetch through the browser tier, rehost to DA media, repoint the metadata.
- **Folder-index archetypes break verify.** A page migrated as `x/index.html` is verified at `/x/`, which 404s on EDS; add a trailing-slash redirect row (also helps real visitors).
