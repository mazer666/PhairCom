# PhairCom · Version Matrix and Release Evidence (OPS-02)

**Status:** published for the browser profile on 6 December 2026 (D-036). No release exists yet: the rows name the toolchain that builds the pilot and the delivery profiles with their state. A release adds the store route, the signed artefact and the release notes.

## 1. The toolchain of the browser profile

The versions are read from the build itself: `python3 scripts/build_release_manifest.py` writes the manifest with the versions and the checksum of the bundle into `app/build/release-manifest.json`.

| Part | Version | Where it comes from | Evidence |
| --- | --- | --- | --- |
| Node.js | 22 (the file `.node-version` names the major version) | `node --version` | Manifest of the build, the workflow `.github/workflows/public-demo.yml` |
| npm | 10 | `npm --version` | Manifest of the build |
| TypeScript | 7 (tsgo) | `app/package.json` | `npm run typecheck` in the workflow |
| Vite | 8 | `app/package.json` | `npm run build` in the workflow |
| vite-plugin-singlefile | 2 | `app/package.json` | The build is one file |
| Playwright | 1.65 | `app/package.json` | The browser checks of the suite |
| Chromium of the reference run | 159 (system browser of the build machine) | `app/e2e/run-smoke.mjs` | Evidence records EV-28 to EV-32 |

**The rule:** the versions above are the versions of the current build. A change of a version comes with the checks of the suite and a new evidence record; the matrix never names a version that was not used.

## 2. The delivery profiles

| Profile | Artefact | State | Version of the artefact | Evidence |
| --- | --- | --- | --- | --- |
| Browser, desktop and mobile | One HTML file plus the service worker | Published as a pilot build on every push to `main` | The commit is named on the page and in the manifest | EV-25 to EV-27, EV-29 to EV-32; the [public demo](https://phaircom-preview.volker-kowarsch.workers.dev/) |
| macOS | None | No build exists | — | PLT-03: not supported, no build |
| Windows | None | No build exists | — | PLT-03: not supported, no build |
| Linux | None | No build exists | — | PLT-03: not supported, no build |
| Android | None | No build exists | — | PLT-03: not supported, no build |
| iOS and iPadOS | None | No build exists | — | PLT-03: not supported, no build |

## 3. The integrity evidence of an artefact

Every artefact that leaves the repository carries a manifest with:

- the commit it was built from,
- the size and the SHA-256 checksum of the bundle,
- the versions of the toolchain,
- the licences of the code, the documentation and the artwork,
- the note that it is a build artefact and not a release.

A reviewer compares the checksum with the file they received. The manifest is written by `scripts/build_release_manifest.py` and checked by `tests/test_release_manifest.py`. The publication writes the manifest of every run into the run itself as an artefact (`release-manifest.json`), so the checksum of the published bundle can be compared without building the commit again.

**What the workflow does and does not check:** the publication in `.github/workflows/public-demo.yml` runs the typecheck, the unit tests, the build and the read-only check of the bundle before anything is published, and it keeps the manifest with the run. The browser checks of the suite are **NOT RUN** in the workflow, because the runner image has no Chromium: the suite runs on the machine of the project with the system browser and the result belongs to the evidence records. The first run of the suite in the workflow is a task of M3.

**What a release adds and the pilot does not have:** a signed artefact, a store route, a release note with the changes, a named support channel with a response time and the end of life of the profile. The channels and the end of life are published in [SUPPORT-AND-LIFECYCLE.md](../01-product/SUPPORT-AND-LIFECYCLE.md).

## 4. What is not run

No version matrix of the native profiles exists, because no native build exists. The store routes of the mobile platforms are not approved, and the signing of the desktop bundles is not done. These are named in the [platform matrix](../02-architecture/PLATFORM-MATRIX.md) and stay NOT RUN.
