"""The relative links of the documentation point to existing files.

A link that points to a file that does not exist is a broken promise in the
repository: a reader follows it and finds nothing. The test walks the
markdown files of the repository and checks every relative link. External
links are not followed, because the test needs no network.
"""

import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LINK = re.compile(r"\[[^\]]*\]\(([^)\s]+)\)")
SKIP_PARTS = {"node_modules", ".git", "dist", "dist-app", "build", "deploy"}


def markdown_files():
    """Every markdown file of the repository that is not a build artefact."""
    for path in sorted(ROOT.rglob("*.md")):
        if any(part in SKIP_PARTS for part in path.parts):
            continue
        yield path


class DocumentationLinksTest(unittest.TestCase):
    """Every relative link of the documentation points to an existing file."""

    def test_every_relative_link_points_to_an_existing_file(self):
        broken = []
        for path in markdown_files():
            text = path.read_text(encoding="utf-8", errors="ignore")
            for match in LINK.finditer(text):
                link = match.group(1)
                if link.startswith(("http://", "https://", "mailto:", "#")):
                    continue
                target = (path.parent / link.split("#")[0]).resolve()
                if not target.exists():
                    broken.append(f"{path.relative_to(ROOT)} -> {link}")
        self.assertEqual(broken, [], "broken links: " + "; ".join(broken))


if __name__ == "__main__":
    unittest.main()
