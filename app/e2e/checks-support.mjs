/**
 * Makes sure that the editor is self-managed.
 *
 * A check that protects the editor leaves the protection on, so every check
 * that changes prepared content has to ask for the state it needs.
 */
export async function ensureUnprotected(page) {
  const pressed = await page.getAttribute("#toggle-protection", "aria-pressed");
  if (pressed === "true") {
    await page.click("#toggle-protection");
  }
}
