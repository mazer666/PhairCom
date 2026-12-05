# Inline delete confirmation feasibility

This same-document fixture tests a non-modal confirmation with two synthetic, in-memory saved rows and a separate draft. The Help and Stop controls only update a text status; nothing is spoken or persisted. It does not modify the live editor or board.

Run `node smoke.cjs` with Playwright available. Set `PHAIRCOM_BROWSER_ENGINE=webkit` for WebKit and optionally `BROWSER_EXECUTABLE` for an installed browser binary.

Chromium 158 and WPE WebKit 26.5 passed at 320 × 320 and 320 × 680 CSS px with 200% root text. The named confirmation pins one row, starts on Cancel, and disables other delete openers until it closes. Holding Enter did not auto-confirm or remove a second row. Real pointer clicks activated the 44 CSS px Help/Stop controls without dismissing or confirming removal. Cancel restored the opener without removing either row; confirming B removed only B and focused the saved list heading. Explicit return restored the draft selection and typing replaced only that selection. No HTTP, navigation, or browser storage changes were observed.

Open: long press/repeated pointer input, concurrent or externally stale row changes, real editor integration, actual software keyboard, screen reader, speech, and physical devices. Do not treat this fixture as production acceptance.
