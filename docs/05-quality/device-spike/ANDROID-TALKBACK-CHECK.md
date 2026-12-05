# Android TalkBack test card

**Scope:** [M0B #7](https://github.com/mazer666/PhairCom/issues/7), AND-M0-02 / ACC-01. Use the existing native test app and synthetic 4×4 board only. No product-code changes.  
**Full physical TalkBack checklist: NOT RUN.** In a later one-tile spot check on a physical Android handset, the tester reported hearing the button name and position. This does not establish full focus traversal, announcement timing, single activation, or accessibility support across devices. The separate app voice and PDF checks are not TalkBack evidence.

## Before testing

- If you choose to test, use normal Android accessibility settings and your usual TalkBack gestures. With default gestures, swipe right to focus the next item and double-tap to activate it. Know how to restore your usual settings. Do not install anything, use developer options, or connect a debugger. [Android TalkBack gestures](https://support.google.com/accessibility/android/answer/6151827).
- Leave **Lokale Stimme verwenden** off. TalkBack is the speech source during this test. Test the app's local speech separately.
- Use only the synthetic board. Record the build, device model, and Android/TalkBack versions if known, but not usernames, identifiers, screenshots, recordings, or real board data.

## Quick check (about one minute)

1. Open **Meine Tafel**. Move through **Nein**, **Stopp**, **Hilfe**, and **Pause** without activating them. Each should have a recognizable label and button role, focus should move predictably, and browsing must not select or speak an utterance as an app action.
2. On **Hilfe**, double-tap once to activate it. The status should change to **Hilfe**; separately record whether TalkBack announces that change in addition to the focus label. A label read on focus is not a status announcement.
3. If time permits, open **A4 drucken** and cancel; check that app focus returns to a usable position and the board can still express **Hilfe**. This optional step is not evidence that the full print path is accessible.

## Full physical check

| Area | Expected result |
| --- | --- |
| All 16 tiles | Accessible names and role, logical reachability, no accidental expression during browsing, one activation produces one expression. Record headings and button semantics rather than relying on exact platform announcement wording. |
| Status feedback | The selected tile updates the visual status and the supported TalkBack profile announces the change. Record missing announcements as a gap; visual feedback alone is not a pass. |
| Theme switching | Test Hell, Dunkel, Leinen & Petrol, Graphit & Kobalt, and Kontrast+. Returning from the Design control leaves meaningful focus and stable tile positions. No unrelated expression is triggered. |
| Print-dialog return | Open A4 drucken and cancel with normal navigation. Record focus before opening and after returning. No trap, hidden board, or blocked core interaction. Record Android dialog limitations separately. |
| External keyboard | With the screen reader still on, check the board and controls with the keyboard. Distinguish keyboard focus from TalkBack accessibility focus; activate Hilfe once and verify a usable return after print-dialog cancellation. |
| Larger system text | Check the heading, tile labels, controls, and status at increased text size. Scroll if needed; no meaningful text is clipped or unreachable. |

Use **PASS** for observed success, **FAIL** for an observed mismatch, **BLOCKED** if a prerequisite prevents the check, and **NOT RUN** when not attempted. The quick check is a smoke test only. Log failed steps, expected vs. observed behavior, versions if known, and whether core communication was blocked. A headless browser or Android UI-tree result does not verify audible announcements, physical TalkBack focus, or system-dialog return.

## Short prompt in German

> Wenn du magst: TalkBack einschalten, „Lokale Stimme verwenden“ auslassen und zu „Hilfe“ wischen. Sagt TalkBack den Namen an, ohne die Kachel auszulösen? Tippe dann doppelt und sag mir, ob die Auswahl einmal ausgelöst und auch angesagt wird.
