# SPDX-License-Identifier: AGPL-3.0-or-later
"""Round trip of a board through OBF and OBZ (INT-01, INT-02 preparation).

The comparison runs with an independent program outside the application: the
program under "scripts/independent" reads and writes the Open Board Format
and the native package of the application. The test uses a package that the
application itself has written, so the format of the fixture is the format
of the application and not a description of it.
"""
import json
import re
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from scripts.independent.archive import ObfError, read_obf, read_obz, write_obf, write_obz
from scripts.independent.compare import compare_boards
from scripts.independent.mapping import (
    boards_to_package,
    document_to_board,
    losses,
    package_to_boards,
)
from scripts.independent.metadata import MetadataError
from scripts.independent.native import NativeError, read_native_board, read_native_package

FIXTURES = ROOT / "tests" / "fixtures"
BOARD_PACKAGE = FIXTURES / "board-native.json"
CHOICE_PACKAGE = FIXTURES / "board-choice-native.json"
APP_FORMAT = ROOT / "app" / "src" / "exchange" / "format.ts"
# The format is split into small modules; the field tables live in one of them.
APP_FORMAT_MODULES = sorted((ROOT / "app" / "src" / "exchange").glob("format*.ts"))
APP_TYPES = ROOT / "app" / "src" / "core" / "types.ts"
BUILD_FOLDER = ROOT / "app" / "build"

PICTURE = b'<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"></svg>'


def board_of(path: Path) -> dict:
    """The board of a package of the application."""
    return read_native_board(path.read_text(encoding="utf-8"))


class FixtureTest(unittest.TestCase):
    """The fixture is a package that the application has written."""

    def test_the_fixture_is_a_package_of_the_application(self):
        envelope = read_native_package(BOARD_PACKAGE.read_text(encoding="utf-8"))
        self.assertEqual(envelope["format"], "phaircom.native")
        self.assertEqual(envelope["version"], 1)
        self.assertEqual(envelope["kind"], "board")
        board = envelope["payload"]
        self.assertEqual(board["title"], "Start")
        self.assertEqual(board["locale"], "de-AT")
        self.assertEqual((board["columns"], board["rows"]), (4, 4))
        self.assertEqual(len(board["tiles"]), 16)
        self.assertIn("artwork", board["tiles"][0])

    def test_the_fixture_matches_the_normative_source_of_the_application(self):
        source = APP_TYPES.read_text(encoding="utf-8")
        identifier = re.search(r'NATIVE_FORMAT_ID\s*=\s*"([^"]+)"', source)
        version = re.search(r"NATIVE_FORMAT_VERSION\s*=\s*(\d+)", source)
        self.assertIsNotNone(identifier, "the application names the format")
        self.assertIsNotNone(version, "the application names the version")
        envelope = read_native_package(BOARD_PACKAGE.read_text(encoding="utf-8"))
        self.assertEqual(envelope["format"], identifier.group(1))
        self.assertEqual(envelope["version"], int(version.group(1)))

    def test_the_fixture_carries_the_fields_of_the_format(self):
        source = "\n".join(path.read_text(encoding="utf-8") for path in APP_FORMAT_MODULES)
        for field in ("id", "title", "locale", "columns", "rows", "tiles", "revision"):
            self.assertIn(field, source, f"the format describes the field {field}")
        board = board_of(BOARD_PACKAGE)
        for field in ("id", "title", "locale", "columns", "rows", "tiles", "revision"):
            self.assertIn(field, board, f"the board carries the field {field}")

    def test_a_package_that_is_not_valid_is_refused_with_a_reason(self):
        with self.assertRaises(NativeError) as error:
            read_native_package("{kein json")
        self.assertEqual(error.exception.code, "NOT_JSON")
        with self.assertRaises(NativeError) as error:
            read_native_package(json.dumps({"format": "phaircom.native", "version": 2, "kind": "board", "payload": {}}))
        self.assertEqual(error.exception.code, "UNSUPPORTED_VERSION")


