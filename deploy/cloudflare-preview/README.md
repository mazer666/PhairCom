# Private Cloudflare browser preview

This is staging only, not a public release or pilot. Run `python3 deploy/cloudflare-preview/stage.py` from the repository root. Only the single synthetic routine editor and its response headers enter the static asset directory. No server code, database, or submission endpoint is included. Cloudflare Access and its request/identity processing are distinct from the browser-local editor.

The checked-in configuration disables both the default Worker URL and preview URLs. Do not enable a route until an Access policy restricting it to the owner or explicitly approved testers is in place. Start with one manually promoted deployment and a stable protected URL. If authorizing Cloudflare Git integration later, limit it to this repository; keep other branches and repository access out of scope. Deploy reviewed versions only, not every push by default. Keep version/commit evidence and use the same guarded route for subsequent verified updates.

Before handing out the link, verify that a signed-out visitor cannot get the HTML on any enabled route, verify one permitted sign-in, and use a phone to copy a synthetic routine, save and reopen it, and download DOCX. Do not enter real personal data or claim release readiness. Keep the existing private preview until the replacement works.

[Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/) · [Access on workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)

## Prepare a reviewed update without changing the address

A regular deploy with the checked-in config disables even an already enabled
`workers.dev` URL. For this existing Worker only, verify owner-only Access on
the exact production URL in the Cloudflare dashboard and confirm that the
signed-out browser gets the login gate. Keep the extra preview URLs and
automatic builds off.

From a fresh checkout of the reviewed commit, prepare and inspect a local-only
override. This neither verifies Access nor uploads anything:

```sh
python3 deploy/cloudflare-preview/prepare-protected.py --confirm-owner-access
npx --yes wrangler@4.171.0 deploy --dry-run \
  --config deploy/cloudflare-preview/wrangler.protected.local.jsonc \
  --outdir /tmp/phaircom-preview-dry-run
```

Only `workers_dev` and CLI metrics differ from the checked-in config. The
staged asset set is still `index.html` and `_headers` only. Do not commit the
override or point automatic deployment at it. A live promotion still
requires an authorized Cloudflare deployment session in the correct account.
Record the commit and deployed version, then repeat the signed-out and
signed-in checks above. A local dry run is not evidence of live Access.

## Explicitly approved public demo

The default staging output is still private test copy. To promote the
public prototype on the existing Worker after owner approval, prepare with
`--confirm-owner-access --public-demo` while the existing Access policy is
still enabled. The public copy displays a prototype notice and asks visitors
not to enter personal or sensitive data. It does not publish by itself.
Keep extra Worker preview URLs disabled. Remove Access only from the demo
after verifying the new deployment and then verify the exact public URL
works without authentication. The public demo is not a product release.

For a subsequent explicitly approved update to the **already public** demo,
verify the same production URL and that additional preview URLs remain off.
Use `--confirm-public-demo-route --public-demo` instead. The override still
enables only the exact existing Worker URL and never opens previews. Limit
any Git build to the selected reviewed commit, turn automatic builds off
again, and verify the live result without a session.
