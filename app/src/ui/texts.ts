/**
 * Interface language: the text catalogue, the resolver and the translation
 * report (LAN-01).
 *
 * The interface language, the content language and the voice are separate
 * settings with their own change path. This module only answers two
 * questions and never touches saved content:
 *
 * 1. Which text does the interface show for a key in a given language?
 * 2. What is not translated yet, so the print preview can say it out loud?
 *
 * The German text (de-AT) is the primary one and the fallback, so a language
 * without a catalogue never shows an empty label (F-03).
 *
 * Plain data only: no runtime dependency, no network, no DOM.
 */

import { DE_AT, EN } from "./texts-catalog.js";

export { DE_AT, EN };

/** The keys of the interface text catalogue, in catalogue order. */
export const TEXT_KEYS = [
  "app.title",
  "skipLink",
  "control.locale",
  "control.contentLocale",
  "control.theme",
  "control.voice",
  "button.protect",
  "button.protectProtected",
  "button.protectSelf",
  "button.help",
  "nav.label",
  "nav.communicate",
  "nav.prepare",
  "status.more",
  "editor.routineDetails",
  "editor.steps",
  "editor.cellDetails",
  "editor.symbolDetails",
  "editor.outputDetails",
  "section.routine",
  "section.steps",
  "status.less",
  "board.title",
  "sentence.speak",
  "sentence.undo",
  "sentence.clear",
  "button.backOne",
  "button.home",
  "button.cancelSpeech",
  "prepare.title",
  "label.template",
  "button.copy",
  "button.delete",
  "button.useBoard",
  "section.templateLibrary",
  "label.templateLibrary",
  "button.loadTemplate",
  "label.routineTitle",
  "section.boardEditor",
  "label.cell",
  "label.cellLabel",
  "label.cellSpeech",
  "label.moveTarget",
  "button.applyCell",
  "button.toggleCellHide",
  "button.toggleCellShow",
  "button.moveCell",
  "button.removeCell",
  "button.addCell",
  "button.undo",
  "button.addStep",
  "button.save",
  "button.print",
  "button.exportDocx",
  "button.exportBackup",
  "button.exportPackage",
  "button.reset",
  "label.importBackup",
  "label.importPackage",
  "label.stepText",
  "button.stepUp",
  "button.stepDown",
  "button.stepRemove",
  "voice.none",
  "section.symbols",
  "label.symbolSearch",
  "symbol.placeholder",
  "section.print",
  "restore.keep",
  "restore.replace",
  "restore.cancel",
  "help.title",
  "help.roleLabel",
  "help.self",
  "help.support",
  "help.family",
  "help.close",
  "button.settings",
  "settings.title",
  "settings.sections",
  "settings.section.presentation",
  "settings.section.symbols",
  "settings.section.print",
  "settings.section.data",
  "settings.section.operation",
  "settings.protectEditor",
  "settings.languageHint",
  "settings.symbolStyle",
  "settings.styleFill",
  "settings.styleOutline",
  "settings.symbolSize",
  "settings.sizeSmall",
  "settings.sizeMedium",
  "settings.sizeLarge",
  "settings.symbolFormat",
  "settings.formatSvg",
  "settings.formatPng",
  "settings.symbolFormatHint",
  "settings.saveSymbol",
  "settings.symbolDraftHint",
  "settings.printFontSize",
  "settings.printHint",
  "settings.dataHint",
  "settings.dataStored",
  "settings.keyboardShortcuts",
  "settings.speechRate",
  "settings.largeTargets",
  "settings.operationHint",
  "settings.resetAll",
  "settings.back",
  "state.active",
  "state.draft",
  "state.discarded",
  "button.activate",
  "routine.state",
  "tooltip.guide",
  "tooltip.settings",
  "guide.sentence",
  "guide.cells",
  "guide.routine",
  "guide.symbols",
  "guide.print",
  "guide.moreHelp",
  "action.speak",
  "action.clear",
  "action.back",
  "action.home",
  "action.communicate",
  "action.prepare",
  "action.help",
  "action.settings",
  "shortcut.title",
  "shortcut.list",
  "shortcut.change",
  "shortcut.record",
  "shortcut.reset",
  "shortcut.reserved",
  "shortcut.conflict",
  "shortcut.hint",
  "guide.speech",
  "guide.back",
  "guide.home",
  "guide.templates",
  "guide.settingPresentation",
  "guide.settingSymbols",
  "guide.settingPrint",
  "guide.settingData",
  "guide.settingOperation",
  "tooltip.help",
  "tooltip.protect",
  "button.hideHeader",
  "button.showHeader",
  "button.saveAndBack",
  "tooltip.header",
  "update.apply",
  "update.export",
  "update.reset",
  // The change preview (EDU-01): what changes, what stays and the next step.
  "preview.title", "preview.none", "preview.unchanged", "preview.next", "preview.undo",
  "preview.field", "preview.change.text", "preview.change.symbol", "preview.change.hide",
  "preview.change.show", "preview.change.position", "preview.change.add", "preview.change.remove",
  "label.cellSymbol", "label.cellVisibility", "label.cellPosition", "value.visible", "value.hidden",
  // The import of an OBF or OBZ package (INT-02, INT-03).
  "obz.import.file", "obz.import.title", "obz.import.accept", "obz.import.cancel", "obz.import.report",
] as const;

