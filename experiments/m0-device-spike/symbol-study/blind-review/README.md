# Blind review of four draft symbols

This isolated assessment page belongs to issue #9. It is not part of the application, not an accessibility audit, and does not ship art. Open index.html in a desktop browser and choose the visual format before adding a local square PNG. The browser does not upload the image or save answers. Reopening or resetting the page clears the session.

## Facilitator only

Prepare an unpublished four-image square sheet: Help (top left), Stop (top right), toilet as a place (bottom left), and using the toilet as an action (bottom right). Do not show participants this key or the contact sheet in advance. Use fresh participants for each format where possible. Invite voluntary, open-ended descriptions or “Unsure” before revealing any expected meanings. Do not collect names, diagnoses, or usage information. Record only non-identifying aggregates of recognizable meanings and specific confusions. Distinguish understanding a helping scene from reading it as a request for help. Treat consistent confusion as a reason to redraw, not to improve labels. Separately test a physical grayscale print. Recognition results and production-asset approval are not implied by the smoke test.

## Smoke test

With Playwright and its Chromium browser available, run `node smoke.cjs /absolute/path/to/index.html /absolute/path/to/square-test-sheet.png`. Optionally specify another Chromium executable using `CHROMIUM_EXECUTABLE`. The smoke test exercises local imports, 320 CSS-pixel layout, 72 CSS-pixel symbols, concealed meanings, color and grayscale, free responses, reveal and reset while offline.
