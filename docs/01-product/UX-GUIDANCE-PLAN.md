# PhairCom · UX Guidance Plan

**Status:** Plan for the owner, not an approved specification. **Scope:** how a person finds their way through PhairCom: the necessary text on the interface, the additional text that can be opened, the tooltips, and the keyboard shortcuts.
**References:** [UI, UX and Visual Identity](UI-UX-DESIGN.md), [D-021](../00-governance/DECISION-LOG.md), [D-022](../00-governance/DECISION-LOG.md), [DOC-01, DOC-02, GEN-01, ACC-01, ACC-02, EDU-05, LAN-01, LOC-01, SYM-01](../01-product/PRODUCT-REQUIREMENTS.md), [F-01](../03-features/F-01-communication-board.md), [F-03](../03-features/F-03-materials-and-print.md), [F-08](../03-features/F-08-settings-page.md).

## 1. What is missing today

The interface of the browser profile is functional and calm, but a person has to guess in three places:

- **No second level of text.** Every label is permanent. A hint that would only be interesting to some people sits in the same weight as the label itself, or nowhere at all.
- **No tooltips.** There is not one `role="tooltip"` in the code. Nothing explains what a control does before it is used.
- **No visible way from a control to its explanation.** The help exists ([help topics](../03-features/F-01-communication-board.md), DOC-01) and is opened from the header, but a person standing in front of the editor has to leave the context to find out what "Zielzelle" means.
- **The shortcuts are invisible.** Space speaks and Escape clears the sentence bar, both can be switched off, and both are only named in a hint line in the settings (D-022). Nobody can find them without reading that line.

## 2. Five rules

1. **Only the necessary text is permanent.** A label names the control. A hint is never needed to use the control.
2. **Depth is optional and additive.** Nobody loses a function because they did not open the additional text.
3. **The way to more information is always visible.** The question mark sits next to the thing it explains, not in a menu somewhere else.
4. **Nothing is only reachable with a mouse.** Every additional text and every shortcut has a keyboard path and a touch path.
5. **One place for the shortcuts.** The keys are configurable in one panel; they are not printed on the buttons all over the interface.

## 3. The four layers of guidance

| Layer | Where it appears | How it opens | Length | Keyboard | Touch |
| --- | --- | --- | --- | --- | --- |
| **L1 · Label** | On every control | always visible | 1 to 4 words | read by the screen reader | tap |
| **L2 · Tooltip** | Icon buttons, compact controls, unfamiliar terms | pointer hover after 300 ms, or keyboard focus | max. 12 words, one sentence | appears on focus, closes with Escape | **not shown** |
| **L3 · Disclosure ("?")** | Next to every control and section that needs more than one sentence | tap or click on the question mark, one at a time | 1 to 3 sentences, plus a link to the help | the button is in the tab order, opens with Enter or Space | tap |
| **L4 · Help area** | Header (question mark) and the settings | the existing help area, which also carries the list of the keys | the full story and the current keys | every entry reachable by keyboard | tap |

**The layers do not compete.** L2 repeats nothing of L3, L3 repeats nothing of L4. If a sentence is needed in more than one layer, it belongs in the higher one.

**L2 is never the only place for information.** A tooltip that cannot be opened on a touch device may only carry information that is also available somewhere else. This is why tooltips stay short and are limited to icon buttons.

**L3 is closed by default and open only one at a time.** Opening a second question mark closes the first, so the interface never fills up with opened panels.

## 4. Where the question mark appears

| Screen | Elements with a question mark | What it explains |
| --- | --- | --- |
| Communicate | the sentence bar, "Ausgabe abbrechen", "Eine Tafel zurück", "Zurück zur Haupttafel" | what the sentence bar does, what happens when the speech is stopped, the way back |
| Communicate | the board itself | **none**: no plan and no dialog may cover the board (F01-AC-01). The tiles stay clean. |
| Prepare | the template list, the state row "Status der Routine", the button "In Gebrauch nehmen" | what a draft and an active routine are, what the state changes and what it does not |
| Prepare | the cell editor (label, speech text, target cell), the symbol search | what a cell label is for, why the speech text differs from the label, what a target cell opens |
| Prepare | the print preview, the export buttons | what is printed, what a file contains, what a backup is |
| Settings | every section | what a setting changes and what it does not change |
| Header | the voice and the design selection | the short way to the settings, which keeps the complete place (D-022) |

## 5. The tooltip, precisely

- **Role and wiring:** `role="tooltip"` on a separate element, connected with `aria-describedby`. The tooltip is not focusable and holds no control.
- **Appearance:** on a pointer with a fine pointer, after 300 ms of hovering; on keyboard focus, immediately. It closes when the pointer leaves, when the focus leaves, and with Escape.
- **Position:** below the control, right or left aligned, flipped when the space is too small. It never covers the control itself.
- **Content:** one sentence, at most 12 words, no abbreviations, no sentence that has to be read twice.
- **Never inside a tooltip:** an error, a warning, a price of any kind, a required action, a confirmation.
- **Contrast:** the tooltip uses the surface of the theme and passes the contrast of the text on it in all five designs, also in grayscale.
- **No animation:** no fade, no movement. The tooltip appears and disappears.

