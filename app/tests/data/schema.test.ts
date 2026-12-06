import assert from "node:assert/strict";
import { test } from "node:test";
import {
  STATE_SCHEMA_VERSION,
  compareSchemaVersions,
  isNewerVersion,
} from "../../src/data/schema.js";

test("the version of the data is a number of the format", () => {
  assert.equal(typeof STATE_SCHEMA_VERSION, "number");
  assert.ok(Number.isInteger(STATE_SCHEMA_VERSION), "the version is a whole number");
  assert.ok(STATE_SCHEMA_VERSION >= 1, "the first version is one");
});

test("two versions of the data are compared by their age", () => {
  assert.equal(compareSchemaVersions(1, 1), 0);
  assert.ok(compareSchemaVersions(1, 2) < 0, "the older version comes first");
  assert.ok(compareSchemaVersions(3, 2) > 0, "the newer version comes last");
});

test("only a newer version is a problem for the reader", () => {
  assert.equal(isNewerVersion(2, 1), true);
  assert.equal(isNewerVersion(1, 1), false);
  assert.equal(isNewerVersion(1, 2), false, "an older payload is read and migrated");
});
