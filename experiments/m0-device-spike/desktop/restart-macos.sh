#!/bin/sh
set -eu

die() {
    printf 'FAIL: %s\n' "$*" >&2
    exit 1
}

[ "${RUNNER_ENVIRONMENT:-}" = "github-hosted" ] ||
    die "requires a GitHub-hosted runner"
[ "${GITHUB_ACTIONS:-}" = "true" ] ||
    die "requires GitHub Actions"

[ "$(uname -s)" = "Darwin" ] || die "requires macOS"
[ "$(uname -m)" = "arm64" ] || die "requires arm64"

here=$(cd "$(dirname "$0")" && pwd)
bundle="$here/src-tauri/target/macos-bundle/PhairCom Desktop M0 Test.app"
exe="$bundle/Contents/MacOS/phaircom-m0-desktop"

[ -d "$bundle" ] || die "bundle missing: $bundle"
[ -x "$exe" ] || die "bundle executable missing: $exe"
[ -f "$bundle/Contents/Info.plist" ] || die "bundle Info.plist missing"

tmp=$(mktemp -d "${TMPDIR:-/tmp}/phaircom-m0-restart.XXXXXX")
child=""

cleanup() {
    if [ -n "$child" ] && kill -0 "$child" 2>/dev/null; then
        kill -TERM "$child" 2>/dev/null || true
        n=0
        while kill -0 "$child" 2>/dev/null && [ "$n" -lt 5 ]; do
            sleep 1
            n=$((n + 1))
        done
        kill -KILL "$child" 2>/dev/null || true
    fi
    if [ -n "$child" ]; then
        wait "$child" 2>/dev/null || true
    fi
    rm -rf -- "$tmp"
}
trap cleanup 0
trap 'exit 130' INT
trap 'exit 143' TERM

run_phase() {
    phase=$1
    marker="PHAIRCOM_M0_RESTART_PROBE_OK:$phase"
    out="$tmp/$phase.stdout"
    err="$tmp/$phase.stderr"
    : >"$out"
    : >"$err"

    unset PHAIRCOM_M0_START_PROBE
    PHAIRCOM_M0_RESTART_PROBE="$phase"
    export PHAIRCOM_M0_RESTART_PROBE

    "$exe" >"$out" 2>"$err" &
    child=$!

    deadline=$(( $(date +%s) + 60 ))
    while :; do
        count=$(grep -Fxc "$marker" "$out" 2>/dev/null || :)
        [ -n "$count" ] || count=0
        [ "$count" -le 1 ] || die "duplicate marker in phase $phase"

        kill -0 "$child" 2>/dev/null || break
        [ "$(date +%s)" -lt "$deadline" ] ||
            die "timeout in phase $phase"
        sleep 1
    done

    if wait "$child" 2>/dev/null; then
        status=0
    else
        status=$?
    fi
    child=""

    count=$(grep -Fxc "$marker" "$out" 2>/dev/null || :)
    [ -n "$count" ] || count=0
    if [ "$count" -ne 1 ] || [ "$status" -ne 0 ]; then
        cat "$err" >&2
        cat "$out" >&2
        die "phase $phase failed: marker=$count exit=$status"
    fi

    grep -Fx "$marker" "$out"
}

run_phase fresh
run_phase write
run_phase read

printf '%s\n' \
    "PASS: hosted arm64 native WKWebView restart retained only the synthetic design setting."
