"""Stage only the approved synthetic browser preview, not the repo tree."""
from pathlib import Path

here = Path(__file__).resolve().parent
repo = here.parents[1]
source = repo / "experiments" / "m0-device-spike" / "routine-browser" / "index.html"
dist = here / "dist"
dist.mkdir(exist_ok=True)
if any(item.name not in {"index.html", "_headers"} or item.is_symlink() or not item.is_file()
       for item in dist.iterdir()):
    raise SystemExit("Unexpected output in dist; clear that directory and rerun.")
html = source.read_text(encoding="utf-8")
entry = "Ohne Anmeldung oder Internetverbindung."
if html.count(entry) != 1 or "Vorlage kopieren" not in html:
    raise SystemExit("Routine preview changed. Review the exact staging scope.")
preview = ("Private Testvorschau. Zum Öffnen ist eine Internetverbindung nötig. "
           "Bearbeitung und Export geschehen im Browser. Bitte nur mit Beispieldaten testen.")
(dist / "index.html").write_text(html.replace(entry, preview), encoding="utf-8")
(dist / "_headers").write_text(
    "/*\n  Cache-Control: private, no-store\n  X-Robots-Tag: noindex, nofollow\n"
    "  Referrer-Policy: no-referrer\n  X-Content-Type-Options: nosniff\n",
    encoding="utf-8",
)
print("Staged the synthetic routine preview; no deployment performed.")
