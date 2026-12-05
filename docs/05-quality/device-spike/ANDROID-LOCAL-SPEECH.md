# M0B · Android system voice: software and package inspection

**As of:** 3 December 2026. Synthetic Android experiment only (#7), not a product feature.

- The voice option is off at startup. The board displays every deliberately activated utterance independently of speech output. Focus alone does not speak. The invocation transmits only the number of one of the 16 fixed fields. If the voice is switched off or unavailable, an error occurs, or a timeout occurs, the visible expression remains usable.
- The Android voice is explicitly selected: German, identified as local, with no indication of a missing installation. Unknown features, network voices, and voices marked as not installed are rejected. The app provides no Web Speech, cloud, download, or default-voice fallback. Statements and temporary speech requests are not stored. Android’s indication is not proof of genuine offline audio output.
- **PASS · Rule test (JDK 17):** de-AT/de-positiv, network requirement, missing installation, incorrect language, unknown language, and invalid slot tested negatively; all 16 spoken labels exactly match the visual order.
- **PASS · UI partial test (headless Chromium):** simulated native bridge, silent by default, no output on focus, keyboard activation, repetition, visible fallback when the voice is unavailable and on bridge errors, and no local storage of utterances.
- **PASS · APK package inspection:** ARM64 ELF, Android TTS service query, and compiled Kotlin plugin class included; cleartext traffic disabled in the manifest; ZIP integrity and APK Signature Scheme v2 inspected. Size 135764199 bytes, SHA-256 `92288128eb6fb21bbb95223eb1ebd67b227e6061b192d7390b7dce241372d277`. No public release.
- **NOT RUN · Device:** no physical Android device connected. Launcher startup, TalkBack, audible audio start, genuine offline operation, inspection of outgoing network activity, TTS latency, and physical printing remain outstanding. The UI simulation does not use an actual Android voice. The Android print adapter is absent from this APK.

Next robust evidence: [device procedure](../../../experiments/m0-device-spike/android/ANDROID-CHECKLIST.md), separate from the browser profile. Reference: [Android TTS Engine](https://developer.android.com/reference/android/speech/tts/TextToSpeech.Engine).
