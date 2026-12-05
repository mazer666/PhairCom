#!/usr/bin/env bash
# Native restart with synthetic data; never use the caller's WebKit profile.
set -euo pipefail

[[ "$(uname -s)" == Linux ]] || { echo "Linux is required." >&2; exit 2; }
binary="${1:-}"
[[ "$binary" == /* && -x "$binary" ]] || { echo "Pass the absolute path to the debug app." >&2; exit 2; }
for tool in timeout dbus-run-session xvfb-run; do
  command -v "$tool" >/dev/null || { echo "Missing Linux test tool: $tool" >&2; exit 2; }
done

here="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
source "$here/cleanup-linux-test.sh"
test_dir="$(mktemp -d -- /tmp/phaircom-linux-test.XXXXXXXXXX)"
trap 'cleanup_test_profile "$?" "$test_dir" || exit $?' EXIT
for phase in write read fresh; do
  profile="$test_dir/reused"
  if [[ "$phase" == fresh ]]; then profile="$test_dir/fresh"; fi
  mkdir -p "$profile"/{data,config,cache}
  logfile="$test_dir/$phase.log"
  if ! timeout --kill-after=5s 45s dbus-run-session -- xvfb-run -a -s '-screen 0 1280x900x24' \
      env -u PHAIRCOM_M0_START_PROBE GDK_BACKEND=x11 PHAIRCOM_M0_RESTART_PROBE="$phase" \
      XDG_DATA_HOME="$profile/data" XDG_CONFIG_HOME="$profile/config" XDG_CACHE_HOME="$profile/cache" \
      "$binary" >"$logfile" 2>&1 ||
      ! grep -Fxq "PHAIRCOM_M0_RESTART_PROBE_OK:$phase" "$logfile"; then
    cat "$logfile" >&2
    printf 'Native restart phase did not complete successfully: %s\n' "$phase" >&2
    exit 1
  fi
  grep -Fx "PHAIRCOM_M0_RESTART_PROBE_OK:$phase" "$logfile"
done
echo 'PASS: native WebKitGTK processes retain only the design after restart; fresh profile starts with the default.'
