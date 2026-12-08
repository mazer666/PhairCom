# Issue #28 - P0 pilot access gate: route focus and visible-name parity

Status: implemented in the working copy of the browser profile (uncommitted).
Scope: GitHub issue #28, requirements ACC-01, ACC-02, GEN-04, COM-01.
No requirement ID, board meaning, dependency, network call or telemetry was changed.

## 1. Measured behaviour before the fix

Measured on the build of commit `23a4474` with Chromium (`/usr/local/bin/chromium`),
viewport 320 x 680 CSS px. For every route the skip link was focused and activated
with the keyboard, then the link target, the location hash and the focused element
were recorded.

| Route | Skip link target | Location hash after activation | Focused element after activation |
| --- | --- | --- | --- |
| Communicate | `#workspace-communicate` | `#/communicate` (unchanged) | `BODY` (no element) |
| Prepare | `#workspace-communicate` | `#/prepare` (unchanged) | `BODY` (no element) |
| Settings | `#workspace-communicate` | `#/settings` (unchanged) | `BODY` (no element) |

Two defects were visible in that measurement:

1. The skip link carried the same target `#workspace-communicate` on all three
   routes. It always pointed at the communication main element, so the link could
   not describe or move to the main content of the active route.
2. The focus after the activation did not land on any element (`BODY` only), so
   the keyboard user was not placed in the main content of the route.

Two further defects were found while reading the code and confirmed by the
new browser checks on the unmodified code:

3. `app/src/wiring/routes.ts` used `focusFirst(PAGE_IDS[route], "button, input, select")`
   for a route change. On the Prepare route the focus landed on the first control
   inside the route (`template-library`) instead of the main content of the
   route, and the selector could match a control inside a closed `<details>`.
4. `app/src/ui/board-view.ts` set `aria-label` to `tile.speechText ?? tile.label`.
   A cell with a custom speech phrase therefore lost its visible label from the
   accessible name; the visible text was no longer part of the name.

## 2. What changed

### 2.1 Route specific focus

- `app/src/ui/route-focus.ts` (new) holds the focus rules:
  - `mainElementOf(route)` returns the `<main>` element of the route.
  - `isVisible(element)` rejects hidden elements, `aria-hidden` elements,
    elements inside a closed `<details>` and elements without a client rect.
  - `focusRouteMain(route)` sets `tabindex="-1"` on the route main and focuses it.
  - `focusOpener(element)` focuses the opener when it is visible, otherwise the
    visible `<summary>` of the enclosing closed disclosure, otherwise the route main.
    Focus therefore never lands inside a closed disclosure.
  - `updateSkipLink(route)` sets the target of the skip link to `#workspace-<route>`
    and keeps `aria-controls` in sync.
  - `wireSkipLink()` intercepts the activation of the skip link
    (`preventDefault()`) and moves the focus into the main content of the
    current route. The route and the location hash do not change.
- `app/src/ui/router.ts` exports `ROUTE_MAIN_IDS` and `routeOfHash()` resolves
  `#workspace-<route>` hashes to their route, so a fragment link can never
  silently switch the route. The canonical route addresses stay
  `#/communicate`, `#/prepare`, `#/settings`.
- `app/src/wiring/routes.ts` `showWorkspace()` shows and hides the three main
  elements over `ROUTE_MAIN_IDS`, updates the skip link and moves the focus into
  the main content of the route. The first page load uses `{ moveFocus: false }`,
  so loading the application does not take the focus away from the document.
- `app/src/wiring/start.ts` calls `wireSkipLink()` once at the start.
- `app/index.html` gives the three `<main id="workspace-*">` elements
  `tabindex="-1"`, so they can be focused programmatically.

### 2.2 Focus restore after closing

- `app/src/wiring/help.ts`: closing the help gives the focus back to the
  `open-help` button (before: the first cell of the board).
- `app/src/ui/disclosure.ts`: `closeDisclosure()` gives the focus back to the
  question mark button when the focus was inside the panel.
- `app/src/ui/obz-import-view.ts` and `app/src/ui/file-transfer-backup.ts`:
  the focus restore uses `focusOpener(...)` instead of a raw `.focus()`, so the
  focus never lands inside a closed disclosure.

### 2.3 Visible-name parity (the accessible name rule)

> The accessible name of a cell is always the visible label of the cell.
> A differing speech phrase is a separate description, never a replacement.

- `app/src/ui/cell-name.ts` (new) is the pure place for that rule:
  - `cellAccessibleName(tile)` returns `tile.label`.
  - `cellSpokenDescription(tile, locale)` returns the catalogue prefix
    `cell.spokenLabel` plus the speech phrase, but only when the speech text
    really differs from the label (trimmed comparison).
- `app/src/ui/board-view.ts` sets `aria-label` to the visible label and appends
  a `.visually-hidden` element `#speech-<tileId>` that carries the speech
  phrase. The cell points to it with `aria-describedby`; the phrase is also
  written to `data-speech-text`. The `locale` of the state is passed in so the
  prefix comes from the catalogue.
- `app/src/ui/board-workspace.ts` passes `locale: deps.state().preferences.locale`.

