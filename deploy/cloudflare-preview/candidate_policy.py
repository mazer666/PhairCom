"""
Read-only integrity gate for a locally staged public demo.

Two bundles are known: the older synthetic routine prototype with two files
and the current application with three files. The gate checks the files that
are present, the notices of the public demo, the commit that is published and
the response headers, and it never stages or publishes anything.
"""

import argparse
import base64
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re

LEGACY_FILES = {"index.html", "_headers"}
APP_FILES = {"index.html", "_headers", "sw.js"}
COMMIT_MARKER = re.compile(r"<!-- phaircom-commit: ([0-9a-f]{40}) -->")
HEADER_BASE = (
    "/*\n  Cache-Control: private, no-store\n  X-Robots-Tag: noindex, nofollow\n"
    "  Referrer-Policy: no-referrer\n  X-Content-Type-Options: nosniff\n"
)
# The application carries its offline worker, and the worker may only store
# the shell of the page if the answer of the server allows it. The demo
# therefore revalidates on every request instead of forbidding any store.
APP_HEADER_BASE = (
    "/*\n  Cache-Control: public, max-age=0, must-revalidate\n"
    "  X-Robots-Tag: noindex, nofollow\n"
    "  Referrer-Policy: no-referrer\n  X-Content-Type-Options: nosniff\n"
)


class StaticMarkup(HTMLParser):
    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name.startswith("on") or name in {"style", "src", "srcset", "action", "formaction", "ping"}:
                raise ValueError(f"unexpected active attribute: {tag}/{name}")
            if name == "href" and not (tag == "a" and (value or "").startswith("#")):
                raise ValueError(f"unexpected navigation target on {tag}")
        if tag in {"iframe", "object", "embed", "base", "link"}:
            raise ValueError(f"unexpected element: {tag}")


def digest(value):
    return hashlib.sha256(value).hexdigest()


def inline_hash(html, tag):
    """The hash of the one inline block of a tag.

    The tag may carry attributes; the build writes the script of the
    application as a module, so the plain form of the tag is not enough.
    """
    blocks = re.findall(rf"<{tag}(?:\s[^>]*)?>(.*?)</{tag}>", html, re.DOTALL)
    if len(blocks) != 1:
        raise ValueError(f"expected exactly one inline {tag} block")
    return base64.b64encode(hashlib.sha256(blocks[0].encode("utf-8")).digest()).decode("ascii")


def public_headers(html, bundle="legacy"):
    """The response headers of the public demo.

    The application bundle also carries its offline worker, so the same
    origin is allowed for the worker and for its script; everything else
    stays blocked.
    """
    parser = StaticMarkup()
    parser.feed(html)
    parser.close()
    script_hash = inline_hash(html, "script")
    style_hash = inline_hash(html, "style")
    scripts = f"script-src 'sha256-{script_hash}'"
    extra = ""
    base = HEADER_BASE
    if bundle == "app":
        scripts += " 'self'"
        extra = " worker-src 'self';"
        base = APP_HEADER_BASE
    # The offline worker reads the shell of its own origin while it is
    # installed, so the application bundle allows the own origin for
    # connections. No other origin is reachable.
    connect = "'self'" if bundle == "app" else "'none'"
    return base + (
        f"  Content-Security-Policy: default-src 'none'; {scripts}; "
        f"style-src 'sha256-{style_hash}'; img-src data:; connect-src {connect}; "
        f"base-uri 'none'; form-action 'none'; frame-ancestors 'none';{extra}\n"
    )


def check_legacy(html):
    for marker in ("publicBadge", "publicIntro", "publicCaution", "publicPrivacy"):
        if html.count(f'data-ui="{marker}"') != 1:
            raise ValueError(f"expected public notice marker {marker}")
    if "Öffentliche Demo · Vorabversion" not in html or "nicht für den produktiven Einsatz" not in html:
        raise ValueError("public demo notice is missing")
    return public_headers(html, bundle="legacy").encode("utf-8")


def check_app(html):
    """The checks of the current application.

    The bundle must name the public demo, warn the visitors and show the
    commit that is published, so the public page always shows the state of
    the development.
    """
    if "Öffentliche Demo · Vorabversion" not in html:
        raise ValueError("public demo notice is missing")
    if "Bitte keine persönlichen oder sensiblen Daten eingeben." not in html:
        raise ValueError("the public caution is missing")
    if "PhairCom · Öffentliche Demo" not in html:
        raise ValueError("the title of the public demo is missing")
    if html.count('class="notice demo-stand"') != 1:
        raise ValueError("the published commit is not named on the page")
    if COMMIT_MARKER.search(html) is None:
        raise ValueError("the published commit is not marked in the bundle")
    return public_headers(html, bundle="app").encode("utf-8")


def inspect_candidate(directory):
    if directory.is_symlink() or not directory.is_dir():
        raise ValueError("candidate must be a real local directory")
    entries = {item.name: item for item in directory.iterdir()}
    names = set(entries)
    if names not in (LEGACY_FILES, APP_FILES):
        raise ValueError("candidate must contain exactly the known files of one bundle")
    if any(item.is_symlink() or not item.is_file() for item in entries.values()):
        raise ValueError("candidate must contain only regular files")
    data = {name: entries[name].read_bytes() for name in sorted(names)}
    html = data["index.html"].decode("utf-8")
    expected = check_legacy(html) if names == LEGACY_FILES else check_app(html)
    if data["_headers"] != expected:
        raise ValueError("candidate headers do not match this exact staged asset")
    return {name: digest(raw) for name, raw in data.items()}


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("directory", type=Path)
    args = cli.parse_args()
    try:
        hashes = inspect_candidate(args.directory)
    except (OSError, ValueError) as error:
        cli.exit(1, f"{error}\n")
    print(json.dumps(hashes, indent=2))
