# PhairCom · Design Handoff and Acceptance

**Status:** Draft for [#15](https://github.com/mazer666/PhairCom/issues/15). The reference is the already-created “Leinen & Petrol v2” views for tablet, phone, editor, and A4. The private Figma file is not required to read this specification. The new palette is a proposal, not a token set exported from Figma. Click paths, screen readers, and device tests have not been confirmed as passing.

## 1. Two Directions

| Direction | Implementation | Expectation / what to verify |
| --- | --- | --- |
| **A · Leinen & Petrol, recommended** | Warm “Leinen” as a calm background, white tiles with a fine, clearly defined outline, and dark typography. Use “Petrol” exclusively for selection and primary actions. Even spacing, with no decorative backgrounds or illustrations between speech fields. | Calmness on tablet and in the editor; tiles and focus must remain clearly distinguishable even in grayscale. |
| **B · Graphite & Cobalt, alternative** | Cooler background, white tiles, a more prominent graphite outline, and straight-edged fields. Use “Cobalt” for primary actions; typography and tile identity remain unchanged. | Compare under glare and when high contrast is needed; do not automatically consider it accessible. Verify density effects and focus under real conditions. |

For the decision, use the same synthetic board, tasks, and device size. A is the recommendation for the default view. B is a comparison variant, not an additional theme commitment before review. Both keep printing neutral, without using colored surfaces as carriers of meaning.

## 2. Tokens and Components

| Token | Value | Effect |
| --- | --- | --- |
| `canvas.warm`, `surface` | #F6F1E8, #FFFFFF | Background, tile, and panel |
| `ink`, `ink.secondary`, `outline` | #182B2A, #4E615E, #6F817D | Text, secondary text, distinguishable boundary |
| `action`, `selected.surface` | #145A53, #D9EDE7 | Primary action, selection surface including icon/mark |
| `focus`, `error.ink`, `error.surface` | #123F97, #862B20, #FBE9E3 | Visible focus or error, never by color alone |
| `alt.canvas`, `alt.ink`, `alt.action` | #EEF1F5, #17202B, #153B91 | Comparison variant B |
| `type.label/body/title` | 16/18/24 as initial values; line height ≥1.3 | System font, allowing text enlargement and wrapping. Numbers are design values, not fixed limits. |
| `space`, `radius`, `focus.width` | 4/8/12/16/24/32; radius A 12, B 4; focus ring 3 with 2 spacing | Logical units; web in CSS pixels, measure app mapping in the spike |
| `target.board.minimum` | 44 × 44 CSS pixels according to ACC-01, verify the corresponding app target | Layout must provide at least this active area |

Calculated contrast pairs for the proposed palette according to [WCAG 2.2](https://www.w3.org/TR/WCAG22/): ink / Leinen 13.17:1; muted / surface 6.57:1; surface / Petrol 8.02:1; Petrol / selected 6.58:1; outline / surface 4.11:1; outline / Leinen 3.65:1; focus / surface 9.62:1; focus / selected 7.89:1; error / errorBg 7.51:1; graphite / cold 14.50:1; surface / Cobalt 10.16:1. Static RGB pairs checked; no overall assessment. Verify focus in practice against accent surfaces with a light gap, against dark backgrounds, and at scroll edges.

| Element | State and response | Not permitted |
| --- | --- | --- |
| Speech tile | Normal: icon and optionally a visible label; activated: local action plus clear feedback; selected: persistently marked only where semantically appropriate; focus: separate ring; an empty slot remains free and is not focusable. | Focus must not trigger an utterance. Hidden fields must not move forward to fill space. No accidental double activation; deliberate repetition remains possible. |
| Sentence bar | Voice action, remove the last building block, and clear the utterance. An empty draft is visibly identified; an inaccessible action is enabled only when it can meaningfully be performed. If no voice is available, the expression remains visible. | No restoration of the sentence bar after restart, no history, and no overlay over core fields. |
| Navigation | Clear path back to the main board; return focus to the triggering field or, otherwise, focus a clearly named fallback. | No flow-dependent permission to communicate. No focus in hidden elements. |
| Editor | Separate draft, preview, undo, and “Tafel verwenden.” Protected: readable explanation and a way back. In the event of an error, the active board and last valid state remain available. | No mandatory drag operation and no silent overwrite of the active state. |
| Status | Icon plus text, announced as a screen-reader status without stealing focus. Example: “Keine Offline-Stimme verfügbar. Du kannst die Tafel weiter verwenden.” Errors name the next step. | No modality in the communication path, no silent network fallback, and no personal data in logs. |
| A4 | Same board composition, slot order, empty fields, labels, and icons; presentation for color/grayscale. | No reordering, no subsequent text shortening, and no preview as a substitute for physical printing. |

## 3. Grid and Responsive Rules

- **Portrait/landscape tablet:** Heading and main board first; controls may move between the header and footer. Tile position, ID, and row/column association remain unchanged. Compare two states with identical K4 content.
- **Narrow phone:** First verify the fit-capable 4×4 initial draft, reducing margins and decorative surfaces. For a larger board or larger text, provide a clearly identified scrolling/zooming area with a fixed order, without reducing target sizes. The deliberately selected alternative-grid draft remains a separate board composition, not automatic reflow. Keep core utterances reachable in every affected view; do not simultaneously introduce a redundant activation sequence and an unclear secondary focus order.
- **Desktop editor:** Grid beside properties; at narrow widths, place properties below or in a separate editor area. Tab order follows the visible workflow and remains deterministic. Keyboard path for position/replacement is independent of the pointing device. No modal editor over a board currently in use.
- **Large text, no color, or no sound:** Wrapping or a deliberate alternative layout instead of silent truncation. For very long labels, test the display and access to the complete name, including in A4. Messages and selections have text or shape marks. Overlaps during zoom/rotation or clipped focus indicators are review blockers.

## 4. Flow Maps and Evidence

For all flows, use K4/U4 from the [comparison baseline](../../docs/09-research/benchmark-baseline.md). Branch from the start to direct selection or “Vorbereiten.” Pure focus movement does not count as activation. Examples are age-neutral and synthetic.

| Case | Start → action → end state | Evidence and status |
| --- | --- | --- |
| UX-01 · Expression (COM-01/03) | Main board → “Nein”/“Hilfe”/“Pause,” then correct the utterance → action visibly available and deliberately repeatable; no editor, account, or dialog. | Tablet and narrow phone, touch, and after implementation keyboard/screen reader. Document activations and focus order. In practice: NOT RUN. |
| UX-02 · Back (COM-02/05, ACC-01) | Main board → sub-board → clearly named return → original field or named fallback in focus; grid position unchanged. | Portrait/landscape tablet, zoom, and narrow view; slot list before/after. Movement must not rely on color or sound alone. In practice: NOT RUN. |
| UX-03 · Prepare and Print (EDU-01–03, GEN-01/02) | Editor → duplicate template → undo one change → A4 preview → return to the unchanged active board. | Self-managed routine and accompanied routine tested separately; no mandatory drag operation. Test printing and grayscale separately in M1. In practice: NOT RUN. |
| UX-04 · Without Voice (COM-04, LOC-01) | Remove the offline voice from the current board → trigger an utterance → non-blocking message; expression remains visible, and repetition is deliberately possible once a voice is available. | Show initial states; later perform a device test with controlled availability and network observation. In practice: NOT RUN. |
| UX-05 · Error and Recovery (GEN-02, LOC-01) | Open the protected editor or introduce a write error in the draft → notice and way back → last valid board remains usable; no unexpected activation. | Checks evidence from #2/#4: transient utterance cannot be exported; write interruption is separate from loss of the browser profile. In practice: NOT RUN. |

**Open before #6:** Verifiable click test for all four mandatory flows, particularly portrait/landscape tablet and the failure state; approval of the visual direction only after the design review. The existing mobile and A4 image material confirms static views, not connected navigation chains. Real interaction tests, contrast in the rendered product, supported assistive technologies, and A4 output are to be assessed separately according to #7 and M1, respectively. The reliability and privacy proposals are compatible with the states provided here; their canonical adoption is decided in #6.
