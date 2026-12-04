#!/usr/bin/env bash
# launch-macos.sh — isolated PhairCom M0 desktop experiment (macOS / Apple Silicon).
# Scope of PASS: native app process + embedded WebView page marker ONLY.
# NOT a proof of: visible window, VoiceOver, audio, physical Mac, offline behavior, printing.
# Requires an already built, locally signed bundle. This script never rebuilds.

set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
target_dir="$here/src-tauri/target"
bundle="$target_dir/macos-bundle/PhairCom Desktop M0 Test.app"
exe="$bundle/Contents/MacOS/phaircom-m0-desktop"

MARKER='PHAIRCOM_M0_EMBEDDED_PAGE_FINISHED'
WAIT_SECONDS=30

die() { printf 'FAIL: %s\n' "$*" >&2; exit 1; }

# --- platform / artifact preconditions -------------------------------------
[ "$(uname -s)" = "Darwin" ] || die "requires macOS (Darwin); found $(uname -s)"
[ "$(uname -m)" = "arm64" ] || die "requires Apple Silicon (arm64); found $(uname -m)"
[ -d "$bundle" ] || die "test bundle missing: $bundle (build/sign it first)"
[ -x "$exe" ] || die "native executable missing or not executable: $exe"
[ -f "$bundle/Contents/Info.plist" ] || die "Info.plist missing in bundle"

# --- temp resources ---------------------------------------------------------
tmp="$(mktemp -d "${TMPDIR:-/tmp}/phaircom-m0-launch.XXXXXX")"
out="$tmp/stdout.log"
err="$tmp/stderr.log"
: >"$out"; : >"$err"

child=""
cleanup() {
  if [ -n "$child" ] && kill -0 "$child" 2>/dev/null; then
    kill -TERM "$child" 2>/dev/null || true
    for _ in 1 2 3 4 5 6 7 8 9 10; do
      kill -0 "$child" 2>/dev/null || break
      sleep 0.5
    done
    kill -KILL "$child" 2>/dev/null || true
  fi
  if [ -n "$child" ]; then wait "$child" 2>/dev/null || true; fi
  rm -rf -- "$tmp"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

# --- launch the real Mach-O executable directly ------------------------------
PHAIRCOM_M0_START_PROBE=1 "$exe" >"$out" 2>"$err" &
child=$!

marker_seen=0
deadline=$(( $(date +%s) + WAIT_SECONDS ))
while :; do
  if grep -Fqx "$MARKER" "$out"; then
    marker_seen=1
    break
  fi
  if ! kill -0 "$child" 2>/dev/null; then
    printf '%s\n' "--- stdout ---" >&2; cat "$out" >&2 || true
    printf '%s\n' "--- stderr ---" >&2; cat "$err" >&2 || true
    die "child process exited before emitting $MARKER"
  fi
  [ "$(date +%s)" -lt "$deadline" ] || break
  sleep 0.25
done

if [ "$marker_seen" -ne 1 ]; then
  printf '%s\n' "--- stdout ---" >&2; cat "$out" >&2 || true
  printf '%s\n' "--- stderr ---" >&2; cat "$err" >&2 || true
  die "timeout after ${WAIT_SECONDS}s waiting for $MARKER from the app-only Tauri callback"
fi

# --- child must still be alive ----------------------------------------------
kill -0 "$child" 2>/dev/null || die "child process is not running after emitting $MARKER"

printf 'PASS: native app process %s running and embedded WebView page reported %s.\n' "$child" "$MARKER"
printf 'Note: this covers only the native process and the embedded page marker.\n'
printf 'It does NOT verify a visible window, VoiceOver, audio, a physical Mac, offline behavior, or printing.\n'

# cleanup trap terminates only this child and removes temp files.
exit 0
