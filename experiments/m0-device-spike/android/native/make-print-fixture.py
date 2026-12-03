"""Generate the one-page M0 synthetic print asset, with no runtime/user input."""
from pathlib import Path
import re
import sys

# Fixed A4 portrait in PDF points; 72 points = 25.4 mm.
WIDTH, HEIGHT = (595.276, 841.89)
LEFT, TOP, CELL_WIDTH, CELL_HEIGHT = (60, 700, 118, 127)


def make_pdf(labels):
    def label_at(text, x, y, size):
        # The caller only accepts plain ASCII fixture labels; the title is constant.
        return f"BT /F1 {size} Tf {x} {y} Td ({text}) Tj ET\n"

    page = "0 g 0 G 1 w\n" + label_at("PhairCom | Meine Tafel", LEFT, 753, 24)
    page += label_at("4 x 4 | Testtafel", LEFT, 723, 12)
    for slot, label in enumerate(labels):
        row, column = divmod(slot, 4)
        x = LEFT + column * CELL_WIDTH
        y = TOP - (row + 1) * CELL_HEIGHT
        page += f"{x + 3} {y + 3} {CELL_WIDTH - 6} {CELL_HEIGHT - 6} re S\n"
        page += label_at(label, x + 17, y + 57, 19)
    stream = page.encode("ascii")
    objects = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        (f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {WIDTH} {HEIGHT}] "
         "/Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>").encode("ascii"),
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>",
        f"<< /Length {len(stream)} >>\nstream\n".encode() + stream + b"endstream",
    ]
    pdf = bytearray(b"%PDF-1.4\n")
    offsets = []
    for index, obj in enumerate(objects, 1):
        offsets.append(len(pdf))
        pdf += f"{index} 0 obj\n".encode() + obj + b"\nendobj\n"
    xref_offset = len(pdf)
    table = "0000000000 65535 f \n" + "".join(f"{offset:010d} 00000 n \n" for offset in offsets)
    pdf += (f"xref\n0 {len(objects) + 1}\n{table}trailer\n"
            f"<< /Size {len(objects) + 1} /Root 1 0 R >>\nstartxref\n{xref_offset}\n%%EOF\n").encode()
    return pdf


def main():
    html, output = map(Path, sys.argv[1:])
    board_regions = re.findall(r'<div class="board"[^>]*>(.*?)</div>',
                               html.read_text(encoding="utf-8"), flags=re.DOTALL)
    if len(board_regions) != 1:
        raise SystemExit("Expected one fixed board fixture.")
    buttons = re.findall(r"<button\b[^>]*>(.*?)</button>", board_regions[0], flags=re.DOTALL)
    if len(buttons) != 16 or any(re.fullmatch(r"[A-Za-z]{1,8}", label) is None for label in buttons):
        raise SystemExit("Expected 16 short plain fixture labels; review print layout for changes.")
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_bytes(make_pdf(buttons))


if __name__ == "__main__":
    main()
