# OBF and OBZ import in the application

**Requirements:** INT-02, INT-03, SEC-01.
**Status:** Draft, not approved. The browser check of the import is NOT
RUN; the team lead wires it (see the wiring note below).

## Purpose

INT-02 asks for the exchange of OBF files and OBZ packages with an
independent program. INT-03 asks for a complete check before anything is
written, a stated reason for every refusal and a warning about the fields
that cannot be represented, with a safe cancellation.

The independent program that reads and writes the format lives outside the
application, in `scripts/independent`. This document describes the other
half: the reader inside the application, which takes the bytes of a file
and gives back the boards of the package or a refusal with a named reason.

## The container in the browser

The application has no server and may not need one, so the container is
read in the browser:

| Part | How | Limit |
| --- | --- | --- |
| The ZIP container | parsed by the application (`app/src/exchange/obf/zip.ts`) | the end of central directory record, the central directory and the local file header of an entry |
| The compression | a small own decoder for raw DEFLATE (`app/src/exchange/obf/inflate.ts`, `inflate-bits.ts`) | stored, fixed and dynamic Huffman blocks; no multi-part stream |
| The size | bounded before and after the unpacking | 8 MB per file, 8 MB per entry, 24 MB in total, 512 entries |

The decision about the compression is recorded here, because it is a
decision of the browser profile:

- The browser has no API that reads a ZIP file, so the container is parsed
  by the application.
- The browser has `DecompressionStream`, but its format `deflate-raw`
  exists only in newer engines (Chrome 112+, Firefox 113+, Safari 16.4+)
  and the API is asynchronous only. The own decoder keeps the reader
  synchronous, free of a runtime dependency and usable in every engine of
  the pilot profile.
- The decoder is verified against the compression of Node (`zlib`) in the
  unit tests of the application.

## What the reader does

1. `planObzImport` reads the container and checks it completely
   (`import.ts`, `zip.ts`, `crc.ts`).
2. `readMetadata` reads `metadata.json` into the document model
   (`document.ts`): the pages with their grid, the buttons with `label`,
   `vocalization`, `visible`, `load_board` and the project extension
   `ext_phaircom`, and the symbols with their picture file.
3. `checkPicture` checks the content type of every picture and refuses a
   picture with a script or an external address (SEC-01) (`picture.ts`).
4. `mapDocuments` maps the documents into the boards of the application
   and collects the report of the fields that the profile cannot carry
   (`mapping.ts`, `report.ts`).
5. `applyObzPlan` puts the boards into the state; `adoptObzPackage`
   holds both steps together and asks for the confirmation
   (`adopt.ts`). These are the only steps that change something.

The constants of the profile live in `profile.ts`, the reasons of a
refusal in `refusal.ts`.

## The report of the fields that cannot be carried

The report is shown before anything is imported. The names of the fields
are the ones of `app/src/exchange/obf/report.ts`. The check of the symbol
references needs a resolver for the installation; without it the symbols
of the package are not checked, because the package carries only the
reference and not the picture.

| Name | Why the field is lost | What the import does |
| --- | --- | --- |
| `REVISION` | the format has no counter for a board | the imported board starts at 1 |
| `STATUS` | the lifecycle of a board is not part of the format | the imported board starts as a draft |
| `LOCALE` | the locales of the application are a subset of the locales of the format | the language of the app is used |
| `TILE_ID` | the cell id of the app is derived from the row and the column | the cell gets the id of its position |
| `FURTHER_PAGES` | a board of the application has one grid | only the first page of a document is imported |
| `SYMBOL_PICTURE` | the picture of a symbol belongs to the symbol catalogue | only the symbol reference is kept |
| `SYMBOL_METADATA` | search variants, licence, provenance and review state belong to the symbol catalogue | they are not imported |
| `ARTWORK_MISSING` | the symbol of a cell is not part of the installation | the cell shows its text until the symbol is there |
| `NAVIGATION_TARGET` | a target outside the package cannot be opened | the link is kept and named |

## The refusals

Every refusal has a code and a sentence in plain words:

| Code | When |
| --- | --- |
| `NOT_A_ZIP` | the file is no ZIP container |
| `MISSING_METADATA` | the container holds no `metadata.json` |
| `MALFORMED_METADATA` | the metadata document is no valid JSON or no object |
| `UNSUPPORTED_FORMAT_VERSION` | the metadata document names another version than 1 |
| `CELL_OUTSIDE_GRID` | a field of a page lies outside the grid of the page |
| `DUPLICATE_CELL` | two fields of a page lie on the same cell |
| `UNSUPPORTED_CONTENT_TYPE` | a picture has a content type the application cannot show |
| `ACTIVE_CONTENT` | a picture holds a script or an external address |
| `PACKAGE_TOO_LARGE` | the file, an entry or the content is bigger than allowed |
| `DAMAGED_CONTAINER` | the container or one of its entries is damaged |
| `UNSUPPORTED_COMPRESSION` | the container uses ZIP64 or a method the reader does not read |
| `UNSAFE_NAME` | a name of the container leaves the container |

A refused import changes nothing: the plan is not created, the state stays
as it was and no second attempt happens on its own (INT-03).

## The wiring in the interface

The steps the team lead needs are written down in
`app/src/exchange/obf/WIRING.md`. The pieces are:

- `app/src/exchange/obf/` — the reader, without DOM and without a
  dependency.
- `app/src/ui/obz-import-preview.ts` — the confirmation: the text of the
  report and the two options, with the labels of the text catalogue.

## Evidence and open points

- The unit tests are in `app/tests/exchange/obf-read.test.ts`,
  `app/tests/exchange/obf-zip.test.ts`, `app/tests/exchange/obf-picture.test.ts`
  and `app/tests/ui/obz-import-preview.test.ts`.
- The binary fixtures in `app/tests/fixtures` were written by the
  independent program of the repository, not by hand.
- NOT RUN: the browser check of the import, and the round trip with a
  second program on another system.
- OPEN: the choice of the independent program of M2 (INT-02), the
  licensing of OBF and OBZ, and whether the pictures of the symbols should
  travel into the symbol catalogue of the application.
