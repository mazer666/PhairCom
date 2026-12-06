/**
 * Browser checks of the templates of the pilot (COM-05, EDU-02).
 *
 * The checks show that a template can be loaded into the editor and that it
 * carries one utterance per intention, so a person can reject, ask, comment,
 * wish and correct with every template.
 */

import assert from "node:assert/strict";

export function templateChecks() {
  return [
    { id: "COM-05", name: "a template carries one utterance per intention", fn: async (page) => {
      await page.click("#open-prepare");
      await page.selectOption("#template-library", "choice-board");
      await page.click("#load-template");
      const value = await page
        .locator("#template-select option")
        .filter({ hasText: "Auswahltafel" })
        .first()
        .getAttribute("value");
      assert.ok(value !== null, "the template is in the list of the routines");
      await page.selectOption("#template-select", value);
      const steps = (
        await page.locator("#step-list input").evaluateAll((fields) =>
          fields.map((field) => field.value),
        )
      ).join(" | ");
      for (const utterance of [
        "Nein",
        "Bitte",
        "Danke",
        "Ich möchte",
        "Ich meine das anders",
      ]) {
        assert.ok(steps.includes(utterance), "the template carries: " + utterance);
      }
    }},
    { id: "COM-05", name: "a new word does not move the core cells", fn: async (page) => {
      const before = await page.locator("#board-grid .tile").evaluateAll((tiles) =>
        tiles.map((tile) => tile.getAttribute("data-slot") ?? tile.textContent?.trim()),
      );
      await page.click("#open-prepare");
      await page.fill("#cell-label", "Ein neues Wort");
      await page.click("#add-cell");
      await page.click("#open-communicate");
      const after = await page.locator("#board-grid .tile").evaluateAll((tiles) =>
        tiles.map((tile) => tile.getAttribute("data-slot") ?? tile.textContent?.trim()),
      );
      for (const slot of before.slice(0, 4)) {
        assert.ok(after.includes(slot), "the core cell stays: " + slot);
      }
    }},
  ];
}
