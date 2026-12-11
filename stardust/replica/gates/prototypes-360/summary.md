# Prototype gate — every crafted prototype, 360px

2026-12-09T04:17:33.142Z · **2 PASS / 0 FAIL / 0 error of 2**

Verdict: pixel criterion (aligned % ≤ 10 AND total offset ≤ the bound; alignment not used: unaligned % ≤ 10) AND |Δh| ≤ 5% of origin height AND clipped ≤ 0 (+ documented allowance)

Calibration — pixel-only verdict (criteria 1+2): **2 PASS**; full verdict (1–4): **2 PASS**. Failing by criterion: pixel 0, height 0, clip 0, content 0; content n/a (origin not probed) 0; **units not declared 1 of 2** (no repeated-unit family applies: the check did not run on them); pixel criterion met only thanks to alignment (unaligned % over the threshold): 0.
| page | template | tier | origin | browser | pixel % aligned (unaligned) [text] | offsets | Δh px | clipped | content | units | verdict | reasons |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `/de-herren-anzuege-grau-proposed.html` | - | - | stitch-live | chrome | 2.32 (3.44) | 1 step(s), 1px (bound 8) | 1 | 0 | n/a | not declared | PASS (masked 116 rows: self-varying rows of the frozen reference (noise floor 0.33%)) | (reported) units: no family declared for this page — the repeated-unit check did not run |
| `/us-home-proposed.html` | - | - | stitch-live | chrome | 4.98 | - | 0 | 0 | n/a | off 0 hidden 0 missing 0 (2 families checked) | PASS (masked 76 rows: self-varying rows of the frozen reference (noise floor 0.07%)) | - |
