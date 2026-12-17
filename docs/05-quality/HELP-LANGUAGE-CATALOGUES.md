# Language catalogues of the help

**Status:** implemented in the browser profile (M1), wave of 17 December 2026. **IDs:** DOC-01, LAN-01, ACC-01. **Issue:** #29 (partly). **Decision:** D-053.

## What the wave does

The help was German only: a person who read the interface in French, Italian or Spanish found a German help next to it, and every step of the help named a German control.

- The help speaks the language of the interface. Every step names a control of the interface - "Rückgängig", "Kopie anlegen", "Sicherung importieren" - and a person can only find a control that is on the screen. The chrome of the help and its topics therefore speak one language (D-053). This replaces the sentence of D-020 that kept the help topics in the content language.
- The content language leaves the help as it is. The help is not saved content, and a change of the content language never rewrites anything (LAN-01).
- The German text stays the base of the help and lives in `app/src/ui/help.ts`. Every other language has its own file under `app/src/ui/help-texts/`: `en.ts`, `fr.ts`, `it.ts`, `es.ts`. A catalogue follows the base topic by topic and step by step, so it can be read line by line and reviewed by a fluent speaker.
- The three roles of the help - I communicate myself, I support someone, family and guests - are named by the interface catalogue, so they follow the interface language as well.
- The open help fits on a screen of 320 CSS pixels with 200 percent root text: the list of the keys stands in one column, the buttons of the roles may shrink, and a long word in a topic breaks instead of running over the edge of the screen (ACC-01).

## The rule of the fallback

The resolver (`app/src/ui/help-texts/index.ts`) follows one rule:

1. A topic with a text in the chosen language keeps that language.
2. A topic without a text falls back to the German base, so a topic is never empty.
3. A catalogue whose number of steps does not fit the base falls back as a whole, so a topic never mixes a translated title with German steps.

## What is proved

- Every topic of the base has a title and the same number of steps in every catalogue, and every step is not empty (unit test).
- The base stays the base: the German text is the text of the German help, and a language without a text or with a wrong number of steps falls back as a whole (unit test).
- The help shows the topics of the language of the interface, a step names the control of that language, and the content language leaves the help as it is (browser check).
- The three roles are named in the language of the interface (browser check).
- The open help stays inside the screen of 320 CSS pixels with 200 percent root text in every language (browser check).

## What is NOT RUN

No fluent speaker has read the French, Italian and Spanish texts, so the five-language acceptance of #29 stays open. Nobody has followed the steps of the help with a person, so unclear steps are still unknown (DOC-01). The device path of D-009 stays NOT RUN: the help has not been read with a screen reader and the help of a real phone was not checked (ACC-01, COM-04, AUD-01).
