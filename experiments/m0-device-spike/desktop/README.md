# PhairCom · M0B-Desktop-Experiment

Isolierte Tauri-Hülle für dieselbe synthetische 4×4-Tafel. Separater App-Identifier, eingebettete Oberfläche, kein Entwicklungsserver, kein Service Worker, keine Tauri-Kommandos, kein Nutzerkonto. Fünf Designs und visuelle Äußerung; kein Desktop-Adapter für Stimme, Export oder Druck. Keine Produkt- oder Plattformfreigabe.

## Auf Apple Silicon bauen

Voraussetzungen: Apple-Silicon-Mac, Xcode und installierte Kommandozeilenwerkzeuge, Python 3, Rust 1.100.1 für `aarch64-apple-darwin`. Im Repo:

```bash
rustup toolchain install 1.100.1 --profile minimal --target aarch64-apple-darwin
RUSTUP_TOOLCHAIN=1.100.1 bash experiments/m0-device-spike/desktop/package-macos.sh
```

Der Befehl erzeugt und prüft auf dem Mac ein lokales `.app`-Paket unter `desktop/src-tauri/target/macos-bundle/` relativ zum Experiment. Der Build übernimmt den gepinnten Tauri-Abhängigkeitsbaum des Android-Spikes mit eigenem Paketnamen und baut mit `--locked`. Die minimale Bündelung dient nur der Technikprüfung. Keine Entwickleridentität, keine Notarisierung; lokale Ad-hoc-Signatur, keine öffentliche Distribution.

## Getrennte Belege

