"""Stage only the approved synthetic browser preview, not the repo tree."""
import argparse
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--public-demo", action="store_true",
                    help="Add the public prototype and data-entry notices. Does not publish.")
public_demo = parser.parse_args().public_demo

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
def label_for_variant(marker, variant):
    old = f'data-ui="{marker}"'
    if html.count(old) != 1:
        raise SystemExit("Demo notice marker changed. Review before publishing.")
    return html.replace(old, f'data-ui="{variant}"')


if public_demo:
    changes = {
        "PhairCom · Browser-M0B": "PhairCom",
        "Prototyp mit synthetischen Beispielinhalten": "Öffentliche Demo · Vorabversion",
        "Browser-Prototyp": "Routinen ausprobieren",
        ("Eine kleine, rein lokale Browserversion zum Ausprobieren einer Vorlage und ihrer druckbaren Kopie. "
         + entry): (
            "Bearbeite eine Beispielroutine und exportiere sie als PDF oder Word-Datei. "
            "Keine Anmeldung nötig. Nur zum Ausprobieren, nicht für den produktiven Einsatz."
            "</p><p class=\"intro\"><strong data-ui=\"publicCaution\">Bitte keine persönlichen oder sensiblen Daten eingeben.</strong> "
            "<span data-ui=\"publicPrivacy\">Die Demo überträgt deine Eingaben nicht. Wenn du „Kopie lokal speichern“ wählst, "
            "bleibt die Kopie in diesem Browser.</span>"
        ),
        "PhairCom M0B · synthetische Beispielinhalte": "PhairCom · Öffentliche Vorabversion",
        "Offline · ohne Telemetrie · ohne externe Ressourcen": "Bearbeitung im Browser · Hosting über Cloudflare",
    }
    for old, new in changes.items():
        if html.count(old) != 1:
            raise SystemExit("Demo notice target changed. Review before publishing.")
        html = html.replace(old, new)
    for marker, variant in {"intro": "publicIntro", "badge": "publicBadge", "eyebrow": "publicEyebrow",
                            "footerBrand": "publicFooter", "footerAbout": "cloudflare"}.items():
        html = label_for_variant(marker, variant)
    html = html.replace(' data-ui="brand"', "")
else:
    html = html.replace(entry, preview)
    html = label_for_variant("intro", "privateIntro")
(dist / "index.html").write_text(html, encoding="utf-8")
(dist / "_headers").write_text(
    "/*\n  Cache-Control: private, no-store\n  X-Robots-Tag: noindex, nofollow\n"
    "  Referrer-Policy: no-referrer\n  X-Content-Type-Options: nosniff\n",
    encoding="utf-8",
)
print("Staged the synthetic routine preview; no deployment performed.")
