# SPDX-License-Identifier: AGPL-3.0-or-later
"""Check which requirement IDs the application implements.

The register knows every normative ID. The application knows which of them
were carried into code. This tool compares both and reports the difference,
so a requirement cannot be called implemented because it was documented
(QG-01, QA-01).

Exit code 1 means an integrity problem: a verified requirement without a
trace in the application code.
"""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
METADATA = Path("docs/01-product/requirements-metadata.json")
SOURCE_DIRS = [Path("app/src"), Path("app/tests"), Path("app/e2e")]
IMPLEMENTATION_DIR = Path("app/src")
# The evidence record file carries the process requirements, for example QA-01.
PROCESS_FILES = [Path("docs/05-quality/EVIDENCE-RECORDS.md")]
EXTENSIONS = {".ts", ".js", ".mjs"}
TOKEN = re.compile(r"(?<![-A-Za-z0-9])([A-Z][A-Z0-9]{1,7}-\d{2,})\b")

# Technical names that look like an identifier but are not requirement IDs.
IGNORED_TOKENS = {"CRC-32", "UTF-8"}
# Prefixes that are used for other identifiers of the project, not for requirements.
IGNORED_PREFIXES = {"EV"}
# Identifiers that were merged into another requirement and therefore are not
# registered on their own (see docs/01-product/BASELINE-ADDITIONS-PROPOSAL.md).
MERGED_IDS = {"REL-04": "COM-09"}

TRACE_IMPLEMENTATION = "implementation"
TRACE_TEST = "test"
TRACE_PROCESS = "process"
TRACE_NONE = "none"


def read_register(root):
    """Read the machine-readable register; a missing file is an integrity problem."""
    path = root / METADATA
    return json.loads(path.read_text(encoding="utf-8"))


def collect_files(root):
    """Every source file of the application, the tests and the evidence records."""
    found = []
    for directory in SOURCE_DIRS:
        base = root / directory
        if not base.is_dir():
            continue
        for path in sorted(base.rglob("*")):
            if path.is_file() and path.suffix in EXTENSIONS:
                found.append(path)
    for relative in PROCESS_FILES:
        path = root / relative
        if path.is_file():
            found.append(path)
    return found


def traces_in(root):
    """Map every requirement ID to the files that mention it."""
    traces = {}
    for path in collect_files(root):
        text = path.read_text(encoding="utf-8")
        relative = path.relative_to(root).as_posix()
        for match in TOKEN.finditer(text):
            traces.setdefault(match.group(1), set()).add(relative)
    return traces


def classify(traces, register):
    """Classify every registered ID by the strongest trace it has."""
    rows = []
    for key in sorted(register):
        files = traces.get(key, set())
        implementation = sorted(f for f in files if f.startswith(IMPLEMENTATION_DIR.as_posix()))
        tests = sorted(f for f in files if f.startswith("app/tests") or f.startswith("app/e2e"))
        process = sorted(f for f in files if f in [p.as_posix() for p in PROCESS_FILES])
        if implementation:
            trace = TRACE_IMPLEMENTATION
        elif tests:
            trace = TRACE_TEST
        elif process:
            trace = TRACE_PROCESS
        else:
            trace = TRACE_NONE
        rows.append({
            "id": key,
            "trace": trace,
            "files": sorted(files),
            "status": register[key].get("status"),
            "evidence": register[key].get("evidence"),
        })
    return rows


def integrity_problems(rows):
    """A verified requirement needs a trace in the implementation, not only a test."""
    problems = []
    for row in rows:
        if row["status"] in {"Verified", "Verifiziert"} and row["trace"] != TRACE_IMPLEMENTATION:
            problems.append(row["id"] + ": verified without an implementation trace")
    return problems


def unknown_ids(traces, register):
    """Identifiers that look like requirement IDs but are not registered."""
    known = set(register) | IGNORED_TOKENS | set(MERGED_IDS)
    return sorted(
        key
        for key in traces
        if key not in known and key.split("-", 1)[0] not in IGNORED_PREFIXES
    )


def render(rows, problems, unknown):
    lines = ["ID | Trace | Status | Files", "--- | --- | --- | ---"]
    for row in rows:
        files = ", ".join(row["files"][:3]) if row["files"] else "-"
        lines.append(f'{row["id"]} | {row["trace"]} | {row["status"]} | {files}')
    lines.append("")
    lines.append(f"registered: {len(rows)}")
    for trace in (TRACE_IMPLEMENTATION, TRACE_TEST, TRACE_PROCESS, TRACE_NONE):
        count = len([row for row in rows if row["trace"] == trace])
        lines.append(f"{trace}: {count}")
    if unknown:
        lines.append("not registered: " + ", ".join(unknown))
    for key, target in sorted(MERGED_IDS.items()):
        lines.append(f"merged: {key} -> {target}")
    for problem in problems:
        lines.append("problem: " + problem)
    return "\n".join(lines)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--json", action="store_true", help="print the result as JSON")
    parser.add_argument("--check", action="store_true", help="fail on an integrity problem")
    args = parser.parse_args()
    try:
        register = read_register(ROOT)
        traces = traces_in(ROOT)
        rows = classify(traces, register)
    except (OSError, ValueError, KeyError) as error:
        parser.exit(1, f"{error}\n")
    problems = integrity_problems(rows)
    unknown = unknown_ids(traces, register)
    if args.json:
        print(json.dumps({"rows": rows, "problems": problems, "unknown": unknown}, indent=2))
    else:
        print(render(rows, problems, unknown))
    if problems and args.check:
        parser.exit(1, "coverage check failed\n")


if __name__ == "__main__":
    main()
