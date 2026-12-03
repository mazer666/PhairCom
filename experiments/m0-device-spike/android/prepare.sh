#!/usr/bin/env bash
# Stage the browser fixture for a bundled, no-dev-server Android test app.
set -euo pipefail

app_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
browser_fixture="$(cd -- "$app_root/.." && pwd)"
mkdir -p "$app_root/dist"
cp "$browser_fixture"/{index.html,style.css,app.js} "$app_root/dist/"
python3 - "$app_root" <<'PY'
from pathlib import Path
import sys

app = Path(sys.argv[1]) / "dist" / "app.js"
source = app.read_text(encoding="utf-8")
entry_point = "void prepareOffline();"
if source.count(entry_point) != 1:
    raise SystemExit("Browser offline entry point changed. Review native staging.")
app.write_text(
    source.replace(entry_point, 'offlineState.textContent = "Test-App: Tafel ist in der App enthalten.";'),
    encoding="utf-8",
)
PY
test ! -e "$app_root/dist/sw.js"
cp "$app_root/native/"{speech.js,print.js} "$app_root/dist/"
python3 - "$app_root" <<'PY'
from pathlib import Path
import sys

html = Path(sys.argv[1]) / "dist" / "index.html"
source = html.read_text(encoding="utf-8")
script = '  <script src="app.js" defer></script>'
note = '      <p class="notes">Nur visuelle Ausgabe. In diesem Prototyp ist keine Stimme eingebunden.</p>'
if source.count(script) != 1 or source.count(note) != 1:
    raise SystemExit("Browser speech staging anchors changed. Review native staging.")
source = source.replace(script, script + '\n  <script src="speech.js" defer></script>\n  <script src="print.js" defer></script>')
source = source.replace(note, '''      <p class="notes"><label><input id="speech-enabled" type="checkbox"> Lokale Stimme verwenden</label></p>
      <p class="notes" id="speech-state">Sprachausgabe aus. Die Tafel bleibt sichtbar.</p>''')
offline_note = '    <p class="notes" id="offline-state">'
if source.count(offline_note) != 1:
    raise SystemExit("Browser print staging anchor changed. Review native staging.")
source = source.replace(offline_note, """    <div class="print-tools">
      <button id="print-board" type="button">A4 drucken</button>
      <p class="notes" role="status" id="print-state"></p>
    </div>
""" + offline_note)
html.write_text(source, encoding="utf-8")
PY
cat >> "$app_root/dist/style.css" <<'CSS'
#speech-enabled { inline-size: 1.15rem; block-size: 1.15rem; margin-inline-end:.4rem }
label:has(#speech-enabled) { display:inline-flex; align-items:center; min-block-size:44px }
#speech-enabled:focus-visible { outline:3px solid var(--focus); outline-offset:3px }
.print-tools { margin-block-start:1rem }
#print-board { min-block-size:44px; padding-inline:1rem; color:var(--ink); background:var(--tile); border:2px solid currentColor; border-radius:.5rem; font:inherit }
#print-board:focus-visible { outline:3px solid var(--focus); outline-offset:3px }
#print-board[aria-disabled="true"] { cursor:wait }
#print-state:empty { display:block }
@media print { .print-tools { display:none } }
CSS
