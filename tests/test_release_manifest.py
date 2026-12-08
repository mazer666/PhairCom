"""The manifest of a delivered artefact (OPS-02).

The test checks that the manifest names the artefact, the commit and the
checksum of the bundle, and that the checksum it carries really belongs to
the file in the build folder.
"""

import hashlib
import json
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

import build_release_manifest as manifest_module  # noqa: E402


class ReleaseManifestTest(unittest.TestCase):
    """The manifest is the integrity evidence of an artefact."""

    def test_the_manifest_names_the_artefact_and_the_commit(self):
        manifest = manifest_module.build_manifest()
        self.assertEqual(manifest["artefact"], "phaircom-browser-profile")
        self.assertRegex(manifest["commit"], r"^[0-9a-f]{40}$")
        self.assertEqual(len(manifest["commitShort"]), 7)

    def test_the_manifest_carries_the_checksum_of_the_bundle(self):
        manifest = manifest_module.build_manifest()
        bundle = ROOT / manifest["bundle"]["path"]
        if not bundle.is_file():
            self.skipTest("the bundle is not built in this checkout")
        digest = hashlib.sha256(bundle.read_bytes()).hexdigest()
        self.assertEqual(manifest["bundle"]["sha256"], digest)
        self.assertEqual(manifest["bundle"]["bytes"], bundle.stat().st_size)

    def test_the_manifest_describes_the_published_bundle(self):
        published = manifest_module.PUBLISHED_BUNDLE
        if not published.is_file():
            self.skipTest("the staged bundle is not in this checkout")
        manifest = manifest_module.build_manifest()
        self.assertEqual(manifest["bundle"]["path"], "deploy/cloudflare-preview/dist/index.html")
        digest = hashlib.sha256(published.read_bytes()).hexdigest()
        self.assertEqual(manifest["bundle"]["sha256"], digest)

    def test_a_named_bundle_is_described(self):
        manifest = manifest_module.build_manifest(manifest_module.BUNDLE)
        self.assertEqual(manifest["bundle"]["path"], "app/dist-app/index.html")

    def test_the_commit_of_the_manifest_is_the_commit_of_the_repository(self):
        head = subprocess.run(
            ["git", "rev-parse", "HEAD"],
            cwd=ROOT,
            capture_output=True,
            text=True,
            timeout=60,
        )
        if head.returncode != 0:
            self.skipTest("no git checkout here")
        self.assertEqual(manifest_module.build_manifest()["commit"], head.stdout.strip())

    def test_the_toolchain_names_its_versions(self):
        manifest = manifest_module.build_manifest()
        self.assertTrue(manifest["toolchain"])
        self.assertIn("node", manifest["toolchain"])
        self.assertIn("typescript", manifest["toolchain"])

    def test_the_licences_are_named(self):
        manifest = manifest_module.build_manifest()
        for value in manifest["licence"].values():
            self.assertTrue(value.strip())


if __name__ == "__main__":
    unittest.main()
