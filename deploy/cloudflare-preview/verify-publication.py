#!/usr/bin/env python3
"""Verify the bundle that is about to be published (OPS-02, #23).

The publication must ship the same bytes that passed the checks of the build
job: the bundle of the checked-out commit and nothing else. The script
compares the manifest of the artefact with the bundle on the disk and with
the commit of the run. A mismatch ends the run with the exit code 1 and a
named reason, before anything is published.

Usage:
    python3 deploy/cloudflare-preview/verify-publication.py \
        --dist deploy/cloudflare-preview/dist \
        --manifest app/build/release-manifest.json \
        --commit <sha>
"""

import argparse
import hashlib
import json
import sys
from pathlib import Path

# The files the Worker needs; nothing else may be published.
EXPECTED_FILES = ("_headers", "index.html", "sw.js")


def fail(reason: str) -> int:
    """Names the reason and ends the run."""
    print(f"PUBLICATION REFUSED: {reason}")
    return 1


def sha256_of(path: Path) -> str:
    """The SHA-256 of a file."""
    digest = hashlib.sha256()
    digest.update(path.read_bytes())
    return digest.hexdigest()


def verify(dist: Path, manifest_path: Path, commit: str) -> int:
    """Compares the bundle with the manifest and with the commit."""
    if not dist.is_dir():
        return fail(f"the directory {dist} of the bundle does not exist")
    names = sorted(entry.name for entry in dist.iterdir() if entry.is_file())
    if names != sorted(EXPECTED_FILES):
        return fail(f"the bundle holds {names} and only {sorted(EXPECTED_FILES)} may be published")
    if not manifest_path.is_file():
        return fail(f"the manifest {manifest_path} is missing")
    try:
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return fail(f"the manifest {manifest_path} is not a readable JSON document")
    if manifest.get("commit") != commit:
        return fail(f"the manifest names the commit {manifest.get('commit')} and not {commit}")
    bundle = manifest.get("bundle")
    if not isinstance(bundle, dict):
        return fail("the manifest carries no bundle")
    index = dist / "index.html"
    measured = sha256_of(index)
    if bundle.get("sha256") != measured:
        return fail(f"the bundle has the checksum {measured} and not {bundle.get('sha256')}")
    if bundle.get("bytes") != index.stat().st_size:
        return fail(f"the bundle has {index.stat().st_size} bytes and not {bundle.get('bytes')}")
    marker = f"phaircom-commit: {commit}"
    if marker not in index.read_text(encoding="utf-8", errors="ignore"):
        return fail(f"the bundle does not carry the marker '{marker}'")
    print(f"PUBLICATION VERIFIED: commit {commit}, bundle {measured}, {index.stat().st_size} bytes")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dist", type=Path, default=Path("deploy/cloudflare-preview/dist"))
    parser.add_argument(
        "--manifest", type=Path, default=Path("app/build/release-manifest.json")
    )
    parser.add_argument("--commit", required=True)
    args = parser.parse_args()
    return verify(args.dist, args.manifest, args.commit)


if __name__ == "__main__":
    sys.exit(main())
