#!/bin/sh
# One-shot Git build guard for the reviewed public PhairCom demo, not a workflow.
set -eu
test "${WORKERS_CI_BRANCH:?Required branch}" = main
test "$(git rev-parse HEAD)" = "${WORKERS_CI_COMMIT_SHA:?Required checked-out commit}"
dir=deploy/cloudflare-preview

verify() {
  test "$(find "$dir/dist" -mindepth 1 -maxdepth 1 -printf '%f\n' | sort | tr '\n' ' ')" = "_headers index.html "
  test ! -L "$dir/dist/index.html" && test ! -L "$dir/dist/_headers"
  printf '%s  %s\n' \
    a5015381c76e994e02bc4c98f3784fd1aec97a6e4435b90cd04b63f60ee0b028 "$dir/dist/index.html" \
    bb05921690de28a1b7c79acb9e08b606f1f0f5f95c3267d1822b58f20b832ddb "$dir/dist/_headers" | sha256sum -c -
  python3 -c 'import json,sys; p=json.load(open(sys.argv[1])); assert p=={"name":"phaircom-preview","compatibility_date":"2026-12-04","workers_dev":True,"preview_urls":False,"observability":{"enabled":False},"assets":{"directory":"./dist","not_found_handling":"404-page"},"send_metrics":False}' "$dir/wrangler.protected.local.jsonc"
}

case "${1:-}" in
  build)
    python3 "$dir/prepare-protected.py" --confirm-public-demo-route --public-demo
    verify
    ;;
  verify)
    verify
    ;;
  deploy)
    verify
    WRANGLER_SEND_METRICS=false npx --yes wrangler@4.171.0 deploy --config "$dir/wrangler.protected.local.jsonc"
    ;;
  *) exit 2 ;;
esac