- **PASS am Linux-Testhost, 3. Dezember 2026:** Desktop-Ressourcen in Chromium 158 geprüft. Fünf Designs, 16 feste Zellen, Tastaturausgabe, Theme nach Reload, keine gespeicherte Äußerung, keine externen Requests oder Service Worker. Reproduzierbar mit Playwright/Chromium: im Desktop-Unterordner `bash prepare.sh && node smoke.cjs`. Kein nativer App-Start.
- **PASS für Konfiguration:** `cargo metadata --locked --filter-platform aarch64-apple-darwin` auf Linux löst den gepinnten Abhängigkeitsbaum auf. Bundle-Metadaten und Workflow statisch geprüft; Build-Skript weist Linux explizit ab.
- **PASS für macOS-Build, 3. Dezember 2026:** [manueller GitHub-Lauf #1](https://github.com/mazer666/PhairCom/actions/runs/47166829358) für `a9acaa8` auf `macos-15`, macOS 15.8.2, Xcode 16.4. `cargo build --locked` erfolgreich (1 min 42 s), `.app`-Metadaten und ARM64-Mach-O geprüft, lokale Ad-hoc-Signatur validiert. GitHub meldet null publizierte Artefakte. Kein Start der App und kein VoiceOver auf diesem Runner.
- **Physisches Gerät: NOT RUN.** Erststart ohne Netz aus dem Finder, 16 feste Zellen, alle fünf Designs, Tastatur und VoiceOver. App beenden und neu öffnen: gewähltes Design bleibt, letzte Äußerung nicht. macOS-/WebKit-Version, Gerätekategorie und Ergebnisse ohne Kennungen erfassen.
- Lokale Stimme, Dateioperationen, Druck und Update-Recovery bleiben getrennte Aufgaben. Der Desktop-Spike erfüllt diese Kriterien nicht.

The manual [macOS runner test #2](https://github.com/mazer666/PhairCom/actions/runs/47377084252) passed on 4 December 2026: it built and started the ARM64 bundle and observed the embedded WebView load without publishing artifacts. See the [physical Mac device check](../../../docs/05-quality/device-spike/MACOS-DEVICE-CHECK.md) for the separate Finder, VoiceOver and Safari print cases.

## Linux-Starttest (getrennter Beleg)

Auf Ubuntu 24.04 mit den [Tauri-Systempaketen](https://v2.tauri.app/start/prerequisites/), Rust 1.100.1, Python 3, Xvfb, xauth, xdotool und dbus-run-session:

```bash
RUSTUP_TOOLCHAIN=1.100.1 bash experiments/m0-device-spike/desktop/launch-linux.sh
```

Der ausschließlich manuelle Linux-Workflow baut auf dem Ubuntu-Standardrunner. Er startet das kompilierte Programm auf einem frisch erzeugten virtuellen X11-Display, ohne Webserver und ohne Abschalten von Sandbox-Funktionen. PASS setzt einen lebenden Prozess, ein sichtbares Fenster und das WebKit-Ladeereignis für die eingebettete App-Seite voraus. Das Ladeereignis beweist keine visuelle Prüfung der Zeichnung, Offline-Isolation, Orca oder Persistenz. Keine öffentlichen Binärartefakte.

**PASS für den virtuellen Linux-Start, 3. Dezember 2026:** [manueller GitHub-Lauf #1](https://github.com/mazer666/PhairCom/actions/runs/47170476497) auf Ubuntu 24.04.5 LTS, x86_64, WebKitGTK 2.52.6. `cargo build --locked` erfolgreich (58 s). Nativer Prozess blieb aktiv, X11-Fenster war sichtbar, WebKit meldete das abgeschlossene Laden der eingebetteten `tauri://localhost`-Seite. Kein Webserver gestartet, keine Sandbox-Funktion abgeschaltet, keine Artefakte veröffentlicht. Echter Linux-Desktop, Tastatur-/Orca-Test, Offline-Messung, Persistenz, Stimme und Druck bleiben NOT RUN.

### Desktop asset restart regression on Linux

With Playwright and Chromium available, run `bash prepare.sh && node restart-smoke.cjs` from this directory. The test opens the exact staged desktop files offline without a server. Three fresh Chromium processes show that the same profile keeps its selected theme without keeping the last visual utterance, and a separate profile starts with the default theme. The test also checks the board order, actual storage keys and absence of external page requests. This is Chromium evidence on Linux, not a native WebKitGTK restart or Orca test.

### Native WebKitGTK restart test

The manual Linux workflow now also runs three independent processes on fresh
virtual X11 displays after the existing start check, using a single debug
build. The first process selects the contrast theme through the board's
normal change handler and triggers a synthetic utterance. The second process
uses the same isolated XDG profile and checks that only the theme remains.
The third uses a new profile and checks the default theme and empty storage.
The probe is opt-in and compiled only on Linux debug builds. It uses no
Tauri commands, development server or external endpoints. Synthetic DOM
activation is not proof of keyboard access, Orca, or physical-device behavior.

**PASS on the virtual Linux runner, 4 December 2026:** [manual run #2](https://github.com/mazer666/PhairCom/actions/runs/47394645614) at `b48bcf6`, WebKitGTK 2.52.6. The native startup and all three restart phases passed; no artifacts were published. The repeated profile preserved only the selected theme, and the fresh profile started with the default. Physical hardware, Orca and native keyboard interaction remain untested.

### Windows x64 start check

The manual `m0b-windows-launch.yml` workflow stages the embedded board, builds
the locked debug executable and checks the native window and embedded
WebView2 load on the standard Windows Server 2022 x64 runner. The runner
does not publish binaries. The Windows icon is a 32 px ICO rendition of
the existing synthetic test icon, not final branding. An installer,
physical Windows hardware, Narrator, offline isolation, persistence,
voice, print and updates are outside this check.

**PASS on the virtual Windows x64 runner, 4 December 2026:** [manual run #1](https://github.com/mazer666/PhairCom/actions/runs/47398757358) at `0a227b5`, Windows Server 2022 (build 20348). The locked build passed, the native window was visible, and the embedded WebView2 navigation completed. No artifacts were published. The result is not a physical-device, Narrator, installer, offline, printing or persistence check.
