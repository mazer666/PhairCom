# Project status

**Current gate: M0B feasibility.** The product foundation and pilot have not been approved. The [live acceptance checklist](https://github.com/mazer666/PhairCom/issues/3#live-acceptance-checklist) is the authoritative list of accepted work and open gates. The [roadmap](ROADMAP.md) defines the sequence; requirement and test IDs remain canonical in their respective registers.

| Area | Verified so far | Still open |
| --- | --- | --- |
| Browser routines | Isolated editor, explicit local save, reload, one-tap saved list, accessible keyboard and emulated touch paths, ordered A4 PDF and editable DOCX | Real phone browser, physical printing and integrated product acceptance |
| Browser communication board | Chromium, WPE WebKit and [hosted Firefox](https://github.com/mazer666/PhairCom/actions/runs/47497583732): stable tiles, five themes, enlarged text, keyboard and a prepared restart with the origin stopped; touch emulation only in Chromium and WPE | Real iOS/Safari, screen-reader announcements and device-specific access; this prototype has visual output only |
| Languages | Browser experiment: six originals in Austrian German, English, French, Italian and Spanish; independent interface and template settings; saved text unaffected | Independent fluent/use-context review, language packs and product acceptance |
| Cloudflare | Public synthetic-data demo, clearly marked as a prototype | Publication is separate from commits. Do not assume the public instance is the repository head |
| Android | First physical-device checks of start, PDF, local speech and a TalkBack spot check | Full access traversal, offline voice timing and printing |
| Desktop | Native launch in virtual macOS, Linux and Windows profiles; the hosted macOS probe verified a theme-only restart; [virtual Ubuntu](https://github.com/mazer666/PhairCom/issues/7#issuecomment-7436860342) exposed 16 named buttons and confirmed native Enter through to the document text | The Linux AT-SPI status was still empty in bounded snapshots; event delivery, audible announcements, physical devices and iOS/iPadOS checks remain open |
| Vocabulary | Candidate motifs and a local label-free color/grayscale review tool; two help drafts rejected because they read as giving or offering help; [isolated artwork-choice fixture](https://github.com/mazer666/PhairCom/issues/9#issuecomment-7436868674) passed offline choice, undo and missing-art handling in two browsers | Independent recognition, paper and product integration; unapproved drafts stay out of app vocabulary |

Next are the unresolved communication, access and device gates; end-to-end product localization is still open. See [#7](https://github.com/mazer666/PhairCom/issues/7), [#9](https://github.com/mazer666/PhairCom/issues/9), [#12](https://github.com/mazer666/PhairCom/issues/12) and [#18](https://github.com/mazer666/PhairCom/issues/18) for exact evidence and limitations.
