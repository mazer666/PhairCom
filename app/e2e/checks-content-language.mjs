/**
 * Browser checks of the content language of the templates (EDU-02, LAN-01).
 *
 * The content language and the interface language are separate settings.
 * These checks prove that a template carries the words of the chosen
 * content language, that a routine that already exists keeps its words and
 * that a language never replaces the routine of another language.
 */

import assert from "node:assert/strict";
import { setSetting } from "./checks-support.mjs";

/** The words of the steps of the open routine. */
async function stepWords(page) {
  const fields = await page.locator("#step-list input").evaluateAll((elements) =>
    elements.map((element) => element.value),
  );
  return fields.join(" | ");
}

/** The value of the option of the routine list that carries a title. */
async function routineValue(page, title) {
  return page
    .locator("#template-select option")
    .filter({ hasText: title })
    .first()
    .getAttribute("value");
}

/** Loads a template of the library into the editor. */
async function loadTemplate(page, templateId) {
  await page.selectOption("#template-library", templateId);
  await page.click("#load-template");
}

export function contentLanguageChecks() {
  return [
    { id: "EDU-02", name: "a template carries the words of the content language", fn: async (page) => {
  await setSetting(page, "settings-content-locale", "en");
  await page.click("#open-prepare");
  await loadTemplate(page, "choice-board");
  const value = await routineValue(page, "Choice board");
  assert.ok(value !== null, "the routine of the template is in the list");
  await page.selectOption("#template-select", value);
  const words = await stepWords(page);
  for (const word of ["No", "Stop", "Help", "Pause", "Yes", "Thank you", "I want", "Please", "Finished"]) {
    assert.ok(words.includes(word), "the template carries: " + word);
  }
  assert.equal(words.includes("Ich möchte"), false, "the German words are not in the routine");
  await setSetting(page, "settings-content-locale", "de-AT");
    } },

    { id: "LAN-01", name: "a saved routine keeps its words when the content language changes", fn: async (page) => {
  await setSetting(page, "settings-content-locale", "de-AT");
  await page.click("#open-prepare");
  await loadTemplate(page, "communication");
  const german = await routineValue(page, "Ich möchte");
  assert.ok(german !== null, "the German routine is in the list");
  await page.selectOption("#template-select", german);
  const before = await stepWords(page);
  assert.ok(before.includes("Ich möchte das"), "the German routine carries its words");

  await setSetting(page, "settings-content-locale", "fr");
  await page.selectOption("#template-select", german);
  const after = await stepWords(page);
  assert.equal(after, before, "the saved routine keeps its words");

  await loadTemplate(page, "communication");
  const french = await routineValue(page, "Je veux");
  assert.ok(french !== null, "the French routine is in the list");
  assert.notEqual(french, german, "the French routine is a routine of its own");
  await page.selectOption("#template-select", french);
  const words = await stepWords(page);
  assert.ok(words.includes("Je veux ça"), "the French routine carries its words");
  assert.equal(words.includes("Ich möchte das"), false, "the French routine has no German words");
  await setSetting(page, "settings-content-locale", "de-AT");
    } },
  ];
}
