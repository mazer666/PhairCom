/**
 * Browser checks of the interface language (LAN-01).
 *
 * The interface language, the content language, the theme and the voice are
 * separate settings. These checks prove that changing the interface language
 * really changes the interface, that it never rewrites the saved content,
 * and that a missing content translation is flagged before printing.
 */

import assert from "node:assert/strict";
import { setSetting } from "./checks-support.mjs";

export function languageChecks() {
  return [
    { id: "LAN-01", name: "the interface language changes the interface", fn: async (page) => {
  const before = await page.locator("#sentence-speak").innerText();
  assert.equal(before, "Sprechen", "the interface starts in German");
  await setSetting(page, "settings-locale", "en");
  assert.equal(await page.locator("#sentence-speak").innerText(), "Speak", "the button is English now");
  assert.equal(await page.locator("#open-help").innerText(), "Open help", "the help button is English now");
  assert.equal(
    await page.getAttribute("#app-navigation, nav.app-navigation", "aria-label"),
    "Workspaces",
    "the navigation is named in English now",
  );
    } },

    { id: "LAN-01", name: "the interface language never rewrites the saved content", fn: async (page) => {
  const tiles = await page.locator("#board-grid .tile").evaluateAll((elements) =>
    elements.map((element) => element.textContent),
  );
  assert.ok(tiles.includes("Auswahl"), "the German cell is still there");
  const titles = await page.locator("#template-select option").allTextContents();
  await setSetting(page, "settings-content-locale", "en");
  assert.deepEqual(
    await page.locator("#template-select option").allTextContents(),
    titles,
    "the content language alone leaves the routines untouched",
  );
  assert.deepEqual(
    await page.locator("#board-grid .tile").evaluateAll((elements) =>
      elements.map((element) => element.textContent),
    ),
    tiles,
    "the board is untouched by the language settings",
  );
  await setSetting(page, "settings-content-locale", "de-AT");
    } },

    { id: "LAN-01", name: "a missing content translation is flagged before printing", fn: async (page) => {
  await setSetting(page, "settings-locale", "de-AT");
  await page.click("#open-prepare");
  await setSetting(page, "settings-content-locale", "en");
  const warning = await page.locator("#print-warning").innerText();
  assert.match(warning, /nur auf Deutsch/, "the preview names the missing translation");
  await setSetting(page, "settings-content-locale", "de-AT");
  const hidden = await page.locator("#print-warning").isHidden();
  assert.ok(hidden, "the warning disappears when the languages match");
    } },

    { id: "LAN-01", name: "every offered interface language has a catalogue", fn: async (page) => {
  const options = await page.locator("#settings-locale option").evaluateAll((elements) =>
    elements.map((element) => element.value),
  );
  assert.deepEqual(
    options,
    ["de-AT", "en", "fr", "it", "es"],
    "only the languages with a catalogue are offered",
  );
  const content = await page.locator("#settings-content-locale option").evaluateAll((elements) =>
    elements.map((element) => element.value),
  );
  assert.deepEqual(
    content,
    ["de-AT", "en", "fr", "it", "es"],
    "the content language offers every language of the product",
  );
    } },

    { id: "LAN-01", name: "the interface really changes to every offered language", fn: async (page) => {
  for (const [locale, word] of [["fr", "Parler"], ["it", "Parla"], ["es", "Hablar"]]) {
    await setSetting(page, "settings-locale", locale);
    assert.equal(
      await page.locator("#sentence-speak").innerText(),
      word,
      "the button speaks in " + locale,
    );
    assert.equal(
      await page.locator("#open-help").innerText(),
      locale === "fr" ? "Ouvrir l’aide" : locale === "it" ? "Apri la guida" : "Abrir la ayuda",
      "the help button is in " + locale,
    );
  }
  await setSetting(page, "settings-locale", "de-AT");
  assert.equal(await page.locator("#sentence-speak").innerText(), "Sprechen", "the interface is German again");
    } },
  ];
}
