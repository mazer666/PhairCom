"""Generate one static, unlabeled participant card from one reviewed local PNG."""

import argparse
import base64
import io
from pathlib import Path
import re

from PIL import Image, ImageOps

SIZE = (72, 72)
CODE = re.compile(r"[A-HJ-NP-Z2-9]{6}")


def prepare(source, destination, grayscale):
    if not CODE.fullmatch(destination.stem) or destination.suffix != ".html":
        raise ValueError("use an opaque six-character card code as the .html file name")

    with Image.open(source, formats=["PNG"]) as image:
        if image.size != SIZE or getattr(image, "n_frames", 1) != 1:
            raise ValueError("use one reviewed 72 × 72 px PNG, not a contact sheet")
        # Fresh pixels only: do not copy source filenames, EXIF, text or profiles.
        tile = Image.new("RGB", SIZE, "white")
        foreground = image.convert("RGBA")
        tile.paste(foreground, mask=foreground.getchannel("A"))
        if grayscale:
            tile = ImageOps.grayscale(tile)
        encoded = io.BytesIO()
        tile.save(encoded, format="PNG")
    pixels = base64.b64encode(encoded.getvalue()).decode("ascii")
    document = f"""<!doctype html>
<html lang="de-AT">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; base-uri 'none'; form-action 'none'">
<title>Bild</title>
<main><img src="data:image/png;base64,{pixels}" width="72" height="72" alt="Bildmotiv"></main>
</html>
"""
    with destination.open("x", encoding="utf-8") as output:
        output.write(document)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("destination", type=Path)
    parser.add_argument("--gray", action="store_true")
    args = parser.parse_args()
    try:
        prepare(args.source, args.destination, args.gray)
    except (OSError, ValueError) as error:
        parser.exit(1, f"{error}\n")


if __name__ == "__main__":
    main()
