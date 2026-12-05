# Routine editor quick communication lab

An isolated M0B experiment for #7, #11 and #12. When editing a synthetic routine, use the sticky Help or Stop button to show text without navigating or saving. The action leaves keyboard focus on the control; choose Return to draft to restore the previous text selection. There are no global keyboard shortcuts, hidden navigation, speech, storage, apps, or picture assets.

Open index.html locally. With Playwright on Node's module path, run node smoke.cjs. Use PHAIRCOM_BROWSER_ENGINE=webkit for WPE WebKit and an optional absolute BROWSER_EXECUTABLE for either browser. Chromium 158 and WPE 26.5 both passed keyboard and emulated touch at a 320 CSS px viewport with doubled root text. The check verifies exact draft and caret/selection, visible status when scrolled, stable Help/Stop positions, 44 px controls, and no navigation, network request or storage write. This is a one-field mock, not the actual editor or communication board. Long real forms, modal dialogs, a physical device or its on-screen keyboard, assistive technology output, and offline speech were not tested.

If modifying the inline script, recalculate its CSP SHA-256 over the exact UTF-8 bytes between the script tags.
