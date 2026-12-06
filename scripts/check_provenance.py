#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Check the provenance register of the project (SEC-01, QG-04).

The register names every library, font, voice, dataset and symbol package of
the project. This tool compares that register with the repository and reports
every gap, so a dependency, an asset or a channel cannot be added without a
register entry.

Checked:
  - every dependency of app/package.json has a register entry with a
    licence, and the version of the entry is the version of the lock file;
  - the artwork and the starter pack of the repository are in the register,
    with the version and the licence of the source registry (the artwork
    licence is CC BY 4.0, D-003);
  - the register names the confidential reporting channel of SECURITY.md and
    SECURITY.md names a private channel, not a public issue;
  - every entry carries all fields and is named in the document.

Exit code 1 means a violation: the reason is printed for every gap. Exit
code 0 means the register is complete. The tool needs no network.
"""
import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REGISTER = Path("docs/07-project/provenance-register.json")
DOCUMENT = Path("docs/07-project/PROVENANCE-REGISTER.md")
PACKAGE = Path("app/package.json")
LOCKFILE = Path("app/package-lock.json")
ARTWORK = Path("app/src/symbols/artwork.ts")
STARTER_PACK = Path("app/src/symbols/starter-pack.ts")
SECURITY = Path("SECURITY.md")

# The kinds an entry of the register may have.
KINDS = (
    "library",
    "font",
    "voice",
    "dataset",
    "symbol-package",
    "licence",
    "reporting-channel",
    "hosting",
)
# The fields every entry has to carry.
REQUIRED_FIELDS = (
    "id",
    "name",
    "kind",
    "version",
    "license",
    "origin",
    "use",
    "state",
    "verification",
)
# The licence of the original artwork of the project (D-003).
ARTWORK_LICENSE = "CC BY 4.0"
# The licence a dependency has to carry.
UNKNOWN = "unknown"


def missing(value):
    """True when a field carries no fact."""
    if not isinstance(value, str):
        return True
    text = value.strip().lower()
    return text == "" or text == UNKNOWN


def read_text(path):
    """The content of a file of the repository."""
    return path.read_text(encoding="utf-8")


def constant(text, name):
    """The value of an exported string constant of a TypeScript module."""
    match = re.search(r"export const " + name + r' = "([^"]*)"', text)
    return match.group(1) if match else None


def load_register(root, register_path):
    """The machine-readable register; a missing file is a violation."""
    path = root / register_path
    if not path.is_file():
        return None, ["the provenance register is missing: " + str(register_path)]
    try:
        data = json.loads(read_text(path))
    except (json.JSONDecodeError, UnicodeDecodeError) as error:
        return None, ["the provenance register is not valid JSON: " + str(error)]
    if not isinstance(data, dict):
        return None, ["the provenance register is not an object"]
    return data, []


def entries_of(data):
    """The entries of the register."""
    entries = data.get("entries")
    return entries if isinstance(entries, list) else []


def find_entry(entries, kind, name=None, code_id=None):
    """The entry of a kind that names a package or carries a code id."""
    for entry in entries:
        if not isinstance(entry, dict) or entry.get("kind") != kind:
            continue
        if code_id is not None and entry.get("code_id") == code_id:
            return entry
        if name is not None and str(entry.get("name", "")).lower() == str(name).lower():
            return entry
    return None


def dependency_map(package):
    """Every dependency of the application with its section and its range."""
    found = {}
    for section in ("dependencies", "devDependencies"):
        declared = package.get(section)
        if isinstance(declared, dict):
            for name, spec in declared.items():
                found[name] = {"section": section, "spec": spec}
    return found


def lock_versions(root):
    """The installed version of every package of the lock file."""
    path = root / LOCKFILE
    if not path.is_file():
        return {}
    data = json.loads(read_text(path))
    versions = {}
    for key, value in (data.get("packages") or {}).items():
        if key.startswith("node_modules/") and isinstance(value, dict) and "version" in value:
            versions[key[len("node_modules/"):]] = value["version"]
    return versions


def check_dependencies(root, data):
    """Every dependency needs an entry with a licence and the right version."""
    violations = []
    package_path = root / PACKAGE
    if not package_path.is_file():
        return ["the dependency list is missing: " + str(PACKAGE)]
    package = json.loads(read_text(package_path))
    versions = lock_versions(root)
    entries = entries_of(data)
    for name, info in sorted(dependency_map(package).items()):
        entry = find_entry(entries, "library", name=name)
        if entry is None:
            violations.append(
                "the dependency '" + name + "' (" + info["section"] + ") has no entry in the provenance register"
            )
            continue
        licence = entry.get("license")
        if missing(licence) or str(licence).strip().lower().startswith(UNKNOWN):
            violations.append(
                "the dependency '" + name + "' has a register entry without a licence"
            )
        installed = versions.get(name)
        if installed is not None and entry.get("version") != installed:
            violations.append(
                "the register names the dependency '" + name + "' with the version '"
                + str(entry.get("version")) + "', but the lock file has '" + installed + "'"
            )
    return violations


def check_symbol_package(root, data, source, prefix_name, id_name, version_name, license_name, label, required_license):
    """One symbol package of the repository has to be in the register."""
    violations = []
    path = root / source
    if not path.is_file():
        return ["the symbol registry is missing: " + str(source)]
    text = read_text(path)
    code_id = constant(text, id_name)
    version = constant(text, version_name)
    license_text = constant(text, license_name)
    if code_id is None:
        return ["the symbol registry " + str(source) + " names no " + id_name]
    entries = entries_of(data)
    entry = find_entry(entries, "symbol-package", code_id=code_id)
    if entry is None:
        return [
            "the symbol package '" + code_id + "' (" + label + ") has no entry in the provenance register"
        ]
    if entry.get("version") != version:
        violations.append(
            "the register names the symbol package '" + code_id + "' with the version '"
            + str(entry.get("version")) + "', but the registry has '" + str(version) + "'"
        )
    if entry.get("license") != license_text:
        violations.append(
            "the register names the symbol package '" + code_id + "' with the licence '"
            + str(entry.get("license")) + "', but the registry has '" + str(license_text) + "'"
        )
    if required_license and license_text != required_license:
        violations.append(
            "the licence of the symbol package '" + code_id + "' is '" + str(license_text)
            + "', but the project requires '" + required_license + "' (D-003)"
        )
    return violations


def check_artwork(root, data):
    """The artwork and the starter pack of the repository are registered."""
    violations = check_symbol_package(
        root,
        data,
        ARTWORK,
        "ARTWORK_ID_PREFIX",
        "ARTWORK_ID_PREFIX",
        "ARTWORK_VERSION",
        "ARTWORK_LICENSE",
        "original artwork of the project",
        ARTWORK_LICENSE,
    )
    violations += check_symbol_package(
        root,
        data,
        STARTER_PACK,
        "STARTER_PACK_ID",
        "STARTER_PACK_ID",
        "STARTER_PACK_VERSION",
        "STARTER_CONTENT_LICENSE",
        "starter symbol pack",
        None,
    )
    return violations


def check_reporting_channel(root, data):
    """The confidential reporting channel of SECURITY.md is registered."""
    violations = []
    entries = entries_of(data)
    channels = [entry for entry in entries if isinstance(entry, dict) and entry.get("kind") == "reporting-channel"]
    if not channels:
        return ["the register names no confidential reporting channel"]
    path = root / SECURITY
    if not path.is_file():
        return ["SECURITY.md is missing, the confidential reporting channel cannot be read"]
    security = read_text(path)
    if re.search(r"public issue", security, re.IGNORECASE):
        violations.append("SECURITY.md points to a public issue instead of a private channel")
    for entry in channels:
        name = str(entry.get("name", entry.get("id")))
        quote = entry.get("security_md_quote")
        if missing(quote):
            violations.append(
                "the reporting channel '" + name + "' names no quote of SECURITY.md"
            )
            continue
        if quote not in security:
            violations.append(
                "the reporting channel '" + name + "' is not named in SECURITY.md"
            )
        if "private" not in str(quote).lower():
            violations.append(
                "the reporting channel '" + name + "' is not a private channel"
            )
        origin = str(entry.get("origin", "")).lower()
        if "/issues" in origin:
            violations.append(
                "the reporting channel '" + name + "' points to a public issue tracker"
            )
    return violations


def check_entries(root, data):
    """Every entry carries all fields and is named in the document."""
    violations = []
    entries = entries_of(data)
    if not entries:
        return ["the provenance register holds no entry"]
    document = ""
    document_path = root / DOCUMENT
    if document_path.is_file():
        document = read_text(document_path)
    else:
        violations.append("the document of the register is missing: " + str(DOCUMENT))
    seen = set()
    for entry in entries:
        if not isinstance(entry, dict):
            violations.append("an entry of the register is not an object")
            continue
        identifier = str(entry.get("id", "<without id>"))
        if identifier in seen:
            violations.append("the register names the entry '" + identifier + "' twice")
        seen.add(identifier)
        for field in REQUIRED_FIELDS:
            if field not in entry:
                violations.append("the entry '" + identifier + "' has no field '" + field + "'")
            elif missing(entry.get(field)) and field not in ("version", "license"):
                violations.append("the entry '" + identifier + "' has an empty field '" + field + "'")
        if entry.get("kind") not in KINDS:
            violations.append(
                "the entry '" + identifier + "' has the unknown kind '" + str(entry.get("kind")) + "'"
            )
        state = str(entry.get("state", "")).lower()
        if (
            state.startswith("included")
            and entry.get("kind") in ("library", "font", "voice", "dataset", "symbol-package")
            and missing(entry.get("license"))
        ):
            violations.append(
                "the entry '" + identifier + "' is included, so its licence has to be known"
            )
        if document and identifier not in document:
            violations.append(
                "the entry '" + identifier + "' is not named in " + str(DOCUMENT)
            )
    return violations


def main(argv=None):
    """Run the check; the exit code 1 means a violation."""
    parser = argparse.ArgumentParser(
        description="Check the provenance register of the project (SEC-01)."
    )
    parser.add_argument("--root", default=str(ROOT), help="root of the repository to check")
    parser.add_argument(
        "--register", default=str(REGISTER), help="path of the machine-readable register"
    )
    args = parser.parse_args(argv)
    root = Path(args.root).resolve()
    register_path = Path(args.register)
    data, violations = load_register(root, register_path)
    if data is not None:
        violations += check_entries(root, data)
        violations += check_dependencies(root, data)
        violations += check_artwork(root, data)
        violations += check_reporting_channel(root, data)
    if violations:
        for violation in violations:
            print("VIOLATION: " + violation, file=sys.stderr)
        print("PROVENANCE CHECK: " + str(len(violations)) + " violation(s) found")
        return 1
    print("PROVENANCE CHECK: ok, every dependency, symbol package and reporting channel is registered")
    return 0


if __name__ == "__main__":
    sys.exit(main())
