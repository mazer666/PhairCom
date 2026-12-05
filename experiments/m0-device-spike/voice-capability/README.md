# Browser voice capability probe (isolated)

The experimental browser board remains visual-only. This optional diagnostic opens an empty page in a fresh headless browser profile and returns one class, never voice names, speech text, or account details. It waits up to 1.2 seconds for inventory, does not speak or install anything, and has no access to the board or routine data. Chromium uses browser-level offline emulation; both engines block and check page HTTP requests. This does not measure OS-level network traffic.

Run `node --test probe-test.cjs` for the deterministic fixtures. Run `node probe.cjs` with Playwright available on Node's module path for Chromium, or set `PHAIRCOM_BROWSER_ENGINE=webkit` for WPE WebKit. Set `CHROMIUM_EXECUTABLE` or `WEBKIT_EXECUTABLE` when needed.

| Linux x64 profile | Observed |
| --- | --- |
| Headless Chromium 158.0.8127.0 | API present; inventory still empty at the cutoff (inconclusive) |
| WPE WebKit 26.5 | API returned an inventory; no German match was listed within the observation window |

The [Web Speech API draft](https://webaudio.github.io/web-speech-api/#dom-speechsynthesisvoice-localservice) distinguishes advertised local and remote voice services. A reported local German candidate is **not** evidence of audible offline output. Empty/unknown, wrong-language, or remote-only results must not enable speech, and neither a timeout nor these two isolated results generalizes to real devices. A separate physical-device check with a local voice, an agreed offline procedure, and measured audible onset is still required. No cloud fallback is proposed.
