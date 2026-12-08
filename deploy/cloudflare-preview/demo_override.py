"""Write the local override that enables only the existing public demo route.

The override is derived from the committed baseline configuration of the
Worker and grants nothing else: the route that already exists and no metric.
The script needs no credential and no network; it only writes a file next to
the baseline.

The build job and the publish job both run it, so the published Worker uses a
configuration that the repository describes and not one that a person typed.
"""
import json
import sys
from pathlib import Path

BASELINE = {"name": "phaircom-preview",
            "compatibility_date": "2026-12-04",
            "workers_dev": False,
            "preview_urls": False,
            "observability": {"enabled": False},
            "assets": {"directory": "./dist", "not_found_handling": "404-page"}}
OVERRIDE_NAME = "wrangler.protected.local.jsonc"


def unique_keys(pairs):
    """Refuses a configuration that repeats a key."""
    result = dict(pairs)
    if len(result) != len(pairs):
        raise ValueError("Duplicate Wrangler configuration key.")
    return result


def write_override(directory: Path) -> Path:
    """Writes the override of the Worker in the directory and returns its path."""
    baseline = directory / "wrangler.jsonc"
    if baseline.is_symlink():
        raise ValueError("Refusing to read the baseline through a symlink.")
    checked_in = json.loads(baseline.read_text(encoding="utf-8"), object_pairs_hook=unique_keys)
    if checked_in != BASELINE \
       or any(checked_in[key] is not False for key in ("workers_dev", "preview_urls")) \
       or checked_in["observability"]["enabled"] is not False:
        raise ValueError("Baseline changed. Review the Worker and asset scope before preparing an override.")
    local = dict(checked_in, workers_dev=True, send_metrics=False)
    override = directory / OVERRIDE_NAME
    with override.open("w", encoding="utf-8") as output:
        json.dump(local, output, indent=2)
        output.write("\n")
    return override


def main() -> int:
    """Writes the override next to this script."""
    override = write_override(Path(__file__).resolve().parent)
    print(f"Prepared {override.name}. No deployment performed.")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (OSError, ValueError) as error:
        raise SystemExit(str(error))
