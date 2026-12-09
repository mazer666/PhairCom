/**
 * The budgets of the import paths (INT-03, LOC-03).
 *
 * The tests show for every path that reads a file of the person: a file
 * above the budget of the path is refused with a named reason and nothing
 * changes, and a file below the budget is read.
 */

import assert from "node:assert/strict";
import { test } from "node:test";
import { createFileActions } from "../../src/ui/file-actions.js";
import type { FileActionDeps } from "../../src/ui/file-actions.js";
import { readBackupFile } from "../../src/ui/file-transfer-backup.js";
import { readPackageFile } from "../../src/ui/file-transfer-package.js";
import { readObzBytes } from "../../src/ui/obz-import-view.js";
import { createBackup } from "../../src/data/backup.js";
import { exportBoard, serializePackage } from "../../src/exchange/index.js";
import { createPilotBoard, createStarterRoutines } from "../../src/core/seed.js";
import type { AppState } from "../../src/core/types.js";

/** One mebibyte in bytes. */
const MIB = 1024 * 1024;

/** The state the tests start from. */
function seedState(): AppState {
  return {
    boards: [createPilotBoard()],
    routines: createStarterRoutines(),
    packs: [],
    preferences: {
      locale: "de-AT",
      contentLocale: "de-AT",
      theme: "leinen-petrol",
      protectedEditor: false,
    },
  };
}

/** The needs of the file actions, with the messages of the person. */
function harness(): { deps: FileActionDeps; messages: string[]; current: () => AppState } {
  let state = seedState();
  const messages: string[] = [];
  const deps: FileActionDeps = {
    state: () => state,
    update: (next) => {
      state = next;
    },
    notify: (message) => {
      messages.push(message);
    },
    allowed: () => true,
    refusalReason: () => null,
    confirm: () => true,
    selectedRoutine: () => state.routines[0] ?? null,
    currentBoard: () => state.boards[0],
  };
  return { deps, messages, current: () => state };
}

test("the backup path refuses a file above the budget with a named reason", async () => {
  const file = new File([new Uint8Array(9 * MIB)], "gross.phy");

  const result = await readBackupFile(file, "de-AT");

  assert.equal(result.ok, false, "the file is not read");
  if (result.ok) {
    return;
  }
  assert.match(result.reason, /größer als erlaubt/, "the reason names the budget");
});

test("the backup path reads a file below the budget", async () => {
  const envelope = createBackup(seedState(), { scope: "full" });
  const file = new File([JSON.stringify(envelope)], "sicherung.phy");

  const result = await readBackupFile(file, "de-AT");

  assert.equal(result.ok, true, "the file is read");
});

test("the package path refuses a file above the budget with a named reason", async () => {
  const file = new File([new Uint8Array(5 * MIB)], "gross.phy");

  const result = await readPackageFile(file, "de-AT");

  assert.equal(result.ok, false, "the file is not read");
  if (result.ok) {
    return;
  }
  assert.match(result.reason, /größer als erlaubt/, "the reason names the budget");
});

test("the package path reads a file below the budget", async () => {
  const envelope = exportBoard(seedState().boards[0]!);
  const file = new File([serializePackage(envelope)], "tafel.phy");

  const result = await readPackageFile(file, "de-AT");

  assert.equal(result.ok, true, "the file is read");
  if (!result.ok) {
    return;
  }
  assert.match(result.text, /phaircom\.native/, "the content is the package");
});

test("the OBF and OBZ path refuses a file above the budget with a named reason", async () => {
  const file = new File([new Uint8Array(9 * MIB)], "gross.obz");

  const result = await readObzBytes(file, "de-AT");

  assert.equal(result.ok, false, "the file is not read");
  if (result.ok) {
    return;
  }
  assert.match(result.reason, /größer als erlaubt/, "the reason names the budget");
});

test("the OBF and OBZ path reads a file below the budget", async () => {
  const file = new File([new Uint8Array(1024)], "klein.obz");

  const result = await readObzBytes(file, "de-AT");

  assert.equal(result.ok, true, "the file is read");
  if (!result.ok) {
    return;
  }
  assert.equal(result.bytes.length, 1024, "the bytes are complete");
});

test("a backup above the budget leaves the state as it is", async () => {
  const test = harness();
  const files = createFileActions(test.deps);
  const before = test.current();

  await files.importBackupFile(new File([new Uint8Array(9 * MIB)], "gross.phy"));

  assert.equal(test.current(), before, "the state is untouched");
  assert.match(test.messages.join(" "), /größer als erlaubt/, "the reason is named");
});

test("a backup below the budget is taken over", async () => {
  const test = harness();
  const files = createFileActions(test.deps);
  const envelope = createBackup(test.current(), { scope: "full" });

  await files.importBackupFile(new File([JSON.stringify(envelope)], "sicherung.phy"));

  assert.doesNotMatch(test.messages.join(" "), /größer als erlaubt/, "the door let the file through");
  assert.match(test.messages.join(" "), /eingelesen/i, "the file was read");
});

test("a package above the budget leaves the state as it is", async () => {
  const test = harness();
  const files = createFileActions(test.deps);
  const before = test.current();

  await files.importPackageFile(new File([new Uint8Array(5 * MIB)], "gross.phy"));

  assert.equal(test.current(), before, "the state is untouched");
  assert.match(test.messages.join(" "), /größer als erlaubt/, "the reason is named");
});

test("a package below the budget is taken over", async () => {
  const test = harness();
  const files = createFileActions(test.deps);
  const envelope = exportBoard(test.current().boards[0]!);

  await files.importPackageFile(new File([serializePackage(envelope)], "tafel.phy"));

  assert.doesNotMatch(test.messages.join(" "), /größer als erlaubt/, "the door let the file through");
  assert.match(test.messages.join(" "), /übernommen/i, "the package was read");
});
