# Short viewport keyboard check

An isolated layout feasibility check for [#7](https://github.com/mazer666/PhairCom/issues/7). This is not a change to the editor, communication board, or the public demo.

Copy the adjacent long-form mock to a temporary file, adding this directory's `compact.css` immediately before its closing `</style>`. Do not modify the mock script or CSP. Run `node short-smoke.cjs /absolute/path/to/temporary.html 320`, then repeat with `240`. The harness uses Playwright; set `PHAIRCOM_BROWSER_ENGINE=webkit` for WebKit and optionally set `BROWSER_EXECUTABLE` for the relevant installed browser. The existing mock without that CSS is the negative control at height 240.

On Chromium 158 and WPE WebKit 26.5, the harness resized the layout viewport from 320 × 680 CSS px to 320 × 320 or 320 × 240 with a selected draft and 200% root text. At height 240 the unmodified mock clipped its status in both engines. The compact layout passed at both heights and all four sampled draft positions: Help, Stop and Return were fully visible and at least 44 × 44 CSS px when enabled; Help and Stop stayed in their slots; status was visible; Return restored the selection and made at least 44 CSS px of the original field visible. No HTTP, navigation or storage mutation.

The resize changes the layout viewport; it is **not** a software keyboard test. Independent visual viewport movement, IME composition, TalkBack, speech, modal interruption, actual editor integration, and physical devices were not tested.
