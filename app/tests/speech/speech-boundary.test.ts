import assert from "node:assert/strict";
import { test } from "node:test";
import { BrowserSpeech } from "../../src/adapters/speech.js";
import { resolveVoice, speaksLanguage } from "../../src/speech/speech-boundary.js";
import { refusalNotice } from "../../src/speech/refusal-notice.js";
import { appendEntry, emptySentence, sentenceText } from "../../src/ui/sentence-state.js";
import type { SpeechVoiceInfo } from "../../src/core/ports.js";

/** A voice of the device, as the browser reports it. */
interface DeviceVoice {
  voiceURI: string;
  name: string;
  lang: string;
  localService: boolean;
}

/** What the fake engine remembers about a spoken utterance. */
interface Recorded {
  text: string;
  lang: string;
  rate: number;
  voiceUri: string | null;
}

/** The utterance of the fake engine; it takes any voice, like a test double. */
class FakeUtterance {
  text: string;
  lang = "";
  rate = 1;
  voice: { voiceURI: string } | null = null;

  constructor(text: string) {
    this.text = text;
  }
}

// The adapter builds the utterance of the browser; the test replaces it with
// a double, so no real speech engine is ever used.
globalThis.SpeechSynthesisUtterance = FakeUtterance as unknown as typeof SpeechSynthesisUtterance;

/** A fake speech engine that remembers what it was asked to say. */
function fakeEngine(voices: DeviceVoice[]): {
  synthesis: SpeechSynthesis;
  spoken: Recorded[];
} {
  const spoken: Recorded[] = [];
  const engine = {
    getVoices: () => voices,
    speak: (utterance: FakeUtterance) => {
      spoken.push({
        text: utterance.text,
        lang: utterance.lang,
        rate: utterance.rate,
        voiceUri: utterance.voice?.voiceURI ?? null,
      });
    },
    cancel: () => {},
  };
  return { synthesis: engine as unknown as SpeechSynthesis, spoken };
}

const LOCAL_VOICE: DeviceVoice = {
  voiceURI: "local-de-at",
  name: "Anna",
  lang: "de-AT",
  localService: true,
};

const NETWORK_VOICE: DeviceVoice = {
  voiceURI: "cloud-de-at",
  name: "Cloud",
  lang: "de-AT",
  localService: false,
};

test("a local voice of the language of the utterance speaks the text", () => {
  const { synthesis, spoken } = fakeEngine([LOCAL_VOICE]);
  const result = new BrowserSpeech(synthesis).speak({ text: "Hilfe", lang: "de-AT" });
  assert.equal(result.spoken, true);
  assert.equal(result.refusal, null);
  assert.equal(result.voiceUri, "local-de-at");
  assert.equal(spoken.length, 1, "the utterance reached the engine");
  assert.equal(spoken[0]?.text, "Hilfe");
  assert.equal(spoken[0]?.voiceUri, "local-de-at", "the local voice was named on the utterance");
  assert.equal(spoken[0]?.lang, "de-AT", "the language of the utterance was named");
});

test("a voice of the network is refused and nothing is spoken", () => {
  const { synthesis, spoken } = fakeEngine([NETWORK_VOICE]);
  const result = new BrowserSpeech(synthesis).speak({ text: "Hilfe", lang: "de-AT" });
  assert.equal(result.spoken, false);
  assert.equal(result.refusal, "voice-not-local");
  assert.equal(result.voiceUri, null);
  assert.deepEqual(spoken, [], "the engine was not asked to say anything");
});

test("a chosen voice of the network is refused by name", () => {
  const { synthesis, spoken } = fakeEngine([LOCAL_VOICE, NETWORK_VOICE]);
  const result = new BrowserSpeech(synthesis).speak({
    text: "Hilfe",
    lang: "de-AT",
    voiceUri: "cloud-de-at",
  });
  assert.equal(result.spoken, false);
  assert.equal(result.refusal, "voice-not-local");
  assert.deepEqual(spoken, [], "the engine was not asked to say anything");
});

test("a missing voice is refused and nothing is spoken", () => {
  const { synthesis, spoken } = fakeEngine([]);
  const result = new BrowserSpeech(synthesis).speak({ text: "Hilfe", lang: "de-AT" });
  assert.equal(result.spoken, false);
  assert.equal(result.refusal, "no-local-voice");
  assert.deepEqual(spoken, [], "the engine was not asked to say anything");
});

