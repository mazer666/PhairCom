# Combined visual board and routine editor (M0B)

This local feasibility experiment stages the existing 4 × 4 board markup and unchanged board activation handlers into a separate copy of the actual routine editor. It does not duplicate the draft or saved-copy state. It has no frames, no third-party dependencies and no speech. The original source and public demo are not changed.

```sh
node stage.cjs /absolute/path/to/routine-browser/index.html \
  /absolute/path/to/experiments/m0-device-spike /tmp/private-combined.html
node smoke.cjs /tmp/private-combined.html
```

Use Node and Playwright with Chromium or `PHAIRCOM_BROWSER_ENGINE=webkit`, optionally `BROWSER_EXECUTABLE`. The stage requires a new output file. Do not deploy the local composition.

Chromium 158 and WPE 26.5 both passed at 320 CSS px and 200% root text, in separate Help and Stop cases. One Tab from a selected field in the 16th step reached the board jump. Each native held Enter produced one visual utterance update, with unchanged 4 × 4 positions. Returning from the board preserved the exact draft selection. WPE initially focused the field without making it fully visible; explicit conditional scrolling corrected this.

The local inline confirmation still uses the real editor's revision-aware delete function. It starts on Cancel, keeps communication active, and closes on template change. Cancel leaves the saved copy intact; explicit confirmation removes only the selected copy and leaves the unsaved draft intact. Reloading preserved only saved routine data, not the last utterance. No external traffic or speech.

Actual mobile IME, screen readers, touch ergonomics, simultaneous-write safety, non-German board wording, and product acceptance remain unverified. A per-field jump is a feasibility decision, not a final tab-order recommendation.
