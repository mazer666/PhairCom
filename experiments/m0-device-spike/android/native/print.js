"use strict";

const printButton = document.querySelector("#print-board");
const printStatus = document.querySelector("#print-state");

printButton.addEventListener("click", async event => {
  if (!event.isTrusted || printButton.getAttribute("aria-disabled") === "true") return;
  printButton.setAttribute("aria-disabled", "true");
  try {
    const result = await window.__TAURI__?.core?.invoke("open_a4_print");
    printStatus.textContent = result === "dialog-requested"
      ? "Druckdialog angefordert. Dort kannst du drucken, als PDF speichern oder abbrechen."
      : "Druckdialog nicht verfügbar. Du kannst die Tafel weiterhin verwenden.";
  } catch {
    printStatus.textContent = "Druckdialog nicht verfügbar. Du kannst die Tafel weiterhin verwenden.";
  } finally {
    printButton.removeAttribute("aria-disabled");
  }
});
