# M0B · Android offline speech timing

This helper checks timing data for **AND-M0-03 / COM-04**. It does not record audio, enable device settings, or prove that speech is offline. The first manual check on a real handset found audible speech in airplane mode, but there is no 20-sample measurement yet.

## Collect a valid run

1. Use only the synthetic M0B board. Note the build, Android version, local speech engine and locale, and the observation method. Do not collect names, device identifiers, or real conversations. Turn airplane mode on and Wi-Fi off, and choose a working preinstalled German voice; turn media volume up. No device or account changes are required beyond ordinary test settings.
2. Cold-start the app, enable **Lokale Stimme verwenden**, and activate prepared cells 20 times with no speech in progress. Record the physical activation and the first audible speech using a shared clock (for example, both events in the same local audiovisual recording with a known timebase). The TTS API callback, screen highlight, and silence are not substitutes for audible onset. Do not publicly share recordings; only the timing numbers are needed.
3. Enter timestamps in milliseconds with up to three decimals. The CSV header is `sample_id,activation_ms,audible_onset_ms`. Use IDs 1–20 exactly once. Leave onset empty for an inaudible, skipped, or aborted utterance; it counts as a failure, not a row to remove. A timestamp's precision does not establish measurement accuracy.
4. From the repository root, run:

   ```sh
   python3 experiments/m0-device-spike/android/tests/check_speech_timing.py samples.csv
   ```

With 20 audible samples the script computes nearest-rank p95 (19th sorted delay) and maximum. At most 800 ms for p95 is a numeric pass, not an accessibility or network test. An inaudible sample or a p95 above the limit exits 1; malformed measurements exit 2. Report test conditions, method and uncertainty, the 20-sample result, and any failures on #7. If the timebase or offline conditions cannot be verified, label the device result unverified even if the script accepts the numbers.

## Synthetic regression test

```sh
python3 experiments/m0-device-spike/android/tests/test_speech_timing.py
```
