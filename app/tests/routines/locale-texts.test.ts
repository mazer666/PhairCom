import assert from "node:assert/strict";
import { test } from "node:test";
import { coreIntentLabel } from "../../src/core/core-intent-labels.js";
import { missingCoreIntentsOfRoutine } from "../../src/core/core-intents.js";
import type { CoreIntent } from "../../src/core/core-intent-ids.js";
import { LOCALES } from "../../src/core/types.js";
import { blueprintsFor } from "../../src/routines/blueprints/index.js";
import { TEXT_INTENTS } from "../../src/routines/communication-intents.js";
import {
  BASE_CONTENT_LOCALE,
  localizedBlueprintsFor,
  resolveBlueprint,
  starterRoutinesFor,
  switchTemplate,
  templateIds,
  textsOf,
} from "../../src/routines/library.js";
import type { Locale } from "../../src/core/types.js";

/** The languages with a catalogue, apart from the German base. */
const CATALOGUES: Locale[] = LOCALES.filter((locale) => locale !== BASE_CONTENT_LOCALE);

/** The four core intents, in the order the routines carry them. */
const CORE_ORDER: CoreIntent[] = ["no", "stop", "help", "pause"];

/** The item at a place of a list, and the proof that it is there. */
function at<T>(items: readonly T[], index: number): T {
  const item = items[index];
  assert.ok(item !== undefined, "the item at " + index + " exists");
  return item;
}

/** The ids of every blueprint of every template. */
function allBlueprintIds(): string[] {
  return templateIds().flatMap((templateId) =>
    blueprintsFor(templateId).map((blueprint) => blueprint.id),
  );
}

test("every language has a text for every blueprint of every template (EDU-02)", () => {
  for (const locale of CATALOGUES) {
    const texts = textsOf(locale);
    for (const id of allBlueprintIds()) {
      assert.ok(texts[id] !== undefined, locale + " needs a text for " + id);
    }
  }
});

test("every translation keeps the structure of the base (LAN-01)", () => {
  for (const locale of CATALOGUES) {
    const texts = textsOf(locale);
    for (const templateId of templateIds()) {
      for (const base of blueprintsFor(templateId)) {
        const entry = texts[base.id];
        assert.ok(entry !== undefined, locale + " needs a text for " + base.id);
        assert.equal(
          entry.steps.length,
          base.steps.length,
          locale + " keeps the number of steps of " + base.id,
        );
        assert.equal(
          entry.appended === undefined,
          base.appended === undefined,
          locale + " keeps the appended step of " + base.id,
        );
      }
    }
  }
});

test("a routine carries the language of its content (EDU-02, LAN-01)", () => {
  for (const locale of LOCALES) {
    for (const templateId of templateIds()) {
      const routines = starterRoutinesFor(templateId, locale);
      assert.ok(routines.length > 0, templateId + " needs starter content");
      for (const routine of routines) {
        assert.equal(routine.locale, locale, routine.id + " carries its language");
        assert.notEqual(routine.title.trim(), "");
      }
    }
  }
});

test("the title of a routine is the title of its language", () => {
  const german = starterRoutinesFor("communication", BASE_CONTENT_LOCALE);
  const germanTitles = german.map((routine) => routine.title);
  for (const locale of CATALOGUES) {
    const routines = starterRoutinesFor("communication", locale);
    for (const routine of routines) {
      assert.equal(
        germanTitles.includes(routine.title),
        false,
        locale + " must not show the German title \"" + routine.title + "\"",
      );
    }
  }
});

test("the four core utterances carry the word of the language (COM-01, LAN-01)", () => {
  for (const locale of LOCALES) {
    for (const templateId of templateIds()) {
      for (const routine of starterRoutinesFor(templateId, locale)) {
        const texts = routine.steps.slice(0, 4).map((step) => step.text);
        assert.deepEqual(
          texts,
          CORE_ORDER.map((intent) => coreIntentLabel(intent, locale)),
          routine.id + " starts with the core words of " + locale,
        );
        assert.deepEqual(missingCoreIntentsOfRoutine(routine), []);
      }
    }
  }
});

test("the meaning of a step stays the same in every language (COM-05)", () => {
  for (const locale of CATALOGUES) {
    for (const templateId of templateIds()) {
      const base = blueprintsFor(templateId);
      const localized = localizedBlueprintsFor(templateId, locale);
      assert.equal(localized.length, base.length);
      for (let index = 0; index < base.length; index += 1) {
        const baseSteps = at(base, index).steps;
        const steps = at(localized, index).steps;
        assert.equal(steps.length, baseSteps.length);
        for (let step = 0; step < baseSteps.length; step += 1) {
          const baseStep = at(baseSteps, step);
          assert.equal(
            at(steps, step).intent,
            TEXT_INTENTS[baseStep.text],
            locale + " must not change the meaning of " + at(base, index).id,
          );
        }
      }
    }
  }
});

test("a missing translation falls back to the base language and says so (F-03)", () => {
  const base = at(blueprintsFor("communication"), 0);
  const resolved = resolveBlueprint(base, "fr", {});
  assert.equal(resolved.locale, BASE_CONTENT_LOCALE);
  assert.equal(resolved.translated, false);
  assert.equal(resolved.title, base.title);
});

test("a translation with another number of steps falls back (F-03)", () => {
  const base = at(blueprintsFor("communication"), 0);
  const resolved = resolveBlueprint(base, "fr", {
    [base.id]: { title: "Titel", steps: [{ text: "Nur ein Schritt" }] },
  });
  assert.equal(resolved.locale, BASE_CONTENT_LOCALE);
  assert.equal(resolved.translated, false);
  assert.equal(resolved.steps.length, base.steps.length);
});

test("the content language never changes a routine that already exists (LAN-01)", () => {
  const before = starterRoutinesFor("now-next", BASE_CONTENT_LOCALE);
  const snapshot = JSON.stringify(before);
  starterRoutinesFor("now-next", "it");
  assert.equal(JSON.stringify(before), snapshot);
});

test("switching the template keeps the open routine and adds the new language (EDU-02)", () => {
  const open = at(starterRoutinesFor("communication", BASE_CONTENT_LOCALE), 0);
  const result = switchTemplate([open], open.id, "communication", "fr");
  const kept = at(result, 0);
  assert.equal(kept.id, open.id);
  assert.equal(at(kept.steps, 4).text, at(open.steps, 4).text);
  const added = result.filter((routine) => routine.id !== open.id);
  assert.ok(added.length > 0, "the template adds routines");
  for (const routine of added) {
    assert.equal(routine.locale, "fr");
  }
});

test("no translation carries a digit", () => {
  for (const locale of CATALOGUES) {
    for (const id of allBlueprintIds()) {
      const entry = textsOf(locale)[id];
      assert.ok(entry !== undefined);
      const words = [...entry.steps.map((step) => step.text), entry.title];
      for (const word of words) {
        assert.equal(/\d/.test(word), false, locale + ": " + word + " must not carry a digit");
      }
    }
  }
});
