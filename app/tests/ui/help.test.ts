import assert from "node:assert/strict";
import { test } from "node:test";
import { HELP_ROLES, HELP_TOPICS, helpForRole, helpRoleTitle, helpTopic } from "../../src/ui/help.js";

test("every role has at least one topic", () => {
  for (const role of HELP_ROLES) {
    const topics = helpForRole(role.id);
    assert.ok(topics.length > 0, "the role " + role.id + " has a topic");
  }
});

test("the topics for everyone come last", () => {
  const topics = helpForRole("self");
  const firstShared = topics.findIndex((topic) => topic.role === "all");
  assert.ok(firstShared > 0, "the shared topics follow the role topics");
  assert.ok(
    topics.slice(firstShared).every((topic) => topic.role === "all"),
    "nothing of the role follows the shared topics",
  );
});

test("the keyboard and the restore help exist for everyone", () => {
  const shared = HELP_TOPICS.filter((topic) => topic.role === "all");
  assert.ok(shared.some((topic) => topic.id.includes("keyboard")), "the keyboard help is shared");
  assert.ok(shared.some((topic) => topic.id.includes("restore")), "the restore help is shared");
});

test("an unknown topic id returns undefined", () => {
  assert.equal(helpTopic("help.unknown"), undefined);
  assert.equal(helpRoleTitle("unknown"), "Hilfe");
});

test("every topic has short steps", () => {
  for (const topic of HELP_TOPICS) {
    assert.ok(topic.steps.length > 0, "the topic " + topic.id + " has steps");
    for (const step of topic.steps) {
      assert.ok(step.trim().length > 0, "no empty step");
      assert.ok(step.length < 160, "the step is short enough to read at once");
    }
  }
});