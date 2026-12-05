"use strict";

const defaultTheme = "linen";
const themeKey = "phaircom.m0.theme.v1";
const themeSelect = document.querySelector("#theme");
const allowedThemes = new Set(Array.from(themeSelect.options, option => option.value));
const themeState = document.querySelector("#theme-state");
const utterance = document.querySelector("#utterance-text");
const offlineState = document.querySelector("#offline-state");

function applyTheme(value) {
  const valid = allowedThemes.has(value) ? value : defaultTheme;
  document.documentElement.dataset.theme = valid;
  themeSelect.value = valid;
  return valid;
}

function readTheme() {
  try {
    return window.localStorage.getItem(themeKey);
  } catch {
    themeState.textContent = "Die Designauswahl kann in diesem Browser nicht gespeichert werden.";
    return defaultTheme;
  }
}

applyTheme(readTheme());
themeSelect.addEventListener("change", () => {
  const selected = applyTheme(themeSelect.value);
  try {
    window.localStorage.setItem(themeKey, selected);
  } catch {
    themeState.textContent = "Das Design gilt nur für diese Sitzung.";
  }
});

document.querySelectorAll(".board button").forEach(button => {
  button.addEventListener("click", () => {
    // Replace the node even for an intentionally repeated utterance.
    utterance.replaceChildren(document.createTextNode(button.textContent));
  });
});

document.querySelector(".board").addEventListener("keydown", event => {
  // Native button activation fires on every Enter keydown unless repeats are cancelled.
  // Leave click, Space, and separately pressed Enter intact for deliberate repetition.
  if (event.target instanceof HTMLButtonElement && event.key === "Enter" && event.repeat) {
    event.preventDefault();
  }
});

async function prepareOffline() {
  if (!("serviceWorker" in navigator)) {
    offlineState.textContent = "Offline-Start hier nicht vorbereitet.";
    return;
  }
  const offlineReady = () => {
    if (navigator.serviceWorker.controller) {
      offlineState.textContent = "Für den Offline-Start in diesem Browser vorbereitet.";
    }
  };
  navigator.serviceWorker.addEventListener("controllerchange", offlineReady);
  try {
    await navigator.serviceWorker.register("./sw.js");
    offlineReady();
  } catch {
    offlineState.textContent = "Offline-Vorbereitung fehlgeschlagen.";
  }
}

void prepareOffline();
