"""The mapping between the native package of the application and the OBF documents.

The mapping is written down field by field in
"docs/02-architecture/OBF-OBZ-MAPPING.md". The fields that the format does
not know are named by the function "losses", so a round trip never hides a
loss.
"""

from .archive import Package, document_name
from .document import Button, Document, Page, Symbol
from .profile import SYMBOLS_DIR

# Extension of a picture for every content type of the profile.
EXTENSIONS = {
    "image/svg+xml": "svg",
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/gif": "gif",
    "image/webp": "webp",
}


def content_type_of(data: bytes) -> str:
    """The content type of a picture, read from its first bytes."""
    if data.startswith(b"\x89PNG"):
        return "image/png"
    if data.startswith(b"\xff\xd8"):
        return "image/jpeg"
    if data.startswith(b"GIF8"):
        return "image/gif"
    if data.startswith(b"RIFF") and data[8:12] == b"WEBP":
        return "image/webp"
    return "image/svg+xml"


def symbol_file_for(artwork_id: str, content_type: str) -> str:
    """The name of the picture of a symbol inside the container."""
    extension = EXTENSIONS.get(content_type, "svg")
    safe = artwork_id.replace("/", "-")
    return f"{SYMBOLS_DIR}/{safe}.{extension}"


def _button_of(tile: dict) -> Button:
    """One cell of the native format as a button of the profile."""
    position = tile.get("position", {})
    artwork = tile.get("artwork")
    return Button(
        id=str(tile.get("id", "")),
        label=str(tile.get("label", "")),
        vocalization=str(tile.get("speechText", "")),
        column=int(position.get("column", 0)),
        row=int(position.get("row", 0)),
        visible=not bool(tile.get("hidden", False)),
        artwork=dict(artwork) if isinstance(artwork, dict) else None,
        load_board={"id": str(tile["destinationBoardId"])} if tile.get("destinationBoardId") else None,
    )


def board_to_document(board: dict, images: dict | None = None) -> Document:
    """The board of the application as a document of the profile."""
    pictures = images or {}
    symbols: dict = {}
    for tile in board.get("tiles", []):
        artwork = tile.get("artwork")
        if not isinstance(artwork, dict):
            continue
        artwork_id = str(artwork.get("id", ""))
        if not artwork_id or artwork_id in symbols:
            continue
        data = pictures.get(artwork_id)
        file = symbol_file_for(artwork_id, content_type_of(data)) if data is not None else ""
        symbols[artwork_id] = Symbol(id=artwork_id, version=str(artwork.get("version", "")), file=file)
    buttons = []
    for tile in board.get("tiles", []):
        button = _button_of(tile)
        artwork = button.artwork or {}
        symbol = symbols.get(str(artwork.get("id", "")))
        button.symbol = symbol.file if symbol else ""
        buttons.append(button)
    page = Page(
        id=str(board.get("id", "")),
        name=str(board.get("title", "")),
        columns=int(board.get("columns", 1)),
        rows=int(board.get("rows", 1)),
        buttons=buttons,
    )
    return Document(
        name=str(board.get("title", "")),
        locale=str(board.get("locale", "")),
        pages=[page],
        symbols=list(symbols.values()),
    )


def _tile_of(button: Button) -> dict:
    """One button of the profile as a cell of the native format."""
    tile = {
        "id": button.id,
        "label": button.label,
        "position": {"row": button.row, "column": button.column},
    }
    if button.vocalization:
        tile["speechText"] = button.vocalization
    if button.artwork:
        tile["artwork"] = {
            "id": str(button.artwork.get("id", "")),
            "version": str(button.artwork.get("version", "")),
        }
    if not button.visible:
        tile["hidden"] = True
    if button.load_board and button.load_board.get("id"):
        tile["destinationBoardId"] = str(button.load_board["id"])
    return tile


def document_to_board(document: Document) -> dict:
    """A document of the profile as the board of the application."""
    page = document.pages[0] if document.pages else Page(id="")
    board = {
        "id": page.id,
        "title": page.name or document.name,
        "locale": document.locale,
        "columns": page.columns,
        "rows": page.rows,
        "tiles": [_tile_of(button) for button in page.buttons],
        "revision": 1,
    }
    return board


def boards_to_package(boards: list, images: dict | None = None) -> Package:
    """The boards of the application as a package with several documents."""
    if not boards:
        raise ValueError("A package needs at least one board.")
    root = board_to_document(boards[0], images)
    documents = {}
    for board in boards[1:]:
        documents[document_name(str(board.get("id", "")))] = board_to_document(board, images)
    package = Package(root, documents, {})
    _link_navigation(package, {str(board.get("id", "")) for board in boards})
    return package


def _link_navigation(package: Package, board_ids: set) -> None:
    """Give every navigation target the path of its board inside the package."""
    documents = [package.root, *package.documents.values()]
    for document in documents:
        for page in document.pages:
            for button in page.buttons:
                if not button.load_board or not button.load_board.get("id"):
                    continue
                target = str(button.load_board["id"])
                if target in board_ids and target != page.id:
                    button.load_board["path"] = document_name(target)


def package_to_boards(package: Package) -> list:
    """A package with several documents as the boards of the application."""
    boards = [document_to_board(package.root)]
    for document in package.documents.values():
        boards.append(document_to_board(document))
    return boards


def losses(board: dict, package_ids: set | None = None) -> list:
    """The fields of a native board that the format cannot carry."""
    names = ["revision", "status"]
    known = package_ids or {str(board.get("id", ""))}
    for tile in board.get("tiles", []):
        target = tile.get("destinationBoardId")
        if target and str(target) not in known:
            names.append("destinationBoardId")
            break
    return names
