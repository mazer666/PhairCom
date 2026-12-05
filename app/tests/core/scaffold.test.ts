import assert from "node:assert/strict";
import { test } from "node:test";
import { CORE_UTTERANCES, LOCALES, type Locale } from "../../src/core/types.js";

test("the domain model exposes the core utterances and the locales", () => {
  assert.deepEqual([...CORE_UTTERANCES], ["Nein", "Stopp", "Hilfe", "Pause"]);
  assert.equal(LOCALES.length, 5);
  const locale: Locale = "de-AT";
  assert.equal(locale, "de-AT");
});
