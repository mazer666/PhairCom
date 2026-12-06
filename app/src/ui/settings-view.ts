/**
 * The settings page of the application (GEN-02, LAN-01, SYM-01, ACC-01).
 *
 * The page shows every setting of the app in five sections. A setting that
 * a person wants to keep is part of the state and is written with it; a
 * setting that belongs to one session only lives in the session and is
 * gone when the app is closed (LOC-03).
 *
 * Every change is applied at once, so the board shows the result without a
 * further step. The page is a plain view: it changes the state and tells
 * the application, and it decides nothing else.
 */

import { DEFAULT_PREFERENCES } from "../data/storage.js";
import { LOCALES, THEMES } from "../core/types.js";
import type { Locale, Preferences, ThemeId } from "../core/types.js";
import type { SpeechVoiceInfo } from "../core/ports.js";
import { offerableVoices } from "../speech/voice-policy.js";
import { renderVoiceOptions } from "./voice-control.js";
import { createShortcutSettings } from "./shortcut-settings.js";
import { INTERFACE_LOCALES } from "./texts.js";
import { resetSessionSettings, sessionSettings, setSessionFormat } from "./session-settings.js";
import type { SymbolFileFormat } from "./session-settings.js";
import type { WorkspaceDeps } from "./workspace-deps.js";

/** The sections of the settings, in the order of the tabs. */
export const SETTINGS_SECTIONS = [
  "presentation",
  "symbols",
  "print",
  "data",
  "operation",
] as const;

export type SettingsSection = (typeof SETTINGS_SECTIONS)[number];

/** What the settings page needs from the application. */
export interface SettingsOptions {
  /** The state of the application and the way to change it. */
  deps: WorkspaceDeps;
  /** The voices of the device. */
  voices(): SpeechVoiceInfo[];
  /** Saves the picture of the chosen symbol in the chosen format. */
  saveSymbol(format: SymbolFileFormat): void;
  /** Writes a backup of the data. */
  exportBackup(): void;
  /** Empties the installation. */
  reset(): void;
  /** Saves the settings and returns to the board (D-032). */
  saveAndBack(): void;
}

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (found === null) {
    throw new Error("missing element " + id);
  }
  return found as T;
}

/** The settings of the application, drawn and wired. */
export interface SettingsView {
  /** Draws the page again; the application calls it after every change. */
  draw(): void;
  /** Shows a section of the page. */
  show(section: SettingsSection): void;
}

/**
 * Wires the settings page.
 *
 * The returned view draws itself again; the application calls it after
 * every change of the state.
 */
