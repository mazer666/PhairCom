import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DE_AT,
  EN,
  TEXT_KEYS,
  contentTranslationWarning,
  interfaceText,
  interfaceTexts,
  languageName,
  missingContentTranslations,
  missingTranslations,
  text,
  textKeysFor,
} from "../../src/ui/texts.js";

test("every key has a German and an English text", () => {
  assert.ok(TEXT_KEYS.length > 0, "the catalogue has keys");
  for (const key of TEXT_KEYS) {
    assert.ok(DE_AT[key].trim().length > 0, "the German text of " + key + " is not empty");
    assert.ok(EN[key].trim().length > 0, "the English text of " + key + " is not empty");
  }
});

test("the catalogue has no key that the key list does not name", () => {
  assert.equal(Object.keys(DE_AT).length, TEXT_KEYS.length);
  assert.equal(Object.keys(EN).length, TEXT_KEYS.length);
  for (const key of Object.keys(DE_AT)) {
    assert.ok(TEXT_KEYS.includes(key as (typeof TEXT_KEYS)[number]), "unknown key " + key);
  }
});

test("the resolver returns the text of the requested language", () => {
  assert.equal(text("button.save", "de-AT"), "Speichern");
  assert.equal(text("button.save", "en"), "Save");
  assert.equal(text("nav.prepare", "de-AT"), "Vorbereiten");
  assert.equal(text("nav.prepare", "en"), "Prepare");
});

test("the resolver returns the German text for an unknown language", () => {
  assert.equal(text("button.save", "fr"), "Speichern");
  assert.equal(text("button.save", "es"), "Speichern");
  assert.equal(text("button.save", "it"), "Speichern");
  assert.equal(text("button.save", "de"), "Speichern");
  assert.equal(text("button.save", ""), "Speichern");
});

test("no translation is missing in German and in English", () => {
  assert.deepEqual(missingTranslations("de-AT"), []);
  assert.deepEqual(missingTranslations("en"), []);
});

test("every key is missing in another language, and the list is sorted", () => {
  const missing = missingTranslations("fr");
  assert.equal(missing.length, TEXT_KEYS.length);
  assert.deepEqual(missing, [...TEXT_KEYS].sort());
  assert.deepEqual(missingTranslations("it"), missing);
  assert.deepEqual(missingTranslations("es"), missing);
});

test("the number of translated keys is reported per language", () => {
  assert.equal(textKeysFor("de-AT"), TEXT_KEYS.length);
  assert.equal(textKeysFor("en"), TEXT_KEYS.length);
  assert.equal(textKeysFor("fr"), 0);
});

test("the interface text about missing content exists in both languages", () => {
  assert.equal(interfaceTexts.de, "Die Inhalte sind nur auf Deutsch vorhanden.");
  assert.equal(interfaceTexts.en, "The content is only available in German.");
  assert.equal(interfaceText("de-AT"), interfaceTexts.de);
  assert.equal(interfaceText("en"), interfaceTexts.en);
});

test("the content warning is null when the languages match", () => {
  assert.equal(contentTranslationWarning("de-AT", "de-AT"), null);
  assert.equal(contentTranslationWarning("en", "en"), null);
});

test("the content warning names the content language and the interface language", () => {
  const german = contentTranslationWarning("de-AT", "en");
  assert.ok(german !== null, "the warning exists");
  assert.match(german, /Englisch/);
  assert.match(german, /Deutsch/);
  const english = contentTranslationWarning("en", "de-AT");
  assert.ok(english !== null, "the warning exists");
  assert.match(english, /German/);
  assert.match(english, /English/);
});

test("the language names are plain words in the language of the interface", () => {
  assert.equal(languageName("de-AT", "de-AT"), "Deutsch");
  assert.equal(languageName("de-AT", "en"), "German");
  assert.equal(languageName("en", "en"), "English");
});

test("nothing is missing when the content is available in the language", () => {
  assert.deepEqual(missingContentTranslations("en", { locale: "de-AT", availableLocales: ["de-AT", "en"] }), []);
  assert.deepEqual(missingContentTranslations("de-AT", { locale: "de-AT", availableLocales: ["de-AT"] }), []);
});

test("the missing content paths are named when the language is not available", () => {
  const missing = missingContentTranslations(
    "fr",
    { locale: "de-AT", availableLocales: ["de-AT"], paths: ["Zähne putzen", "Hände waschen"] },
  );
  assert.deepEqual(missing, ["Zähne putzen", "Hände waschen"].sort());
});

test("a content without paths is named after its own language", () => {
  assert.deepEqual(missingContentTranslations("fr", { locale: "de-AT", availableLocales: ["de-AT"] }), [
    "Deutsch",
  ]);
});
