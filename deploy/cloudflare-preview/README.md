# Private Cloudflare browser preview

This is staging only, not a public release or pilot. Run `python3 deploy/cloudflare-preview/stage.py` from the repository root. Only the single synthetic routine editor and its response headers enter the static asset directory. No server code, database, or submission endpoint is included. Cloudflare Access and its request/identity processing are distinct from the browser-local editor.

The checked-in configuration disables both the default Worker URL and preview URLs. Do not enable a route until an Access policy restricting it to the owner or explicitly approved testers is in place. Start with one manually promoted deployment and a stable protected URL. If authorizing Cloudflare Git integration later, limit it to this repository; keep other branches and repository access out of scope. Deploy reviewed versions only, not every push by default. Keep version/commit evidence and use the same guarded route for subsequent verified updates.

Before handing out the link, verify that a signed-out visitor cannot get the HTML on any enabled route, verify one permitted sign-in, and use a phone to copy a synthetic routine, save and reopen it, and download DOCX. Do not enter real personal data or claim release readiness. Keep the existing private preview until the replacement works.

[Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/) · [Access on workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)