export function createSettingsView(options: SettingsOptions): SettingsView {
  const deps = options.deps;
  const localeSelect = element<HTMLSelectElement>("settings-locale");
  const contentSelect = element<HTMLSelectElement>("settings-content-locale");
  const themeSelect = element<HTMLSelectElement>("settings-theme");
  const voiceSelect = element<HTMLSelectElement>("settings-voice");
  const protectedBox = element<HTMLInputElement>("settings-protected");
  const styleSelect = element<HTMLSelectElement>("settings-symbol-style");
  const sizeSelect = element<HTMLSelectElement>("settings-symbol-size");
  const formatSelect = element<HTMLSelectElement>("settings-symbol-format");
  const printSelect = element<HTMLSelectElement>("settings-print-font");
  const keyboardBox = element<HTMLInputElement>("settings-keyboard");
  const rateInput = element<HTMLInputElement>("settings-speech-rate");
  const rateValue = element<HTMLOutputElement>("settings-speech-rate-value");
  const largeBox = element<HTMLInputElement>("settings-large-targets");

  /** Changes the settings and writes them with the state. */
  function change(update: Partial<Preferences>): void {
    deps.update({ ...deps.state(), preferences: { ...deps.state().preferences, ...update } });
  }

  /** The list of the keys, in the section "Bedienung" (D-024). */
  const shortcuts = createShortcutSettings({
    preferences: () => deps.state().preferences,
    change,
    notify: deps.notify,
    locale: () => deps.state().preferences.locale,
  });

  /** Fills the lists of the settings with the known values. */
  function fillLists(): void {
    if (localeSelect.options.length === 0) {
      for (const locale of INTERFACE_LOCALES) {
        localeSelect.append(new Option(locale, locale));
      }
    }
    if (contentSelect.options.length === 0) {
      for (const locale of LOCALES) {
        contentSelect.append(new Option(locale, locale));
      }
    }
    if (themeSelect.options.length === 0) {
      for (const theme of THEMES) {
        themeSelect.append(new Option(theme, theme));
      }
    }
  }

  /** Draws the page with the values of the state. */
  function draw(): void {
    fillLists();
    const preferences = deps.state().preferences;
    localeSelect.value = preferences.locale;
    contentSelect.value = preferences.contentLocale;
    themeSelect.value = preferences.theme;
    renderVoiceOptions(
      voiceSelect,
      offerableVoices(options.voices()),
      preferences.speechVoiceUri,
      preferences.locale,
    );
    protectedBox.checked = preferences.protectedEditor;
    styleSelect.value = preferences.symbolStyle ?? "outline";
    sizeSelect.value = preferences.symbolSize ?? "medium";
    formatSelect.value = sessionSettings().symbolFormat;
    printSelect.value = preferences.printFontSize ?? "medium";
    keyboardBox.checked = preferences.keyboardShortcuts ?? true;
    rateInput.value = String(preferences.speechRate ?? 1);
    rateValue.textContent = rateInput.value;
    largeBox.checked = preferences.largeTargets ?? false;
    shortcuts.draw();
  }

  /** Shows one section of the page and hides the others. */
  function show(section: SettingsSection): void {
    for (const tab of document.querySelectorAll<HTMLElement>("[data-settings-tab]")) {
      const active = (tab.dataset["settingsTab"] ?? "") === section;
      tab.setAttribute("aria-selected", String(active));
      tab.setAttribute("tabindex", active ? "0" : "-1");
    }
    for (const panel of document.querySelectorAll<HTMLElement>("[data-settings-panel]")) {
      panel.hidden = (panel.dataset["settingsPanel"] ?? "") !== section;
    }
  }

  /** Moves the focus to the next section with the arrow keys (ACC-01). */
  function moveTab(event: KeyboardEvent, tab: HTMLElement): void {
    const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
    if (!keys.includes(event.key)) {
      return;
    }
    event.preventDefault();
    const tabs = [...document.querySelectorAll<HTMLElement>("[data-settings-tab]")];
    const index = tabs.indexOf(tab);
    let next = index;
    if (event.key === "ArrowRight") {
      next = (index + 1) % tabs.length;
    } else if (event.key === "ArrowLeft") {
      next = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = tabs.length - 1;
    }
    const target = tabs[next];
    if (target === undefined) {
      return;
    }
    target.focus();
    show((target.dataset["settingsTab"] ?? "presentation") as SettingsSection);
  }

  /** Connects the controls with the actions. */
  function wire(): void {
    localeSelect.addEventListener("change", () => change({ locale: localeSelect.value as Locale }));
    contentSelect.addEventListener("change", () => change({ contentLocale: contentSelect.value as Locale }));
    themeSelect.addEventListener("change", () => change({ theme: themeSelect.value as ThemeId }));
    voiceSelect.addEventListener("change", () => {
      change({ speechVoiceUri: voiceSelect.value === "" ? undefined : voiceSelect.value });
    });
    protectedBox.addEventListener("change", () => change({ protectedEditor: protectedBox.checked }));
    styleSelect.addEventListener("change", () => {
      change({ symbolStyle: styleSelect.value as Preferences["symbolStyle"] });
    });
    sizeSelect.addEventListener("change", () => {
      change({ symbolSize: sizeSelect.value as Preferences["symbolSize"] });
    });
    formatSelect.addEventListener("change", () => {
      setSessionFormat(formatSelect.value as SymbolFileFormat);
      deps.notify("Das Format gilt nur für diese Sitzung.");
    });
    printSelect.addEventListener("change", () => {
      change({ printFontSize: printSelect.value as Preferences["printFontSize"] });
    });
    keyboardBox.addEventListener("change", () => change({ keyboardShortcuts: keyboardBox.checked }));
    rateInput.addEventListener("input", () => {
      rateValue.textContent = rateInput.value;
    });
    rateInput.addEventListener("change", () => change({ speechRate: Number(rateInput.value) }));
    largeBox.addEventListener("change", () => change({ largeTargets: largeBox.checked }));
    element<HTMLButtonElement>("settings-save-symbol").addEventListener("click", () => {
      options.saveSymbol(sessionSettings().symbolFormat);
    });
    element<HTMLButtonElement>("settings-export-backup").addEventListener("click", () => {
      options.exportBackup();
    });
    element<HTMLButtonElement>("settings-reset").addEventListener("click", () => {
      options.reset();
    });
    element<HTMLButtonElement>("settings-save-back").addEventListener("click", () => {
      options.saveAndBack();
    });
    element<HTMLButtonElement>("settings-reset-all").addEventListener("click", () => {
      resetSessionSettings();
      deps.update({ ...deps.state(), preferences: { ...DEFAULT_PREFERENCES } });
      deps.notify("Alle Einstellungen sind zurückgesetzt.");
    });
    for (const tab of document.querySelectorAll<HTMLElement>("[data-settings-tab]")) {
      tab.addEventListener("click", () => {
        show((tab.dataset["settingsTab"] ?? "presentation") as SettingsSection);
      });
      tab.addEventListener("keydown", (event) => moveTab(event, tab));
    }
  }

  wire();
  fillLists();
  show("presentation");
  draw();
  return { draw, show };
}
