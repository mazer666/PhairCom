# PhairCom · Speech Boundary (Issue #22)

**Status:** implementation and technical verification of the local-only speech promise of the browser profile, 8 December 2026. The finding comes from the independent [audit](../07-project/AUDIT-2026-12-08.md) (P0, finding #22): the adapter did not enforce the promise at the final synthesis boundary on every path.

**Base commit:** `23a4474`. The change is uncommitted in the working copy of the agent that wrote it.

**Rule:** *The browser profile promises local-only speech.* An utterance reaches the speech engine only when a voice was resolved explicitly, that voice works on the device (`localService === true`) and it speaks the language of the utterance. There is no default voice and no remote voice on any path.

## The boundary

The rule is enforced in the adapter, at the last step before the synthesis, and the decision itself is a pure module so it can be checked without a browser:

| Module | Task |
| --- | --- |
| [speech-boundary.ts](../../app/src/speech/speech-boundary.ts) | Decides which voice may speak: known, local and of the language of the utterance. Plain data, no DOM. |
| [speech.ts](../../app/src/adapters/speech.ts) | Resolves the voice with the boundary and names it on the utterance. Without a resolved voice nothing is said. |
| [ports.ts](../../app/src/core/ports.ts) | Carries the request and the result of one utterance. |
| [voice.ts](../../app/src/wiring/voice.ts) | Reports a refusal in the line of the application and leaves the sentence bar alone. |
| [refusal-notice.ts](../../app/src/speech/refusal-notice.ts) | Maps every reason to a text of the catalogue. |

The reasons of a refusal are named, so the interface can tell the person why the board stayed quiet:

| Reason | Meaning |
| --- | --- |
| `no-local-voice` | The device offers no voice that may be used offline (empty list, list not loaded yet, or only untested voices). |
| `voice-not-found` | The voice the person chose is not on the device any more (removed or stale uri). |
| `voice-not-local` | The voice would need the network; it is never used. |
| `language-mismatch` | The voice speaks another language than the utterance, or the language of the utterance has no pilot voice. |
| `no-text` | There was nothing to say; no notice is shown. |

## The result and the port

`SpeechPort.speak()` changed, because the adapter has to say what it did:

```ts
speak(request: SpeechRequest): SpeechResult;
// SpeechRequest: { text, lang, voiceUri?, rate? }
// SpeechResult: { spoken: boolean, refusal: SpeechRefusal | null, voiceUri: string | null }
```

The port stays coherent: the domain still only knows the interface, the adapter is still the only place that talks to the speech engine, and the caller no longer has to guess whether the text was spoken.

## The notice

A refusal is shown in the line of the application (`#status-line`, `role="status"`, `aria-live="polite"`) with the entry `#speech-notice`. The texts are in the catalogue in German (de-AT) and in English, so the notice follows the language of the interface:

| Key | German (de-AT) | English |
| --- | --- | --- |
| `speech.refusal.noVoice` | Offline-Sprache ist auf diesem Gerät nicht verfügbar. Der Text bleibt in der Kommunikationstafel. | Offline speech is not available on this device. The text stays in the communication board. |
| `speech.refusal.voiceNotFound` | Die gewählte Stimme ist auf diesem Gerät nicht mehr vorhanden. Der Text bleibt in der Kommunikationstafel. | The chosen voice is no longer on this device. The text stays in the communication board. |
| `speech.refusal.voiceNotLocal` | Die gewählte Stimme arbeitet nur mit Netz und wird nicht verwendet. Der Text bleibt in der Kommunikationstafel. | The chosen voice only works with a network and is not used. The text stays in the communication board. |
| `speech.refusal.languageMismatch` | Für die Sprache des Textes gibt es auf diesem Gerät keine lokale Stimme. Der Text bleibt in der Kommunikationstafel. | There is no local voice on this device for the language of the text. The text stays in the communication board. |

The sentence bar is not touched by a refusal: the text of the tile stays in the sentence bar, and only the notice says that nothing was spoken.

## Checks that were run

All checks were run in the sandbox (Linux, no device, no network) on the working copy.

| Check | Command | Result |
| --- | --- | --- |
| Types | `cd app && npm run typecheck` | exit 0, no findings |
| Unit tests | `cd app && npm run test:unit` | 463 tests, 463 passed, 0 failed (450 at the base commit, 13 new) |
| Build | `cd app && npm run build` | vite build succeeded, `dist-app/index.html` 226.90 kB |
| Browser checks | `cd app && npm run test:browser` | 82 checks, 82 passed, 0 failed (79 at the base commit, 3 new) |
| Repository tests | `python3 -m unittest discover -s tests` | 64 tests, OK |
| Requirement views | `python3 scripts/generate_requirement_views.py --check` | `Requirement views: OK`, exit 0 |

The unit tests ([speech-boundary.test.ts](../../app/tests/speech/speech-boundary.test.ts)) use a fake `SpeechSynthesis` and a fake `SpeechSynthesisUtterance`; no real voice is ever used. They cover: a local voice of the language of the utterance speaks the text, a voice of the network is refused, a missing voice is refused, a stale voice uri is refused, a voice of another language is refused, the chosen local voice is the one that speaks, a refused utterance leaves the sentence of the board unchanged, and every reason has a text in German and in English.

The browser checks ([checks-speech.mjs](../../app/e2e/checks-speech.mjs)) install a synthetic speech engine in the page before the application starts and prove in the browser that a local voice is named on the utterance, that a voice of the network is refused while the sentence bar keeps the text and the notice is announced, and that the settings offer only the local voices.

## What stays open (NOT RUN)

The sandbox has no device, so the following evidence of [D-009](../00-governance/DECISION-LOG.md) and of the [device test plan](DEVICE-TEST-PLAN.md) was **not** collected and is **not** marked as passed:

- **NOT RUN** · airplane-mode evidence on the two pilot devices: MacBook Air (Apple Silicon "M5") and Samsung Galaxy S23.
- **NOT RUN** · real start latency of the output on a device.
- **NOT RUN** · a real change of the voice on a device (the change of the voice in the settings and the new voice speaking the next utterance).

The device route is therefore **not** verified; the checks above use synthetic voices only and say nothing about the voices of a real device.
