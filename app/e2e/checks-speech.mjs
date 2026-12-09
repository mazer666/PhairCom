/**
 * Browser checks of the speech at the boundary (COM-04, AUD-01, REL-03).
 *
 * The checks drive a synthetic speech engine: the page gets a fake
 * SpeechSynthesis before it starts, so no real voice is used and no device
 * is needed. The fake records every utterance, so the checks can see which
 * voice was named and whether anything was said at all.
 */

import assert from "node:assert/strict";

/**
 * Installs the fake speech engine with the given voices.
 *
 * The function runs in the page before the application starts, so the
 * adapter finds the fake instead of the engine of the browser.
 */
function installFakeSpeech(voices) {
  const spoken = [];
  window.__spokenUtterances = spoken;
  // The state of the shared installation would change the voice of the
  // person, so the checks start from the state of a fresh installation.
  try {
    window.localStorage.clear();
  } catch {
    // A browser without a storage keeps the state of the session.
  }
  class FakeUtterance {
    constructor(text) {
      this.text = text;
      this.lang = "";
      this.rate = 1;
      this.voice = null;
    }
  }
  Object.defineProperty(window, "SpeechSynthesisUtterance", {
    value: FakeUtterance,
    configurable: true,
    writable: true,
  });
  const fake = {
    getVoices: () => voices,
    speak: (utterance) => {
      spoken.push({
        text: utterance.text,
        lang: utterance.lang,
        rate: utterance.rate,
        voice: utterance.voice === null ? null : utterance.voice.voiceURI,
      });
    },
    cancel: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
  };
  Object.defineProperty(window, "speechSynthesis", {
    value: fake,
    configurable: true,
    writable: true,
  });
}

const LOCAL_VOICE = {
  voiceURI: "local-de-at",
  name: "Anna",
  lang: "de-AT",
  localService: true,
};

const NETWORK_VOICE = {
  voiceURI: "cloud-de-at",
  name: "Cloud",
  lang: "de-AT",
  localService: false,
};

/** Opens a page with the fake speech engine and the given voices. */
async function openWithSpeech(context, page, voices) {
  const fresh = await context.newPage();
  await fresh.addInitScript(installFakeSpeech, voices);
  // The address without the part of the route starts the board, so the check
  // does not depend on the page the other checks left open.
  await fresh.goto(page.url().split("#")[0]);
  await fresh.click("#open-communicate");
  await fresh.waitForSelector("#board-grid .tile");
  return fresh;
}

export function speechChecks() {
  return [
    {
      id: "COM-04",
      name: "a local voice of the language speaks the utterance",
      fn: async (page, context) => {
        const fresh = await openWithSpeech(context, page, [LOCAL_VOICE]);
        try {
          await fresh.getByRole("button", { name: "Hilfe", exact: true }).first().click();
          const spoken = await fresh.evaluate(() => window.__spokenUtterances ?? []);
          assert.equal(spoken.length, 1, "the utterance reached the engine");
          assert.equal(spoken[0].voice, "local-de-at", "the local voice was named on the utterance");
          assert.equal(spoken[0].text, "Hilfe", "the text of the tile was spoken");
          assert.equal(spoken[0].lang, "de-AT", "the language of the utterance was named");
          assert.equal(
            await fresh.locator("#speech-notice").count(),
            0,
            "nothing was refused, so there is no notice",
          );
        } finally {
          await fresh.close();
        }
      },
    },
    {
      id: "COM-04",
      name: "a voice of the network is refused and the sentence stays",
      fn: async (page, context) => {
        const fresh = await openWithSpeech(context, page, [NETWORK_VOICE]);
        try {
          await fresh.getByRole("button", { name: "Hilfe", exact: true }).first().click();
          const spoken = await fresh.evaluate(() => window.__spokenUtterances ?? []);
          assert.deepEqual(spoken, [], "the engine was not asked to say anything");
          assert.equal(
            await fresh.locator("#sentence-text").innerText(),
            "Hilfe",
            "the visible utterance stays as it is",
          );
          const notice = await fresh.locator("#speech-notice").textContent();
          assert.match(notice ?? "", /Netz/, "the notice names the reason");
          assert.equal(
            await fresh.getAttribute("#status-line", "aria-live"),
            "polite",
            "the notice is announced to a screen reader",
          );
        } finally {
          await fresh.close();
        }
      },
    },
    {
      id: "AUD-01",
      name: "the settings offer only the local voices",
      fn: async (page, context) => {
        const fresh = await openWithSpeech(context, page, [LOCAL_VOICE, NETWORK_VOICE]);
        try {
          const options = await fresh.locator("#settings-voice option").allTextContents();
          assert.equal(options.length, 2, "the empty entry and the one local voice");
          assert.ok(
            options.some((entry) => entry.includes("Anna")),
            "the local voice is offered",
          );
          assert.ok(
            !options.some((entry) => entry.includes("Cloud")),
            "the voice of the network is not offered",
          );
        } finally {
          await fresh.close();
        }
      },
    },
  ];
}
