# PhairCom · Data inventory of the browser profile

**Status:** published inventory of every storage and export path of the M1 browser profile (PRV-01), 5 December 2026.

Rendered from `app/src/data/inventory.ts` by `inventoryMarkdown()`. The test `app/tests/data/inventory-report.test.ts` fails when this document and the code differ, so the document is never edited by hand.

## Paths

Every path the app can write to, with its data class, its purpose and how long the data is kept.

| Path | Content | Data class | Purpose | Retention | Leaves the device |
| --- | --- | --- | --- | --- | --- |
| board | Boards with their tiles, artwork references and layout | user-data | Local communication boards, the central data of the app | Kept until the user deletes it (owner decision D-010). | yes |
| tile-speech-text | The speech text of a tile | user-data | Text spoken when the tile is activated; part of the board configuration | Kept until the user deletes it (owner decision D-010). | yes |
| live-utterance | The utterance currently composed in the sentence bar | session | Shows and speaks the utterance the user is building right now | Exists for the current session only (owner decision D-010). | no |
| settings | Interface language, content language, theme, voice and editor protection | settings | Preferences of this installation, kept apart from the user data | Kept until the user changes it or resets the app. | yes |
| backup | Backup file with boards, routines, packs and settings | backup | Manual restore path that works offline and without an account | Kept until the user deletes the exported file. | yes |
| cache | Reproducible resources such as the list of known local voices | cache | Avoids repeated device queries; contains no user data | Cleared when the cache is cleared or the app is closed. | no |
| session | Transient state of the running session | session | Keeps the running session startable after a restart of the app view | Exists for the current session only (owner decision D-010). | no |

## Keys in the local store

The concrete keys of the local storage of the browser. A key that does not belong to the app is never reported as app data.

| Key | Data class | Purpose | Retention |
| --- | --- | --- | --- |
| state | user-data | Boards, routines and symbol packs of this installation | Kept until the user deletes it (owner decision D-010). |
| state.snapshot | backup | Last valid state, kept for recovery after an interrupted write | Discarded after the next successful write. |
| state.pending | cache | Write buffer, filled before the new state replaces the main key | Discarded after the next successful write. |
| settings | settings | Interface language, content language, theme and editor protection | Kept until the user changes it or resets the app. |
| backup.<file> | backup | Local copy of an exported backup file | Kept until the user deletes the exported file. |
| cache.<resource> | cache | Reproducible resources of the app | Cleared when the cache is cleared or the app is closed. |
| session.<session> | session | Transient data of the running session | Exists for the current session only (owner decision D-010). |

## What the app never stores

- No account, no identifier of a person and no telemetry.
- No speech history: the utterance in the sentence bar exists for the session only.
- No live content, no external address and no remotely loaded resource (SEC-01).
- No photograph of a person; the artwork of a symbol is a reference with its provenance.

## What leaves the device

Only what the person exports: a board package, a Word file or a backup file. The visible notice before the export names the content and the destination (PRV-02). The offline preparation caches the application shell only; the board data stays in the local storage of the page (PLT-02).

## Person-related evidence

None. The project evidence contains no personal data; the evidence records hold technical runs only, and the moderated section is empty.
