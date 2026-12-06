# Provenance Register

**Requirements:** SEC-01 (record every included library, font, voice, dataset and symbol package before inclusion; keep a confidential reporting channel), OPS-02 (version matrix and integrity evidence for every delivery artefact), QG-04 (licence register complete).

**Status:** the register of the browser profile at commit 7eb9c63, 6 December 2026. Every entry below was read from the repository. Facts that cannot be read from the repository are marked *unknown* and name the way to verify them.

## 1. Why this document lives here

The register is a **project-wide inventory**, not a single topic of one document: it names the libraries of the build, the fonts and voices of the runtime, the datasets of the content, the symbol packages of the pilot and the hosting of the preview. `docs/07-project/` holds the cross-cutting artefacts of the project (status, roadmap, risk register, version matrix, traceability matrix), and this register belongs to that family: it is read whenever something is added to the project, not only when something is reviewed for security.

The policy side stays where it is: `docs/04-security/DEPENDENCY-LICENSE-REVIEW.md` states the rules for a new entry ("before adding any code library, font, voice, dataset, or symbol package, record … unclear rights block publication"), and `docs/04-security/SECURITY-MODEL.md` names that review in its supply-chain row. This document is the register those two point to; it holds the facts, not the rules.

The machine-readable form of the same content is `docs/07-project/provenance-register.json`. The check `scripts/check_provenance.py` reads the JSON, the dependency list, the symbol registry and `SECURITY.md`, and fails with a named reason when something is missing. The document and the JSON must agree: the check compares them.

## 2. How an entry is written

Every entry carries: **name, version, kind, licence, origin, use, state, verification**. The state is one of *included*, *planned*, *not used*. The verification line names the file the fact was read from, or the way to verify a fact that the repository cannot show.

An asset without an entry is blocked: the check exits with code 1 and prints the reason, so the inclusion cannot happen unnoticed (SEC-01).

## 3. Libraries of the toolchain

The browser profile has **no runtime dependency**: the shipped bundle contains only the code of this project. The five direct dependencies are build and test tools, so they are installed but not distributed in the artefact.

| ID | Name | Version | Kind | Licence | Origin | Use | State | Verification |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `dep.vite` | vite | 8.4.1 | library | MIT | https://registry.npmjs.org/vite/-/vite-8.4.1.tgz | Build tool of the browser profile | included (build-time only) | `app/package-lock.json` (`node_modules/vite`); range `^8.4.0` in `app/package.json` |
| `dep.vite-plugin-singlefile` | vite-plugin-singlefile | 2.3.4 | library | MIT | https://registry.npmjs.org/vite-plugin-singlefile/-/vite-plugin-singlefile-2.3.4.tgz | Writes the built application into one HTML file | included (build-time only) | `app/package-lock.json`; range `^2.3.4` |
| `dep.typescript` | typescript | 7.0.2 | library | Apache-2.0 | https://registry.npmjs.org/typescript/-/typescript-7.0.2.tgz | Type check and build of the types | included (build-time only) | `app/package-lock.json`; range `^7.0.2` |
| `dep.playwright` | playwright | 1.65.2 | library | Apache-2.0 | https://registry.npmjs.org/playwright/-/playwright-1.65.2.tgz | Browser checks of the profile and of the public demo | included (test-time only) | `app/package-lock.json`; range `^1.65.1` |
| `dep.types-node` | @types/node | 22.20.7 | library | MIT | https://registry.npmjs.org/@types/node/-/node-22.20.7.tgz | Type declarations of Node for the scripts | included (build-time only) | `app/package-lock.json`; range `^22.0.0` |
| `dep.npm-tree` | npm dependency tree of the application (transitive packages) | `app/package-lock.json`, lockfileVersion 3, 68 installed packages | library | MIT (30), Apache-2.0 (24), MPL-2.0 (12), ISC (1), BSD-3-Clause (1) | npm registry; the resolved URL of every package stands in `app/package-lock.json` | Transitive packages of the five direct dependencies | included (build-time only) | Licence distribution counted from the licence fields of `app/package-lock.json` |

## 4. Fonts

**The browser profile ships no font.** The interface uses the font stack of the device; there is no `@font-face` rule, no font file in `app/src`, `app/index.html` or `app/public`, and no request to a font service. The concrete font on a device can only be read on that device, so the version and the licence of these fonts are *unknown* and are not ours to state — they are not distributed by this project.

