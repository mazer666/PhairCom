# SPDX-License-Identifier: AGPL-3.0-or-later
"""The independence of the OBF program and the files of the application.

The program under "scripts/independent" stands outside the application: it
shares no code with it, uses only the standard library and reaches no
network. The second half of the checks reads the files that the browser
check of the export has written, so that the format of those files is the
format of the application and not a description of it.
"""
import re
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from scripts.independent.archive import read_obf, read_obz
from scripts.independent.compare import compare_boards
from scripts.independent.mapping import (
    boards_to_package,
    document_to_board,
    package_to_boards,
)
from scripts.independent.native import read_native_board

FIXTURES = ROOT / "tests" / "fixtures"
BOARD_PACKAGE = FIXTURES / "board-native.json"
BUILD_FOLDER = ROOT / "app" / "build"


def board_of(path: Path) -> dict:
    """The board of a package of the application."""
    return read_native_board(path.read_text(encoding="utf-8"))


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
            self.skipTest("no OBZ package of the browser check is present (npm run test:browser was not run)")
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
