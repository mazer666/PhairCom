"""The command line of the independent program.

Usage:
    python3 -m scripts.independent inspect FILE
    python3 -m scripts.independent to-obf INPUT.phy OUTPUT.obf [--images DIR]
    python3 -m scripts.independent to-obz OUTPUT.obz INPUT.phy [INPUT.phy ...]
    python3 -m scripts.independent to-native INPUT.obf OUTPUT.phy
    python3 -m scripts.independent compare FIRST SECOND [--all-fields]

The program reads and writes files only. It never reaches into the network.
"""

import argparse
import json
import os
import sys

from .archive import read_obf, read_obz, write_obf, write_obz
from .compare import compare_boards, compare_routines
from .mapping import boards_to_package, document_to_board, losses
from .native import (
    NativeError,
    read_native_board_file,
    read_native_package_file,
    write_native_board,
)


def load_board(path: str) -> dict:
    """The board of a file, no matter whether it is a native package or a document."""
    if path.endswith(".obf"):
        return document_to_board(read_obf(path).root)
    if path.endswith(".obz"):
        return document_to_board(read_obz(path).root)
    return read_native_board_file(path)


def load_images(directory: str) -> dict:
    """The pictures of a folder, addressed by the name of the file."""
    images = {}
    for name in sorted(os.listdir(directory)):
        path = os.path.join(directory, name)
        if not os.path.isfile(path):
            continue
        with open(path, "rb") as handle:
            images[os.path.splitext(name)[0]] = handle.read()
    return images


def describe(path: str) -> dict:
    """A short description of a file for the command line."""
    if path.endswith(".obz"):
        package = read_obz(path)
        documents = [package.root, *package.documents.values()]
    elif path.endswith(".obf"):
        package = read_obf(path)
        documents = [package.root]
    else:
        return describe_native(path)
    boards = []
    for document in documents:
        for page in document.pages:
            boards.append(
                {
                    "id": page.id,
                    "name": page.name,
                    "grid": {"columns": page.columns, "rows": page.rows},
                    "buttons": len(page.buttons),
                }
            )
    return {
        "kind": "open-board-format",
        "boards": len(boards),
        "symbols": len(documents[0].symbols) if documents else 0,
        "pages": boards,
    }


def describe_native(path: str) -> dict:
    """A short description of a package of the application."""
    envelope = read_native_package_file(path)
    kind = envelope["kind"]
    payload = envelope["payload"]
    described = {"kind": "phaircom.native", "content": kind}
    if kind == "board":
        described.update(
            {
                "boards": 1,
                "title": payload.get("title", ""),
                "locale": payload.get("locale", ""),
                "tiles": len(payload.get("tiles", [])),
                "status": payload.get("status", ""),
            }
        )
    elif kind == "routine":
        described.update(
            {
                "routines": 1,
                "title": payload.get("title", ""),
                "locale": payload.get("locale", ""),
                "steps": len(payload.get("steps", [])),
                "status": payload.get("status", ""),
            }
        )
    else:
        described.update({"concepts": len(payload.get("concepts", []))})
    return described


def command_inspect(args: argparse.Namespace) -> int:
    """Name the content of a file."""
    print(json.dumps(describe(args.file), ensure_ascii=False, indent=2))
    return 0


def command_to_obf(args: argparse.Namespace) -> int:
    """Write a native package as an OBF file."""
    board = read_native_board_file(args.input)
    images = load_images(args.images) if args.images else {}
    document = boards_to_package([board], images).root
    missing = write_obf(args.output, document, _images_of(document, images))
    print(f"written {args.output}")
    for name in missing:
        print(f"missing picture: {name}")
    return 0


def _images_of(document, images: dict) -> dict:
    """The pictures of the symbols that the document refers to."""
    wanted = {symbol.file for symbol in document.symbols if symbol.file}
    result = {}
    for symbol in document.symbols:
        data = images.get(symbol.id)
        if symbol.file in wanted and data is not None:
            result[symbol.file] = data
    return result


def command_to_obz(args: argparse.Namespace) -> int:
    """Write native packages as an OBZ file."""
    boards = [read_native_board_file(path) for path in args.inputs]
    package = boards_to_package(boards)
    missing = write_obz(args.output, package)
    print(f"written {args.output}")
    for name in missing:
        print(f"missing picture: {name}")
    return 0


def command_to_native(args: argparse.Namespace) -> int:
    """Write a board document as a native package."""
    board = load_board(args.input)
    write_native_board(board, args.output)
    print(f"written {args.output}")
    for name in losses(board):
        print(f"not representable in the format: {name}")
    return 0


def compare_packages(first: str, second: str, include_losses: bool = False) -> list:
    """Every difference between two packages of the application."""
    one = read_native_package_file(first)
    two = read_native_package_file(second)
    if one["kind"] != two["kind"]:
        raise NativeError(
            "UNKNOWN_KIND",
            f"The packages hold different content: {one['kind']} and {two['kind']}.",
        )
    if one["kind"] == "routine":
        return compare_routines(one["payload"], two["payload"])
    return compare_boards(one["payload"], two["payload"], include_losses=include_losses)


def command_compare(args: argparse.Namespace) -> int:
    """Compare two packages and name every difference."""
    differences = compare_packages(args.first, args.second, include_losses=args.all_fields)
    for name in differences:
        print(name)
    print(f"{len(differences)} differences")
    return 1 if differences else 0


def build_parser() -> argparse.ArgumentParser:
    """The command line of the program."""
    parser = argparse.ArgumentParser(description="Independent reader and writer for OBF and OBZ.")
    commands = parser.add_subparsers(dest="command", required=True)
    inspect = commands.add_parser("inspect", help="name the content of a file")
    inspect.add_argument("file")
    inspect.set_defaults(run=command_inspect)
    to_obf = commands.add_parser("to-obf", help="write a native package as an OBF file")
    to_obf.add_argument("input")
    to_obf.add_argument("output")
    to_obf.add_argument("--images", help="folder with the pictures of the symbols")
    to_obf.set_defaults(run=command_to_obf)
    to_obz = commands.add_parser("to-obz", help="write native packages as an OBZ file")
    to_obz.add_argument("output")
    to_obz.add_argument("inputs", nargs="+")
    to_obz.set_defaults(run=command_to_obz)
    to_native = commands.add_parser("to-native", help="write a board document as a native package")
    to_native.add_argument("input")
    to_native.add_argument("output")
    to_native.set_defaults(run=command_to_native)
    compare = commands.add_parser("compare", help="compare two packages")
    compare.add_argument("first")
    compare.add_argument("second")
    compare.add_argument("--all-fields", action="store_true", help="also compare the fields the format cannot carry")
    compare.set_defaults(run=command_compare)
    return parser


def main(argv: list | None = None) -> int:
    """Run the command line."""
    parser = build_parser()
    args = parser.parse_args(argv)
    try:
        return args.run(args)
    except (OSError, ValueError) as error:
        print(f"error: {error}", file=sys.stderr)
        return 2
