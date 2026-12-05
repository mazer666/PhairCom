# M0B · PhairCom Android Experiment

An isolated Tauri shell for the same synthetic 4×4 board as the parent browser experiment. It contains no product core. A fixed monochrome test PDF is bundled for A4. The optional test voice is disabled by default and processes only the 16 synthetic slots. App resources are bundled; the launch path includes no development server, browser service worker, account, or cloud service.

## Reproducing the ARM64 Debug Build

Prerequisites: [Tauri Android prerequisites](https://v2.tauri.app/start/prerequisites/), Linux x86_64, JDK 17, Node/npm, Python 3, Rust 1.100.1 with the `aarch64-linux-android` target, an installed Android SDK with platform 36 and Build-Tools 36.0.0, and NDK 27.3.13750724. Set `JAVA_HOME`, `ANDROID_HOME`, and `NDK_HOME` to these installations. The respective licenses apply to the toolchain; this project must not replace or automatically accept any license files. Cargo dependencies are pinned in `src-tauri/Cargo.lock`. This is a test shell, not approval to distribute.

From this directory, in a fresh working copy:

```bash
bash prepare.sh
npm exec --yes --package=@tauri-apps/cli@2.13.0 -- tauri android init --ci --skip-targets-install
python3 configure-generated.py
npm exec --yes --package=@tauri-apps/cli@2.13.0 -- tauri android build --debug --apk --target aarch64
```

The configuration step copies the local adapter files, changes the generated example build to the actually provided SDK platform 36, disables cleartext HTTP even in the debug build, verifies Gradle 9.9.2 using SHA-256, and generates the A4 test PDF from the 16 fixed labels of the browser board. It does not change any Android system settings. SDK, package download, or Gradle errors represent failed builds, not device results.

First verify an existing APK using `apksigner verify` and `aapt dump badging`: the expected test identifier is `org.phaircom.m0spike`, and it must contain the ARM64 library and launcher activity. The debug signature is exclusively for this experiment. Do not upload it to a store or request that device protection be disabled.

## Isolating and Testing the Voice

The adapter sends only slot IDs through the local Tauri interface. Android explicitly selects an already installed German voice identified as local (preferably de-AT, otherwise de-DE, and then another German variant). There is no automatic downloading and no Web Speech or server fallback voice. Identification of the Android service does not yet prove that the voice works without a network. If initialization, selection, or output fails, the utterance remains visible. Acceptance or completion by the operating system is not evidence of audible playback. The small queue is ephemeral, and the voice selection is not logged.

After `bash prepare.sh`:

```bash
mkdir -p /tmp/phaircom-m0-policy
javac -d /tmp/phaircom-m0-policy native/SpeechPolicy.java tests/SpeechPolicyCheck.java
java -cp /tmp/phaircom-m0-policy org.phaircom.m0spike.SpeechPolicyCheck dist/index.html
node tests/speech-interface.cjs
```

The second test requires Playwright and Chromium in the test system (`CHROMIUM_EXECUTABLE` is optional). It simulates the native interface and does not test either Android's TTS engine or TalkBack. In a restricted build environment, additionally assign a writable `ANDROID_USER_HOME` for the Android tools.

## Isolating and Testing the Print Path

„A4 drucken“ explicitly requests the Android system dialog. There, the person chooses PDF, a print service, or cancellation. The adapter transfers only the bundled test page: no screenshot, utterance, history list, or theme. The experiment supports only A4 portrait and rejects print margins that are too wide. A selected system print service may have its own data transfer; PhairCom does not address a printer or service directly.

After `bash prepare.sh` (with Playwright/Chromium as above), for PDF testing with Poppler and PyMuPDF in the test system:

```bash
node tests/print-interface.cjs
python3 native/make-print-fixture.py ../index.html /tmp/phaircom-m0-a4.pdf
python3 tests/check-print-pdf.py /tmp/phaircom-m0-a4.pdf
```

Run the same PDF test on the PDF extracted from the APK entry `assets/phaircom-m0-board-a4.pdf`. Golden fixture without embedded icon graphics; this is not a general-purpose export generator. Neither the mock nor the package proves the behavior of the system dialog, Android's PDF preview, or paper output.

## Manual Testing

The [Android checklist](ANDROID-CHECKLIST.md) separates APK verification, physical-device testing, TalkBack, local voice, persistence, and physical A4 printing. An ARM64 ELF binary, a generated APK, or a desktop browser run does not replace a successful launcher and device test.
