#!/usr/bin/env bash
# Stage the same synthetic 4×4 board directly inside the desktop app.
set -euo pipefail
app_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
browser_fixture="$(cd -- "$app_root/.." && pwd)"
mkdir -p "$app_root"/{dist,src-tauri/icons}
cp "$browser_fixture"/{index.html,style.css,app.js} "$app_root/dist/"
cp "$browser_fixture/android/src-tauri/icons/icon.png" "$app_root/src-tauri/icons/icon.png"
"${PYTHON:-python3}" - "$app_root" <<'PY'
from pathlib import Path
import sys

app = Path(sys.argv[1])
js = app / "dist/app.js"
source = js.read_text(encoding="utf-8")
entry_point = "void prepareOffline();"
if source.count(entry_point) != 1:
    raise SystemExit("Browser offline entry point changed. Review desktop staging.")
js.write_text(source.replace(entry_point, """offlineState.textContent =
    "Desktop-Test-App: Tafel ist in der App enthalten.";"""), encoding="utf-8")

# Isolated test shells use the same pinned Tauri dependency graph without a second lock copy.
source_lock = (app.parent / "android/src-tauri/Cargo.lock").read_text(encoding="utf-8")
old_package = '\nname = "phaircom-m0-android"\n'
if source_lock.count(old_package) != 1:
    raise SystemExit("Source lock root changed. Review desktop staging.")
(app / "src-tauri/Cargo.lock").write_text(
    source_lock.replace(old_package, '\nname = "phaircom-m0-desktop"\n'), encoding="utf-8"
)
PY
test ! -e "$app_root/dist/sw.js"
