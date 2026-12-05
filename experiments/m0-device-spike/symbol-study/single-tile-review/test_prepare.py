"""Standard-library unittest wrapper for the optional Pillow-based lab."""

import base64
import hashlib
import io
from pathlib import Path
import tempfile
import unittest

from PIL import Image, PngImagePlugin

from prepare import prepare


class PrepareCardTest(unittest.TestCase):
    def test_isolated_color_and_gray_cards(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            source = root / "subject-reference.png"
            png_info = PngImagePlugin.PngInfo()
            png_info.add_text("Description", "confidential-test-label")
            Image.new("RGB", (72, 72), (19, 151, 110)).save(source, pnginfo=png_info)
            original = hashlib.sha256(source.read_bytes()).digest()

            for code, gray in (("KT9W3B", False), ("NM3D7C", True)):
                target = root / f"{code}.html"
                prepare(source, target, gray)
                html = target.read_text(encoding="utf-8")
                self.assertNotIn(source.name, html)
                self.assertNotIn("confidential-test-label", html)
                self.assertEqual(html.count("<img "), 1)
                encoded = html.split("base64,", 1)[1].split('"', 1)[0]
                with Image.open(io.BytesIO(base64.b64decode(encoded))) as tile:
                    self.assertEqual(tile.size, (72, 72))
                    self.assertEqual(tile.mode, "L" if gray else "RGB")
                    self.assertFalse(tile.info)
                    if not gray:
                        self.assertEqual(tile.getpixel((1, 1)), (19, 151, 110))
                before = target.read_bytes()
                with self.assertRaises(FileExistsError):
                    prepare(source, target, gray)
                self.assertEqual(before, target.read_bytes())
            self.assertEqual(original, hashlib.sha256(source.read_bytes()).digest())

    def test_rejects_wrong_size_and_unstructured_code(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            source = root / "sheet.png"
            Image.new("RGB", (144, 72), "white").save(source)
            with self.assertRaises(ValueError):
                prepare(source, root / "M8XV2P.html", False)
            with self.assertRaises(ValueError):
                prepare(source, root / "subject.html", False)
            self.assertFalse(list(root.glob("*.html")))


if __name__ == "__main__":
    unittest.main()
