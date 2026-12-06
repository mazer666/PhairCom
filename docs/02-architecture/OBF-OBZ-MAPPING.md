# OBF and OBZ mapping

**Requirements:** INT-01, INT-02 (preparation), SEC-01, INT-03.
**Status:** Draft, not approved. The round trip with a second program on
another system is NOT RUN. **Milestone:** M2.

## Purpose

INT-01 asks for a round trip with a second program that reads the format.
INT-02 keeps OBF and OBZ for M2 and asks for an independent program. This
document describes how the format of the application maps to OBF and OBZ,
what the mapping loses, and which part of the mapping is the profile of this
project rather than the published specification.

The reader and writer that implement the mapping live outside the
application, in `scripts/independent`. The native format of M1 stays the
format of the application; the import of the OBF and OBZ files is a
separate path, described in [OBF-OBZ-IMPORT.md](OBF-OBZ-IMPORT.md).

## The published format and the profile of this project

The published Open Board Format is documented at
<https://www.openboardformat.org/>. The reference library
<https://github.com/open-aac/obf> and the example files published on that
site (`simple.obf`, `simple.obz`, `images_and_sounds.obz`) were read
while this document was written. They show a JSON document with
`"format": "open-board-0.1"` for a board and a ZIP container with a
`manifest.json` for a package.

The milestone of this wave names a different container: a ZIP file with a
`metadata.json` whose `format` is the number 1, the pages of a board and
the pictures of the symbols. No normative published text for that variant
was reachable, so this project defines it as its own profile.

| Part | Origin |
| --- | --- |
| Board with id, name, locale, buttons and a grid | published specification |
| Button with id, label, speech text (`vocalization`), picture and navigation target (`load_board`) | published specification |
| Picture with an id, stored as a file inside the package | published specification |
| OBZ as a ZIP container with the boards and their pictures | published specification |
| ZIP container with `metadata.json`, `"format": 1`, `pages` and `symbols/` | profile of this project |
| `ext_phaircom` inside a button | profile of this project |
| Button position as `grid.column` and `grid.row` | profile of this project (the published dialect uses an order matrix) |

The profile is written down in the module `scripts/independent/profile.py`
and in the reader and writer, so that the program and the document cannot
drift apart.

## The mapping

The source is the native format of the application (`phaircom.native`,
version 1, see `app/src/exchange/format.ts`). The target is the profile
above. Every row names the way back, because a round trip is only useful if
the way back exists.

| Native field | OBF or OBZ field | Way back | Note |
| --- | --- | --- | --- |
| `payload.id` | `pages[0].id` | `pages[0].id` | the id of the board |
| `payload.title` | `name` and `pages[0].name` | `pages[0].name` | |
| `payload.locale` | `locale` | `locale` | the locales of the application are a subset of the locales of the format |
| `payload.columns`, `payload.rows` | `pages[0].grid.columns`, `pages[0].grid.rows` | same | the grid of the board |
| `tiles[].id` | `buttons[].id` | `buttons[].id` | the slot id stays stable (COM-02) |
| `tiles[].label` | `buttons[].label` | `buttons[].label` | the caption of the cell |
| `tiles[].speechText` | `buttons[].vocalization` | `buttons[].vocalization` | the spoken text |
| `tiles[].position.row`, `tiles[].position.column` | `buttons[].grid.row`, `buttons[].grid.column` | same | the position in the grid |
| `tiles[].artwork.id`, `tiles[].artwork.version` | `buttons[].ext_phaircom.artwork` and `symbols[].id` / `symbols[].version` | `ext_phaircom.artwork` | the symbol reference |
| `tiles[].artwork` (picture) | `symbols/<id>.<ext>` and `buttons[].symbol` | `symbols/` entry | the picture is written when it is given; the native package holds only the reference |
| `tiles[].hidden` | `buttons[].visible` (inverted) | `buttons[].visible` (inverted) | |
| `tiles[].destinationBoardId` | `buttons[].load_board.id` and `load_board.path` | `load_board.id` | the path is only written when the target board is part of the package |
| `payload.revision` | none | none | lost, see below |
| `payload.status` | none | none | lost, see below |

## Navigation between boards

A cell that opens another board keeps its target only inside a package that
holds that board. An OBF file holds one board, so a target to another board
is written as an id without a path and cannot be opened from the file
alone. An OBZ package holds several boards; the writer gives every target
the path of its document (`documents/<board id>/metadata.json`) and the
reader resolves the path back to the id.

## What is lost

The program names these fields itself (`losses` in
`scripts/independent/mapping.py`), so that a loss is never silent.

| Native field | Why it is lost | What can be done |
| --- | --- | --- |
| `revision` | The format has no counter for a board. | The reader writes 1. A package that is written back does not raise the counter of the application. |
| `status` | The lifecycle of a board (draft, active, discarded) is not part of the format. | The lifecycle stays a matter of the application. |
| `destinationBoardId` in an OBF file | The target board is not part of a single board file. | Use an OBZ package, or keep the navigation inside the application. |
| The picture of a symbol | The native package holds only a reference to the artwork, not the picture. | The writer takes the pictures from a folder; the application can hand them over in a later milestone. |
| Search variants, licence, provenance, review state of a symbol | These belong to the symbol pack, not to the board. | They travel with the pack, not with the board. |

## Security boundary (SEC-01, INT-03)

The rules of the application stay as they are and are not weakened by this
wave.

* The application refuses a package with active content or an external
  address; the browser check shows that the refusal still works.
* The independent program never fetches anything. A picture is read only
  from inside the container, and a name that leaves the container is
  refused.
* The program writes no file of the application and holds no cloud access
  and no telemetry.

## How the round trip is checked

```
cd app && npm run build && npm run test:browser
cd .. && python3 -m unittest discover -s tests
```

The browser check writes the package of the application to `app/build`.
The test reads it with the independent program and compares the round trip
field by field: board, grid, cells, captions, spoken texts, symbol ids and
positions.

## The reader inside the application

The reader that takes an OBF file or an OBZ package into the application
is described in [OBF-OBZ-IMPORT.md](OBF-OBZ-IMPORT.md). It uses the same
profile and the same field names as this document, so that a round trip
compares field by field.

## The writer inside the application

The writer that takes a board of the application into an OBF file or an OBZ package is described in [OBF-OBZ-EXPORT.md](OBF-OBZ-EXPORT.md). It uses the same profile and the same field names as this document.

## Evidence and open points

* The mapping is implemented in `scripts/independent` and checked by
  `tests/test_obf_roundtrip.py`.
* The browser check is `app/e2e/checks-exchange.mjs`.
* The reader of the application is in `app/src/exchange/obf`, checked by
  the unit tests of the application.
* NOT RUN: the round trip with a second program on another system, and the
  acceptance of the common foundation.
* OPEN: the choice of the independent program of M2, the licensing of OBF
  and OBZ, and the rules for the fields that cannot be represented.
