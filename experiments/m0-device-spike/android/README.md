# M0B · PhairCom Android-Experiment

Isolierte Tauri-Hülle für dieselbe synthetische 4×4-Tafel wie im übergeordneten Browser-Experiment. Enthält keinen Produktkern. Für A4 wird ein festes monochromes Test-PDF gebündelt. Die optionale Teststimme ist standardmäßig aus und verarbeitet nur die 16 synthetischen Slots. Die App-Ressourcen werden gebündelt; kein Entwicklungsserver, Browser-Service-Worker, Konto oder Cloud-Dienst ist Teil des Startpfads.

## ARM64-Debugbuild reproduzieren

Voraussetzungen: [Tauri Android prerequisites](https://v2.tauri.app/start/prerequisites/), Linux x86_64, JDK 17, Node/npm, Python 3, Rust 1.100.1 mit Target `aarch64-linux-android`, installiertes Android-SDK mit Plattform 36 und Build-Tools 36.0.0, NDK 27.3.13750724. `JAVA_HOME`, `ANDROID_HOME` und `NDK_HOME` auf diese Installationen setzen. Für die Werkzeugkette gelten die jeweiligen Lizenzen; keine Lizenzdateien durch dieses Projekt austauschen oder automatisch akzeptieren. Cargo-Abhängigkeiten sind in `src-tauri/Cargo.lock` festgehalten. Testhülle, keine Lizenzfreigabe zur Distribution.

Aus diesem Ordner in einer frischen Arbeitskopie:

```bash
bash prepare.sh
npm exec --yes --package=@tauri-apps/cli@2.13.0 -- tauri android init --ci --skip-targets-install
python3 configure-generated.py
npm exec --yes --package=@tauri-apps/cli@2.13.0 -- tauri android build --debug --apk --target aarch64
```

Der Konfigurationsschritt übernimmt die lokalen Adapterdateien, setzt den generierten Beispiel-Build auf die tatsächlich bereitgestellte SDK-Plattform 36, schaltet HTTP-Klartext auch im Debug-Build ab prüft Gradle 9.9.2 per SHA-256 und erzeugt das A4-Test-PDF aus den 16 festen Labels der Browser-Tafel. Er verändert keine Android-Systemeinstellungen. Fehler bei SDK, Paketdownload oder Gradle sind fehlgeschlagene Builds, keine Geräteergebnisse.

Eine vorhandene APK zuerst über `apksigner verify` und `aapt dump badging` prüfen: erwarteter Test-Identifier `org.phaircom.m0spike`, ARM64-Bibliothek und Launcher-Aktivität. Debugsignatur ist ausschließlich für diesen Versuch. Kein Store-Upload und keine Aufforderung, Geräteschutz abzuschalten.

## Stimme abgrenzen und isoliert prüfen

Der Adapter sendet nur Slot-IDs über die lokale Tauri-Schnittstelle. Android wählt explizit eine als lokal ausgewiesene deutsche, bereits installierte Stimme (bevorzugt de-AT, sonst de-DE, dann andere deutsche Variante). Kein automatisches Nachladen, keine Web-Speech- oder Server-Ausweichstimme. Die Angabe des Android-Dienstes beweist noch nicht, dass die Stimme ohne Netz tatsächlich funktioniert. Wenn Initialisierung, Auswahl oder Ausgabe scheitern, bleibt die Äußerung sichtbar. Annahme oder Abschluss durch das Betriebssystem ist kein Nachweis hörbarer Wiedergabe. Die kleine Warteschlange ist flüchtig, die Stimmauswahl wird nicht protokolliert.

Nach `bash prepare.sh`:

```bash
mkdir -p /tmp/phaircom-m0-policy
javac -d /tmp/phaircom-m0-policy native/SpeechPolicy.java tests/SpeechPolicyCheck.java
java -cp /tmp/phaircom-m0-policy org.phaircom.m0spike.SpeechPolicyCheck dist/index.html
node tests/speech-interface.cjs
```

Der zweite Test braucht Playwright und Chromium im Testsystem (optional `CHROMIUM_EXECUTABLE`). Er simuliert die native Schnittstelle und testet weder Androids TTS-Engine noch TalkBack. In einer eingeschränkten Build-Umgebung den Android-Tools zusätzlich ein beschreibbares `ANDROID_USER_HOME` zuweisen.

## Druckweg isoliert prüfen

„A4 drucken“ fordert ausdrücklich den Android-Systemdialog an. Dort entscheidet die Person über PDF, Druckdienst oder Abbruch. Der Adapter übergibt nur die gebündelte Testseite; kein Screenshot, keine Äußerung, keine Verlaufsliste, kein Theme. Das Experiment liefert nur A4 im Hochformat und lehnt zu breite Druckerränder ab. Ein ausgewählter Systemdruckdienst kann eine eigene Datenübertragung haben; PhairCom adressiert keinen Drucker oder Dienst direkt.

Nach `bash prepare.sh` (Playwright/Chromium wie oben), für die PDF-Prüfung mit Poppler und PyMuPDF im Testsystem:

```bash
node tests/print-interface.cjs
python3 native/make-print-fixture.py ../index.html /tmp/phaircom-m0-a4.pdf
python3 tests/check-print-pdf.py /tmp/phaircom-m0-a4.pdf
```

Derselbe PDF-Test ist auf dem aus dem APK-Eintrag `assets/phaircom-m0-board-a4.pdf` extrahierten PDF auszuführen. Golden Fixture ohne eingebettete Symbolgrafiken; kein allgemeiner Exportgenerator. Weder der Mock noch das Paket beweist den Systemdialog, Androids PDF-Vorschau oder Papier.

## Manuelle Prüfung

Die [Android-Checkliste](ANDROID-CHECKLIST.md) trennt APK-Verifikation, physisches Gerät, TalkBack, lokale Stimme, Persistenz und physischen A4-Druck. Ein ARM64-ELF, eine erzeugte APK oder ein Desktop-Browserlauf ersetzen keinen erfolgreichen Launcher- und Gerätetest.
