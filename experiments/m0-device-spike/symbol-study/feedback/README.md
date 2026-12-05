# Separate symbol feedback lab

This independent #21 experiment is neither part of the application navigation nor the deployed demo. Open `index.html` locally. Pick a synthetic reference, copy the public fields, or show the exact intended GitHub form URL as text. It never navigates, sends or submits anything. The communication board and its deployment are unchanged.

Run `node smoke.cjs` with Playwright available on the module path. It checks the real local page at 320 CSS pixels, keyboard, preview/cancel, both sample references, copy and denied clipboard, injected non-catalog input rejection, and no outbound navigation or requests. Set `PHAIRCOM_BROWSER_ENGINE=webkit` and optionally `WEBKIT_EXECUTABLE` for WPE WebKit or `CHROMIUM_EXECUTABLE` for Chromium. These tests are not app integration, a physical device or a screen-reader review. An approved public catalog and the separate app Feedback entry remain open.