| ID | Name | Version | Kind | Licence | Origin | Use | State | Verification |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `font.system-ui` | system-ui / Segoe UI / sans-serif | unknown | font | unknown (not distributed by this project) | the operating system and the browser of the device | Interface text of board, editor and print preview (`app/src/ui/styles.css`) | not shipped (the font stack of the device is used) | `app/src/ui/styles.css`; a search for `@font-face` and for `.woff/.woff2/.ttf/.otf/.eot` outside `node_modules` finds none |
| `font.monospace` | JetBrains Mono / ui-monospace / monospace | unknown | font | unknown (not distributed by this project) | the operating system and the browser of the device | Code-like text of the settings view (`app/src/ui/settings.css`) | not used (JetBrains Mono is only a preference; no file is shipped, the browser uses the monospace font of the device) | `app/src/ui/settings.css`; no font file in the repository |
| `font.webfonts` | Web fonts of the project | unknown | font | unknown | unknown (nothing is included) | none | not used | No `@font-face`, no font URL and no font file in `app/src`, `app/index.html`, `app/public` |

## 5. Voices

**The browser profile ships no voice.** Speech comes from the voices of the operating system through the Web Speech API, and the adapter keeps only voices that the device reports as local (`localService`). No voice, no audio file and no voice list is part of the repository.

| ID | Name | Version | Kind | Licence | Origin | Use | State | Verification |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `voice.device` | Voices of the operating system (Web Speech API, localService only) | unknown | voice | unknown (not distributed by this project) | the operating system of the device | Speech output of the board (`app/src/adapters/speech.ts`, `app/src/speech/voice-policy.ts`) | not shipped (no voice, no audio file) | `app/src/adapters/speech.ts` filters `localService`; `app/public` holds no audio file |
| `voice.pilot-profile` | Pilot voice profile per device (de-AT / de-DE) | unknown | voice | unknown | the operating system of the device | The named voice of the pilot with language variant and pronunciation region | planned (AUD-01 asks for it per confirmed pilot device; no device is confirmed) | Can only be filled on a confirmed pilot device; see AUD-01 and D-009. **NOT RUN** |
| `dataset.voice-cache` | Cache of the known local voices | unknown | dataset | unknown | the device | The data inventory names it as an example of the reproducible resources of the cache | not shipped (the profile reads the voices of the device at runtime and caches the application shell only) | `app/src/data/inventory.ts`; `app/src/adapters/offline.ts` |

## 6. Datasets

| ID | Name | Version | Kind | Licence | Origin | Use | State | Verification |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `dataset.starter-texts` | PhairCom starter text inventory (de-AT, 48 concepts) | 0.1.0 | dataset | CC BY 4.0 | `app/src/symbols/starter-pack.ts` (synthetic texts of the project team) | Pilot vocabulary of board, editor and symbol search | included (synthetic; no names, no brands, no personal data) | `app/src/symbols/starter-pack.ts` (`STARTER_PACK_VERSION`, `STARTER_CONTENT_LICENSE`) |
| `dataset.third-party` | Third-party datasets (text corpora, word lists, speech corpora) | unknown | dataset | unknown (none is included) | unknown (nothing is included) | none | not used | The repository holds no third-party dataset; the only content data are the starter text inventory and the synthetic fixtures under `app/tests` and `tests/fixtures` |

## 7. Symbol packages

**No third-party artwork is included.** Every motif is an original work of this project (D-003; the visual language of D-033 and the redrawing of D-034 take the *style* of a well known set, not a single graphic of it). The artwork stays a draft: nobody has reviewed the drawings, the recognition with a person is **NOT RUN** (F04-AC-01, F04-AC-02, SYM-02).

| ID | Name | Version | Kind | Licence | Origin | Use | State | Verification |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `symbol.artwork` | PhairCom original symbol artwork (48 motifs, two styles) | 2.0.0 | symbol-package | CC BY 4.0 | Original work of the PhairCom project team, line drawing language of D-034 | Every symbol of board, editor, print preview and Word export; rasterised in the browser from the vector form | included (review status draft; recognition NOT RUN) | `app/src/symbols/artwork.ts` (`ARTWORK_ID_PREFIX`, `ARTWORK_VERSION`, `ARTWORK_LICENSE`, `ARTWORK_AUTHOR`, `ARTWORK_SOURCE`, `ARTWORK_REVIEW_STATUS`); CC BY 4.0 per D-003 |
| `symbol.starter-pack` | Starter symbol pack of the pilot (de-AT) | 0.1.0 | symbol-package | CC BY 4.0 | `app/src/symbols/starter-pack.ts`, texts of the project team | Vocabulary of the pilot and the starter board | included (every concept carries the review status draft) | `app/src/symbols/starter-pack.ts` (`STARTER_PACK_ID`, `STARTER_PACK_VERSION`, `STARTER_CONTENT_LICENSE`) |
| `symbol.third-party` | Third-party symbol sets (licensed symbol collections) | unknown | symbol-package | unknown (none is included; D-003 forbids copying without permission) | unknown (nothing is included) | none | not used | No graphic of a third-party set is in the repository (D-003, D-033, D-034, D-035) |

