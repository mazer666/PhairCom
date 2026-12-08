/**
 * The settings of the application (LOC-01, PRV-02).
 *
 * The defaults are safe and local: the interface language, the content
 * language, the theme and the protection of the editor. The check of the
 * settings rejects everything that is not complete, so a broken value
 * never reaches the interface.
 */

import type { KeyValueStore } from "../core/ports.js";
import { LOCALES, THEMES } from "../core/types.js";
import type { Preferences } from "../core/types.js";

/** Safe defaults of the settings key (LOC-01, PRV-02). */
export const DEFAULT_PREFERENCES: Preferences = {
  locale: "de-AT",
  contentLocale: "de-AT",
  theme: "hell",
  protectedEditor: false,
};

/** True when the value is a plain object with named fields. */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Reads the settings of the store.
 *
 * Broken values fall back to the defaults and are reported, so that the
 * interface can name the condition (LOC-03).
 */
export function readPreferences(
  store: KeyValueStore,
  settingsKey: string,
): { preferences: Preferences; invalid: boolean } {
  const raw = store.get(settingsKey);
  if (raw === null) {
    return { preferences: DEFAULT_PREFERENCES, invalid: false };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    parsed = null;
  }
  if (!isPreferences(parsed)) {
    return { preferences: DEFAULT_PREFERENCES, invalid: true };
  }
  return { preferences: parsed, invalid: false };
}

/** True when the value is a complete set of settings. */
export function isPreferences(value: unknown): value is Preferences {
  if (!isRecord(value)) {
    return false;
  }
  const locales: readonly string[] = LOCALES;
  const themes: readonly string[] = THEMES;
  const ok = locales.includes(String(value.locale)) && locales.includes(String(value.contentLocale));
  const shortcuts = value.shortcuts;
  const keysOk =
    shortcuts === undefined ||
    (isRecord(shortcuts) && Object.values(shortcuts).every((entry) => typeof entry === "string"));
  return (
    ok &&
    themes.includes(String(value.theme)) &&
    typeof value.protectedEditor === "boolean" &&
    keysOk
  );
}
