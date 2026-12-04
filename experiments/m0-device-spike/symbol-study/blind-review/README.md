# Blind review of four draft symbols

This isolated assessment page belongs to issue #9. It is not part of the application, not an accessibility audit, and does not ship art. Open index.html in a desktop browser and choose the visual format before adding a local square PNG. The browser does not upload the image or save answers. Reopening or resetting the page clears the session.

## Facilitator only

Prepare an unpublished four-image square sheet: Help (top left), Stop (top right), toilet as a place (bottom left), and using the toilet as an action (bottom right). Do not show participants this key or the contact sheet in advance. Use fresh participants for each format where possible. Invite voluntary, open-ended descriptions or “Unsure” before revealing any expected meanings. Do not collect names, diagnoses, or usage information. Record only non-identifying aggregates of recognizable meanings and specific confusions. Distinguish understanding a helping scene from reading it as a request for help. Treat consistent confusion as a reason to redraw, not to improve labels. Separately test a physical grayscale print. Recognition results and production-asset approval are not implied by the smoke test.

## Recording a round

Only after a voluntary response and reveal, manually classify each reviewed response as understood or confused. Leave skipped or unreviewed answers unscored. “Unsure” can be counted as confused by the facilitator; never infer recognition from an empty answer. Score the observed meaning, not spelling or the precise word used. Do not combine clean first exposures with repeat exposures after a reveal.

Confirm a round once to add only counts, separated by display format and original motif. Use the same image sheet for the next round and a new participant for the other format. A new series or reload clears the tally. Correct a mistaken round by restarting the series rather than treating an inaccurate count as evidence. Do not enter or copy identifying details.

## Smoke test

With Playwright and its Chromium browser available, run `node smoke.cjs /absolute/path/to/index.html /absolute/path/to/square-test-sheet.png`. Optionally specify another Chromium executable using `CHROMIUM_EXECUTABLE`. The smoke test exercises local imports, 320 CSS-pixel layout, 72 CSS-pixel symbols, concealed meanings, color and grayscale, free responses, reveal and reset while offline.

Use the same arguments with `node tally-smoke.cjs` to test manual scoring, format separation, and no persistence with a synthetic sheet.
