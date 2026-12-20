"""The native exchange package of the application (phaircom.native, version 1).

The program reads the package of the application without using a part of the
application: the envelope is plain JSON and its fields are documented in
"app/src/exchange/format.ts". A package that is not valid is refused with a
code and a reason, never with an exception that is not named.
"""

import json

NATIVE_FORMAT_ID = "phaircom.native"
NATIVE_FORMAT_VERSION = 1
NATIVE_KINDS = ("board", "routine", "pack")


class NativeError(Exception):
    """A package of the application that this program does not accept."""

    def __init__(self, code: str, reason: str):
        super().__init__(reason)
        self.code = code
        self.reason = reason


def read_native_package(text: str) -> dict:
    """The envelope of a package of the application."""
    try:
        envelope = json.loads(text)
    except json.JSONDecodeError:
        raise NativeError("NOT_JSON", "The file is no valid JSON file.") from None
    if not isinstance(envelope, dict):
        raise NativeError("NOT_AN_OBJECT", "The file holds no JSON object.")
    if envelope.get("format") != NATIVE_FORMAT_ID:
        raise NativeError("UNKNOWN_FORMAT", f"The format \"{envelope.get('format')}\" is unknown.")
    if envelope.get("version") != NATIVE_FORMAT_VERSION:
        raise NativeError("UNSUPPORTED_VERSION", f"The version {envelope.get('version')} is not supported.")
    if envelope.get("kind") not in NATIVE_KINDS:
        raise NativeError("UNKNOWN_KIND", "The field \"kind\" names no known kind of content.")
    if not isinstance(envelope.get("payload"), dict):
        raise NativeError("MALFORMED_STRUCTURE", "The field \"payload\" is missing or no object.")
    return envelope


def read_native_board(text: str) -> dict:
    """The board of a package of the application."""
    envelope = read_native_package(text)
    if envelope["kind"] != "board":
        raise NativeError("UNKNOWN_KIND", "The package holds no board.")
    return envelope["payload"]


def read_native_board_file(path: str) -> dict:
    """The board of a package file of the application."""
    with open(path, "r", encoding="utf-8") as handle:
        return read_native_board(handle.read())


def read_native_routine(text: str) -> dict:
    """The routine of a package of the application."""
    envelope = read_native_package(text)
    if envelope["kind"] != "routine":
        raise NativeError("UNKNOWN_KIND", "The package holds no routine.")
    return envelope["payload"]


def read_native_routine_file(path: str) -> dict:
    """The routine of a package file of the application."""
    with open(path, "r", encoding="utf-8") as handle:
        return read_native_routine(handle.read())


def read_native_package_file(path: str) -> dict:
    """The whole envelope of a package file of the application."""
    with open(path, "r", encoding="utf-8") as handle:
        return read_native_package(handle.read())


def write_native_board(board: dict, path: str, timestamp: str = "") -> None:
    """Write a board as a package of the application."""
    _write_native_package("board", board, path, timestamp)


def write_native_routine(routine: dict, path: str, timestamp: str = "") -> None:
    """Write a routine as a package of the application."""
    _write_native_package("routine", routine, path, timestamp)


def _write_native_package(kind: str, payload: dict, path: str, timestamp: str) -> None:
    """Write one payload as a package of the application."""
    envelope = {
        "format": NATIVE_FORMAT_ID,
        "version": NATIVE_FORMAT_VERSION,
        "kind": kind,
        "payload": payload,
    }
    if timestamp:
        envelope["timestamp"] = timestamp
    with open(path, "w", encoding="utf-8") as handle:
        json.dump(envelope, handle, ensure_ascii=False, indent=2)
        handle.write("\n")
