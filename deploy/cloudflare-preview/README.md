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

The already authorized **Cloudflare Workers Git integration** publishes the demo. Its build command is the script of this folder, and its deploy command is the same script with the word `deploy`:

```sh
sh deploy/cloudflare-preview/verified-demo-build.sh build
sh deploy/cloudflare-preview/verified-demo-build.sh deploy
```

The build compiles the application (`npm ci` and `npm run build` in `app/`), stages it for the public route, and checks the result. The bundler needs Node 20.19 or newer; the version of the build environment is pinned in `.node-version` (Node 22), and the build stops with a clear message if the environment is older. The check refuses a bundle that is not the state of the checked-out commit, a bundle with a foreign reference, a bundle whose headers do not match its content, and a bundle that carries a file it should not carry. The deploy step runs the same check again before anything is published, so a bundle that was changed after the build is never published.

## Verify a local public candidate without deploying

From the repository root, stage the application for the public route, check the bundle and drive it in a browser with the exact response headers of the demo:

```sh
python3 deploy/cloudflare-preview/stage-app.py --public-demo
python3 deploy/cloudflare-preview/candidate_policy.py deploy/cloudflare-preview/dist
cd app && node e2e/public-demo-smoke.mjs
```

The check is read-only and refuses missing, extra or mismatched files; it never stages. The browser check serves the staged bundle on the loopback interface with the headers of the demo, and shows that the application starts under the strict policy, that the notices of the demo are visible, that the published commit is named, that the offline worker installs and stores the shell, and that no request leaves the origin. This does not inspect Cloudflare or publish the candidate. A later authorized publication still needs its own live anonymous verification.

## Publish the public demo from a local checkout

The owner needs a token of the Cloudflare account that owns the Worker `phaircom-preview`. Create it in the dashboard of the profile: **My Profile → API Tokens → Create Token → Edit Cloudflare Workers**, or a custom token with these permissions for the account of the Worker:

| Permission | Why |
| --- | --- |
| Account → Workers Scripts → Edit | The Worker and its static assets are uploaded |
| Account → Account Settings → Read | The account of the token is read |
| User → User Details → Read | The identity behind the token is read |

The permission *Zone → Workers Routes → Edit* is only needed for a custom domain or a route of a zone. The existing demo uses the default route of the account on workers.dev, so it is not needed. The token stays in the shell of the owner, in the secret store of the agent or in the local file `deploy/cloudflare-preview/.env`; it never enters the repository, a commit, a remote URL or a log. The file `.env` is ignored by git, and the script refuses to run when the file is tracked. The format is shown in `.env.example`:

```sh
cp deploy/cloudflare-preview/.env.example deploy/cloudflare-preview/.env
# fill in the token in deploy/cloudflare-preview/.env
sh deploy/cloudflare-preview/publish-local.sh
```

The script reads the token from the environment first and from that file second, so both ways work.

The script builds the application of the checked-out commit, stages it for the public route, checks the bundle, shows the dry run and publishes only that bundle. It touches nothing else of the account: no other Worker, no Access policy, no account setting and no paid option. The same bundle can also be published by the Git integration, see above.

## If the demo is not updated after a push

The publication needs two things in the dashboard of the Worker `phaircom-preview`: the build command `sh deploy/cloudflare-preview/verified-demo-build.sh build` and the deploy command `sh deploy/cloudflare-preview/verified-demo-build.sh deploy`, and a build that runs on every push to `main`. The first promotion of the prototype was a single, reviewed deployment; the automatic build was switched off again afterwards. On 6 December 2026 the public URL answered with the prototype of the first spike (96 570 bytes, thirteen markers of the prototype) although the commits with the new build were already on `main`.

So one of the following is the reason when the page stays old:

- **No build ran.** The automatic build is off, or the branch of the build is not `main`. Enable it in the dashboard or start one build for the commit.
- **The build failed.** The log of the build names the reason. The usual one is a Node version that the bundler refuses; the version of the build environment is pinned in `.node-version`.
- **The check refused the bundle.** The build stops on purpose when the bundle is not the state of the checked-out commit, when the headers do not match the content, or when the bundle carries a foreign reference. The message names the reason.

Until the build runs, the page keeps the last published bundle. That is the safe behaviour: a broken build never replaces a working demo.

## The older prototype bundle

The bundle of the first prototype (`experiments/m0-device-spike/routine-browser/`) has two files and no offline worker. It is no longer published; the gate still knows it, so that an old bundle can be checked and named. Do not publish it again: the public demo is the current application.

## Protected test variant

For a separate owner-only or approved-tester setup, confirm the Access login gate on the exact route before staging with `--confirm-owner-access`. Verify the signed-out denial and an approved sign-in. Do not apply those private-route confirmation steps as if the existing public demo required a login.

[Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/) · [Headers of Static Assets](https://developers.cloudflare.com/workers/static-assets/headers/) · [Access on workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)
