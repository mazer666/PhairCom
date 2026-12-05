# F-06 · Open Exchange Formats

**Status:** Draft v0.2, not approved. **Tests:** NOT RUN. **Role:** Architecture and Interop QA. **Milestones:** M1 and M2. **IDs:** INT-01, INT-02, INT-03, SEC-01.

## Purpose and Exclusions

F06 distinguishes the versioned local native format in M1 from the later OBF and OBZ exchange in M2. Excluded are simulated OBF compatibility in M1, remote assets, an independent implementation of the format and a final legal assessment of third-party formats. The exchange format does not receive preliminary product approval.

## Behavior and Technical Boundaries

M1 uses a documented, versioned local exchange format. Layout, references and provenance are preserved through a round trip. Remote assets are not permitted in pilot imports. Corrupt, unknown or unsupported packages must be rejected with a clear error message without modifying existing boards.

M2 covers OBF and OBZ. Both formats are tested in both directions with at least one independent application. Slots, symbol references and representable navigation are compared. Fields that cannot be represented without loss are explicitly identified. Before import or export, a safe cancellation option is available if data loss or unsupported fields are possible.

## Performance

Measurement points for export, validation, import and round-trip comparison remain open. The test set must record package size, number of symbols and device. Thresholds will be set only after robust measurement.

## Operation, Errors and Restoration

Invalid packages modify neither existing boards nor settings. The error message names the cause and affected area without exposing internal file paths. Example: “Paketversion wird nicht unterstützt. Vorhandene Tafeln wurden nicht verändert.” Warnings about fields that cannot be mapped must be understandable and allow an informed decision. If a step fails, the last confirmed state is retained.

## Privacy, Rights and Exchange

During pilot import, packages containing remote assets are rejected; no assets are downloaded. Imported fields and local assets are adopted only after successful validation. The native format is versioned and documented. Licensing and legal questions for OBF and OBZ, as well as the agreed terms of use of the independent application, must be clarified separately. Test packages contain no unnecessary personal content.

## Acceptance

All test cases are NOT RUN. M1 and M2 are evaluated separately. OBF and OBZ are each tested in both directions with an independent application; a successful unidirectional test is not sufficient.

### F06-AC-01 · INT-01

- Precondition: The versioned M1 native format and a test board with layout, references and provenance are available; existing boards contain a comparable source state.
- Action: The test board is exported and imported. A corrupt package, an unknown package and a package containing a remote asset are then submitted.
- Expectation: The valid round trip preserves layout, references and provenance. Invalid, unknown or prohibited packages are clearly rejected; existing boards remain unchanged.
- Method/Target Profile: Functional round-trip and negative test without an invented time limit; the format and version are logged.
- Evidence: Export, import, structured comparison, error messages, state comparison before and after the failed attempts, and remote-asset test report.

### F06-AC-02 · INT-02

- Precondition: One valid OBF test package and one valid OBZ test package, as well as at least one independent application, are available.
- Action: OBF is exchanged in both directions between F06 and the independent application; OBZ is then exchanged in both directions. Slots, symbol references and representable navigation are compared.
- Expectation: OBF and OBZ each pass the bidirectional test; supported content is preserved in a traceable manner.
- Method/Target Profile: Bidirectional compatibility test with an independent counterpart; results apply only to the logged format and program versions.
- Evidence: Package inventory, import and export logs, slot, reference and navigation comparisons, and error lists for both directions.

### F06-AC-03 · INT-02

- Precondition: A test package contains at least one field demonstrably incapable of lossless representation; an existing board is saved.
- Action: Import and export are initiated in separate cases. Both warnings and cancellation options are inspected; a defective package is then read.
- Expectation: The unsupported field is explicitly named. Cancellation can occur before any loss. The defective package produces a clear error and does not modify existing boards or settings.
- Method/Target Profile: Negative test with before-and-after comparison; thresholds remain open.
- Evidence: Warning text, cancellation log, state comparison, error message and test package description.

## Open Decisions

- The schema and version rules for the M1 native format must be defined as binding.
- The independent M2 application and its comparison version must be selected.
- Handling of unsupported fields, warning text and the safe cancellation option must be defined.
- Licensing, legal and privacy assessments for OBF, OBZ and test packages remain open.
