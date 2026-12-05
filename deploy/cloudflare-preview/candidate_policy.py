"""Read-only integrity gate for a locally staged synthetic public demo."""

import argparse
import base64
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re

FILES = {"index.html", "_headers"}
HEADER_BASE = (
    "/*\n  Cache-Control: private, no-store\n  X-Robots-Tag: noindex, nofollow\n"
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
    blocks = re.findall(rf"<{tag}>(.*?)</{tag}>", html, re.DOTALL)
    if len(blocks) != 1:
        raise ValueError(f"expected exactly one inline {tag} block")
    return base64.b64encode(hashlib.sha256(blocks[0].encode("utf-8")).digest()).decode("ascii")


def public_headers(html):
    parser = StaticMarkup()
    parser.feed(html)
    parser.close()
    script_hash = inline_hash(html, "script")
    style_hash = inline_hash(html, "style")
    return HEADER_BASE + (
        f"  Content-Security-Policy: default-src 'none'; script-src 'sha256-{script_hash}'; "
        f"style-src 'sha256-{style_hash}'; img-src data:; connect-src 'none'; "
        "base-uri 'none'; form-action 'none'; frame-ancestors 'none'\n"
    )


def inspect_candidate(directory):
    if directory.is_symlink() or not directory.is_dir():
        raise ValueError("candidate must be a real local directory")
    entries = {item.name: item for item in directory.iterdir()}
    if set(entries) != FILES or any(item.is_symlink() or not item.is_file() for item in entries.values()):
        raise ValueError("candidate must contain exactly two regular files: index.html and _headers")
    data = {name: entries[name].read_bytes() for name in sorted(FILES)}
    html = data["index.html"].decode("utf-8")
    for marker in ("publicBadge", "publicIntro", "publicCaution", "publicPrivacy"):
        if html.count(f'data-ui="{marker}"') != 1:
            raise ValueError(f"expected public notice marker {marker}")
    if "Öffentliche Demo · Vorabversion" not in html or "nicht für den produktiven Einsatz" not in html:
        raise ValueError("public demo notice is missing")
    if data["_headers"] != public_headers(html).encode("utf-8"):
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
