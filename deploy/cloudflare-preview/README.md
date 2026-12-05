# Cloudflare browser demo

The existing public demo is a synthetic-data prototype, not a product release or pilot. Its stable URL is listed in the [project README](../../README.md). It is reachable without an account and tells visitors not to enter personal or sensitive information. The app edits and exports on-device; this bundle contains only `index.html` and `_headers`, not a server submission endpoint, database, or runtime binding. Cloudflare hosting and any Access processing are separate from the editor.

From the repository root, `python3 deploy/cloudflare-preview/stage.py --public-demo` prepares the public wording locally and never deploys. Omit `--public-demo` to stage the private test wording instead. The checked-in Worker configuration disables both the default Worker URL and preview URLs. This is safe for new configurations but would disable the public demo if used unmodified on its existing Worker. Do not change unrelated Workers, account-level settings, Access policies, or paid options.

## Prepare a reviewed update to the existing public route

Only promote a version explicitly approved for that route. Verify in Cloudflare that the exact production URL is public and the additional preview URLs are disabled. Prepare and inspect the local-only override from the approved commit:

```sh
python3 deploy/cloudflare-preview/prepare-protected.py --confirm-public-demo-route --public-demo
npx --yes wrangler@4.171.0 deploy --dry-run \
  --config deploy/cloudflare-preview/wrangler.protected.local.jsonc \
  --outdir /tmp/phaircom-preview-dry-run
```

The override enables only the existing default Worker route, keeps additional previews off, and disables CLI metrics. Do not commit the override. A dry run neither uploads the assets nor proves route permissions. If using the already-authorized Git integration, pin **both** the build and deploy steps to the exact reviewed commit and main; disable automatic builds again after the one authorized promotion. Record the commit and deployed version. Verify signed-out access, the prototype and privacy notices, and the changed synthetic workflow. A real device and physical printer remain separate evidence.

## Protected test variant

For a separate owner-only or approved-tester setup, confirm the Access login gate on the exact route before staging with `--confirm-owner-access`. Verify the signed-out denial and an approved sign-in. Do not apply those private-route confirmation steps as if the existing public demo required a login.

[Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/) · [Access on workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)
