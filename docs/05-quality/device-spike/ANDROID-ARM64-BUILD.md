# M0B · Android ARM64: Paketprüfung

**Stand:** 3. Dezember 2026. Quellstand der Testhülle: [4b1f89b](https://github.com/mazer666/PhairCom/commit/4b1f89bbe307879c894bbd2db13457b9469d1874). Kein Produkt- oder Release-Build.

| Prüfpunkt | Ergebnis |
| --- | --- |
| Host und Werkzeugkette | Linux x86_64; Rust 1.100.1, Tauri CLI 2.13.0, NDK r27d, JDK 17.0.21.1, Gradle 9.9.2, Android SDK und Build-Tools 36.0.0. |
| ARM64-Debugpaket | PASS. Tauri Android Build erzeugte eine APK; ZIP-Integrität bestanden; enthaltene native Bibliothek ist AArch64-ELF. |
| Paketmetadaten | PASS. Test-ID `org.phaircom.m0spike`; Version 0.1.0; Launcher-Eintrag `MainActivity`; ABI `arm64-v8a`; targetSdk 36. Android-Manifest lehnt Klartextverkehr ab. |
| Signatur und Prüfsumme | PASS. `apksigner verify`: APK Signature Scheme v2, ein Testsignierer. Größe 135276403 Bytes; SHA-256 `5a186a05b57b2463c1488e33578897dfef6f0241f38d072bb3299765efa0801e`. Kein öffentlich verteiltes APK oder Store-Upload. |
| Installation und Launcher | **NOT RUN.** ADB listete kein angeschlossenes Gerät. Ein Manifest-Eintrag ist kein Nachweis eines erfolgreichen Gerätestarts. |
| TalkBack, Offline-Start und Persistenz | **NOT RUN.** Nur die Browser-Testvariante wurde bereits separat offline ausgeführt. |
| Stimme und physischer Druck | **NOT RUN.** Die APK enthält die rein visuelle Tafel. Android-TTS und nativer Druckadapter fehlen in diesem Build. |

Der native Compile-Schritt gelang vor der APK-Erstellung. Der Gradle-Download im Build-Kontext und ein nicht beschreibbares Android-Benutzerverzeichnis waren getrennte Blocker; nach Bereitstellung des offiziellen, per SHA-256 kontrollierten Gradle-Archivs, korrekter Nutzung des bestehenden Build-Netzzugangs und schreibbarem `ANDROID_USER_HOME` war der Build erfolgreich. Keine Zertifikatsprüfung ausgesetzt und keine Produktionssignatur angelegt. Die Debug-Signatur und Paketgröße sind keine Vorgabe für spätere Builds.

Weiter: Android-Adapter für strikt lokale deutsche Stimme samt stummem visuellen Fallback, danach tatsächlicher Launcher-/Offline-/TalkBack-Nachweis gemäß [Geräte-Checkliste](../../../experiments/m0-device-spike/android/ANDROID-CHECKLIST.md). #7 bleibt offen; die Architektur ist noch nicht endgültig gewählt.
