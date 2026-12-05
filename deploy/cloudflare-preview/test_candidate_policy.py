"""Local regression checks for public demo packaging; never stages or deploys."""

from pathlib import Path
import tempfile
import unittest

from candidate_policy import inspect_candidate, public_headers


HTML = """<!doctype html>
<style>body { color: black }</style>
<p data-ui="publicBadge">Öffentliche Demo · Vorabversion</p>
<p data-ui="publicIntro">nicht für den produktiven Einsatz</p>
<p data-ui="publicCaution">synthetic warning</p>
<p data-ui="publicPrivacy">synthetic privacy</p>
<script>const synthetic = true;</script>
"""


class PublicCandidateTest(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.directory = Path(temporary.name)
        self.asset = self.directory / "index.html"
        self.headers = self.directory / "_headers"
        self.asset.write_bytes(HTML.encode())
        self.headers.write_bytes(public_headers(HTML).encode())

    def test_exact_hashes_and_missing_headers(self):
        hashes = inspect_candidate(self.directory)
        self.assertEqual(set(hashes), {"index.html", "_headers"})
        self.assertTrue(all(len(item) == 64 for item in hashes.values()))
        self.headers.unlink()
        with self.assertRaisesRegex(ValueError, "exactly two"):
            inspect_candidate(self.directory)
        self.assertFalse(self.headers.exists())

    def test_altered_script_is_refused(self):
        self.asset.write_bytes(HTML.replace("true", "false").encode())
        with self.assertRaisesRegex(ValueError, "exact staged asset"):
            inspect_candidate(self.directory)

    def test_unexpected_release_file_is_refused(self):
        (self.directory / "extra.txt").write_text("synthetic")
        with self.assertRaisesRegex(ValueError, "exactly two"):
            inspect_candidate(self.directory)
