"""Inspect a staged or extracted print PDF using Poppler and PyMuPDF."""
from pathlib import Path
import subprocess
import sys
import pymupdf

pdf = Path(sys.argv[1])
expected = ("Nein Stopp Hilfe Pause Ja Mehr Fertig Warten Trinken Essen Lesen Musik "
            "Leise Laut Raus Rein").split()
with pymupdf.open(pdf) as doc:
    assert doc.page_count == 1
    page = doc[0]
    assert abs(page.rect.width - 595.276) < .02 and abs(page.rect.height - 841.89) < .02
    cells = page.get_drawings()
    assert len(cells) == 16 and all(cell["color"] == (0, 0, 0) for cell in cells)
    words = [word for word in page.get_text("words") if word[1] > 140]
    assert [word[4] for word in words] == expected
    for index, (cell, word) in enumerate(zip(cells, words, strict=True)):
        row, column = divmod(index, 4)
        rect = cell["rect"]
        assert abs(rect.x0 - (63 + 118 * column)) < .02
        assert abs(rect.y0 - (144.89 + 127 * row)) < .02
        assert rect.width == 112 and abs(rect.height - 121) < .02
        assert (rect + (3, 3, -3, -3)).contains(pymupdf.Rect(word[:4]))
        assert (page.rect + (54, 54, -54, -54)).contains(rect)
    spans = [span for block in page.get_text("dict")["blocks"]
             for line in block.get("lines", []) for span in line["spans"]]
    assert spans and all(span["color"] == 0 for span in spans)
    assert not list(page.annots()) and not page.get_links()
    assert page.get_text().splitlines() == ["PhairCom | Meine Tafel", "4 x 4 | Testtafel", *expected]
    assert not doc.embfile_count()
info = subprocess.check_output(["pdfinfo", str(pdf)], text=True)
assert "595.276 x 841.89 pts (A4)" in info
print("PASS: monochrome one-page A4, all 16 ordered labels inside their fixed slots, safe margins, no UI state, links or attachments.")