## 8. Licences of the project itself, hosting and the reporting channel

| ID | Name | Version | Kind | Licence | Origin | Use | State | Verification |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `licence.code` | GNU Affero General Public License 3.0 | 3 | licence | AGPL-3.0-or-later | `LICENSE` in the repository root | Code of the application and the repository tools | included | `LICENSE`; `app/package.json` names the same licence |
| `licence.docs` | Creative Commons Attribution 4.0 International | 4.0 | licence | CC BY 4.0 | `LICENSE-DOCS` in the repository root | Documentation of the project | included | `LICENSE-DOCS` |
| `hosting.cloudflare-preview` | Cloudflare Workers preview (phaircom-preview) | compatibility date 2026-12-04 | hosting | unknown (a hosting service; no code is distributed with it) | `deploy/cloudflare-preview/wrangler.jsonc` | Preview deployment of the browser profile; not a release | not included in the artefact (hosting only) | `deploy/cloudflare-preview/wrangler.jsonc`, `deploy/cloudflare-preview/dist/_headers` |
| `channel.github-private` | GitHub private vulnerability reporting | unknown | reporting-channel | unknown (a channel, not a distributed work) | the private vulnerability reporting of this repository on GitHub | Confidential report of a vulnerability | included (named in `SECURITY.md` as the first channel) | `SECURITY.md` names it verbatim. Whether the setting is enabled for this repository can only be seen in the repository settings by the owner; **NOT RUN** here, the sandbox has no network |
| `channel.owner-private` | Private contact of the project owner | unknown | reporting-channel | unknown | the project owner | Fallback channel if private vulnerability reporting is not enabled | included (named in `SECURITY.md` as the fallback) | `SECURITY.md` names it; the address itself is not part of the repository. **NOT RUN**: a person has to confirm the channel |

## 9. What is still open

- **Fonts.** The browser profile ships no font; it uses the font stack of the device. The version and the licence of the fonts that a device actually shows are *unknown* and can only be read on that device. If the project ever ships a font file, the entry has to be added here before the file is included.
- **Voices.** The browser profile ships no voice; it uses the voices of the operating system. The pilot voice profile (name, version, language variant, source) per confirmed device is **not** filled: no device is confirmed yet (AUD-01, D-009). Until then no voice is presented as available.
- **Datasets.** Only the synthetic starter text inventory is included. No third-party dataset, no corpus and no speech data is in the repository. The cache of the known local voices is an example in the data inventory, not a shipped file.
- **Third-party artwork.** None is included. D-003 forbids the use of third-party artwork without permission; D-033 and D-034 take over the *visual language* only, every drawing stays an original work of this project, and D-035 keeps the picture language open with the owner. The artwork is a draft, the review sheet is empty and the recognition with a person is **NOT RUN**.
- **Reachability of the confidential channel.** The check can prove that `SECURITY.md` names a private channel and that the register names the same channel. It cannot prove that the channel is reachable: the sandbox has no network and the setting of the repository is only visible to the owner. Verifying the reachability of GitHub private vulnerability reporting is **NOT RUN** and stays with the owner.
- **Version of the register itself.** The register carries the date of the last review (6 December 2026). OPS-02 asks for a version matrix per release; the versions of the entries above are the versions of the artefacts of that commit.

## 10. The check

`scripts/check_provenance.py` runs without a network and without a device. It fails with a named reason and the exit code 1 when

- a dependency of `app/package.json` has no entry in the register, or its entry has no licence, or the version of the entry differs from the version of `app/package-lock.json`;
- the artwork or the starter pack of the repository is missing in the register, or its version or its licence differs from the registry in `app/src/symbols/artwork.ts` / `app/src/symbols/starter-pack.ts`, or the artwork licence is not CC BY 4.0 (D-003);
- the register names no confidential reporting channel, the channel is not named verbatim in `SECURITY.md`, the channel is not a private one, or `SECURITY.md` points to a public issue;
- an entry of the register lacks a field, carries an unknown kind, or is not named in this document.

`python3 -m unittest discover -s tests` runs the positive case against the real register and the negative cases against temporary copies in a temporary directory; the real register is never changed by a test.
