/**
 * Browser checks of a device that loses its voice (REL-03, COM-04, AUD-01).
 *
 * The device can lose its voice in the middle of a session: the audio service
 * stops, the voice is removed, or the choice of the person becomes stale.
 * The board must stay operable in every case, the visible utterance must
 * stay, and the reason must be named in a notice that a screen reader
 * announces (REL-03, issue #22).
 *
 * The checks drive a synthetic speech engine, so no real voice is used and
 * no device is needed.
 */

import assert from "node:assert/strict";
import { LOCAL_VOICE, openWithSpeech } from "./fake-speech.mjs";
import { setSetting } from "./checks-support.mjs";

/** A second local voice of the device, with another id. */
const OTHER_LOCAL_VOICE = {
  voiceURI: "local-de-at-2",
  name: "Berta",
  lang: "de-AT",
  localService: true,
};

/** The utterances that reached the fake engine. */
async function spokenOf(page) {
  return page.evaluate(() => window.__spokenUtterances ?? []);
}

export function voiceLossChecks() {
  return [
    { id: "REL-03", name: "a device that loses its voice keeps the board operable", fn: async (page, context) => {
  const fresh = await openWithSpeech(context, page, [LOCAL_VOICE]);
  try {
    await fresh.getByRole("button", { name: "Hilfe", exact: true }).first().click();
    assert.equal((await spokenOf(fresh)).length, 1, "the first tile was spoken");
    assert.equal(await fresh.locator("#sentence-text").innerText(), "Hilfe");

    // The device loses its voice in the middle of the session.
    await fresh.evaluate(() => window.__setFakeVoices([]));
    await fresh.getByRole("button", { name: "Pause", exact: true }).first().click();
    assert.equal((await spokenOf(fresh)).length, 1, "nothing more was said");
    assert.equal(
      await fresh.locator("#sentence-text").innerText(),
      "Hilfe Pause",
      "the visible utterance stays",
    );
    const notice = await fresh.locator("#speech-notice").textContent();
    assert.match(notice ?? "", /Sprache/, "the notice names the reason");
    assert.equal(
      await fresh.getAttribute("#status-line", "aria-live"),
      "polite",
      "the notice is announced to a screen reader",
    );

    // The board stays operable: the person can keep building the sentence.
    await fresh.getByRole("button", { name: "Stopp", exact: true }).first().click();
    assert.equal(
      await fresh.locator("#sentence-text").innerText(),
      "Hilfe Pause Stopp",
      "the person keeps the sentence",
    );
  } finally {
    await fresh.close();
  }
    } },

    { id: "REL-03", name: "a voice that the device removed is refused and named", fn: async (page, context) => {
  const fresh = await openWithSpeech(context, page, [LOCAL_VOICE]);
  try {
    // The person chooses the voice in the settings, so the choice is stored.
    await setSetting(fresh, "settings-voice", "local-de-at");
    await fresh.getByRole("button", { name: "Hilfe", exact: true }).first().click();
    assert.equal((await spokenOf(fresh)).length, 1, "the chosen voice spoke");

    // The device replaces the chosen voice with another one.
    await fresh.evaluate((voice) => window.__setFakeVoices([voice]), OTHER_LOCAL_VOICE);
    await fresh.getByRole("button", { name: "Pause", exact: true }).first().click();
    assert.equal((await spokenOf(fresh)).length, 1, "the removed voice was not used");
    const notice = await fresh.locator("#speech-notice").textContent();
    assert.match(notice ?? "", /Stimme/, "the notice names the voice that is gone");
    assert.equal(
      await fresh.locator("#sentence-text").innerText(),
      "Hilfe Pause",
      "the visible utterance stays",
    );
  } finally {
    await fresh.close();
  }
    } },

    { id: "REL-03", name: "a device without any voice names the reason and stays operable", fn: async (page, context) => {
  const fresh = await openWithSpeech(context, page, []);
  try {
    // The line of the application shows the reason in one sentence, and the
    // full text waits in the list behind the button.
    const summary = await fresh.locator("#status-summary").textContent();
    assert.match(summary ?? "", /Sprache/, "the line names the missing voice");
    const notice = await fresh.locator("#app-notice").textContent();
    assert.match(notice ?? "", /Sprache/, "the start names the missing voice");
    await fresh.getByRole("button", { name: "Hilfe", exact: true }).first().click();
    assert.equal(
      await fresh.locator("#sentence-text").innerText(),
      "Hilfe",
      "the board works without a voice",
    );
    assert.deepEqual(await spokenOf(fresh), [], "the engine was not asked to say anything");
  } finally {
    await fresh.close();
  }
    } },
  ];
}
