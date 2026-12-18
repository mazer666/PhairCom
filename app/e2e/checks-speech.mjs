/**
 * Browser checks of the speech at the boundary (COM-04, AUD-01, REL-03).
 *
 * The checks drive a synthetic speech engine: the page gets a fake
 * SpeechSynthesis before it starts, so no real voice is used and no device
 * is needed. The fake records every utterance, so the checks can see which
 * voice was named and whether anything was said at all.
 */

import assert from "node:assert/strict";
import { LOCAL_VOICE, NETWORK_VOICE, openWithSpeech } from "./fake-speech.mjs";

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
