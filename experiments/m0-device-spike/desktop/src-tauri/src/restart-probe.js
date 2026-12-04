function probeRestart(phase) {
  const theme = document.querySelector("#theme");
  const utterance = document.querySelector("#utterance");
  const tiles = document.querySelectorAll(".board button");
  const themeKey = "phaircom.m0.theme.v1";

  if (!theme || !utterance || tiles.length !== 16 || tiles[2].textContent !== "Hilfe") return false;

  function showsTheme(value) {
    return theme.value === value && document.documentElement.dataset.theme === value;
  }

  function hasOnlyContrastSetting() {
    return localStorage.length === 1 && localStorage.getItem(themeKey) === "contrast";
  }

  if (phase === "read") {
    return showsTheme("contrast") && hasOnlyContrastSetting() && utterance.textContent === "";
  }

  const isFresh = showsTheme("linen") && localStorage.length === 0 && utterance.textContent === "";
  if (phase === "fresh") return isFresh;
  if (phase !== "write" || !isFresh) return false;

  theme.value = "contrast";
  theme.dispatchEvent(new Event("change"));
  tiles[2].click();
  return showsTheme("contrast") && hasOnlyContrastSetting() && utterance.textContent === "Hilfe";
}
