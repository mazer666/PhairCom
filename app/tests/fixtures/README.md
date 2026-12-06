# Fixtures of the OBF and OBZ import

The two files in this folder were written by the independent program of the
repository, not by this test and not by hand. They are the packages that
the application has to read (INT-02).

```
cd <repository root>
python3 -m scripts.independent to-obf tests/fixtures/board-native.json app/tests/fixtures/pilot-board.obf
python3 -m scripts.independent to-obz app/tests/fixtures/pilot-boards.obz tests/fixtures/board-native.json tests/fixtures/board-choice-native.json
```

| File | Content | Purpose |
| --- | --- | --- |
| `pilot-board.obf` | one board with 16 cells, labels, speech texts, symbol references and positions | the import of a single board |
| `pilot-boards.obz` | two boards, one of them with cells that open another board | the import of a package with a navigation |

The entries of both files are compressed, so the reader is tested against
real deflate data and not only against stored entries.

Every other container of the tests is built inside the test file from
plain bytes with the ZIP writer of the application (`zipStore`), so that
each refusal case is readable in the test itself.

The content is synthetic seed content of the pilot. It holds no names, no
school terms and no personal data.
