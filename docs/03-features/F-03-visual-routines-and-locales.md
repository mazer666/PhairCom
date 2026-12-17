# F-03 · Visual routines, printable templates, and languages

**Status:** M1 extension draft. Not implemented or accepted. **IDs:** LAN-01.  
**Related specifications:** [Editor and print](F-03-materials-and-print.md) (EDU-01–03, ACC-01, GEN-01), [symbols](F-04-symbol-system.md) (SYM-01/02), [local data](F-05-local-data.md) (LOC-01), and [exchange](F-06-interoperability.md) (INT-01/02). #12 owns the editor and print implementation; #18 tracks localization and offline packs. Register new normative IDs and priorities for localization and installable content before M1 implementation rather than repurposing existing IDs.

## What people can do

- Open a routine from the library as a personal copy, or start with a blank one. Edit the title, text, symbols, and order; add, hide, delete, or move steps and undo changes. Both touch and keyboard work without drag and drop.
- Save and reuse copies locally. Built-in examples stay unchanged. Library updates never silently overwrite a copy or change its text, symbols, or order.
- Print the routine on A4, save it as a fixed-layout PDF, or export an editable DOCX. Paper routines need no device, internet access, or QR code. Communication and access to help never depend on marking a step complete.
- Choose interface language, routine language, and available speech voice separately. Changing language does not move tiles, reorder steps, or overwrite personal text.

## Editable starter routines

These are examples, not mandatory instructions. Each step uses one short action, optionally with a symbol. Choose, remove, or add steps to match the person's own routine. Use age-neutral language and illustrations. No diagnosis questions, progress monitoring, or scoring. Use original artwork or verified openly licensed assets. Each step remains understandable without its symbol.

| Routine | Austrian German (de-AT), the primary app locale | English (en), the second proposed locale |
| --- | --- | --- |
| Using the toilet | 1. Zur Toilette gehen. 2. Kleidung richten. 3. Die Toilette benutzen. 4. Sich sauber machen. 5. Kleidung wieder richten. 6. Spülen. 7. Hände waschen. | 1. Go to the toilet. 2. Adjust your clothes. 3. Use the toilet. 4. Clean yourself. 5. Adjust your clothes again. 6. Flush. 7. Wash your hands. |
| Washing hands | 1. Hände nass machen. 2. Seife nehmen. 3. Hände einseifen. 4. Abspülen. 5. Abtrocknen. | 1. Wet your hands. 2. Get some soap. 3. Rub soap over your hands. 4. Rinse. 5. Dry your hands. |
| Brushing teeth | 1. Bürste und Zahnpasta nehmen. 2. Zahnpasta auftragen. 3. Zähne putzen. 4. Ausspucken. 5. Bürste wegräumen. | 1. Get your toothbrush and toothpaste. 2. Put toothpaste on your brush. 3. Brush your teeth. 4. Spit out. 5. Put your brush away. |
| Leaving home | 1. Sachen einpacken. 2. Schuhe anziehen. 3. Jacke anziehen, falls nötig. 4. Schlüssel mitnehmen, falls nötig. 5. Losgehen. | 1. Pack your things. 2. Put on your shoes. 3. Put on your jacket if needed. 4. Take your keys if needed. 5. Leave. |
| Getting a snack ready | 1. Hände waschen. 2. Essen und Getränk auswählen. 3. Einen Teller oder eine Dose holen. 4. Die Jause vorbereiten. 5. Den Platz aufräumen. | 1. Wash your hands. 2. Choose a snack and a drink. 3. Get a plate or container. 4. Get your snack ready. 5. Tidy up. |
| Coming home | 1. Hereinkommen. 2. Schlüssel ablegen. 3. Schuhe und Jacke wegräumen. 4. Tasche abstellen. | 1. Come inside. 2. Put your keys down. 3. Put away your shoes and jacket. 4. Put your bag down. |

For the toilet routine, a person could add “Close the door” or “Ask for help” and remove steps that do not fit. The print title is editable. By default, the printout contains no names, photos, or progress state.

The French, Italian, and Spanish starter text is drafted in [localized routine examples](F-03-routine-examples-fr-it-es.md). The template library of the application already follows the chosen content language: the German blueprints are the base, every other language is a catalogue of texts in its own file under `app/src/routines/locale-texts/`, and a missing translation falls back to the base and is named in the print preview. The texts of French, Italian and Spanish are a draft until a fluent speaker has read them ([CONTENT-LANGUAGE-CATALOGUES.md](../05-quality/CONTENT-LANGUAGE-CATALOGUES.md), D-048). Content examples in their target language are intentionally not translated to English in GitHub documentation.

The help follows the interface language and not the content language: every step of the help names a control of the interface, and a person can only find a control that is on the screen. The seven topics of the help are written in the five languages of the product in their own files under `app/src/ui/help-texts/`, the German text stays the base and the fallback, and the French, Italian and Spanish texts are a draft until a fluent speaker has read them (D-053, [HELP-LANGUAGE-CATALOGUES.md](../05-quality/HELP-LANGUAGE-CATALOGUES.md)).

## Design for paper, not as a screenshot

