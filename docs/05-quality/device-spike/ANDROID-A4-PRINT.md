# M0B · Android A4 print path

As of 3 December 2026 · #7 · EDU-03, LOC-01, F07-AC-05. Isolated experiment with the synthetic 4×4 board; not a platform, product, or release PASS.

## Interface and privacy boundary

- Explicitly activating “A4 drucken” requests the [Android system print dialog](https://developer.android.com/training/printing/custom-docs). Loading, gaining focus, selecting a tile, and changing the design do not trigger the action. The local bridge does not receive the board, the selected utterance, settings, or a URL.
- The Android print request uses a bundled, fixed 1,625-byte test PDF rather than a WebView screenshot. A4 portrait and monochrome are preset. The adapter rejects other formats and unsuitable printer margins. There is no direct printer access and no automatically selected print service. A print or local PDF output is confirmed only in the system dialog. A user-selected print service is outside the app and may itself transmit data.
- The PDF contains exactly 16 static labels in board order. It contains no conversation history, plaintext utterance from the active session, theme, or control. A4 output fails in a controlled manner when it is not offered. The current communication state remains usable.
- The format is deliberately only a test of Android’s system path. The typeface and page layout are not a product design for eventual printing.

## Separate test results

| Test item | Result |
| --- | --- |
| UI with simulated Android invocation | PASS in desktop Chromium 158 at 390 CSS px: no invocation on load, on focus, or on programmatic click. Touch and keyboard request the dialog. Minimum target size of 44 px, no duplicate request while an invocation is pending, and no IPC payload field. An error message is shown, and the board remains usable; no external browser request was observed. |
| PDF on the host | PASS with Poppler and PyMuPDF, visually rendered: one A4 portrait page, monochrome, with 16 fixed cells; all labels remain within their respective cells and sufficiently far from the page edge; no clipped text, links, or attachments. Byte-identical regeneration; an invalid fixture is rejected before output. |
| Regression | PASS: web spike, including a separate browser A4/PDF and prepared offline launch; Android language interface with a simulated native adapter; Java language rules with all 16 slots; and four documentation tests. |
| Android ARM64 debug APK | PASS: built with Tauri 2.13.0/Rust 1.100.1, JDK 17, Android SDK 36/NDK r27d, and Gradle 9.9.2. APK v2 signature, ZIP, launcher, AArch64 ELF, print and speech classes in DEX, and disabled cleartext traffic verified. The PDF extracted from the APK is byte-identical to the inspected host artifact. |
| Android system dialog, local PDF saving, cancellation, unsupported format/margins | NOT RUN; no physical Android device connected. |
| A4 paper printout | NOT RUN; no approved test printer connected via Android. |
| App launch, TalkBack, offline voice with actual audio start, and real persistence | NOT RUN; a separate device and measurement are required. |

Unpublished local debug APK: 135,909,072 bytes, SHA-256 `0af4cd7eca75a423deb1db475ecbfa48399a01947673e2e40555d310c350fb68`. PDF entry SHA-256 `29e00e16b22f64b08ccacef5e5e81bafb78243de693f698f05f1d9700bf73d7a`. `adb devices -l` reported no connected devices.

Procedure: [Android experiment](../../../experiments/m0-device-spike/android/README.md). Execution and acceptance on a real device: [Android checklist](../../../experiments/m0-device-spike/android/ANDROID-CHECKLIST.md).