/** One key of the interface text catalogue. */
export type TextKey = (typeof TEXT_KEYS)[number];

/** The catalogues that exist; every other language uses the German one. */
const CATALOGUES: Readonly<Record<string, Readonly<Record<TextKey, string>>>> = {
  "de-at": DE_AT,
  en: EN,
};

/**
 * The interface languages that have a text catalogue (D-020).
 *
 * The interface is offered in German and in English. A language without a
 * catalogue is not offered, because a person would not get the language they
 * chose (LAN-01). The content language stays separate and offers every
 * language of the product.
 */
export const INTERFACE_LOCALES = ["de-AT", "en"] as const;

/** A piece of content that is translated into a list of languages. */
export interface ContentTranslationSource {
  /** The language the content is written in. */
  readonly locale: string;
  /** The languages the content is available in. */
  readonly availableLocales: readonly string[];
  /** The names of the content paths, for example the routines of a library. */
  readonly paths?: readonly string[];
}

/** The short texts the interface shows when the content is not translated. */
export const interfaceTexts = {
  de: "Die Inhalte sind nur auf Deutsch vorhanden.",
  en: "The content is only available in German.",
} as const;

/** The names of the languages in plain words, in German and in English. */
const LANGUAGE_NAMES: Readonly<Record<string, { de: string; en: string }>> = {
  de: { de: "Deutsch", en: "German" },
  en: { de: "Englisch", en: "English" },
  fr: { de: "Französisch", en: "French" },
  it: { de: "Italienisch", en: "Italian" },
  es: { de: "Spanisch", en: "Spanish" },
};

/** The language part of a locale code, in lower case. */
function baseLanguage(locale: string): string {
  return locale.trim().toLowerCase().split(/[-_]/)[0] ?? "";
}

/** The text of a key in the requested language, German as the fallback. */
export function text(key: TextKey, locale: string): string {
  const catalogue = CATALOGUES[locale.trim().toLowerCase()];
  return (catalogue ?? DE_AT)[key];
}

/** The keys that have no text in the requested language, sorted. */
export function missingTranslations(locale: string): TextKey[] {
  if (CATALOGUES[locale.trim().toLowerCase()]) {
    return [];
  }
  return [...TEXT_KEYS].sort();
}

/** The number of keys that are translated in the requested language. */
export function textKeysFor(locale: string): number {
  return CATALOGUES[locale.trim().toLowerCase()] ? TEXT_KEYS.length : 0;
}

/** The text for the interface, in the language of the interface. */
export function interfaceText(locale: string): string {
  return baseLanguage(locale) === "en" ? interfaceTexts.en : interfaceTexts.de;
}

/** The name of a language in plain words, in the language of the interface. */
export function languageName(locale: string, interfaceLocale: string): string {
  const names = LANGUAGE_NAMES[baseLanguage(locale)];
  if (!names) {
    return locale.trim();
  }
  return baseLanguage(interfaceLocale) === "en" ? names.en : names.de;
}

/** The content paths that have no translation in the requested language. */
export function missingContentTranslations(
  locale: string,
  content: ContentTranslationSource,
): string[] {
  const available = new Set([content.locale, ...content.availableLocales].map((entry) =>
    entry.trim().toLowerCase(),
  ));
  if (available.has(locale.trim().toLowerCase())) {
    return [];
  }
  const names =
    content.paths && content.paths.length > 0
      ? [...content.paths]
      : [languageName(content.locale, locale)];
  return names.sort();
}

/** The warning for the print preview, or null when nothing is missing. */
export function contentTranslationWarning(locale: string, contentLocale: string): string | null {
  if (baseLanguage(locale) === baseLanguage(contentLocale)) {
    return null;
  }
  const content = languageName(contentLocale, locale);
  const interfaceLanguage = languageName(locale, locale);
  if (baseLanguage(locale) === "en") {
    return `The content is in ${content}, the interface is in ${interfaceLanguage}.`;
  }
  return `Die Inhalte sind auf ${content}, die Oberfläche ist auf ${interfaceLanguage}.`;
}
