# Font licensing — required before going live

| File | Family / weight | Foundry | Status |
|---|---|---|---|
| avertape-light.woff2 | AvertaPE 100, 300 | Intelligent Design (Averta), licensed to HUGO BOSS | captured from www.hugoboss.com — licence for this host unconfirmed |
| avertape-regular.woff2 | AvertaPE 400 | same | unconfirmed |
| avertape-bold.woff2 | AvertaPE 700 | same | unconfirmed |
| avertape-extrabold.woff2 | AvertaPE 900 | same | unconfirmed |

The files are the source site's own webfonts (stardust/current/assets/fonts), shipped unchanged so the
replica renders like the source. The owner confirms the web-font / embedding licence covers the new host.

Remove path: delete the four `.woff2` files and the `@font-face` rules in `styles/fonts.css`; every stack
(`--hb-font` in design/tokens) falls back to the metric-matched `avertape-fallback` face in
`styles/styles.css` (Arial / Liberation Sans / Arimo).
