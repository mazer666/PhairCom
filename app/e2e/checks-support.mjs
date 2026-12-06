/**
 * Helpers for the checks of the browser profile.
 *
 * The controls of the application live on the settings page, and the details
 * of the editor fold away. A check therefore asks for the state it needs
 * instead of clicking through the interface, so the checks stay short and
 * do not depend on the way the page is opened.
 */

/** Makes sure that the editor is self-managed. */
export async function ensureUnprotected(page) {
  await setChecked(page, "settings-protected", false);
}

/** Sets a setting of the application and lets it react. */
export async function setSetting(page, id, value) {
  await page.evaluate((args) => {
    const field = document.getElementById(args.id);
    if (field === null) {
      throw new Error("missing element " + args.id);
    }
    field.value = args.value;
    field.dispatchEvent(new Event("change", { bubbles: true }));
  }, { id, value });
}

/** Marks a switch of the settings and lets it react. */
export async function setChecked(page, id, checked) {
  await page.evaluate((args) => {
    const box = document.getElementById(args.id);
    if (box === null) {
      throw new Error("missing element " + args.id);
    }
    box.checked = args.checked;
    box.dispatchEvent(new Event("change", { bubbles: true }));
  }, { id, checked });
}

/** Opens the details of the editor, so a check can work inside them. */
export async function openDetails(page) {
  await page.evaluate(() => {
    for (const details of document.querySelectorAll("details")) {
      details.open = true;
    }
  });
}

/** Closes the details of the editor again. */
export async function closeDetails(page) {
  await page.evaluate(() => {
    for (const details of document.querySelectorAll("details")) {
      details.open = false;
    }
  });
}
