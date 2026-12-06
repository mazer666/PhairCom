# PhairCom · Guide for Teachers (Pilot)

**Status:** written for the pilot of the browser profile (6 December 2026). It describes what the pilot profile really does. It is not a promise of a release: the pilot profile has no account, no installation and no update promise, and the symbols are still a draft that no person has checked yet.

## 1. What the page is

The pilot profile is one page in the browser. It opens from a link, without an account and without an installation. Everything it stores stays on the device: there is no account, no telemetry, and no request that leaves the device.

Three parts are on the page:

- **The board** ("Kommunizieren"): the fields of the current board. Every field shows a symbol and a word. A field with a word but no symbol is a way to another board.
- **The sentence bar**: the row under the board. Every field you tap is collected there. "Sprechen" reads it out with the voice of the device, "Rückgängig" takes the last one back, "Leeren" empties the bar.
- **The way back**: "Eine Tafel zurück" and "Zurück zur Haupttafel" bring you back to the board you started from.

The header carries the title, the help and the gear for the settings. Both can be hidden: the switch in the row with "Kommunizieren" and "Vorbereiten" hides the header, the help opens and closes again, and the settings close with "Speichern und zurück".

## 2. Preparing a board ("Vorbereiten")

The workspace "Vorbereiten" holds the routines. The details of a routine fold away until you open them; the steps of the routine stay visible, because they are the work.

- **A template** from the library gives you a routine with its own content. Every template carries at least one utterance per intention, so a person can reject, ask, comment, wish and correct with every template.
- **The state of a routine** is visible in its name: a new routine is a draft ("Entwurf"), the one in use is marked ("Aktiv"), and a discarded copy stays in the list as a record but is not offered any more.
- **The fields of the board** can be given a new word, a new symbol, a new place, or hidden. Every change can be taken back with "Änderung zurücknehmen".
- **The symbols** are searched by word ("Jause" finds the concept). The size and the style of the drawing are settings and work everywhere: on the board, in the search, in the print preview and in the Word file.

## 3. The settings

The gear opens the settings with five sections:

| Section | What it changes |
| --- | --- |
| Darstellung und Sprache | The language of the interface, the language of the content, the design, the voice, the protection of the editor |
| Symbole | The style and the size of the drawings, the format of a symbol picture |
| Druck und Export | The font size of the print |
| Daten und Datenschutz | The backup, the reset, the update of the profile |
| Bedienung | The keyboard shortcuts, the speaking speed, the large targets |

Two rules are worth knowing:

- **The interface language never rewrites the content.** A board that is in German stays in German when the interface is in English.
- **The keyboard shortcuts are an aid, never the only way.** Every action stays reachable with Tab and Enter, also while the shortcuts are switched off.

## 4. Backup and restore

The data of the installation is yours. Two steps matter:

1. **Write a backup** in "Vorbereiten" → "Ausgabe, Druck und Daten" → "Sicherung exportieren". The notice before the export names what leaves the device and where it goes.
2. **Restore it** with "Sicherung importieren". The restore shows what the backup holds and what it would replace before anything is written, and the default keeps everything that already exists.

A backup is a file on the device. It is the only way back after the browser data is cleared, so it belongs on the same device or on a drive that belongs to you.

## 5. Printing

A routine is printed as an editable Word file and as a print area on A4, in black and white, in the order of the steps, with the symbol of every step and its alternative text. The print profile splits a routine over several pages without splitting a step, and reports a step that does not fit instead of shrinking it.

## 6. What the pilot profile does not do

- It does not speak without a voice of the device. If the device has no German voice, the board stays usable and the missing voice is named in the status line.
- It does not keep a history of what was spoken. The sentence bar lives for the session.
- It does not update itself. A new version is published on the same address; the profile names the commit it was built from.
- It does not check the symbols. The artwork is a draft, and the recognition test with people is still open.

## 7. Where to report something

Problems and questions go into the public issue tracker of the project: <https://github.com/mazer666/PhairCom/issues>. Keep personal data and real boards out of a public issue. A security report goes to the confidential channel in `SECURITY.md`.
