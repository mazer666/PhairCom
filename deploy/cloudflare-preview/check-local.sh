#!/bin/sh
# Prepare and check the public demo locally, without publishing it.
#
# The script builds the application of the checked-out commit, stages it for
# the public route, checks the bundle with the read-only gate and shows what
# wrangler would upload. The publication itself runs in the GitHub Actions
# workflow .github/workflows/public-demo.yml, which holds the token as the
# repository secret; nothing of the account is touched from here.
set -eu
dir=deploy/cloudflare-preview

test "$(git rev-parse --abbrev-ref HEAD)" = main
(cd app && npm ci --no-audit --no-fund && npm run build)
python3 "$dir/prepare-protected.py" --confirm-public-demo-route --public-demo
python3 "$dir/candidate_policy.py" "$dir/dist" > /dev/null
WRANGLER_SEND_METRICS=false npx --yes wrangler@4.171.0 deploy --dry-run \
  --config "$dir/wrangler.protected.local.jsonc" \
  --outdir "$dir/dist-dry-run"
