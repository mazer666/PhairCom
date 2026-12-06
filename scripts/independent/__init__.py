"""Independent reader and writer for OBF and OBZ (INT-01, INT-02).

This program lives outside the application. It is plain Python 3 with the
standard library only, it never imports a part of the application and it
never reaches into the network. It reads and writes the Open Board Format
(OBF) and its package form (OBZ) and it reads the native exchange package
of the application, so that a round trip can be compared with a program
that shares no code with the application.

What this program covers of the published specification
-------------------------------------------------------
The published Open Board Format is documented at openboardformat.org and is
implemented by the reference library open-aac/obf and by the example files
published on that site. The parts of that specification this program
covers are:

* the board model: a board has an id, a name, a locale, a list of buttons
  and a grid layout that places every button in a cell of the grid;
* the button model: a button has an id, a label, a speech text
  ("vocalization" in the published vocabulary), an optional symbol picture
  and an optional navigation target ("load_board");
* the symbol model: a picture is addressed by an id and is stored as a file
  inside the package;
* the package model: an OBZ is a ZIP container that holds one board set and
  all its pictures;
* the reference precedence of a picture (embedded data, then file inside
  the package, then external address) and the rule that an external address
  is never fetched.

What is the profile of this project
-----------------------------------
The published format has more than one container in circulation. The one
that openboardformat.org publishes today stores a board as a JSON document
("format": "open-board-0.1") and a package as a ZIP with a "manifest.json".
The variant that the milestone of this wave names stores a board as a ZIP
container with a "metadata.json" whose "format" is the number 1, with the
pages of a board and the pictures of the symbols inside the container.

This program implements the second variant, because the milestone asks for
the ZIP container with "metadata.json" (format 1), the pictures of the
symbols and the grid layout of the pages of an OBZ. No normative published
text for that variant was reachable during the work, so the part of the
container that the published text does not describe is the profile of this
project and is marked as such in "docs/02-architecture/OBF-OBZ-MAPPING.md"
and in "scripts/independent/README.md". The field names of the board, the
buttons, the grid and the pictures follow the published vocabulary, so a
document of the published dialect can be mapped field by field.

Modules
-------
* profile: the constants of the profile.
* document: the data model of a board document.
* metadata: the conversion between the data model and "metadata.json".
* archive: the ZIP container of OBF and OBZ.
* native: the native exchange package of the application.
* mapping: the mapping between the native package and the OBF documents.
* compare: the comparison of two boards after a round trip.
* cli: the command line of the program.
"""

from .archive import ObfError, read_obf, read_obz, write_obf, write_obz
from .compare import compare_boards
from .document import Button, Document, Page, Symbol
from .mapping import board_to_document, boards_to_package, document_to_board, package_to_boards
from .native import NativeError, read_native_board, read_native_package
from .profile import FORMAT_VERSION, GENERATOR

__all__ = [
    "Button",
    "Document",
    "FORMAT_VERSION",
    "GENERATOR",
    "NativeError",
    "ObfError",
    "Page",
    "Symbol",
    "board_to_document",
    "boards_to_package",
    "compare_boards",
    "document_to_board",
    "package_to_boards",
    "read_native_board",
    "read_native_package",
    "read_obf",
    "read_obz",
    "write_obf",
    "write_obz",
]
