/**
 * The names of the keys for the interface (D-024, LAN-01).
 *
 * The list of the keys is read by people, so the names are written in the
 * interface language: the key of a letter is the letter, a special key gets
 * a short name, and the modifiers are joined with a plus.
 *
 * Plain text: no DOM, no runtime dependency.
 */

/** The names of the special keys, in German and in English. */
const KEY_NAMES: Readonly<Record<string, { de: string; en: string }>> = {
  Space: { de: "Leertaste", en: "Space" },
  Escape: { de: "Esc", en: "Esc" },
  Enter: { de: "Enter", en: "Enter" },
  ArrowLeft: { de: "←", en: "←" },
  ArrowRight: { de: "→", en: "→" },
  ArrowUp: { de: "↑", en: "↑" },
  ArrowDown: { de: "↓", en: "↓" },
  Tab: { de: "Tab", en: "Tab" },
  Backspace: { de: "Rück", en: "Backspace" },
  Delete: { de: "Entf", en: "Delete" },
};

/** The name of one part of a binding. */
function partName(part: string, locale: string): string {
  const known = KEY_NAMES[part];
  if (known !== undefined) {
    return locale.startsWith("en") ? known.en : known.de;
  }
  return part;
}

/** The name of a binding, for the list of the keys. */
export function bindingLabel(binding: string, locale: string): string {
  return binding
    .split("+")
    .map((part) => partName(part, locale))
    .join(" + ");
}
