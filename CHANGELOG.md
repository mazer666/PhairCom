# Changelog
## Unreleased
- Documentation and project structure, traceable requirements, and an MCode work plan for the project start.
- The original specification and pilot plan are preserved in the archive.
- The public browser demo shows the current state of the development: GitHub Actions builds, checks and publishes it on every commit on `main`.
- The interface of the browser profile is rebuilt in the order of the owner: a quiet header, one line for the state of the application, details that open on a click, bigger drawings and motifs with a few more details.
- The browser profile gets an update path and a repairable state: the local data carries its version, data of a newer version is named and never overwritten, and the settings offer the repair with the raw data and the reset.
- The notices of the public demo are much shorter: one line each, as the owner asked.
- The frame around the board can be hidden one part at a time: the header with a switch in the navigation, the help with its own button, and the settings with the new button "Speichern und zurück".
- The symbols get a new visual language: black line drawing with one stroke weight and organic curves instead of flat areas and perfect circles. A prototype with fourteen motifs and a comparison sheet is ready; the direction and the pace are with the owner.
- The symbols are drawn again: all 48 motifs in a black line drawing with one stroke weight, organic curves and people as line figures. Both styles stay available and are named "Ruhige Farbflächen" and "Strichzeichnung"; the line drawing is the new default.
- The browser profile gets performance budgets: the size of the bundle, the time to the first visible field, the time to the first possible input, the time until a change is visible and the size of the local data. The budgets are plain rules and the measurement is a script that fails when a budget is not kept.
- The exchange with other programs takes its first step: an independent program outside the application reads and writes the native package, OBF and OBZ, and a round trip is compared field by field with a package the application has written itself. The container of the project is documented as a decision, because no normative published text for it was reachable.
- The editor shows what changes before it changes: a planned change of a field is named in plain sentences, in German and in English, and a change that changes nothing stays empty.
- The provenance register is published: every library, font, voice, data set and symbol package of the browser profile stands in it with a licence, and a check blocks an inclusion without an entry.
- The application can read an OBF file and an OBZ package: the fields that the format cannot carry are named before anything is written, the import can always be cancelled, and a package that is not valid is refused with a reason.
- The interoperability matrix and the version and provenance trails of the exchange are published, and the platform matrix names the evidence state of every target.
- The routine library and the local storage are split into small modules; the behaviour is proven unchanged by a differential comparison of the code before and after.
- The decisions that belong to the owner are collected in one list with what they block and where the preparation lies.
- No app release.
