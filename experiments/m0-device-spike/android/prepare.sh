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
