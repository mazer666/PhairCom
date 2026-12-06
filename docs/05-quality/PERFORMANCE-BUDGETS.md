# PhairCom · Performance Budgets of the Browser Profile (PERF-01)

**Status:** published for the browser profile on 6 December 2026. The budgets belong to the profile that runs in the browser; the measurement on the named reference devices of D-009 is **NOT RUN** and is not replaced by the values below.

## 1. The budgets

The budgets live in `app/src/core/performance-budgets.ts` as plain rules, so they can be checked without a browser and without a device. Every budget has a name, a limit, a unit and the reason for its limit.

| Budget | Limit | What it measures |
| --- | --- | --- |
| `bundle-size` | 200 KiB | The size of the whole built bundle, including the service worker. |
| `time-to-first-visible-field` | 1000 ms | From the start of the navigation to the first visible field of the board. |
| `time-to-first-possible-input` | 1500 ms | From the start of the navigation to the first accepted input with its visible feedback. |
| `visible-feedback-latency` | 300 ms | From the click on a field to the visible feedback in the sentence bar. |
| `local-storage-footprint` | 64 KiB | The local data of the pilot state in the local storage of the browser. |

The limits are not guesses: they follow the measurement of the reference system with a headroom of about a third for the timings and of about ten percent for the size, so a normal variation of the machine does not become a failure.

## 2. The measurement

```
cd app
npm run build
node scripts/measure-performance.mjs
```

The script serves the built bundle from the loopback interface, drives it with the Chromium of the machine and writes the report to `app/build/performance-report.json`. It ends with the exit code 1 when a budget is not kept, so it can run as a gate.

The reference run of 6 December 2026 (Chromium 159 on Linux, viewport 320 x 680, the build of wave 17):

| Budget | Measured | Limit | State |
| --- | --- | --- | --- |
| `bundle-size` | 183.5 KiB | 200 KiB | kept |
| `time-to-first-visible-field` | 221 ms | 1000 ms | kept |
| `time-to-first-possible-input` | 311 ms | 1500 ms | kept |
| `visible-feedback-latency` | 90 ms | 300 ms | kept |
| `local-storage-footprint` | 23.2 KiB | 64 KiB | kept |

The values of a machine without the load of a classroom are not a promise for a device. The budgets are the line the build may not cross; the measurement on the devices is the line the product has to keep.

## 3. What stays open

The measurement on the two reference devices of D-009 is **NOT RUN**: no device is confirmed, and the operating system version, the browser and the local voice are still missing. The facts are collected in two steps per device: [DEVICE-PROFILE-COLLECTION.md](DEVICE-PROFILE-COLLECTION.md). Until a device run exists, the budgets above describe the browser profile on the reference system only.
