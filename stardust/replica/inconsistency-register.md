# Inconsistency register — HUGO BOSS replica

No applied entries — pure replica. Everything not listed here is frozen; any design
delta found by the gate is a defect, not an improvement. The entries below are
`deferred`: they change nothing in this run and ride along as a handover list.

## R-01 — Proprietary typeface self-hosted as captured

- **Evidence:** stardust/current/assets/fonts/AvertaPE-{Light,Regular,Bold,Extrabold}.woff2 (fetched from the source's /on/demandware.static/…/fonts/averta/); _brand-extraction.json § type.files licensingFlag "private"
- **Finding:** AvertaPE is a commercial face; the replica ships the captured files unchanged so the rendering matches.
- **Minimal change:** none in this run — the owner confirms the web-font licence covers the new host before go-live.
- **Status:** deferred
- **Where:** all page types (all text)

## R-02 — Content container widths differ between templates

- **Evidence:** stardust/replica/sizing.json (cap-probe at 1440 → 2560): home content capped at 1440 px on one module and 1025 px on another; listing modules full-bleed (only a 420 px notification and a 326 px skip link capped).
- **Finding:** the two templates use different container models; this is the source's behaviour, measured.
- **Minimal change:** none — each template keeps its own measured container model.
- **Status:** deferred
- **Where:** landing (us-home) vs listing pages
