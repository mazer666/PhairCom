"""The publication gate refuses a bundle that is not the bundle of the commit (#23).

The script `deploy/cloudflare-preview/verify-publication.py` compares the bundle
that is about to be published with the manifest of the artefact and with the
commit of the run. The test proves that the script refuses a wrong bundle and
that it accepts the right one.
"""

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = ROOT / "deploy" / "cloudflare-preview" / "verify-publication.py"
COMMIT = "1" * 40


def write_bundle(folder: Path, marker: str, content: str = "<html></html>") -> None:
    """Writes a bundle of the demo with the three files it may hold."""
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "index.html").write_text(content + marker, encoding="utf-8")
    (folder / "_headers").write_text("/*\n  X-Content-Type-Options: nosniff\n", encoding="utf-8")
    (folder / "sw.js").write_text("// service worker\n", encoding="utf-8")


def run_gate(dist: Path, manifest: Path, commit: str) -> subprocess.CompletedProcess:
    """Runs the gate with the given paths."""
    return subprocess.run(
        [
            sys.executable,
            str(SCRIPT),
            "--dist",
            str(dist),
            "--manifest",
            str(manifest),
            "--commit",
            commit,
        ],
        capture_output=True,
        text=True,
        timeout=60,
    )


class PublicationGateTest(unittest.TestCase):
    """The gate accepts the right bundle and refuses everything else."""

    def test_the_script_is_part_of_the_repository(self):
        self.assertTrue(SCRIPT.is_file(), "the script of the gate exists")

    def test_the_bundle_of_the_commit_is_accepted(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            dist = root / "dist"
            write_bundle(dist, f"phaircom-commit: {COMMIT}")
            manifest = root / "release-manifest.json"
            manifest.write_text(
                json.dumps(
                    {
                        "commit": COMMIT,
                        "bundle": {
                            "path": "app/dist-app/index.html",
                            "bytes": (dist / "index.html").stat().st_size,
                            "sha256": __import__("hashlib")
                            .sha256((dist / "index.html").read_bytes())
                            .hexdigest(),
                        },
                    }
                ),
                encoding="utf-8",
            )
            result = run_gate(dist, manifest, COMMIT)
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            self.assertIn("PUBLICATION VERIFIED", result.stdout)

    def test_a_bundle_of_another_commit_is_refused(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            dist = root / "dist"
            write_bundle(dist, "phaircom-commit: " + "2" * 40)
            manifest = root / "release-manifest.json"
            manifest.write_text(json.dumps({"commit": COMMIT, "bundle": {}}), encoding="utf-8")
            result = run_gate(dist, manifest, COMMIT)
            self.assertEqual(result.returncode, 1)
            self.assertIn("PUBLICATION REFUSED", result.stdout)

    def test_a_bundle_with_a_wrong_checksum_is_refused(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            dist = root / "dist"
            write_bundle(dist, f"phaircom-commit: {COMMIT}")
            manifest = root / "release-manifest.json"
            manifest.write_text(
                json.dumps(
                    {
                        "commit": COMMIT,
                        "bundle": {"bytes": 1, "sha256": "0" * 64},
                    }
                ),
                encoding="utf-8",
            )
            result = run_gate(dist, manifest, COMMIT)
            self.assertEqual(result.returncode, 1)
            self.assertIn("checksum", result.stdout)

    def test_a_bundle_with_an_extra_file_is_refused(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            dist = root / "dist"
            write_bundle(dist, f"phaircom-commit: {COMMIT}")
            (dist / "extra.txt").write_text("no\n", encoding="utf-8")
            manifest = root / "release-manifest.json"
            manifest.write_text(json.dumps({"commit": COMMIT, "bundle": {}}), encoding="utf-8")
            result = run_gate(dist, manifest, COMMIT)
            self.assertEqual(result.returncode, 1)
            self.assertIn("only", result.stdout)

    def test_a_missing_manifest_is_refused(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            dist = root / "dist"
            write_bundle(dist, f"phaircom-commit: {COMMIT}")
            result = run_gate(dist, root / "missing.json", COMMIT)
            self.assertEqual(result.returncode, 1)
            self.assertIn("PUBLICATION REFUSED", result.stdout)


if __name__ == "__main__":
    unittest.main()
