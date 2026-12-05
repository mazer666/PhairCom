# M0B · Offline vocabulary-pack preview lab

This disposable browser experiment for [#18](https://github.com/mazer666/PhairCom/issues/18) previews small, synthetic vocabulary packs. It does not install packs, change a catalog, save browser data, or call a server. It is not part of the public demo or production application. The local lab shape is not a documented exchange format.

## Run locally

Open `index.html` in a browser and choose `fixtures/valid.json`. The app shows only a preview. The selected file is neither copied nor modified.

- Choose `matching-and-new.json`: the matching label stays unchanged; only the additional label is shown.
- Choose `changed-existing.json`: the same-locale conflict rejects the entire preview, including its nonconflicting entry.
- Choose `immutable-match.json`: all labels already match and the lab shows no additions.
- Choose `different-locale.json`: the same concept ID in a different locale is allowed.
- Choose `malformed.json`, or cancel: the earlier preview is cleared.

## Evidence

With Node.js and Playwright installed in a separate test environment, run:

```sh
node validation-smoke.cjs
node race-smoke.cjs
node conflict-ui-smoke.cjs
```

Set `PHAIRCOM_BROWSER_ENGINE=webkit` for WebKit, or `BROWSER_PATH` for a specific local executable. Run all three scripts for each engine. Tests use an actual file chooser; the race test holds reads to make cancellation and replacement reproducible.

Verified in Chromium and WebKit/WPE: Unicode as plain text, validation failures including over-size and duplicate identifiers, cancel and supersede handling, same-locale conflict rejection, independent locales, no stored-state change, and no outbound HTTP requests.

Not verified: physical screen-reader use or real installation. Duplicate textual JSON object keys follow the browser parser in this lab; they are not independently detected. Format review, locale-pack installation and migration, rollback, and product acceptance remain open under #18 and #8.
