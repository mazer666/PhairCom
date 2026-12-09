# Release update between two releases (REL-07)

**Date:** 2026-12-08 · **Issue:** [#25 Verify real offline updates](https://github.com/mazer666/PhairCom/issues/25) · **Requirements:** REL-07, PLT-02, LOC-01 · **Base:** commit `6cc5795` · **Environment:** Chromium of the sandbox (Playwright), Linux, no deployment.

## The defect and its measurement

The worker of the base commit (`app/public/sw.js`) answers a navigation from the cache and stages the shell without knowing a revision. A client that comes back therefore keeps the shell of the release it has installed, even when a newer release is published at the same address.

Measured with the worker of `6cc5795` and two builds of the current sources (revision `1111111…` = release A, revision `2222222…` = release B), both served from one origin on the loopback interface:

| Step | Observed |
| --- | --- |
| First load, release A is published | the client runs revision `1111111111111111111111111111111111111111` |
| Release B is published at the same address, the client reloads | the client still runs revision `1111111111111111111111111111111111111111` |
| The shell in the cache `phaircom-shell-v1` | carries revision `1111111111111111111111111111111111111111` |

The new release was published and reachable, and the client did not take it. The same measurement with the worker of this work package ends with the client running revision `2222222222222222222222222222222222222222`.

## The design

### The revision belongs to the build

The build writes the revision of the build into the page as the meta tag `phaircom-revision` (`app/vite.config.ts`). The revision is the commit of the checkout, or the value of the environment variable `PHAIRCOM_REVISION`. The public demo keeps its own marker `phaircom-commit`; the worker reads both.

Because the revision lives in the page and not in the worker, a new release changes the page alone. The worker of the release stays byte for byte the same file of the sources, and the browser has no reason to install a new worker. The change of the release has to be found in the shell itself.

### The cache carries the revision

The worker stores the shell under the root and under the file name, and the revision of the build in the entry `./phaircom-revision` of the cache `phaircom-shell-v2`. The cache therefore names the release it holds.

### The worker notices the revision

A navigation is answered from the server first, because the server is the only place that knows a new release:

1. The worker asks the server for the shell, without the cache of the browser and with a timeout of four seconds.
2. The answer counts as usable when it carries the markers of the application (`id="board-grid"`, `id="status-line"`) and the revision of a build.
3. A usable answer with another revision than the cache replaces the shell in the cache and is answered to the page.
4. An answer that is not usable and an unreachable server leave the cached shell in place, and the cached shell is answered.

A new release therefore replaces the last usable one only when it is complete. The profile keeps working offline and no saved record is lost.

### The person sees the release in use

The settings of the profile have the section "data and privacy" with the update path of wave 14. It now names the release that answers: the revision is read from the running document, so it is the release in use and never the one that was requested. The texts are in the catalogue (`update.revision`, `update.revisionUnknown`) in German and English.

### The rollback

A rollback is an ordinary publication of the older revision: the worker fetches it, sees another revision than the one in the cache, stores it and answers it. The saved records live in the local storage of the page and are not touched by the worker.

## The checks

`app/e2e/checks-release-update.mjs` runs the scenario with the real application. It builds the application twice with two revisions, serves both from one origin and uses the system Chromium. The three checks are registered in `app/e2e/run-smoke.mjs`.

| Check | What it shows |
| --- | --- |
| a returning client sees the new release and keeps its records | the worker source is byte for byte the same in both releases; the client uses release A, saves a board cell and a routine draft, starts again without a network, receives release B after it is published, names release B in the settings, still has the board cell, the routine and the draft, and the cache holds release B; the profile starts again without a network after the update |
| an incomplete release keeps the last usable release | a broken document and a missing document leave release B in use and in the cache, the board cell is still there and the core utterance "Hilfe" still reaches the sentence bar |
| the old release can be served again without losing data | release A is served again, the client runs release A and the board cell, the routine and the draft are still there |

## Results of the checks that were run

| Check | Result |
| --- | --- |
| `cd app && npm run typecheck` | no error |
| `cd app && npm run test:unit` | 456 tests, 456 passed, 0 failed |
| `cd app && npm run build` | bundle of 225.72 kB (67.15 kB gzip), built in 1.53 s |
| `cd app && npm run test:browser` | 82 checks, 82 passed, 0 failed (79 before this work, 3 new) |
| `cd app && npm run test:public-demo` | 9 checks, 9 passed (staged bundle of the current commit) |
| `python3 -m unittest discover -s tests` (repository root) | 70 tests, 70 passed, 1 skipped |
| `python3 scripts/generate_requirement_views.py --check` | the generated views are current |

## What stays NOT RUN

- The update on a real device of D-009: not run. The sandbox has no Apple Silicon device, no real browser profile of a person and no real installation.
- A real deployment of two releases on the public route: not run. The sandbox publishes nothing; both releases were served from the loopback interface only.
- A second browser family: not run. All checks ran in Chromium only.
- The update with a person in the pilot: not run. No person was observed.

## Open risks

- The worker asks the server for the shell on every navigation. On a slow network the page waits up to four seconds before the cached shell is answered. The timeout bounds the wait, but the first start of a session can be slower than with a cache-first worker.
- The completeness of a release is decided by two markers and the revision. A release that carries the markers but breaks the application in another way would replace the last usable shell. The markers are checked by the browser check, a broken application is not.
- The rules of the revision exist twice: in `app/public/sw.js` (the worker reads it as it is) and in `app/src/ui/shell-revision.ts` (covered by unit tests). A change of one without the other would let the two disagree.
- The data of the profile is not part of the shell. The worker neither reads nor writes it, so an update cannot lose a record; a repair of data of a newer version stays a matter of the update path of wave 14.
- The cache of the shell holds one release at a time. The older releases are removed when the worker takes over.