- A4 portrait by default, with numbered steps from top to bottom. Keep each symbol beside its text. Use generous margins and a readable monochrome option regardless of the app theme. Optional checkboxes are for paper only.
- Preview the final order, content language, page breaks, and paper size. Save PDF locally or open the system print dialog. Offer color and grayscale. A bilingual layout can come later if readability testing supports it.
- Continue long routines onto additional pages with a title and page number. Do not split, clip, or repeat a step. If one step cannot fit at a readable size, identify it and offer changes instead of silently shrinking it.
- Render from a specific revision of the edited copy. Exclude progress, history, and unrelated private data. Cancelling leaves the document and communication board unchanged.

## Editable DOCX alongside PDF

Export the selected revision offline to an editable Word document. Preserve title, step text, order, numbering, and content language. Use native paragraphs and numbered lists. Embed approved symbols, when present, as local assets with accessible descriptions. Do not include active content, external references, communication history, or unrelated data. DOCX may reflow in different editors; PDF remains the fixed-layout print reference.

## Languages and extensions

The interface of the browser profile is now offered in the five languages of the product, with one catalogue of the 218 keys per language (`app/src/ui/texts-catalog-fr.ts`, `-it.ts`, `-es.ts`). The three new catalogues are a draft until a fluent speaker has read them (D-049). The names of the symbols and the search terms are covered as well: every concept of the pilot pack carries a name in all five languages, so the search finds a symbol with a word of the language of the person and the result shows the name in the language of the interface (`app/src/symbols/locale-texts/`, D-051). Every symbol carries a spoken text in the same five languages, so the result of the search speaks the language of the person and a cell without a word of its own speaks the language of the content (D-052). The pilot content - the three prepared boards and the starter routines - has a catalogue per language as well (`app/src/core/seed-texts/`); the person creates it again in the content language with a command in the preparation workspace, so a change of the content language never rewrites the content of the installation (LAN-01, D-050). **Planned app locales:** Austrian German (de-AT) is first. Use English (en) as the second end-to-end implementation to verify localization, then add French (fr), Italian (it), and Spanish (es). The five-language target covers the interface, the six built-in routines, relevant symbol labels and search terms, preview, and print. A locale is not ready until its UI and content have been reviewed by a fluent speaker and its print path verified. Do not promise that every device has a matching offline voice. Never automatically translate private content. Allow additional locales, translations, routines, and symbol packs. Plan for right-to-left text and layout from the start, but claim support only after separate screen and print tests.

- Use stable template, step, and symbol IDs. Store language-specific labels, print text, optional speech text, and search variants separately. Interface and content languages are independent. PDF follows the selected content language. Regional variants such as de-AT and de-DE can carry different terms.
- If a translation is missing, use an available base locale matching the selected language, otherwise show the explicitly identified source language. Flag affected steps in preview before printing. Do not silently mix languages in print or select a different-language or network voice. The visual routine remains usable.
- Store interface strings in reviewable resource catalogs. Content and symbol packs are declarative data, not executable plugins. Suggested minimum manifest: schema and package versions, stable package ID, type, locales, content references, provenance, license, and compatibility. No required connection, account, remote scripts, or remote assets.
- Support local package installation. Preview contents and provenance; validate versions and IDs. Reject invalid, oversized, incompatible, conflicting, or unresolved packs without partial writes or silent overrides. Removing a pack must not break saved copies that lawfully retain the data they need. Personal copies follow F05/F06; do not claim OBF/OBZ routine support.

## Draft acceptance cases: all NOT RUN

| Key | Pass condition |
| --- | --- |
| ROUTE-DRAFT-01 | Copy the toilet routine, add a step, move two steps, change a symbol and title, undo one change, and reopen offline. The original does not change; the copy retains the saved edits. Test touch and keyboard separately. |
| ROUTE-DRAFT-02 | Preview and generate both color and grayscale A4 for the toilet routine and a deliberately long routine. Check the PDF and at least one paper printout. Order, numbers, text, and symbols agree; no step is clipped or split. |
| ROUTE-DRAFT-03 | Switch interface and content independently between de-AT and en. The shipped routines are complete in both languages; personal edits and step order do not change. A deliberately missing translation is flagged in the preview. |
| ROUTE-DRAFT-04 | Install a third test locale and additional symbol pack offline. Reject a conflicting or corrupted pack without altering saved copies; existing printouts remain usable. Verify the interface translation workflow separately. For five-language delivery, rerun the completeness, search, preview and print checks for fr, it and es. |
| ROUTE-DRAFT-05 | Leave an open routine for communication and return to the same point. Use a keyboard and screen reader on the selected desktop profile and touch on the mobile profile. |
| ROUTE-DRAFT-06 | In a short voluntary usability session, use an unfamiliar paper routine with no app. Check whether the order is clear and identify unclear wording or symbols. Evaluate the design, not the person. |
| ROUTE-DRAFT-07 | Export an edited copy as DOCX offline. In Microsoft Word and LibreOffice verify that title, language, numbering, step text, order, and any embedded symbols match the selected revision and PDF content. Edit the title and reorder steps as native document content; verify no external references or active content. |

Before release, review the examples with people across ages and communication needs. Use synthetic data only in public issues, screenshots, and tests.
