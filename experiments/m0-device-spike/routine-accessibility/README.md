# Routine editor keyboard and ARIA smoke

This isolated check covers the German routine editor. It uses real browser key events to copy the default template, edit step 1 and save. Playwright's browser-rendered ARIA snapshot checks the heading, distinct interface/template language names, step input, disabled boundary action and visible save result in the status role. A test-only removal of the step label association must fail the name assertion. The browser context is disposable and HTTP(S) is blocked.

From the repository root, with Playwright available on Node's module path:

```sh
node experiments/m0-device-spike/routine-accessibility/routine-ax.cjs \
  experiments/m0-device-spike/routine-browser/index.html
PHAIRCOM_BROWSER_ENGINE=webkit node experiments/m0-device-spike/routine-accessibility/routine-ax.cjs \
  experiments/m0-device-spike/routine-browser/index.html
```

Use an absolute `BROWSER_EXECUTABLE` path to override a Playwright engine binary. Tested at 320 CSS px in Chromium 158 and WPE WebKit 26.5 against the reviewed demo HTML, and repeated against the corresponding source. This does not measure screen-reader speech, VoiceOver, TalkBack, all language names, or complete accessibility.

## Removing a saved copy

Run `delete-focus.cjs` with the same argument and environment variables. Setup creates two synthetic copies. Real keyboard events then check safe initial focus on Cancel, Escape preserving both copies and restoring opener focus, and explicit confirmation keeping the other copy, restoring focus to the visible copy control, and preserving the open draft. Reload verifies the second copy survives. Chromium 158 and WPE WebKit 26.5 passed against source and reviewed HTML.