test("a stale voice uri is refused and nothing is spoken", () => {
  const { synthesis, spoken } = fakeEngine([LOCAL_VOICE]);
  const result = new BrowserSpeech(synthesis).speak({
    text: "Hilfe",
    lang: "de-AT",
    voiceUri: "urn:voice:gone",
  });
  assert.equal(result.spoken, false);
  assert.equal(result.refusal, "voice-not-found");
  assert.deepEqual(spoken, [], "the engine was not asked to say anything");
});

test("a voice of another language is refused", () => {
  const { synthesis, spoken } = fakeEngine([
    { voiceURI: "local-de", name: "Anna", lang: "de-AT", localService: true },
  ]);
  const result = new BrowserSpeech(synthesis).speak({ text: "Help", lang: "en" });
  assert.equal(result.spoken, false);
  assert.equal(result.refusal, "language-mismatch");
  assert.deepEqual(spoken, [], "the engine was not asked to say anything");
});

test("the chosen local voice is the one that speaks", () => {
  const { synthesis, spoken } = fakeEngine([
    LOCAL_VOICE,
    { voiceURI: "local-de-de", name: "Anna DE", lang: "de-DE", localService: true },
  ]);
  const result = new BrowserSpeech(synthesis).speak({
    text: "Hilfe",
    lang: "de-AT",
    voiceUri: "local-de-de",
  });
  assert.equal(result.spoken, true);
  assert.equal(spoken[0]?.voiceUri, "local-de-de", "the voice of the person was used");
});

test("a refused utterance leaves the sentence of the board unchanged", () => {
  let sentence = emptySentence();
  sentence = appendEntry(sentence, { tileId: "K-01", label: "Hilfe" });
  const before = sentenceText(sentence);
  const { synthesis, spoken } = fakeEngine([NETWORK_VOICE]);
  const result = new BrowserSpeech(synthesis).speak({ text: "Hilfe", lang: "de-AT" });
  assert.equal(result.spoken, false);
  assert.equal(sentenceText(sentence), before, "the visible utterance stays as it is");
  assert.deepEqual(spoken, [], "the engine was not asked to say anything");
});

test("an empty text is not spoken and nothing is reported", () => {
  const { synthesis, spoken } = fakeEngine([LOCAL_VOICE]);
  const result = new BrowserSpeech(synthesis).speak({ text: "   ", lang: "de-AT" });
  assert.equal(result.spoken, false);
  assert.equal(result.refusal, "no-text");
  assert.deepEqual(spoken, []);
});

test("every reason has a text in German and in English", () => {
  const reasons = ["no-local-voice", "voice-not-found", "voice-not-local", "language-mismatch"] as const;
  for (const reason of reasons) {
    const german = refusalNotice(reason, "de-AT");
    const english = refusalNotice(reason, "en");
    assert.ok((german ?? "").length > 0, "the German text of " + reason + " exists");
    assert.ok((english ?? "").length > 0, "the English text of " + reason + " exists");
    assert.notEqual(german, english, "the two languages do not share one text");
  }
  assert.equal(refusalNotice("no-text", "de-AT"), null, "nothing to say needs no notice");
});

test("the region of the language does not matter, the language does", () => {
  assert.equal(speaksLanguage("de-DE", "de-AT"), true);
  assert.equal(speaksLanguage("de", "de-AT"), true);
  assert.equal(speaksLanguage("en-US", "de-AT"), false);
  assert.equal(speaksLanguage("de-AT", "en"), false);
});

test("the boundary picks a local voice of the language of the utterance", () => {
  const voices: SpeechVoiceInfo[] = [
    { uri: "cloud-de-at", name: "Cloud", lang: "de-AT", local: false },
    { uri: "local-de-at", name: "Anna", lang: "de-AT", local: true },
  ];
  const resolution = resolveVoice(voices, undefined, "de-AT");
  assert.equal(resolution.voice?.uri, "local-de-at");
  assert.equal(resolution.refusal, null);
});

test("the boundary refuses a voice of the network when nothing else is there", () => {
  const resolution = resolveVoice(
    [{ uri: "cloud-de-at", name: "Cloud", lang: "de-AT", local: false }],
    undefined,
    "de-AT",
  );
  assert.equal(resolution.voice, null);
  assert.equal(resolution.refusal, "voice-not-local");
});
