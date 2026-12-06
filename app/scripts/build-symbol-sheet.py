#!/usr/bin/env python3
"""Render the proof sheets of the symbol artwork (SYM-01, F-04).

The script renders every motif of the pilot in both styles, so a reviewer can
look at the whole set and write down the confusions. It writes no symbol
into a board and claims no recognition result.

Usage:
    python3 scripts/build-symbol-sheet.py --out ../docs/05-quality/symbol-sheet.svg
    python3 scripts/build-symbol-sheet.py --gray --png --out /tmp/sheet
"""

import argparse
import html
import json
import re
import subprocess
import sys
from pathlib import Path

APP = Path(__file__).resolve().parent.parent
ARTWORK = APP / "build" / "symbol-artwork.json"
LINE_ART = APP / "build" / "symbol-line-art.json"

TAGS = {"path", "circle", "ellipse", "rect", "line", "polyline", "polygon"}
ATTRS = set(
    "d cx cy r rx ry x y x1 y1 x2 y2 w h width height points fill stroke "
    "stroke-width stroke-linecap stroke-linejoin transform".split()
)
GRAY = {"#145A53": "#3A3A3A", "#F6F1E8": "#F1F1F1", "#182B2A": "#222222", "#C48C4B": "#767676"}

FILL_ROLE = {
    "body": {"fill": "#145A53", "stroke": "#182B2A", "width": "2.5"},
    "accent": {"fill": "#C48C4B", "stroke": "#182B2A", "width": "2.5"},
    "solid": {"fill": "#182B2A", "stroke": "#182B2A", "width": "2.5"},
    "ground": {"fill": "#F6F1E8", "stroke": "#182B2A", "width": "2.5"},
    "line": {"fill": "none", "stroke": "#182B2A", "width": "3"},
}
OUTLINE_ROLE = {
    "body": {"fill": "none", "stroke": "#182B2A", "width": "3.3"},
    "accent": {"fill": "none", "stroke": "#182B2A", "width": "3.3"},
    "solid": {"fill": "#182B2A", "stroke": "#182B2A", "width": "3.3"},
    "ground": {"fill": "#F6F1E8", "stroke": "#182B2A", "width": "3.3"},
    "line": {"fill": "none", "stroke": "#182B2A", "width": "3"},
}


def compile_art():
    """Compile the artwork of the pilot into a JSON file."""
    result = subprocess.run(
        ["npm", "run", "--silent", "build:types"], cwd=APP, capture_output=True, text=True
    )
    if result.returncode != 0:
        sys.stderr.write(result.stdout + result.stderr)
        raise SystemExit("the artwork did not compile")
    result = subprocess.run(
        ["node", "dist/src/tools/dump-symbol-art.js"], cwd=APP, capture_output=True, text=True
    )
    if result.returncode != 0:
        sys.stderr.write(result.stdout + result.stderr)
        raise SystemExit("the artwork could not be written")
    return json.loads(ARTWORK.read_text(encoding="utf-8"))


def geometry(shapes, style, gray):
    """The markup of the shapes, checked against the allowed elements."""
    roles = FILL_ROLE if style == "fill" else OUTLINE_ROLE
    parts = []
    for shape in shapes:
        attrs = dict(shape)
        tag = attrs.pop("kind")
        if tag not in TAGS:
            raise ValueError(f"Unknown shape: {tag}")
        role = attrs.pop("role")
        width = attrs.pop("width", None)
        if "w" in attrs:
            attrs["width"] = attrs.pop("w")
        if "h" in attrs:
            attrs["height"] = attrs.pop("h")
        transform = attrs.pop("transform", None)
        if role not in roles:
            raise ValueError(f"Unknown role: {role}")
        style_of = roles[role]
        for key, value in list(attrs.items()):
            if key not in ATTRS:
                raise ValueError(f"Unknown attribute: {key}")
            if not re.fullmatch(r"[a-zA-Z0-9. ,()\n+\-]+", str(value)):
                raise ValueError(f"Disallowed attribute: {key}")
        rendered = {
            **attrs,
            "fill": style_of["fill"],
            "stroke": style_of["stroke"],
            "stroke-width": str(width if width is not None else style_of["width"]),
            "stroke-linecap": "round",
            "stroke-linejoin": "round",
        }
        if transform is not None:
            rendered["transform"] = transform
        parts.append("<" + tag + " " + " ".join(f'{k}="{v}"' for k, v in rendered.items()) + "/>")
    markup = "".join(parts)
    if gray:
        for color, gray_color in GRAY.items():
            markup = markup.replace(color, gray_color)
    return markup


