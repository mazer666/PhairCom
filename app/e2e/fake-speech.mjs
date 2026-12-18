/**
 * The synthetic speech engine of the browser checks (COM-04, AUD-01, REL-03).
 *
 * The checks drive a fake SpeechSynthesis: the page gets it before it
 * starts, so no real voice is used and no device is needed. The fake
 * records every utterance, so the checks can see which voice was named and
 * whether anything was said at all.
 *
 * The voice list of the fake can change while the page runs, so a check can
 * drive a device that loses its voice or replaces it in the middle of a
 * session (REL-03).
 */

/** A voice of the device that works offline. */
export const LOCAL_VOICE = {
  voiceURI: "local-de-at",
  name: "Anna",
  lang: "de-AT",
  localService: true,
};

/** A voice of the network; it is never offered and never used. */
export const NETWORK_VOICE = {
  voiceURI: "cloud-de-at",
  name: "Cloud",
  lang: "de-AT",
  localService: false,
};

/**
 * Installs the fake speech engine with the given voices.
 *
 * The function runs in the page before the application starts, so the
 * adapter finds the fake instead of the engine of the browser.
 */
export function installFakeSpeech(voices) {
  const spoken = [];
  const listeners = [];
  let current = voices;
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
    getVoices: () => current,
    speak: (utterance) => {
      spoken.push({
        text: utterance.text,
        lang: utterance.lang,
        rate: utterance.rate,
        voice: utterance.voice === null ? null : utterance.voice.voiceURI,
      });
    },
    cancel: () => {},
    addEventListener: (name, handler) => {
      if (name === "voiceschanged") {
        listeners.push(handler);
      }
    },
    removeEventListener: () => {},
  };
  Object.defineProperty(window, "speechSynthesis", {
    value: fake,
    configurable: true,
    writable: true,
  });
  // The check changes the voice list of the device and tells the page that
  // the voices have changed, the way the browser does it.
  window.__setFakeVoices = (next) => {
    current = next;
    for (const listener of listeners) {
      listener();
    }
  };
}

/** Opens a page with the fake speech engine and the given voices. */
export async function openWithSpeech(context, page, voices) {
  const fresh = await context.newPage();
  await fresh.addInitScript(installFakeSpeech, voices);
  // The address without the part of the route starts the board, so the check
  // does not depend on the page the other checks left open.
  await fresh.goto(page.url().split("#")[0]);
  await fresh.click("#open-communicate");
  await fresh.waitForSelector("#board-grid .tile");
  return fresh;
}
