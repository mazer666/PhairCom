# OBF and OBZ export in the application

**Requirements:** INT-02, INT-03, SEC-01.
**Status:** Draft, not approved. The round trip with a second program on
another system is NOT RUN. **Milestone:** M2.

## Purpose

INT-02 asks for the exchange of OBF files and OBZ packages with an
independent program. The import of these files is described in
[OBF-OBZ-IMPORT.md](OBF-OBZ-IMPORT.md); this document describes the other
half: the writer inside the application, which takes the state of the
application and gives back a file that another program can read.

Without the writer a person who only has the application cannot hand a
board over: the application writes only its native envelope
`phaircom.native`, version 1.

The writer uses the profile of this project and the same field names as the
reader, so that a round trip compares field by field. The mapping itself is
described in [OBF-OBZ-MAPPING.md](OBF-OBZ-MAPPING.md).

## The parts of the writer

The writer lives in `app/src/exchange/obf` and is free of DOM, storage and
network (SEC-01):

| Module | What it does |
| --- | --- |
| `write.ts` | takes the board of the application into the document model of the profile: the page with its grid, the buttons with their label, their spoken text, their position, their symbol reference and their navigation target |
| `pictures.ts` | builds the picture of a symbol from the drawing of the installation and checks it with the picture handling of the reader |
| `container.ts` | writes the `metadata.json` and the ZIP container |
| `export.ts` | gives back the bytes of the file, the name of the file and the report of the fields that the profile cannot carry |
| `export-report.ts` | names those fields |

The ZIP writer of the export module (`app/src/export/zip.ts`) is reused, so
the container holds no dependency of its own. The entries are stored without
compression; every reader of the ZIP format understands that.

The public API of the writer:

```
writeObfFile(board, options)   // one board, the pictures of its symbols
writeObzFile(board, boards, options)  // the board, the boards it opens, the pictures
```

Both give back `{ bytes, fileName, report, boardIds }`.

## The mapping of the export

The source is the native format of the application, the target is the
profile of this project.

| Native field | Field of the file | Way back |
| --- | --- | --- |
| `payload.id` | `pages[0].id` | the id of the board |
| `payload.title` | `name` and `pages[0].name` | `pages[0].name` |
| `payload.locale` | `locale` | `locale` |
| `payload.columns`, `payload.rows` | `pages[0].grid.columns`, `pages[0].grid.rows` | the same |
| `tiles[].id` | `buttons[].id` | the id of the position of the cell |
| `tiles[].label` | `buttons[].label` | `buttons[].label` |
| `tiles[].speechText` | `buttons[].vocalization` | `buttons[].vocalization` |
| `tiles[].position.row`, `tiles[].position.column` | `buttons[].grid.row`, `buttons[].grid.column` | the same |
| `tiles[].artwork.id`, `tiles[].artwork.version` | `buttons[].ext_phaircom.artwork` and `symbols[]` | `ext_phaircom.artwork` |
| `tiles[].hidden` | `buttons[].visible` (inverted) | `buttons[].visible` (inverted) |
| `tiles[].destinationBoardId` | `buttons[].load_board.id` and `load_board.path` | `load_board.id` |
| `payload.revision` | none | none, see the report |
| `payload.status` | none | none, see the report |

A cell without a spoken text is written with its caption as the spoken
text; the format has one field for it. A cell that speaks and opens a board
keeps both.

## The package and the navigation

An OBF file holds one board. A target to another board is written as an id
without a path and cannot be opened from the file alone; the report names
it.

An OBZ package holds the board, the boards it opens directly or through
another board and the pictures of their symbols. Every target that is part
of the package gets the path of its document
(`documents/<id>/metadata.json`, and `metadata.json` for the board in the
root), so the reader resolves the path back to the id.

## The report of the fields that cannot be carried

The report uses the names of the report of the import
(`app/src/exchange/obf/report.ts`), so that both directions name a field
the same way. The wording differs, because the direction differs: the
import says what happens to a field that is read, the export says what
happens to a field that is written.

| Name | When the export names it |
| --- | --- |
| `REVISION` | always: the format has no counter for a board |
| `STATUS` | always: the lifecycle of a board is not part of the format |
| `LOCALE` | the language of the board is not one the app offers |
| `TILE_ID` | the id of the cell does not follow the scheme of the positions |
| `FURTHER_PAGES` | the document holds more than one page (a board of the app has one grid) |
| `SYMBOL_PICTURE` | the board uses symbols: the pictures are in the file but are not taken over into the symbol catalogue |
| `SYMBOL_METADATA` | the board uses symbols: search variants, licence, provenance and review state belong to the symbol catalogue |
| `ARTWORK_MISSING` | the installation has no drawing for the symbol of a cell |
| `NAVIGATION_TARGET` | the target board is not part of the file |

The report is shown with the notice after the file is written, so that
nothing is dropped silently (INT-03).

## The wiring in the interface

The two buttons stand next to the export of the native package, in the
section "Ausgabe, Druck und Daten" of the preparation workspace:

| Button | German | English |
| --- | --- | --- |
| `#export-obf` | Tafel als OBF-Datei exportieren | Export the board as an OBF file |
| `#export-obz` | Tafel als OBZ-Paket exportieren | Export the board as an OBZ package |

The texts come from the text catalogue of the interface
(`app/src/ui/texts.ts`); the module `app/src/ui/obf-export.ts` owns the
buttons, the download and the notice.

## Evidence and open points

* The unit tests are in `app/tests/exchange/obf-export.test.ts`.
* The browser checks are in `app/e2e/checks-obf-export.mjs`; they write the
  file into `app/build` and read it back with the import of the application.
* The independent program of the repository reads the file that the
  application has written; the check is in
  `tests/test_exchange_independence.py` (class `AppExportTest`).
* NOT RUN: the round trip with a second program on another system, and the
  acceptance of the common foundation.
* OPEN: the choice of the independent program of M2, the licensing of OBF
  and OBZ, and whether the pictures of the symbols should travel into the
  symbol catalogue of the application.
