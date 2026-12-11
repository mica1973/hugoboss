# Martech hand-off

Everything below is scaffolded **off**. To ship it, set `enabled: true` on `consent.cmp` and on each route in `stardust/martech-contract.json`, then re-run `deploy/scripts/martech-scaffold.mjs` and `dynamics/scripts/dynamics-check.mjs` to confirm the enabled tags load. Enabled tags load on `www.hugoboss.com` only; preview with `?martech=on` (add `&consent=accept` to grant every category).

## Consent

- **CMP:** none detected
- **Model `owner-decision`:** no evidence of consent gating inside the tag manager. Keep the source behaviour (route `category` null), or set a route `category` to a consent group id to load that tag manager only once the group is granted.
- **Categories:** no CMP configuration read — run `spec-martech.mjs` first, or decide categories with the owner.

## Routes

No tag-manager loader seen on the probed pages.

Also seen, not routed (loaded by the tag manager or inline on the source — confirm each still fires): consent: Usercentrics · experimentation: A/B / personalisation.

## Rewrite before go-live

Nothing found (or no tag-manager library read).

## Data layer

The source pages expose `dataLayer`; keep the same global names.
Ask the owner for the tagging plan (solution design reference): each event, its payload and the interaction that pushes it. With it, add each push in the block that owns the interaction.

## Curated after the probe (replica run)

The server HTML the probe reads does not carry the tag stack (it is injected client-side), so the
contract was completed from the rendered DOM captured at extract — all parts still **disabled**:

- **CMP: Usercentrics** — `loader.js` with `data-settings-id` `Z3lXdRoyNyZyXq` (US) / `6FLrzWh-M` (DE),
  `data-block-data-layer-push="1"`. Consent categories live in the Usercentrics admin, not on the site.
- **Routes:** GTM `GTM-KCB2KPC`, GTM `GTM-KCB5DLP`, Tealium collect (on the source it is injected by a
  tag manager — leave it off if GTM injects it after go-live).
- **Not routed:** Dynamic Yield (personalisation) and Salesforce Einstein (recommendations) — owner decisions.
- The owner turns each part on (`enabled: true`) and re-runs the scaffold.
