# SPDX-License-Identifier: AGPL-3.0-or-later
"""Round trip of a routine through the independent program (INT-01, EDU-04).

The comparison runs with a program outside the application: the program under
"scripts/independent" reads and writes the native package of the application.
The test uses a package that the application itself has written, so the format
of the fixture is the format of the application and not a description of it.

The state of a routine is the point of this test: the native format carries it,
so a second program reads the same lifecycle that the application shows. The
Open Board Format cannot carry it, and that loss stays named (INT-01).
"""
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from scripts.independent.compare import compare_boards, compare_routines
from scripts.independent.native import (
    NativeError,
    read_native_package,
    read_native_routine,
    read_native_routine_file,
    write_native_routine,
)

FIXTURES = ROOT / "tests" / "fixtures"
ROUTINE_PACKAGE = FIXTURES / "routine-native.json"
BOARD_PACKAGE = FIXTURES / "board-native.json"


class RoutineFixtureTest(unittest.TestCase):
    """The fixture is a package that the application has written."""

    def test_the_fixture_is_a_routine_package_of_the_application(self):
        envelope = read_native_package(ROUTINE_PACKAGE.read_text(encoding="utf-8"))
        self.assertEqual(envelope["format"], "phaircom.native")
        self.assertEqual(envelope["version"], 1)
        self.assertEqual(envelope["kind"], "routine")
        routine = envelope["payload"]
        self.assertEqual(routine["title"], "Morgen")
        self.assertEqual(routine["locale"], "de-AT")
        self.assertTrue(routine["steps"], "the routine carries steps")

    def test_the_fixture_carries_the_state_of_the_routine(self):
        routine = read_native_routine(ROUTINE_PACKAGE.read_text(encoding="utf-8"))
        self.assertEqual(routine["status"], "active")


class RoutineRoundTripTest(unittest.TestCase):
    """The state and the content of a routine survive the round trip."""

    def test_the_round_trip_keeps_the_content_and_the_state(self):
        routine = read_native_routine_file(str(ROUTINE_PACKAGE))
        with tempfile.TemporaryDirectory() as folder:
            target = Path(folder) / "routine.phy"
            write_native_routine(routine, str(target))
            returned = read_native_routine_file(str(target))
        self.assertEqual(compare_routines(routine, returned), [])
        self.assertEqual(returned["status"], routine["status"])
        self.assertEqual(len(returned["steps"]), len(routine["steps"]))

    def test_a_routine_that_is_written_again_keeps_every_field(self):
        routine = read_native_routine_file(str(ROUTINE_PACKAGE))
        changed = dict(routine)
        changed["status"] = "discarded"
        with tempfile.TemporaryDirectory() as folder:
            target = Path(folder) / "routine.phy"
            write_native_routine(changed, str(target))
            returned = read_native_routine_file(str(target))
        self.assertEqual(returned["status"], "discarded")
        self.assertEqual(compare_routines(changed, returned), [])

    def test_a_package_that_holds_no_routine_is_refused(self):
        with self.assertRaises(NativeError) as raised:
            read_native_routine(BOARD_PACKAGE.read_text(encoding="utf-8"))
        self.assertEqual(raised.exception.code, "UNKNOWN_KIND")

    def test_two_boards_are_still_compared_as_boards(self):
        board = read_native_routine(ROUTINE_PACKAGE.read_text(encoding="utf-8"))
        self.assertEqual(compare_boards(board, board), [])


if __name__ == "__main__":
    unittest.main()
