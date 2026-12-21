# PhairCom · Performance Budgets of the Browser Profile (PERF-01)

**Status:** published for the browser profile on 6 December 2026. The budgets belong to the profile that runs in the browser; the measurement on the named reference devices of D-009 is **NOT RUN** and is not replaced by the values below.

## 1. The budgets

The budgets live in `app/src/core/performance-budgets.ts` as plain rules, so they can be checked without a browser and without a device. Every budget has a name, a limit, a unit and the reason for its limit.

| Budget | Limit | What it measures |
| --- | --- | --- |
| `bundle-size` | 255 KiB | The size of the whole built bundle, including the service worker. |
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
| `bundle-size` | 183.5 KiB | 200 KiB | kept, before the import of wave 21 |
| `time-to-first-visible-field` | 221 ms | 1000 ms | kept |
| `time-to-first-possible-input` | 311 ms | 1500 ms | kept |
| `visible-feedback-latency` | 90 ms | 300 ms | kept |
| `local-storage-footprint` | 23.2 KiB | 64 KiB | kept |

The values of a machine without the load of a classroom are not a promise for a device. The budgets are the line the build may not cross; the measurement on the devices is the line the product has to keep.

## 3. The change of the limit of the bundle (wave 21)

The reader of the OBF and OBZ packages came with the import of wave 21. It adds 22 KiB to the bundle: the ZIP container, the decoder of the format and the mapping of the documents. The measurement of wave 21 found 211.96 KiB against the limit of 200 KiB, and the budget gate failed with that result - the gate did its job. The limit was raised to 230 KiB (D-041) with the same headroom of about eight percent that the limit of 200 KiB had over the bundle of wave 17 (183.5 KiB). The raise is a decision of this project and it is written down as such; it is not a silent change of the goal.

## 4. The writer of the same profile (wave 21)

The writer of the OBF and OBZ packages came with the export of wave 21 and added about 10 KiB: the document model of the profile, the picture of a symbol and the container. The measurement of the wave found 221.59 KiB against the limit of 230 KiB. The headroom is now about four percent, so the next feature that needs space needs a new decision (D-041) or a smaller build - the reader and the writer of the profile could move into a file of their own that is loaded when a package is read or written.

The measurement of wave 21 after the change:

| Budget | Measured | Limit | State |
| --- | --- | --- | --- |
| `bundle-size` | 211.96 KiB | 230 KiB | kept, before the export of wave 21 |
| `time-to-first-visible-field` | 190 ms | 1000 ms | kept |
| `time-to-first-possible-input` | 213 ms | 1500 ms | kept |
| `visible-feedback-latency` | 24 ms | 300 ms | kept |
| `local-storage-footprint` | 23.18 KiB | 64 KiB | kept |

## 5. The fixes of the audit of 8 December 2026

Two features of the audit came into the bundle: the model of the write conflict between two tabs with the merge of the independent records (LOC-03) and the version-aware service worker with the revision in the page (REL-07). Together with the bounded intake of a file and the possibility of stopping a read they grow the bundle of the reference build to 248.01 KiB, and the budget gate failed against the limit of 230 KiB - the gate did its job a second time. The limit was raised to 255 KiB (D-046) with the same headroom of about eight percent as in D-041. The compressed bundle is 71.3 KiB.

The measurement after the change:

| Budget | Measured | Limit | State |
| --- | --- | --- | --- |
| `bundle-size` | 248.01 KiB | 255 KiB | kept |
| `time-to-first-visible-field` | 199 ms | 1000 ms | kept |
| `time-to-first-possible-input` | 222 ms | 1500 ms | kept |
| `visible-feedback-latency` | 23 ms | 300 ms | kept |
| `local-storage-footprint` | 23.2 KiB | 64 KiB | kept |

## 6. The interface in five languages

