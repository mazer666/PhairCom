# M0B · Android Acceptance Testing on a Physical Device

Synthetic board only, separate test-app identifier, and no updating of a productively installed app. Record the browser and Android results separately. Baseline: D-02, COM-02/04, ACC-01, LOC-01, EDU-03, F07-AC-01/03/04/05.

## Before the Run

- Record the APK commit and hash, Android model/architecture/build, WebView version, TalkBack version, keyboard type if relevant, TTS service/voice/language, print service, and printer. Do not record serial numbers, accounts, or real boards.
- Test offline startup and network observations separately: first launch after a clean installation without previously opening the app in airplane mode; Wi-Fi and mobile data off, with no development server. Later, when the network is available, distinguish app and voice activity from baseline traffic in an authorized, separate test network.
- Test external recovery only with an independently exported test package. A local theme value is not backup evidence.

| ID | Step and expected evidence | Status without a physical device |
| --- | --- | --- |
| AND-M0-01 | Restart from the launcher while offline. All 16 fields must be visible, with Nein/Stopp/Hilfe/Pause in the first row. An activation must show exactly the selected utterance; intentional repetition must be possible. Test first launch, force stop, and reopening separately. | NOT RUN |
| AND-M0-02 | Test TalkBack alone, followed by an external keyboard: fields must be announced with understandable names and roles; activation and focus must work; focus must be clearly visible. Cycle through all five designs once; passive navigation must not change the slot, focus, or output. | NOT RUN |
| AND-M0-03 | Explicitly enable the test option „Lokale Stimme verwenden“. With the Android TTS adapter, select a suitable installed voice that does not require a network. Record 20 synthetic activations with the network disabled, capturing the input and verifiable audio start for each sample; p95 by nearest rank (the 19th measurement of 20) ≤800 ms. An API callback is not an audible audio start; inaudible, omitted, or aborted samples remain failures. Use the same 20 texts and the same volume for comparison. Simulate a missing voice or a voice that requires a network: the visual output must remain usable, while audio must explicitly not be marked as passed; never fall back automatically to a network voice. | NOT RUN, TTS adapter in the source code, but no physical audio test yet |
| AND-M0-04 | Change the design, terminate the app, and restart it: the selection must persist, but the utterance must not. After implementation, test export/restore, an interrupted app update, and write errors using a separate test inventory. | NOT RUN |
| AND-M0-05 | Open the Android system dialog with „A4 drucken“ and initially cancel it. The board must remain usable and unchanged. Open it again, select A4 portrait, and save locally as a PDF; the result must be exactly one monochrome page with 16 labels in fixed cells, without the selection or theme. Non-A4 sizes and margins that are too large must be rejected with an explanation. Then deliberately select an approved print service and physically print on A4: record rasterization, legibility, cropping, and scaling. A PDF without paper constitutes only partial evidence. | NOT RUN, system dialog and paper output not tested on the device |

Sources: [Android TTS Engine](https://developer.android.com/reference/android/speech/tts/TextToSpeech.Engine), [TTS Callbacks](https://developer.android.com/reference/android/speech/tts/UtteranceProgressListener), [Android Print Adapter](https://developer.android.com/training/printing/custom-docs).
