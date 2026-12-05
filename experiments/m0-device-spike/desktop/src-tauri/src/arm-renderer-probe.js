(() => {
  const name = "__phaircomHostedNativeRendererProbe";
  const button = document.querySelector(".board button.core");
  const utterance = document.querySelector("#utterance");
  if (Object.hasOwn(window, name) || button?.textContent !== "Nein" ||
      utterance?.textContent !== "") return false;

  let mask = 0;
  let attached = true;
  const observeKey = event => {
    if (event.isTrusted && event.target === button && event.key === "Enter" && !event.repeat) mask |= 1;
  };
  const observeClick = event => {
    if (event.isTrusted && event.target === button && (mask & 1)) mask |= 2;
  };
  const observer = new MutationObserver(() => {
    // Diagnostic records an exact synthetic result only after the native Enter.
    if ((mask & 1) && utterance.textContent === "Nein") mask |= 4;
  });
  const stop = () => {
    if (!attached) return;
    attached = false;
    observer.disconnect();
    button.removeEventListener("keydown", observeKey, true);
    button.removeEventListener("click", observeClick, true);
  };
  Object.defineProperty(window, name, { value: () => mask });
  button.addEventListener("keydown", observeKey, {capture: true, passive: true});
  button.addEventListener("click", observeClick, {capture: true, passive: true});
  observer.observe(utterance, {childList: true, characterData: true, subtree: true});
  setTimeout(stop, 14000);
  return true;
})()
