# M0B · Kandidat: Rust-Kern, Web-Oberfläche und Tauri

**Status:** Bevorzugte Prüfrichtung, keine endgültige Wahl. Zustimmung zur Erprobung am 3. Dezember 2026. Alternativen bleiben ausdrücklich zulässig, wenn sie die Abnahme besser erfüllen. Bezug: #7 und #16.

- **Rust ohne Betriebssystembindung im Kern:** Board-Regeln, stabile Slot-IDs, versionierte Datenmodelle, strikte Importprüfung und Backup-Validierung. Native Ausführung in App-Hosts; denselben Kern für Web als WebAssembly erproben. Kein eigener UI-Renderer und keine FFI im ersten Browser-Experiment.
- **Semantisches HTML/CSS/TypeScript als Kandidat für die gemeinsame UI:** native Bedienelemente, gezielte Fokusführung, lokal gewählte Designs und separat gestalteter A4-Druck. Der isolierte HTML/JS-Spike ist ein Prüfmittel und legt weder TS-Werkzeugkette noch Framework fest.
- **Tauri 2 zunächst als App-Hülle erproben:** lokale Web-Ressourcen plus kleine, separat prüfbare Adapter für Sprache, Dateidialoge, Backup und Druck. Browser hat einen eigenen Satz Adapter, keine privilegierte Verbindung zur App. Unbekannte oder nicht geprüfte Stimmen niemals als garantiert lokal deklarieren; keine Cloud-Ausweichstimme. App-Daten im nativen Datenbereich sind kein Browser-Cache.
- **Alternativen:** Native UI am betroffenen Ziel (SwiftUI/UIKit auf Apple, Compose/Views auf Android) bei materieller WebView-Lücke; Rust-Kern weiterverwenden, wenn er die Integration vereinfacht. Flutter als plattformübergreifenden Vergleichskandidaten prüfen, falls der gemeinsame Web-Ansatz wiederholt an Host-Grenzen scheitert. Keine Alternative allein wegen Code-Wiederverwendung bevorzugen.

## Entscheidungsregel

1. Separater Chrome-Browserlauf, eigenständig startende APK mit realem TalkBack und eigenständig startende macOS-App mit VoiceOver, jeweils genaues Gerät, OS, Runtime, deutsche Stimme und Druckroute. Anschließend iOS/iPadOS, Windows und Linux nachziehen. Nicht getestete Plattformen sind nicht unterstützt.
2. Gleiche synthetische Tafel und Messmethode: stabile Kernäußerungen in einer Aktivierung, Fokus und Bedienhilfen, fünf Theme-Wechsel ohne Layoutsprung, vorbereiteter Offline-Neustart, nachgewiesen lokale Stimme, keine ausgehenden Netzwerkzugriffe durch Sprechen, überprüfbare Wiederherstellung und tatsächlicher A4-Druck. Messgrenzen nach D-02. Visueller Fallback ist kein Audio-PASS.
3. Blockiert ein Host einen kritischen Pfad und lässt sich das nicht mit einem schmalen, wartbaren Adapter lösen, den nativen Gegenkandidaten am betroffenen Gerät mit denselben Kriterien testen. Bessere Messwerte gleichen keine blockierte Äußerung, Datenverlust oder unzuverlässige Bedienhilfe aus. Architektur erst nach dokumentiertem Vergleich auswählen.

Quellen: [Tauri-System-WebViews](https://v2.tauri.app/reference/webview-versions/), [Tauri Mobile Plugins](https://v2.tauri.app/develop/plugins/develop-mobile/), [Rust/Wasm-Bindings](https://rustwasm.github.io/docs/wasm-bindgen/introduction.html), [Flutter-Web-Bedienhilfen](https://docs.flutter.dev/ui/accessibility/web-accessibility).
