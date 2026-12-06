"""The conversion between the data model and the "metadata.json".

The metadata document follows the profile of this project: the number 1 as
format, the pages of the board with their grid and their buttons, and the
symbols of the container. Fields that the published format does not know
are written into the project extension of the button.
"""

from .document import Button, Document, Page, Symbol
from .profile import EXTENSION_KEY, FORMAT_VERSION, GENERATOR, SUPPORTED_FORMAT_VERSIONS


class MetadataError(Exception):
    """A metadata document that this program does not accept."""


def _require(mapping: dict, key: str, kind: type, where: str):
    """One required field of the metadata document."""
    if key not in mapping:
        raise MetadataError(f"{where} misses the field \"{key}\".")
    value = mapping[key]
    if isinstance(value, bool) or not isinstance(value, kind):
        raise MetadataError(f"{where} has the wrong type in the field \"{key}\".")
    return value


def symbol_to_metadata(symbol: Symbol) -> dict:
    """One symbol of the document as the metadata of the container."""
    entry = {"id": symbol.id, "version": symbol.version, "file": symbol.file}
    if symbol.content_type:
        entry["content_type"] = symbol.content_type
    return entry


def symbol_from_metadata(entry: dict, where: str) -> Symbol:
    """One symbol of the metadata document."""
    return Symbol(
        id=_require(entry, "id", str, where),
        version=str(entry.get("version", "")),
        file=str(entry.get("file", "")),
        content_type=str(entry.get("content_type", "image/svg+xml")),
    )


def button_to_metadata(button: Button) -> dict:
    """One button of the page as the metadata of the container."""
    entry = {
        "id": button.id,
        "label": button.label,
        "vocalization": button.vocalization,
        "grid": {"column": button.column, "row": button.row},
        "visible": button.visible,
    }
    if button.symbol:
        entry["symbol"] = button.symbol
    if button.load_board:
        entry["load_board"] = dict(button.load_board)
    extension = {}
    if button.artwork:
        extension["artwork"] = dict(button.artwork)
    if extension:
        entry[EXTENSION_KEY] = extension
    return entry


def button_from_metadata(entry: dict, where: str) -> Button:
    """One button of the metadata document."""
    grid = entry.get("grid", {})
    if not isinstance(grid, dict):
        raise MetadataError(f"{where} has a malformed grid.")
    extension = entry.get(EXTENSION_KEY, {})
    if not isinstance(extension, dict):
        extension = {}
    load_board = entry.get("load_board")
    if load_board is not None and not isinstance(load_board, dict):
        raise MetadataError(f"{where} has a malformed navigation target.")
    artwork = extension.get("artwork")
    if artwork is not None and not isinstance(artwork, dict):
        artwork = None
    return Button(
        id=_require(entry, "id", str, where),
        label=str(entry.get("label", "")),
        vocalization=str(entry.get("vocalization", "")),
        symbol=str(entry.get("symbol", "")),
        column=int(grid.get("column", 0)),
        row=int(grid.get("row", 0)),
        visible=bool(entry.get("visible", True)),
        load_board=dict(load_board) if load_board else None,
        artwork=dict(artwork) if artwork else None,
    )


def page_to_metadata(page: Page) -> dict:
    """One page of the document as the metadata of the container."""
    return {
        "id": page.id,
        "name": page.name,
        "grid": {"columns": page.columns, "rows": page.rows},
        "buttons": [button_to_metadata(button) for button in page.buttons],
    }


def page_from_metadata(entry: dict, where: str) -> Page:
    """One page of the metadata document."""
    grid = entry.get("grid", {})
    if not isinstance(grid, dict):
        raise MetadataError(f"{where} has a malformed grid.")
    buttons = entry.get("buttons", [])
    if not isinstance(buttons, list):
        raise MetadataError(f"{where} has a malformed list of buttons.")
    return Page(
        id=_require(entry, "id", str, where),
        name=str(entry.get("name", "")),
        columns=int(grid.get("columns", 1)),
        rows=int(grid.get("rows", 1)),
        buttons=[button_from_metadata(item, f"{where}.buttons[{index}]") for index, item in enumerate(buttons)],
    )


def to_metadata(document: Document) -> dict:
    """The data model as the metadata document of the container."""
    return {
        "format": FORMAT_VERSION,
        "generator": document.generator or GENERATOR,
        "created": document.created,
        "locale": document.locale,
        "name": document.name,
        "pages": [page_to_metadata(page) for page in document.pages],
        "symbols": [symbol_to_metadata(symbol) for symbol in document.symbols],
    }


def from_metadata(entry: dict) -> Document:
    """The metadata document as the data model."""
    if not isinstance(entry, dict):
        raise MetadataError("The metadata document is no object.")
    version = _require(entry, "format", int, "The metadata document")
    if version not in SUPPORTED_FORMAT_VERSIONS:
        raise MetadataError(f"The format version {version} is not supported.")
    pages = entry.get("pages", [])
    symbols = entry.get("symbols", [])
    if not isinstance(pages, list) or not isinstance(symbols, list):
        raise MetadataError("The metadata document has a malformed list.")
    return Document(
        name=str(entry.get("name", "")),
        locale=str(entry.get("locale", "")),
        created=str(entry.get("created", "")),
        generator=str(entry.get("generator", GENERATOR)),
        pages=[page_from_metadata(item, f"pages[{index}]") for index, item in enumerate(pages)],
        symbols=[symbol_from_metadata(item, f"symbols[{index}]") for index, item in enumerate(symbols)],
    )
