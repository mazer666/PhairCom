# F-08 · Settings Page

**Status:** Draft v0.1, not approved. **Tests:** the automated checks of the browser profile are green; the product acceptance is NOT RUN. **Role:** Interaction and Platform. **Milestone:** M1. **IDs:** GEN-04, ACC-01, LOC-01, LOC-03, SYM-01, EDU-05, LAN-01, COM-03.

## Purpose and Exclusions

F08 describes the settings page of the browser profile: a page of its own with its own address, five sections, the settings that are written with the state and the one value that belongs to the running session only.

Excluded are a settings dialog, the synchronisation of settings between devices, accounts, per-user profiles and every setting of a native shell that does not exist yet. The restore of a backup is F-05 and stays a separate route.

The header keeps its short selections for the language, the design and the voice. They are a shortcut to the same values; the settings page is the complete place. This is a deliberate decision of the owner in wave 7 and not a defect.

## Behavior and Technical Boundaries

The application has three pages: the communication board, the preparation and the settings. The route stands in the address of the page, so every page has its own address, can be linked and the back button of the browser leads back over the routes (`app/src/ui/router.ts`, routes `communicate`, `prepare`, `settings`). The settings are opened with the gear in the header; an unknown address shows the communication board.

The page has five sections as tabs:

| Section | Controls |
| --- | --- |
| Display and language | interface language, content language, design, voice, protected editor |
| Symbols | style of the symbols, size of the symbols, format of the picture file, save the symbol picture |
| Print and export | font size of the print |
| Data and privacy | export a backup, reset the device, reset all settings |
| Operation | keyboard shortcuts, speaking speed, large buttons |

The tabs carry `role="tablist"`, the panels carry `role="tabpanel"` and are named by their tab. The arrow keys move from one section to the next, `Home` and `End` go to the first and the last one, and only the active tab is in the tab order (roving tabindex, ACC-01).

Every change is applied at once. The page is a plain view: it changes the state and tells the application, and it decides nothing else (`app/src/ui/settings-view.ts`).

## Data and Storage

The settings that a person wants to keep are part of the state (`Preferences` in `app/src/core/types.ts`) and are written with it, so they are in the local storage of the browser and in the backup:

- `symbolStyle` (`fill` or `outline`), `symbolSize` (`small`, `medium` or `large`), `printFontSize`, `largeTargets`, `speechRate` (from 0.5 to 1.5) and `keyboardShortcuts`.

The existing settings stay where they were and are reachable in the section "Display and language": interface language, content language, design, voice and the protected editor.

One value belongs to the running session only: the file format of a symbol picture (`svg` or `png`). It lives in the session of the interface (`app/src/ui/session-settings.ts`), is never written to the storage and is gone when the app is closed. The page says so under the control.

## Effect of the Settings

| Setting | Where it acts | Checked by |
| --- | --- | --- |
| Style of the symbols | the tiles of the board, the print preview, the saved symbol picture | browser check |
| Size of the symbols | the tiles of the board | unit test |
| Font size of the print | the print preview | CSS rule on the print size |
| Large buttons | the tiles of the board and the buttons | CSS rule on the large targets |
| Speaking speed | the spoken text | unit test of the value, no device run |
| Keyboard shortcuts | space speaks, escape clears the sentence bar | browser check |
| Language, content language, design, voice, protected editor | the interface | the checks of the language wave |

The style of the symbols reaches every place that draws a motif: the tiles of the board, the result list of the symbol search, the print preview and the picture in the Word file. The size of the symbols reaches the tiles of the board.

## Performance

The page adds no request to the network and no new data path. The drawings are made in the browser from the vector form, so the page holds no second copy of the artwork. No timing budget is defined for the page; the budgets of the profile per device are still open (PERF-01) and need the reference devices of D-009.

## Operation, Accessibility and Recovery

The sections are reached with the keyboard and with the pointer. The arrow keys move between the sections, the space bar speaks and the escape key clears the sentence bar, and the shortcuts can be switched off.

The automated browser check proves the keyboard path of the sections. It is not a substitute for the acceptance with people: no screen reader user has tested the page, and the magnification and the enlarged text are still untested (ACC-01).

A state that cannot be read keeps the standard values and names the reason, as the rest of the application does. The reset of the device and the reset of all settings are separate buttons, and the reset of all settings also puts the session values back.

## Acceptance

The product acceptance of every case below is NOT RUN. The automated checks of the browser profile are green and are recorded in the evidence file; they do not close the acceptance.

### F08-AC-01 · GEN-04

- Precondition: The application runs in a browser with a mouse and a keyboard.
- Action: Open the settings with the gear in the header, then use the back button of the browser.
- Expectation: The settings have their own address (`#/settings`), the board is not shown while they are open, and the back button of the browser leads back to the page it came from.
- Method/Target Profile: Manual acceptance with the reference devices of D-009; the automated browser check of the same behaviour is green in the browser profile.
- Evidence: Screenshot of the address, the notes of the run per device, the record in the evidence file.

### F08-AC-02 · ACC-01

- Precondition: A screen reader and a keyboard are available, and the display can be magnified.
- Action: Walk through the five sections with the arrow keys, change one value in every section and go back to the board.
- Expectation: Every section is named, the active section is announced, every control has a name, and the change is visible on the board or in the print.
- Method/Target Profile: Acceptance with people on the reference devices of D-009; the automated browser check of the arrow keys is not a replacement.
- Evidence: Recording of the screen reader output, the notes of the run, the record in the evidence file.

### F08-AC-03 · LOC-01 and LOC-03

- Precondition: A setting is changed on one device, and a backup of the data exists.
- Action: Reload the application, then restore the backup on a second installation.
- Expectation: The setting of the state stays after the reload and comes back with the restore; the value of the session does not travel with the data.
- Method/Target Profile: Acceptance on the reference devices of D-009, with a second installation of the profile.
- Evidence: The two installations side by side, the backup file, the record in the evidence file.

### F08-AC-04 · SYM-01

- Precondition: The artwork of the pilot is a draft and no person has checked the motifs.
- Action: Choose the second style of the symbols and open the board, the search, the print preview and the Word file.
- Expectation: The drawings keep their meaning in every place; the recognition of the motifs is still an open task and is not closed by this case.
- Method/Target Profile: Acceptance with people on the reference devices; the recognition test stays NOT RUN (F04-AC-01, F04-AC-02, SYM-02).
- Evidence: The printout, the Word file, the filled symbol review sheet.

### F08-AC-05 · EDU-05

- Precondition: A routine with steps and symbols is prepared.
- Action: Change the font size of the print in the settings and open the print preview.
- Expectation: The preview shows the steps in the chosen size, the order of the steps stays, and a step that does not fit is reported instead of being shrunk.
- Method/Target Profile: Acceptance with a physical printout on the reference devices of D-009; the estimate of the page height stays a model and not a measurement.
- Evidence: The printout, the preview, the record in the evidence file.

## Open Decisions and Open Points

- The settings page has not been checked on a reference device. The device path of D-009 stays open: COM-04, AUD-01, REL-03, EDU-03, ACC-01, PLT-02, LOC-01 and PERF-01 are NOT RUN.
- The recognition of the motifs is NOT RUN (F04-AC-01, F04-AC-02, SYM-02), and the grayscale and paper comparison of the artwork is NOT RUN.
- The tab navigation is proven by an automated browser check, not by a test with screen reader users.
- The result list of the symbol search and the picture in the Word file do not follow the style setting yet.
- The speaking speed has not been measured on a device.