## 6. Pointer, keyboard and touch

| Aspect | Pointer | Keyboard | Touch |
| --- | --- | --- | --- |
| Target size | min. 44 x 44 CSS pixels, also for the small question mark inside its button | same | same, without hover |
| Additional text | hover on the tooltip, click on the question mark | focus on the tooltip, Enter or Space on the question mark | tap on the question mark |
| Board | click on a tile expresses it | Tab to the tile, Enter or Space expresses it | tap expresses it |
| Additional text in the editor | the question mark opens it next to the control | the question mark is reached with Tab | the question mark is tapped |
| Closing | click outside | Escape | tap outside |
| Scroll and zoom | free | free | no double tap, no pinch-only function, no long press |

**No information exists only on hover.** The communication board and the sentence bar must work with a finger, a keyboard and a screen reader in the same way.

## 7. The shortcuts

### 7.1 The default set

Short means: at most eight, each with a single meaning, none of them a browser key.

| Key | Action | Where | Configurable |
| --- | --- | --- | --- |
| Space | speak the sentence | communicate | yes |
| Escape | stop the speech, then clear the sentence | communicate | yes |
| Enter or Space | express the focused tile | communicate | no |
| Arrow keys | move the focus inside the board | communicate | no |
| Alt + Arrow left / right | one board back / to the home board | communicate | yes |
| Alt + C / Alt + V | to "Kommunizieren" / to "Vorbereiten" | everywhere | yes |
| F1 or ? | help and the list of the keys | everywhere | yes |
| Alt + S | settings | everywhere | yes |

**Esc stays free for the browser.** The browser keys (F5, F12, Ctrl+T, Ctrl+W, the tab switch) are not taken. The combinations with Alt are chosen because they do not collide with the browser and with the screen reader.

**Alt + C / Alt + V instead of letters alone.** A single letter would swallow the text of an input field and would compete with the screen reader. With Alt, the letter belongs to the application.

### 7.2 Where they are visible

- The list of the keys is part of the **existing help area**, reachable with the question mark in the header and with F1. It does not become a page of its own, so the help keeps one place and nothing ever covers the board (D-024).
- The page shows the **current** combination of every key, so it changes with the configuration.
- The shortcuts are **not** printed on the buttons. The interface would be full of key chips, and the chips would be wrong as soon as somebody changes a key.
- The question mark in the header is the only visible sign of the key list. One sign, always in the same place.

### 7.3 Configurable without clutter

The configuration lives in **Settings → Bedienung**, in one list:

| Action | Key | Change |
| --- | --- | --- |
| Sprechen | Space | record a new key |
| Satz leeren | Escape | record a new key |
| Eine Tafel zurück | Alt + left | record a new key |
| Zur Haupttafel | Alt + right | record a new key |
| Zu "Kommunizieren" | Alt + C | record a new key |
| Zu "Vorbereiten" | Alt + V | record a new key |
| Hilfe und Tasten | F1 | record a new key |
| Einstellungen | Alt + S | record a new key |

- **Recording:** the field for the key waits for a press and writes it down; a combination that the browser owns is refused with a sentence in plain words.
- **Conflicts:** a combination that is already taken is refused and names the other action.
- **Switch:** the whole shortcut set can be switched off, as it can today (D-022). With the set switched off, the keys do nothing and the interface stays the same.
- **Reset:** one button returns the default set.
- **Storage:** the shortcuts are part of the settings, so they are written with the state and are in the backup (LOC-01). They are never part of the board.
- **Accessibility:** the shortcut set is an aid, never the only way. Every action stays reachable with Tab and Enter.

## 8. Text rules

- The interface language is German (de-AT) and English (D-020); the content of the boards stays as it is.
- One sentence per hint. No sentence over 20 words in the interface, none over 12 words in a tooltip.
- Everyday words, no school terms, no product jargon (GEN-01).
- Every notice follows the same order: **what happened, what still works, how to continue.**
- A hint that is not needed disappears from the interface; it does not become a tooltip.
- The additional text is written once and reused: the tooltip, the disclosure and the help area use the same words for the same thing.

## 9. Visual direction

The visual language stays "Leinen & Petrol" (D-01) and the five designs stay as they are.

- **The question mark** is a small icon button in the ink of the interface, 28 pixels wide, inside a target of 44 pixels. It is the same symbol everywhere.
- **Icons** are inline SVG with `currentColor`, a stroke width of 2 and no filled decoration. No emoji as icons.
- **The tooltip** uses the strong surface of the theme, a thin border and a soft shadow; it is never brighter than the focus ring.
- **The disclosure** is a short paragraph under the control, not a floating box, so the page does not jump.
- **The focus** stays visible in every layer: the tooltip, the disclosure and the shortcut sheet all show the focus ring of the control that opened them.
- **The help area** keeps the place it has today; the key list is added to it as a section, not as a floating box that covers the board.

