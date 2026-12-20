# PhairCom · Interoperability Matrix for OBF and OBZ

**Requirements:** INT-01, INT-02, INT-03, SEC-01.
**Status:** draft of the M2 wave (issue #14), 6 December 2026, with the import path of
the application added in wave 21. The container profile is the decision D-037; the field-by-field mapping is
[OBF-OBZ-MAPPING.md](../02-architecture/OBF-OBZ-MAPPING.md). The exchange with a
second, foreign application is **NOT RUN**.

## 1. What this document is

This document names, for every direction of the exchange, what the profile of this
project carries, what it drops, and where the proof of that statement lies. Every
line points to a file in this repository. Where no proof exists, the line says
**NOT RUN** and names what would prove it.

The matrix does not replace the mapping document. The mapping document describes
the fields; this document describes the boundary of the proof.

### 1.1 The three states of a line

| State | Meaning |
| --- | --- |
| **green** | An automated check in this repository proves the line. The check is named. |
| **documented** | The line follows from a file of this repository (a field list, a constant, a rule). No automated check covers it. |
| **NOT RUN** | The proof needs a device, a person or a second program. What would prove it is named. |

A line is never green because a document says so. The only green claims in this
document are claims of the 47 Python tests, the 378 unit tests of the application
and the 68 browser checks, each of which was run in this working copy on
6 December 2026.

### 1.2 Who does what

The application and the container format are two different things, and the
matrix keeps them apart:

* The application writes and reads **only** the native envelope
  `phaircom.native`, version 1 (`app/src/core/types.ts:11`,
  `app/src/core/types.ts:12`). Its file dialog accepts `.phy` and
  `application/json` only (`app/index.html:190`, `app/index.html:194`), and
  the importer refuses every other format with the code `UNKNOWN_FORMAT`
  (`app/src/exchange/format.ts:127`). A browser check drives the refusal of a
  file that is not JSON (`app/e2e/checks-failures.mjs`, check `INT-03 · a
  package that is not valid is refused with a reason`).
* The **OBF and OBZ container profile** of this project is implemented by the
  program under `scripts/independent/`, outside the application. That program
  converts a native package into a container and a container back into a native
  package. It shares no code with the application, uses only the standard
  library and reaches no network (`tests/test_exchange_independence.py`, class
  `IndependenceTest`, three checks).
* Since wave 21 the application itself reads a container: the reader under
  `app/src/exchange/obf/` parses the ZIP container, the `metadata.json` and the
  pictures, maps the documents into the model of the application and names the
  fields that the profile cannot carry before anything is written
  (`app/src/ui/obz-import-preview.ts`, the browser check `INT-02 · a package of the
  profile is read and the lost fields are named`). The reader has no runtime
  dependency, reaches no network and refuses a package that is not valid.
* The program under `scripts/independent/` is independent of the application
  code, but it was written by this project. It is therefore **not** the
  independent application that INT-02 asks for. Section 6 names what a second,
  foreign application would still have to prove.

A consequence runs through the whole matrix: the **independent program** is the way
from a container into the application in the sections 2 to 5, because those sections
describe the program under `scripts/independent/`. Since wave 21 the application can
read a container itself; section 6 names that path and what it proves.

### 1.3 The field groups of this matrix

| Field group | Meaning in the application | Meaning in the container |
| --- | --- | --- |
| Board identity | `payload.id`, `payload.title` | `pages[0].id`, `name`, `pages[0].name` |
| Grid and positions | `payload.columns`, `payload.rows`, `tiles[].position` | `pages[0].grid`, `buttons[].grid` |
| Cell label | `tiles[].label` | `buttons[].label` |
| Speech text / vocalization | `tiles[].speechText` | `buttons[].vocalization` |
| Speech labels | the wording that is spoken and announced: `speechText ?? label` (`app/src/ui/board-view.ts:30`, `app/src/ui/board-workspace.ts:121`, `app/src/ui/sentence-state.ts:50`) | not stated; the container carries the two texts separately |
| Navigation target / load_board | `tiles[].destinationBoardId` | `buttons[].load_board.id`, `buttons[].load_board.path` |
| Symbol id and picture | `tiles[].artwork.id`, `tiles[].artwork.version` | `ext_phaircom.artwork`, `symbols[]`, `symbols/<id>.<ext>` |
| Local assets | the symbol drawings, drawn at run time from the vector source (`app/src/ui/symbol-image.ts`) | files under `symbols/` inside the container |
| Provenance | `Concept.license`, `Concept.provenance`, `Concept.reviewStatus` (`app/src/core/types.ts:90`) | only `generator` and `created` at the top level |
| Language and locale | `payload.locale`, restricted to `de-AT`, `en`, `fr`, `it`, `es` (`app/src/core/types.ts:18`) | `locale` |
| Version | `phaircom.native` version 1, artwork version `2.1.0`, pack version `0.1.0`, local data version 1 | `"format": 1` and `"generator": "phaircom-independent 0.1.0"` |

## 2. Direction: PhairCom → OBF

Source: a native package written by the application. Target: an OBF container
written by `scripts/independent` (`python3 -m scripts.independent to-obf`).

| Field group | What the profile carries | What it drops | State | Where the proof lies |
| --- | --- | --- | --- | --- |
| Board identity | `payload.id` → `pages[0].id`; `payload.title` → `name` and `pages[0].name` | nothing of the board identity | green | `tests/test_obf_roundtrip.py`, `test_the_round_trip_keeps_the_content_of_the_board` and `test_the_file_is_a_container_with_a_metadata_document` (reads `metadata.json` of the written container) |
| Grid and positions | `columns`/`rows` → `pages[0].grid.columns`/`rows`; `tiles[].position.row`/`column` → `buttons[].grid.row`/`column` | nothing of the grid | green | `tests/test_obf_roundtrip.py`, `test_the_round_trip_keeps_the_labels_the_speech_texts_and_the_positions`; the field list `app/src/exchange/format-fields.ts:24` and `app/src/exchange/format-fields.ts:29` |
| Cell label | `tiles[].label` → `buttons[].label` | nothing of the caption | green | `tests/test_obf_roundtrip.py`, `test_the_round_trip_keeps_the_labels_the_speech_texts_and_the_positions` |
| Speech text / vocalization | `tiles[].speechText` → `buttons[].vocalization` | an **empty** speech text: the container writes `""` and the reader produces a cell **without** a speech text. The distinction between "empty" and "absent" is lost | green for the non-empty case (`tests/test_obf_roundtrip.py`, same check as above); **NOT RUN** for the empty case — no automated check covers it, it was observed by hand with `python3 -m scripts.independent compare` | `scripts/independent/mapping.py`, `_button_of` and `_tile_of` |
| Speech labels | the announced name is recomputed by the application from the two texts it receives | the fallback rule itself is not stated in the container | documented | `app/src/ui/board-view.ts:30`, `app/src/ui/board-workspace.ts:121`, `app/src/ui/sentence-state.ts:50`; no automated check states the rule in the container |
| Navigation target / load_board | `destinationBoardId` → `load_board.id`. The path is written **only** when the target board is part of the same package | in a single-board OBF the target keeps only the id and cannot be resolved from that file alone | green | `tests/test_obf_roundtrip.py`, `test_the_fields_that_the_format_cannot_carry_are_named` (the loss `destinationBoardId` is named) and `test_the_container_holds_the_documents_and_the_navigation_target`; the rule `scripts/independent/mapping.py`, `_link_navigation` |
| Symbol id and picture | `tiles[].artwork.id`/`version` → `ext_phaircom.artwork` and `symbols[].id`/`version` | the picture of a symbol is **not** part of the native package; it travels only if the pictures are handed over separately (`--images`) | green for the reference (`tests/test_obf_roundtrip.py`, `test_the_round_trip_keeps_the_ids_of_the_symbols`) and for the picture file (`test_the_pictures_of_the_symbols_are_written_and_read`); **NOT RUN** for the application as the source — the application has no export path for pictures | `app/src/exchange/format-fields.ts:24` (`TILE_FIELDS` has no picture field), `app/src/ui/symbol-image.ts` |
| Local assets | only files under `symbols/`; no external address is ever fetched; a name that leaves the container is refused | every asset that is not handed over as a file | green for "no network" (`tests/test_obf_roundtrip.py`, `test_the_program_has_no_network_access`) and for "no application code" (`test_the_program_does_not_reach_into_the_application`); **NOT RUN** for the refusal of an unsafe name — no automated check covers `_safe_name` (`scripts/independent/archive.py:32`), it was observed by hand | `scripts/independent/archive.py:32`, `scripts/independent/archive.py:38` |
| Provenance | only `generator` and `created` at the top level of `metadata.json` | the licence, the provenance and the review state of a symbol, and the search variants of a concept, all of which live in the symbol pack and not in the board | documented | `scripts/independent/metadata.py`, `to_metadata`; the loss is named in [OBF-OBZ-MAPPING.md](../02-architecture/OBF-OBZ-MAPPING.md), section "What is lost"; `created` is written as an empty string by the program (`scripts/independent/document.py`, field `created`), which was observed by hand |
| Language and locale | `payload.locale` → `locale` | nothing of the locale inside the container | green | `tests/test_obf_roundtrip.py`, `test_the_file_is_a_container_with_a_metadata_document` (asserts `metadata["locale"] == "de-AT"`) |
| Version | the native envelope version does **not** travel; the container carries its own `"format": 1` and `"generator": "phaircom-independent 0.1.0"` | the version of the native format, and the commit the board was written from | green for the container version (`tests/test_obf_roundtrip.py`, `test_the_file_is_a_container_with_a_metadata_document` asserts `metadata["format"] == 1`); documented for the generator (`scripts/independent/profile.py:29`) | `scripts/independent/profile.py:11`, `scripts/independent/profile.py:14` |

## 3. Direction: OBF → PhairCom

Source: an OBF container. Target: a native package written by
`scripts/independent` (`python3 -m scripts.independent to-native`), which the
application can then import.

| Field group | What the profile carries | What it drops | State | Where the proof lies |
| --- | --- | --- | --- | --- |
| Board identity | `pages[0].id` → `payload.id`; `pages[0].name` (or the document name) → `payload.title` | nothing | green | `tests/test_obf_roundtrip.py`, `test_the_round_trip_keeps_the_content_of_the_board` |
| Grid and positions | `pages[0].grid` → `columns`/`rows`; `buttons[].grid` → `tiles[].position` | nothing | green | `tests/test_obf_roundtrip.py`, `test_the_round_trip_keeps_the_labels_the_speech_texts_and_the_positions` |
| Cell label | `buttons[].label` → `tiles[].label` | nothing | green | `tests/test_obf_roundtrip.py`, same check |
| Speech text / vocalization | `buttons[].vocalization` → `tiles[].speechText` | an empty `vocalization` becomes an **absent** speech text, because the reader sets the field only when the text is not empty | green for the non-empty case; **NOT RUN** for the empty case — no automated check covers it, it was observed by hand (the comparison named the difference `the field "speechText" of the cell K-01 differs`) | `scripts/independent/mapping.py`, `_tile_of` |
| Speech labels | the application recomputes the announced name | the rule is not part of the container | documented | `app/src/ui/board-view.ts:30` |
| Navigation target / load_board | `load_board.id` → `tiles[].destinationBoardId` | the `load_board.path` is written by the writer but **never read** by the reader. A container that names only a path loses its target. Note: [OBF-OBZ-MAPPING.md](../02-architecture/OBF-OBZ-MAPPING.md) states that "the reader resolves the path back to the id"; the code reads the id field (`scripts/independent/mapping.py`, `_tile_of`) — the document and the code must be brought into agreement | green for the id (`tests/test_obf_roundtrip.py`, `test_the_package_keeps_the_navigation_between_the_boards`); **NOT RUN** for a container with a path only — observed by hand | `scripts/independent/mapping.py`, `_tile_of` and `_link_navigation` |
| Symbol id and picture | `ext_phaircom.artwork` → `tiles[].artwork.id`/`version` | the picture file under `symbols/` is read into the memory of the program but has no field in the native package and is dropped there. A container without the project extension (as in the published dialect) has **no** symbol reference at all | green for the reference (`tests/test_obf_roundtrip.py`, `test_the_round_trip_keeps_the_ids_of_the_symbols`); documented for the dropped picture (`app/src/exchange/format-fields.ts:24`) and for the missing extension | `scripts/independent/metadata.py`, `button_from_metadata` |
| Local assets | only files inside the container are read; no external address is fetched | every asset outside the container | green | `tests/test_obf_roundtrip.py`, `test_the_program_has_no_network_access`, `test_the_program_does_not_reach_into_the_application` |
| Provenance | nothing comes back: the container has no place for the licence, the provenance or the review state of a symbol | the whole provenance of the pack | documented | [OBF-OBZ-MAPPING.md](../02-architecture/OBF-OBZ-MAPPING.md), "What is lost" |
| Language and locale | `locale` → `payload.locale` | nothing inside the container; but the application then checks the locale against its own list and refuses every other value with `MALFORMED_STRUCTURE` | green for the carry (`tests/test_obf_roundtrip.py`, `test_the_file_is_a_container_with_a_metadata_document`); **NOT RUN** for the refusal of a foreign locale — the rule is `app/src/exchange/format-fields.ts:29` (`allowed: LOCALES`), the refusal was observed by hand with `validatePackage` | `app/src/core/types.ts:18`, `app/src/exchange/validate.ts` (`checkFieldValues`) |
| Version | the container version must be 1; a native package is written with `"format": "phaircom.native"`, `"version": 1` | the container version itself does not travel back into the native envelope | green | `tests/test_obf_roundtrip.py`, `test_a_document_with_an_unknown_version_is_refused` (container) and `test_a_package_that_is_not_valid_is_refused_with_a_reason` (native, `UNSUPPORTED_VERSION`); `scripts/independent/native.py:12` |

## 4. Direction: PhairCom → OBZ

Source: several native packages. Target: an OBZ package written by
`scripts/independent` (`python3 -m scripts.independent to-obz`).

| Field group | What the profile carries | What it drops | State | Where the proof lies |
| --- | --- | --- | --- | --- |
| Board identity | one board per document: the first board in `metadata.json`, the further boards in `documents/<board id>/metadata.json` | nothing | green | `tests/test_obf_roundtrip.py`, `test_the_package_keeps_the_navigation_between_the_boards` and `test_the_container_holds_the_documents_and_the_navigation_target` (reads `documents/board.pilot.auswahl/metadata.json` of the written package) |
| Grid and positions | as in the OBF direction, per document | nothing | green | `tests/test_obf_roundtrip.py`, `test_the_package_keeps_the_navigation_between_the_boards` |
| Cell label | as in the OBF direction, per document | nothing | green | `tests/test_obf_roundtrip.py`, same check |
| Speech text / vocalization | as in the OBF direction, per document | the empty-speech-text distinction, as above | green for the non-empty case | `tests/test_obf_roundtrip.py`, same check |
| Speech labels | recomputed by the application | the rule | documented | `app/src/ui/board-view.ts:30` |
| Navigation target / load_board | `load_board.id` **and** `load_board.path` (`documents/<board id>/metadata.json`) for every target that is inside the package | the target of a board that is not part of the package keeps only its id | green | `tests/test_obf_roundtrip.py`, `test_the_container_holds_the_documents_and_the_navigation_target` (asserts `load_board.id == "board.pilot.alltag"` in the second document); `scripts/independent/mapping.py`, `_link_navigation` |
| Symbol id and picture | the reference as in the OBF direction | the pictures: the command `to-obz` takes no picture folder (unlike `to-obf`), so a package written by the command line carries no file under `symbols/` | green for the reference (`tests/test_obf_roundtrip.py`, `test_the_package_keeps_the_navigation_between_the_boards`); **NOT RUN** for the pictures of an OBZ — no automated check covers them, it was observed by hand (the written package held only the two metadata documents) | `scripts/independent/cli.py`, `command_to_obz` |
| Local assets | only files under `symbols/` | every asset that is not handed over | green for "no network" (`tests/test_obf_roundtrip.py`, `test_the_program_has_no_network_access`) | `scripts/independent/archive.py` |
| Provenance | only `generator` and `created` per document | the provenance of the symbols, as in the OBF direction | documented | [OBF-OBZ-MAPPING.md](../02-architecture/OBF-OBZ-MAPPING.md), "What is lost" |
| Language and locale | `locale` per document | nothing | green | `tests/test_obf_roundtrip.py`, `test_the_container_holds_the_documents_and_the_navigation_target` |
| Version | `"format": 1` per document; the native envelope version does not travel | the native version, the artwork version is carried inside `ext_phaircom.artwork.version` and `symbols[].version` | green | `tests/test_obf_roundtrip.py`, `test_the_file_is_a_container_with_a_metadata_document` and `test_the_round_trip_keeps_the_ids_of_the_symbols` |

## 5. Direction: OBZ → PhairCom

Source: an OBZ package. Target: native packages written by
`scripts/independent`.

| Field group | What the profile carries | What it drops | State | Where the proof lies |
| --- | --- | --- | --- | --- |
| Board identity | the root document and every further document become one board each (`package_to_boards`) | the command line `to-native` writes **only the first board** of a package: `scripts/independent/cli.py` reads `read_obz(path).root` and drops the documents. The library function `package_to_boards` reads all of them | green for the library function (`tests/test_obf_roundtrip.py`, `test_the_package_keeps_the_navigation_between_the_boards`); **NOT RUN** for the command line — observed by hand (the written package held 16 cells of `board.pilot.start` and no second board) | `scripts/independent/mapping.py`, `package_to_boards`; `scripts/independent/cli.py`, `load_board` |
| Grid and positions | as in the OBF direction, per document | nothing | green | `tests/test_obf_roundtrip.py`, `test_the_package_keeps_the_navigation_between_the_boards` |
| Cell label | as in the OBF direction, per document | nothing | green | `tests/test_obf_roundtrip.py`, same check |
| Speech text / vocalization | as in the OBF direction, per document | the empty-speech-text distinction, as above | green for the non-empty case | `tests/test_obf_roundtrip.py`, same check |
| Speech labels | recomputed by the application | the rule | documented | `app/src/ui/board-view.ts:30` |
| Navigation target / load_board | `load_board.id` → `tiles[].destinationBoardId`; the path is not read | a container with a path only loses its target; the target of a board outside the package cannot be resolved | green for the id (`tests/test_obf_roundtrip.py`, `test_the_container_holds_the_documents_and_the_navigation_target`) | `scripts/independent/mapping.py`, `_tile_of` |
| Symbol id and picture | the reference as in the OBF direction | the picture files under `symbols/` (the native package has no picture field) | green for the reference; documented for the dropped picture | `app/src/exchange/format-fields.ts:24` |
| Local assets | only files inside the package | every asset outside the package | green | `tests/test_obf_roundtrip.py`, `test_the_program_has_no_network_access` |
| Provenance | nothing comes back | the whole provenance of the pack | documented | [OBF-OBZ-MAPPING.md](../02-architecture/OBF-OBZ-MAPPING.md), "What is lost" |
| Language and locale | `locale` per document | nothing inside the container; the application refuses a locale outside its own list | green for the carry | `tests/test_obf_roundtrip.py`, `test_the_container_holds_the_documents_and_the_navigation_target` |
| Version | `"format": 1` per document; a native package is written with version 1 | the container version does not travel back | green | `tests/test_obf_roundtrip.py`, `test_a_document_with_an_unknown_version_is_refused`; `scripts/independent/native.py:12` |

### 5.1 The unsupported fields are reported, in both directions

The requirement INT-02 asks that unsupported fields be reported and that a safe
cancellation exist before an import or an export. Two mechanisms exist, and they
sit on different sides of the boundary.

| Where | How a loss is reported | State | Where the proof lies |
| --- | --- | --- | --- |
| Native format, in the application | `validatePackage` returns a warning per field that the shape of the format does not know (`LOSSY_FIELD`, `app/src/exchange/validate.ts:129`); `adoptPackage` refuses the package until the person confirms (`app/src/exchange/validate.ts:290`); the interface asks with the words of the reason (`app/src/ui/file-actions.ts:145`) | green | `app/tests/exchange/validate.test.ts`: `a field that cannot be represented is named in a warning`, `a package with a lossy field is cancelled before anything is written`, `a lossy package is adopted only after an explicit confirmation`, `a failed adoption is not repeated on its own` |
| Native format, in the browser | the same refusal path in the page | **NOT RUN** — no browser check drives a lossy package through the confirmation; the browser checks of INT-03 cover only the refusal of invalid, oversized and remote packages. What would prove it: a browser check that imports a package with an unknown field and shows the confirmation and the cancellation | `app/e2e/checks-failures.mjs` (no lossy check) |
| Container profile, in the independent program | `losses()` names the fields the format cannot carry: `revision`, `status`, and `destinationBoardId` when the target is not in the package (`scripts/independent/mapping.py:165`). The command line prints them (`not representable in the format: …`), and `compare --all-fields` names every difference | green | `tests/test_obf_roundtrip.py`, `test_the_fields_that_the_format_cannot_carry_are_named`; `scripts/independent/cli.py`, `command_to_native` and `command_compare` |
| Container profile, inside the application | nothing: the application never sees a container, so it can neither warn about a loss of the container nor offer a cancellation for it | documented | `app/index.html:194`, `app/src/exchange/format.ts:127` |

### 5.2 The security boundary of the exchange

| Rule | State | Where the proof lies |
| --- | --- | --- |
| The application refuses active content and external addresses before any write | green | `app/tests/exchange/validate.test.ts`, `a package with active content is rejected`, `a package with a remote asset reference is rejected`; `app/e2e/checks-exchange.mjs`, check `SEC-01 · a package with active content is refused and the board stays` |
| The independent program never reaches into the network and imports no part of the application | green | `tests/test_obf_roundtrip.py`, `test_the_program_has_no_network_access`, `test_the_program_does_not_reach_into_the_application`, `test_the_program_uses_only_the_standard_library` |
| A name that leaves the container is refused | **NOT RUN** — no automated check covers `_safe_name`; observed by hand | `scripts/independent/archive.py:32` |
| The published dialect (`"format": "open-board-0.1"`, a JSON document) is not read by the program | **NOT RUN** — no automated check covers it; observed by hand (the file was refused as `not a valid container`) | `scripts/independent/README.md`, section "Limits" |

## 6. Direction: a container into the application (the import path of wave 21)

Since wave 21 the application reads an `.obf` file and an `.obz` package itself. The
reader lives in `app/src/exchange/obf/`, the confirmation in
`app/src/ui/obz-import-preview.ts` and the wiring in `app/src/ui/obz-import-view.ts`.
The reader is a second implementation of the profile, next to the program under
`scripts/independent/`; the two are compared by the round trip of the unit tests and
by the browser checks of the import.

| Field group | What the application takes over | What it cannot take over | State | Proof |
| --- | --- | --- | --- | --- |
| Board identity | the id and the name of the board of the document | the title of the native package as a separate field | green | `app/tests/exchange/obf-read.test.ts`; the browser check `INT-02 · a package of the profile is read and the lost fields are named` |
| Grid and positions | the columns and the rows of the page and the position of every button | a button that lies outside the grid is refused (`CELL_OUTSIDE_GRID`), a cell that is used twice is refused (`DUPLICATE_CELL`) | green | `app/tests/exchange/obf-read.test.ts` |
| Cell label | the label of the button | nothing | green | `app/tests/exchange/obf-read.test.ts` |
| Speech text / vocalization | the `vocalization` of the button | an empty speech text is reported as a field that cannot be carried | green | `app/tests/exchange/obf-read.test.ts`, the report of the unsupported fields |
| Navigation target | the `load_board` of the button, when the target board is part of the package | the target of a board that is not part of the package is reported (`NAVIGATION_TARGET`) | green | `app/tests/exchange/obf-read.test.ts` |
| Symbol id and picture | the symbol reference of the profile; the picture is read from inside the package | a picture that is not part of the package is reported (`SYMBOL_PICTURE`), a picture with a script or an external address is refused (`ACTIVE_CONTENT`) | green | `app/tests/exchange/obf-picture.test.ts` |
| Local assets | only the files inside the container | every asset outside the container; a name that leaves the container is refused (`UNSAFE_NAME`) | green | `app/tests/exchange/obf-zip.test.ts` |
| Language and locale | the locale of the document | a locale that the application does not know is refused | green | `app/tests/exchange/obf-read.test.ts` |
| Version | the version of the container (`format` 1) | the version of the native envelope does not travel into the container | green | `app/tests/exchange/obf-read.test.ts` |
| Revision, status and the native fields | nothing | the revision, the status and the id of a native cell are reported as fields that cannot be carried | green | the report of the unsupported fields; the browser check names the fields before anything is written |
| The decision of the person | the import happens only after the person has seen the report; cancelling is always possible and changes nothing | a package that is refused is not tried again on its own | green | `app/src/ui/obz-import-view.ts`; the browser check `INT-02 · a package of the profile is read and the lost fields are named` |
| The exchange with a second, foreign application | nothing | the reader was written by this project, so it is no proof of the interoperability with another application | **NOT RUN** | section 7 names what a second, foreign application would still have to prove |
| The export of the same profile from the application | the board is written as an OBF file with its pictures and as an OBZ package with the boards it opens; the notice names the file and every field that the format cannot carry | the revision, the status, the locale and the id of a native cell do not travel; the pictures of the symbols are SVG out of the drawing of the installation and are not taken into the symbol collection by the reader | green | `app/tests/exchange/obf-export.test.ts`; the browser checks of `app/e2e/checks-obf-export.mjs`; the test `tests/test_exchange_independence.py`, class `AppExportTest`, which reads the written file with the independent program and names only the losses `revision` and `status` |

### 6.1 The routine package of the application (the export of 20 December 2026)

The native format carries three kinds of content: a board, a routine and a symbol pack.
Since the wave of 20 December 2026 the application writes the open routine as a package
as well, so that the state of a routine travels to a second program. The writer of the
package is the button "Routine als Datei exportieren" in the preparation workspace; the
reader is the program under `scripts/independent/`, which shares no code with the
application (D-055).

| Field group | What the native package carries | What it drops | State | Where the proof lies |
| --- | --- | --- | --- | --- |
| The identity of the routine | `payload.id`, `payload.title`, `payload.locale` | nothing | green | `tests/test_native_routine_roundtrip.py`, `test_the_fixture_is_a_routine_package_of_the_application`; the fixture `tests/fixtures/routine-native.json`, which the application has written itself |
| The state of the routine | `payload.status` with "draft", "active" or "discarded". The field is optional, so an older package stays readable | nothing | green | `tests/test_native_routine_roundtrip.py`, `test_the_fixture_carries_the_state_of_the_routine` and `test_a_routine_that_is_written_again_keeps_every_field`; the field list `app/src/exchange/format-fields.ts:40` |
| The steps of the routine | `payload.steps` with the id, the text and the symbol reference of every step | nothing | green | the round trip of the same test file; the comparison `scripts/independent/compare.py`, `compare_routines` and `ROUTINE_FIELDS` |
| The revision | `payload.revision` | nothing | green | the same comparison; the field list `app/src/exchange/format-fields.ts:37` |
| The writing of the package | the preparation workspace writes the open routine; the notice names the content of the file and the place the person chose | a routine that is not the open one is not written with it | green | the browser check `app/e2e/checks-routine-package.mjs`, `INT-01 · the routine package carries the state of the routine`; the export `app/src/ui/package-transfer.ts` |
| The reading with a program outside the application | the program reads the package, writes it back and compares the two field by field | a package with another kind is refused with the reason `UNKNOWN_KIND` | green | `tests/test_native_routine_roundtrip.py`, `test_the_round_trip_keeps_the_content_and_the_state` and `test_a_package_that_holds_no_routine_is_refused` |
| The container of OBF and OBZ | nothing of the routine: the container of this project carries boards and their pictures | the state, the revision and the locale of the routine | green for the loss that is named | `scripts/independent/mapping.py`, `losses()`; the section 5.1 of this document |
| The exchange with a second, foreign application | nothing | the round trip is proven with a program of this project | **NOT RUN** | section 7 names what a second, foreign application would still have to prove |

### 9.1 The wave of 20 December 2026

All commands were run in this working copy on 20 December 2026.

| Command | Result |
| --- | --- |
| `python3 -m unittest discover -s tests` | 81 tests, 0 failures, 1 skipped (`tests/test_native_routine_roundtrip.py` alone: 6 tests, 0 failures) |
| `cd app && npm run test:unit` | 590 tests, 0 failures, 0 skipped |
| `cd app && npm run build` | build succeeded, `dist-app/index.html` 326.51 kB |
| `cd app && npm run test:browser` | 125 checks, 0 failures, exit code 0 |
| `node app/scripts/measure-performance.mjs` | `bundle-size` 328.17 KiB against the limit of 330 KiB, all five budgets kept |
| `python3 -m scripts.independent inspect tests/fixtures/routine-native.json` | the content of the package: the kind routine, the title, the locale, the steps and the state |
| `python3 -m scripts.independent compare` on two routine packages | 0 differences |
## 7. What a second, foreign application would still have to prove

The program under `scripts/independent/` is independent of the application
code, and the checks in `tests/test_obf_roundtrip.py` prove that it shares no
code with the application. It was nevertheless written by this project, so it
cannot serve as the independent application of INT-02. A second, foreign
application would still have to show:

1. that it reads and writes the container profile of this project, which is
   defined by the decision D-037 and not by a published normative text. The
   published dialect of <https://www.openboardformat.org/> is a JSON document
   and a package with a `manifest.json`; the program of this project reads
   neither. **NOT RUN.**
2. that a board written by the application and converted by the program of this
   project opens in that application, and that a board written by it comes back
   into the application with the same slots, the same symbol references and the
   same representable navigation. **NOT RUN.**
3. that the losses this matrix names (`revision`, `status`, the target of a
   board outside the package, the provenance of the pack, the empty speech text,
   the pictures that are not handed over) are acceptable for that application.
   **NOT RUN.**
4. that the container of this project is acceptable to the owner of the project,
   as the acceptance package of the shared foundation requires. **NOT RUN.**

## 8. Remaining scope for M3

The following points are open. They are named here so that the next wave does
not have to rediscover them; none of them is solved in this wave.

1. **A second, foreign application.** The round trip with a program that was
   not written by this project is the core of INT-02 and is **NOT RUN**. Until
   it exists, the compatibility of the profile with the published Open Board
   Format is unproven, because the container of this project is a decision
   (D-037) and not the published text.
2. **The application does not read or write containers.** The exchange of
   `.obf` and `.obz` files today runs entirely outside the application
   (`scripts/independent`). If a teacher is to hand a board to another
   application from the interface, that is work in the application.
3. **The command line loses the further boards of an OBZ.** `to-native` writes
   only the root document (`scripts/independent/cli.py`, `load_board`). The
   library function `package_to_boards` reads them all. A check that compares
   the command line with the library function would close this.
4. **The command line writes no pictures into an OBZ.** `to-obz` has no
   picture option, unlike `to-obf`. The application has no export path for
   pictures either, because its drawings are drawn at run time from the vector
   source.
5. **The empty speech text and the absent speech text are the same in the
   container.** A reader cannot distinguish them; the application avoids the
   case by always filling a speech text (`app/src/core/board-tiles.ts:80`).
6. **The path of a navigation target is written but not read.** The mapping
   document and the code disagree about this (section 3); one of them has to
   change.
7. **The locale of a foreign board is refused by the application.** The
   container carries any locale string, the application accepts only `de-AT`,
   `en`, `fr`, `it` and `es`. A board in another locale is refused with
   `MALFORMED_STRUCTURE`; the rule of the refusal has to be decided.
8. **The provenance register of the shipped artefacts is not published.** The
   documentation map names `docs/05-quality/PROVENANCE-REGISTER.md`
   (`docs/README.md:12`), but that file does not exist in this working copy at
   the time of writing. SEC-01 asks for it before an inclusion, and the wave of
   the register is open.
9. **The artefacts carry no signature and no digest of their own content.**
   See [VERSION-AND-PROVENANCE-TRAILS.md](VERSION-AND-PROVENANCE-TRAILS.md),
   section 5, for what a reader can check today and what is missing.
10. **The licence of OBF and OBZ is open**
    ([OBF-OBZ-MAPPING.md](../02-architecture/OBF-OBZ-MAPPING.md), section
    "Evidence and open points").

## 9. The checks that were run for this document

All commands were run in this working copy on 6 December 2026.

| Command | Result |
| --- | --- |
| `python3 -m unittest discover -s tests` | 64 tests, 0 failures (`tests/test_obf_roundtrip.py` alone: 21 tests, 0 failures) |
| `cd app && npm run test:unit` | 450 tests, 0 failures, 0 skipped |
| `cd app && npm run build` | build succeeded, `dist-app/index.html` 221.77 kB |
| `cd app && npm run test:browser` | 74 checks, 0 failures, exit code 0 |
| `python3 -m scripts.independent to-obf / to-native / to-obz / compare` | the round trips of sections 2 to 5, including the two differences that the comparison named for the empty speech text and for the losses `revision` and `status` |
| `python3 -m scripts.independent inspect` | the content of the written containers, used for the counts of pages, buttons and symbols |
| `cd app && npm run test:unit -- app/tests/exchange/obf.test.ts` | the reader of the application: the mapping, the report of the unsupported fields and every refusal reason |
| the browser checks `INT-02` and `INT-03` of `app/e2e/checks-obz.mjs` and the checks of `app/e2e/checks-obf-export.mjs` | the import path of the application: the package is read, the lost fields are named, the cancel changes nothing, a file that is not a package is refused |
