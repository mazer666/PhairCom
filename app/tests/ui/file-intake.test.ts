/**
 * The bounded intake of a file (INT-03, LOC-03).
 *
 * The tests show that a file above the budget of its path is refused with a
 * named reason before it is read, that a file below the budget is read, and
 * that a read can be stopped.
 */

import assert from "node:assert/strict";
import { test } from "node:test";
import { cancelRunningIntake, readFileBytes, readFileText } from "../../src/ui/file-intake.js";
import { FILE_BUDGETS } from "../../src/ui/file-budgets.js";
import { OBF_MAX_PACKAGE_BYTES } from "../../src/exchange/obf/import.js";
import { ZIP_LIMITS } from "../../src/exchange/obf/zip.js";
import { NATIVE_MAX_PAYLOAD_BYTES } from "../../src/exchange/validate.js";

/** One mebibyte in bytes. */
const MIB = 1024 * 1024;

test("the budgets are consistent with the limits of the formats", () => {
  assert.ok(
    FILE_BUDGETS.nativePackage.maxBytes > NATIVE_MAX_PAYLOAD_BYTES,
    "the door of the native package is wider than the payload limit, so the format still checks",
  );
  assert.equal(
    FILE_BUDGETS.obzPackage.maxBytes,
    OBF_MAX_PACKAGE_BYTES,
    "the door of the package uses the package limit of the reader",
  );
  assert.ok(
    FILE_BUDGETS.obzPackage.maxBytes <= ZIP_LIMITS.maxTotalBytes,
    "the door of the package stays below the total limit of the reader",
  );
  assert.ok(
    FILE_BUDGETS.backup.maxBytes > NATIVE_MAX_PAYLOAD_BYTES,
    "the backup of the whole installation is bigger than one package",
  );
});

test("the limits of the container are not weakened", () => {
  assert.equal(ZIP_LIMITS.maxEntries, 512, "the number of entries stays the same");
  assert.equal(ZIP_LIMITS.maxEntryBytes, 8 * MIB, "the size of one entry stays the same");
  assert.equal(ZIP_LIMITS.maxTotalBytes, 24 * MIB, "the total size stays the same");
  assert.equal(OBF_MAX_PACKAGE_BYTES, 8 * MIB, "the package limit stays the same");
  assert.equal(NATIVE_MAX_PAYLOAD_BYTES, 2 * MIB, "the payload limit stays the same");
});

test("a file above the budget is refused with a named reason", async () => {
  const file = new File([new Uint8Array(5 * MIB)], "gross.phy");

  const result = await readFileBytes(file, {
    budget: FILE_BUDGETS.nativePackage,
    locale: "de-AT",
  });

  assert.equal(result.ok, false, "the file is not read");
  if (result.ok) {
    return;
  }
  assert.equal(result.code, "TOO_LARGE", "the reason names the budget");
  assert.match(result.reason, /größer als erlaubt/, "the reason is in plain words");
  assert.match(result.reason, /4194304/, "the reason names the budget of the path");
  assert.match(result.reason, /5242880/, "the reason names the size of the file");
});

test("the reason of a too large file is in the language of the interface", async () => {
  const file = new File([new Uint8Array(5 * MIB)], "gross.phy");

  const result = await readFileBytes(file, {
    budget: FILE_BUDGETS.nativePackage,
    locale: "en",
  });

  assert.equal(result.ok, false, "the file is not read");
  if (result.ok) {
    return;
  }
  assert.match(result.reason, /larger than allowed/, "the English text names the reason");
});

test("a file below the budget is read", async () => {
  const file = new File(["hallo welt"], "klein.phy");

  const result = await readFileText(file, { budget: FILE_BUDGETS.backup, locale: "de-AT" });

  assert.equal(result.ok, true, "the file is read");
  if (!result.ok) {
    return;
  }
  assert.equal(result.text, "hallo welt", "the content is complete");
});

test("a file that lies about its size is refused while it is read", async () => {
  const file = new File([new Uint8Array(1024)], "gelogen.phy");
  Object.defineProperty(file, "size", { value: 16 });

  const result = await readFileBytes(file, {
    budget: { id: "backup", maxBytes: 512, formatMaxBytes: null },
    locale: "de-AT",
  });

  assert.equal(result.ok, false, "the file is refused while it is read");
  if (result.ok) {
    return;
  }
  assert.equal(result.code, "TOO_LARGE", "the reason names the budget");
});

test("a read can be stopped and changes nothing", async () => {
  const file = new File(["hallo welt"], "klein.phy");

  const pending = readFileText(file, { budget: FILE_BUDGETS.backup, locale: "de-AT" });
  const stopped = cancelRunningIntake();
  const result = await pending;

  assert.equal(stopped, true, "a read was running");
  assert.equal(result.ok, false, "the file is not handed over");
  if (result.ok) {
    return;
  }
  assert.equal(result.code, "CANCELLED", "the reason names the cancellation");
  assert.match(result.reason, /abgebrochen/, "the reason is in plain words");
});

test("a read that is not running cannot be stopped", () => {
  assert.equal(cancelRunningIntake(), false, "there is no read to stop");
});
