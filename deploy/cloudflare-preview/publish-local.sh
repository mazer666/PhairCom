#!/bin/sh
# Publish the current application to the existing public demo route from a local
# checkout.
#
# The token is read from the environment (CLOUDFLARE_API_TOKEN) or from the
# file deploy/cloudflare-preview/.env, which is ignored by git. The script
# never writes the token into the repository, into a remote URL or into a log.
# The token needs the permission to edit the Worker "phaircom-preview" of the
# account and to read the settings of the account; see
# deploy/cloudflare-preview/README.md.
#
# The script builds the application of the checked-out commit, stages it for the
# public route, checks the bundle, shows what would be published and publishes
# only that bundle. Nothing else of the account is touched.
set -eu
dir=deploy/cloudflare-preview
secret_file="$dir/.env"

if [ -z "${CLOUDFLARE_API_TOKEN:-}" ] && [ -f "$secret_file" ]; then
  set -a
  . "$secret_file"
  set +a
fi
: "${CLOUDFLARE_API_TOKEN:?Set CLOUDFLARE_API_TOKEN or write CLOUDFLARE_API_TOKEN into deploy/cloudflare-preview/.env}"
if git ls-files --error-unmatch "$secret_file" >/dev/null 2>&1; then
  echo "The token file is tracked by git. Remove it from the repository before publishing." >&2
  exit 1
fi
test "$(git rev-parse --abbrev-ref HEAD)" = main

(cd app && npm ci --no-audit --no-fund && npm run build)
python3 "$dir/prepare-protected.py" --confirm-public-demo-route --public-demo
python3 "$dir/candidate_policy.py" "$dir/dist" > /dev/null

WRANGLER_SEND_METRICS=false npx --yes wrangler@4.171.0 deploy --dry-run \
  --config "$dir/wrangler.protected.local.jsonc" \
  --outdir "$dir/dist-dry-run"

WRANGLER_SEND_METRICS=false npx --yes wrangler@4.171.0 deploy \
  --config "$dir/wrangler.protected.local.jsonc"
