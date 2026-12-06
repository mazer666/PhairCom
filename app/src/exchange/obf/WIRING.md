/**
 * How the interface wires the import (INT-02, INT-03).
 *
 * The reader of the exchange module takes the bytes of a file and gives
 * back a plan: the boards of the package and the report of the fields
 * that the profile cannot carry. Nothing is written before the person
 * has seen the report.
 *
 * The steps of the wiring:
 *
 * 1. A file input takes the file. The bytes are read with
 *    "await file.arrayBuffer()" and given to "obzImportPreview" of
 *    "app/src/ui/obz-import-preview.ts" together with the locale of the
 *    interface.
 * 2. The preview is shown in the confirmation bar of the application:
 *    the text of "preview.decisionText" goes into the text element, the
 *    two options of "preview.options" into the two buttons.
 * 3. The button for "import" applies the plan with "applyObzPlan" of
 *    "app/src/exchange/obf/index.ts" and hands the new state to the
 *    application. The button for "cancel" closes the bar and changes
 *    nothing. The shorter way is "adoptObzPackage" of the same module:
 *    it reads the package, refuses it with the reason and asks for the
 *    confirmation in one call, exactly like the adoption of a local
 *    package in "app/src/ui/package-transfer.ts".
 * 4. A package that was refused is reported with "preview.reason"; the
 *    bar stays closed and the state stays as it was.
 *
 * The import needs the same protection as the import of a local package:
 * the action "import-package" of "app/src/ui/access-policy.ts" is already
 * locked while the editor is protected, so the new input belongs to the
 * same action.
 *
 * This module holds no DOM code, so it can be checked without a browser.
 */
