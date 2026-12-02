# SPDX-License-Identifier: AGPL-3.0-or-later
"""Generate the PhairCom catalog and verification matrix from one requirement source."""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PRODUCT = Path("docs/01-product")
FEATURES = Path("docs/03-features")
SOURCE = PRODUCT / "PRODUCT-REQUIREMENTS.md"
METADATA = PRODUCT / "requirements-metadata.json"
INDEX = PRODUCT / "REQUIREMENTS-INDEX.md"
MATRIX = Path("docs/07-project/TRACEABILITY-MATRIX.md")
ROW = re.compile(r"^\|\s*([A-Z]+-\d{2,})\s*\|\s*(.*?)\s*\|\s*(.*?)\s*\|$", re.M)
FIELDS = {"feature", "milestone", "area", "verification", "status", "evidence"}


def read_requirements(root):
    """Reject missing, duplicate, or orphaned requirements rather than guessing."""
    source = (root / SOURCE).read_text(encoding="utf-8")
    metadata = json.loads((root / METADATA).read_text(encoding="utf-8"))
    rows = ROW.findall(source)
    keys = [key for key, _, _ in rows]
    if not keys or len(keys) != len(set(keys)):
        raise ValueError("Missing or duplicate requirement IDs")
    if set(keys) != set(metadata):
        raise ValueError("Requirement IDs and metadata keys differ")
    for key in keys:
        item = metadata[key]
        if set(item) != FIELDS or any(not item[field] for field in FIELDS - {"evidence"}):
            raise ValueError(f"{key}: incomplete metadata")
        feature = root / FEATURES / item["feature"]
        if not feature.is_file() or key not in feature.read_text(encoding="utf-8"):
            raise ValueError(f"{key}: missing feature or backlink")
        if item["status"] == "Verifiziert" and not item["evidence"]:
            raise ValueError(f"{key}: verification without evidence")
    return rows, metadata


def markdown_table(title, header, rows):
    """Render a stable table; newlines and pipes in evidence cannot create columns."""
    lines = [f"# {title}", "", "Generiert durch `scripts/generate_requirement_views.py`. Nicht manuell bearbeiten.", ""]
    lines.append("| " + " | ".join(header) + " |")
    lines.append("| " + " | ".join("---" for _ in header) + " |")
    for row in rows:
        cells = [str(cell).replace("|", r"\|").replace("\n", " ") for cell in row]
        lines.append("| " + " | ".join(cells) + " |")
    return "\n".join(lines) + "\n"


def render_views(root):
    """Build complementary views without duplicating a second normative catalog."""
    rows, metadata = read_requirements(root)
    index_rows = []
    trace_rows = []
    for key, text, acceptance in rows:
        item = metadata[key]
        priority = re.match(r"^(MUSS|SOLL|KANN)\b", text)
        if not priority or not acceptance:
            raise ValueError(f"{key}: priority or acceptance missing")
        feature = f"[{item['feature'].split('-', 2)[0]}-{item['feature'].split('-', 2)[1]}](../03-features/{item['feature']})"
        index_rows.append((key, priority[0], feature, item["milestone"], item["status"]))
        trace_rows.append((key, feature, item["milestone"], item["area"], item["verification"],
                           item["evidence"] or "NOT RUN · noch kein Produktcode", item["status"]))
    return {
        INDEX: markdown_table("Requirements-Index", ("ID", "Priorität", "Feature", "Meilenstein", "Status"), index_rows),
        MATRIX: markdown_table("Traceability-Matrix", ("ID", "Feature", "Meilenstein", "Bereich", "Methode", "Beleg", "Status"), trace_rows),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="fail without rewriting if a view is stale")
    args = parser.parse_args()
    try:
        views = render_views(ROOT)
    except (OSError, ValueError, KeyError) as error:
        parser.exit(1, f"{error}\n")
    for subpath, data in views.items():
        path = ROOT / subpath
        if args.check:
            if not path.is_file() or path.read_text(encoding="utf-8") != data:
                parser.exit(1, f"Stale generated view: {subpath}\n")
        else:
            path.write_text(data, encoding="utf-8")
    print("Requirement views: OK")


if __name__ == "__main__":
    main()
