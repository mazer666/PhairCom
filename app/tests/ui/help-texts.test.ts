import assert from "node:assert/strict";
import { test as nodeTest } from "node:test";
import { LOCALES } from "../../src/core/types.js";
import type { Locale } from "../../src/core/types.js";
import { HELP_ROLES, HELP_TOPICS, helpForRole, helpRoleTitle, helpTopic } from "../../src/ui/help.js";
import { HELP_TEXTS, helpTextOf } from "../../src/ui/help-texts/index.js";
import type { HelpTopicText } from "../../src/ui/help-texts/types.js";

/** The languages with a catalogue of help texts, apart from the German base. */
const CATALOGUES: Locale[] = LOCALES.filter((locale) => locale !== "de-AT");

nodeTest("every topic of the help exists in every language", () => {
  for (const locale of CATALOGUES) {
    const texts = HELP_TEXTS[locale];
    assert.ok(texts, locale + " has a catalogue");
    for (const topic of HELP_TOPICS) {
      const entry: HelpTopicText | undefined = texts[topic.id];
      assert.ok(entry, locale + " needs a text for " + topic.id);
      assert.ok(entry.title.trim().length > 0, locale + " has a title for " + topic.id);
      assert.equal(
        entry.steps.length,
        topic.steps.length,
        locale + " has the same steps for " + topic.id,
      );
      for (const step of entry.steps) {
        assert.ok(step.trim().length > 0, "no empty step in " + topic.id);
      }
    }
  }
});

nodeTest("the German text of the help stays the base", () => {
  const topic = helpTopic("help.self.board");
  assert.ok(topic !== undefined, "the base has the topic");
  assert.equal(topic.title, "Meine Tafel");
  assert.equal(topic.steps[0], "Tippe oder klicke auf ein Feld. Das Feld wird gesprochen.");
  assert.equal(HELP_TEXTS["de-AT"], undefined, "the base is not a second catalogue");
});

nodeTest("the help speaks the language of the interface (D-053)", () => {
  const french = helpForRole("self", "fr");
  const german = helpForRole("self", "de-AT");
  const frenchTopic = french[0];
  const germanTopic = german[0];
  assert.ok(frenchTopic !== undefined, "the French help has a topic");
  assert.ok(germanTopic !== undefined, "the German help has a topic");
  assert.equal(germanTopic.title, "Meine Tafel", "the German title is the base");
  assert.equal(frenchTopic.title, "Mon tableau", "the French title is used");
  assert.ok(
    frenchTopic.steps.some((step) => step.includes("Annuler")),
    "the French step names the French button",
  );
  assert.ok(
    !frenchTopic.steps.some((step) => step.includes("Rückgängig")),
    "no German button is named in the French help",
  );
});

nodeTest("a language without a text falls back to the base", () => {
  const base = { title: "Meine Tafel", steps: ["ein Schritt"] };
  assert.deepEqual(helpTextOf("help.unknown", "fr", base), base, "an unknown topic falls back");
  assert.deepEqual(
    helpTextOf("help.self.board", "de-AT", base),
    base,
    "the base language falls back to the base",
  );
});

nodeTest("a catalogue that does not fit the base falls back as a whole", () => {
  const base = { title: "Meine Tafel", steps: ["ein Schritt", "noch einer"] };
  const drifted = helpTextOf("help.self.board", "fr", base);
  assert.deepEqual(drifted, base, "a catalogue with the wrong steps is not used");
});

nodeTest("every role has a topic in every language", () => {
  for (const locale of LOCALES) {
    for (const role of HELP_ROLES) {
      const topics = helpForRole(role, locale);
      assert.ok(topics.length > 0, "the role " + role + " has a topic in " + locale);
      for (const topic of topics) {
        assert.ok(topic.title.trim().length > 0, "no empty title in " + locale);
        assert.ok(topic.steps.length > 0, "no empty topic in " + locale);
      }
    }
  }
});

nodeTest("the title of a role speaks the language of the interface", () => {
  assert.equal(helpRoleTitle("self", "de-AT"), "Ich kommuniziere selbst");
  assert.equal(helpRoleTitle("self", "fr"), "Je communique moi-même");
  assert.equal(helpRoleTitle("unknown", "de-AT"), "Hilfe", "an unknown role stays neutral");
});
