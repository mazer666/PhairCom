"""Stage the current application for the public demo and write a local-only override.

The script never deploys. It stages the bundle of the checked-out commit and
writes the override that enables only the existing default Worker route.
"""
import argparse
import json
from pathlib import Path
import subprocess
import sys


def unique_keys(pairs):
    result = dict(pairs)
    if len(result) != len(pairs):
        raise ValueError("Duplicate Wrangler configuration key.")
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    route = parser.add_mutually_exclusive_group(required=True)
    route.add_argument("--confirm-owner-access", action="store_true",
                       help="You verified owner-only Access on the exact existing Worker URL.")
    route.add_argument("--confirm-public-demo-route", action="store_true",
                       help="You verified the existing public demo URL and this promotion is authorized.")
    parser.add_argument("--public-demo", action="store_true",
                        help="Stage the explicitly approved public-demo copy.")
    args = parser.parse_args()
    if args.confirm_public_demo_route and not args.public_demo:
        parser.error("Use --public-demo for an already public route. No private copy may be staged there.")

    here = Path(__file__).resolve().parent
    baseline = here / "wrangler.jsonc"
    stage = here / "stage-app.py"
    dist = here / "dist"
    override = here / "wrangler.protected.local.jsonc"
    if baseline.is_symlink() or stage.is_symlink() or dist.is_symlink():
        raise ValueError("Refusing to stage through a symlink.")

    checked_in = json.loads(baseline.read_text(encoding="utf-8"), object_pairs_hook=unique_keys)
    if checked_in != {
        "name": "phaircom-preview",
        "compatibility_date": "2026-12-04",
        "workers_dev": False,
        "preview_urls": False,
        "observability": {"enabled": False},
        "assets": {"directory": "./dist", "not_found_handling": "404-page"},
    } or any(checked_in[key] is not False for key in ("workers_dev", "preview_urls")) \
       or checked_in["observability"]["enabled"] is not False:
        raise ValueError("Baseline changed. Review the Worker and asset scope before preparing an override.")

    stage_command = [sys.executable, str(stage)]
    if args.public_demo:
        stage_command.append("--public-demo")
    subprocess.run(stage_command, check=True)
    assets = list(dist.iterdir())
    if dist.is_symlink() or {p.name for p in assets} != {"index.html", "_headers", "sw.js"} \
       or any(p.is_symlink() or not p.is_file() for p in assets):
        raise ValueError("Staging output must contain only the three expected regular files.")

    local = dict(checked_in, workers_dev=True, send_metrics=False)
    with override.open("w", encoding="utf-8") as output:
        json.dump(local, output, indent=2)
        output.write("\n")
    print(f"Prepared {override.name}. No deployment performed.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, subprocess.CalledProcessError) as error:
        raise SystemExit(str(error))
