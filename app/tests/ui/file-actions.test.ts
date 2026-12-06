import assert from "node:assert/strict";
import { test } from "node:test";
import { canEdit } from "../../src/ui/access-policy.js";
import { createFileActions } from "../../src/ui/file-actions.js";
import { createBackup } from "../../src/data/backup.js";
import { exportBoard, serializePackage } from "../../src/exchange/index.js";
import { createPilotBoard, createStarterRoutines } from "../../src/core/seed.js";
import type { AppState } from "../../src/core/types.js";
import type { FileActionDeps } from "../../src/ui/file-actions.js";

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

interface Harness {
  deps: FileActionDeps;
  current(): AppState;
  messages: string[];
  questions: string[];
  confirmAnswer: boolean;
}

function harness(): Harness {
  let current = seedState();
  const messages: string[] = [];
  const questions: string[] = [];
  const test = { confirmAnswer: true };
  const deps: FileActionDeps = {
    state: () => current,
    update: (next) => {
      current = next;
    },
    notify: (message) => {
      messages.push(message);
    },
    allowed: (action) => canEdit(current.preferences, action).allowed,
    refusalReason: (action) => canEdit(current.preferences, action).reason,
    confirm: (question) => {
      questions.push(question);
      return test.confirmAnswer;
    },
    selectedRoutine: () => current.routines[0] ?? null,
    currentBoard: () => current.boards[0],
  };
  return {
    deps,
    current: () => current,
    messages,
    questions,
    get confirmAnswer() {
      return test.confirmAnswer;
    },
    set confirmAnswer(value: boolean) {
      test.confirmAnswer = value;
    },
  };
}

function jsonFile(text: string, name: string): File {
  return new File([text], name, { type: "application/json" });
}

test("a broken backup is refused and nothing changes", async () => {
  const test = harness();
  const files = createFileActions(test.deps);
  const before = test.current();

  await files.importBackupFile(jsonFile("not json", "kaputt.phy"));

  assert.equal(test.current(), before, "the state is untouched");
  assert.ok(test.messages.length > 0, "the person learns why nothing happened");
});

test("a valid backup is taken over", async () => {
  const test = harness();
  const files = createFileActions(test.deps);
  const envelope = createBackup(test.current(), { scope: "full" });

  await files.importBackupFile(jsonFile(JSON.stringify(envelope), "sicherung.phy"));

  assert.equal(test.current().routines.length, 4, "the routines of the backup are in the state");
  assert.match(test.messages.join(" "), /eingelesen/i);
});

test("a package with a field that cannot be represented needs a confirmation", async () => {
  const test = harness();
  const files = createFileActions(test.deps);
  const envelope = exportBoard(test.current().boards[0]!);
  const payload = envelope.payload as unknown as { tiles: Record<string, unknown>[] };
  payload.tiles[0] = { ...payload.tiles[0], notRepresentable: "verloren" };

  await files.importPackageFile(jsonFile(serializePackage(envelope), "tafel.phy"));

  assert.equal(test.questions.length, 1, "the person is asked before a loss");
  assert.match(test.questions[0] ?? "", /nicht dargestellt|verloren/i);
});

test("a refused confirmation leaves the board unchanged", async () => {
  const test = harness();
  test.confirmAnswer = false;
  const files = createFileActions(test.deps);
  const envelope = exportBoard(test.current().boards[0]!);
  const payload = envelope.payload as unknown as { tiles: Record<string, unknown>[] };
  payload.tiles[0] = { ...payload.tiles[0], notRepresentable: "verloren" };
  const before = test.current();

  await files.importPackageFile(jsonFile(serializePackage(envelope), "tafel.phy"));

  assert.equal(test.current(), before, "the board stays as it is");
  assert.match(test.messages.join(" "), /abgebrochen/i);
});

test("the protected editor refuses an import", async () => {
  const test = harness();
  test.current().preferences.protectedEditor = true;
  const files = createFileActions(test.deps);
  const envelope = exportBoard(test.current().boards[0]!);

  await files.importPackageFile(jsonFile(serializePackage(envelope), "tafel.phy"));

  assert.equal(test.questions.length, 0, "no confirmation was asked");
  assert.match(test.messages.join(" "), /geschützt/i);
});

test("a package with an error is refused without a confirmation", async () => {
  const test = harness();
  const files = createFileActions(test.deps);
  const envelope = exportBoard(test.current().boards[0]!);
  const payload = envelope.payload as unknown as { tiles: Record<string, unknown>[] };
  payload.tiles[0] = { ...payload.tiles[0], notRepresentable: "verloren" };
  const withFiller = {
    ...envelope,
    payload: { ...(envelope.payload as unknown as Record<string, unknown>), filler: "x".repeat(2_200_000) },
  } as unknown as typeof envelope;
  const before = test.current();

  await files.importPackageFile(jsonFile(serializePackage(withFiller), "gross.phy"));

  assert.equal(test.questions.length, 0, "a package with an error is not adopted after a question");
  assert.equal(test.current(), before, "the board stays as it is");
  assert.match(test.messages.join(" "), /größer als die erlaubten/i);
});
