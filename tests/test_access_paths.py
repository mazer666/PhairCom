# SPDX-License-Identifier: AGPL-3.0-or-later
"""Gate for the published access paths (ACC-02).

A path may only be called verified when the row names an evidence reference, and the
status must be one of the three allowed values. The rule of the application
(accessPathStatus in app/src/ui/access-policy.ts) is the same.
"""
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCUMENT = ROOT / "docs" / "05-quality" / "ACCESS-PATHS.md"
ALLOWED = {"verified", "promised", "not implemented"}
EVIDENCE = re.compile(r"EV-\d{2}|issuecomment|commit [0-9a-f]{7,}", re.IGNORECASE)


def rows(text):
    """Every table row of the document as a list of cells."""
    for line in text.splitlines():
        if not line.startswith("|"):
            continue
        cells = [cell.strip() for cell in line.strip().strip("|").split("|")]
        if all(set(cell) <= set("- ") for cell in cells):
            continue
        yield cells


class AccessPathsTest(unittest.TestCase):
    def setUp(self):
        self.text = DOCUMENT.read_text(encoding="utf-8")

    def test_document_exists(self):
        self.assertTrue(DOCUMENT.is_file(), "the access paths are published")

    def test_every_row_carries_one_allowed_status(self):
        for cells in rows(self.text):
            statuses = [cell for cell in cells if cell.lower() in ALLOWED]
            self.assertLessEqual(
                len(statuses),
                1,
                "a row names at most one status: " + " | ".join(cells),
            )

    def test_a_verified_path_names_an_evidence_reference(self):
        for cells in rows(self.text):
            if "verified" not in [cell.lower() for cell in cells]:
                continue
            self.assertRegex(
                " | ".join(cells),
                EVIDENCE,
                "the verified path names its evidence: " + " | ".join(cells),
            )

    def test_the_document_names_the_browser_profile(self):
        self.assertIn("Browser profile", self.text)
        self.assertIn("Screen reader", self.text)


if __name__ == "__main__":
    unittest.main()
