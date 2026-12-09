import assert from "node:assert/strict";
import { test } from "node:test";
import {
  REVISION_META_NAME,
  SHELL_MARKERS,
  isCompleteShell,
  isUsableShell,
  revisionOfHtml,
  shortRevision,
} from "../../src/ui/shell-revision.js";

/** A document like the build writes it. */
function shell(revision: string): string {
  return (
    "<!DOCTYPE html><html><head>" +
    '<meta name="' + REVISION_META_NAME + '" content="' + revision + '" />' +
    "</head><body>" +
    '<div id="board-grid"></div><div id="status-line"></div>' +
    "</body></html>"
  );
}

test("the revision of a build is read from the meta tag of the page", () => {
  assert.equal(revisionOfHtml(shell("abcdef1234567890")), "abcdef1234567890");
});

test("the marker of the published demo is read as the revision", () => {
  const html = "<body><!-- phaircom-commit: 0123456789abcdef --></body>";
  assert.equal(revisionOfHtml(html), "0123456789abcdef");
});

test("a document without a revision names none", () => {
  assert.equal(revisionOfHtml("<html><body></body></html>"), null);
  assert.equal(revisionOfHtml(shell("   ")), null);
});

test("a shell is complete when it holds the markers of the application", () => {
  assert.equal(isCompleteShell(shell("abcdef1")), true);
  assert.equal(isCompleteShell("<html><body><div id=\"board-grid\"></div></body></html>"), false);
  assert.ok(SHELL_MARKERS.length >= 2, "the shell is described by more than one marker");
});

test("a shell without a revision may not replace the last usable shell", () => {
  assert.equal(isUsableShell(shell("abcdef1")), true);
  assert.equal(isUsableShell("<html><body><div id=\"board-grid\"></div></body></html>"), false);
});

test("the revision is written down in its short form", () => {
  assert.equal(shortRevision("abcdef1234567890"), "abcdef1");
  assert.equal(shortRevision("  abcdef1234  "), "abcdef1");
  assert.equal(shortRevision(""), null);
  assert.equal(shortRevision(null), null);
});
