import assert from "node:assert/strict";
import { test } from "node:test";
import {
  missingTranslationWarning,
  printLanguageWarning,
} from "../../src/ui/print-language.js";

/** The context of a German routine read in a German interface. */
const german = {
  interfaceLocale: "de-AT",
  contentLocale: "de-AT",
  routineLocale: "de-AT",
};

test("no warning when the languages all match", () => {
  assert.equal(printLanguageWarning(german), null);
  assert.equal(missingTranslationWarning(german), null);
});

test("a missing content translation is flagged before printing (LAN-01)", () => {
  const warning = missingTranslationWarning({
    interfaceLocale: "de-AT",
    contentLocale: "en",
    routineLocale: "de-AT",
  });
  assert.ok(warning !== null, "the missing translation is flagged");
  assert.match(warning, /Deutsch/);
  assert.match(warning, /Englisch/);
});

test("the flag names the language the content exists in", () => {
  const warning = missingTranslationWarning({
    interfaceLocale: "en",
    contentLocale: "en",
    routineLocale: "de-AT",
  });
  assert.ok(warning !== null, "the missing translation is flagged");
  assert.match(warning, /German/);
  assert.match(warning, /English/);
});

test("the missing translation is reported before the mixed languages", () => {
  const warning = printLanguageWarning({
    interfaceLocale: "en",
    contentLocale: "en",
    routineLocale: "de-AT",
  });
  assert.ok(warning !== null, "the warning exists");
  assert.match(warning, /only available in German/);
});

test("a mixed language without a missing translation is named too", () => {
  const warning = printLanguageWarning({
    interfaceLocale: "en",
    contentLocale: "de-AT",
    routineLocale: "de-AT",
  });
  assert.ok(warning !== null, "the warning exists");
  assert.match(warning, /German/);
  assert.match(warning, /English/);
});

test("the warning follows the interface language (LAN-01)", () => {
  const germanWarning = printLanguageWarning({
    interfaceLocale: "de-AT",
    contentLocale: "en",
    routineLocale: "de-AT",
  });
  const englishWarning = printLanguageWarning({
    interfaceLocale: "en",
    contentLocale: "en",
    routineLocale: "de-AT",
  });
  assert.ok(germanWarning !== null && englishWarning !== null, "both warnings exist");
  assert.notEqual(germanWarning, englishWarning, "the warnings differ by language");
});
