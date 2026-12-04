"""Validate the original draft geometry and render a static A4 comparison."""
import argparse
import html
import json
from pathlib import Path
import re
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent
ITEMS = (
    ("help", "Hilfe"), ("stop", "Stopp"), ("pause", "Pause"), ("finished", "Fertig"),
    ("toilet-place", "Toilette"), ("toilet-action", "Auf die Toilette gehen"),
    ("i", "Ich"), ("more", "Mehr"), ("different", "Anders"), ("where", "Wo?"),
    ("drink", "Trinken"), ("wash-hands", "Hände waschen"),
)
TAGS = {"path", "circle", "ellipse", "rect", "line", "polyline", "polygon"}
ATTRS = set("d cx cy r rx ry x y x1 y1 x2 y2 width height points fill stroke stroke-width stroke-linecap stroke-linejoin transform".split())
COLORS = {"#145A53", "#F6F1E8", "#182B2A", "#C48C4B", "none", "currentColor"}
GRAY = {"#145A53": "#3A3A3A", "#F6F1E8": "#F1F1F1", "#182B2A": "#222222", "#C48C4B": "#767676"}


def geometry(source, gray):
    if not isinstance(source, str) or not 1 <= len(source) <= 5000 or "<!" in source or "&" in source:
        raise ValueError("Invalid source geometry")
    container = ET.fromstring("<g>" + source + "</g>")
    if not 1 <= len(container) <= 16 or (container.text or "").strip():
        raise ValueError("Unexpected SVG content")
    for node in container:
        if node.tag not in TAGS or set(node.attrib) - ATTRS or len(node) or (node.text or "").strip() or (node.tail or "").strip():
            raise ValueError("Unexpected shape")
        for key, value in node.attrib.items():
            if key in {"fill", "stroke"}:
                if value not in COLORS:
                    raise ValueError(f"Unknown color: {value}")
                if gray:
                    node.set(key, GRAY.get(value, value))
            elif not re.fullmatch(r"[a-zA-Z0-9. ,()\n+\-]+", value):
                raise ValueError(f"Disallowed attribute: {key}")
    return "".join(ET.tostring(node, encoding="unicode") for node in container)


def render(records, gray):
    if [r["id"] for r in records] != [i for i, _ in ITEMS]:
        raise ValueError("Unexpected concept order or identity")
    parts = ['<svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="0 0 1000 1414" role="img">',
             '<title>PhairCom – zwölf Bildbegriffe in zwei Stilen</title>',
             '<rect width="1000" height="1414" fill="white"/>',
             '<g font-family="DejaVu Sans, sans-serif" fill="#222222">',
             '<text x="44" y="58" font-size="35" font-weight="700">PhairCom · Bildzeichen im Vergleich</text>',
             '<text x="45" y="94" font-size="22">A: ruhige Farbflächen · B: klare Konturen</text>',
             '<text x="45" y="123" font-size="17">Entwurf für die Verständlichkeitsprüfung · keine fertige Symbolbibliothek</text>']
    for i, ((_, label), record) in enumerate(zip(ITEMS, records)):
        if set(record) != {"id", "label", "fill", "outline"}:
            raise ValueError("Unexpected fields")
        x, y = 44 + (i % 3) * 308, 155 + (i // 3) * 295
        parts += [
          f'<g transform="translate({x} {y})">',
          '<rect width="292" height="268" rx="14" fill="#FFFFFF" stroke="#B5B5B5" stroke-width="2"/>',
          f'<text x="146" y="39" text-anchor="middle" font-size="20" font-weight="700">{html.escape(label)}</text>',
        ]
        for n, style in enumerate(("fill", "outline")):
            sx = 16 + n * 134
            background = "#F1F1F1" if gray else "#F6F1E8"
            parts += [
              f'<rect x="{sx}" y="66" width="124" height="124" rx="12" fill="{background}"/>',
              f'<svg x="{sx+8}" y="74" width="108" height="108" viewBox="0 0 64 64" color="#182B2A">',
              geometry(record[style], gray),
              '</svg>',
              f'<text x="{sx+62}" y="225" text-anchor="middle" font-size="20">{"AB"[n]}</text>',
            ]
        parts.append('</g>')
    parts += ['<text x="45" y="1360" font-size="17">Synthetische Inhalte · Motivwahl und Graustufen im nächsten Test vergleichen</text>', '</g></svg>']
    return "\n".join(parts) + "\n"


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--gray", action="store_true")
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    args.output.write_text(render(json.loads((ROOT / "draft-geometry.json").read_text()), args.gray), encoding="utf-8")
