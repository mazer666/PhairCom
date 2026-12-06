# UI, UX and Visual Identity
Status: Design brief for M0A; not a validated implementation. [Work package for the draft](https://github.com/mazer666/PhairCom/issues/15).

## Design Objective
PhairCom should remain easy to read and predictable even in a loud, hectic or unfamiliar situation. The interface is intended for people of all ages. Its visual quality comes from clear typography, a recognizable icon language and carefully designed states. Effects are unnecessary; orientation is not.

## Two Workspaces
| Workspace | Entry point and priority | What takes a back seat |
| --- | --- | --- |
| **«Kommunizieren»** | Directly opens the most recently used or selected board. Large tiles in familiar positions; «Nein», «Stopp», «Hilfe» and «Pause» remain quickly accessible. A visible way back to the main board. The sentence bar is shown only when needed. | No account, no mandatory onboarding, no formatting toolbar and no spontaneous layout suggestions. No audio requirement. |
| **«Vorbereiten»** | A separate interface for templates, editing and preview. A clear switch to «Tafel verwenden». The ability to undo changes before the board is shared. | Details concerning packs, output format and metadata only on request. Drag and drop is a convenience, never a prerequisite. |

An inexperienced person can orient themselves; experienced users may configure things for themselves. A protected editor must never block communication. On narrow devices, the familiar spatial arrangement takes priority: do not turn speech fields into an automatically reordered responsive list. If a different grid size makes sense, configure it as a deliberate alternative board with a preview; do not silently truncate text or obscure buttons when large font settings are used.

The way a person finds their way through the interface — the necessary text, the additional text that can be opened, the tooltips and the keyboard shortcuts — is planned in the [UX guidance plan](UX-GUIDANCE-PLAN.md) with a [clickable prototype](ux-guidance-prototype.html) (D-024).

## Visual Direction the Prototype Should Test
As a starting point: warm neutral surfaces, dark high-contrast text, a restrained accent color (e.g. teal), generous spacing and consistent pictograms. Compare this with a more strongly contrast-oriented graphic direction. Colors are an aid to orientation, not a prerequisite for understanding. No childish decorative figures, no blinking focus and no time limits for input. Critical statements require a stable position and a clear label independent of color.

Tokens for typography, spacing, focus and color roles must be defined, along with examples of tiles, navigation, the sentence bar, selection, the editor and A4. Where applicable, interaction states must be visibly distinguishable: normal, selected, focused, disabled and error. Errors must use everyday language: What happened, what still works, and how can I continue? Usable content must be preserved.

## Test Cases
| Case | Acceptance |
| --- | --- |
| Quick expression | From the main board, test participants can reach «Nein», «Hilfe» and «Pause» without searching, changing modes or opening a help dialog. From subboards, the main level is unambiguously accessible. |
| Independent and supported use | The adult scenario and the family/education journey use the same core; switching to the editor is deliberate, and there is a clear path back to «Kommunizieren». |
| Customization and printing | Find the ability to modify a template, undo a change and access the A4 preview. Labels, order and grid also match in greyscale. |
| No sound / no network | A visible notification without a blockage; the board remains operable, and the error does not lead to a silent online fallback. |
| Accessibility | Show the draft on a narrow phone, on a tablet in portrait and landscape orientation, with large text and without color. In the product, test the primary paths with touch, keyboard and screen reader; document focus, accessible names, contrast and target sizes. |

Target standard: [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/), with deliberately large control targets in accordance with ACC-01. A draft alone does not constitute evidence of accessibility. For usability tests, present tasks without hints, record incorrect paths and points where help is needed, and resolve critical findings before approval. Report untested items as NOT RUN. Do not transfer any personally identifiable information to the project.

**Approval:** Before app implementation, decide the visual direction based on a clickable draft. Before M1/pilot acceptance, demonstrate the primary paths on real devices; the quality objective is not a substitute for observed results.
