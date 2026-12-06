# PhairCom · Version and Provenance Trails

**Requirements:** INT-01, INT-02, INT-03, SEC-01, OPS-02.
**Status:** draft of the M2 wave (issue #14), 6 December 2026. It describes the
version lines that exist today and names what is missing. The companion
document is [INTEROPERABILITY-MATRIX.md](INTEROPERABILITY-MATRIX.md).

## 1. What a version trail is

A version trail answers one question: **given an artefact, can a reader say
which version of which thing it is, and can the reader check that claim?**

This project carries six different versions. They are not interchangeable, and
they travel on different carriers. The table names each of them, where it is
defined, which carrier carries it, and what a reader can check with it.

| # | Version | Defined in | Carried by | A reader can check it by |
| --- | --- | --- | --- | --- |
| 1 | The envelope of the native package: `phaircom.native`, version **1** | `app/src/core/types.ts:11`, `app/src/core/types.ts:12`; the field table in `app/src/exchange/format.ts:60` | the `format` and `version` fields of every `.phy` package | reading the two fields of the file; the application refuses a version it does not know with `UNSUPPORTED_VERSION` (`app/src/exchange/format.ts:163`), and the independent program refuses one with the same code (`scripts/independent/native.py:36`) |
| 2 | The format version of the container: `"format": 1` | `scripts/independent/profile.py:11`, the list of the versions that are read in `scripts/independent/profile.py:14` | the `format` field of `metadata.json` inside the OBF or OBZ container | reading the field of the metadata document; a version outside the list is refused with the sentence `The format version … is not supported.` (`scripts/independent/metadata.py:138`) |
| 3 | The artwork version of the symbols: `2.0.0` | `app/src/symbols/artwork.ts:27` | the `version` field of every `ArtworkRef` (`app/src/core/types.ts:37`); in a container also `ext_phaircom.artwork.version` and `symbols[].version` | reading the reference of the cell; the round trip compares the id and the version of the symbol (`scripts/independent/compare.py:36`) |
| 4 | The format version of the local data in the browser: **1** | `app/src/data/schema.ts:13` | the `version` field of the payload in the local storage of the browser, under the key `state` | reading the payload; a payload of a newer version is never read and never overwritten (`app/src/data/schema.ts:34`, `isNewerVersion`, used in `app/src/ui/update-rules.ts:47`), and the browser check drives that case (`app/e2e/checks-update.mjs`, `REL-07 · data of a newer version is named and stays untouched`) |
| 5 | The bundle version of the published demo: the **commit** | the commit of the build (`git rev-parse HEAD`), written into the bundle by `deploy/cloudflare-preview/stage-app.py:75` | the marker `<!-- phaircom-commit: <sha> -->` in the published bundle and the short form on the page | reading the marker of the bundle that was received; the build gate refuses a bundle whose marker is not the commit of the checkout (`deploy/cloudflare-preview/verified-demo-build.sh:21`), and the read-only gate `deploy/cloudflare-preview/candidate_policy.py:20` looks for the same marker |
| 6 | The integrity evidence of an artefact: the **SHA-256 of the bundle** | `scripts/build_release_manifest.py` (`checksum`, line 57) | the manifest `app/build/release-manifest.json`, written by that script | comparing the checksum with the file that was received (`sha256sum`); the test `tests/test_release_manifest.py` (`test_the_manifest_carries_the_checksum_of_the_bundle`) checks the same relation inside the repository |

Two further versions exist and are named here so that the list is complete:

* The **version of the symbol pack**: `0.1.0` (`app/src/symbols/starter-pack.ts:25`).
  It travels inside the pack of the native format and reaches the application
  only through a package of the kind `pack`. The container profile does not
  carry the pack, so this version does not travel to a container.
* The **version of the backup envelope**: `phaircom.backup`, version `1`
  (`app/src/core/types.ts:15`, `app/src/core/types.ts:16`). It is a file of
  the application, not a package of the exchange.

## 2. The trail of a package

### 2.1 The direction out: the application → a container

1. The application writes a native package. The envelope carries
   `"format": "phaircom.native"`, `"version": 1`, `"kind": "board"` and the
   payload (`app/src/exchange/format.ts:113`). The optional `timestamp` field
   exists in the format, but the export path of the application does not fill
   it: the browser check writes the package without a timestamp
   (`app/e2e/checks-exchange.mjs`). The trail therefore carries the format
   version, but **no creation time** of the package.
2. The independent program reads the package and writes the container. The
   metadata document of the container carries `"format": 1`,
   `"generator": "phaircom-independent 0.1.0"` (`scripts/independent/profile.py:29`)
   and a `created` field, which the program writes as an **empty string**
   (`scripts/independent/document.py`, field `created`; observed by hand in
   the written `metadata.json`).
3. What the container **does not** carry of the version trail: the version of
   the native envelope (only the container's own `"format"` is there), the
   commit of the application that wrote the board, and the creation time.

So a container names the format it follows and the program that wrote it, and
nothing else about the origin of the board.

### 2.2 The direction in: a container → the application

1. The independent program reads the container. A format version outside the
   list of `scripts/independent/profile.py:14` is refused
   (`scripts/independent/metadata.py:138`); a file that is not a container is
   refused (`scripts/independent/archive.py:50`).
2. The program writes a native package with `"format": "phaircom.native"` and
   `"version": 1` (`scripts/independent/native.py:11`,
   `scripts/independent/native.py:12`). The version of the container does not
   travel back; the native version is fixed at 1.
3. The application reads that package. A version it does not know is refused
   with `UNSUPPORTED_VERSION` (`app/src/exchange/format.ts:163`), a package
   of an unknown kind with `UNKNOWN_KIND`, a damaged structure with
   `MALFORMED_STRUCTURE`.

### 2.3 What the trail of a package does **not** say

* Not the **board revision** and not the **lifecycle state** of the board.
  Both are named as losses by the program (`scripts/independent/mapping.py:165`,
  `losses`) and by the mapping document. The reader writes the revision back
  as 1 (`scripts/independent/mapping.py:126`).
* Not the **provenance of the symbols**: the licence, the provenance and the
  review state of a concept live in the pack (`app/src/core/types.ts:84`) and
  the container has no place for them.
* Not the **version of the artwork as a whole**: only the reference of the
  symbol of a cell travels, with its own version.
* Not the **origin of the container**: no signature, no digest of the content
  itself. Section 5 names this as the gap of M3.

## 3. The trail of the provenance

Provenance is the question "where does this come from, and may it be used?".
The project answers it in three places, and each has a different strength.

| What | Where it is written | What a reader can check | State |
| --- | --- | --- | --- |
| The provenance of a symbol: author, source and version, as one `key=value` list | `app/src/symbols/artwork.ts` (`provenanceOf`) and `app/src/symbols/catalog.ts` (`formatProvenance`) | reading the `provenance` field of the concept; the drawing is rendered from the vector form, so there is no second copy of the artwork | documented |
| The provenance of a symbol in a package of the native format | `Concept.provenance` (`app/src/core/types.ts:91`); a pack without the three fields `license`, `provenance`, `reviewStatus` is refused (`app/src/exchange/validate.ts`, `checkProvenance`) | the unit test `a pack without provenance for every symbol is rejected` (`app/tests/exchange/validate.test.ts`) | green |
| The licence of the whole artefact: code AGPL-3.0-or-later, documentation and artwork CC BY 4.0 | the manifest (`scripts/build_release_manifest.py`, field `licence`) | the test `test_the_licences_are_named` (`tests/test_release_manifest.py`) | green |
| The review state of the artwork: `draft` | `app/src/symbols/artwork.ts:39` | reading the constant; the review sheet `docs/05-quality/SYMBOL-REVIEW-SHEET.md` is empty, so the recognition of the motifs is NOT RUN | documented |
| The **provenance register of the shipped artefacts** | named in the documentation map (`docs/README.md:12`) as `docs/05-quality/PROVENANCE-REGISTER.md` | nothing: **the file does not exist in this working copy** at the time of writing (`git log --all -- docs/05-quality/PROVENANCE-REGISTER.md` returns nothing). SEC-01 asks for the register before an inclusion | NOT RUN — what would prove it: the register as a document, with a check that every shipped library, font, voice, data set and symbol package has an entry |

## 4. The trail of the delivered artefact

The delivered artefact of the browser profile is one HTML file, plus the service
worker and the manifest of the browser. Its trail has three steps, and each step
is checkable by hand:

1. **The commit.** The build is made from a checkout, and the commit is written
   into the bundle as a marker (`deploy/cloudflare-preview/stage-app.py:75`)
   and shown on the page as `Stand: <short> vom <date>`. The gate of the
   publication refuses a bundle whose marker is not the commit of the checkout
   (`deploy/cloudflare-preview/verified-demo-build.sh:21`).
2. **The checksum.** `python3 scripts/build_release_manifest.py` writes the
   manifest `app/build/release-manifest.json` with the artefact, the commit,
   the size and the SHA-256 of the bundle, the versions of the toolchain and
   the licences. The manifest of this working copy names the commit
   `bdf2dee` and the checksum `8ab7f5f3…`, and the file `app/dist-app/index.html`
   of this checkout has exactly that checksum (`sha256sum`). The manifest is a
   build artefact: the folder `app/build/` is not in the version control
   (`.gitignore`), so a reader receives the manifest next to the file, not from
   the repository.
3. **The comparison.** A reviewer compares the checksum of the manifest with the
   file that was received. The test `tests/test_release_manifest.py` makes the
   same comparison inside the repository.

Two properties of this trail are worth naming plainly:

* The manifest covers **one file**, `app/dist-app/index.html`
  (`scripts/build_release_manifest.py:27`). The service worker
  (`app/dist-app/sw.js`) and the browser manifest
  (`app/dist-app/manifest.webmanifest`) are part of the delivery and have
  **no checksum** in the manifest.
* The published demo is **not** the file of the manifest. The publication stages
  the bundle with the commit marker and the demo notices, so the published
  `deploy/cloudflare-preview/dist/index.html` has a different checksum than
  the bundle of the manifest. The manifest therefore describes the build
  artefact, not the published one.

## 5. What is missing

The requirement OPS-02 asks for a version matrix per release **and** integrity
or signature evidence for every delivery artefact. Today there is a checksum
for the bundle of the build and a version matrix
(`docs/07-project/VERSION-MATRIX.md`); there is no signature, and there is no
digest of the content that is exchanged.

The following are named here as the gaps of M3. They are decisions that have to
be taken; no mechanism is described as if it existed.

1. **No signature.** The manifest carries a checksum, which proves that a file
   is the file that was built, but not who built it. The version matrix names a
   signed artefact as something a release adds and not as something the pilot
   has (`docs/07-project/VERSION-MATRIX.md`, section 3). **Decision needed:**
   which key, where the public key is published, and what a reader does when
   the signature does not match.
2. **No content hash of the content itself.** This is the gap that matters most
   for the exchange. A native package and a container carry **no digest of
   their own payload**, so a reader of a `.phy` or of an `.obf` cannot check
   that the content was not changed on the way. The checksum of the manifest
   protects the *application bundle*, not the *board* that leaves the
   installation. **Decision needed:** whether a digest of the payload belongs
   into the envelope of the native package and into `metadata.json`, over
   which bytes it is computed, and how a reader of a foreign container treats a
   digest it cannot verify. No such field exists today in either format
   (`app/src/exchange/format.ts:60`, `scripts/independent/metadata.py`,
   `to_metadata`), and no document of this repository claims one.
3. **No creation time in the packages.** The envelope has an optional
   `timestamp` field, and the export path of the application leaves it empty;
   the `created` field of the container is written as an empty string. A
   package therefore says nothing about when it was written. **Decision needed:**
   whether the export fills the timestamp, and whether a package without one
   is still accepted.
4. **The generator of a container names the program, not the application.** The
   value is `phaircom-independent 0.1.0` (`scripts/independent/profile.py:29`).
   It does not name the version or the commit of the application that wrote
   the board. **Decision needed:** whether the container should carry the
   version of the application as well, and where that version comes from
   (`app/package.json` names the version of the application, `0.1.0`).
5. **The version of the pack does not travel to a container.** The pack holds
   the provenance of the symbols and its own version `0.1.0`
   (`app/src/symbols/starter-pack.ts:25`); the container profile carries
   neither. **Decision needed:** whether a board container should carry a
   reference to the pack it was made from, so that a reader knows which
   vocabulary the symbols belong to.
6. **The revision of a board is reset to 1** on the way back from a container
   (`scripts/independent/mapping.py:126`). The application uses the revision
   to notice a stale write. **Decision needed:** whether the revision belongs
   into the container, or whether a board that comes from a foreign container is
   simply a new board.
7. **The checksum of the delivery covers one file of three.** **Decision
   needed:** whether the manifest covers the service worker and the browser
   manifest as well, and whether the published demo is checksummed in the state
   in which it is published.

## 6. The checks that were run for this document

| Command | Result |
| --- | --- |
| `python3 -m unittest discover -s tests` | 47 tests, 0 failures, among them the five checks of the manifest (`tests/test_release_manifest.py`) |
| `cd app && npm run test:unit` | 378 tests, 0 failures, among them the unit tests of the exchange (`app/tests/exchange/validate.test.ts`) |
| `cd app && npm run build` | build succeeded; `app/dist-app/index.html` 183768 bytes |
| `cd app && npm run test:browser` | 68 checks, 0 failures, exit code 0, among them `REL-07 · data of a newer version is named and stays untouched` and the two checks of the exchange (`app/e2e/checks-exchange.mjs`) |
| `python3 scripts/build_release_manifest.py --out <file>` | the manifest was written with the commit `c7d01e6` and the checksum `8ab7f5f3905094a0aab5766f8c0b11cd08a796cb445bf18b07dc09275ed810ca`; the file `app/dist-app/index.html` of this checkout has exactly that checksum (`sha256sum`) |
| `python3 -m scripts.independent to-obf / to-native / to-obz` | the containers and packages of the trails of section 2; the metadata document of a written container was read to confirm the fields `format`, `generator`, `created`, `locale` |
| `python3 deploy/cloudflare-preview/test_candidate_policy.py` | the read-only gate of the demo passed (exit code 0) |
