"""Local regression checks for public demo packaging; never stages or deploys."""

from pathlib import Path
import tempfile
import unittest

from candidate_policy import inspect_candidate, public_headers


LEGACY_HTML = """<!doctype html>
<style>body { color: black }</style>
<p data-ui="publicBadge">Öffentliche Demo · Vorabversion</p>
<p data-ui="publicIntro">nicht für den produktiven Einsatz</p>
<p data-ui="publicCaution">synthetic warning</p>
<p data-ui="publicPrivacy">synthetic privacy</p>
<script>const synthetic = true;</script>
"""

APP_HTML = """<!doctype html>
<title>PhairCom · Öffentliche Demo (Vorabversion)</title>
<style>body { color: black }</style>
<p class="notice demo-notice">Öffentliche Demo · Vorabversion. Bitte keine persönlichen oder sensiblen Daten eingeben.</p>
<p class="notice demo-stand">Stand: <code>0123456</code></p>
<script type="module" crossorigin>const synthetic = true;</script>
<!-- phaircom-commit: 0123456789abcdef0123456789abcdef01234567 -->
"""


class PublicCandidateTest(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.directory = Path(temporary.name)
        self.asset = self.directory / "index.html"
        self.headers = self.directory / "_headers"

    def stage_legacy(self):
        self.asset.write_bytes(LEGACY_HTML.encode())
        self.headers.write_bytes(public_headers(LEGACY_HTML, bundle="legacy").encode())

    def stage_app(self):
        self.asset.write_bytes(APP_HTML.encode())
        self.headers.write_bytes(public_headers(APP_HTML, bundle="app").encode())
        (self.directory / "sw.js").write_bytes(b"self.addEventListener('fetch', () => {});")

    def test_legacy_bundle_is_accepted(self):
        self.stage_legacy()
        hashes = inspect_candidate(self.directory)
        self.assertEqual(set(hashes), {"index.html", "_headers"})
        self.assertTrue(all(len(item) == 64 for item in hashes.values()))

    def test_app_bundle_is_accepted(self):
        self.stage_app()
        hashes = inspect_candidate(self.directory)
        self.assertEqual(set(hashes), {"index.html", "_headers", "sw.js"})

    def test_missing_headers_are_refused(self):
        self.stage_legacy()
        self.headers.unlink()
        with self.assertRaisesRegex(ValueError, "known files"):
            inspect_candidate(self.directory)
        self.assertFalse(self.headers.exists())

    def test_altered_script_is_refused(self):
        self.stage_legacy()
        self.asset.write_bytes(LEGACY_HTML.replace("true", "false").encode())
        with self.assertRaisesRegex(ValueError, "exact staged asset"):
            inspect_candidate(self.directory)

    def test_unexpected_release_file_is_refused(self):
        self.stage_legacy()
        (self.directory / "extra.txt").write_text("synthetic")
        with self.assertRaisesRegex(ValueError, "known files"):
            inspect_candidate(self.directory)

    def test_app_bundle_without_the_commit_is_refused(self):
        self.stage_app()
        self.asset.write_bytes(APP_HTML.replace("0123456789abcdef0123456789abcdef01234567", "").encode())
        self.headers.write_bytes(public_headers(APP_HTML, bundle="app").encode())
        with self.assertRaisesRegex(ValueError, "commit"):
            inspect_candidate(self.directory)

    def test_app_bundle_without_the_stand_line_is_refused(self):
        self.stage_app()
        html = APP_HTML.replace('class="notice demo-stand"', 'class="notice"')
        self.asset.write_bytes(html.encode())
        self.headers.write_bytes(public_headers(html, bundle="app").encode())
        with self.assertRaisesRegex(ValueError, "commit is not named"):
            inspect_candidate(self.directory)

    def test_the_worker_of_the_app_may_be_read_by_the_same_origin(self):
        headers = public_headers(APP_HTML, bundle="app")
        self.assertIn("worker-src 'self'", headers)
        self.assertIn("connect-src 'self'", headers)
        self.assertIn("public, max-age=0, must-revalidate", headers)
        legacy = public_headers(LEGACY_HTML, bundle="legacy")
        self.assertIn("connect-src 'none'", legacy)
        self.assertIn("private, no-store", legacy)
