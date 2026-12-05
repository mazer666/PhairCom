# F-05 · Local Data and Backup

**Status:** Draft v0.2, not approved. **Tests:** NOT RUN. **Role:** Platform and QA. **Milestone:** M1. **IDs:** LOC-01, LOC-02, LOC-03, PRV-01, PRV-02.

## Purpose and Exclusions

F05 describes local data storage, restoration, explicit backup and the delineation of profile, writing and network behavior. Excluded are cloud synchronization, telemetry, advertising, accounts and any general statement about the security of the device. The security model must be assessed separately before product approval.

An [isolated M0B single-routine lab](../../experiments/m0-device-spike/routine-roundtrip/README.md) checks explicit file transfer and non-destructive rejection with synthetic text only. It does not implement application backup or change any of the product acceptance statuses below.

## Behavior and Technical Boundaries

No account, advertising, telemetry or cloud synchronization is permitted. Boards and settings remain local. Backup and restoration work in offline operation and must be explicitly initiated by the user. Current utterances and the history of triggered statements are not stored in backups; speech texts entered on the board are retained as configuration.

The loss of browser profile data is tested separately from the interruption of an app write operation. Network attempts are additionally instrumented with a reachable network so that the absence of a network can be distinguished from an available network connection.

## Performance

A robust target value cannot be established until the data volume, device and measurement point have been defined. Measurement points for local board operations, backup completion and restoration remain open. Acceptance documents measured values without inventing arbitrary thresholds.

## Operation, Errors and Restoration

An interrupted app write operation must either preserve the previous valid state or offer an unambiguously identifiable restoration state. Failures must not silently overwrite an existing board. Profile loss and write interruption are logged separately.

A backup contains boards and settings, but no current utterance and no history. Cache, confirmed data and user-exported backups are kept separate. Restoration on a second installation must inform the user of the backup’s full scope. If an import fails, the existing state remains unchanged.

## Privacy, Rights and Exchange

The data flow is local. Outbound network traffic is inspected on the voice and export paths and must not occur for either communication or telemetry. A selected system file dialog or print path constitutes a separate trust boundary and is not a silent app upload. No content is transferred to third parties. Rights in exported files and local protection mechanisms follow the separate privacy and security decisions.

## Acceptance

All test cases are NOT RUN. Acceptance separates profile loss, app write interruption, offline and online network observation, and exclusion of spoken statements from backups.

### F05-AC-01 · LOC-01

- Precondition: A board with a traceable state is stored locally; a second installation and an offline-capable export path are available.
- Action: The app is restarted in airplane mode, the board is opened and edited. An explicit backup is then created and imported on the second installation.
- Expectation: No account, advertising or cloud synchronization is required; the edited board remains locally available, and the backup restores its state on the second installation.
- Method/Target Profile: Functional acceptance test in airplane mode with an app and device restart and a separate second installation.
- Evidence: Installation and network logs, board snapshots before and after the restart, backup file and restoration log.

### F05-AC-02 · LOC-01

- Precondition: Separate test scenarios for deleted browser profile data and a controlled interruption of an app write operation are available.
- Action: In the first scenario, profile data is removed and restoration is performed from a test backup that was previously saved explicitly outside the browser profile. In the second scenario, the write operation is interrupted at a controlled point and the last valid state is opened.
- Expectation: Without an external backup, restoration of a deleted browser profile is not promised. With an existing backup, the state can be restored. In the event of a write interruption, the last confirmed board can be retrieved unchanged.
- Method/Target Profile: Reproducible error and restoration test without an invented failure frequency.
- Evidence: Separate test logs, state logs before and after the interruption, and error and restoration notices.

### F05-AC-03 · LOC-01

- Precondition: The voice and export paths are prepared for network observation; a device with a reachable network is additionally available for the offline test.
- Action: First, an attempt is made to execute the workflows with a reachable network and capture all network attempts. The same workflow is then executed without a network.
- Expectation: No outbound network attempt occurs in the offline test; with a reachable network, there are no outbound connections from these app paths; observations that cannot be assigned are clarified before approval. A synthetic utterance assembled only in the sentence bar does not appear in the backup.
- Method/Target Profile: Network traffic analysis with a reachable network and repetition without a network; the capture method must be defined in advance.
- Evidence: Network logs from both runs, path mapping, backup inventory and test report on the exclusion of spoken statements.

## Open Decisions

- Define device profiles, data volumes and measurement procedures before establishing a timing threshold.
- Define the backup scope, conflict behavior and adapters for reliable writes following the platform spike.
- Check the error messages in #15, for example the literal “Speichern nicht möglich. Die letzte gespeicherte Tafel bleibt verfügbar.”
