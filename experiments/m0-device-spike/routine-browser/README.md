# PhairCom · Browser routine-print experiment

An isolated M0B experiment for #7 and #12, not the product implementation. Open `index.html` directly in a modern browser. Select one of the six de-AT starter templates, then choose **Vorlage kopieren**, edit the title, add or remove steps, or move a step using the named buttons, then choose **A4 drucken / PDF** or **DOCX herunterladen**. The DOCX contains editable text and native list numbering. Disable browser-added headers and footers in its print dialog if they are enabled. The six examples break each routine into short individual actions. For the 15-step toilet original, the transition to the sink is explicit in every locale; opening the door is conditional. Existing local copies keep their own wording. A copy can have one to sixteen steps; this does not rewrite existing saved copies. Undo reverses the latest structural change (not text entry). Select **Kopie lokal speichern** to keep one copy per template in the current browser profile. Valid saved copies appear above the built-in templates under **Gespeicherte Routinen** and open with one tap or Enter. Selecting a built-in template still works, and an open unsaved edit stays intact when returning to that template. Switching templates keeps unsaved edits within the open page. A notice remains visible while any open draft is unsaved, even on a different template. Browsers that support it ask before a reload or exit; choosing to leave discards the drafts. Mobile browsers may close without warning, so save explicitly before leaving. Originals never change. Remove the saved copy from the original panel if needed. If another tab has already changed it, a stale save or removal is refused; the open edit can still be exported. Export any unsaved drafts you need before reloading. The check is not a transaction: do not edit the same saved copy simultaneously in two tabs ([Web Storage standard](https://html.spec.whatwg.org/multipage/webstorage.html#the-localstorage-getter)). Clearing browser data also removes it. File-URL storage behavior is browser-dependent; this is not backup or synchronization. It works without a web server, account, network, or external image assets. It is not connected to the communication board.

Smoke test: provide Node.js, Playwright/Chromium, Python 3, and Poppler's `pdfinfo`/`pdftotext`. Run `node smoke.cjs`; if necessary, provide `NODE_PATH` and `CHROMIUM_EXECUTABLE`. Set `PHAIRCOM_PRINT_PDF` to retain the synthetic PDF and `PHAIRCOM_EXPORT_DOCX` to retain the editable document. The smoke checks keyboard reordering and focus at both ends of a routine, and Chromium's pagination and PDF content. It also checks an offline DOCX download, list numbering, Unicode and XML escaping, A4, and the absence of external document relationships. It intercepts the call to `window.print` and does not automate the actual print dialog or physical printer.

Run `node storage-smoke.cjs` to check a Chromium profile restart with no network, unsaved changes, confirmed deletion, invalid records, and unavailable storage.

Run `node steps-smoke.cjs` to check keyboard insertion, step removal and reordering, undo, variable-length save and export, and the step limits.

Run `node templates-smoke.cjs` to check all six originals, separate drafts, selected-template PDF and DOCX exports, and no network at a 320 px viewport.

Run `node large-text-smoke.cjs` to check the editor with doubled CSS text sizes at 320 CSS px, across all five interface languages. It verifies control bounds and keyboard add/undo without changing the printed steps. It also checks focus when moving to the first or last position or deleting the last removable step, and checks the live-region DOM without claiming what a screen reader announces. The test can also take a staged demo path (local file only). Set `PHAIRCOM_BROWSER_ENGINE=webkit` and optionally `WEBKIT_EXECUTABLE` for Playwright WPE WebKit, or `CHROMIUM_EXECUTABLE` for Chromium. This is not a native zoom, physical phone, or screen-reader result.

Run `node match-exports-smoke.cjs` to verify that a sixteen-step saved copy renders without horizontal overflow at 320 CSS px, and that the preview order, multi-page A4 PDF, and editable DOCX agree. The long fixture includes Unicode and forced wrapping. The browser test checks every page is A4 and every full numbered step stays together on just one page. Set `PHAIRCOM_LIBREOFFICE_EXECUTABLE` to an installed `soffice` to render the exported DOCX in a separate temporary profile and check it independently; don't expect the same page count. In one Linux run Chromium used four pages and LibreOfficeDev 26.8 alpha used three; all 16 steps stayed intact and ordered in both. Microsoft Word and physical print are not checked.

Run `node tagged-print-smoke.cjs` with Chromium and Poppler's `pdfinfo -struct-text` to check the A4 structure emitted by the tagged Chromium test path: one heading and a native numbered list in the intended reading order, no editor or navigation text, and a rejected untagged control. Chromium tagging here does not establish PDF/UA, screen-reader support, document language correctness, or tagging from a native print dialog or another browser. This test also accepts a locally staged HTML path.

