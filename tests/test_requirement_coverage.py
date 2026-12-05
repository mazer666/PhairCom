# SPDX-License-Identifier: AGPL-3.0-or-later
"""Positive and negative controls for the coverage tool."""
import json
import shutil
import tempfile
import unittest
from pathlib import Path

from scripts import check_requirement_coverage as tool


class RequirementCoverageTest(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        (self.root / tool.METADATA).parent.mkdir(parents=True, exist_ok=True)
        (self.root / tool.SOURCE_DIRS[0]).mkdir(parents=True, exist_ok=True)
        (self.root / tool.SOURCE_DIRS[1]).mkdir(parents=True, exist_ok=True)

    def write_register(self, entries):
        (self.root / tool.METADATA).write_text(json.dumps(entries), encoding="utf-8")

    def write_source(self, directory, name, text):
        path = self.root / directory / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")

    def register(self, status="Draft", evidence=None):
        return {
            "COM-01": {
                "area": "Communication view",
                "evidence": evidence,
                "feature": "F-01-communication-board.md",
                "milestone": "M1",
                "status": status,
                "verification": "End-to-end",
            }
        }

    def test_implemented_requirement_is_found(self):
        self.write_register(self.register())
        self.write_source(tool.SOURCE_DIRS[0], "board.ts", "// COM-01 keeps the core utterances reachable\n")
        traces = tool.traces_in(self.root)
        rows = tool.classify(traces, self.register())
        self.assertEqual(rows[0]["trace"], tool.TRACE_IMPLEMENTATION)
        self.assertEqual(rows[0]["files"], ["app/src/board.ts"])

    def test_requirement_without_a_trace_is_reported(self):
        self.write_register(self.register())
        self.write_source(tool.SOURCE_DIRS[0], "other.ts", "// no requirement here\n")
        traces = tool.traces_in(self.root)
        rows = tool.classify(traces, self.register())
        self.assertEqual(rows[0]["trace"], tool.TRACE_NONE)

    def test_test_only_trace_is_not_an_implementation(self):
        self.write_register(self.register())
        self.write_source(tool.SOURCE_DIRS[1], "board.test.ts", "// COM-01 in a test\n")
        traces = tool.traces_in(self.root)
        rows = tool.classify(traces, self.register())
        self.assertEqual(rows[0]["trace"], tool.TRACE_TEST)

    def test_verified_requirement_without_implementation_is_a_problem(self):
        register = self.register(status="Verified", evidence="commit 1234")
        self.write_register(register)
        self.write_source(tool.SOURCE_DIRS[1], "board.test.ts", "// COM-01 in a test\n")
        traces = tool.traces_in(self.root)
        rows = tool.classify(traces, register)
        problems = tool.integrity_problems(rows)
        self.assertEqual(len(problems), 1)
        self.assertIn("COM-01", problems[0])

    def test_verified_requirement_with_implementation_has_no_problem(self):
        register = self.register(status="Verified", evidence="commit 1234")
        self.write_register(register)
        self.write_source(tool.SOURCE_DIRS[0], "board.ts", "// COM-01\n")
        traces = tool.traces_in(self.root)
        rows = tool.classify(traces, register)
        self.assertEqual(tool.integrity_problems(rows), [])

    def test_identifier_that_is_not_registered_is_reported(self):
        self.write_register(self.register())
        self.write_source(tool.SOURCE_DIRS[0], "board.ts", "// COM-09 without a register entry\n")
        traces = tool.traces_in(self.root)
        unknown = tool.unknown_ids(traces, self.register())
        self.assertEqual(unknown, ["COM-09"])

    def test_technical_name_is_not_mistaken_for_a_requirement(self):
        self.write_register(self.register())
        self.write_source(tool.SOURCE_DIRS[0], "zip.ts", "// CRC-32 over the bytes\n")
        traces = tool.traces_in(self.root)
        self.assertEqual(tool.unknown_ids(traces, self.register()), [])