class ObfRoundTripTest(unittest.TestCase):
    """A board goes through OBF and comes back unchanged."""

    def test_the_round_trip_keeps_the_content_of_the_board(self):
        board = board_of(BOARD_PACKAGE)
        package = boards_to_package([board])
        returned = document_to_board(package.root)
        self.assertEqual(compare_boards(board, returned), [])

    def test_the_round_trip_keeps_the_labels_the_speech_texts_and_the_positions(self):
        board = board_of(BOARD_PACKAGE)
        returned = document_to_board(boards_to_package([board]).root)
        before = {tile["id"]: tile for tile in board["tiles"]}
        after = {tile["id"]: tile for tile in returned["tiles"]}
        self.assertEqual(sorted(before), sorted(after))
        for tile_id, tile in before.items():
            self.assertEqual(after[tile_id]["label"], tile["label"], f"the label of {tile_id}")
            self.assertEqual(after[tile_id].get("speechText"), tile.get("speechText"), f"the speech text of {tile_id}")
            self.assertEqual(after[tile_id]["position"], tile["position"], f"the position of {tile_id}")

    def test_the_round_trip_keeps_the_ids_of_the_symbols(self):
        board = board_of(BOARD_PACKAGE)
        returned = document_to_board(boards_to_package([board]).root)
        before = {tile["id"]: tile.get("artwork") for tile in board["tiles"]}
        after = {tile["id"]: tile.get("artwork") for tile in returned["tiles"]}
        self.assertEqual(before, after)

    def test_the_file_is_a_container_with_a_metadata_document(self):
        board = board_of(BOARD_PACKAGE)
        package = boards_to_package([board])
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "board.obf"
            write_obf(str(path), package.root, {})
            with zipfile.ZipFile(path) as archive:
                names = archive.namelist()
                metadata = json.loads(archive.read("metadata.json"))
        self.assertIn("metadata.json", names)
        self.assertEqual(metadata["format"], 1)
        self.assertEqual(metadata["locale"], "de-AT")
        self.assertEqual(metadata["pages"][0]["grid"], {"columns": 4, "rows": 4})
        self.assertEqual(len(metadata["pages"][0]["buttons"]), 16)

    def test_the_pictures_of_the_symbols_are_written_and_read(self):
        board = board_of(BOARD_PACKAGE)
        artwork_id = board["tiles"][0]["artwork"]["id"]
        package = boards_to_package([board], {artwork_id: PICTURE})
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "board.obf"
            missing = write_obf(str(path), package.root, {f"symbols/{artwork_id}.svg": PICTURE})
            self.assertEqual(missing, [])
            read = read_obf(str(path))
        symbol = read.root.symbols[0]
        self.assertEqual(symbol.id, artwork_id)
        self.assertEqual(symbol.file, f"symbols/{artwork_id}.svg")
        self.assertEqual(read.images[f"symbols/{artwork_id}.svg"], PICTURE)
        button = read.root.pages[0].buttons[0]
        self.assertEqual(button.symbol, f"symbols/{artwork_id}.svg")

    def test_the_fields_that_the_format_cannot_carry_are_named(self):
        board = board_of(BOARD_PACKAGE)
        named = losses(board)
        self.assertIn("revision", named)
        self.assertIn("status", named)
        self.assertIn("destinationBoardId", named)
        returned = document_to_board(boards_to_package([board]).root)
        differences = compare_boards(board, returned, include_losses=True)
        self.assertTrue(any("revision" in name for name in differences))

    def test_a_document_with_an_unknown_version_is_refused(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "board.obf"
            with zipfile.ZipFile(path, "w") as archive:
                archive.writestr("metadata.json", json.dumps({"format": 99, "pages": []}))
            with self.assertRaises(MetadataError):
                read_obf(str(path))

    def test_a_file_that_is_not_a_container_is_refused(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "board.obf"
            path.write_text("kein container", encoding="utf-8")
            with self.assertRaises(ObfError):
                read_obf(str(path))


class ObzRoundTripTest(unittest.TestCase):
    """A board set goes through OBZ and comes back unchanged."""

    def test_the_package_keeps_the_navigation_between_the_boards(self):
        boards = [board_of(BOARD_PACKAGE), board_of(CHOICE_PACKAGE)]
        package = boards_to_package(boards)
        returned = package_to_boards(package)
        self.assertEqual(len(returned), 2)
        for before, after in zip(boards, returned):
            self.assertEqual(compare_boards(before, after), [])

    def test_the_container_holds_the_documents_and_the_navigation_target(self):
        boards = [board_of(BOARD_PACKAGE), board_of(CHOICE_PACKAGE)]
        package = boards_to_package(boards)
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "boards.obz"
            write_obz(str(path), package)
            with zipfile.ZipFile(path) as archive:
                names = archive.namelist()
                document = json.loads(archive.read("documents/board.pilot.auswahl/metadata.json"))
            read = read_obz(str(path))
        self.assertIn("metadata.json", names)
        self.assertIn("documents/board.pilot.auswahl/metadata.json", names)
        button = document["pages"][0]["buttons"][7]
        self.assertEqual(button["load_board"]["id"], "board.pilot.alltag")
        self.assertEqual(len(read.documents), 1)


class IndependenceTest(unittest.TestCase):
    """The program stands outside the application."""

    def test_the_program_uses_only_the_standard_library(self):
        allowed = {
            "argparse", "json", "os", "sys", "tempfile", "unittest", "zipfile",
            "dataclasses", "pathlib", "scripts",
        }
        folder = ROOT / "scripts" / "independent"
        for path in sorted(folder.glob("*.py")):
            source = path.read_text(encoding="utf-8")
            for name in re.findall(r"^\s*(?:from|import)\s+([A-Za-z_][A-Za-z0-9_]*)", source, re.MULTILINE):
                self.assertIn(name, allowed, f"{path.name} imports {name}")

    def test_the_program_does_not_reach_into_the_application(self):
        folder = ROOT / "scripts" / "independent"
        pattern = re.compile(r"^\s*(?:from|import)\s+([A-Za-z_][A-Za-z0-9_]*)", re.MULTILINE)
        for path in sorted(folder.glob("*.py")):
            source = path.read_text(encoding="utf-8")
            for name in pattern.findall(source):
                self.assertFalse(name.startswith("app"), f"{path.name} imports {name}")
                self.assertFalse(name.startswith("phaircom"), f"{path.name} imports {name}")
            self.assertNotIn("node_modules", source, f"{path.name} names the build of the application")

    def test_the_program_has_no_network_access(self):
        folder = ROOT / "scripts" / "independent"
        for path in sorted(folder.glob("*.py")):
            source = path.read_text(encoding="utf-8")
            for name in ("urllib", "requests", "socket", "http.client"):
                self.assertNotIn(name, source, f"{path.name} uses {name}")


class BrowserPackageTest(unittest.TestCase):
    """The package that the browser check has written is read as well."""

    def test_the_package_of_the_browser_check_is_read(self):
        packages = sorted(BUILD_FOLDER.glob("*.phy")) if BUILD_FOLDER.is_dir() else []
        if not packages:
            self.skipTest("no package of the browser check is present (npm run test:browser was not run)")
        board = board_of(packages[0])
        returned = document_to_board(boards_to_package([board]).root)
        self.assertEqual(compare_boards(board, returned), [])
        self.assertGreaterEqual(len(board["tiles"]), 1)


class AppExportTest(unittest.TestCase):
    """The file that the application has written is read by this program.

    The files come from the browser check of the export, so the format of
    the file is the format of the application and not a description of it.
    The test is skipped when the browser check has not run.
    """

    def test_the_obf_file_of_the_browser_check_is_read(self):
        files = sorted(BUILD_FOLDER.glob("*.obf")) if BUILD_FOLDER.is_dir() else []
        if not files:
            self.skipTest("no OBF file of the browser check is present (npm run test:browser was not run)")
        package = read_obf(files[0])
        boards = package_to_boards(package)
        self.assertEqual(len(boards), 1)
        board = boards[0]
        self.assertEqual(board["id"], "board.pilot.start")
        self.assertEqual(board["title"], "Start")
        self.assertEqual(board["locale"], "de-AT")
        self.assertEqual((board["columns"], board["rows"]), (4, 4))
        self.assertEqual(len(board["tiles"]), 16)
        first = board["tiles"][0]
        self.assertEqual(first["label"], "Nein")
        self.assertEqual(first["speechText"], "Nein")
        self.assertEqual(first["position"], {"row": 0, "column": 0})
        self.assertEqual(first["artwork"]["id"], "art.phaircom.cross.nein.fill")
        self.assertEqual(len(package.images), 15)

    def test_the_obz_package_of_the_browser_check_holds_the_navigation(self):
        files = sorted(BUILD_FOLDER.glob("*.obz")) if BUILD_FOLDER.is_dir() else []
        if not files:
            self.skipTest("no OBZ file of the browser check is present (npm run test:browser was not run)")
        package = read_obz(files[0])
        boards = package_to_boards(package)
        self.assertEqual(len(boards), 3)
        ids = sorted(board["id"] for board in boards)
        self.assertEqual(ids, ["board.pilot.alltag", "board.pilot.auswahl", "board.pilot.start"])
        start = next(board for board in boards if board["id"] == "board.pilot.start")
        targets = [tile.get("destinationBoardId") for tile in start["tiles"]]
        self.assertIn("board.pilot.auswahl", targets)

    def test_the_round_trip_of_the_written_file_keeps_the_board(self):
        files = sorted(BUILD_FOLDER.glob("*.obf")) if BUILD_FOLDER.is_dir() else []
        packages = sorted(BUILD_FOLDER.glob("*.phy")) if BUILD_FOLDER.is_dir() else []
        if not files or not packages:
            self.skipTest("no file of the browser check is present (npm run test:browser was not run)")
        written = package_to_boards(read_obf(files[0]))[0]
        original = board_of(packages[0])
        self.assertEqual(compare_boards(original, written), [])
        losses = compare_boards(original, written, include_losses=True)
        self.assertTrue(
            all("revision" in name or "status" in name for name in losses),
            f"only the fields that the format cannot carry differ: {losses}",
        )


if __name__ == "__main__":
    unittest.main()
