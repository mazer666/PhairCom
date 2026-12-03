# M0B · Candidate: Rust Core, Web Interface, and Tauri

**Status:** Preferred direction for evaluation, not a final choice. Approval for evaluation on 3 December 2026. Alternatives remain expressly permitted if they better satisfy acceptance criteria. References: #7 and #16.

- **Rust without operating-system binding in the core:** Board rules, stable slot IDs, versioned data models, strict import validation, and backup validation. Native execution in app hosts; evaluate the same core for the web as WebAssembly. No dedicated UI renderer and no FFI in the initial browser experiment.
- **Semantic HTML/CSS/TypeScript as a candidate for the shared UI:** Native controls, targeted focus management, locally selected designs, and separately styled A4 printing. The isolated HTML/JS spike is an evaluation tool and does not determine either the TypeScript toolchain or the framework.
- **Tauri 2 evaluated initially as an app shell:** Local web resources plus small, separately testable adapters for speech, file dialogs, backup, and printing. The browser has its own set of adapters and no privileged connection to the app. Never declare unknown or untested voices as guaranteed to be local; no cloud fallback voice. App data in the native data area is not a browser cache.
- **Alternatives:** Native UI on the relevant target (SwiftUI/UIKit on Apple platforms, Compose/Views on Android) if there is a material WebView limitation; continue using the Rust core if it simplifies integration. Evaluate Flutter as a cross-platform comparison candidate if the shared web approach repeatedly fails at host boundaries. Do not prefer any alternative solely because of code reuse.

## Decision Rule

1. Run Chrome separately and test a standalone Android APK with TalkBack and a standalone macOS app with VoiceOver. For each, record the exact device, OS, runtime, German voice, and print path. Subsequently add iOS/iPadOS, Windows, and Linux. Untested platforms are not supported.
2. Same synthetic board and measurement method: stable core utterances in one activation, focus and accessibility tools, five theme changes without layout shifts, prepared offline restart, proven local voice, no outbound network traffic from speech, verifiable restoration, and actual A4 printing. Use the D-02 measurement criteria. Visual fallback is not an audio PASS.
3. If a host blocks a critical path and this cannot be resolved with a narrow, maintainable adapter, test the native alternative on the affected device using the same criteria. Better measurements do not compensate for a blocked utterance, data loss, or unreliable assistive technology. Select the architecture only after a documented comparison.

Sources: [Tauri System WebViews](https://v2.tauri.app/reference/webview-versions/), [Tauri Mobile Plugins](https://v2.tauri.app/develop/plugins/develop-mobile/), [Rust/Wasm Bindings](https://rustwasm.github.io/docs/wasm-bindgen/introduction.html), [Flutter Web Accessibility](https://docs.flutter.dev/ui/accessibility/web-accessibility).
