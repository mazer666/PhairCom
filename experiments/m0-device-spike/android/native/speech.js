"use strict";

const voiceToggle = document.querySelector("#speech-enabled");
const voiceStatus = document.querySelector("#speech-state");
let voiceOperation = 0;

async function requestSpeech(command, args) {
  const invoke = window.__TAURI__?.core?.invoke;
  if (!invoke) return "unavailable";
  try {
    return await invoke(command, args);
  } catch {
    return "unavailable";
  }
}

voiceToggle.addEventListener("change", async () => {
  const operation = ++voiceOperation;
  if (!voiceToggle.checked) {
    voiceStatus.textContent = "Sprachausgabe aus. Die Tafel bleibt sichtbar.";
    await requestSpeech("speech_stop");
    return;
  }
  voiceStatus.textContent = "Lokale Sprachausgabe angefordert.";
  const result = await requestSpeech("speech_prepare");
  if (operation === voiceOperation && result !== "requested") {
    voiceStatus.textContent = "Keine lokale Stimme verfügbar. Die Tafel bleibt sichtbar.";
  }
});

document.querySelectorAll(".board button").forEach((button, slot) => {
  button.addEventListener("click", async () => {
    if (!voiceToggle.checked) return;
    const operation = ++voiceOperation;
    voiceStatus.textContent = "Sprachausgabe angefordert.";
    const result = await requestSpeech("speak_slot", {slot});
    if (operation === voiceOperation) {
      // Only a real device test can establish that a completed request was audible.
      voiceStatus.textContent = result === "completed" ? "" :
        "Keine Sprachausgabe. Die gewählte Aussage bleibt sichtbar.";
    }
  });
});
