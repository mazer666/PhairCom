import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DE_AT,
  EN,
  ES,
  FR,
  IT,
  INTERFACE_LOCALES,
  TEXT_KEYS,
  contentTranslationWarning,
  interfaceText,
  interfaceTexts,
  languageName,
  missingContentTranslations,
  missingTranslationText,
  missingTranslations,
  text,
  textKeysFor,
} from "../../src/ui/texts.js";
import type { TextKey } from "../../src/ui/texts.js";

/** Every catalogue of the product, with the locale it belongs to. */
const CATALOGUES: ReadonlyArray<readonly [string, Readonly<Record<TextKey, string>>]> = [
  ["de-AT", DE_AT],
  ["en", EN],
  ["fr", FR],
  ["it", IT],
  ["es", ES],
];

/** The placeholders of a text, in the order they appear. */
function placeholders(value: string): string[] {
  return [...value.matchAll(/\{([a-z]+)\}/g)].map((match) => match[1] ?? "");
}

test("every key has a text in every catalogue of the product", () => {
  assert.ok(TEXT_KEYS.length > 0, "the catalogue has keys");
  for (const [locale, catalogue] of CATALOGUES) {
    for (const key of TEXT_KEYS) {
      assert.ok(catalogue[key].trim().length > 0, locale + " has a text for " + key);
    }
  }
  assert.equal(CATALOGUES.length, 5, "the product has five catalogues");
});

test("every catalogue keeps the placeholders of the German text", () => {
  for (const [locale, catalogue] of CATALOGUES) {
    for (const key of TEXT_KEYS) {
      assert.deepEqual(
        placeholders(catalogue[key]),
        placeholders(DE_AT[key]),
        locale + " keeps the placeholders of " + key,
      );
    }
  }
});

test("the interface is offered in every language with a catalogue", () => {
  assert.deepEqual([...INTERFACE_LOCALES], ["de-AT", "en", "fr", "it", "es"]);
  for (const [locale] of CATALOGUES) {
    assert.equal(textKeysFor(locale), TEXT_KEYS.length, locale + " is complete");
  }
});

test("the catalogue has no key that the key list does not name", () => {
  for (const [locale, catalogue] of CATALOGUES) {
    assert.equal(Object.keys(catalogue).length, TEXT_KEYS.length, locale + " has no extra key");
  }
  for (const key of Object.keys(DE_AT)) {
    assert.ok(TEXT_KEYS.includes(key as (typeof TEXT_KEYS)[number]), "unknown key " + key);
  }
});

test("the resolver returns the text of the requested language", () => {
  assert.equal(text("button.save", "de-AT"), "Speichern");
  assert.equal(text("button.save", "en"), "Save");
  assert.equal(text("button.save", "fr"), "Enregistrer");
  assert.equal(text("button.save", "it"), "Salva");
  assert.equal(text("button.save", "es"), "Guardar");
  assert.equal(text("nav.prepare", "de-AT"), "Vorbereiten");
  assert.equal(text("nav.prepare", "en"), "Prepare");
});

test("the resolver returns the German text for an unknown language", () => {
  assert.equal(text("button.save", "nl"), "Speichern");
  assert.equal(text("button.save", "de"), "Speichern");
  assert.equal(text("button.save", ""), "Speichern");
});

test("no translation is missing in a language with a catalogue", () => {
  for (const [locale] of CATALOGUES) {
    assert.deepEqual(missingTranslations(locale), [], locale + " is complete");
  }
});

test("every key is missing in a language without a catalogue, and the list is sorted", () => {
  const missing = missingTranslations("nl");
  assert.equal(missing.length, TEXT_KEYS.length);
  assert.deepEqual(missing, [...TEXT_KEYS].sort());
  assert.deepEqual(missingTranslations("pt"), missing);
});

test("the number of translated keys is reported per language", () => {
  assert.equal(textKeysFor("de-AT"), TEXT_KEYS.length);
  assert.equal(textKeysFor("en"), TEXT_KEYS.length);
  assert.equal(textKeysFor("fr"), TEXT_KEYS.length);
  assert.equal(textKeysFor("nl"), 0);
});

test("the interface text about missing content exists in every language", () => {
  assert.equal(interfaceTexts.de, "Die Inhalte sind nur auf Deutsch vorhanden.");
  assert.equal(interfaceTexts.en, "The content is only available in German.");
  assert.equal(interfaceText("de-AT"), interfaceTexts.de);
  assert.equal(interfaceText("en"), interfaceTexts.en);
  assert.equal(interfaceText("fr"), interfaceTexts.fr);
  assert.equal(interfaceText("it"), interfaceTexts.it);
  assert.equal(interfaceText("es"), interfaceTexts.es);
});

test("the missing translation is named in the language of the interface", () => {
  const german = missingTranslationText("de-AT", "de-AT", "en");
  assert.match(german, /Deutsch/);
  assert.match(german, /Englisch/);
  const french = missingTranslationText("fr", "de-AT", "en");
  assert.match(french, /Allemand/);
  assert.match(french, /Anglais/);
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
  assert.equal(languageName("de-AT", "fr"), "Allemand");
  assert.equal(languageName("fr", "it"), "Francese");
  assert.equal(languageName("es", "es"), "Español");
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
    "Allemand",
  ]);
});