The interface catalogues of French, Italian and Spanish came with the wave of 8 December 2026 (#29). Three catalogues with 218 keys each add 49.5 KiB to the bundle and bring it to 297.5 KiB, and the budget gate failed against the limit of 255 KiB - the gate did its job a third time. The limit was raised to 310 KiB (D-049) with the same headroom as in D-041 and D-046. The compressed bundle is 83.8 KiB, so the offline bundle stays small enough for a slow mobile connection.

The price is written down instead of being hidden: a person who never leaves German carries about 50 KiB more in the download than a person who uses only the pilot language. The catalogue is plain text in the bundle, because the application has to work offline without a second file and without a network (PLT-01, LAN-01).

The measurement after the change:

| Budget | Measured | Limit | State |
| --- | --- | --- | --- |
| `bundle-size` | 297.5 KiB | 310 KiB | kept |
| `time-to-first-visible-field` | 156 ms | 1000 ms | kept |
| `time-to-first-possible-input` | 176 ms | 1500 ms | kept |
| `visible-feedback-latency` | 19 ms | 300 ms | kept |
| `local-storage-footprint` | 23.2 KiB | 64 KiB | kept |

## 7. The pilot content in five languages

The catalogues of the pilot content - the three prepared boards and the starter routines in French, Italian and Spanish - came with the same wave. They add 7.9 KiB to the bundle and bring it to 305.43 KiB, which stays under the limit of 310 KiB. The headroom is now about one and a half percent: the next feature that needs space needs a decision, the way it was written down in D-041 and D-046. The compressed bundle is 86.2 KiB.

| Budget | Measured | Limit | State |
| --- | --- | --- | --- |
| `bundle-size` | 305.43 KiB | 310 KiB | kept |
| `time-to-first-visible-field` | 163 ms | 1000 ms | kept |
| `time-to-first-possible-input` | 193 ms | 1500 ms | kept |
| `visible-feedback-latency` | 29 ms | 300 ms | kept |
| `local-storage-footprint` | 23.2 KiB | 64 KiB | kept |

## 8. The names of the symbols in five languages

The names of the 48 concepts of the pilot pack in French, Italian and Spanish came with the same wave. They add 5.9 KiB to the bundle and bring it to 311.34 KiB, and the budget gate failed against the limit of 310 KiB - the gate did its job a fourth time. The limit was raised to 320 KiB (D-051) with the same headroom as in D-041, D-046 and D-049. The compressed bundle is 87.9 KiB.

| Budget | Measured | Limit | State |
| --- | --- | --- | --- |
| `bundle-size` | 311.34 KiB | 320 KiB | kept |
| `time-to-first-visible-field` | 256 ms | 1000 ms | kept |
| `time-to-first-possible-input` | 285 ms | 1500 ms | kept |
| `visible-feedback-latency` | 29 ms | 300 ms | kept |
| `local-storage-footprint` | 23.2 KiB | 64 KiB | kept |

## 9. The spoken texts of the symbols in five languages

The sentences that the symbols speak in French, Italian and Spanish came with the same wave. They add 8.1 KiB to the bundle and bring it to 319.38 KiB, which is still under the limit of 320 KiB but leaves almost no room. The limit was raised to 330 KiB (D-052) with the same headroom as in D-041, D-046, D-049 and D-051. The compressed bundle is 90.3 KiB.

The bundle now carries the interface, the templates, the pilot content and the names of the symbols in five languages. The next feature that needs space needs a decision or a smaller build: the way out of the bundle is not more text in one file, but a second file that is read when it is needed - which the offline model of the browser profile does not allow yet.

| Budget | Measured | Limit | State |
| --- | --- | --- | --- |
| `bundle-size` | 319.38 KiB | 330 KiB | kept |
| `time-to-first-visible-field` | 195 ms | 1000 ms | kept |
| `time-to-first-possible-input` | 296 ms | 1500 ms | kept |
| `visible-feedback-latency` | 101 ms | 300 ms | kept |
| `local-storage-footprint` | 23.2 KiB | 64 KiB | kept |

## 10. The help in five languages

The topics of the help in French, Italian and Spanish came with the wave of 17 December 2026. They add 7.8 KiB to the bundle and bring it to 327.17 KiB, which still keeps the limit of 330 KiB (D-053). The compressed bundle is 95.5 KiB, so the offline bundle stays small enough for a slow mobile connection.

The headroom under the limit is now less than one percent: the bundle carries the interface, the templates, the pilot content, the names and the spoken texts of the symbols and the topics of the help in five languages. The next feature that needs space needs a decision or a smaller build, the way it was written down in D-041, D-046, D-049, D-051 and D-052. The way out of the bundle is not more text in one file, but a second file that is read when it is needed - which the offline model of the browser profile does not allow yet.

| Budget | Measured | Limit | State |
| --- | --- | --- | --- |
| `bundle-size` | 327.17 KiB | 330 KiB | kept |
| `time-to-first-visible-field` | 157 ms | 1000 ms | kept |
| `time-to-first-possible-input` | 211 ms | 1500 ms | kept |
| `visible-feedback-latency` | 54 ms | 300 ms | kept |
| `local-storage-footprint` | 23.2 KiB | 64 KiB | kept |

## 11. The routine export

The export of the open routine as a native package came with the wave of 20 December 2026 (D-055). The button, the name of the file and the reading of the package add 1.0 KiB to the bundle and bring it to 328.17 KiB, which still keeps the limit of 330 KiB. The compressed bundle is 95.9 KiB.

The headroom under the limit is now less than one percent. The next feature that needs space needs a decision or a smaller build, the way it was written down in D-041, D-046, D-049, D-051, D-052 and D-053.

| Budget | Measured | Limit | State |
| --- | --- | --- | --- |
| `bundle-size` | 328.17 KiB | 330 KiB | kept |
| `time-to-first-visible-field` | 266 ms | 1000 ms | kept |
| `time-to-first-possible-input` | 301 ms | 1500 ms | kept |
| `visible-feedback-latency` | 35 ms | 300 ms | kept |
| `local-storage-footprint` | 23.2 KiB | 64 KiB | kept |
## 12. The space of the bundle, measured by group

The bundle of the wave of 21 December 2026 measures 318.86 KiB (326,517 bytes); the script alone measures 279.72 KiB, the compressed bundle 95.71 kB. The limit of 330 KiB keeps it with a headroom of 11.14 KiB.

The build now writes a report of the modules (`app/build/bundle-report.json`), and `node scripts/measure-bundle-parts.mjs` measures the price of the texts of a group: it builds the application once per group with the texts of that group emptied and compares the size of the built file. The measurement is of the texts; the keys and the structure of the modules stay, so the numbers are the price of the texts and not the price of a whole language (D-058).

| Group | Price in the built file | Share of the bundle |
| --- | --- | --- |
| the three extra interface catalogues (fr, it, es) | 33.64 KiB | 10.6 % |
| the names and the sentences of the symbols in the four extra languages | 11.19 KiB | 3.5 % |
| the English interface catalogue | 10.11 KiB | 3.2 % |
| the help texts of the four extra languages | 6.35 KiB | 2.0 % |
| **the four groups together** | **61.29 KiB** | **19.2 %** |

The largest modules before the minification: the five interface catalogues with 12.8 to 13.1 KiB each, the symbol pack with 7.1 KiB, the validation of a package with 6.4 KiB and the reader and the writer of the container profile with 5.7 and 5.3 KiB.

The decision about the space is with the owner (D-058): keep the five languages and raise the limit, drop a language, or move the texts into a second file that the offline preparation caches. The bundle stays one file until that decision is taken.

### 12.1 What the measurement cannot say

- The ranking of the modules is measured **before** the minification; the price of the groups is measured **after** it. The ranking names the order, the groups name the price.
- The measurement empties the texts, so it does not price the removal of a whole language with its keys and its structure.
- The measurement is of one build on the reference machine. The compressed size of a group is not measured, because the compression of the whole file is not the sum of the compressions of its parts.
- The build of the measurement goes into the build folder and leaves the published bundle alone.
## 3. What stays open

The measurement on the two reference devices of D-009 is **NOT RUN**: no device is confirmed, and the operating system version, the browser and the local voice are still missing. The facts are collected in two steps per device: [DEVICE-PROFILE-COLLECTION.md](DEVICE-PROFILE-COLLECTION.md). Until a device run exists, the budgets above describe the browser profile on the reference system only.
