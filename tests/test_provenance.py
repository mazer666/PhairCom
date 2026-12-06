# SPDX-License-Identifier: AGPL-3.0-or-later
"""Positive and negative controls for the provenance check (SEC-01).

The positive case runs the check against the real repository. The negative
cases run it against copies in a temporary directory: the real register is
never changed by a test.
"""
import hashlib
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "scripts" / "check_provenance.py"
REGISTER = Path("docs/07-project/provenance-register.json")
DOCUMENT = Path("docs/07-project/PROVENANCE-REGISTER.md")
COPIED = (
    Path("app/package.json"),
    Path("app/package-lock.json"),
    Path("app/src/symbols/artwork.ts"),
    Path("app/src/symbols/starter-pack.ts"),
    Path("SECURITY.md"),
    REGISTER,
    DOCUMENT,
)


class ProvenanceCheckTest(unittest.TestCase):
    """The check passes on the repository and fails on every gap it knows."""

    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        for relative in COPIED:
            target = self.root / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(ROOT / relative, target)
        self.register_before = self.digest(ROOT / REGISTER)

    def digest(self, path):
        """The checksum of a file, to prove that a test changed nothing."""
        return hashlib.sha256(path.read_bytes()).hexdigest()

    def run_check(self, root):
        """Run the check and return the exit code and the output."""
        result = subprocess.run(
            [sys.executable, str(SCRIPT), "--root", str(root)],
            cwd=str(ROOT),
            capture_output=True,
            text=True,
        )
        return result.returncode, result.stdout + result.stderr

    def register(self):
        """The register of the temporary copy."""
        return json.loads((self.root / REGISTER).read_text(encoding="utf-8"))

    def write_register(self, data):
        """Write the register of the temporary copy."""
        (self.root / REGISTER).write_text(json.dumps(data, indent=2), encoding="utf-8")

    def test_the_real_register_passes_the_check(self):
        code, output = self.run_check(ROOT)
        self.assertEqual(code, 0, output)
        self.assertIn("PROVENANCE CHECK: ok", output)

    def test_a_dependency_without_a_register_entry_is_reported(self):
        data = self.register()
        data["entries"] = [
            entry for entry in data["entries"] if entry.get("name") != "vite"
        ]
        self.write_register(data)
        code, output = self.run_check(self.root)
        self.assertEqual(code, 1, output)
        self.assertIn("the dependency 'vite'", output)
        self.assertIn("has no entry in the provenance register", output)

    def test_a_dependency_without_a_licence_is_reported(self):
        data = self.register()
        for entry in data["entries"]:
            if entry.get("name") == "playwright":
                entry["license"] = "unknown"
        self.write_register(data)
        code, output = self.run_check(self.root)
        self.assertEqual(code, 1, output)
        self.assertIn("the dependency 'playwright' has a register entry without a licence", output)

    def test_a_version_that_differs_from_the_lock_file_is_reported(self):
        data = self.register()
        for entry in data["entries"]:
            if entry.get("name") == "typescript":
                entry["version"] = "7.0.1"
        self.write_register(data)
        code, output = self.run_check(self.root)
        self.assertEqual(code, 1, output)
        self.assertIn("the lock file has '7.0.2'", output)

    def test_the_artwork_without_a_register_entry_is_reported(self):
        data = self.register()
        data["entries"] = [
            entry for entry in data["entries"] if entry.get("id") != "symbol.artwork"
        ]
        self.write_register(data)
        code, output = self.run_check(self.root)
        self.assertEqual(code, 1, output)
        self.assertIn("the symbol package 'art.phaircom'", output)
        self.assertIn("has no entry in the provenance register", output)

    def test_the_starter_pack_without_a_register_entry_is_reported(self):
        data = self.register()
        data["entries"] = [
            entry for entry in data["entries"] if entry.get("id") != "symbol.starter-pack"
        ]
        self.write_register(data)
        code, output = self.run_check(self.root)
        self.assertEqual(code, 1, output)
        self.assertIn("the symbol package 'pack.phaircom.starter.de-at'", output)

    def test_an_artwork_with_a_wrong_licence_is_reported(self):
        data = self.register()
        for entry in data["entries"]:
            if entry.get("id") == "symbol.artwork":
                entry["license"] = "AGPL-3.0-or-later"
        self.write_register(data)
        code, output = self.run_check(self.root)
        self.assertEqual(code, 1, output)
        self.assertIn("the register names the symbol package 'art.phaircom' with the licence", output)

    def test_a_public_issue_in_security_md_is_reported(self):
        path = self.root / "SECURITY.md"
        path.write_text(
            path.read_text(encoding="utf-8")
            + "\nReport vulnerabilities in a public issue of the repository.\n",
            encoding="utf-8",
        )
        code, output = self.run_check(self.root)
        self.assertEqual(code, 1, output)
        self.assertIn("SECURITY.md points to a public issue", output)

    def test_a_channel_that_security_md_does_not_name_is_reported(self):
        data = self.register()
        for entry in data["entries"]:
            if entry.get("id") == "channel.github-private":
                entry["security_md_quote"] = "a private mail box that SECURITY.md does not name"
        self.write_register(data)
        code, output = self.run_check(self.root)
        self.assertEqual(code, 1, output)
        self.assertIn("is not named in SECURITY.md", output)

    def test_a_register_without_a_reporting_channel_is_reported(self):
        data = self.register()
        data["entries"] = [
            entry
            for entry in data["entries"]
            if entry.get("kind") != "reporting-channel"
        ]
        self.write_register(data)
        code, output = self.run_check(self.root)
        self.assertEqual(code, 1, output)
        self.assertIn("the register names no confidential reporting channel", output)

    def test_an_entry_without_a_field_is_reported(self):
        data = self.register()
        for entry in data["entries"]:
            if entry.get("id") == "font.system-ui":
                del entry["verification"]
        self.write_register(data)
        code, output = self.run_check(self.root)
        self.assertEqual(code, 1, output)
        self.assertIn("the entry 'font.system-ui' has no field 'verification'", output)

    def test_an_entry_that_the_document_does_not_name_is_reported(self):
        path = self.root / DOCUMENT
        text = path.read_text(encoding="utf-8").replace("font.system-ui", "font.other")
        path.write_text(text, encoding="utf-8")
        code, output = self.run_check(self.root)
        self.assertEqual(code, 1, output)
        self.assertIn("the entry 'font.system-ui' is not named in", output)

    def test_the_real_register_is_not_changed_by_the_negative_cases(self):
        data = self.register()
        data["entries"] = []
        self.write_register(data)
        self.run_check(self.root)
        self.assertEqual(self.digest(ROOT / REGISTER), self.register_before)


if __name__ == "__main__":
    unittest.main()
