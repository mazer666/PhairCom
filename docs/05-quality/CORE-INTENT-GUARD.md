# The core intent guard (COM-01, #33)

**Finding.** The audit of 8 December 2026 found that the ordinary board editor could replace the
cell "Hilfe" with an unrelated text and speech, so that no direct help utterance was left on the
board. The rule has to protect the *meaning* of a core utterance and not a German label or a
particular drawing.

## The model

Four meanings have to be reachable on every board at every time: no, stop, help and pause. The
project names each of them three times, and the three names never drift apart:

| Name | Where it lives | Example |
| --- | --- | --- |
| Semantic id | `app/src/core/core-intents.ts` | `core.intent.help` |
| Concept of the symbol catalogue | `app/src/symbols/artwork.ts` | `cross.hilfe` |
| Word of the pilot content | `app/src/core/types.ts` | `Hilfe` |

The meaning of a cell follows its symbol: the concept id of the drawing is the stable part, the
word on the cell is the wording. A cell that carries the symbol of a core meaning keeps that
meaning, also when the person translates the word, writes her own wording or changes the language
of the content. A cell without a symbol falls back to the exact word of the pilot content, the way
a board did before the symbols were there.

`missingCoreIntents(board)` names the meanings a board does not offer. It is the single rule that
every path uses.

## The paths

| Path | What happens | Where |
| --- | --- | --- |
| Change of a cell | The change is refused when the board would lose a meaning. The refusal names the meaning and offers a way out: the draft becomes a new cell and the core cell stays. A new wording on a core cell is allowed; the interface asks whether the cell still means the same thing and puts the text into a new cell when it does not. | `app/src/ui/board-editor.ts`, `app/src/ui/core-guard.ts`, `app/src/ui/cell-editor-view.ts` |
| Move of a cell | The cell keeps its symbol, so the meaning stays; the result is checked again. | `app/src/ui/board-editor.ts` |
| Hiding of a cell | Refused when a hidden cell would take a meaning away. | `app/src/ui/board-editor.ts` |
| Removal of a cell | Refused when the removal would take a meaning away. | `app/src/ui/board-editor.ts` |
| Template | Every routine of a template starts with the four core meanings, each with the symbol of its meaning. | `app/src/routines/starter-routines.ts` |
| Import of an OBF file or an OBZ package | A board that does not offer the four meanings is not taken over; the report names it and the boards of the state stay as they are. | `app/src/exchange/obf/adopt.ts` |
| Import of a native package | A board package without the four meanings is refused with a reason. | `app/src/exchange/validate.ts` |
| Restore of a backup | A board without the four meanings is not restored; the board of the installation stays and the report names the board that was left out. | `app/src/data/backup.ts` |

## What is proven

- `app/tests/core/core-intents.test.ts`: the semantic ids, the concept, the word, the symbol
  against the word, the hidden cell and the three prepared boards.
- `app/tests/ui/core-intents-guard.test.ts`: the refusal of a change of the symbol, the allowed
  own wording with the same symbol, the refusal with the way out on a board without symbols, the
  hiding, the removal, the move and the new cell.
- `app/tests/exchange/core-intents-import.test.ts`: the import of an OBF file and of an OBZ
  package, the refusal of a board without the meanings and the native package.
- `app/tests/data/backup-core-intents.test.ts`: the restore, the kept board and the report.
- `app/tests/routines/core-intents-template.test.ts`: every routine of every template.
- `app/e2e/checks-core-intents.mjs`: the three prepared boards, the change of a core cell in the
  real interface and the use without a network.

## What stays NOT RUN

No person has used the editor with the core cells, and no screen reader user has walked through the
refusal and the way out. The device path of D-009 (TalkBack, VoiceOver, a real phone) stays open,
and so does the question of whether the wording of a person still means the core meaning - the
interface asks the person, but no person has answered it yet.
