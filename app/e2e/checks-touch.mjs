/**
 * Browser checks of the touch path (ACC-02, ACC-01).
 *
 * The browser runs with an emulated finger: the device knows no hovering
 * pointer, so the interface builds no tooltip and the explanation of the
 * question mark is the way to it (D-024). The checks show that a tap reaches
 * the board, that a tap opens the explanation and that the way home works
 * with a finger.
 *
 * An emulated finger is a run in the browser and not a run on a device, so
 * the access path stays promised until the run on the pilot devices of
 * D-009 (ACC-02).
 */

import assert from "node:assert/strict";

/** Opens the application in a profile with a finger and waits for the board. */
async function openTouchProfile(page, context) {
  const origin = page.url().split("#")[0];
  const other = await context.browser().newContext({
    viewport: { width: 320, height: 680 },
    hasTouch: true,
    isMobile: true,
  });
  const fresh = await other.newPage();
  fresh.setDefaultTimeout(10000);
  await fresh.goto(origin);
  await fresh.waitForSelector("#board-grid .tile");
  return { other, fresh };
}

/** What the device of the page knows about its pointer. */
async function pointerOf(page) {
  return page.evaluate(() => ({
    hover: window.matchMedia("(hover: hover)").matches,
    coarse: window.matchMedia("(pointer: coarse)").matches,
  }));
}

export function touchChecks() {
  return [
    { id: "ACC-02", name: "a tap reaches the board, the explanation and the way home", fn: async (page, context) => {
      const touch = await openTouchProfile(page, context);
      const finger = await pointerOf(touch.fresh);
      assert.equal(finger.hover, false, "the device knows no hovering pointer");
      assert.equal(finger.coarse, true, "the pointer of the device is coarse");

      await touch.fresh.tap("#tile-K-01");
      assert.equal(
        await touch.fresh.locator("#sentence-text").innerText(),
        "Nein",
        "the tap of a finger reaches the sentence bar",
      );

      await touch.fresh.tap('#sentence-actions .guide-button[data-guide-id="sentence"]');
      const explanation = touch.fresh.locator('#sentence-actions .guidance-text[data-guide-id="sentence"]');
      assert.ok(await explanation.isVisible(), "the tap opens the explanation");
      assert.equal(
        await touch.fresh.getByRole("tooltip").count(),
        0,
        "a device with a finger gets no tooltip",
      );

      const tiles = await touch.fresh.locator("#board-grid .tile").count();
      await touch.fresh.tap("#tile-K-14");
      assert.ok(
        (await touch.fresh.locator("#board-grid .tile").count()) < tiles,
        "the tap opens the board that a cell opens",
      );
      await touch.fresh.tap("#return-home");
      assert.equal(
        await touch.fresh.locator("#board-grid .tile").count(),
        tiles,
        "the way home works with a finger",
      );

      const box = await touch.fresh.locator("#tile-K-01").boundingBox();
      assert.ok(
        box !== null && box.width >= 44 && box.height >= 44,
        "the target of the finger is big enough",
      );

      await touch.other.close();
    } },
  ];
}
