#!/usr/bin/env bash
# Native startup regression for the isolated M0 app; not an accessibility or UX test.
set -euo pipefail
here="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cd "$here"
[[ "$(uname -s)" == Linux ]] || { echo "Linux is required." >&2; exit 2; }
for tool in xvfb-run xdotool dbus-run-session pkg-config; do
  command -v "$tool" >/dev/null || { echo "Missing Linux test tool: $tool" >&2; exit 2; }
done
bash prepare.sh
export CARGO_TARGET_DIR="$here/src-tauri/target"
echo "WebKitGTK $(pkg-config --modversion webkit2gtk-4.1)"
cargo build --manifest-path src-tauri/Cargo.toml --locked

# The application process starts without a web server, in a fresh virtual X11 display.
# Keep WebKitGTK and OS sandboxes enabled.
data="$(mktemp -d)"
trap 'rm -rf -- "$data"' EXIT
timeout 65s dbus-run-session -- xvfb-run -a -s '-screen 0 1280x900x24' bash -c '
  set -euo pipefail
  export XDG_DATA_HOME="$2/data" XDG_CONFIG_HOME="$2/config" XDG_CACHE_HOME="$2/cache"
  export GDK_BACKEND=x11 PHAIRCOM_M0_START_PROBE=1
  "$1" > "$2/start.log" 2>&1 &
  pid=$!
  trap "kill $pid 2>/dev/null || true; wait $pid 2>/dev/null || true" EXIT
  for i in {1..100}; do
    if ! kill -0 "$pid" 2>/dev/null; then
      cat "$2/start.log" >&2
      echo "App exited before the startup proof." >&2
      exit 1
    fi
    if grep -Fqx "PHAIRCOM_M0_EMBEDDED_PAGE_FINISHED" "$2/start.log" &&
        timeout 2s xdotool search --onlyvisible --name "^PhairCom Desktop M0 Test$" >/dev/null 2>&1; then
      echo "PASS: native process alive, mapped PhairCom window, bundled tauri://localhost page load finished."
      exit 0
    fi
    sleep 0.4
  done
  cat "$2/start.log" >&2
  echo "Timed out waiting for both a visible native window and embedded page completion." >&2
  exit 1
' _ "$CARGO_TARGET_DIR/debug/phaircom-m0-desktop" "$data"

bash "$here/restart-linux.sh" "$CARGO_TARGET_DIR/debug/phaircom-m0-desktop"
