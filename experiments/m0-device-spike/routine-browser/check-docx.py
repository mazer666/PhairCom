"""Verify the synthetic browser export, including XML text and native list order."""
import json
import sys
import xml.etree.ElementTree as ET
import zipfile

w = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
contents = {
    "[Content_Types].xml",
    "_rels/.rels",
    "word/document.xml",
    "word/_rels/document.xml.rels",
    "word/numbering.xml",
}

with zipfile.ZipFile(sys.argv[1]) as package:
    assert package.testzip() is None
    assert len(package.namelist()) == len(contents)
    assert set(package.namelist()) == contents
    roots = {name: ET.fromstring(package.read(name)) for name in contents}

for path, root in roots.items():
    if path.endswith(".rels"):
        assert not any(node.get("TargetMode") == "External" for node in root)
if "--language-unset" in sys.argv[3:]:
    assert not any(root.findall(".//w:lang", w) for root in roots.values()), (
        "DOCX must not claim a language when the copy has no document-language metadata"
    )
document = roots["word/document.xml"]
paragraphs = document.findall("w:body/w:p", w)
assert ["".join(node.itertext()) for p in paragraphs for node in p.findall(".//w:t", w)] == json.loads(sys.argv[2])
value = f"{{{w['w']}}}val"
assert paragraphs[0].find("w:pPr/w:outlineLvl", w).get(value) == "0"
for paragraph in paragraphs[1:]:
    number = paragraph.find("w:pPr/w:numPr", w)
    assert number.find("w:ilvl", w).get(value) == "0"
    assert number.find("w:numId", w).get(value) == "1"
assert roots["word/numbering.xml"].find(".//w:num", w) is not None
page = document.find("w:body/w:sectPr/w:pgSz", w)
for key, expected in (("w", 11906), ("h", 16838)):
    assert abs(int(page.attrib[f"{{{w['w']}}}{key}"]) - expected) < 10
print("PASS: editable DOCX structure, UTF-8 text, ordered native list, A4, no external relationships.")
