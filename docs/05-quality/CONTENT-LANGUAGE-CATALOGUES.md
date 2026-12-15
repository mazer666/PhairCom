# Content language catalogues of the templates

**Status:** implemented in the browser profile (M1), wave of 8 December 2026. **IDs:** EDU-02, LAN-01, COM-05. **Issue:** #29 (partly). **Decision:** D-048.

## What the wave does

The content language was a setting that had no effect on the template library: every template carried its starter content in Austrian German only, whatever the person had chosen. The library now follows the chosen content language.

- The German blueprints stay the base of the library. Their structure (the ids, the order of the steps, the appended step) is the structure of every language.
- Every other language is a catalogue of texts in its own file under `app/src/routines/locale-texts/`: `en.ts`, `fr.ts`, `it.ts`, `es.ts`. A catalogue follows the base step by step, so it can be read and reviewed line by line.
- A routine of a template carries the locale of its text. The routine title and the step texts are the words of that language.
- The four core utterances (no, stop, help, pause) carry the word of the content language. The meaning still follows the symbol, never the word (D-047).
- Every language has its own routine id (the German base keeps the id it has today, every other language adds its locale). A routine of one language therefore never replaces the routine of another language, and both can live in the list of the person.
- The saved content is never rewritten: a routine that exists keeps its words, whatever the content language is changed to afterwards.

## The rule of the fallback

F-03 asks for a named fallback instead of a silent mixture of languages. The resolver (`app/src/routines/locale-resolver.ts`) follows it:

1. A blueprint with a translation in the chosen language keeps that language.
2. A blueprint without a translation falls back to the German base. The routine then carries the locale `de-AT`, so the print preview names the language the content really is in (the warning of `app/src/ui/print-language.ts`).
3. A translation with another number of steps is treated as missing, so the order of a routine never changes silently.

The meaning of a step stays with the base: the map of the intentions (`app/src/routines/communication-intents.ts`) names the meaning of a German word, and the resolver carries that meaning to the word of the other language. A meaning is the same in every language; only the word for it changes (COM-05).

## What is proved

- `app/tests/routines/locale-texts.test.ts` (eleven cases): every language has a text for every blueprint of every template; every translation keeps the structure of the base; a routine carries the language of its content; the core utterances carry the word of the language; the meaning of a step stays the same; a missing translation and a translation with another number of steps fall back; the content language never changes a routine that already exists; the template switch keeps the open routine and adds the routine of the new language; no translation carries a digit.
- `app/e2e/checks-content-language.mjs` (two browser checks): a template carries the words of the chosen content language, and a saved routine keeps its words when the content language changes while the routine of the new language is added next to it.
- The existing unit tests of the library (`app/tests/routines/library.test.ts`) stay green: the German base keeps its behaviour, its ids and its revisions.

## What is NOT RUN

- No fluent speaker has read the French, Italian or Spanish texts. They are a draft, exactly like the French, Italian and Spanish starter text of [F-03](../03-features/F-03-routine-examples-fr-it-es.md).
- The interface catalogues for French, Italian and Spanish do not exist. The interface language still offers de-AT and en only.
- The three prepared boards of the pilot carry German content only; they are not part of the catalogue yet.
- The print path of a routine in another language was not compared with a paper printout; the device path of D-009 stays NOT RUN (EDU-03, EDU-05).