/**
 * Browser checks of the language of the help (DOC-01, LAN-01, D-053).
 *
 * The help speaks the language of the interface, because every step names a
 * control of the interface: a person can only find a control that is on the
 * screen. The content language does not change the help, and the help never
 * rewrites the content of the board.
 *
 * The checks run in a window of their own, so the installation of the other
 * checks stays untouched.
 */

import assert from "node:assert/strict";
import { setSetting } from "./checks-support.mjs";

/** The titles of the topics of the help that is shown. */
async function topicTitles(page) {
  return page.locator("#help-panel .help-topic h3").allTextContents();
}

/** The steps of the topic with the given id. */
async function stepsOf(page, topicId) {
  return page.locator("#help-panel [data-help-topic=\"" + topicId + "\"] li").allTextContents();
}

/** The width of the document and of the screen. */
async function widthOf(page) {
  return page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
}

export function helpLanguageChecks() {
  return [
    { id: "DOC-01", name: "the help speaks the language of the interface", fn: async (page) => {
  await setSetting(page, "settings-locale", "de-AT");
  await page.click("#open-help");
  const german = await topicTitles(page);
  assert.ok(german.includes("Meine Tafel"), "the help starts in German");
  assert.ok(
    (await stepsOf(page, "help.self.board")).some((step) => step.includes("Rückgängig")),
    "the German step names the German button",
  );

  await setSetting(page, "settings-locale", "fr");
  const french = await topicTitles(page);
  assert.ok(french.includes("Mon tableau"), "the help is French now");
  assert.ok(
    !french.includes("Meine Tafel"),
    "no German topic is left in the help",
  );
  const steps = await stepsOf(page, "help.self.board");
  assert.ok(
    steps.some((step) => step.includes("Annuler")),
    "the French step names the French button",
  );
  assert.ok(
    !steps.some((step) => step.includes("Rückgängig")),
    "no German button is named in the French help",
  );

  await setSetting(page, "settings-locale", "it");
  assert.ok((await topicTitles(page)).includes("La mia tabellone"), "the help is Italian now");
  await setSetting(page, "settings-locale", "es");
  assert.ok((await topicTitles(page)).includes("Mi tablero"), "the help is Spanish now");
  await setSetting(page, "settings-locale", "de-AT");
  assert.ok((await topicTitles(page)).includes("Meine Tafel"), "the help is German again");
    } },

    { id: "LAN-01", name: "the content language never changes the help", fn: async (page) => {
  await setSetting(page, "settings-locale", "de-AT");
  await page.click("#open-help");
  const before = await topicTitles(page);
  await setSetting(page, "settings-content-locale", "fr");
  assert.deepEqual(
    await topicTitles(page),
    before,
    "the content language alone leaves the help as it is",
  );
  await setSetting(page, "settings-content-locale", "de-AT");
    } },

    { id: "DOC-01", name: "the help of every role speaks the same language", fn: async (page) => {
  await setSetting(page, "settings-locale", "fr");
  await page.click("#open-help");
  const roles = page.locator("#help-panel .help-roles button");
  assert.equal(await roles.count(), 3, "the help offers three roles");
  const french = await roles.allTextContents();
  assert.deepEqual(
    french,
    ["Je communique moi-même", "J’accompagne quelqu’un", "Famille et invités"],
    "the roles are named in French",
  );
  await roles.nth(1).click();
  const titles = await topicTitles(page);
  assert.ok(titles.includes("Préparer une routine"), "the role of the support person is French");
  assert.ok(!titles.includes("Meine Tafel"), "no German topic is left");
  await setSetting(page, "settings-locale", "de-AT");
    } },

    { id: "ACC-01", name: "the open help stays inside a screen of 320 pixels", fn: async (page) => {
  await setSetting(page, "settings-locale", "de-AT");
  await page.click("#open-communicate");
  await page.click("#open-help");
  await page.addStyleTag({ content: "html { font-size: 200%; }" });
  await page.waitForTimeout(150);
  for (const locale of ["de-AT", "fr", "it", "es"]) {
    await setSetting(page, "settings-locale", locale);
    const measured = await widthOf(page);
    assert.ok(
      measured.scroll <= measured.client,
      locale + ": the document is " + measured.scroll +
        " pixels wide and the screen is " + measured.client +
        " pixels, so the page scrolls sideways",
    );
  }
  await page.addStyleTag({ content: "html { font-size: 100%; }" });
  await setSetting(page, "settings-locale", "de-AT");
    } },
  ];
}
