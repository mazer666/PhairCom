# Cloudflare browser demo

The public demo shows the **current state of the development**. It is not a frozen prototype and not a product release or a pilot: every push to `main` rebuilds the application of that commit and publishes it to the same stable URL, which is listed in the [project README](../../README.md). The page names the commit it was built from, so a visitor can see how fresh the demo is.

The bundle is reached without an account. It contains only the application, the response headers and the offline worker of the application. It has no server submission endpoint, no database and no runtime binding: the app edits and exports on-device, and nothing leaves the browser. Cloudflare hosting and any Access processing are separate from the editor.

## Rules of the public demo

- Only the synthetic data of the application is published.
- The visitors are told that it is a preview and that they must not enter personal or sensitive data.
- The response headers pin the one inline script and the one inline style by SHA-256 and forbid every other source, so no foreign code can run in the page.
- The bundle stays offline capable: the offline worker of the application reads the shell of its own origin, and no other origin is reachable (`connect-src 'self'`).
- The checked-in Worker configuration disables both the default Worker URL and the preview URLs. This is safe for new configurations but would disable the public demo if used unmodified on its existing Worker. The local override of the build enables only the existing default route. Do not change unrelated Workers, account-level settings, Access policies, or paid options.

## How the publication works

The publication runs in **GitHub Actions** on every push to `main`. The workflow `.github/workflows/public-demo.yml` checks out the commit, runs the typecheck and the unit tests of the application, builds the application, stages it for the public route, checks the bundle and publishes it to the existing Worker `phaircom-preview`.

The token of the owner is the repository secret `CLOUDFLARE_API_TOKEN`. The workflow names it in exactly one place, the environment of the deploy step, and never prints its value. The token has the role *Individual Workers Editor* for the Worker `phaircom-preview` alone and expires on 6 March 2027. Nothing of the account is touched beyond that Worker: no other Worker, no Access policy, no account setting and no paid option. Before the expiry the secret has to be renewed; without a valid token the publication stops and the page keeps the last published bundle.

The build and the deploy use the script of this folder:

```sh
sh deploy/cloudflare-preview/verified-demo-build.sh build
sh deploy/cloudflare-preview/verified-demo-build.sh deploy
```

The build compiles the application (`npm ci` and `npm run build` in `app/`), stages it for the public route, and checks the result. The bundler needs Node 20.19 or newer; the workflow uses Node 22, a local checkout is pinned in `.node-version`, and the build stops with a clear message if the environment is older. The check refuses a bundle that is not the state of the checked-out commit, a bundle with a foreign reference, a bundle whose headers do not match its content, and a bundle that carries a file it should not carry. The deploy step runs the same check again before anything is published, so a bundle that was changed after the build is never published.

The workflow starts for pushes to `main` and for a manual start. It never starts for a pull request, so a change that nobody reviewed never sees the token. The job may read the repository and nothing else.

## Check the demo locally without publishing it

```sh
sh deploy/cloudflare-preview/check-local.sh
```

The script builds the application of the checked-out commit, stages it for the public route, checks the bundle with the read-only gate and shows what wrangler would upload. It never publishes and it needs no token: the token of the owner stays in the secret store of the repository.

## Verify a local public candidate without deploying

From the repository root, stage the application for the public route, check the bundle and drive it in a browser with the exact response headers of the demo:

```sh
python3 deploy/cloudflare-preview/stage-app.py --public-demo
python3 deploy/cloudflare-preview/candidate_policy.py deploy/cloudflare-preview/dist
cd app && node e2e/public-demo-smoke.mjs
```

The check is read-only and refuses missing, extra or mismatched files; it never stages. The browser check serves the staged bundle on the loopback interface with the headers of the demo, and shows that the application starts under the strict policy, that the notices of the demo are visible, that the published commit is named, that the offline worker installs and stores the shell, and that no request leaves the origin. This does not inspect Cloudflare or publish the candidate. The publication in GitHub Actions needs its own live anonymous verification.

## If the demo is not updated after a push

The publication runs in GitHub Actions, so the run is in the *Actions* tab of the repository. When the page stays old, one of the following is the reason:

- **No run started.** The push did not reach `main`, or the workflow was switched off.
- **The job failed.** The log of the step names the reason: the typecheck or a unit test failed, the bundler refused the Node version, or the gate refused the bundle because it is not the state of the commit, because the headers do not match the content, or because it carries a foreign reference.
- **The token does not fit.** The deploy step then names the reason of Cloudflare; a token with the wrong scope, a token of another account or an expired token stops here.

Until the run succeeds, the page keeps the last published bundle. That is the safe behaviour: a broken build never replaces a working demo.

## The older prototype bundle

The bundle of the first prototype (`experiments/m0-device-spike/routine-browser/`) has two files and no offline worker. It is no longer published; the gate still knows it, so that an old bundle can be checked and named. Do not publish it again: the public demo is the current application.

## Protected test variant

For a separate owner-only or approved-tester setup, confirm the Access login gate on the exact route before staging with `--confirm-owner-access`. Verify the signed-out denial and an approved sign-in. Do not apply those private-route confirmation steps as if the existing public demo required a login.

[Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/) · [Headers of Static Assets](https://developers.cloudflare.com/workers/static-assets/headers/) · [Access on workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)
