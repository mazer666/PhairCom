# SPDX-License-Identifier: AGPL-3.0-or-later
"""Positive and negative controls for the traceability gate."""
import json
import shutil
import tempfile
import unittest
from pathlib import Path

from scripts import generate_requirement_views as tool


class RequirementsViewsTest(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        shutil.copytree(tool.ROOT / "docs", self.root / "docs")
        # The evidence column names the file where the ID appears, so the
        # sources of the application belong to the copy as well.
        for part in ("src", "tests", "e2e"):
            source = tool.ROOT / "app" / part
            if source.is_dir():
                shutil.copytree(source, self.root / "app" / part)

    def change_metadata(self, action):
        file = self.root / tool.METADATA
        data = json.loads(file.read_text())
        action(data)
        file.write_text(json.dumps(data))

    def test_checked_in_views_are_current(self):
        views = tool.render_views(self.root)
        self.assertEqual(len(views), 2)
        for part, rendered in views.items():
            self.assertEqual((self.root / part).read_text(), rendered)

    def test_missing_traceability_fails(self):
        self.change_metadata(lambda data: data.pop("COM-01"))
        with self.assertRaisesRegex(ValueError, "metadata keys differ"):
            tool.render_views(self.root)

    def test_fabricated_verified_claim_fails(self):
        for status in ("Verified", "Verifiziert"):
            with self.subTest(status=status):
                self.change_metadata(lambda data: data["COM-01"].update(status=status))
                with self.assertRaisesRegex(ValueError, "without evidence"):
                    tool.render_views(self.root)

    def test_placeholder_evidence_fails(self):
        self.change_metadata(lambda data: data["COM-01"].update(status="Verified", evidence="TODO"))
        with self.assertRaisesRegex(ValueError, "placeholder evidence"):
            tool.render_views(self.root)

    def test_unknown_milestone_fails(self):
        self.change_metadata(lambda data: data["COM-01"].update(milestone="M9"))
        with self.assertRaisesRegex(ValueError, "unknown milestone"):
            tool.render_views(self.root)

    def test_unknown_status_fails(self):
        self.change_metadata(lambda data: data["COM-01"].update(status="Fertig"))
        with self.assertRaisesRegex(ValueError, "unknown status"):
            tool.render_views(self.root)

    def test_allowed_values_and_observed_evidence_pass(self):
        self.change_metadata(lambda data: data["COM-01"].update(milestone="M2", status="Approved"))
        tool.render_views(self.root)
        self.change_metadata(lambda data: data["COM-01"].update(
            status="Verified", evidence="Commit 1234567, Chromium 158, one activation observed"))
        tool.render_views(self.root)

    def test_duplicate_id_fails(self):
        file = self.root / tool.SOURCE
        content = file.read_text()
        row = next(line for line in content.splitlines() if line.startswith("| COM-01 "))
        file.write_text(content + "\n" + row + "\n")
        with self.assertRaisesRegex(ValueError, "duplicate"):
            tool.render_views(self.root)
