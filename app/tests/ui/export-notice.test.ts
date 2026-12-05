import assert from "node:assert/strict";
import { test } from "node:test";
import {
  exportNotice,
  offlinePreparationNotice,
  printNotice,
} from "../../src/ui/export-notice.js";
import type { Board, Routine } from "../../src/core/types.js";

const board: Board = {
  id: "b1",
  title: "Hauptseite",
  locale: "de-AT",
  columns: 2,
  rows: 2,
  tiles: [
    { id: "b1-t1", label: "Hilfe", speechText: "Hilfe bitte", position: { row: 0, column: 0 } },
    { id: "b1-t2", label: "Stopp", speechText: "Stopp bitte", position: { row: 0, column: 1 } },
  ],
  revision: 1,
};
const routine: Routine = {
  id: "r1",
  title: "Morgenroutine",
  locale: "de-AT",
  steps: [{ id: "r1-s1", text: "Aufstehen" }, { id: "r1-s2", text: "Frühstück" }],
  revision: 1,
};

test("the notice of an exported board names the data class and the content", () => {
  const notice = exportNotice("board", { board, destination: "im Ordner Dokumente" });

  assert.equal(notice.dataClass, "user-data");
  assert.equal(notice.dataClassLabel, "Benutzerdaten");
  assert.equal(notice.inventoryPath, "board");
  assert.ok(notice.inventoryRetention.length > 0);
  assert.ok(notice.contents.includes("Hauptseite"));
  assert.ok(notice.contents.includes("2 Felder"));
  assert.ok(notice.destination.includes("Dokumente"));
  assert.ok(notice.text.includes("Benutzerdaten"));
});

test("the notice of an exported routine names the data class of the speech text", () => {
  const notice = exportNotice("routine", { routine, destination: "auf dem Schreibtisch" });

  assert.equal(notice.dataClass, "user-data");
  assert.equal(notice.inventoryPath, "tile-speech-text");
  assert.ok(notice.contents.includes("Morgenroutine"));
  assert.ok(notice.contents.includes("2 Schritte"));
});

test("the notice of an exported backup names the data class of the backup", () => {
  const notice = exportNotice("backup", {
    destination: "in der Datei sicherung.phy",
    backup: {
      scope: "full",
      name: "phaircom-full-v1-2026-12-05",
      counts: { boards: 2, routines: 1, packs: 1, settings: 1 },
    },
  });

  assert.equal(notice.dataClass, "backup");
  assert.equal(notice.inventoryPath, "backup");
  assert.ok(notice.contents.includes("2 Tafeln"));
  assert.ok(notice.contents.includes("1 Routine"));
  assert.ok(notice.contents.includes("1 Symbolpaket"));
  assert.ok(notice.text.includes("Sicherung"));
});

test("the notice states that the live utterance and the history stay inside the app", () => {
  const notice = exportNotice("board", { board, destination: "im Ordner Dokumente" });

  assert.ok(notice.excludes.some((entry) => entry.includes("Live-Aussprache")));
  assert.ok(notice.excludes.some((entry) => entry.includes("Sprachverlauf")));
});

test("the print notice names the content that reaches the paper", () => {
  const notice = printNotice({ board });

  assert.ok(notice.contents.includes("Hauptseite"));
  assert.ok(notice.contents.includes("2 Felder"));
  assert.equal(notice.dataClass, "user-data");
});

test("the print notice states that the paper cannot be deleted by the app", () => {
  const notice = printNotice({ board });

  assert.ok(notice.retentionText.includes("kann es nicht löschen"));
  assert.ok(notice.text.includes("Papier"));
});

test("the offline notice states that the shell is cached and the board data is not", () => {
  const notice = offlinePreparationNotice({ shellCached: true });

  assert.equal(notice.shellCached, true);
  assert.equal(notice.boardDataCached, false);
  assert.equal(notice.cachedDataClass, "cache");
  assert.equal(notice.localDataClass, "user-data");
  assert.ok(notice.contents.includes("Anwendung selbst"));
  assert.ok(notice.localStorageText.includes("lokalen Speicher der Seite"));
  assert.ok(notice.text.includes("zwischengespeichert"));
});

test("the offline notice without a cached shell does not claim a ready preparation", () => {
  const notice = offlinePreparationNotice({ shellCached: false });

  assert.equal(notice.shellCached, false);
  assert.ok(notice.text.includes("noch nicht ohne Netzwerk"));
});
