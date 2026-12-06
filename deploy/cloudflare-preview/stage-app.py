"""
Stage the current application as the public browser demo.

The public demo shows the development state of the repository, not a frozen
prototype: the bundle is built from the application of the checked-out commit
and names that commit on the page. The staged files are the application
itself, the response headers and the offline worker; nothing is deployed
from here.

Rules of the public demo:
- Only the synthetic data of the application is published.
- The visitors are told that it is a preview and that they must not enter
  personal or sensitive data.
- The bundle stays offline capable: no request leaves the device.
"""

import argparse
from pathlib import Path
import subprocess

from candidate_policy import public_headers

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--public-demo", action="store_true",
                    help="Add the public wording. Without it the private wording is staged.")
parser.add_argument("--commit", default="",
                    help="The commit that is published. It is read from the repository if it is not given.")
args = parser.parse_args()

here = Path(__file__).resolve().parent
repo = here.parents[1]
build = repo / "app" / "dist-app"
dist = here / "dist"
expected = {"index.html", "_headers", "sw.js"}


def git(*parts):
    """The output of a git command, or an empty text if git is not available."""
    try:
        result = subprocess.run(
            ["git", "-C", str(repo), *parts], check=True, capture_output=True, text=True,
        )
    except (OSError, subprocess.CalledProcessError):
        return ""
    return result.stdout.strip()


if not (build / "index.html").is_file():
    raise SystemExit(
        "The application is not built. Run: cd app && npm ci && npm run build"
    )
if dist.is_symlink():
    raise SystemExit("Refusing to stage into a symlinked directory.")
dist.mkdir(exist_ok=True)
for item in dist.iterdir():
    if item.name not in expected:
        raise SystemExit(f"Unexpected output in dist: {item.name}. Clear that directory and rerun.")
    if item.is_symlink() or not item.is_file():
        raise SystemExit("Unexpected output in dist; clear that directory and rerun.")

html = (build / "index.html").read_text(encoding="utf-8")

commit = args.commit or git("rev-parse", "HEAD")
if len(commit) != 40 or any(character not in "0123456789abcdef" for character in commit):
    raise SystemExit(
        "The published commit is unknown. Run this in the repository or pass --commit."
    )
day = git("show", "-s", "--format=%cs", commit)
if len(day) == 10 and day[4] == "-" and day[7] == "-":
    # The date is shown the way a German reader expects it.
    day = day[8:10] + "." + day[5:7] + "." + day[0:4]

# The commit that is published is written into the bundle and named on the
# page, so the public demo always shows the state of the development.
marker = "<!-- phaircom-commit: " + commit + " -->"
if html.count("<body>") != 1:
    raise SystemExit("The body of the application changed. Review the staging scope.")
html = html.replace("<body>", "<body>" + marker)

# The manifest is a separate file and is not published; the demo has no
# installation prompt, so the link is removed.
manifest_link = '<link rel="manifest" href="./manifest.webmanifest" />'
if html.count(manifest_link) != 1:
    raise SystemExit("The manifest link of the application changed. Review the staging scope.")
html = html.replace(manifest_link, "")

if args.public_demo:
    title_old = "<title>PhairCom</title>"
    title_new = "<title>PhairCom · Öffentliche Demo (Vorabversion)</title>"
    if html.count(title_old) != 1:
        raise SystemExit("The title of the application changed. Review the staging scope.")
    html = html.replace(title_old, title_new)

    banner = (
        '<p class="notice demo-notice" role="note">'
        "<strong>Öffentliche Demo · Vorabversion.</strong> "
        "Bearbeitung und Export geschehen im Browser, ein Konto gibt es nicht. "
        "Die Demo überträgt deine Eingaben nicht. "
        "Bitte keine persönlichen oder sensiblen Daten eingeben."
        "</p>"
    )
    stand = (
        '<p class="notice demo-stand" role="note">'
        f"Stand: <code>{commit[:7]}</code>"
        + (f" vom {day}. " if day else ". ")
        + "Dieser Stand wird mit jedem Commit neu veröffentlicht."
        "</p>"
    )
    if html.count("<body>") != 1:
        raise SystemExit("The body of the application changed. Review the staging scope.")
    html = html.replace("<body>", "<body>" + banner + stand)

(dist / "index.html").write_bytes(html.encode("utf-8"))
(dist / "_headers").write_bytes(public_headers(html, bundle="app").encode("utf-8"))
worker = build / "sw.js"
if worker.is_file():
    source = worker.read_text(encoding="utf-8")
    # The manifest is not published, so it is not part of the offline shell
    # either; a missing file would fail the preparation of the worker.
    old_shell = 'const SHELL_ASSETS = ["./index.html", "./manifest.webmanifest"];'
    new_shell = 'const SHELL_ASSETS = ["./index.html"];'
    if source.count(old_shell) != 1:
        raise SystemExit("The shell of the worker changed. Review the staging scope.")
    (dist / "sw.js").write_bytes(source.replace(old_shell, new_shell).encode("utf-8"))
print(f"Staged the application of {commit[:7]} for the public demo; no deployment performed.")