## 10. Implementation in waves

Each wave is a separate commit on `main`, each with its own checks.

| Wave | Content | New or changed modules | Check |
| --- | --- | --- | --- |
| **W1** | the guidance core: the tooltip, the question-mark disclosure, the text rules | `app/src/ui/tooltip.ts`, `app/src/ui/disclosure.ts`, `app/src/ui/guidance.ts` (pure text rules), texts in the catalogue | unit tests for the rules, browser check: the tooltip appears on focus, the disclosure opens and closes |
| **W2** | the shortcut model: the list, the parsing, the conflicts, the storage | `app/src/core/shortcuts.ts` (pure), `app/src/ui/shortcut-settings.ts`, `app/src/ui/shortcut-labels.ts` | unit tests for the parsing and the conflicts, browser check: a changed key works, a key of the browser is refused |
| **W3** | the integration: the header, the sentence bar, the editor, the settings | `app/src/ui/*.ts`, `app/index.html`, `app/src/ui/styles.css` | browser check: the question mark opens on every listed place |
| **W4** | the help area with the list of the keys, the tooltip texts, the polish | `app/src/ui/help-view.ts`, the help texts | browser check: the help area lists the current keys |

**Stand:** all four waves are built in the browser profile (wave 9). `app/src/ui/guidance.ts` holds the rules, `app/src/ui/tooltip.ts` the tooltip, `app/src/ui/disclosure.ts` the question mark and `app/src/ui/guidance-view.ts` the wiring into the page. `app/src/core/shortcuts.ts` holds the model of the keys: eight actions, one key each, no key of the browser, a check for keys that two actions would share. `app/src/ui/shortcut-settings.ts` writes the list in the section "Bedienung" of the settings, `app/src/ui/shortcut-sheet.ts` writes the list of the keys that are really set into the help area. Fourteen places carry an explanation today: the sentence bar, the output, the way back, the fields of the board, the state of a routine, the templates, the symbol search, the output with the print and the five sections of the settings.

The rules of the project stay valid: at most 300 lines per file, at most 40 lines per function, no runtime dependency, no cloud, no telemetry, English comments, German texts in the catalogue.

## 11. What is checked and what is not

**Checked by the program:** the tooltip appears on focus and closes with Escape; the disclosure opens one at a time and closes with Escape; the question mark opens with the keyboard; the texts of the tooltip and of the explanation stay inside the rules of the catalogue; the help area lists the current keys; a changed key works; a conflicting key is refused; a reserved browser key is refused; the interface works without a pointer.

**NOT RUN, needs a person:** whether the question mark is found in time by a person who uses the board for the first time; whether the texts are understood in a loud situation; whether a person with a screen reader finds the additional text without losing the place; whether the list of the keys is read at all. These checks belong to the manual acceptance of the pilot (#13) and to the device path (D-009).

## 12. Requirement connection

| Requirement | How the plan serves it |
| --- | --- |
| DOC-01 | the help stays inside the application file and opens without a network |
| DOC-02 | the additional text is short, in plain words and in the interface language |
| GEN-01 | everyday words, no school terms, no jargon |
| ACC-01 | the tooltip is reachable with the keyboard, the targets keep 44 x 44 pixels, the focus stays visible |
| ACC-02 | the status of the access paths is published with the state of the implementation |
| EDU-05 | the shortcut set can be switched off, and the printed routine is not changed by it |
| LAN-01 | the texts of the interface come from the catalogue; a language without a catalogue is not offered |
| LOC-01 | the shortcuts and the display settings belong to the state and are in the backup |
| SYM-01 | the style of the symbols stays a setting and is not written into the board |

## 13. Open decisions

- **Decided on 6 December 2026:** the question mark is the only sign. No one-time hint appears on the first visit, so the board keeps only the necessary text and the application needs no extra state for a tip.
- **Decided on 6 December 2026:** the list of the keys stays in the existing help area and does not become a page of its own. The help keeps one place, nothing covers the board, and the help stays inside the application file (DOC-01).
- Should the shortcuts be configurable for the protected editor only, or for everybody? The editor is protected for a reason; the communication board should stay simple.
- **Decided on 6 December 2026 (wave 13, D-030):** the question mark stands in five places and not in every section: the sentence bar, the template library, the fields of the board, the search of the symbols and the output. The header carries the title, the view and the help, so the language, the content language, the design and the voice live only in the settings. The conditions of the application stand in one line that opens the full texts, and the details of the editor wait until they are asked for. The open question about the number of question marks is answered; the plan above describes the layers, and the wave decides where they stand.
- The browsers of the two reference devices are named in the [device test plan](../05-quality/DEVICE-TEST-PLAN.md): Chrome and Safari on the MacBook Air, Chrome on the Galaxy S23. The versions and the rest of the profile are confirmed on the devices themselves.