def render_comparison(records, line_art, gray):
    """The sheet with the current styles and the line drawing next to them."""
    rows = (len(line_art) + 3) // 4
    height = 135 + rows * 245 + 20
    parts = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="297mm" '
        f'height="{height / 990 * 210:.0f}mm" viewBox="0 0 1400 {height}" role="img">',
        "<title>PhairCom &#183; Bildzeichen im Vergleich</title>",
        f'<rect width="1400" height="{height}" fill="white"/>',
        '<g font-family="DejaVu Sans, sans-serif" fill="#222222">',
        '<text x="44" y="52" font-size="30" font-weight="700">PhairCom &#183; Bildzeichen im Vergleich</text>',
        '<text x="45" y="84" font-size="17">'
        + ("Graustufen" if gray else "Farbe")
        + " &#183; links Stil A (ruhige Farbflaechen), Mitte Stil B (klare Konturen), "
        "rechts die Strichzeichnung im Entwurf</text>",
        '<text x="45" y="108" font-size="13">Eigenes Entwurf &#183; keine fremden Bildzeichen &#183; '
        "noch von keiner Person best&#228;tigt</text>",
    ]
    by_id = {record["id"]: record for record in records}
    for i, record in enumerate(line_art):
        current = by_id.get(record["id"])
        x = 40 + (i % 4) * 340
        y = 135 + (i // 4) * 245
        parts += [
            f'<g transform="translate({x} {y})">',
            '<rect width="310" height="210" rx="10" fill="#FFFFFF" stroke="#C8C8C8" stroke-width="1.5"/>',
        ]
        for n, style in enumerate(("fill", "outline")):
            sx = 22 + n * 92
            parts += [
                f'<svg x="{sx}" y="24" width="84" height="84" viewBox="0 0 64 64">',
                geometry(current["shapes"], style, gray) if current else "",
                "</svg>",
            ]
        parts += [
            f'<svg x="206" y="24" width="84" height="84" viewBox="0 0 64 64">',
            geometry(record["shapes"], "outline", gray),
            "</svg>",
            f'<text x="52" y="132" text-anchor="middle" font-size="13" fill="#222222">'
            f'{html.escape(record["label"])}</text>',
            f'<text x="247" y="132" text-anchor="middle" font-size="9" fill="#777777">'
            f'{html.escape(record["id"])}</text>',
            f'<text x="22" y="160" font-size="10" fill="#777777">Stil A</text>',
            f'<text x="114" y="160" font-size="10" fill="#777777">Stil B</text>',
            f'<text x="206" y="160" font-size="10" fill="#777777">Entwurf: Strichzeichnung</text>',
            f'<text x="155" y="185" text-anchor="middle" font-size="10" fill="#555555">'
            "Originalzeichnung dieses Projekts &#183; kein fremdes Bildzeichen</text>",
            "</g>",
        ]
    parts += ["</g></svg>"]
    return "\n".join(parts) + "\n"


def render(records, gray):
    """The A4 sheet with every motif in both styles."""
    parts = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" '
        'viewBox="0 0 1000 1414" role="img">',
        "<title>PhairCom &#183; Bildzeichen im Pr&#252;fbogen</title>",
        '<rect width="1000" height="1414" fill="white"/>',
        '<g font-family="DejaVu Sans, sans-serif" fill="#222222">',
        '<text x="44" y="52" font-size="30" font-weight="700">PhairCom &#183; Bildzeichen</text>',
        '<text x="45" y="82" font-size="17">'
        + ("Graustufen" if gray else "Farbe")
        + " &#183; je Konzept Stil A (ruhige Farbflaechen) und Stil B (klare Konturen)</text>",
        '<text x="45" y="106" font-size="13">Entwurf f&#252;r die Pr&#252;fung der Erkennbarkeit '
        "&#183; noch von keiner Person best&#228;tigt</text>",
    ]
    for i, record in enumerate(records):
        x = 40 + (i % 8) * 115
        y = 130 + (i // 8) * 210
        parts += [
            f'<g transform="translate({x} {y})">',
            '<rect width="105" height="166" rx="10" fill="#FFFFFF" stroke="#C8C8C8" stroke-width="1.5"/>',
        ]
        for n, style in enumerate(("fill", "outline")):
            sx = 5 + n * 50
            parts += [
                f'<svg x="{sx}" y="26" width="46" height="46" viewBox="0 0 64 64">',
                geometry(record["shapes"], style, gray),
                "</svg>",
            ]
        parts += [
            f'<text x="52" y="140" text-anchor="middle" font-size="12" fill="#222222">'
            f'{html.escape(record["label"])}</text>',
            f'<text x="52" y="157" text-anchor="middle" font-size="8" fill="#777777">'
            f'{html.escape(record["id"])}</text>',
            "</g>",
        ]
    parts += ["</g></svg>"]
    return "\n".join(parts) + "\n"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", type=Path, default=APP / "build" / "symbol-sheet.svg")
    parser.add_argument("--gray", action="store_true")
    parser.add_argument("--png", action="store_true", help="write a PNG instead of an SVG")
    parser.add_argument(
        "--compare",
        action="store_true",
        help="write the sheet with the current styles and the line drawing next to them",
    )
    args = parser.parse_args()

    records = compile_art()
    if args.compare:
        line_art = json.loads(LINE_ART.read_text(encoding="utf-8"))
        sheet = render_comparison(records, line_art, args.gray)
    else:
        sheet = render(records, args.gray)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    if args.png:
        import cairosvg
        cairosvg.svg2png(bytestring=sheet.encode("utf-8"), write_to=str(args.out))
    else:
        args.out.write_text(sheet, encoding="utf-8")
    print(f"sheet written: {args.out} ({len(records)} motifs)")


if __name__ == "__main__":
    main()
