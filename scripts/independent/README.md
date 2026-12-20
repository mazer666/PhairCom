# Independent program for OBF and OBZ

This program reads and writes the Open Board Format (OBF) and its package
form (OBZ). It lives outside the application: it is plain Python 3 with the
standard library only, it imports no part of the application, it never
reaches into the network and it changes no file of the application.

The purpose is the preparation of INT-02. A round trip can only be compared
with a program that shares no code with the application, so that a fault
cannot hide in a common helper.

## What it does

* reads a native package of the application (`phaircom.native`, version 1)
  and writes it as an OBF file or as an OBZ package;
* reads a native package of a routine, writes it back and compares it with
  another routine, so that the state of a routine travels to a second program;
* reads an OBF file or an OBZ package and writes it back as a native package;
* compares two boards and names every difference, including the fields that
  the format cannot carry;
* names the fields that the format cannot carry, so that a loss is never
  silent.

## Usage

```
python3 -m scripts.independent inspect FILE
python3 -m scripts.independent to-obf INPUT.phy OUTPUT.obf [--images DIR]
python3 -m scripts.independent to-obz OUTPUT.obz INPUT.phy [INPUT.phy ...]
python3 -m scripts.independent to-native INPUT.obf OUTPUT.phy
python3 -m scripts.independent compare FIRST SECOND [--all-fields]
```

The program is run from the root of the repository. The folder given with
`--images` holds the pictures of the symbols; the name of a file without its
extension is the id of the symbol.

`inspect` names the kind of the content of a package: a board, a routine or a
symbol pack. `compare` compares two packages of the same kind and refuses two
packages of different kinds with the reason `UNKNOWN_KIND`.

## The published specification and the profile of this project

The published Open Board Format is documented at
<https://www.openboardformat.org/> and is implemented by the reference
library <https://github.com/open-aac/obf> and by the example files published
on that site (`simple.obf`, `simple.obz` and further examples).

Covered from the published specification:

* the board model: id, name, locale, buttons and a grid layout;
* the button model: id, label, speech text (`vocalization`), an optional
  picture and an optional navigation target (`load_board`);
* the symbol model: a picture has an id and is stored as a file inside the
  package;
* the package model: an OBZ is a ZIP container that holds the boards and
  their pictures;
* the reference precedence of a picture and the rule that an external
  address is never fetched.

The profile of this project: the container is a ZIP file with a
`metadata.json` whose `format` is the number 1, the pages of a board with
their grid and their buttons, and the pictures of the symbols under
`symbols/`. The example files of openboardformat.org use a JSON document
with `"format": "open-board-0.1"` and a `manifest.json` for the package,
and no normative published text for the container of this profile was
reachable while the work was done. The field names of the board, the
buttons, the grid and the pictures follow the published vocabulary, so a
document of the published dialect can be mapped field by field. The
difference is written down in
[docs/02-architecture/OBF-OBZ-MAPPING.md](../../docs/02-architecture/OBF-OBZ-MAPPING.md).

## Limits

* The program reads the board, the routine and the symbol pack payload of the
  native format. The container of OBF and OBZ carries boards only, so a routine
  loses its state and its revision on that way; the loss is named in
  [docs/05-quality/INTEROPERABILITY-MATRIX.md](../../docs/05-quality/INTEROPERABILITY-MATRIX.md).
* The program does not read the JSON dialect of openboardformat.org
  (`"format": "open-board-0.1"`); it reads the container of the profile.
* The program never renders a symbol picture. A picture of a symbol is
  written only when it is given as a file.
