/**
 * Browser check of the package of a routine (INT-01, EDU-04).
 *
 * The application could import a routine package but not write one, so the
 * state of a routine never left the application. The check catches the
 * download and puts the file into "app/build", so that the independent
 * program under "scripts/independent" can read it and compare a round
 * trip (INT-02 preparation).
 */

import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const buildFolder = fileURLToPath(new URL("../build/", import.meta.url));

/** The states a routine can have in its lifecycle (EDU-04). */
const LIFECYCLES = ["draft", "active", "discarded"];

export function routinePackageChecks() {
  return [
    { id: "INT-01", name: "the routine package carries the state of the routine", fn: async (page) => {
  await mkdir(buildFolder, { recursive: true });
  await page.click("#open-prepare");
  const routines = await page.locator("#template-select option").evaluateAll((elements) =>
    elements.map((element) => element.value),
  );
  assert.ok(routines.length > 0, "the library holds a routine");
  await page.selectOption("#template-select", routines[0]);
  const [download] = await Promise.all([page.waitForEvent("download"), page.click("#export-routine")]);
  assert.match(download.suggestedFilename(), /routine.*\.phy$/);
  const target = join(buildFolder, "routine-export.phy");
  await download.saveAs(target);
  const parsed = JSON.parse(await readFile(target, "utf8"));
  assert.equal(parsed.format, "phaircom.native", "the package names the format of the application");
  assert.equal(parsed.version, 1, "the package names the version of the application");
  assert.equal(parsed.kind, "routine", "the package holds a routine");
  assert.ok(parsed.payload.steps.length > 0, "the package carries the steps of the routine");
  assert.ok(
    LIFECYCLES.includes(parsed.payload.status),
    "the package carries the state of the routine",
  );
    } },
  ];
}
