#!/bin/sh
# One-shot Git build guard for the public PhairCom demo, not a workflow.
#
# The public demo always shows the development state: the build compiles the
# application of the checked-out commit, stages it as the public bundle and
# checks the bundle before anything is published.
set -eu
test "${WORKERS_CI_BRANCH:?Required branch}" = main
# The build of the application needs a Node version that the bundler accepts.
node -e 'const [major, minor] = process.versions.node.split(".").map(Number); const ok = (major === 20 && minor >= 19) || (major === 22 && minor >= 12) || major > 22; if (!ok) { console.error("Node " + process.versions.node + " is too old for the build of the application."); process.exit(1); }'
test "$(git rev-parse HEAD)" = "${WORKERS_CI_COMMIT_SHA:?Required checked-out commit}"
dir=deploy/cloudflare-preview

verify() {
  test "$(find "$dir/dist" -mindepth 1 -maxdepth 1 -printf '%f\n' | sort | tr '\n' ' ')" = "_headers index.html sw.js "
  test ! -L "$dir/dist/index.html" && test ! -L "$dir/dist/_headers" && test ! -L "$dir/dist/sw.js"
  # The read-only gate checks the notices, the published commit, the response
  # headers and the absence of any external reference of the bundle.
  python3 "$dir/candidate_policy.py" "$dir/dist" > /dev/null
  # The published bundle must be the state of the checked-out commit.
  test "$(grep -o 'phaircom-commit: [0-9a-f]*' "$dir/dist/index.html")" = "phaircom-commit: $(git rev-parse HEAD)"
  python3 -c 'import json,sys; p=json.load(open(sys.argv[1])); assert p=={"name":"phaircom-preview","compatibility_date":"2026-12-04","workers_dev":True,"preview_urls":False,"observability":{"enabled":False},"assets":{"directory":"./dist","not_found_handling":"404-page"},"send_metrics":False}' "$dir/wrangler.protected.local.jsonc"
}

case "${1:-}" in
  build)
    (cd app && npm ci --no-audit --no-fund && npm run build)
    python3 "$dir/prepare-protected.py" --confirm-public-demo-route --public-demo
    verify
    ;;
  verify)
    verify
    ;;
  deploy)
    verify
    # The publishing tool is installed in a step without a credential; the
  # command may be named by the caller (WRANGLER_COMMAND).
  WRANGLER_SEND_METRICS=false ${WRANGLER_COMMAND:-npx --yes wrangler@4.171.0} deploy --config "$dir/wrangler.protected.local.jsonc"
    ;;
  *) exit 2 ;;
esac
