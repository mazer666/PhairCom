# PhairCom · Data Flows, Provenance, and Release Review

**Status:** Draft  
**Issue:** #4  
**Purpose:** Make privacy, data-flow, and licensing risks reviewable before implementation. Cross-reference LOC-01, INT-01, SYM-01, COM-04, and PLT-02.

## 1. Data Flows, Storage Classes, and Trust Boundaries

“Cache,” “user data,” and “backup” are technically and organizationally separated. Browser and app installations have separate contexts. There is no automatic export, telemetry, cloud synchronization, or cloud fallback for speech.

| Data flow | Input | Local processing | Storage class | Creation and end | Export | Deliberate trust boundary |
|---|---|---|---|---|---|---|
| Board | Locally created or explicitly imported content | Validation of format, types, size, structure, and relationships; atomic adoption | User data | Begins with local creation or confirmed import; ends with deliberate deletion | Only explicit export to a local file format | Invalid, unknown, or unreleased packages are rejected in full. Existing data remains unchanged. |
| Prepared speech text | Locally defined text per tile or explicitly imported text | Local pronunciation and mapping | Board user data | Ends when the tile or board is removed | Only with an explicitly exported board | No transfer to speech services. |
| Live utterance | Tiles selected during the session or entered text | Temporary sentence bar and local output | Volatile session state; no communication history | Not restored after deliberate clearing or restart | No automatic export | Do not include it in backups, support reports, or usage logs. |
| Voice | Provided local speech resource | Local speech output without network dependency | Local runtime resource; no user data | Ends when the app or resource is removed; reinstallation only if the platform permits it | No automatic forwarding | Unknown provenance or unresolved rights block delivery. A missing voice produces a clear notice; the text view remains usable. |
| Printing | Selection of board items | Local composition of the printed view | Temporary user data if required for printing | Ends after printing or cancellation | File or print job only upon explicit selection | Interface to the OS print service; the selected printer may transmit or cache data outside the app. No automatic transmission by PhairCom. |
| Backup | Explicitly exported board or copy | Creation of a versioned local export file | Backup | Ends when the file or backup is deleted | The user deliberately selects the destination and scope | A backup contains only the selected data. It is not automatically shared, uploaded, or synchronized with other apps. |
| Support | Reproducible, voluntarily provided test data | Local visual inspection and documented error description | No persistent diagnostic or communication history | Ends when the review is complete | Sharing only after deliberate selection and without personal data | Support cases use synthetic data exclusively. |

### Separate storage classes

- **Cache:** Recoverable application resources and technical intermediate values, excluding boards or utterances. Do not export. Offline resources may persist between launches; clean up obsolete versions after a safe transition.
- **User data:** Boards, defined tile speech texts, settings, and explicitly saved work in progress. Live utterances are separate from these. They leave their storage area only through explicit export.
- **Backup:** Export copies created by the user. A backup is not an automatic mirror of the device state.
- **Browser:** Local browser data is bound to the respective browser profile. No preservation is guaranteed after external deletion.
- **Apps:** Native app data, installed resources, and platform-dependent app backups are handled separately from the browser profile and the project’s internal exchange format.

## 2. Minimal License and Provenance Manifest

At minimum, the following fields are required for every element to be included:

`Category | Identifier | Name | Version | Provenance | License | Redistribution rights | Evidence | Responsibility | Review result | Review status`

Unresolved licenses or rights block publication. The following examples are entirely synthetic and do not represent verified facts:

| Category | Synthetic example | Provenance | Version | License and rights | Evidence | Responsibility | Status |
|---|---|---|---|---|---|---|---|
| Image | Image motif for a test board | Internally created placeholder image, not yet released | Draft 1 | Not yet determined; redistribution unresolved | Internal draft evidence, still to be entered | To be assigned | Blocked |
| Font | Synthetic test font | Internally created test artifact | Draft 1 | No production use; license and rights still to be clarified | Internal draft evidence | To be assigned | Blocked |
| Voice | Local synthetic test voice | Internal test artifact | Draft 1 | Usage and redistribution rights still to be clarified | Internal draft evidence | To be assigned | Blocked |
| Dataset | Sentence containing synthetic German terms | Internally created test dataset | Draft 1 | Not yet assessed | Internal review checklist | To be assigned | Blocked |
| Code dependency | No planned runtime dependency | Not applicable | Not applicable | No inclusion in the current delivery scope | The manifest intentionally contains no entry | Product ownership | Not included |

Internal format migration and later OBF/OBZ support are reviewed separately. A successful internal export or import does not establish OBF/OBZ compatibility.

## 3. Negative and Recovery Tests

All tests are test plans; their execution is not claimed here.

| Test ID | Expected result | Measurable outcome | Evidence | Mapping |
|---|---|---|---|---|
| NT-01 | No unintended network output | Two runs: (a) airplane mode after setup is complete; (b) network available and monitored. In both cases, the board remains usable; in (b), there is no outgoing request attributable to the app for editing, speech output, or local export. Test network system printing as a separate path. | Network protocol and test protocol | LOC-01, COM-04 |
| NT-02 | Export only after deliberate selection | No file is created without export confirmation. After confirmation, exactly one file is created containing exclusively the visibly selected content | Before/after file count and interface protocol | LOC-01; Gap: exact confirmation ID open |
| NT-03 | Unsuitable import is harmlessly rejected | A corrupt, oversized, or structurally unknown package is rejected in full; the item count and existing board remain unchanged | Before/after comparison, error message | INT-01 |
| NT-04 | Unknown provenance stops delivery | A voice, image, font, or data element without valid manifest evidence or with unresolved rights does not appear as a released resource | Manifest and release protocol | SYM-01, COM-04; Gap: release ID open |
| NT-05 | The last valid state is not silently overwritten | A failed import changes neither the board nor the recovery source. A clear confirmation is provided before an intentional replacement | Version comparison and error protocol | INT-01, LOC-01 |
| NT-06 | Recovery after external profile cleanup | Explicitly export a board, clear the browser profile externally, and then restore it from the file in a fresh profile. Do not promise automatic reappearance without a file; other OS backups must be qualified separately. | Recovery protocol with file inventory | LOC-01, PLT-02 |
| NT-07 | Deliberately selected repetition remains permissible | Reimporting the same valid file is possible after confirmation; either no additional entry is created or the intentional repetition is clearly indicated | Counter and version comparison | INT-01; Gap: exact repetition rule open |
| NT-08 | A missing voice preserves readability | When the local voice fails, start 20 synthetic pilot utterances in the text view; the missing audio function is clearly displayed, without network output | Device and interface protocol | COM-04; Device testing open for the pilot |

## 4. Open Decisions

1. What specific limits apply to file size, archive structure, and import duration?
2. Which versioned local exchange format is mandatory for the first pilot?
3. Which unique IDs and confirmation texts apply to export, replacement, and repetition?
4. Which owners and evidence are associated with the image, font, voice, dataset, and any possible code dependency?
5. Which browser and app backup mechanisms are actually supported on the confirmed platforms?

## 5. Assumptions

- The pilot remains fully capable of operating offline; no service replaces local speech.
- No runtime dependencies are currently included.
- External browser profiles, manual deletions, and app data not managed by the project are outside the preservation guarantee.
- Exports contain no personal case notes or real user cases; test material is synthetic.
- OBF/OBZ remains a separate milestone and is not represented as fulfilled through internal format migration.

**Review status of this document:** Specification and peer review; no device or security testing has been performed. For the pilot and cross-references, consult the [reliability proposal](../01-product/RELIABILITY-REQUIREMENTS-PROPOSAL.md) and the [security model](SECURITY-MODEL.md).
