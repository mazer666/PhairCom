"""The data model of a board document in the PhairCom profile.

The model holds one document: a name, a locale, the pages of the board and
the symbols that the pages refer to. The conversion to and from the
"metadata.json" of the container lives in the module "metadata".
"""

from dataclasses import dataclass, field

from .profile import GENERATOR


@dataclass
class Symbol:
    """A picture of a symbol that a button can show."""

    id: str
    version: str = ""
    file: str = ""
    content_type: str = "image/svg+xml"


@dataclass
class Button:
    """A cell of the grid with its text, its speech text and its picture."""

    id: str
    label: str = ""
    vocalization: str = ""
    symbol: str = ""
    column: int = 0
    row: int = 0
    visible: bool = True
    load_board: dict | None = None
    artwork: dict | None = None


@dataclass
class Page:
    """A page of a document with its grid and its buttons."""

    id: str
    name: str = ""
    columns: int = 1
    rows: int = 1
    buttons: list[Button] = field(default_factory=list)


@dataclass
class Document:
    """A board document: the pages of a board and the symbols they use."""

    name: str = ""
    locale: str = "de-AT"
    pages: list[Page] = field(default_factory=list)
    symbols: list[Symbol] = field(default_factory=list)
    created: str = ""
    generator: str = GENERATOR

    def page_of(self, board_id: str) -> Page | None:
        """The page that carries the board with the given id."""
        for page in self.pages:
            if page.id == board_id:
                return page
        return None
