"""The configuration of the Worker is derived, not typed (OPS-02, #23).

The override that enables the existing public demo route is written from the
committed baseline of the Worker. The test checks that the override grants only
the route that already exists and no metric.
"""
import json
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "deploy" / "cloudflare-preview"))

import demo_override  # noqa: E402


class DemoOverrideTest(unittest.TestCase):
    """The override of the Worker grants nothing beyond the existing route."""

    def test_the_override_enables_only_the_existing_route(self):
        with tempfile.TemporaryDirectory() as folder:
            directory = Path(folder)
            (directory / "wrangler.jsonc").write_text(
                json.dumps(demo_override.BASELINE), encoding="utf-8"
            )
            override = demo_override.write_override(directory)
            written = json.loads(override.read_text(encoding="utf-8"))
        self.assertTrue(written["workers_dev"])
        self.assertFalse(written["preview_urls"])
        self.assertFalse(written["observability"]["enabled"])
        self.assertFalse(written["send_metrics"])
        self.assertEqual(written["name"], "phaircom-preview")

    def test_a_changed_baseline_is_refused(self):
        changed = dict(demo_override.BASELINE, workers_dev=True)
        with tempfile.TemporaryDirectory() as folder:
            directory = Path(folder)
            (directory / "wrangler.jsonc").write_text(
                json.dumps(changed), encoding="utf-8"
            )
            with self.assertRaises(ValueError):
                demo_override.write_override(directory)

    def test_the_repository_baseline_writes_the_expected_override(self):
        directory = ROOT / "deploy" / "cloudflare-preview"
        override = demo_override.write_override(directory)
        written = json.loads(override.read_text(encoding="utf-8"))
        self.assertEqual(written["workers_dev"], True)
        self.assertEqual(written["send_metrics"], False)


if __name__ == "__main__":
    unittest.main()
