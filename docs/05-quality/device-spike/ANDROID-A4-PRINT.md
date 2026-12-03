# M0B · Android-A4-Druckweg

Stand 3. Dezember 2026 · #7 · EDU-03, LOC-01, F07-AC-05. Isolierter Versuch mit der synthetischen 4×4-Tafel; kein Plattform-, Produkt- oder Release-PASS.

## Schnittstelle und Datenschutzgrenze

- Eine ausdrückliche Aktivierung von „A4 drucken“ fordert den [Android-Systemdruckdialog](https://developer.android.com/training/printing/custom-docs) an. Laden, Fokus, Kachelauswahl und Designwechsel lösen die Aktion nicht aus. Die lokale Brücke nimmt keine Tafel, ausgewählte Äußerung, Einstellungen oder URL entgegen.
- Die Android-Druckanfrage kommt mit einer fest gebündelten, 1.625 Byte großen Test-PDF statt mit einem WebView-Screenshot. A4 Hochformat und monochrom voreingestellt. Andere Formate und unpassende Druckerränder lehnt der Adapter ab. Kein eigener Druckerzugriff, kein automatisch gewählter Dienst. Druck oder lokale PDF-Ausgabe werden erst im Systemdialog bestätigt. Ein vom Benutzer gewählter Druckdienst liegt außerhalb der App und kann selbst Daten übertragen.
- Die PDF enthält genau 16 statische Beschriftungen in der Reihenfolge der Tafel. Kein Verlauf, keine Klartextäußerung aus der laufenden Sitzung, kein Theme oder Steuerungselement. Ausgabe auf A4 scheitert kontrolliert, wenn sie nicht angeboten wird. Der aktuelle Kommunikationszustand bleibt bedienbar.
- Das Format ist bewusst nur ein Test für Androids Systemweg. Schrift und Seitenlayout sind kein Produktentwurf für den späteren Druck.

## Getrennte Prüfergebnisse

| Prüfpunkt | Ergebnis |
| --- | --- |
| UI mit simuliertem Android-Aufruf | PASS im Desktop-Chromium 158 bei 390 CSS-px: kein Aufruf beim Laden, bei Fokus oder programmatischem Klick. Touch und Tastatur fordern den Dialog an. Mindestziel 44 px, keine Doppelanforderung während ausstehendem Aufruf, kein IPC-Nutzdatenfeld. Ausfallmeldung, Tafel weiterhin nutzbar; kein externer Browserrequest beobachtet. |
| PDF im Host | PASS mit Poppler und PyMuPDF, visuell gerendert: eine A4-Hochformatseite, monochrom, 16 feste Zellen, alle Labels innerhalb der jeweiligen Zelle und ausreichend vom Seitenrand; kein abgeschnittener Text, keine Links oder Anhänge. Bytegleiche Neuerzeugung; ungültige Fixture wird vor Ausgabe abgelehnt. |
| Regression | PASS: Web-Spike (inkl. separatem Browser-A4/PDF und vorbereitetem Offline-Start); Android-Sprachoberfläche mit simuliertem nativen Adapter, Java-Sprachregeln mit allen 16 Slots, vier Dokumentationstests. |
| Android-ARM64-Debug-APK | PASS: gebaut mit Tauri 2.13.0/Rust 1.100.1, JDK 17, Android SDK 36/NDK r27d und Gradle 9.9.2. APK v2-Signatur, ZIP, Launcher, AArch64-ELF, Druck- und Sprachklassen in DEX und deaktivierter Klartextverkehr verifiziert. PDF aus dem APK extrahiert, bytegleich zum geprüften Host-Artefakt. |
| Android-Systemdialog, lokale PDF-Speicherung, Abbruch, nicht unterstütztes Format/Ränder | NOT RUN; kein physisches Android-Gerät angeschlossen. |
| Papierausdruck A4 | NOT RUN; kein zugelassener Testdrucker über Android verbunden. |
| App-Start, TalkBack, Offline-Stimme mit tatsächlichem Audiobeginn, reale Persistenz | NOT RUN; separates Gerät und Messung erforderlich. |

Unveröffentlichte lokale Debug-APK: 135.909.072 Bytes, SHA-256 `0af4cd7eca75a423deb1db475ecbfa48399a01947673e2e40555d310c350fb68`. PDF-Eintrag SHA-256 `29e00e16b22f64b08ccacef5e5e81bafb78243de693f698f05f1d9700bf73d7a`. `adb devices -l` meldete keine verbundenen Geräte.

Rezept: [Android-Experiment](../../../experiments/m0-device-spike/android/README.md). Durchführung und Akzeptanz am echten Gerät: [Android-Checkliste](../../../experiments/m0-device-spike/android/ANDROID-CHECKLIST.md).