The reason for the choice: WCAG "Label in Name" asks that the visible text be
part of the accessible name. A longer speech phrase is therefore described, and
not used as the name.

### 2.4 Texts in the catalogue

The new person readable text lives in the catalogue in both languages:

- `app/src/ui/texts-keys.ts`: new key `cell.spokenLabel`
- `app/src/ui/texts-catalog-de.ts`: "Gesprochener Text"
- `app/src/ui/texts-catalog-en.ts`: "Spoken text"

## 3. New files

| File | Purpose |
| --- | --- |
| `app/src/ui/route-focus.ts` | route main lookup, visible check, focus of main and opener, skip link wiring |
| `app/src/ui/cell-name.ts` | accessible name and speech description of a cell (pure) |
| `app/e2e/checks-focus.mjs` | 6 new browser checks, registered in `app/e2e/run-smoke.mjs` |
| `app/tests/ui/cell-name.test.ts` | 6 unit tests for the name rule |
| `app/tests/ui/router.test.ts` | 4 unit tests for `ROUTE_MAIN_IDS` and `routeOfHash()` |
| `docs/05-quality/ISSUE-28-ACCESS-GATE-FIX.md` | this document |

## 4. Checks

All numbers were measured in the working copy of this branch, after the fix.

| Command | Base | After the fix |
| --- | --- | --- |
| `cd app && npm run typecheck` | clean | clean (no output) |
| `cd app && npm run test:unit` | 450 tests | 460 tests, 460 pass, 0 fail |
| `cd app && npm run build` | ok, 224.51 kB | ok, `dist-app/index.html` 225.92 kB |
| `cd app && npm run test:browser` | 79 checks | 85 checks, all ok, 0 fail |
| `python3 -m unittest discover -s tests` (repo root) | 64 tests | `Ran 64 tests ... OK` |

### 4.1 The 6 new browser checks

| Check | Requirement |
| --- | --- |
| the skip link keeps the route and focuses the main content (3 routes) | GEN-04 |
| a change of the route moves the focus into the new page | GEN-04 |
| a closed help gives the focus back to the button that opened it | ACC-01 |
| a closed bar never leaves the focus in a folded away disclosure | ACC-01 |
| a cell keeps its visible label in the accessible name | ACC-01 |
| the core utterances keep their order in every design (5 themes) | COM-01 |

The theme check reads the five designs from the options of `#settings-theme` and
asserts for every design that the order of the core utterances (Nein, Stopp,
Hilfe, Pause) is stable and that the `aria-label` of each core cell is equal
to its visible `.tile-label` text.

### 4.2 Proof that the checks fail without the fix

The base commit `23a4474` was cloned into a scratch directory, the new file
`app/e2e/checks-focus.mjs` was copied in and registered in the copy of
`app/e2e/run-smoke.mjs`, the copy was built and the browser checks were run
against it:

| Check | Result on the base code | Observed value |
| --- | --- | --- |
| skip link keeps the route | FAIL | hash changed to `#workspace-communicate`, expected `#/communicate` |
| route change moves the focus | FAIL | focus on `template-library`, expected `workspace-prepare` |
| closed help gives the focus back | FAIL | focus `''`, expected `open-help` |
| closed bar never leaves the focus folded | FAIL | focus on `BODY`, expected `SUMMARY` |
| cell keeps its visible label | FAIL | accessible name of the cell with a custom phrase not found (`0 !== 1`) |
| core utterances keep their order | ok | stability guard, not a defect witness |

5 of the 6 checks fail on the base code and all 6 pass after the fix.

## 5. NOT RUN - open for the pilot

The browser evidence above is not a device run. The following stay open and
were **not** executed in this environment (no macOS, no Apple Silicon, no
physical device):

1. **TalkBack** on the named reference Android device.
2. **VoiceOver** on the named reference iOS/macOS device.
3. **Desktop screen reader** on the named reference desktop profile.
4. **320 CSS px and 200% zoom on a real phone.** The automated run uses a
   Chromium viewport of 320 CSS px and a 200% root text size check, but that is
   a browser emulation, not a device run with a real screen reader.

The failures found on those devices have to be recorded separately from the
automated evidence, as required by the acceptance of #28.

## 6. Other open risks

- The `<main>` elements carry `tabindex="-1"`. They are not in the tab order,
  but they are focusable by script. This is the usual pattern for a skip link
  target and is checked by the new browser checks.
- `routeOfHash()` now also understands `#workspace-*`. The canonical route
  addresses are unchanged, but a bookmark of the old skip link target no longer
  switches the route silently.
- The order of the core utterances and the meaning of the board were not touched.
  The change is limited to names, descriptions and focus.
- The catalogue files (`app/src/ui/texts*.ts`) are shared with other agents.
  Only the new key `cell.spokenLabel` was added, in both languages.
- Shared documents owned by the team lead (`DECISION-LOG.md`,
  `REQUIREMENT-COVERAGE.md`, `EVIDENCE-RECORDS.md`, `STATUS.md`,
  `CHANGELOG.md`, `docs/README.md`, `AUDIT-2026-12-08.md`) were not edited.
