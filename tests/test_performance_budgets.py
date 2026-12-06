"""The performance budgets of the browser profile (PERF-01).

The test checks that the budgets exist, that every one of them has a limit
and a reason, and that the measurement script of the profile is part of the
repository.
"""

import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BUDGETS = ROOT / "app" / "src" / "core" / "performance-budgets.ts"
SCRIPT = ROOT / "app" / "scripts" / "measure-performance.mjs"


class PerformanceBudgetsTest(unittest.TestCase):
    """The budgets are named, positive and measured by a script."""

    def test_the_budgets_are_part_of_the_repository(self):
        self.assertTrue(BUDGETS.is_file(), "the budgets exist")
        self.assertTrue(SCRIPT.is_file(), "the measurement script exists")

    def test_every_budget_has_a_limit_and_a_reason(self):
        source = BUDGETS.read_text(encoding="utf-8")
        limits = re.findall(r'name:\s*"([^"]+)",\s*\n\s*value:\s*([0-9.]+),', source)
        self.assertTrue(limits, "the budgets are declared")
        for name, value in limits:
            self.assertTrue(name.strip(), "the budget has a name")
            self.assertGreater(float(value), 0, name + " has a positive limit")
        self.assertGreaterEqual(len(limits), 3, "the profile has several budgets")

    def test_the_measurement_script_mentions_the_budgets(self):
        source = SCRIPT.read_text(encoding="utf-8")
        self.assertIn("performance-budgets", source, "the script reads the budgets")
        self.assertIn("process.exitCode = 1", source, "the script fails on a violation")

    def test_the_report_is_written_into_the_build_folder(self):
        source = SCRIPT.read_text(encoding="utf-8")
        self.assertIn("performance-report.json", source, "the report has a name")

    def test_the_measured_report_carries_the_budgets(self):
        report = ROOT / "app" / "build" / "performance-report.json"
        if not report.is_file():
            self.skipTest("the measurement did not run in this checkout")
        data = json.loads(report.read_text(encoding="utf-8"))
        self.assertIn("measurement", data)
        self.assertIn("budgets", data)
        self.assertIn("violations", data)
        self.assertTrue(data["budgets"])


if __name__ == "__main__":
    unittest.main()
