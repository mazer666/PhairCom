import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isPilotLanguage,
  offerableVoices,
  selectVoice,
  voiceStatus,
} from "../../src/speech/voice-policy.js";
import type { SpeechVoiceInfo } from "../../src/core/ports.js";

function voice(overrides: Partial<SpeechVoiceInfo> = {}): SpeechVoiceInfo {
  return {
    uri: "urn:voice:at",
    name: "Anna",
    lang: "de-AT",
    local: true,
    ...overrides,
  };
}

test("only local voices of a pilot language are offered", () => {
  const voices = [
    voice({ uri: "at", lang: "de-AT" }),
    voice({ uri: "de", lang: "de-DE" }),
    voice({ uri: "cloud", lang: "de-AT", local: false }),
    voice({ uri: "fr", lang: "fr-FR", local: true }),
    voice({ uri: "en", lang: "en", local: true }),
  ];
  const offered = offerableVoices(voices);
  assert.deepEqual(
    offered.map((entry) => entry.uri),
    ["at", "de", "en"],
  );
});

test("a cloud voice is never offered", () => {
  const offered = offerableVoices([voice({ local: false, uri: "online" })]);
  assert.deepEqual(offered, []);
});

test("a voice of a language outside the pilot is never offered", () => {
  assert.equal(isPilotLanguage("de-AT"), true);
  assert.equal(isPilotLanguage("de-DE"), true);
  assert.equal(isPilotLanguage("de"), true);
  assert.equal(isPilotLanguage("en"), true);
  assert.equal(isPilotLanguage("fr-FR"), false);
  assert.equal(isPilotLanguage("en-US"), false);
  assert.deepEqual(offerableVoices([voice({ lang: "fr-FR" })]), []);
});

test("the status names a missing voice when the device reports no pilot voice", () => {
  const status = voiceStatus([]);
  assert.equal(status.usable, false);
  assert.equal(status.problem, "missing");
  assert.match(status.message, /nicht verfügbar/);
});

test("the status names a disabled voice when the speech engine is switched off", () => {
  const status = voiceStatus([voice()], { speechDisabled: true });
  assert.equal(status.usable, false);
  assert.equal(status.problem, "disabled");
  assert.match(status.message, /deaktiviert/);
});

test("the status names the network voice when only a network voice is present", () => {
  const status = voiceStatus([voice({ local: false, uri: "online" })]);
  assert.equal(status.usable, false);
  assert.equal(status.problem, "network-only");
  assert.match(status.message, /Netzwerkstimme/);
});

test("a usable local voice gives an empty reason", () => {
  const status = voiceStatus([voice()]);
  assert.equal(status.usable, true);
  assert.equal(status.problem, null);
  assert.equal(status.message, "");
});

test("a stored choice is used only while the voice may be offered", () => {
  const voices = [voice({ uri: "at" })];
  assert.equal(selectVoice(voices, "at")?.uri, "at");
  assert.equal(selectVoice(voices, "gone"), null);
  assert.equal(selectVoice(voices, undefined), null);
  assert.equal(selectVoice([voice({ uri: "at", local: false })], "at"), null);
});
