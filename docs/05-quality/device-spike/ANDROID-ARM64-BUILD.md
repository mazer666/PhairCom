# M0B · Android ARM64: package inspection

**As of:** 3 December 2026. Source state of the test shell: [4b1f89b](https://github.com/mazer666/PhairCom/commit/4b1f89bbe307879c894bbd2db13457b9469d1874). Not a product or release build.

| Test item | Result |
| --- | --- |
| Host and toolchain | Linux x86_64; Rust 1.100.1, Tauri CLI 2.13.0, NDK r27d, JDK 17.0.21.1, Gradle 9.9.2, Android SDK, and Build Tools 36.0.0. |
| ARM64 debug package | PASS. Tauri Android Build produced an APK; ZIP integrity passed; the included native library is AArch64 ELF. |
| Package metadata | PASS. Test ID `org.phaircom.m0spike`; version 0.1.0; launcher entry `MainActivity`; ABI `arm64-v8a`; targetSdk 36. The Android manifest rejects cleartext traffic. |
| Signature and checksum | PASS. `apksigner verify`: APK Signature Scheme v2, with one test signer. Size 135276403 bytes; SHA-256 `5a186a05b57b2463c1488e33578897dfef6f0241f38d072bb3299765efa0801e`. No publicly distributed APK or store upload. |
| Installation and launcher | **NOT RUN.** ADB listed no connected device. A manifest entry is not evidence of a successful device launch. |
| TalkBack, offline launch, and persistence | **NOT RUN.** Only the browser test variant has so far been executed separately offline. |
| Voice and physical printing | **NOT RUN.** The APK contains only the visual board. Android TTS and the native print adapter are absent from this build. |

The native compilation step succeeded before APK generation. The Gradle download in the build context and an unwritable Android user directory were separate blockers; after the official Gradle archive, verified by SHA-256, had been provided, the existing build network access had been used correctly, and `ANDROID_USER_HOME` was writable, the build succeeded. No certificate validation was bypassed, and no production signature was created. The debug signature and package size are not specifications for later builds.

Next: an Android adapter for a strictly local German voice, together with a silent visual fallback, followed by actual launcher, offline, and TalkBack evidence in accordance with the [device checklist](../../../experiments/m0-device-spike/android/ANDROID-CHECKLIST.md). #7 remains open; the architecture has not yet been finally selected.
