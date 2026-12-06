"""The ZIP container of OBF and OBZ.

An OBF file is a ZIP container with the metadata document and the pictures
of the symbols. An OBZ file is a ZIP container with the metadata document of
the first board, the metadata documents of the further boards under the
folder "documents" and the pictures of the symbols. The pictures are read
as bytes and never as an address, so the program never reaches into the
network (SEC-01).
"""

import json
import zipfile

from .document import Document
from .metadata import MetadataError, from_metadata, to_metadata
from .profile import DOCUMENTS_DIR, METADATA_NAME, SYMBOLS_DIR


class ObfError(Exception):
    """A container that this program does not accept."""


class Package:
    """A board set: the first board, the further boards and the pictures."""

    def __init__(self, root: Document, documents: dict | None = None, images: dict | None = None):
        self.root = root
        self.documents = documents or {}
        self.images = images or {}


def _safe_name(name: str) -> str:
    """A name inside the container that cannot leave the container."""
    if name.startswith("/") or ".." in name.split("/"):
        raise ObfError(f"The container holds the unsafe name \"{name}\".")
    return name


def read_entries(path: str) -> dict:
    """Every file of the container as bytes."""
    try:
        with zipfile.ZipFile(path) as archive:
            entries = {}
            for info in archive.infolist():
                if info.is_dir():
                    continue
                name = _safe_name(info.filename)
                entries[name] = archive.read(info.filename)
            return entries
    except zipfile.BadZipFile as error:
        raise ObfError(f"The file is not a valid container: {error}") from error


def write_entries(path: str, entries: dict) -> None:
    """Write the files of a container."""
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as archive:
        for name in sorted(entries):
            archive.writestr(name, entries[name])


def _document_bytes(document: Document) -> bytes:
    """The metadata document as bytes."""
    return json.dumps(to_metadata(document), ensure_ascii=False, indent=2).encode("utf-8")


def _document_from_bytes(data: bytes) -> Document:
    """The metadata document from bytes."""
    try:
        entry = json.loads(data.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError) as error:
        raise MetadataError(f"The metadata document is not valid JSON: {error}") from error
    return from_metadata(entry)


def read_obf(path: str) -> Package:
    """Read an OBF file: one board and the pictures of its symbols."""
    entries = read_entries(path)
    if METADATA_NAME not in entries:
        raise ObfError(f"The container has no \"{METADATA_NAME}\".")
    images = {name: data for name, data in entries.items() if name.startswith(SYMBOLS_DIR + "/")}
    return Package(_document_from_bytes(entries[METADATA_NAME]), {}, images)


def write_obf(path: str, document: Document, images: dict | None = None) -> list:
    """Write an OBF file and name the symbol pictures that are missing."""
    entries = {METADATA_NAME: _document_bytes(document)}
    for name, data in (images or {}).items():
        entries[name] = data
    missing = [symbol.file for symbol in document.symbols if symbol.file and symbol.file not in entries]
    write_entries(path, entries)
    return missing


def document_name(board_id: str) -> str:
    """The name of the metadata document of a board inside a package."""
    safe = board_id.replace("/", "-").replace("\\", "-")
    return f"{DOCUMENTS_DIR}/{safe}/{METADATA_NAME}"


def read_obz(path: str) -> Package:
    """Read an OBZ file: the first board, the further boards and the pictures."""
    entries = read_entries(path)
    if METADATA_NAME not in entries:
        raise ObfError(f"The container has no \"{METADATA_NAME}\".")
    root = _document_from_bytes(entries[METADATA_NAME])
    documents = {}
    for name in sorted(entries):
        if not name.startswith(DOCUMENTS_DIR + "/") or not name.endswith("/" + METADATA_NAME):
            continue
        documents[name] = _document_from_bytes(entries[name])
    images = {name: data for name, data in entries.items() if name.startswith(SYMBOLS_DIR + "/")}
    return Package(root, documents, images)


def write_obz(path: str, package: Package) -> list:
    """Write an OBZ file and name the symbol pictures that are missing."""
    entries = {METADATA_NAME: _document_bytes(package.root)}
    for name, document in package.documents.items():
        entries[name] = _document_bytes(document)
    for name, data in package.images.items():
        entries[name] = data
    missing = []
    for document in [package.root, *package.documents.values()]:
        missing.extend(symbol.file for symbol in document.symbols if symbol.file and symbol.file not in entries)
    write_entries(path, entries)
    return missing
