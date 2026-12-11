# CI Policy

## Checks of the repository

Start only manually via `workflow_dispatch`. No push, PR, schedule, or publishing trigger. First run the [development check](../06-development/GETTING-STARTED.md) locally. The runner may only read repository contents. The documentation check does not test the app, devices, or approvals. Document workflow runs with the commit, output, and result.

## Publication of the public demo

One workflow publishes: `.github/workflows/public-demo.yml` starts on every push to `main` and on a manual start. It is the only workflow with a trigger that writes anything outside the repository.

The publication runs in two jobs, so that the credential and the tools never meet (audit finding #23, P1):

| Job | What it does | Credential |
| --- | --- | --- |
| **build** | Installs the dependencies, runs the typecheck, the unit tests, the browser checks (with the browser of Playwright) and the documentation, provenance and requirement checks, builds the application, stages it, runs the read-only check of the bundle and writes the manifest of the artefact. It keeps the checked bundle and the manifest as artefacts of the run (90 days). | none |
| **publish** | Takes the checked bundle from the artefact of the build job, verifies that it is the bundle of the commit of the run, writes the Worker configuration from the committed baseline, installs the publishing tool **without** a credential, publishes it with the credential in the deploy step alone and checks the published page anonymously with a browser. | `CLOUDFLARE_API_TOKEN`, only in the deploy step |

### The browser suite has to end by itself

The browser checks serve the built bundle from a local server. The server keeps the connections of the browser open, and an open connection holds the process of Node after the last check, so the step of the workflow would never end and the run would be cancelled after a long wait. The suite closes the connections and the server at the end, so the step ends with its exit code and the run continues with the documentation checks, the build and the publication.

The runs of 9 and 10 December 2026 were cancelled in that step (48242335269, 48242754858, 48492637108); the defect is fixed with the commit that adds the closing of the connections.

### What protects the credentialed step

- The workflow starts only for a push to `main` or a manual start of this repository; the `publish` job checks `github.ref == 'refs/heads/main'` again before it runs, so a run of another branch cannot reach it.
- The job runs in the environment `public-demo`. The protection of the environment (a reviewer of the owner) is configured in the settings of the repository; until it is set, the run itself is the protection.
- The credential is read in one step only - the deploy step - and is never written into a log, a file or a bundle. The token may only edit the Worker `phaircom-preview` of the free plan and expires on 6 March 2027.
- The publishing tool is installed in the step before, without any credential in the environment. The deploy step uses the installed tool and no installation.
- The configuration of the Worker is written by `deploy/cloudflare-preview/demo_override.py` from the committed baseline `wrangler.jsonc`; it enables only the route that already exists, no preview route and no metric. The file is never written by hand and never carries a credential.
- Every action is pinned to a commit of its repository, so the workflow cannot pull a new version of a tool by itself.

### What is published and how it is proven

The published bundle is the bundle that passed the checks: the `publish` job takes it from the artefact of the `build` job, never rebuilds it, and `deploy/cloudflare-preview/verify-publication.py` compares it with the manifest and with the commit of the run:

- the directory holds exactly the three files of the demo (`index.html`, `_headers`, `sw.js`),
- the manifest names the commit of the run,
- the SHA-256 and the size of the bundle are the ones of the manifest; the manifest describes the published bundle `deploy/cloudflare-preview/dist/index.html` and not the build result, because only the published bundle carries the marker of the commit,
- the page carries the marker of the commit.

A mismatch ends the run with the exit code 1 and a named reason, before anything is published. The check is covered by `tests/test_publication_gate.py`, which proves that a bundle of another commit, a bundle with a wrong checksum, a bundle with an extra file and a missing manifest are all refused.

After the publication, the page is checked anonymously: the route answers with 200 and the strict response policy (`default-src 'none'`), the notice of the pre-release stands in the page, the page names the commit of the run and a core communication works (`app/e2e/public-live-smoke.mjs`). The check reads the page that every visitor sees and sends no data of a person.

### Rollback

The artefact of every run keeps the published bundle and its manifest (90 days; the record of the publication 365 days). A rollback is the publication of the artefact of the previous commit: the `build` job of that commit is run again with `workflow_dispatch`, or the bundle of the artefact is published with the same two steps. The Worker keeps the last deployment, so the page never shows a half-published bundle - the check of the digest happens before the deploy step.

Every publication is recorded with the commit, the output and the result. The live page is checked afterwards and the commit it names is written down in the [evidence records](../05-quality/EVIDENCE-RECORDS.md).

### Hosting and application telemetry

The application sends no telemetry and no data of a person; that is a property of the application and is checked by the browser suite and by the read-only gate of the bundle. The hosting provider may add metadata of its own to the response (the audit of 8 December 2026 observed hosting-level network error logging in the response metadata). Hosting metadata, application telemetry and the legal question of compliance are three different things: this project states the first two and does not claim the third.
