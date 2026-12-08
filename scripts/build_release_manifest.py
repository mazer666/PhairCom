#!/usr/bin/env python3
"""Build the manifest of a delivered artefact (OPS-02).

The manifest names the artefact, the commit it was built from, the size and
the checksum of the bundle and the versions of the toolchain. It is the
integrity evidence for an artefact: a reviewer can compare the checksum with
the file they received.

The script writes no file into the repository; it writes into the build
folder of the application.

Usage:
    python3 scripts/build-release-manifest.py
    python3 scripts/build-release-manifest.py --out app/build/release-manifest.json
"""

import argparse
import hashlib
import json
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / "app"
# The bundle of the build of the application.
BUNDLE = APP / "dist-app" / "index.html"
# The bundle that is published: the staged bundle carries the marker of the
# commit, so it is not the same file as the build result.
PUBLISHED_BUNDLE = ROOT / "deploy" / "cloudflare-preview" / "dist" / "index.html"


def run(command, cwd):
    """Runs a command and returns its output, or an empty string on failure."""
    try:
        result = subprocess.run(
            command, cwd=cwd, capture_output=True, text=True, timeout=60
        )
    except (OSError, subprocess.SubprocessError):
        return ""
    return result.stdout.strip()


def toolchain():
    """The versions of the toolchain that built the artefact."""
    package = json.loads((APP / "package.json").read_text(encoding="utf-8"))
    versions = {
        "node": run(["node", "--version"], APP),
        "npm": run(["npm", "--version"], APP),
    }
    for name, spec in sorted(package.get("devDependencies", {}).items()):
        versions[name] = spec
    return versions


def checksum(path):
    """The SHA-256 of a file, or an empty string when the file is missing."""
    if not path.is_file():
        return ""
    digest = hashlib.sha256()
    digest.update(path.read_bytes())
    return digest.hexdigest()


def relative_name(path: Path) -> str:
    """The name of a file inside the repository, or its absolute name."""
    try:
        return str(path.relative_to(ROOT))
    except ValueError:
        return str(path)


def build_manifest(bundle: Path = None):
    """The manifest of the artefact that is in the build folder.

    The bundle is the file that is published; it defaults to the staged bundle
    of the public demo and falls back to the build result of the application.
    """
    commit = run(["git", "rev-parse", "HEAD"], ROOT)
    if bundle is None:
        bundle = PUBLISHED_BUNDLE if PUBLISHED_BUNDLE.is_file() else BUNDLE
    bundle = bundle.resolve()
    return {
        "artefact": "phaircom-browser-profile",
        "kind": "single file web application",
        "commit": commit,
        "commitShort": commit[:7],
        "builtAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "bundle": {
            "path": relative_name(bundle),
            "bytes": bundle.stat().st_size if bundle.is_file() else 0,
            "sha256": checksum(bundle),
        },
        "toolchain": toolchain(),
        "licence": {
            "code": "AGPL-3.0-or-later",
            "documentation": "CC BY 4.0",
            "artwork": "CC BY 4.0, original work of this project (D-003)",
        },
        "note": (
            "The manifest describes a build artefact, not a release. "
            "No store route and no update promise exist yet."
        ),
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--out",
        type=Path,
        default=APP / "build" / "release-manifest.json",
    )
    parser.add_argument(
        "--bundle",
        type=Path,
        default=PUBLISHED_BUNDLE,
        help="the bundle that is published; the checksum of this file is the evidence",
    )
    args = parser.parse_args()
    manifest = build_manifest(args.bundle)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"manifest written: {args.out} ({manifest['commitShort']})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
