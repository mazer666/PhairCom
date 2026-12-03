# SPDX-License-Identifier: AGPL-3.0-or-later
"""Synthetic tests for the Android speech timing acceptance helper."""

import csv
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).with_name("check_speech_timing.py")
HEADER = ("sample_id", "activation_ms", "audible_onset_ms")


class TimingTest(unittest.TestCase):
    def run_csv(self, rows, header=HEADER):
        with tempfile.TemporaryDirectory() as work:
            path = Path(work) / "samples.csv"
            with path.open("w", encoding="utf-8", newline="") as stream:
                out = csv.writer(stream)
                out.writerow(header)
                out.writerows(rows)
            return subprocess.run(
                [sys.executable, str(SCRIPT), str(path)],
                capture_output=True,
                text=True,
                check=False,
            )

    @staticmethod
    def samples():
        return [(i, "20", "720") for i in range(1, 21)]

    def test_exact_limit_is_inclusive_and_nearest_rank_excludes_max(self):
        rows = self.samples()
        rows[-2] = (19, "20", "820")
        rows[-1] = (20, "20", "1020")
        result = self.run_csv(reversed(rows))
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("800", result.stdout)
        self.assertIn("1000", result.stdout)

    def test_just_over_limit_is_not_rounded_to_pass(self):
        rows = self.samples()
        rows[-2] = (19, "20", "820.001")
        rows[-1] = (20, "20", "1020")
        result = self.run_csv(rows)
        self.assertEqual(result.returncode, 1, result.stderr)
        self.assertIn("800.001", result.stdout + result.stderr)

    def test_inaudible_sample_is_not_discarded(self):
        rows = self.samples()
        rows[9] = (10, "20", "")
        result = self.run_csv(rows)
        self.assertEqual(result.returncode, 1, result.stderr)
        self.assertRegex(result.stdout + result.stderr, r"\b10\b")
        self.assertNotIn("p95=", result.stdout.lower())

    def test_invalid_inputs_are_errors(self):
        rows = self.samples()
        variants = [
            (rows[:-1], HEADER),
            (rows + [(20, "20", "720")], HEADER),
            (rows[:-1] + [("9" * 5000, "20", "720")], HEADER),
            (rows[:-1] + [(19, "20", "720")], HEADER),
            (rows[:-1] + [("20.0", "20", "720")], HEADER),
            (rows[:-1] + [(20, "-20", "720")], HEADER),
            (rows[:-1] + [(20, "1000", "720")], HEADER),
            (rows[:-1] + [(20, "20", "NaN")], HEADER),
            (rows[:-1] + [(20, "20", "Infinity")], HEADER),
            (rows[:-1] + [(20, "20", "7e2")], HEADER),
            (rows[:-1] + [(20, "20", "720", "")], HEADER),
            (rows[:-1] + [(20, "20")], HEADER),
            (rows, ("id", "activation_ms", "audible_onset_ms")),
        ]
        for data, header in variants:
            with self.subTest(last=data[-1], header=header):
                result = self.run_csv(data, header)
                self.assertEqual(result.returncode, 2, result.stdout + result.stderr)
                self.assertNotIn("Traceback", result.stderr)


if __name__ == "__main__":
    unittest.main()
