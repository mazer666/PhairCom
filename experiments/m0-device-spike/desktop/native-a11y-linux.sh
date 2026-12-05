#!/usr/bin/env bash
# Synthetic native input against exactly one owned test window.
set -euo pipefail

[[ "${GITHUB_ACTIONS:-}" == true && "${RUNNER_ENVIRONMENT:-}" == github-hosted ]] || {
  echo 'NOT RUN: this probe requires a disposable GitHub-hosted runner.' >&2
  exit 2
}
here="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
binary="$here/src-tauri/target/debug/phaircom-m0-desktop"
[[ -x "$binary" ]] || { echo 'NOT RUN: build the M0 desktop debug binary first.' >&2; exit 2; }
for tool in xvfb-run dbus-run-session xdotool timeout; do
  command -v "$tool" >/dev/null || { echo "NOT RUN: required tool missing: $tool" >&2; exit 2; }
done
source "$here/cleanup-linux-test.sh"
profile="$(mktemp -d -- /tmp/phaircom-linux-test.XXXXXXXXXX)"
trap 'cleanup_test_profile "$?" "$profile" || exit $?' EXIT
mkdir -p "$profile"/{data,config,cache}
timeout --kill-after=5s 110s dbus-run-session -- xvfb-run -a -s '-screen 0 1280x900x24' \
  env -u NO_AT_BRIDGE -u PHAIRCOM_M0_RESTART_PROBE \
  HOME="$profile" XDG_DATA_HOME="$profile/data" XDG_CONFIG_HOME="$profile/config" \
  XDG_CACHE_HOME="$profile/cache" GDK_BACKEND=x11 PHAIRCOM_M0_START_PROBE=1 PHAIRCOM_M0_RENDERER_PROBE=1 \
  bash -s -- "$here" "$profile" "$binary" <<'INNER'
set -euo pipefail
here="$1" profile="$2" binary="$3"
"$binary" >"$profile/app.log" 2>&1 &
pid=$!
events_pid=
finish() {
  local result=$?
  if [[ -n "$events_pid" ]]; then
    touch "$profile/event-stop"
    wait "$events_pid" || true
    grep '^PHAIRCOM_M0_AX_EVENT_' "$profile/events.log" || true
  fi
  kill "$pid" 2>/dev/null || true
  wait "$pid" 2>/dev/null || true
  grep -E '^PHAIRCOM_M0_RENDERER_PROBE_(READY|MASK:[0-7]|INSTALL_ERROR|READ_ERROR)$' "$profile/app.log" || true
  return "$result"
}
trap finish EXIT
xdo() { timeout --kill-after=1s 2s xdotool "$@"; }
matching_window() {
  xdo search --all --onlyvisible --pid "$pid" --name '^PhairCom Desktop M0 Test$'
}

window=
for ((attempt=0; attempt<70; attempt++)); do
  kill -0 "$pid" || { cat "$profile/app.log" >&2; exit 1; }
  if grep -Fqx 'PHAIRCOM_M0_EMBEDDED_PAGE_FINISHED' "$profile/app.log" &&
      grep -Fqx 'PHAIRCOM_M0_RENDERER_PROBE_READY' "$profile/app.log"; then
    window="$(matching_window || true)"
    [[ -z "$window" ]] || break
  fi
  sleep 0.3
done
[[ "$window" =~ ^[0-9]+$ && "$(xdo getwindowpid "$window")" == "$pid" ]] || {
  echo 'FAIL: did not find exactly one PID-owned mapped app window.' >&2
  exit 1
}
xdo windowfocus --sync "$window"
send_key() {
  local key="$1"
  case "$key" in Tab|Return|space) ;; *) return 1;; esac
  [[ "$(matching_window)" == "$window" && "$(xdo getwindowpid "$window")" == "$pid" &&
     "$(xdo getwindowfocus -f)" == "$window" ]] || {
    echo 'FAIL: keyboard target no longer uniquely owned and focused.' >&2; return 1;
  }
  xdo key "$key"
}

snapshot="$profile/ax.json"
collect() {
  local rc
  if timeout --kill-after=1s 8s /usr/bin/python3 "$here/native-a11y/snapshot.py" "$pid" 5 >"$snapshot"; then
    return 0
  else
    rc=$?
    [[ "$rc" != 10 ]] || echo 'NOT RUN: AT-SPI GI unavailable.' >&2
    cat "$snapshot" >&2
    return "$rc"
  fi
}
timeout --kill-after=1s 20s /usr/bin/python3 "$here/native-a11y/events.py" \
  "$pid" "$profile/event-ready" "$profile/enter-step" "$profile/event-stop"   >"$profile/events.log" 2>&1 &
events_pid=$!
for ((event_wait=0; event_wait<65; event_wait++)); do
  [[ ! -e "$profile/event-ready" ]] || break
  kill -0 "$events_pid" 2>/dev/null || break
  sleep 0.1
done
[[ -e "$profile/event-ready" ]] || echo 'PHAIRCOM_M0_AX_EVENT_CONTROL:NOT_RUN'
focus=
for ((tab=0; tab<=5; tab++)); do
  collect
  focus="$(/usr/bin/python3 -c 'import json,sys; f=json.load(open(sys.argv[1]))["board"]["focused_board_button_candidates"]; print(f[0]["name"] if len(f)==1 else "")' "$snapshot")"
  [[ "$focus" != 'Nein' ]] || break
  [[ "$tab" == 5 ]] || send_key Tab
done
[[ "$focus" == 'Nein' ]] || { echo 'FAIL: Tab did not reach Nein.' >&2; exit 1; }

assert_step() { /usr/bin/python3 "$here/native-a11y/assert-step.py" "$snapshot" "$@"; }
status_path="$(assert_step Nein '' -)"
phase() {
  local key="$1" focus="$2" utterance="$3" attempt
  send_key "$key"
  for ((attempt=0; attempt<6; attempt++)); do
    collect
    if assert_step "$focus" "$utterance" "$status_path" > /dev/null 2>"$profile/assert.log"; then
      printf 'PHAIRCOM_M0_NATIVE_AX_STEP key=%s focus=%s utterance=%s\n' "$key" "$focus" "$utterance"
      return 0
    fi
    sleep 0.1
  done
  cat "$profile/assert.log" >&2
  cat "$snapshot" >&2
  return 1
}
touch "$profile/enter-step"
phase Return Nein Nein
phase Tab Stopp Nein
phase space Stopp Stopp
phase Tab Hilfe Stopp
echo 'PASS: native X11 keyboard and identified AT-SPI utterance (virtual Linux).'
INNER
