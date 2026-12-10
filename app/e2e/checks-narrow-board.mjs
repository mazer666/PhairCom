/**
 * Browser checks of the board on narrow screens (ACC-01, issue #32).
 *
 * The audit of 8 December 2026 measured a document of 616 CSS px at a
 * viewport of 320 CSS px with 200 percent root text: the cells "Hilfe" and
 * "Pause" lay completely outside the screen. The checks measure the box of
 * every one of the four core cells - not only the first one - in every
 * design, in both orientations and with 100 and 200 percent root text.
 *
 * The checks run against the viewport of the browser suite (320 x 680 CSS
 * px). The phone of the pilot and a screen reader need a device and stay
 * NOT RUN.
 */

import assert from "node:assert/strict";

/** The slots of the four core utterances on every board (D-023). */
const CORE_SLOTS = ["K-01", "K-02", "K-03", "K-04"];

/** The smallest hit target of the project in CSS pixels. */
const MIN_HIT_TARGET = 44;

/** The designs of the decision D-030. */
const THEMES = ["hell", "dunkel", "leinen-petrol", "graphit-kobalt", "kontrast-plus"];

/**
 * The box of the four core cells and the width of the document.
 *
 * The numbers come from the rendered page, so a cell that is only painted
 * with CSS but lies outside the screen is found.
 */
async function measureCore(page) {
  return page.evaluate((slots) => {
    const root = document.documentElement;
    const boxes = [];
    for (const slot of slots) {
      const tile = document.getElementById("tile-" + slot);
      if (tile === null) {
        boxes.push({ slot, present: false });
        continue;
      }
      const rect = tile.getBoundingClientRect();
      const label = tile.querySelector(".tile-label");
      boxes.push({
        slot,
        present: true,
        text: tile.textContent?.trim() ?? "",
        x: Math.round(rect.x * 100) / 100,
        width: Math.round(rect.width * 100) / 100,
        height: Math.round(rect.height * 100) / 100,
        right: Math.round(rect.right * 100) / 100,
        inside: rect.right <= root.clientWidth + 1 && rect.x >= -1,
        truncated:
          label !== null &&
          (label.scrollWidth > label.clientWidth + 1 ||
            label.scrollHeight > label.clientHeight + 1),
      });
    }
    return {
      documentWidth: root.scrollWidth,
      viewportWidth: root.clientWidth,
      boxes,
    };
  }, CORE_SLOTS);
}

/** Sets the design of the page and the size of the root text. */
async function prepare(page, theme, percent) {
  await page.evaluate((value) => {
    document.documentElement.dataset["theme"] = value;
  }, theme);
  await page.addStyleTag({ content: "html { font-size: " + percent + "%; }" });
  await page.waitForTimeout(150);
}

export function narrowBoardChecks() {
  return [
    { id: "ACC-01", name: "the four core cells stay inside a screen of 320 pixels", fn: async (page) => {
  await page.click("#open-communicate");
  for (const theme of THEMES) {
    for (const percent of [100, 200]) {
      await prepare(page, theme, percent);
      const measured = await measureCore(page);
      assert.ok(
        measured.documentWidth <= measured.viewportWidth,
        theme + " at " + percent + " percent: the document is " +
          measured.documentWidth + " pixels wide and the screen is " +
          measured.viewportWidth + " pixels, so the page scrolls sideways",
      );
      for (const box of measured.boxes) {
        assert.ok(box.present, theme + ": the cell " + box.slot + " is on the board");
        assert.ok(
          box.inside,
          theme + " at " + percent + " percent: the cell " + box.slot +
            " reaches to " + box.right + " and the screen is " +
            measured.viewportWidth + " pixels wide",
        );
        assert.ok(
          box.width >= MIN_HIT_TARGET && box.height >= MIN_HIT_TARGET,
          theme + " at " + percent + " percent: the cell " + box.slot +
            " is " + box.width + " by " + box.height + " pixels and the " +
            "target must be at least " + MIN_HIT_TARGET + " pixels",
        );
        assert.ok(
          !box.truncated,
          theme + " at " + percent + " percent: the text of the cell " +
            box.slot + " is cut off",
        );
      }
    }
  }
  await page.addStyleTag({ content: "html { font-size: 100%; }" });
    }},

    { id: "COM-01", name: "the four core cells keep their order on a narrow screen", fn: async (page) => {
  await page.click("#open-communicate");
  await prepare(page, "hell", 200);
  const measured = await measureCore(page);
  assert.deepEqual(
    measured.boxes.map((box) => box.slot),
    CORE_SLOTS,
    "the core cells keep their order",
  );
  const texts = measured.boxes.map((box) => box.text);
  assert.deepEqual(
    texts,
    ["Nein", "Stopp", "Hilfe", "Pause"],
    "the core cells keep their visible text",
  );
  const positions = measured.boxes.map((box) => box.x);
  assert.deepEqual(
    [...positions].sort((left, right) => left - right),
    positions,
    "the core cells stand from left to right",
  );
  await page.addStyleTag({ content: "html { font-size: 100%; }" });
    }},
  ];
}