Run `node draft-guard-smoke.cjs` to exercise real Chromium reload prompts, cancel versus leave, hidden drafts, reversion, explicit saving, and denied storage. Forced browser termination and physical mobile browsers are not checked.

Run `node tab-conflict-smoke.cjs` to check two offline Chromium tabs share storage without stale saves or stale deletion, even if a revision changes during the confirmation prompt. It also checks that a blocked draft can still be exported.

Run `node saved-routines-smoke.cjs` to check the one-tap list at 320 CSS px, keyboard focus, safe labels for local titles, unreadable records, and preservation of open drafts across template and browser-tab changes. It does not replace physical mobile testing.

Austrian German is the default template language. **Sprache der Vorlage** changes only the built-in content; all six originals also have offline English, French, Italian and Spanish translations. Existing unsaved or saved copies are never translated or overwritten by this choice. A new copy starts with the selected original's text. Unsupported or incomplete bundled content falls back to the German original, as a whole, with a visible notice for a missing translation. The separate **Sprache der Bedienoberfläche** control switches the interface between Austrian German, English, French, Italian and Spanish without changing the selected template language. Both choices reset to German on reload. Saved copies use the existing v1 schema; they retain their text, not a document-language identifier. The editable DOCX therefore omits explicit proofing-language tags instead of assuming Austrian German. The office application may choose a default. Explicit document-language metadata requires a later design. Installable language packs and per-document language metadata are not part of this experiment.

Run `node locale-smoke.cjs` to check six translated originals, unchanged saved copies and drafts, fallback, and ordered English A4 PDF and editable DOCX output at 320 CSS px. It requires the same Python and Poppler tools as the other export tests.

Run `node interface-locale-smoke.cjs /absolute/path/to/staged-public-demo.html` from the experiment directory. It checks localized controls, action messages and demo notices, structural undo, focus, and unchanged draft and stored text.

**Appearance** offers Linen & Petrol (default), Light, Dark, Graphite & Cobalt, and Contrast+. It changes only the screen palette for the current page; theme selection resets on reload and is not stored with the routine or coupled to either language. The on-screen paper preview, A4 PDF, and editable DOCX stay plain for print. The native selection exposes its selected state by option and label, not color alone. Run `node theme-smoke.cjs` to check layout, sampled contrast, focus, untouched drafts and saved copies, and identical print/export content at 320 CSS px with doubled root text. The Chromium path checks real A4 PDF; WPE verifies print styling and DOCX. This is not a manual accessibility audit.

Blank title and step placeholders in preview, PDF and DOCX follow the interface language. Empty fields stay empty in the editor and saved copy; no user text is translated. Run `node blank-export-smoke.cjs` to verify all five languages and local save/reopen, with the same Chromium, Python and Poppler tools. It also accepts a staged HTML path.

Run `node extra-locale-smoke.cjs /absolute/path/to/staged-public-demo.html fr` to verify French controls, all six originals, and A4 PDF/DOCX content. Use `it` for Italian and `es` for Spanish. Independent participant verification remains open.

This experiment has six immutable examples, one explicitly saved copy per template, no symbols, and monochrome print. No screen-reader, physical mobile browser, physical printer, backup, or long multi-template acceptance is claimed.

## Browser-engine check against the staged demo

From the repository root, stage the demo copy without publishing it, then use
the same workflow on each installed Playwright browser:

```sh
python3 deploy/cloudflare-preview/stage.py --public-demo
node experiments/m0-device-spike/routine-browser/browser-engine-smoke.cjs webkit deploy/cloudflare-preview/dist/index.html
```

Replace `webkit` with `firefox` or `chromium` for the other engines.
Install the corresponding Playwright browser and host dependencies first.
Set `PHAIRCOM_BROWSER_EXECUTABLE` only if a compatible Playwright executable
must be selected explicitly. The test serves just the selected HTML on
loopback and refuses outside requests from the page. It checks keyboard
reordering, local save/reopen, the print button's handoff, and the downloaded
editable DOCX. Playwright WebKit is engine coverage, not a physical Safari
or iPhone result. The print handoff is not a PDF, system print-dialog,
or physical print test.

Add `--touch` after the staged HTML path to run at 320 CSS px with
[Playwright mobile emulation](https://playwright.dev/docs/emulation#ismobile)
in Chromium or WebKit. It verifies six actual emulated tap events on the
copy, add, reorder, save, print, and DOCX buttons, each at least 44 × 44 CSS
px. The test reopens the saved copy, checks screen and A4 print markup,
and checks the downloaded editable DOCX against the full step order. The
native template picker, mobile keyboard, mobile file picker, and system
print panel are not emulated. Firefox continues to use the keyboard profile.

The separate **PhairCom M0B Firefox routine check** in GitHub Actions can run
the Firefox case manually on a standard Ubuntu runner. It does not publish
files or deploy the demo.
